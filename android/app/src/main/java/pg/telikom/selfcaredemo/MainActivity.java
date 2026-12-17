package pg.telikom.selfcaredemo;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

public final class MainActivity extends ComponentActivity {
    private static final int BACKGROUND = Color.rgb(240, 248, 255);
    private static final Pattern REFERENCE = Pattern.compile("DEMO-[0-9]{5,12}");
    private FrameLayout root;
    private WebView web;
    private ProgressBar progress;
    private ScrollView errorPanel;
    private TextView errorDetail;
    private String target = NavigationPolicy.HOME;
    private String pendingReceipt;
    private int lastError;
    private boolean leaving;
    private final ActivityResultLauncher<String> chooseReceiptFile = registerForActivityResult(
            new ActivityResultContracts.CreateDocument("text/plain"), this::writeReceipt);

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, window) -> {
                Insets safe = window.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setIndeterminate(true);
        progress.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        FrameLayout.LayoutParams progressPlacement = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, dp(4), Gravity.TOP);
        root.addView(progress, progressPlacement);
        createErrorPanel();
        setContentView(root);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { back(); }
        });
        if (state != null) {
            String last = state.getString("target");
            if (NavigationPolicy.route(last, false) == NavigationPolicy.Route.IN_APP) target = last;
            pendingReceipt = state.getString("pendingReceipt");
        }
        if (!createWebView()) return;
        if (state == null || state.getBundle("web") == null
                || web.restoreState(state.getBundle("web")) == null) web.loadUrl(target);
        if (state != null && state.getInt("error") != 0) {
            web.stopLoading();
            showError(state.getInt("error"));
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private boolean createWebView() {
        try { web = new WebView(this); }
        catch (RuntimeException unavailable) {
            showError(R.string.webview_error);
            return false;
        }
        web.setBackgroundColor(BACKGROUND);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true); // Required by the first-party demo; restricted below.
        settings.setDomStorageEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100));
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        settings.setUserAgentString(settings.getUserAgentString() + " TelikomSelfCareDemo/1");
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "TelikomReceipt", Collections.singleton(NavigationPolicy.ORIGIN),
                (view, message, sourceOrigin, isMainFrame, reply) -> {
                    if (isMainFrame && message.getType() == WebMessageCompat.TYPE_STRING
                            && NavigationPolicy.trustedOrigin(sourceOrigin.toString())) {
                        onReceiptMessage(message.getData());
                    }
                });
        }
        web.setWebViewClient(new DemoClient());
        web.setWebChromeClient(new WebChromeClient());
        root.addView(web, 0, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        return true;
    }

    private final class DemoClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (!request.isForMainFrame()) return NavigationPolicy.route(url, false)
                    != NavigationPolicy.Route.IN_APP;
            switch (NavigationPolicy.route(url, request.hasGesture() && !request.isRedirect())) {
                case IN_APP: return false;
                case BROWSER: openExternal(new Intent(Intent.ACTION_VIEW, request.getUrl())
                            .addCategory(Intent.CATEGORY_BROWSABLE)); break;
                case DIAL: openExternal(new Intent(Intent.ACTION_DIAL, request.getUrl())); break;
                case BLOCK: break;
            }
            return true;
        }

        @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
            if (NavigationPolicy.route(url, false) != NavigationPolicy.Route.IN_APP) {
                view.stopLoading();
                showError(R.string.trust_error);
                return;
            }
            target = url;
            lastError = 0;
            progress.setVisibility(View.VISIBLE);
            errorPanel.setVisibility(View.GONE);
        }

        @Override public void onPageCommitVisible(WebView view, String url) {
            progress.setVisibility(View.GONE);
        }

        @Override public void onPageFinished(WebView view, String url) {
            progress.setVisibility(View.GONE);
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError error) {
            if (req.isForMainFrame()) showError(error.getErrorCode() == ERROR_FAILED_SSL_HANDSHAKE
                    ? R.string.trust_error : R.string.try_connection);
        }

        @Override public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse response) {
            if (req.isForMainFrame()) showError(R.string.server_error);
        }

        @Override public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
            handler.cancel();
            if (target.equals(error.getUrl()) || (error.getUrl() != null && error.getUrl().equals(view.getUrl())))
                showError(R.string.trust_error);
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view != web) return false;
            root.removeView(view);
            view.destroy();
            web = null;
            showError(R.string.renderer_error);
            return true;
        }
    }

    private void createErrorPanel() {
        errorPanel = new ScrollView(this);
        errorPanel.setBackgroundColor(BACKGROUND);
        errorPanel.setFillViewport(true);
        errorPanel.setClickable(true);
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER);
        card.setPadding(dp(24), dp(24), dp(24), dp(24));
        TextView title = new TextView(this);
        title.setText(R.string.load_error);
        title.setGravity(Gravity.CENTER);
        title.setTextSize(24);
        if (Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        card.addView(title);
        errorDetail = new TextView(this);
        errorDetail.setTextSize(16);
        errorDetail.setGravity(Gravity.CENTER);
        errorDetail.setPadding(0, dp(12), 0, dp(16));
        errorDetail.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        card.addView(errorDetail);
        Button retry = new Button(this);
        retry.setText(R.string.retry);
        retry.setOnClickListener(v -> retryPage());
        card.addView(retry);
        errorPanel.addView(card);
        errorPanel.setVisibility(View.GONE);
        root.addView(errorPanel, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private void showError(int detail) {
        lastError = detail;
        if (web != null) web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        progress.setVisibility(View.GONE);
        errorDetail.setText(detail);
        errorPanel.setVisibility(View.VISIBLE);
    }

    private void clearError() {
        lastError = 0;
        if (web != null) web.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
        errorPanel.setVisibility(View.GONE);
    }

    private void retryPage() {
        if (web == null && !createWebView()) return;
        clearError();
        if (target.equals(web.getUrl())) web.reload();
        else web.loadUrl(target);
    }

    private void openExternal(Intent intent) {
        try { startActivity(intent); }
        catch (RuntimeException unavailable) { notifyUser(R.string.external_error); }
    }

    private void onReceiptMessage(String raw) {
        if (raw == null || raw.length() > 12_000 || leaving) return;
        try {
            JSONObject data = new JSONObject(raw);
            if ("copy".equals(data.optString("action"))) {
                String reference = data.optString("reference");
                if (REFERENCE.matcher(reference).matches()) {
                    ClipboardManager clipboard = getSystemService(ClipboardManager.class);
                    if (clipboard != null) {
                        clipboard.setPrimaryClip(ClipData.newPlainText("Receipt reference", reference));
                        if (Build.VERSION.SDK_INT < 33) notifyUser(R.string.reference_copied);
                    }
                }
                return;
            }
            String name = data.optString("name");
            String text = data.optString("text");
            if (!"save".equals(data.optString("action")) || pendingReceipt != null
                    || !NavigationPolicy.receipt(name, text)) return;
            pendingReceipt = text;
            try { chooseReceiptFile.launch(name); }
            catch (RuntimeException unavailable) {
                pendingReceipt = null;
                notifyUser(R.string.receipt_error);
            }
        } catch (JSONException ignored) { /* Reject malformed messages. */ }
    }

    private void writeReceipt(Uri destination) {
        String text = pendingReceipt;
        pendingReceipt = null;
        if (destination == null || text == null || !"content".equals(destination.getScheme())) return;
        new Thread(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(destination, "w")) {
                if (out == null) throw new IOException("No document stream");
                out.write(text.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException unavailable) {
                runOnUiThread(() -> notifyUser(R.string.receipt_error));
                return;
            }
            runOnUiThread(() -> notifyUser(R.string.receipt_saved));
        }, "save-demo-receipt").start();
    }

    private void back() {
        if (web != null && web.canGoBack()) {
            clearError();
            web.goBack();
            return;
        }
        new AlertDialog.Builder(this).setTitle(R.string.exit_title)
                .setNegativeButton(R.string.stay, null)
                .setPositiveButton(R.string.exit, (dialog, which) -> finish()).show();
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        String url = web == null ? null : web.getUrl();
        out.putString("target", lastError == 0 && NavigationPolicy.route(url, false)
                == NavigationPolicy.Route.IN_APP ? url : target);
        if (web != null) {
            Bundle state = new Bundle();
            if (web.saveState(state) != null) out.putBundle("web", state);
        }
        out.putString("pendingReceipt", pendingReceipt);
        out.putInt("error", lastError);
    }

    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }

    @Override protected void onDestroy() {
        leaving = true;
        if (web != null) {
            root.removeView(web);
            web.stopLoading();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    private void notifyUser(int text) {
        if (!leaving) Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
