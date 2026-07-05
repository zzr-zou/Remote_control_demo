package com.rdp.ws;

import com.google.gson.Gson;
import jakarta.websocket.*;
import jakarta.websocket.server.ServerEndpoint;

import java.util.concurrent.ConcurrentHashMap;

@ServerEndpoint("/signal")
public class SignalSocket {

    static ConcurrentHashMap<String, Session> clients = new ConcurrentHashMap<>();
    static Gson gson = new Gson();

    @OnOpen
    public void onOpen(Session session) {
        clients.put(session.getId(), session);
        System.out.println("connected: " + session.getId());
    }

    @OnMessage
    public void onMessage(String msg, Session session) throws Exception {

        Msg m = gson.fromJson(msg, Msg.class);

        if (m.targetId != null) {
            Session target = clients.get(m.targetId);
            if (target != null) {
                target.getAsyncRemote().sendText(msg);
            }
        }
    }

    @OnClose
    public void onClose(Session session) {
        clients.remove(session.getId());
    }
}