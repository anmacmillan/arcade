// Moblox — Eurostar-Resilient Two-Sister Firebase Co-op (position, gear, emotes, leaderboard & chat!)
import { COOP_DB, PRESETS } from './state.js';
import { buildRobloxAvatar, animateAvatar } from './avatar.js';

const myId = localStorage.getItem('moblox.cid') || (() => {
  const id = 'p_' + Math.random().toString(36).slice(2, 9);
  try { localStorage.setItem('moblox.cid', id); } catch { /* ignore */ }
  return id;
})();

export function createCoopManager(scene, callbacks = {}) {
  const peers = new Map(); // id -> { avatar, tx, ty, tz, tf, name, stage, rebirths, emote, lastChatId, eqSig, t }
  let lastSyncSent = 0;
  let coopEs = null;
  let coopBackoffUntil = 0;
  let coopFailCount = 0;
  let coopReconnectTimer = null;
  let active = false;
  let lastOutboundChat = { text: '', id: 0 };

  function openCoopStream() {
    if (coopEs) { try { coopEs.close(); } catch {} coopEs = null; }
    if (navigator.onLine === false) return;
    try {
      const es = new EventSource(`${COOP_DB}.json`);
      coopEs = es;
      const ingest = (id, data) => {
        if (!data || id === myId || Date.now() - (data.t || 0) > 22000) return;
        const eqSig = JSON.stringify([data.style, data.eq, data.name, data.rebirths]);
        let peer = peers.get(id);
        if (!peer || peer.eqSig !== eqSig) {
          if (peer) scene.remove(peer.avatar.root);
          const av = buildRobloxAvatar(data.style || PRESETS.teal, data.eq || {}, {
            name: data.name || 'Sister',
            rebirths: data.rebirths || 0,
            isSister: true,
          });
          scene.add(av.root);
          peer = {
            avatar: av,
            tx: data.x || 0, ty: data.y || 0, tz: data.z || 0, tf: data.f || 0,
            name: data.name || 'Sister',
            stage: data.stage || 0,
            rebirths: data.rebirths || 0,
            emote: data.emote || null,
            lastChatId: peer?.lastChatId || 0,
            eqSig,
            t: data.t,
          };
          av.root.position.set(peer.tx, peer.ty, peer.tz);
          peers.set(id, peer);
        } else {
          peer.tx = data.x; peer.ty = data.y; peer.tz = data.z; peer.tf = data.f || 0;
          peer.stage = data.stage || 0;
          peer.rebirths = data.rebirths || 0;
          peer.emote = data.emote || null;
          peer.t = data.t;
        }
        if (data.chat && data.chatId && data.chatId !== peer.lastChatId) {
          peer.lastChatId = data.chatId;
          peer.avatar.setSpeech(data.chat, 4.8);
          callbacks.onPeerChat?.(peer.name, data.chat, peer.rebirths);
        }
        callbacks.onPeerSeen?.(true);
      };
      es.addEventListener('open', () => {
        coopFailCount = 0;
        coopBackoffUntil = 0;
      });
      es.addEventListener('put', e => {
        try {
          const { path, data } = JSON.parse(e.data);
          if (!data) return;
          const parts = path.split('/').filter(Boolean);
          if (!parts.length) Object.entries(data).forEach(([k, v]) => ingest(k, v));
          else ingest(parts[0], data);
        } catch { /* ignore malformed frame */ }
      });
      es.onerror = () => {
        try { es.close(); } catch {}
        if (coopEs === es) coopEs = null;
        coopFailCount = Math.min(coopFailCount + 1, 5);
        const waitMs = Math.min(30000, 4000 * coopFailCount);
        coopBackoffUntil = Date.now() + waitMs;
        clearTimeout(coopReconnectTimer);
        coopReconnectTimer = setTimeout(() => { if (active) openCoopStream(); }, waitMs);
      };
    } catch { /* offline solo play works fine */ }
  }

  function start() {
    active = true;
    openCoopStream();
    window.addEventListener('online', () => {
      coopFailCount = 0;
      coopBackoffUntil = 0;
      if (active) openCoopStream();
    });
  }

  function broadcastChat(text) {
    lastOutboundChat = { text: String(text).slice(0, 60), id: Date.now() };
    lastSyncSent = 0; // send immediately
  }

  function pushState(payload) {
    if (navigator.onLine === false) return;
    const now = Date.now();
    if (now < coopBackoffUntil || now - lastSyncSent < 260) return;
    lastSyncSent = now;
    fetch(`${COOP_DB}/${myId}.json`, {
      method: 'PUT',
      body: JSON.stringify({
        x: +payload.x.toFixed(2),
        y: +payload.y.toFixed(2),
        z: +payload.z.toFixed(2),
        f: +payload.facing.toFixed(2),
        name: payload.name,
        stage: payload.stage,
        rebirths: payload.rebirths,
        emote: payload.emote || null,
        style: payload.style,
        eq: payload.eq,
        chat: lastOutboundChat.text,
        chatId: lastOutboundChat.id,
        t: now,
      }),
      cache: 'no-store',
    }).then(r => {
      if (r.ok) {
        coopFailCount = 0;
        coopBackoffUntil = 0;
        if (!coopEs) openCoopStream();
      }
    }).catch(() => {
      coopFailCount = Math.min(coopFailCount + 1, 5);
      coopBackoffUntil = Date.now() + Math.min(30000, 5000 * coopFailCount);
    });
  }

  function update(dt, clock, hidden = false) {
    let anyLive = false;
    for (const [id, peer] of peers.entries()) {
      if (Date.now() - peer.t > 22000) {
        scene.remove(peer.avatar.root);
        peers.delete(id);
        continue;
      }
      anyLive = true;
      const r = peer.avatar.root;
      r.visible = !hidden;
      if (peer.emote !== peer.emoteWas) { peer.emoteWas = peer.emote; peer.emoteT = 0; }
      peer.emoteT = (peer.emoteT || 0) + dt;
      const moved = Math.hypot(peer.tx - r.position.x, peer.tz - r.position.z);
      r.position.x += (peer.tx - r.position.x) * Math.min(1, dt * 10);
      r.position.y += (peer.ty - r.position.y) * Math.min(1, dt * 10);
      r.position.z += (peer.tz - r.position.z) * Math.min(1, dt * 10);
      let df = peer.tf - r.rotation.y;
      while (df > Math.PI) df -= Math.PI * 2;
      while (df < -Math.PI) df += Math.PI * 2;
      r.rotation.y += df * Math.min(1, dt * 12);
      animateAvatar(peer.avatar, {
        onGround: true,
        moving: moved > 0.05,
        walkPh: clock * 12,
        emote: peer.emote,
        emoteT: peer.emoteT,
      }, dt, clock);
    }
    callbacks.onPeerSeen?.(anyLive);
  }

  function getFirstActivePeer() {
    return [...peers.values()].find(p => Date.now() - p.t < 15000) || null;
  }

  function getLeaderboardRows() {
    return [...peers.entries()].map(([id, p]) => ({
      id,
      name: p.name,
      stage: (p.stage || 0) + 1,
      rebirths: p.rebirths || 0,
      kind: 'sister',
    }));
  }

  return { start, pushState, broadcastChat, update, getFirstActivePeer, getLeaderboardRows };
}
