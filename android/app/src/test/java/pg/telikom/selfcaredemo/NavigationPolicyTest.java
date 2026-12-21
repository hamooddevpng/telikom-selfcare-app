package pg.telikom.selfcaredemo;

import static org.junit.Assert.*;
import static pg.telikom.selfcaredemo.NavigationPolicy.Route.*;
import org.junit.Test;

public class NavigationPolicyTest {
    @Test public void ownsOnlyCurrentDemoScreens() {
        for (String path : new String[]{"/", "/recharge", "/sign-in", "/sign-up", "/plans", "/account", "/wantok", "/raggiana?screen=recharge", "/wantok/sign-in",
                "/raggiana/sign-up", "/wantok/sign-up/"}) {
            assertEquals(IN_APP, NavigationPolicy.route(NavigationPolicy.ORIGIN + path, false));
        }
        assertEquals(BLOCK, NavigationPolicy.route(NavigationPolicy.ORIGIN + "/legacy", true));
    }

    @Test public void externalLinksAndDialerRequireAUserTap() {
        assertEquals(BROWSER, NavigationPolicy.route("https://www.telikom.com.pg/", true));
        assertEquals(BLOCK, NavigationPolicy.route("https://www.telikom.com.pg/", false));
        assertEquals(DIAL, NavigationPolicy.route("tel:1555", true));
        assertEquals(BLOCK, NavigationPolicy.route("tel:1555", false));
        assertEquals(BLOCK, NavigationPolicy.route("tel:1555123", true));
    }

    @Test public void blocksUntrustedSchemesAndAmbiguousAuthority() {
        for (String url : new String[]{"http://telikom-selfcare-demo.onrender.com/wantok",
                "https://example.com@telikom-selfcare-demo.onrender.com/wantok",
                "https://telikom-selfcare-demo.onrender.com:8443/wantok",
                "https://telikom-selfcare-demo.onrender.com.evil.invalid/wantok",
                "intent://wantok", "file:///data/local/tmp/example", "content://other/path",
                "javascript:void(0)", "blob:https://example.com/receipt", "not a url", null}) {
            assertEquals(url, BLOCK, NavigationPolicy.route(url, false));
        }
        assertFalse(NavigationPolicy.trustedOrigin("https://telikom-selfcare-demo.onrender.com.evil.invalid"));
        assertFalse(NavigationPolicy.trustedOrigin("https://telikom-selfcare-demo.onrender.com/wantok"));
        assertTrue(NavigationPolicy.trustedOrigin(NavigationPolicy.ORIGIN));
    }

    @Test public void receiptPayloadsHaveStrictNamesAndBoundedText() {
        assertTrue(NavigationPolicy.receipt("DEMO-00001.txt", "Airtime top-up"));
        assertFalse(NavigationPolicy.receipt("../DEMO-00001.txt", "Airtime top-up"));
        assertFalse(NavigationPolicy.receipt("DEMO-00001.txt", "a".repeat(8193)));
        assertFalse(NavigationPolicy.receipt("DEMO-00001.txt", ""));
    }
}
