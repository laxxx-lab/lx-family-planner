package com.lxfamily.planner;

/** Bind an FCM registration to both a server and one Android client. */
record PushProject(String server, String projectId, String applicationId, String senderId, String apiKey) {
    boolean validFor(String selectedServer, String expectedProject) {
        return server != null && !server.isEmpty() && server.equals(selectedServer) &&
            projectId != null && !projectId.isEmpty() && projectId.equals(expectedProject) &&
            senderId != null && senderId.matches("[0-9]{1,20}") &&
            applicationId != null && applicationId.matches("1:" + senderId + ":android:[a-fA-F0-9]{8,64}") &&
            apiKey != null && apiKey.matches("AIza[A-Za-z0-9_-]{35}");
    }
}
