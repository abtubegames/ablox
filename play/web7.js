/* ==== lan2.js ==== */
/* v11.13: hotspot mode (لعب بدون إنترنت).

   Normal online play is untouched: this file does nothing at all unless the page
   was opened with ?lan=host or ?lan=join, which only happens when the player
   picks hotspot mode from the home screen.

   In hotspot mode the phones cannot reach the PeerJS broker (there is no
   internet), so this file replaces the global Peer object with a version that
   speaks the same API - connect / send / on('open'|'data'|'close'|'error') -
   over a small relay inside the host phone's app instead of over WebRTC.
   The mini-games keep calling exactly what they call today. */
(function () {
  var P = {};
  (location.search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
    if (!kv) return;
    var i = kv.indexOf('=');
    if (i < 0) P[decodeURIComponent(kv)] = '';
    else P[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
  });

  var MODE = P.lan === 'host' ? 'host' : (P.lan === 'join' ? 'join' : '');
  var PORT = P.port || '8088';
  var RELAY = MODE === 'host' ? location.origin : (MODE === 'join' ? 'http://' + (P.host || '') + ':' + PORT : '');

  function rand(n) {
    var CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(n), s = '';
    try { crypto.getRandomValues(a); for (var i = 0; i < n; i++) s += CH[a[i] % CH.length]; }
    catch (e) { for (var j = 0; j < n; j++) s += CH[Math.floor(Math.random() * CH.length)]; }
    return s;
  }

  function Emitter() { this._h = {}; }
  Emitter.prototype.on = function (ev, fn) { (this._h[ev] = this._h[ev] || []).push(fn); return this; };
  Emitter.prototype.off = function (ev, fn) {
    var a = this._h[ev] || [], i = a.indexOf(fn);
    if (i >= 0) a.splice(i, 1);
    return this;
  };
  Emitter.prototype.emit = function (ev) {
    var args = [].slice.call(arguments, 1), a = (this._h[ev] || []).slice();
    for (var i = 0; i < a.length; i++) { try { a[i].apply(this, args); } catch (e) { } }
    return this;
  };

  function post(to, env) {
    try {
      fetch(RELAY + '/lan/send?to=' + encodeURIComponent(to), {
        method: 'POST',
        /* text/plain keeps this a simple request, so the phone never sends a preflight */
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(env)
      }).then(function (r) {
        if (r.status === 404) return 'offline';
        return 'ok';
      }).catch(function () { return 'error'; }).then(function (st) {
        if (st !== 'ok' && env.__lan !== 'close') {
          var c = env.conn && peerRef && peerRef._conns[env.conn];
          if (c) { c.emit('error', { type: st === 'offline' ? 'peer-unavailable' : 'network' }); }
        }
      });
    } catch (e) { }
  }

  var peerRef = null;

  function LanConn(peer, remote, connId, initiator) {
    Emitter.call(this);
    this.peer = remote;
    this.connId = connId;
    this.open = false;
    this._closed = false;
    this._peer = peer;
    this._initiator = initiator;
    this.label = null;
    this.serialization = 'json';
    this.reliable = true;
  }
  LanConn.prototype = Object.create(Emitter.prototype);
  LanConn.prototype.constructor = LanConn;
  LanConn.prototype.send = function (obj) {
    if (!this.open) return;
    post(this.peer, { from: this._peer.id, conn: this.connId, data: obj });
  };
  LanConn.prototype.close = function () {
    if (!this.open) return;
    this.open = false;
    this._closed = true;
    post(this.peer, { from: this._peer.id, conn: this.connId, data: { __lan: 'close' } });
    this.emit('close');
  };

  function LanPeer(id) {
    Emitter.call(this);
    this.id = id || ('lan' + rand(6));
    this.open = false;
    this.destroyed = false;
    this.disconnected = false;
    this._conns = {};
    try { window.__abtMyPeer = this.id; } catch (e) { }
    peerRef = this;
    var self = this;
    try {
      this._es = new EventSource(RELAY + '/lan/events?peer=' + encodeURIComponent(this.id));
    } catch (e) {
      setTimeout(function () { self.emit('error', { type: 'network' }); }, 0);
      return;
    }
    this._es.onopen = function () {
      if (self.destroyed) return;
      if (!self.open) { self.open = true; self.emit('open', self.id); }
      else { self.disconnected = false; self.emit('reconnected'); }
    };
    this._es.onerror = function () {
      if (self.destroyed) return;
      if (self.open) { self.disconnected = true; self.emit('disconnected'); }
      else { self.emit('error', { type: 'network' }); }
    };
    this._es.onmessage = function (m) {
      var env;
      try { env = JSON.parse(m.data); } catch (e) { return; }
      if (!env || !env.data) return;
      self._in(env);
    };
  }
  LanPeer.prototype = Object.create(Emitter.prototype);
  LanPeer.prototype.constructor = LanPeer;

  LanPeer.prototype._in = function (env) {
    var d = env.data, c = this._conns[env.conn];
    if (d.__lan === 'rtc') { this._rtc(env); return; }
    if (d.__lan === 'open') {
      if (c) return;
      c = new LanConn(this, env.from, env.conn, false);
      /* the receiving side is open straight away: PeerJS hands the host a
         connection it can send on, and the games send their first message
         inside the 'connection' handler */
      c.open = true;
      this._conns[env.conn] = c;
      post(env.from, { from: this.id, conn: env.conn, data: { __lan: 'ack' } });
      this.emit('connection', c);
      /* PeerJS also fires 'open' on the host's side of the connection, and the
         games wait for it before they start talking, so fire it right after the
         'connection' handlers have had a chance to attach. */
      setTimeout(function () { if (!c._closed) c.emit('open'); }, 0);
      return;
    }
    if (!c) return;
    if (d.__lan === 'ack') {
      if (!c.open) { c.open = true; c.emit('open'); }
      return;
    }
    if (d.__lan === 'close') {
      c.open = false;
      c._closed = true;
      delete this._conns[env.conn];
      c.emit('close');
      return;
    }
    c.emit('data', d);
  };

  LanPeer.prototype.connect = function (remote, opts) {
    var c = new LanConn(this, remote, rand(10), true);
    if (opts && opts.serialization) c.serialization = opts.serialization;
    this._conns[c.connId] = c;
    var self = this;
    post(remote, { from: this.id, conn: c.connId, data: { __lan: 'open' } });
    /* if the host never answers, tell the game the room is not there, so it shows
       its own "الغرفة مش موجودة" message instead of hanging */
    setTimeout(function () {
      if (!c.open && !self.destroyed) {
        c.emit('error', { type: 'peer-unavailable' });
        self.emit('error', { type: 'peer-unavailable' });
      }
    }, 8000);
    return c;
  };

  /* ---- voice chat over the hotspot ----

     The relay carries only the WebRTC handshake: offer, answer and ICE
     candidates. The audio itself never goes through the relay or the host
     phone - the two phones talk to each other directly over the hotspot,
     the same way the internet version talks peer to peer. No STUN or TURN
     server is needed or reachable: both phones are on the same network, so
     their own addresses are enough to find each other. */
  var RTC = !!(window.RTCPeerConnection && window.MediaStream);
  var lanCalls = {};

  function sendSig(from, to, connId, payload) {
    try {
      fetch(RELAY + '/lan/send?to=' + encodeURIComponent(to), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ from: from, conn: connId, data: payload })
      }).catch(function () { });
    } catch (e) { }
  }

  function LanCall(peer, remote, sid, initiator) {
    Emitter.call(this);
    this.peer = remote;
    this.callId = sid;
    this._peer = peer;
    this._initiator = !!initiator;
    this._closed = false;
    this.open = false;
    this.peerConnection = null;
    this._remoteReady = false;
    this._pending = [];
    this._streamSent = false;
    this.metadata = null;
    if (!RTC) {
      var s0 = this;
      setTimeout(function () { s0.emit('error', { type: 'media-unavailable' }); }, 0);
      return;
    }
    var self = this;
    var pc;
    try {
      pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' });
    } catch (e) {
      setTimeout(function () { self.emit('error', { type: 'media-unavailable' }); }, 0);
      return;
    }
    this.peerConnection = pc;
    lanCalls[sid] = this;
    pc.onicecandidate = function (ev) {
      if (!ev || !ev.candidate || self._closed) return;
      sendSig(self._peer.id, self.peer, 'rtc:' + sid, { __lan: 'rtc', k: 'ice', sid: sid, c: ev.candidate });
    };
    pc.ontrack = function (ev) {
      var st = (ev.streams && ev.streams[0]) || self._remote || null;
      if (!st) {
        try {
          st = new MediaStream();
          st.addTrack(ev.track);
        } catch (e) { st = null; }
      }
      self._remote = st;
      if (st && !self._streamSent) {
        self._streamSent = true;
        self.open = true;
        self.emit('stream', st);
      }
    };
    pc.onconnectionstatechange = function () {
      if (pc.connectionState === 'connected') self.open = true;
      else if (pc.connectionState === 'failed') self._fail('media');
    };
  }
  LanCall.prototype = Object.create(Emitter.prototype);
  LanCall.prototype.constructor = LanCall;
  LanCall.prototype._fail = function (type) {
    if (this._closed) return;
    this._closed = true;
    this.open = false;
    delete lanCalls[this.callId];
    try { this.emit('error', { type: type || 'media' }); } catch (e) { }
    try { this.emit('close'); } catch (e) { }
  };
  LanCall.prototype._tracks = function (stream) {
    var pc = this.peerConnection;
    if (!pc || !stream) return;
    var have = {};
    try { pc.getSenders().forEach(function (s) { if (s.track) have[s.track.kind] = 1; }); } catch (e) { }
    try {
      stream.getTracks().forEach(function (t) {
        if (have[t.kind]) return;   /* one sender per kind is enough for voice */
        try { pc.addTrack(t, stream); } catch (e) { }
      });
    } catch (e) { }
  };
  LanCall.prototype._flush = function () {
    var pc = this.peerConnection, q = this._pending;
    this._pending = [];
    this._remoteReady = true;
    for (var i = 0; i < q.length; i++) {
      try { pc.addIceCandidate(q[i]); } catch (e) { }
    }
  };
  LanCall.prototype._offer = function (stream) {
    var self = this;
    if (!this.peerConnection) return;
    this._tracks(stream);
    this.peerConnection.createOffer()
      .then(function (off) { return self.peerConnection.setLocalDescription(off); })
      .then(function () {
        sendSig(self._peer.id, self.peer, 'rtc:' + self.callId, { __lan: 'rtc', k: 'offer', sid: self.callId, sdp: self.peerConnection.localDescription });
      })
      .catch(function () { self._fail('media'); });
  };
  LanCall.prototype.answer = function (stream) {
    var self = this;
    if (!this.peerConnection) return;
    this._tracks(stream);
    this.peerConnection.createAnswer()
      .then(function (ans) { return self.peerConnection.setLocalDescription(ans); })
      .then(function () {
        sendSig(self._peer.id, self.peer, 'rtc:' + self.callId, { __lan: 'rtc', k: 'answer', sid: self.callId, sdp: self.peerConnection.localDescription });
      })
      .catch(function () { self._fail('media'); });
  };
  LanCall.prototype.close = function () {
    if (this._closed) return;
    this._closed = true;
    this.open = false;
    delete lanCalls[this.callId];
    sendSig(this._peer.id, this.peer, 'rtc:' + this.callId, { __lan: 'rtc', k: 'bye', sid: this.callId });
    try { if (this.peerConnection) this.peerConnection.close(); } catch (e) { }
    try { this.emit('close'); } catch (e) { }
  };

  LanPeer.prototype._rtc = function (env) {
    var d = env.data, sid = d && d.sid, self = this;
    if (!sid) return;
    var call = lanCalls[sid];
    if (d.k === 'offer') {
      if (call) return;
      call = new LanCall(this, env.from, sid, false);
      if (!call.peerConnection) return;
      var pc = call.peerConnection;
      try {
        pc.setRemoteDescription({ type: 'offer', sdp: d.sdp.sdp })
          .then(function () { call._flush(); })
          .catch(function () { call._fail('media'); });
      } catch (e) { call._fail('media'); return; }
      /* the game answers from its own 'call' handler, exactly like PeerJS */
      this.emit('call', call);
      return;
    }
    if (!call) return;
    if (d.k === 'answer') {
      call.peerConnection.setRemoteDescription({ type: 'answer', sdp: d.sdp.sdp })
        .then(function () { call._flush(); })
        .catch(function () { call._fail('media'); });
      return;
    }
    if (d.k === 'ice') {
      if (!call._remoteReady) { call._pending.push(d.c); return; }
      try { call.peerConnection.addIceCandidate(d.c); } catch (e) { }
      return;
    }
    if (d.k === 'bye') call._fail('closed');
  };

  LanPeer.prototype.call = function (remote, stream, opts) {
    var sid = rand(10);
    var c = new LanCall(this, remote, sid, true);
    if (opts && opts.metadata) c.metadata = opts.metadata;
    if (c.peerConnection) c._offer(stream);
    return c;
  };

  LanPeer.prototype.destroy = function () {
    if (this.destroyed) return;
    this.destroyed = true;
    this.open = false;
    try { this._es.close(); } catch (e) { }
    for (var k in this._conns) { try { this._conns[k].emit('close'); } catch (e) { } }
    this._conns = {};
    for (var cid in lanCalls) { try { lanCalls[cid]._fail('closed'); } catch (e) { } }
    lanCalls = {};
    this.emit('close');
  };

  LanPeer.prototype.disconnect = function () { try { this._es.close(); } catch (e) { } this.open = false; this.emit('disconnected'); };
  LanPeer.prototype.reconnect = function () { try { location.reload(); } catch (e) { } };

  var RealPeer = window.Peer;
  if (MODE) {
    window.Peer = function (id, opts) { return new LanPeer(id, opts); };
    window.Peer.prototype = LanPeer.prototype;
    window.ABTLan = { on: true, mode: MODE, relay: RELAY, Peer: LanPeer, RealPeer: RealPeer };
    try { document.documentElement.classList.add('abt-lan'); } catch (e) { }
  }

  /* ---- finding the other phone's room ----

     Both phones are on the same hotspot and both are already talking to this
     relay, so the relay knows who is here. The guest reads that list, works out
     the host's room code and offers it with one button, so nobody types a code. */
  var lanPeers = [];
  var lastRoom = '';
  var joinedFromOffer = false;

  function peerRoomCode(id) {
    var m = /^abt-mystery8-([A-Z0-9]{4,10})$/i.exec(String(id || ''));
    return m ? m[1] : '';
  }

  function paintStatus() {
    try {
      if (!MODE) return;
      var bar = document.querySelector('.profilebar');
      if (!bar) return;
      var el = document.getElementById('abtLanWho');
      if (!el) {
        el = document.createElement('span');
        el.id = 'abtLanWho';
        el.style.cssText = 'font:12px Tahoma,Arial,sans-serif;color:#9fd8b6;background:#12241c;border:1px solid #3c6a52;border-radius:10px;padding:4px 8px;margin:0 6px;direction:rtl';
        bar.insertBefore(el, bar.firstChild);
      }
      var n = Math.max(0, lanPeers.length - 1);
      el.textContent = n > 0 ? ('هوت سبوت · ' + n + ' جهاز متصل') : 'هوت سبوت · مستني جهاز تاني';
    } catch (e) { }
  }

  function autoRoom() {
    try {
      if (MODE !== 'join') return;
      var mine = window.__abtMyPeer || '';
      var code = '';
      for (var i = 0; i < lanPeers.length; i++) {
        var id = lanPeers[i];
        if (mine && id === mine) continue;
        var c = peerRoomCode(id);
        if (c) { code = c; break; }
      }
      var banner = document.getElementById('abtLanFound');
      if (joinedFromOffer) { if (banner) banner.remove(); return; }
      var inRoom = false;
      try { inRoom = !!(window.mmPeer && mmPeer.open && window.mmState && mmState.players && mmState.players.length > 0); } catch (e) { }
      if (inRoom) { if (banner) banner.remove(); lastRoom = ''; return; }
      if (!code) { if (banner) banner.remove(); lastRoom = ''; return; }
      if (window.ABTLan) window.ABTLan.roomCode = code;
      var inp = document.getElementById('mmCode');
      if (!inp) { if (banner) banner.remove(); return; }
      if (!inp.value || inp.value === lastRoom) inp.value = code;
      lastRoom = code;
      if (banner) return;
      var d = document.createElement('div');
      d.id = 'abtLanFound';
      d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:99998;background:#12241ce6;color:#eaf4ff;border:1px solid #3c6a52;border-radius:12px;padding:8px 12px;font:13px Tahoma,Arial,sans-serif;direction:rtl;display:flex;gap:8px;align-items:center';
      var t = document.createElement('span');
      t.textContent = 'لقيت غرفة على الهوت سبوت · ' + code;
      var go = document.createElement('button');
      go.type = 'button';
      go.textContent = 'انضم';
      go.style.cssText = 'border:0;border-radius:9px;padding:6px 12px;font:inherit;font-weight:700;background:#2a6e3f;color:#fff';
      go.onclick = function () {
        try {
          joinedFromOffer = true;
          var self = document.getElementById('abtLanFound');
          if (self) self.remove();
          var el = document.getElementById('mmCode');
          if (el) el.value = code;
          var j = document.getElementById('mmJoin');
          if (j) j.click();
        } catch (e) { }
      };
      d.append(t, go);
      document.body.append(d);
    } catch (e) { }
  }

  function pollWho() {
    if (!MODE) return;
    try {
      fetch(RELAY + '/lan/who').then(function (r) { return r.json(); }).then(function (j) {
        lanPeers = (j && j.peers) || [];
        if (window.ABTLan) window.ABTLan.peers = lanPeers;
        paintStatus();
        autoRoom();
      }).catch(function () { });
    } catch (e) { }
  }
  setInterval(pollWho, 3000);
  setTimeout(pollWho, 800);

  /* ---- the home screen button and its small panel ---- */

  function toast(msg) {
    try {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:120px;z-index:99999;background:#10231aee;color:#eaf4ff;border:1px solid #4c7a5e;border-radius:12px;padding:10px 14px;font:14px Tahoma,Arial,sans-serif;direction:rtl;text-align:center;max-width:88%';
      d.textContent = msg;
      document.body.append(d);
      setTimeout(function () { try { d.remove(); } catch (e) { } }, 4200);
    } catch (e) { }
  }

  function call(method, arg) {
    try {
      if (window.AbtShell && typeof AbtShell[method] === 'function') return AbtShell[method](arg);
    } catch (e) { }
    return null;
  }

  function dumpSaves() {
    try {
      var o = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        o[k] = localStorage.getItem(k);
      }
      return JSON.stringify(o);
    } catch (e) { return ''; }
  }

  function restoreSaves() {
    try {
      var raw = call('lanLoad');
      if (!raw) return;
      var o = JSON.parse(raw);
      for (var k in o) { if (localStorage.getItem(k) === null) localStorage.setItem(k, o[k]); }
    } catch (e) { }
  }

  function go(mode) {
    var d = dumpSaves();
    if (d) call('lanSave', d);
    var r = call('lanMode', mode);
    if (r !== 'ok') toast(r === 'nowifi' ? 'وصّل التليفون بالهوت سبوت الأول.' : 'وضع الهوت سبوت مش متاح هنا.');
  }

  function panel() {
    var old = document.getElementById('abtLanPanel');
    if (old) { old.remove(); return; }
    var d = document.createElement('div');
    d.id = 'abtLanPanel';
    d.style.cssText = 'position:fixed;inset:0;z-index:99998;background:#08120ee6;display:flex;align-items:center;justify-content:center;direction:rtl';
    var box = document.createElement('div');
    box.style.cssText = 'background:#12211a;border:1px solid #3c6a52;border-radius:16px;padding:18px;max-width:420px;width:88%;color:#eaf4ff;font:15px Tahoma,Arial,sans-serif';
    box.innerHTML = '<h3 style="margin:0 0 6px">لعب بدون إنترنت · هوت سبوت</h3>' +
      '<p style="margin:0 0 14px;color:#a9c7b6;font-size:13px;line-height:1.6">جهاز واحد يفتح هوت سبوت، والتاني يتصل بيه. اللعب بيشتغل على الشبكة المحلية بس، من غير نت خالص. الشات الصوتي شغال في الوضع ده كمان: الصوت بيروح من تليفون للتليفون على نفس الهوت سبوت.</p>';
    var b1 = document.createElement('button'), b2 = document.createElement('button'), b3 = document.createElement('button');
    b1.textContent = 'استضافة (الجهاز ده يفتح الغرفة)';
    b2.textContent = 'انضمام لجهاز تاني';
    b3.textContent = 'رجوع';
    var st = 'display:block;width:100%;margin:8px 0;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:700;background:#2a6e3f;color:#fff';
    var st2 = 'display:block;width:100%;margin:8px 0;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:700;background:#1d4a63;color:#fff';
    var st3 = 'display:block;width:100%;margin:8px 0;border:0;border-radius:12px;padding:11px;font:inherit;background:#22322b;color:#cfe';
    b1.style.cssText = st; b2.style.cssText = st2; b3.style.cssText = st3;
    b1.onclick = function () { go('host'); };
    b2.onclick = function () { go('join'); };
    b3.onclick = function () { d.remove(); };
    box.append(b1, b2, b3);
    d.append(box);
    document.body.append(d);
  }

  function mount() {
    try {
      if (MODE) {
        /* inside hotspot mode: one small way out, and the player's local save carried over */
        restoreSaves();
        var bar = document.querySelector('.profilebar');
        if (bar && !document.getElementById('abtLanExit')) {
          var b = document.createElement('button');
          b.id = 'abtLanExit';
          b.className = 'secondary';
          b.type = 'button';
          b.textContent = (MODE === 'host' ? 'هوت سبوت · أنت السيرفر' : 'هوت سبوت · متصل') + ' · خروج';
          b.onclick = function () {
            var r = call('lanExit');
            if (r !== 'ok') toast('مش متاح.');
          };
          bar.insertBefore(b, bar.firstChild);
        }
        return;
      }
      if (!(window.AbtShell && typeof AbtShell.lanMode === 'function')) return;
      var pb = document.querySelector('.profilebar');
      if (!pb || document.getElementById('abtLanBtn')) return;
      var btn = document.createElement('button');
      btn.id = 'abtLanBtn';
      btn.className = 'secondary';
      btn.type = 'button';
      btn.textContent = 'لعب بدون إنترنت · هوت سبوت';
      btn.title = 'لعب مع جهاز تاني على نفس الهوت سبوت من غير إنترنت';
      btn.onclick = panel;
      pb.insertBefore(btn, pb.firstChild);
    } catch (e) { }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 1400); });
  else setTimeout(mount, 1400);
  setTimeout(mount, 3800);
})();

;
/* ==== light2.js ==== */
/* v11.12: light mode for slow phones and slow connections.
   One flag in localStorage; every 3D screen reads it when it builds its renderer.
   Off by default, so nothing changes for anyone who does not ask for it. */
(function(){
 var K='abt_light';
 function on(){try{return localStorage.getItem(K)==='1'}catch(e){return false}}
 function dpr(){try{return window.devicePixelRatio||1}catch(e){return 1}}
 window.ABTLight={
  on:on,
  /* light: render at 1 device pixel per CSS pixel instead of 1.5-2, which is the
     single biggest fill-rate cost on a 720p phone with a 2x-3x screen */
  ratio:function(def){return on()?1:Math.min(dpr(),def||1.5)},
  /* light: no shadow maps */
  shadow:function(){return !on()},
  set:function(v){try{v?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch(e){}try{location.reload()}catch(e){}},
  toggle:function(){window.ABTLight.set(!on())}
 };
 try{document.documentElement.classList.toggle('abt-light',on())}catch(e){}
 function mount(){
  try{
   var bar=document.querySelector('.profilebar');
   if(!bar||document.getElementById('abtLightBtn'))return;
   var b=document.createElement('button');
   b.id='abtLightBtn';b.className='secondary';b.type='button';
   b.textContent=on()?'الوضع الخفيف: شغال · Light ON':'الوضع الخفيف · Light';
   b.title='بيقلل جودة الرسم عشان اللعبة تجري أسرع على الموبايلات الضعيفة';
   b.onclick=function(){window.ABTLight.toggle()};
   bar.insertBefore(b,bar.firstChild);
  }catch(e){}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(mount,1200)});
 else setTimeout(mount,1200);
 setTimeout(mount,3500);

 /* if the phone is visibly struggling in a 3D screen, offer light mode once */
 function showHint(){
  try{
   if(document.getElementById('abtLiteHint'))return;
   try{localStorage.setItem('abt_lite_hint','1')}catch(e){}
   var d=document.createElement('div');d.id='abtLiteHint';
   d.style.cssText='position:fixed;left:10px;right:10px;bottom:150px;z-index:99999;background:#10231aee;color:#eaf4ff;border:1px solid #4c7a5e;border-radius:12px;padding:10px 12px;font:14px Tahoma,Arial,sans-serif;display:flex;gap:8px;align-items:center;direction:rtl';
   var t=document.createElement('span');t.style.flex='1';
   t.textContent='اللعبة بطيئة على الموبايل؟ جرّب الوضع الخفيف.';
   var go=document.createElement('button');go.textContent='شغّله';
   go.style.cssText='border:0;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;background:#2a6e3f;color:#fff';
   go.onclick=function(){window.ABTLight.set(true)};
   var no=document.createElement('button');no.textContent='لا';
   no.style.cssText='border:0;border-radius:10px;padding:8px 12px;font:inherit;background:#20303c;color:#cfe';
   no.onclick=function(){d.remove()};
   d.append(t,go,no);document.body.append(d);
  }catch(e){}
 }
 function watchFps(){
  try{
   if(on())return;
   try{if(localStorage.getItem('abt_lite_hint'))return}catch(e){}
   var win=[],start=0,frames=0;
   function loop(ts){
    try{
     if(!document.querySelector('canvas')){start=0;frames=0;requestAnimationFrame(loop);return}
     if(!start){start=ts;frames=0}
     frames++;
     if(ts-start>=4000){
      win.push(frames*1000/(ts-start));start=0;frames=0;
      if(win.length>=2){
       if(win.every(function(f){return f<22})){showHint();return}
       win=[];
      }
     }
    }catch(e){}
    requestAnimationFrame(loop);
   }
   requestAnimationFrame(loop);
  }catch(e){}
 }
 window.ABTLight.showHint=showHint;
 setTimeout(watchFps,3000);
})();

;
/* ==== rules2.js ==== */
/* rules2.js - composable game rules for the Ablox AI map builder.
   Data only: the AI picks rules and params, this file owns the logic. No eval, no generated code.
   Engine is headless; the studio supplies a host adapter for UI (timer, scoreboard, vote, canvas). */
(function(){
'use strict';
var RULES={},ORDER=[];
function add(o){RULES[o.id]=o;ORDER.push(o.id);return o}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function pnum(v,d,lo,hi){v=Number(v);return isFinite(v)?clamp(v,lo==null?-1e9:lo,hi==null?1e9:hi):d}
function ptxt(v,d){var s=String(v==null?d:v).replace(/[<>{}"]/g,'').trim();return s.slice(0,40)||d}

/* ---------- rule library v1 ---------- */

add({id:'rounds',name:'جولات',doc:'عدد الجولات قبل ما اللعبة تخلص',params:{n:3},
  init:function(g){g.rounds=pnum(this.params.n,3,1,20);g.round=0},
  steps:[{id:'roundStart',dur:0,onEnter:function(g){g.round++;g.say('جولة '+g.round+' من '+g.rounds);g.resetRound()}}]});

add({id:'timer',name:'عداد وقت',doc:'وقت لكل جولة بالثواني، بيحكم مرحلة الرسم أو أي مرحلة بتستخدمه',params:{sec:60},
  init:function(g){g.timerSec=pnum(this.params.sec,60,5,600);g.timerLeft=g.timerSec},steps:[]});

add({id:'draw',name:'لوحة رسم',doc:'كل لاعب يرسم لوحده على لوحة خاصة، ومحدش يشوف لوحة التاني لحد التصويت',params:{sec:40},
  init:function(g){g.drawSec=pnum(this.params.sec,40,10,300)},
  steps:[{id:'draw',dur:function(g){return g.drawSec*Math.max(1,g.alive().length)},
    onEnter:function(g){g.drawings={};g.turnIdx=-1;g.turnPlayer=null;g.turnLeft=g.drawSec},
    onTick:function(g,dt){
      var alive=g.alive();if(!alive.length)return;
      var idx=Math.min(alive.length-1,Math.floor(g.t/g.drawSec));
      if(idx!==g.turnIdx){
        if(g.turnPlayer&&g.host.canvas)g.host.canvas.close(g.turnPlayer);
        g.turnIdx=idx;g.turnPlayer=alive[idx];g.turnLeft=g.drawSec;
        g.say('دور '+g.turnPlayer+' — لوحة خاصة');
        if(g.host.canvas)g.host.canvas.open(g.turnPlayer);
      }
      g.turnLeft=Math.max(0,g.drawSec-(g.t%g.drawSec));g.timerLeft=g.turnLeft;
    },
    onEnd:function(g){if(g.turnPlayer&&g.host.canvas)g.host.canvas.close(g.turnPlayer);g.turnPlayer=null}}]});

add({id:'prompt',name:'كلمة أو موضوع',doc:'موضوع عشوائي يتقال لكل اللاعبين قبل الرسم',params:{words:[]},
  init:function(g){var w=this.params.words;g.words=(Array.isArray(w)&&w.length)?w.slice(0,60):['بيت','قطة','شجرة','سيارة','شمس','سمكة']},
  steps:[{id:'prompt',dur:3,onEnter:function(g){g.word=g.words[Math.floor(Math.random()*g.words.length)];g.say('ارسم: '+g.word)}}]});

add({id:'vote',name:'تصويت',doc:'اللاعبين يصوتوا على بعض، والنتيجة بتحدد الأسوأ',params:{sec:20},
  init:function(g){g.votes={};g.worst=null;g.voteSec=pnum(this.params.sec,20,5,120)},
  steps:[{id:'vote',dur:function(g){return g.voteSec},onEnter:function(g){g.votes={};g.timerLeft=g.voteSec;g.say('صوّتوا: مين أسوأ رسمة؟');g.host.vote&&g.host.vote.open(g.players.slice(),function(from,to){g.castVote(from,to)})},
    onTick:function(g,dt){g.timerLeft=Math.max(0,(g.timerLeft||0)-dt)},
    onEnd:function(g){g.host.vote&&g.host.vote.close();g.worst=g.tally()}}]});

add({id:'eliminate',name:'إقصاء',doc:'اللي بياخد أعلى تصويت يخسر قلب، ولو قلوبه خلصت يخرج',params:{lives:2},
  init:function(g){g.maxLives=pnum(this.params.lives,2,1,9);g.each(function(p){g.lives[p]=g.maxLives})},
  steps:[{id:'result',dur:4,onEnter:function(g){
      if(!g.worst){g.say('مفيش تصويت');return}
      g.lives[g.worst]=Math.max(0,(g.lives[g.worst]||0)-1);
      g.say(g.worst+' خسر قلب ('+g.lives[g.worst]+' فاضل)');
      if(g.lives[g.worst]<=0){g.out[g.worst]=1;g.say(g.worst+' خرج من اللعبة')}
    }}]});

add({id:'scoreboard',name:'لوحة نتائج',doc:'عرض النقط والقلوب على الشاشة',params:{},
  init:function(g){},
  steps:[{id:'board',dur:0,onEnter:function(g){g.host.scoreboard&&g.host.scoreboard(g.rows())}}]});

/* ---------- engine ---------- */

function Engine(program,host){
  this.host=host||{};
  this.program=program||{};
  this.spec=(this.program.rules||[]).filter(function(r){return r&&RULES[r.id]});
  this.state={players:[],scores:{},lives:{},votes:{},drawings:{},out:{},round:0,rounds:1,phase:'',t:0,msg:'',word:'',worst:null};
  this.steps=[];this.i=0;this.done=false;this.result=null;
  var self=this,g=this;
  /* the engine's state fields are also readable on the engine itself, and the helpers
     are hung on the state object, because rule steps are called with the state. */
  var ST=this.state;
  ST.host=this.host;
  Object.keys(ST).forEach(function(k){if(k in g)return;Object.defineProperty(g,k,{get:function(){return ST[k]},set:function(v){ST[k]=v},configurable:true,enumerable:true})});
  g.say=function(t){g.state.msg=String(t);g.host.say&&g.host.say(String(t))};
  g.each=function(fn){g.state.players.forEach(function(p){if(!g.state.out[p])fn(p)})};
  g.resetRound=function(){g.state.votes={};g.state.worst=null};
  g.rows=function(){return g.state.players.map(function(p){return {name:p,lives:g.state.lives[p]||0,score:g.state.scores[p]||0,out:!!g.state.out[p]}})};
  g.castVote=function(from,to){if(!from||!to||from===to)return false;g.state.votes[from]=to;return true};
  g.tally=function(){var c={},v=g.state.votes;for(var k in v){var t=v[k];c[t]=(c[t]||0)+1}
    var best=null,bn=-1;for(var n in c){if(g.state.out[n])continue;if(c[n]>bn){bn=c[n];best=n}}
    return best};
  g.end=function(reason){if(g.done)return;g.done=true;g.result={reason:reason,winner:g.alive()[0]||null,round:g.state.round};g.host.end&&g.host.end(g.result)};
  g.alive=function(){return g.state.players.filter(function(p){return !g.state.out[p]})};
  ['say','each','resetRound','rows','castVote','tally','end','alive'].forEach(function(k){ST[k]=g[k]});
  // build steps: roundStart, rule steps, roundEnd - repeated per round
  var per=[],inits=[];
  this.spec.forEach(function(r){var d=RULES[r.id];var st={id:r.id,params:r.params||{},def:d};if(d.init)inits.push(function(){d.init.call(st,ST)});(d.steps||[]).forEach(function(s){per.push({id:s.id,dur:s.dur,onEnter:s.onEnter,onTick:s.onTick,onEnd:s.onEnd})})});
  this.per=per;this.inits=inits;
}
Engine.prototype.start=function(players){this.state.players=(players||[]).slice(0,8);this.i=0;this.done=false;var self=this;(this.inits||[]).forEach(function(f){try{f()}catch(e){}});this.enter(0);return this.state};
Engine.prototype.stepDur=function(s){return typeof s.dur==='function'?s.dur(this.state):(s.dur||0)};
Engine.prototype.enter=function(idx){
  if(this.done)return;
  if(idx>=this.per.length){ // end of round
    if(this.alive().length<=1){this.end('last');return}
    if(this.state.round>=this.state.rounds){this.end('rounds');return}
    this.i=0;var s0=this.per[0];this.state.phase=s0?s0.id:'';this.state.t=0;
    if(s0){if(s0.onEnter)s0.onEnter(this.state);if(this.stepDur(s0)<=0)this.next()}
    return;
  }
  this.i=idx;var s=this.per[idx];this.state.phase=s.id;this.state.t=0;
  if(s.onEnter)s.onEnter(this.state);
  if(this.stepDur(s)<=0)this.next();
};
Engine.prototype.next=function(){var s=this.per[this.i];if(s&&s.onEnd)s.onEnd(this.state);this.enter(this.i+1)};
Engine.prototype.tick=function(dt){
  if(this.done)return this.result;
  dt=Math.max(0,Math.min(.5,dt||0));
  var s=this.per[this.i];if(!s)return this.result;
  this.state.t+=dt;if(s.onTick)s.onTick(this.state,dt);
  var d=this.stepDur(s);if(d>0&&this.state.t>=d)this.next();
  return this.result;
};
Engine.prototype.castVote=function(from,to){return this.state.castVote?this.state.castVote(from,to):false};

window.AbloxRules={RULES:RULES,ORDER:ORDER,Engine:Engine,
  describe:function(){return ORDER.map(function(id){var r=RULES[id];return {id:id,name:r.name,doc:r.doc,params:r.params}})},
  has:function(id){return !!RULES[id]}};
})();

;
/* ==== rules3d.js ==== */
/* rules3d.js - runs a rules game (rules2.js) inside the app with a 3D world, a private
   drawing board per player, a vote screen and a scoreboard. The AI map builder calls
   AbloxRulesGame.start(spec) when the reply is a rules game instead of block items. */
(function(){
'use strict';
var host=null,game=null,raf=0,last=0,drawCtx=null,sheets={},voteCb=null,localName='انت',botAt=0,self=null;

function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function esc(s){return String(s==null?'':s).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c]})}

/* ---------- validation: plain Arabic, no jargon ---------- */
function validate(spec){
  var probs=[];
  if(!spec||typeof spec!=='object')return{ok:false,probs:['الرد مش مفهوم']};
  var rules=spec.rules;
  if(!Array.isArray(rules)||!rules.length)probs.push('مفيش قواعد في اللعبة');
  else{
    if(rules.length>8)probs.push('قواعد كتير أوي (الحد ٨)');
    var seen={};
    rules.forEach(function(r){
      if(!r||typeof r!=='object'){probs.push('قاعدة مش مكتوبة صح');return}
      var id=String(r.id||'');
      if(!window.AbloxRules.has(id)){probs.push('مفيش قاعدة اسمها "'+id+'"');return}
      if(seen[id])probs.push('القاعدة "'+id+'" متكررة');
      seen[id]=1;
      var d=window.AbloxRules.RULES[id],p=r.params||{};
      if(p&&typeof p!=='object')probs.push('إعدادات "'+id+'" مش صح');
      for(var k in p){if(!(k in (d.params||{})))probs.push('القاعدة "'+id+'" مفيهاش إعداد اسمه "'+k+'"')}
    });
    var ids=rules.map(function(r){return String(r&&r.id||'')});
    if(ids.indexOf('vote')>=0&&ids.indexOf('eliminate')<0&&ids.indexOf('scoreboard')<0)probs.push('تصويت من غير نتيجة ملهوش لازمة: ضيف eliminate أو scoreboard');
    if(ids.indexOf('vote')>=0&&ids.indexOf('draw')<0)probs.push('التصويت محتاج لوحة رسم قبله');
    if(ids.indexOf('timer')>=0&&ids.indexOf('draw')<0&&ids.indexOf('vote')<0)probs.push('عداد الوقت لوحده ميعملش لعبة: ضيف draw أو vote');
  }
  if(spec.world&&typeof spec.world!=='object')probs.push('إعدادات العالم مش صح');
  return{ok:!probs.length,probs:probs.slice(0,6)};
}

/* ---------- prompt: built from the live rule list, so a new rule shows up on its own ---------- */
function rulesDoc(){
  if(!window.AbloxRules)return '';
  /* short on purpose: the free model caps the whole prompt at 16000 characters and the map
     instructions already take most of it. id(params) + one line each, nothing else. */
  var lines=window.AbloxRules.describe().map(function(r){
    var ps=Object.keys(r.params||{}).map(function(k){return k+'='+JSON.stringify(r.params[k])}).join(',');
    return r.id+'('+ps+') '+String(r.doc||'').split(/[،.]/)[0].slice(0,34);
  });
  return '\nRULES GAMES: you may answer with a game of rules instead of map items. One JSON object, nothing else:\n'+
    '{"k":"game","name":"...","world":{"sky":"day|sunset|night","ground":"grass|sand|snow|stone"},"rules":[{"id":"...","params":{...}}]}\n'+
    'Only these rule ids exist, never invent one: '+lines.join(' ; ')+'\n'+
    'Drawing game (timer, then vote, worst loses): rounds(n=3), timer(sec=60), prompt(words=["بيت","قطة"]), draw(sec=40), vote(sec=20), eliminate(lives=2), scoreboard().\n'+
    'Use a rules game for turns, voting, drawing, rounds or elimination; use map items for places.';
}

/* ---------- 3D world ---------- */
var SKIES={day:['#2a6ea8','#7cc0e0','#cfe8f2','#eaf3e2'],sunset:['#2b3a6a','#c85f6a','#f2a06a','#f7d9a8'],night:['#070c1c','#16224a','#2b3f6e','#4a5f8a']};
var GROUND={grass:'#6fae5e',sand:'#d7b96a',snow:'#e8f2f7',stone:'#9aa0a6'};
function buildWorld(hostEl,spec){
  var cv=el('canvas','r3d-bg');hostEl.appendChild(cv);
  var W=hostEl.clientWidth||900,H=hostEl.clientHeight||520;
  var r=new THREE.WebGLRenderer({canvas:cv,antialias:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.setSize(W,H,false);
  var sc=new THREE.Scene();sc.fog=new THREE.Fog('#9fd0e8',30,110);
  var cam=new THREE.PerspectiveCamera(58,W/H,.1,400);cam.position.set(0,3.6,9);
  var w=(spec&&spec.world)||{},sky=SKIES[w.sky]||SKIES.day;
  var c=document.createElement('canvas');c.width=8;c.height=128;var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,0,128);
  g.addColorStop(0,sky[0]);g.addColorStop(.45,sky[1]);g.addColorStop(.72,sky[2]);g.addColorStop(1,sky[3]);
  x.fillStyle=g;x.fillRect(0,0,8,128);
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(180,24,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false})));
  sc.add(new THREE.HemisphereLight(0xdfefff,0x4a6a4a,(w.sky==='night')?.55:1.05));
  var sun=new THREE.DirectionalLight(0xfff2d0,(w.sky==='night')?.35:.9);sun.position.set(14,22,10);sc.add(sun);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshLambertMaterial({color:GROUND[w.ground]||GROUND.grass}));
  ground.rotation.x=-Math.PI/2;sc.add(ground);
  for(var i=0;i<10;i++){var a=i/10*Math.PI*2;
    var hill=new THREE.Mesh(new THREE.ConeGeometry(18+Math.random()*12,10+Math.random()*13,5),new THREE.MeshLambertMaterial({color:i%2?'#5f9a86':'#6aa07a'}));
    hill.position.set(Math.cos(a)*68,2,Math.sin(a)*68-12);sc.add(hill)}
  function tree(tx,tz,s){var gg=new THREE.Group();
    var tr=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.2*s,1.1*s,6),new THREE.MeshLambertMaterial({color:'#7a5636'}));tr.position.y=.55*s;gg.add(tr);
    var lf=new THREE.Mesh(new THREE.ConeGeometry(.9*s,2*s,7),new THREE.MeshLambertMaterial({color:'#3f8f4a'}));lf.position.y=1.8*s;gg.add(lf);
    gg.position.set(tx,0,tz);sc.add(gg)}
  tree(-6,-2,1.5);tree(6.5,-4,1.2);tree(-9,-9,1.8);tree(9,-11,1.4);tree(-2.5,-14,1.1);tree(3,-16,1.6);
  for(var k=0;k<6;k++){var b=new THREE.Mesh(new THREE.BoxGeometry(1.2+Math.random(),1+Math.random()*1.4,1.2+Math.random()),
    new THREE.MeshLambertMaterial({color:['#c9a86a','#9fb0c0','#b0c49a'][k%3]}));
    b.position.set((k%2?1:-1)*(3+Math.random()*7),.6,-3-Math.random()*9);sc.add(b)}
  var t0=performance.now();
  function loop(){if(!host||host.dead)return;raf=requestAnimationFrame(loop);
    var t=(performance.now()-t0)/1000;
    var cw=hostEl.clientWidth||W,ch=hostEl.clientHeight||H;
    if(cw!==W||ch!==H){W=cw;H=ch;r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
    cam.position.x=Math.sin(t*.12)*1.6;cam.position.y=3.3+Math.sin(t*.2)*.12;cam.lookAt(0,2.1,-4);
    r.render(sc,cam)}
  loop();
  return r;
}

/* ---------- boards ---------- */
function mkSheet(p){
  var d=el('div','r3d-sheet');d.id='r3d-sheet-'+p;
  d.appendChild(el('b',null,p));
  var c=document.createElement('canvas');c.width=250;c.height=180;d.appendChild(c);
  host.sheetsEl.appendChild(d);sheets[p]=c;
  var ctx=c.getContext('2d');ctx.fillStyle='#fdfdf7';ctx.fillRect(0,0,250,180);
  if(p===localName)wireDraw(c);
  return c;
}
function wireDraw(c){
  var ctx=c.getContext('2d'),on=false,col='#2b6fd6',buf=[],lastP=null,flushAt=0;
  function flush(){
    if(!buf.length)return;
    if(NET&&NET.role==='guest'&&NET.myTurn&&NET.send){
      var pts=(lastP?[lastP]:[]).concat(buf);lastP=buf[buf.length-1];
      NET.send('st',{id:NET.id,b:pts,c:col});
    }
    buf=[];
  }
  setInterval(function(){if(buf.length)flush()},140);
  function pos(e){var r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
  ctx.lineWidth=3.5;ctx.lineCap='round';ctx.lineJoin='round';
  c.style.touchAction='none';
  c.addEventListener('pointerdown',function(e){on=true;c.setPointerCapture(e.pointerId);var p=pos(e);ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(p[0],p[1]);lastP=p;buf.push(p)});
  c.addEventListener('pointermove',function(e){if(!on)return;var p=pos(e);ctx.lineTo(p[0],p[1]);ctx.stroke();buf.push(p)});
  c.addEventListener('pointerup',function(){on=false;flush()});
  c.addEventListener('pointercancel',function(){on=false});
}
function botStroke(p){
  var c=sheets[p];if(!c)return;var x=c.getContext('2d');
  var cols=['#2b6fd6','#d84a5a','#2f9e44','#f0a020','#8a3fb5'];
  x.strokeStyle=cols[Math.floor(Math.random()*cols.length)];x.lineWidth=3+Math.random()*3;x.lineCap='round';
  var cx=60+Math.random()*130,cy=45+Math.random()*90;x.beginPath();x.moveTo(cx,cy);
  for(var i=0;i<3;i++){cx+=(Math.random()-.5)*70;cy+=(Math.random()-.5)*60;x.lineTo(Math.max(6,Math.min(244,cx)),Math.max(6,Math.min(174,cy)))}
  x.stroke();
}
function showSheet(p){
  if(!sheets[p])mkSheet(p);
  Object.keys(sheets).forEach(function(k){var e=document.getElementById('r3d-sheet-'+k);if(e)e.style.display=(k===p)?'':'none'});
  var cur=document.getElementById('r3d-sheet-'+p);if(cur)cur.classList.add('on');
  host.sheetsEl.style.display='flex';
}
function hideSheet(p){var e=document.getElementById('r3d-sheet-'+p);if(e)e.classList.remove('on')}

/* ---------- shared UI ---------- */
var lastSig='',lastTurnPainted='';
function mountUI(spec){
  var wrap=el('div','r3d-wrap');wrap.id='r3dWrap';document.body.appendChild(wrap);
  var world=el('div','r3d-world');wrap.appendChild(world);
  var ui=el('div','r3d-ui');wrap.appendChild(ui);
  var board=el('div','r3d-board');board.appendChild(el('h3',null,'اللاعبين'));var rowsEl=el('div');board.appendChild(rowsEl);ui.appendChild(board);
  var timer=el('div','r3d-timer');timer.innerHTML='—<small>الوقت</small>';ui.appendChild(timer);
  var banner=el('div','r3d-banner','…');ui.appendChild(banner);
  var sheetsEl=el('div','r3d-sheets');ui.appendChild(sheetsEl);
  var voteEl=el('div','r3d-vote');ui.appendChild(voteEl);
  var endEl=el('div','r3d-end');var box=el('div','r3d-endbox');var h1=el('h1',null,'');var p1=el('p',null,'');
  box.appendChild(h1);box.appendChild(p1);var again=el('button',null,'العودة للاستوديو');box.appendChild(again);endEl.appendChild(box);ui.appendChild(endEl);
  var netBtn=el('button','r3d-net','🌐 العب مع أصحابك');ui.appendChild(netBtn);
  var mic=el('button','r3d-mic','🎤');mic.id='r3dMic';mic.onclick=function(){voiceToggle()};ui.appendChild(mic);
  var close=el('button','r3d-close','✕');ui.appendChild(close);
  close.onclick=function(){stop()};again.onclick=function(){stop()};
  host={wrap:wrap,world:world,ui:ui,rowsEl:rowsEl,timer:timer,banner:banner,sheetsEl:sheetsEl,voteEl:voteEl,endEl:endEl,endT:h1,endS:p1,dead:false,netBtn:netBtn};
  sheets={};drawCtx=null;lastSig='';
  buildWorld(world,spec);
  return host;
}
function paint(V){
  if(!host)return;
  var sig=[V.msg,V.phase,Math.ceil(V.tl||0),V.turn,(V.rows||[]).map(function(r){return r.name+r.lives+(r.out?1:0)}).join(','),V.end?1:0].join('|');
  if(sig!==lastSig){
    lastSig=sig;
    host.banner.textContent=V.msg||'…';
    host.timer.innerHTML=(V.tl==null?'—':Math.max(0,Math.ceil(V.tl)))+'<small>'+(V.phase==='vote'?'التصويت':V.phase==='draw'?'ارسم':V.phase==='result'?'النتيجة':'الوقت')+'</small>';
    host.rowsEl.innerHTML=(V.rows||[]).map(function(r){return '<div class="r3d-row'+(r.out?' out':'')+'"><span>'+esc(r.name)+'</span><span class="r3d-hearts">'+(r.lives>0?new Array(r.lives+1).join('♥'):'✖')+'</span></div>'}).join('');
  }
  var draw=(V.phase==='draw'&&V.turn&&V.mine);
  if(draw){
    if(V.turn!==lastTurnPainted){lastTurnPainted=V.turn;var cc=sheets[V.turn];if(cc){var cx=cc.getContext('2d');cx.fillStyle='#fdfdf7';cx.fillRect(0,0,250,180)}}
    showSheet(V.turn);
  }
  else if(host.voteEl.style.display!=='flex'){host.sheetsEl.style.display='none'}
  if(V.end&&host.endEl.style.display!=='flex'){
    host.endEl.style.display='flex';
    host.endT.textContent=(V.end.winner||'حد')+' فاز!';
    host.endS.textContent='خلصت اللعبة بعد '+V.end.round+(V.end.round===1?' جولة':' جولات');
    host.timer.innerHTML='🏆<small>انتهت</small>';
  }
}
function viewOf(s,mine){
  return {msg:s.msg,phase:s.phase,tl:(s.phase==='draw'?s.turnLeft:s.timerLeft),turn:s.turnPlayer,
    rows:game.rows(),mine:mine!==false,end:game.done?game.result:null};
}

/* ---------- single player ---------- */
function start(spec){
  stop();
  var v=validate(spec);if(!v.ok){var er=Error(v.probs[0]);er.probs=v.probs;throw er}
  try{localName=(window.infoSafe&&typeof profileData!=='undefined'&&profileData&&infoSafe(profileData).name)||localName}catch(e){}
  mountUI(spec);
  var adapter=localAdapter();
  game=new window.AbloxRules.Engine(spec,adapter);
  game.start([localName,'سارة','عمر']);
  self=game;
  host.netBtn.onclick=function(){openLobby(spec)};
  last=performance.now();
  (function loop(){
    if(!host||host.dead)return;raf=requestAnimationFrame(loop);
    var now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
    game.tick(dt);
    var s=game.state;
    if(s.phase==='draw'&&s.turnPlayer&&s.turnPlayer!==localName&&now-botAt>260){botAt=now;botStroke(s.turnPlayer)}
    paint(viewOf(s,true));
  })();
  return game;
}
function localAdapter(){
  return {
    say:function(t){if(host)host.banner.textContent=t},
    canvas:{open:showSheet,close:hideSheet},
    scoreboard:function(){},
    vote:{open:function(ps,cb){
      voteCb=cb;if(!host)return;
      host.sheetsEl.style.display='none';host.voteEl.innerHTML='';host.voteEl.style.display='flex';
      ps.forEach(function(p){host.voteEl.appendChild(voteCard(p,sheets[p],function(){return cb(localName,p)}))});
      setTimeout(function(){ps.forEach(function(q){if(q!==localName&&voteCb){var o=ps.filter(function(z){return z!==q});if(o.length)voteCb(q,o[Math.floor(Math.random()*o.length)])}})},900);
    },close:function(){if(host)host.voteEl.style.display='none'}},
    end:function(res){paint({msg:'',phase:'end',tl:null,rows:[],end:res})}
  };
}
function voteCard(p,src,tap){
  var d=el('div','r3d-card');d.id='r3d-card-'+p;
  var c=document.createElement('canvas');c.width=250;c.height=180;
  if(src&&src.getContext)c.getContext('2d').drawImage(src,0,0);
  else if(typeof src==='string'){var im=new Image();im.onload=function(){c.getContext('2d').drawImage(im,0,0,250,180)};im.src=src}
  var b=el('button',null,'صوّت لـ '+p);
  b.onclick=function(){if(!voteCb)return;Array.prototype.forEach.call(document.querySelectorAll('.r3d-card'),function(e){e.classList.remove('sel')});d.classList.add('sel');tap()};
  d.appendChild(c);d.appendChild(b);return d;
}

/* ---------- online over Supabase realtime (no PeerJS signaling) ---------- */
var RT='realtime:abt-rules-', RT_LOBBY='realtime:abt-rules-lobby';
var PUB=(typeof PUB_KEY!=='undefined'&&PUB_KEY)||(window.PUB_KEY||'sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL');
var NET=null;
function netCode(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<8;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function rtOpen(topic,onEvent,onOpen){
  if(typeof WebSocket==='undefined')return null;
  var ws;try{ws=new WebSocket('wss://zhnuyxompywksecthixe.supabase.co/realtime/v1/websocket?apikey='+PUB+'&vsn=1.0.0')}catch(e){return null}
  var ref=1;
  var send=function(ev,pl){try{if(ws.readyState===1)ws.send(JSON.stringify({topic:topic,event:'broadcast',payload:{type:'broadcast',event:ev,payload:pl},ref:String(ref++)}))}catch(e){}};
  ws.onopen=function(){
    ws.send(JSON.stringify({topic:topic,event:'phx_join',payload:{config:{broadcast:{self:false},presence:{key:''}}},ref:String(ref++)}));
    if(onOpen)onOpen(send);
  };
  ws.onmessage=function(e){
    var m;try{m=JSON.parse(e.data)}catch(_){return}
    if(!m||m.event!=='broadcast'||!m.payload)return;
    try{onEvent(m.payload.event,m.payload.payload)}catch(err){}
  };
  ws.onclose=function(){try{onEvent('__close',null)}catch(e){}};
  return {ws:ws,send:send,close:function(){try{ws.close()}catch(e){}}};
}
function lobbyStatus(t){var e=document.getElementById('r3dLobbyStatus');if(e)e.textContent=t;if(host&&host.banner)host.banner.textContent=t}
function openLobby(spec){
  spec=spec||null;
  window.__r3dSpec=spec;
  var L=document.getElementById('r3dLobby');if(L)L.remove();   /* always rebuild: a stale one must not swallow the tap */
  L=el('div','r3d-lobby');L.id='r3dLobby';
  L.appendChild(el('h2',null,'العب مع أصحابك'));
  L.appendChild(el('p',null,'السيرفر العام بيفضل مفتوح عشان أي حد يدخل عليك من غير كود.'));
  var b1=el('button','r3d-go','🌐 السيرفرات العامة'),b2=el('button',null,'اعمل غرفة بكود'),b3=el('button',null,'ادخل بكود'),b4=el('button','r3d-ghost','لوحدي مع روبوتات');
  [b1,b2,b3,b4].forEach(function(b){L.appendChild(b)});
  var list=el('div','r3d-rooms');list.id='r3dRooms';L.appendChild(list);
  var inp=el('input');inp.id='r3dCode';inp.placeholder='كود الغرفة';inp.maxLength=8;inp.style.display='none';L.appendChild(inp);
  var st=el('div','r3d-lstatus','');st.id='r3dLobbyStatus';L.appendChild(st);
  var back=el('button','r3d-ghost','رجوع');L.appendChild(back);
  back.onclick=function(){L.remove()};
  b1.onclick=function(){listRooms(list,st)};
  b2.onclick=function(){lobbyStatus('بفتح غرفة...');startNet(spec,{mode:'host',code:netCode()})};
  b3.onclick=function(){inp.style.display='block';inp.focus();b3.textContent='ادخل';b3.onclick=function(){
    var c=(inp.value||'').trim().toUpperCase();if(c.length<4){lobbyStatus('الكود ناقص');return}
    lobbyStatus('بدخل...');startNet(spec,{mode:'join',code:c})}};
  b4.onclick=function(){L.remove();start(spec)};
  (host&&host.ui?host.ui:document.body).appendChild(L);
}
function listRooms(box,st){
  box.innerHTML='';if(st)st.textContent='بشوف السيرفرات الشغالة...';
  var found={};
  var rt=rtOpen(RT_LOBBY,function(ev,d){
    if(ev==='here'&&d&&d.code&&!found[d.code]){found[d.code]={spec:d.spec||null,n:d.n||1};render()}
  },function(send){send('ask',{t:Date.now()})});
  function render(){
    box.innerHTML='';
    var codes=Object.keys(found);
    if(!codes.length){if(st)st.textContent='مفيش سيرفر شغال دلوقتي — افتح واحد واقعد فيه، أي حد هيشوفه';}
    else if(st)st.textContent='دوس على سيرفر تدخله';
    codes.forEach(function(c){
      var b=el('button','r3d-go','سيرفر '+c);
      b.onclick=function(){if(rt)rt.close();lobbyStatus('بدخل سيرفر '+c);startNet((found[c]&&found[c].spec)||window.__r3dSpec||{}, {mode:'join',code:c})};
      box.appendChild(b);
    });
  }
  setTimeout(function(){if(rt)rt.close()},4000);
}
function startNet(spec,opts){
  stop();
  if(opts.mode==='join'&&(!spec||!spec.rules||!spec.rules.length)){joinFetchSpec(opts.code);return}
  var v=validate(spec);if(!v.ok){var er=Error(v.probs[0]);er.probs=v.probs;throw er}
  try{localName=(window.infoSafe&&typeof profileData!=='undefined'&&profileData&&infoSafe(profileData).name)||localName}catch(e){}
  mountUI(spec);
  if(host.netBtn)host.netBtn.style.display='none';
  NET={spec:spec,role:'',code:opts.code||'',names:{},rt:null,send:null,lastSnap:0,myTurn:false,bots:{},id:opts.id||(opts.mode==='join'?('P'+Math.random().toString(36).slice(2,8)):('H'+(opts.code||'')))};
  registerVoice();
  if(opts.mode==='join')netGuest(opts.code);
  else netHost(spec,opts);
}
function netHost(spec,opts){
  var code=opts.code||netCode();
  lobbyStatus('بفتح السيرفر '+code+'...');
  var rt=rtOpen(RT+code,function(ev,d){hostEvent(ev,d)},function(send){
    NET.role='host';NET.code=code;NET.send=send;
    var L=document.getElementById('r3dLobby');if(L)L.remove();
    hostStart(spec);
    lobbyStatus('السيرفر شغال · الكود '+code);
    var ann=rtOpen(RT_LOBBY,function(){},function(s2){
      var tick=function(){s2('here',{code:code,n:1,name:localName,spec:NET&&NET.spec})};
      tick();NET.annT=setInterval(tick,3000);
    });
    NET.ann=ann;
  });
  NET.rt=rt;
}
function hostEvent(ev,d){
  try{window.__ev=window.__ev||{};window.__ev[ev]=(window.__ev[ev]||0)+1}catch(e){}
  if(!NET)return;
  if(ev==='hi'&&d&&d.name){
    var name=String(d.name).replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,12)||'لاعب';
    if(d.id)NET.names[d.id]=name;
    var g=NET.game;
    if(g&&g.state){
      var bot=null;for(var b in NET.bots){if(NET.bots[b]){bot=b;break}}
      if(bot){delete NET.bots[bot];var i=g.state.players.indexOf(bot);if(i>=0)g.state.players[i]=name;if(g.state.lives[bot]!==undefined){g.state.lives[name]=g.state.lives[bot];delete g.state.lives[bot]}}
      else if(g.state.players.length<6){g.state.players.push(name);g.state.lives[name]=g.state.maxLives||2}
      g.state.out[name]=0;
      if(host)host.banner.textContent=name+' دخل السيرفر';
      if(NET.send)NET.send('s',snapOf(g.state));
    }
    return;
  }
  if(ev==='want'){if(NET.send&&NET.spec)NET.send('spec',{spec:NET.spec});return}
  if(ev==='vj'||ev==='vo'||ev==='va'||ev==='vi'){voiceSignal(ev,d);return}
  if(ev==='st'&&d&&d.id&&Array.isArray(d.b)&&d.b.length){
    var me=NET.names[d.id];if(!me)return;
    var cv=sheets[me]||mkSheet(me);var x=cv.getContext('2d');
    x.strokeStyle=d.c||'#2b6fd6';x.lineWidth=3.5;x.lineCap='round';x.lineJoin='round';
    x.beginPath();x.moveTo(d.b[0][0],d.b[0][1]);
    for(var k=1;k<d.b.length;k++)x.lineTo(d.b[k][0],d.b[k][1]);
    x.stroke();
  }else if(ev==='cl'&&d&&d.id){
    var me2=NET.names[d.id],cv2=me2&&sheets[me2];
    if(cv2){var x2=cv2.getContext('2d');x2.fillStyle='#fdfdf7';x2.fillRect(0,0,250,180)}
  }else if(ev==='v'&&d&&d.id&&NET.game){
    var me3=NET.names[d.id];if(me3)NET.game.state.castVote(me3,String(d.to||''));
  }
}
function snapOf(s){
  return {t:'s',ph:s.phase,msg:s.msg,tl:(s.phase==='draw'?s.turnLeft:s.timerLeft),turn:s.turnPlayer,rows:NET.game?NET.game.rows():[]};
}
function hostStart(spec){
  var names=[localName,'روبوت ١','روبوت ٢'];
  NET.bots={};for(var i=1;i<names.length;i++)NET.bots[names[i]]=1;
  var adapter=localAdapter();
  adapter.vote={open:function(ps,cb){
    voteCb=cb;if(!host)return;
    host.sheetsEl.style.display='none';host.voteEl.innerHTML='';host.voteEl.style.display='flex';
    var cards=[];
    ps.forEach(function(p){
      var src=sheets[p],img=null;
      if(src){var t=document.createElement('canvas');t.width=320;t.height=240;t.getContext('2d').drawImage(src,0,0,320,240);img=t.toDataURL('image/jpeg',0.55)}
      cards.push({n:p,img:img});
      host.voteEl.appendChild(voteCard(p,src,function(){return cb(localName,p)}));
    });
    if(NET.send)NET.send('cards',{list:cards});
    setTimeout(function(){
      ps.forEach(function(q){
        if(q===localName||!voteCb)return;
        if(!NET.bots[q])return;
        var o=ps.filter(function(z){return z!==q});
        if(o.length)cb(q,o[Math.floor(Math.random()*o.length)]);
      });
    },1200);
  },close:function(){if(host)host.voteEl.style.display='none';if(NET&&NET.send)NET.send('cardsEnd',{})}};
  NET.game=game=new window.AbloxRules.Engine(spec,adapter);
  game.start(names);
  self=game;
  last=performance.now();
  (function loop(){
    if(!host||host.dead||!NET||NET.role!=='host')return;raf=requestAnimationFrame(loop);
    var now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;
    game.tick(dt);
    var s=game.state;
    if(s.phase==='draw'&&s.turnPlayer&&NET.bots[s.turnPlayer]&&now-botAt>260){botAt=now;botStroke(s.turnPlayer)}
    paint(viewOf(s,s.turnPlayer===localName));
  })();
  /* snapshots go out on their own timer, not on the animation frame: a host who switches
     apps, or a backgrounded tab, must keep the room in sync. */
  if(NET.snapT)clearInterval(NET.snapT);
  NET.snapT=setInterval(function(){
    if(!NET||NET.role!=='host'||!NET.game)return;
    var st=NET.game.state;
    /* bots draw from this timer too, so a backgrounded host still has real sheets at the vote */
    if(st.phase==='draw'&&st.turnPlayer&&NET.bots[st.turnPlayer])botStroke(st.turnPlayer);
    if(NET.send)NET.send('s',snapOf(st));
    if(NET.game.done&&NET.send)NET.send('e',{w:NET.game.result&&NET.game.result.winner,r:NET.game.result&&NET.game.result.round});
  },120);
}
function joinFetchSpec(code){
  lobbyStatus('بسأل السيرفر عن اللعبة...');
  var id='P'+Math.random().toString(36).slice(2,8),done=false;
  var rt=rtOpen(RT+code,function(ev,d){
    if(ev==='spec'&&d&&d.spec&&!done){done=true;try{rt.close()}catch(e){}startNet(d.spec,{mode:'join',code:code,id:id})}
  },function(send){send('want',{id:id})});
  setTimeout(function(){if(!done)lobbyStatus('مش لاقي السيرفر ده. اتأكد من الكود.')},4000);
}
function netGuest(code){
  var id=(NET&&NET.id)||('P'+Math.random().toString(36).slice(2,8));
  lobbyStatus('بدخل سيرفر '+code+'...');
  var rt=rtOpen(RT+code,function(ev,d){guestEvent(ev,d)},function(send){
    NET.role='guest';NET.code=code;NET.send=send;NET.id=id;
    send('hi',{id:id,name:localName});
    lobbyStatus('متصل · الكود '+code);
    var L=document.getElementById('r3dLobby');if(L)L.remove();
  });
  NET.rt=rt;
  setTimeout(function(){if(NET&&NET.role!=='guest')lobbyStatus('مش لاقي السيرفر ده. اتأكد من الكود.')},4000);
  /* if the host goes quiet the room says so instead of freezing on a dead screen */
  NET.watch=setInterval(function(){
    if(!NET||NET.role!=='guest')return;
    if(NET.lastRecv&&Date.now()-NET.lastRecv>6000&&!NET.hostGone){
      NET.hostGone=1;
      if(host){host.banner.textContent='السيرفر قفل · اعمل سيرفر جديد وكمّل'}
    }
  },2000);
}
function guestEvent(ev,d){
  try{window.__ev=window.__ev||{};window.__ev[ev]=(window.__ev[ev]||0)+1}catch(e){}
  if(!NET)return;
  if(ev==='vj'||ev==='vo'||ev==='va'||ev==='vi'){voiceSignal(ev,d);return}
  if(ev==='s'&&d){
    NET.lastRecv=Date.now();
    var mine=(d.turn===localName);
    NET.myTurn=mine&&d.ph==='draw';
    paint({msg:d.msg,phase:d.ph,tl:d.tl,turn:d.turn,rows:d.rows||[],mine:mine});
  }else if(ev==='cards'&&d){
    if(!host)return;
    host.sheetsEl.style.display='none';host.voteEl.innerHTML='';host.voteEl.style.display='flex';
    voteCb=function(){};
    (d.list||[]).forEach(function(k){
      host.voteEl.appendChild(voteCard(k.n,k.img,function(){if(NET&&NET.send)NET.send('v',{id:NET.id,to:k.n})}));
    });
  }else if(ev==='cardsEnd'){if(host)host.voteEl.style.display='none'}
  else if(ev==='e'&&d){if(host){host.endEl.style.display='flex';host.endT.textContent=(d.w||'حد')+' فاز!';host.endS.textContent='خلصت اللعبة بعد '+d.r+(d.r===1?' جولة':' جولات')}}
}
/* ---------- voice: peer to peer, Supabase carries only the signaling ---------- */
var VOICE={on:false,muted:false,stream:null,pcs:{},audios:{},id:'',started:0};
function vId(){return Math.random().toString(36).slice(2,10)}
function vSend(ev,pl){if(NET&&NET.send)NET.send(ev,pl)}
function micBtn(){return document.getElementById('r3dMic')}
function micState(txt){var b=micBtn();if(!b)return;b.textContent=VOICE.on?(VOICE.muted?'🔇':'🔴'):'🎤';b.title=VOICE.on?(VOICE.muted?'دوس تتكلم':'دوس تسكت'):'دردشة صوتية'}
function micNote(t){var b=micBtn();if(!b)return;b.title=t}
function voiceStart(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){micNote('الجهاز مش بيدعم الميكروفون');return}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(st){
    VOICE.stream=st;VOICE.on=true;VOICE.muted=false;VOICE.id=(NET&&NET.id)||VOICE.id||vId();VOICE.seen={};VOICE.started=Date.now();
    if(VOICE.beacon)clearInterval(VOICE.beacon);
    VOICE.beacon=setInterval(function(){if(VOICE.on)vSend('vj',{id:VOICE.id,re:1})},2500);
    micState();
    vSend('vj',{id:VOICE.id});
    /* offer to everyone already in the room */
    if(NET){for(var k in NET.names)if(k&&k!==VOICE.id)voiceOffer(k)}
  }).catch(function(e){
    var n=(e&&e.name)||'';
    var m=n==='NotAllowedError'?'الميكروفون مقفول للتطبيق. افتح إعدادات الجهاز، بعدين التطبيقات، بعدين Ablox، بعدين الأذونات، واسمح بالميكروفون.'
      :n==='NotReadableError'?'الجهاز مش قادر يفتح الميكروفون دلوقتي. يا تطبيق تاني شغال عليه، يا الميكروفون مقفول من إعدادات الأندرويد.'
      :n==='NotFoundError'?'مفيش ميكروفون في الجهاز ده.':'الميكروفون مش متاح دلوقتي.';
    micNote(m);alert(m);
  });
}
function voiceStop(){
  if(VOICE.beacon){clearInterval(VOICE.beacon);VOICE.beacon=0}
  VOICE.on=false;VOICE.muted=false;
  if(VOICE.stream){try{VOICE.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}VOICE.stream=null}
  for(var k in VOICE.pcs){try{VOICE.pcs[k].close()}catch(e){}}
  VOICE.pcs={};micState();
}
function voiceToggle(){if(!VOICE.on)voiceStart();else{VOICE.muted=!VOICE.muted;if(VOICE.stream)VOICE.stream.getAudioTracks().forEach(function(t){t.enabled=!VOICE.muted});micState()}}
function voicePc(peer){
  var pc=VOICE.pcs[peer];if(pc)return pc;
  try{pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})}catch(e){return null}
  VOICE.pcs[peer]=pc;
  if(VOICE.stream)try{VOICE.stream.getTracks().forEach(function(t){pc.addTrack(t,VOICE.stream)})}catch(e){}
  pc.onicecandidate=function(e){if(e.candidate)vSend('vi',{from:VOICE.id,to:peer,cand:e.candidate})};
  pc.ontrack=function(e){
    var a=VOICE.audios[peer];
    if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.style.display='none';VOICE.audios[peer]=a;document.body.appendChild(a)}
    a.srcObject=e.streams[0];var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});
  };
  pc.onconnectionstatechange=function(){window.__vState=window.__vState||{};window.__vState[peer]=pc.connectionState};
  return pc;
}
function voiceOffer(peer){
  if(!VOICE.on||!peer)return;
  var pc=voicePc(peer);if(!pc)return;
  pc.createOffer().then(function(off){return pc.setLocalDescription(off)}).then(function(){
    vSend('vo',{from:VOICE.id,to:peer,sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  }).catch(function(){});
}
function voiceAnswer(peer,sdp){
  if(!VOICE.on||!peer||!sdp)return;
  var pc=voicePc(peer);if(!pc)return;
  pc.setRemoteDescription(sdp).then(function(){return pc.createAnswer()}).then(function(ans){return pc.setLocalDescription(ans)}).then(function(){
    vSend('va',{from:VOICE.id,to:peer,sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  }).catch(function(){});
}
function voiceSignal(ev,d){
  if(!d)return;
  var from=d.from||d.id;
  if(!from)return;
  if(ev==='vj'){
    if(!VOICE.on)return;
    VOICE.id=VOICE.id||vId();
    if(from===VOICE.id)return;
    VOICE.seen=VOICE.seen||{};
    var known=VOICE.seen[from];
    VOICE.seen[from]=1;
    if(!d.re&&!known)vSend('vj',{id:VOICE.id,re:1});
    var ex=VOICE.pcs[from],now=Date.now();
    VOICE.lastOffer=VOICE.lastOffer||{};
    if(VOICE.id<from&&(!ex||ex.connectionState!=='connected')&&(!VOICE.lastOffer[from]||now-VOICE.lastOffer[from]>3000)){
      VOICE.lastOffer[from]=now;voiceOffer(from);
    }
  }else if(ev==='vo'&&d.to===VOICE.id){
    voiceAnswer(from,d.sdp);
  }else if(ev==='va'&&d.to===VOICE.id){
    var pc=VOICE.pcs[from];
    if(pc&&d.sdp)pc.setRemoteDescription(d.sdp).catch(function(){});
  }else if(ev==='vi'&&d.to===VOICE.id){
    var pc2=VOICE.pcs[from];
    if(pc2&&d.cand)pc2.addIceCandidate(d.cand).catch(function(){});
  }
}

function registerVoice(){
  try{
    var regs=window.AblVoiceRegs||(window.AblVoiceRegs=[]);
    if(regs.some(function(a){return a&&a.__r3d}))return;
    regs.push({__r3d:1,
      active:function(){return !!(NET&&NET.role)},
      peer:function(){return null},
      me:function(){return (NET&&(NET.id||NET.code))||''},
      others:function(){var out=[];if(!NET)return out;for(var k in NET.names)out.push({id:k,name:NET.names[k]});return out},
      screen:function(){return host&&host.wrap}});
  }catch(e){}
}
/* ---------- teardown ---------- */
function stop(){
  try{voiceStop()}catch(e){}
  try{if(NET&&NET.watch)clearInterval(NET.watch);if(NET&&NET.snapT)clearInterval(NET.snapT);if(NET&&NET.annT)clearInterval(NET.annT);if(NET&&NET.rt&&NET.rt.close)NET.rt.close();if(NET&&NET.ann&&NET.ann.close)NET.ann.close()}catch(e){}
  try{if(NET&&NET.peer)NET.peer.destroy()}catch(e){}
  NET=null;
  if(host){host.dead=true;try{host.wrap.remove()}catch(e){}host=null}
  if(raf){cancelAnimationFrame(raf);raf=0}
  game=null;self=null;sheets={};voteCb=null;lastSig='';
}
window.AbloxRulesGame={start:start,startNet:startNet,stop:stop,validate:validate,rulesDoc:rulesDoc,
  lobby:openLobby,net:function(){return NET&&{role:NET.role,code:NET.code,players:Object.keys(NET.names||{}).length,id:NET.id}},voice:function(){return {on:VOICE.on,id:VOICE.id,pcs:Object.keys(VOICE.pcs),seen:Object.keys(VOICE.seen||{}),state:window.__vState||{}}},
  active:function(){return !!game},state:function(){return game?game.state:null},engine:function(){return self}};
})();

;
/* ==== upd14.js ==== */
/* Update notice. Reads a small version file from the store and offers Update / Ignore.
   Local version comes from the shell (AbtShell.versionCode) or the constant below. */
(function () {
  var LOCAL = 47;                       /* bump with every build */
  var SRC = 'https://zhnuyxompywksecthixe.supabase.co/storage/v1/object/public/store/ablox-version.json';
  var SKIP = 'abt_upd_skip';
  var shown = false;
  function local() {
    try { if (window.AbtShell && AbtShell.versionCode) { var c = AbtShell.versionCode() | 0; if (c > 0) return c; } } catch (e) {}
    return LOCAL;
  }
  function skipped(code) { try { return (localStorage.getItem(SKIP) | 0) === code; } catch (e) { return false; } }
  function skip(code) { try { localStorage.setItem(SKIP, String(code)); } catch (e) {} }
  function el(t, css, txt) { var d = document.createElement(t); if (css) d.style.cssText = css; if (txt) d.textContent = txt; return d; }
  function show(code, url, note, name) {
    if (shown) return;
    shown = true;
    var ov = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(4,14,10,.82);display:flex;align-items:center;justify-content:center;padding:18px');
    ov.id = 'abtUpdOv'; ov.setAttribute('dir', 'rtl');
    var bx = el('div', 'max-width:420px;width:100%;background:#12241c;border:1px solid rgba(159,216,184,.35);border-radius:18px;padding:20px;text-align:center;font:600 16px Tahoma,Arial,sans-serif;color:#eaf6ee;line-height:1.7');
    var h = el('div', 'font-size:20px;color:#95dfc7;margin-bottom:8px', name ? ('تحديث جديد متاح · ' + name) : 'تحديث جديد متاح');
    var p = el('div', 'font-size:14px;color:#cfe6d9;margin-bottom:16px', (note || 'فيه نسخة أحدث من اللعبة. نزّلها عشان تلعب بأحدث حاجة.') + ' هتفتح صفحة itch.io بتاعة اللعبة.');
    var row = el('div', 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap');
    var go = el('button', 'flex:1;min-width:120px;min-height:48px;border:0;border-radius:12px;background:#3fae6a;color:#08150f;font:700 16px Tahoma,Arial;padding:12px', 'تحديث');
    var no = el('button', 'flex:1;min-width:120px;min-height:48px;border:0;border-radius:12px;background:#22362c;color:#cfe6d9;font:700 16px Tahoma,Arial;padding:12px', 'تجاهل');
    go.onclick = function () { try { location.href = url; } catch (e) {} };
    no.onclick = function () { try { ov.remove(); } catch (e) {} };
    row.appendChild(go); row.appendChild(no);
    bx.appendChild(h); bx.appendChild(p); bx.appendChild(row); ov.appendChild(bx);
    (document.body || document.documentElement).appendChild(ov);
  }
  function check() {
    var code = local();
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 6000);
    var o = { method: 'GET', cache: 'no-store' };
    if (ctl) o.signal = ctl.signal;
    fetch(SRC + '?t=' + Date.now(), o).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      clearTimeout(t);
      if (!j) return;
      var remote = j.versionCode | 0;
      if (remote <= code) return;
      var url = 'https://abtubegames.itch.io/ablox';
      show(remote, url, typeof j.note === 'string' ? String(j.note).slice(0, 160) : '', typeof j.versionName === 'string' ? String(j.versionName).slice(0, 12) : '');
    }).catch(function () { clearTimeout(t); });
  }
  function start() { setTimeout(check, 1200); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();

;
/* ==== wvguard.js ==== */
/* Old WebView guard. Plain ES5 on purpose: this file has to run on WebViews too old
   to parse the rest of the game. If the browser engine inside the phone is older than
   Chrome 92 the game cannot run, so say so instead of showing a blank screen. */
(function () {
  var MIN = 92;
  var ua = navigator.userAgent || '';
  var m = ua.match(/Chrome\/(\d+)/);
  var major = m ? parseInt(m[1], 10) : 0;
  if (major >= MIN) return;
  var ar = 'متصفح الموبايل الداخلي (WebView) قديم، واللعبة محتاجة نسخة أحدث عشان تشتغل. افتح جوجل بلاي وحدّث تطبيق «Android System WebView» أو «Chrome»، وبعدها افتح اللعبة تاني.';
  function draw() {
    var d = document.createElement('div');
    d.id = 'abtWvOld';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0e1a16;color:#e8f3ec;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
      'padding:28px;text-align:center;font:600 17px Tahoma,Arial,sans-serif;line-height:1.7';
    var t = document.createElement('div');
    t.textContent = 'تحديث مطلوب';
    t.style.cssText = 'font-size:22px;color:#95dfc7';
    var p = document.createElement('div');
    p.textContent = ar;
    p.style.maxWidth = '520px';
    var v = document.createElement('div');
    v.textContent = 'إصدار المتصفح: Chrome ' + (major || '?') + ' · المطلوب ' + MIN + ' أو أحدث';
    v.style.cssText = 'font-size:12px;color:#9fb8ab';
    d.appendChild(t); d.appendChild(p); d.appendChild(v);
    (document.body || document.documentElement).appendChild(d);
  }
  if (document.body) draw();
  else document.addEventListener('DOMContentLoaded', draw);
})();
