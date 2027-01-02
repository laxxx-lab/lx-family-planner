package com.lxfamily.planner;

import java.net.URI;

/** Match only the configured LX landing page, never a proxy login path. */
final class ProxyReturn {
    private static int port(URI uri) {
        if (uri.getPort() != -1) return uri.getPort();
        return "https".equalsIgnoreCase(uri.getScheme()) ? 443 : 80;
    }

    private static String path(URI uri) {
        return uri.getRawPath().replaceFirst("/$", "");
    }

    static boolean matches(String server, String page) {
        if (server == null || page == null) return false;
        try {
            URI base = URI.create(server);
            URI current = URI.create(page);
            return ("https".equalsIgnoreCase(base.getScheme()) ||
                    "http".equalsIgnoreCase(base.getScheme())) &&
                base.getUserInfo() == null && current.getUserInfo() == null &&
                base.getRawFragment() == null && base.getRawQuery() == null &&
                base.getHost() != null && base.getHost().equalsIgnoreCase(current.getHost()) &&
                base.getScheme().equalsIgnoreCase(current.getScheme()) &&
                port(base) == port(current) && path(base).equals(path(current));
        } catch (IllegalArgumentException invalid) {
            return false;
        }
    }
}
