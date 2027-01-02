package com.lxfamily.planner;

import org.junit.Test;
import static org.junit.Assert.*;

public class ServerBindingTest {
    private static final String SERVER = "https://family.example.test/lx";
    private static final String KEY = "AIza" + "x".repeat(35);
    private static final PushProject PROJECT = new PushProject(
        SERVER, "family-test", "1:123456789:android:abcde01234567", "123456789", KEY);

    @Test public void acceptsLandingPageAndHistoryNavigation() {
        assertTrue(ProxyReturn.matches(SERVER, SERVER));
        assertTrue(ProxyReturn.matches(SERVER, "https://FAMILY.example.test:443/lx/?view=dashboard#start"));
        assertTrue(ProxyReturn.matches("http://[::1]:3001", "http://[::1]:3001/"));
    }

    @Test public void refusesLoginPagesAndDifferentOrigins() {
        for (String page : new String[]{null, "about:blank", "https://login.example.test/lx",
                "https://family.example.test.evil.test/lx", "https://user@family.example.test/lx",
                "http://family.example.test/lx", "https://family.example.test:444/lx",
                SERVER + "-other", SERVER + "/login", SERVER + "/../lx", SERVER + "%2f",
                "invalid page"}) {
            assertFalse(page, ProxyReturn.matches(SERVER, page));
        }
    }

    @Test public void rejectsDifferentServerAndDifferentFirebaseProject() {
        assertTrue(PROJECT.validFor(SERVER, "family-test"));
        assertFalse(PROJECT.validFor(SERVER + "/other", "family-test"));
        assertFalse(PROJECT.validFor(SERVER, "other"));
        assertFalse(PROJECT.validFor("", ""));
    }

    @Test public void rejectsWrongSenderWrongPlatformAndMissingKey() {
        for (String app : new String[]{null, "", "1:123:android:abcde01234567",
                "1:123456789:ios:abcde01234567"}) {
            assertFalse(new PushProject(SERVER, "family-test", app, "123456789", KEY)
                .validFor(SERVER, "family-test"));
        }
        assertFalse(new PushProject(SERVER, "family-test", PROJECT.applicationId(), "123456789", null)
            .validFor(SERVER, "family-test"));
    }
}
