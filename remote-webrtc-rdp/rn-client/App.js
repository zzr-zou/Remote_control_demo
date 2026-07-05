import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { RTCPeerConnection, RTCView } from 'react-native-webrtc';

export default function App() {

  const [stream, setStream] = useState(null);

  useEffect(() => {

    const ws = new WebSocket("ws://localhost:8080/signal");

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    pc.ontrack = (event) => {
      setStream(event.streams[0]);
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        ws.send(JSON.stringify({
          type: "candidate",
          data: e.candidate
        }));
      }
    };

    ws.onmessage = async (e) => {
      const msg = JSON.parse(e.data);

      if (msg.type === "offer") {
        await pc.setRemoteDescription(msg.data);

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        ws.send(JSON.stringify({
          type: "answer",
          data: answer
        }));
      }

      if (msg.type === "candidate") {
        await pc.addIceCandidate(msg.data);
      }
    };

  }, []);

  return (
    <View style={{ flex: 1 }}>
      {stream && (
        <RTCView
          streamURL={stream.toURL()}
          style={{ flex: 1 }}
        />
      )}
    </View>
  );
}