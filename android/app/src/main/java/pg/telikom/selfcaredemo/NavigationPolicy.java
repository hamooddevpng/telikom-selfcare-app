package pg.telikom.selfcaredemo;

import java.net.URI;
import java.util.regex.Pattern;

final class NavigationPolicy {
    static final String HOST = "telikom-selfcare-demo.onrender.com";
    static final String ORIGIN = "https://" + HOST;
    static final String HOME = ORIGIN + "/";
    enum Route { IN_APP, BROWSER, DIAL, BLOCK }

    private static final Pattern SCREEN =
            Pattern.compile("/(?:(?:wantok|raggiana)(?:/(?:sign-in|sign-up|recharge|plans|activity|more|account|usage|help|airtime-cards))?|sign-in|sign-up|recharge|plans|activity|more|account|usage|help|airtime-cards)/?");
    private static final Pattern RECEIPT = Pattern.compile("DEMO-[0-9]{5,12}\\.txt");

    private NavigationPolicy() {}

    private static URI parse(String value) {
        if (value == null) return null;
        try { return URI.create(value); }
        catch (IllegalArgumentException ignored) { return null; }
    }

    private static boolean https(URI u) {
        return u != null && "https".equalsIgnoreCase(u.getScheme()) && u.getHost() != null
                && u.getRawUserInfo() == null && (u.getPort() == -1 || u.getPort() == 443);
    }

    static Route route(String value, boolean gesture) {
        if ("tel:1555".equals(value)) return gesture ? Route.DIAL : Route.BLOCK;
        URI u = parse(value);
        if (!https(u)) return Route.BLOCK;
        if (!HOST.equalsIgnoreCase(u.getHost())) return gesture ? Route.BROWSER : Route.BLOCK;
        String path = u.getRawPath();
        return path.isEmpty() || "/".equals(path) || SCREEN.matcher(path).matches()
                ? Route.IN_APP : Route.BLOCK;
    }

    static boolean trustedOrigin(String value) {
        URI u = parse(value);
        return https(u) && HOST.equalsIgnoreCase(u.getHost()) && u.getRawPath().isEmpty()
                && u.getRawQuery() == null && u.getRawFragment() == null;
    }

    static boolean receipt(String name, String text) {
        return name != null && RECEIPT.matcher(name).matches()
                && text != null && !text.trim().isEmpty() && text.length() <= 8192;
    }
}
