// Head-to-head race between two phones on the same Wi-Fi.
// The phones talk directly to each other (WebRTC, the browser-to-browser link used by video
// calls) with no server in the middle: no STUN or TURN helpers, so nothing leaves the local
// network. To find each other they swap two QR codes:
//   1. the first phone shows a code with a link; the friend opens it with the phone camera;
//   2. the friend's phone then shows a reply code; the first phone opens it with its camera.
// The reply link opens a new tab of the same game, which hands the reply to the waiting tab
// through the browser's own storage and then can be closed.

const REPLY_KEY = 'merateCup.reply';
const GATHER_LIMIT_MS = 2500;

// --- Shrinking the connection description so it fits in a QR code -------------------------
// A full description is about 1 000 characters; only five things in it differ between phones.
const toBase64Url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export function pack(sdp) {
  const line = (name) => (sdp.match(new RegExp(`^a=${name}:(.*)$`, 'm')) || [])[1]?.trim();
  const fingerprint = line('fingerprint').split(' ')[1].split(':').map((h) => parseInt(h, 16));
  const candidates = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)].map((m) => `${m[1]}!${m[2]}`);
  return [line('ice-ufrag'), line('ice-pwd'), toBase64Url(fingerprint), line('mid') || '0', candidates.join('_')].join('~');
}

export function unpack(text, type) {
  const [ufrag, pwd, print, mid, list] = decodeURIComponent(text).split('~');
  const fingerprint = Array.from(fromBase64Url(print), (b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':');
  const candidates = (list ? list.split('_') : []).map((item, i) => {
    const [address, port] = item.split('!');
    return `a=candidate:${i + 1} 1 udp ${2122260223 - i} ${address} ${port} typ host`;
  });
  const sdp = [
    'v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', `a=group:BUNDLE ${mid}`, 'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    ...candidates, 'a=end-of-candidates',
    `a=ice-ufrag:${ufrag}`, `a=ice-pwd:${pwd}`, 'a=ice-options:trickle',
    `a=fingerprint:sha-256 ${fingerprint}`, `a=setup:${type === 'offer' ? 'actpass' : 'active'}`,
    `a=mid:${mid}`, 'a=sctp-port:5000', 'a=max-message-size:262144', '',
  ].join('\r\n');
  return { type, sdp };
}

// Waits until the phone has listed its own addresses (or a short time limit).
function gathered(connection) {
  if (connection.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => { if (connection.iceGatheringState === 'complete') resolve(); };
    connection.addEventListener('icegatheringstatechange', done);
    setTimeout(resolve, GATHER_LIMIT_MS);
  });
}

const gameLink = (key, code) => `${location.origin}${location.pathname}#${key}=${code}`;

// --- The link itself -------------------------------------------------------------------------
// events: onOpen(), onMessage(data), onClose(reason)
export function createDuel(events) {
  const connection = new RTCPeerConnection({ iceServers: [] });
  let channel = null;
  const attach = (dataChannel) => {
    channel = dataChannel;
    channel.onopen = () => events.onOpen();
    channel.onmessage = (event) => events.onMessage(JSON.parse(event.data));
    channel.onclose = () => events.onClose('closed');
  };
  connection.ondatachannel = (event) => attach(event.channel);
  connection.onconnectionstatechange = () => {
    if (connection.connectionState === 'failed') events.onClose('failed');
  };

  return {
    // First phone: returns the link to show as a QR code.
    async invite() {
      attach(connection.createDataChannel('race'));
      await connection.setLocalDescription(await connection.createOffer());
      await gathered(connection);
      return gameLink('sfida', pack(connection.localDescription.sdp));
    },
    // Friend's phone: takes the invitation, returns the reply link to show as a QR code.
    async accept(code) {
      await connection.setRemoteDescription(unpack(code, 'offer'));
      await connection.setLocalDescription(await connection.createAnswer());
      await gathered(connection);
      return gameLink('risposta', pack(connection.localDescription.sdp));
    },
    // First phone: takes the friend's reply and the link starts.
    async finish(code) {
      if (connection.signalingState !== 'have-local-offer') return;
      await connection.setRemoteDescription(unpack(code, 'answer'));
    },
    send(message) {
      if (channel && channel.readyState === 'open') channel.send(JSON.stringify(message));
    },
    get open() { return !!channel && channel.readyState === 'open'; },
    close() { connection.close(); },
  };
}

// Reads "#sfida=..." or "#risposta=..." from the address and clears it from the bar.
export function readLink() {
  const match = location.hash.match(/^#(sfida|risposta)=(.+)$/);
  if (!match) return null;
  history.replaceState(null, '', location.pathname);
  return { kind: match[1], code: match[2] };
}

// The reply arrived in a new tab: hand it to the tab that is waiting for it.
export function passReplyToWaitingTab(code) {
  try { localStorage.setItem(REPLY_KEY, `${code}|${Date.now()}`); } catch { /* storage blocked */ }
}
export function listenForReply(callback) {
  window.addEventListener('storage', (event) => {
    if (event.key === REPLY_KEY && event.newValue) callback(event.newValue.split('|')[0]);
  });
}
