package com.rdp.model;

public class Msg {
    public String type;       // offer / answer / candidate
    public String targetId;
    public String fromId;
    public Object data;
}