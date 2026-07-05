const ws = new WebSocket("ws://localhost:8080/signal");

let pc;
let stream;

async function start() {

    stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
    });

    document.getElementById("localVideo").srcObject = stream;

    pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    stream.getTracks().forEach(t => pc.addTrack(t, stream));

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

        if (msg.type === "answer") {
            await pc.setRemoteDescription(msg.data);
        }

        if (msg.type === "candidate") {
            await pc.addIceCandidate(msg.data);
        }
    };

    ws.onopen = async () => {

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        ws.send(JSON.stringify({
            type: "offer",
            data: offer
        }));
    };
}

start();