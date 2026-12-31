// Moblox — Classic Roblox HUD, Leaderboard, Chat, 6-Slot Hotbar, Egg Hatchery, Tower HUD, Fashion Show & Shop
import {
  SAVE, persist, PRESETS, CATALOG, EGGS, RARITY_META, EMOTES, QUICK_CHATS,
  HAIRSTYLES, OUTFITS, FABRICS, SFX, audio, isMuted, toggleMute, isMusicOn, toggleMusic, startMusicIfEnabled, coinMult,
} from './state.js';
import { TOWER_MUTATORS } from './tower.js';
import { themeMatch, showPets } from './fashion.js';
import { makeFabricCanvas } from './couture.js';

const $ = id => document.getElementById(id);

export function createUI(actions) {
  let activeTab = 'pets';
  let bannerTimer = 0;
  let chatUnread = 0;
  const chatHistory = [];

  const isWide = () => window.innerWidth >= 900;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function showBanner(text, secs = 2.6) {
    const b = $('stageBanner');
    b.textContent = text;
    b.classList.add('on');
    bannerTimer = secs;
  }

  function tickBanner(dt) {
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) $('stageBanner').classList.remove('on');
    }
  }

  function popText(msg, bad = false) {
    const d = document.createElement('div');
    d.className = 'pop' + (bad ? ' bad' : '');
    d.textContent = msg;
    $('hud').appendChild(d);
    setTimeout(() => d.remove(), 1050);
  }

  function updateHud(stageIdx, totalStages, mode = 'obby', towerFloor = 1) {
    $('stagePill').textContent = mode === 'tower'
      ? `🗼 Floor ${towerFloor} / 6`
      : mode === 'fashion'
      ? '👗 Fashion Show'
      : `Stage ${stageIdx + 1} / ${totalStages}`;
    $('coinPill').textContent = `🪙 ${SAVE.coins}`;
    const rb = $('rebirthPill');
    if (rb) {
      const hasMeta = SAVE.rebirths > 0 || SAVE.towerWins > 0 || SAVE.fashionWins > 0;
      if (hasMeta) {
        rb.style.display = 'inline-flex';
        const parts = [];
        if (SAVE.rebirths > 0) parts.push(`👑${SAVE.rebirths}`);
        if (SAVE.towerWins > 0) parts.push(`🏆${SAVE.towerWins}`);
        if (SAVE.fashionWins > 0) parts.push(`👗${SAVE.fashionWins}`);
        parts.push(`×${coinMult().toFixed(1)}`);
        rb.textContent = parts.join(' ');
      } else {
        rb.style.display = 'none';
      }
    }
    const modeBtn = $('modeBtn');
    if (modeBtn) {
      modeBtn.textContent = mode === 'tower' ? '🌈 Obby' : '🗼 Tower';
      modeBtn.classList.toggle('towerActive', mode === 'tower');
    }
    const fBtn = $('fashionBtn');
    if (fBtn) {
      fBtn.textContent = mode === 'fashion' ? '🌈 Obby' : '👗 Fashion';
      fBtn.classList.toggle('towerActive', mode === 'fashion');
    }
    $('towerHud')?.classList.toggle('hidden', mode !== 'tower');
    $('fashionHud')?.classList.toggle('hidden', mode !== 'fashion');
    document.body.dataset.mode = mode;
    // Keep joystick & jump active in ALL modes so you can freely walk around the 3D Boutique & Runway!
    const inFashion = mode === 'fashion';
    if ($('hotbarWrap')) $('hotbarWrap').style.display = inFashion ? 'none' : '';
    if (inFashion) {
      $('lbBox')?.classList.add('hidden');
    } else if (window.innerWidth >= 740) {
      $('lbBox')?.classList.remove('hidden');
    }

    const sc = $('shopCoins');
    if (sc) sc.textContent = `🪙 ${SAVE.coins}`;
    renderHotbar();
  }

  /* -------- Dress to Impress: theme invitation, boutique wardrobe, runway bar & results -------- */
  const WARDROBE_TABS = [
    { id: 'style',  icon: '👗', label: 'Style' },
    { id: 'fabric', icon: '🎨', label: 'Fabric' },
    { id: 'hair',   icon: '💇‍♀️', label: 'Hair' },
    { id: 'wings',  icon: '🦋', label: 'Wings' },
    { id: 'crown',  icon: '👑', label: 'Crown' },
    { id: 'pet',    icon: '🐾', label: 'Pet' },
  ];
  const DRESS_COLOURS = [
    ['#ff6ab5', 'Candy pink'], ['#ff85a2', 'Rose'], ['#ff4d6d', 'Ruby'], ['#ffb830', 'Gold'], ['#ffe46b', 'Lemon'], ['#32d583', 'Emerald'], ['#1ed2c5', 'Teal'],
    ['#78e8ff', 'Ice blue'], ['#5e60ce', 'Sapphire'], ['#4a1c78', 'Violet'], ['#341c54', 'Plum'], ['#1f3566', 'Navy'], ['#1d1f2b', 'Midnight'], ['#f4f4f8', 'Pearl'],
  ];
  const HAIR_COLOURS = [['#ffd873', 'Golden'], ['#6b4228', 'Chestnut'], ['#1d1828', 'Raven'], ['#d9534f', 'Ginger'], ['#ff85d8', 'Pink'], ['#78e8ff', 'Blue'], ['#f5f5f5', 'Silver']];
  let wardrobeOpen = false, wardrobeTab = 'style', builtTab = null;
  let show = null; // latest { fState, style, eq, podiumInfo }
  let rectCache = null, rectAt = 0, themeB = 0;
  const slotPics = new Map(); // last picture shown in each card, so recolouring never flashes blank
  const fabricPics = new Map();
  const nameOf = (list, id) => list.find(i => i.id === id)?.name || id;

  function setWardrobe(open, tab) {
    wardrobeOpen = open;
    if (tab) wardrobeTab = tab;
    if (!open) builtTab = null;
  }

  const clockText = secs => { const t = Math.max(0, Math.ceil(secs)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

  function renderFashionUI(fState, style, eq, podiumInfo = null) {
    show = { fState, style, eq, podiumInfo };
    rectCache = null;
    const cur = fState.contestants[fState.walkIdx];
    const view = fState.phase === 'podium' ? 'podium'
      : fState.phase === 'runway' ? (cur?.isMe ? 'strut' : 'judge')
      : wardrobeOpen ? 'studio' : 'walk';
    document.body.dataset.salon = view;
    renderThemeCard(view, cur);
    $('fashionWardrobe').classList.toggle('hidden', view !== 'studio');
    $('studioSpin').classList.toggle('hidden', view !== 'studio');
    $('fashionRunwayBar').classList.toggle('hidden', fState.phase !== 'runway');
    $('fashionPodiumBox').classList.toggle('hidden', view !== 'podium');
    if (view === 'studio') renderWardrobe();
    else if (fState.phase === 'runway') renderRunwayBar(cur);
    else if (view === 'podium' && podiumInfo) renderPodium(podiumInfo);
  }

  function renderThemeCard(view, cur) {
    const { fState, style, eq } = show, th = fState.theme, bar = $('fashionThemeBar');
    if (view === 'studio') {
      const m = themeMatch(style, eq, th);
      const or = (list, ids) => ids.filter(i => i !== 'none').map(i => nameOf(list, i)).join(' or ');
      const rows = [
        ['colour', `<span class="tcDots">${th.colors.slice(0, 4).map(c => `<i style="background:${c}"></i>`).join('')}</span>`],
        ['outfit', escapeHtml(or(OUTFITS, th.outfits))],
        ['wings', escapeHtml(or(CATALOG.wings, th.wings))],
        ['crown', escapeHtml(or(CATALOG.hats, th.hats))],
        ['pet', 'Any pet'],
      ];
      const n = Object.values(m).filter(Boolean).length;
      bar.innerHTML = `
        <div class="tcKicker">Tonight’s theme</div>
        <div class="tcName">${escapeHtml(th.name)}</div>
        <div class="tcHint">${escapeHtml(th.hint)}</div>
        <ul class="tcList">${rows.map(([k, t]) => `<li class="${m[k] ? 'ok' : ''}"><b>${m[k] ? '✓' : ''}</b><span>${t}</span></li>`).join('')}</ul>
        <div class="tcFoot"><span class="tcStars">${'★'.repeat(n)}<em>${'★'.repeat(5 - n)}</em></span><span class="tcTime">${clockText(fState.timer)}</span></div>`;
    } else if (view === 'walk') {
      bar.innerHTML = `
        <div class="tcName">${escapeHtml(th.name)} <span class="tcTime">${clockText(fState.timer)}</span></div>
        <div class="tcBtns"><button class="bqBtn" id="openWardrobeBtn" type="button">👗 Dress up</button><button class="bqBtn go" id="quickWalkBtn" type="button">✨ Walk runway ▶</button></div>`;
      $('openWardrobeBtn').onclick = () => { audio(); actions.onWardrobe(true, wardrobeTab); };
      $('quickWalkBtn').onclick = () => { audio(); actions.onFashionWalk(); };
    } else {
      bar.innerHTML = `<div class="tcName">${escapeHtml(th.name)}</div>${view === 'podium' ? '' : `<div class="tcHint">${cur?.isMe ? 'Your moment on the catwalk' : `Now modelling: ${escapeHtml(cur?.name || '')}`}</div>`}`;
    }
  }

  function fabricPic(id, shirt) {
    const key = `${id}|${shirt}`;
    if (!fabricPics.has(key)) fabricPics.set(key, makeFabricCanvas(id, shirt).toDataURL('image/jpeg', 0.85));
    return fabricPics.get(key);
  }

  /** What each picture card should photograph. */
  function photoFor(tab, id, style, eq) {
    if (id === 'none') return null;
    const look = [style.shirt, style.fabric, style.pants, style.skin, style.hair].join();
    if (tab === 'style') return [`o|${id}|${look}|${style.hairstyle}`, { view: 'outfit', style: { ...style, outfit: id } }];
    if (tab === 'hair') return [`h|${id}|${look}|${style.outfit}`, { view: 'head', style: { ...style, hairstyle: id } }];
    if (tab === 'wings') return [`w|${id}|${look}|${style.outfit}|${style.hairstyle}`, { view: 'wings', style, eq: { wings: id } }];
    if (tab === 'crown') return [`c|${id}|${look}|${style.outfit}|${style.hairstyle}`, { view: 'hat', style, eq: { hat: id } }];
    return [`p|${id}`, { view: 'pet', pet: id }];
  }

  const card = (kind, tab, it) => `
    <button class="wCard" data-kind="${kind}" data-val="${it.id}" type="button">
      <span class="wPic" data-slot="${tab}|${it.id}">${it.id === 'none' ? '<span class="wNone">None</span>' : `<span class="wWait">${it.emoji}</span>`}</span>
      <span class="wName">${it.id === 'none' ? it.name : `${it.emoji} ${escapeHtml(it.name)}`}</span>
    </button>`;
  const gems = (title, kind, cols) => `
    <h3 class="wSec">${title}</h3>
    <div class="wGems">${cols.map(([c, n]) => `<button class="wGem" data-kind="${kind}" data-val="${c}" style="--g:${c}" title="${n}" aria-label="${n}" type="button"></button>`).join('')}</div>`;

  function panelHtml(tab) {
    const grid = (kind, list) => `<div class="wGrid">${list.map(it => card(kind, tab, it)).join('')}</div>`;
    if (tab === 'style') return grid('outfit', OUTFITS) + gems('Colour', 'shirt', DRESS_COLOURS);
    if (tab === 'fabric') return `<div class="wGrid">${FABRICS.map(it => `
        <button class="wCard cloth" data-kind="fabric" data-val="${it.id}" type="button"><span class="wPic" data-cloth="${it.id}"></span><span class="wName">${it.emoji} ${escapeHtml(it.name)}</span></button>`).join('')}</div>` + gems('Colour', 'shirt', DRESS_COLOURS);
    if (tab === 'hair') return grid('hairstyle', HAIRSTYLES) + gems('Hair colour', 'hair', HAIR_COLOURS);
    if (tab === 'wings') return grid('wings', CATALOG.wings);
    if (tab === 'crown') return grid('hat', CATALOG.hats);
    return grid('pet', showPets(SAVE.owned.pets));
  }

  function renderWardrobe() {
    const box = $('fashionWardrobe');
    if (!box.firstElementChild) {
      box.innerHTML = `
        <header class="wHead"><h2>The Wardrobe</h2><button class="wClose" id="closeWardrobeBtn" type="button" aria-label="Close wardrobe">✕</button></header>
        <nav class="wTabs" role="tablist">${WARDROBE_TABS.map(t => `<button class="wTab" role="tab" data-tab="${t.id}" type="button"><span>${t.icon}</span>${t.label}</button>`).join('')}</nav>
        <div class="wPanel" id="wPanel"></div>
        <footer class="wFoot"><button class="bqBtn" id="surpriseBtn" type="button">🎲 Surprise me!</button><button class="bqBtn go" id="walkRunwayBtn" type="button">✨ Walk runway ▶</button></footer>`;
      $('closeWardrobeBtn').onclick = () => { audio(); actions.onWardrobe(false); };
      $('surpriseBtn').onclick = () => { audio(); actions.onFashionSurprise(); };
      $('walkRunwayBtn').onclick = () => { audio(); actions.onFashionWalk(); };
      box.querySelectorAll('.wTab').forEach(b => b.onclick = () => { audio(); SFX.chat(); wardrobeTab = b.dataset.tab; actions.onStudioTab(wardrobeTab); renderWardrobe(); });
      $('wPanel').onclick = e => {
        const b = e.target.closest('[data-kind]');
        if (b) { audio(); actions.onFashionPick(b.dataset.kind, b.dataset.val); }
      };
    }
    const panel = $('wPanel'), { style, eq } = show;
    if (builtTab !== wardrobeTab) {
      builtTab = wardrobeTab;
      actions.clearThumbs();
      panel.innerHTML = panelHtml(wardrobeTab);
      panel.scrollTop = 0;
      box.querySelectorAll('.wTab').forEach(t => { const on = t.dataset.tab === wardrobeTab; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    }
    // Ticks
    const worn = { outfit: style.outfit || 'skirt', fabric: style.fabric || 'satin', shirt: style.shirt, hairstyle: style.hairstyle || 'ponytails', hair: style.hair, wings: eq.wings, hat: eq.hat, pet: eq.pet };
    panel.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', worn[b.dataset.kind] === b.dataset.val));
    // Pictures: real cloth & real 3D try-ons
    panel.querySelectorAll('[data-cloth]').forEach(p => { p.style.backgroundImage = `url(${fabricPic(p.dataset.cloth, style.shirt)})`; });
    panel.querySelectorAll('[data-slot]').forEach(p => {
      const [tab, id] = p.dataset.slot.split('|'), photo = photoFor(tab, id, style, eq);
      if (!photo) return;
      const put = url => { slotPics.set(p.dataset.slot, url); if (p.isConnected && p.dataset.want === photo[0]) p.innerHTML = `<img src="${url}" alt="" draggable="false">`; };
      if (p.dataset.want === photo[0] && p.querySelector('img')) return;
      p.dataset.want = photo[0];
      const now = actions.thumb(photo[0], photo[1], put);
      if (now) put(now);
      else if (slotPics.has(p.dataset.slot) && !p.querySelector('img')) p.innerHTML = `<img src="${slotPics.get(p.dataset.slot)}" alt="" draggable="false">`;
    });
  }

  function renderRunwayBar(cur) {
    const bar = $('fashionRunwayBar');
    if (cur?.isMe) {
      bar.innerHTML = `
        <div class="rwLbl">Strut your stuff! <small>Strike a pose for bonus stars</small></div>
        <div class="rwRow">
          <button class="bqBtn" data-fpose="starPose" type="button">✨ Star pose</button>
          <button class="bqBtn" data-fpose="dance" type="button">💃 Dance</button>
          <button class="bqBtn" data-fpose="wave" type="button">👋 Wave</button>
          <button class="bqBtn" data-fpose="flip" type="button">🤸 Flip</button>
          <button class="bqBtn go" id="doneWalkBtn" type="button">Done ▶</button>
        </div>`;
      bar.querySelectorAll('[data-fpose]').forEach(b => b.onclick = () => { audio(); actions.onFashionPose(b.dataset.fpose); });
      $('doneWalkBtn').onclick = () => { audio(); actions.onFashionNextWalker(); };
    } else if (cur) {
      bar.innerHTML = `
        <div class="rwLbl">You’re the judge! <small>How well does ${escapeHtml(cur.name)} suit the theme?</small></div>
        <div class="rwRow stars" id="voteRow">${[1, 2, 3, 4, 5].map(n => `<button class="voteStar" data-vote="${n}" type="button" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}</div>`;
      const row = $('voteRow'), light = n => row.querySelectorAll('[data-vote]').forEach(b => b.classList.toggle('lit', Number(b.dataset.vote) <= n));
      row.onpointerover = e => { const b = e.target.closest('[data-vote]'); if (b) light(Number(b.dataset.vote)); };
      row.onpointerleave = () => light(0);
      let voted = false;
      row.onclick = e => {
        const b = e.target.closest('[data-vote]');
        if (!b || voted) return;
        voted = true; audio(); SFX.coin();
        light(Number(b.dataset.vote)); row.onpointerleave = row.onpointerover = null;
        const who = show.fState.walkIdx;
        setTimeout(() => { if (show.fState.phase === 'runway' && show.fState.walkIdx === who) actions.onFashionVote(Number(b.dataset.vote)); }, 420);
      };
    }
  }

  function renderPodium(info) {
    const medals = ['🥇', '🥈', '🥉', '🎀'];
    const praise = ['You won the show!', 'So close! Second place!', 'Third place, lovely look!', 'Great style! Try again?'][Math.min(info.myPlace - 1, 3)];
    $('fashionPodiumBox').innerHTML = `
      <h2>${praise}</h2>
      ${info.gained ? `<p class="pdPrize">Your prize: +${info.gained} 🪙</p>` : ''}
      <div class="pdList">${info.ranked.map((c, i) => `
        <div class="pdRow ${c.isMe ? 'me' : ''}"><span class="pdMedal">${medals[i] || '✨'}</span><span class="pdName">${escapeHtml(c.name)}</span><span class="pdScore">★ ${c.score.toFixed(1)}</span></div>`).join('')}</div>
      <button class="bqBtn go" id="nextFashionBtn" type="button">👗 Next theme ▶</button>
      <button class="bqBtn" id="exitFashionBtn" type="button">🌈 Back to the obby</button>`;
    $('nextFashionBtn').onclick = () => { audio(); actions.onFashionNextRound(); };
    $('exitFashionBtn').onclick = () => { audio(); actions.onToggleFashion(); };
  }

  function updateFashionTimer(fState) {
    const el = fState.phase === 'dress' && $('fashionThemeBar').querySelector('.tcTime');
    if (!el) return;
    const t = clockText(fState.timer);
    if (el.textContent !== t) { el.textContent = t; el.classList.toggle('hurry', fState.timer < 20); }
  }

  /** The clear part of the screen between HUD panels: the salon camera centres the model here. */
  function getStageRect() {
    const now = performance.now();
    if (rectCache && now - rectAt < 250) return rectCache;
    rectAt = now;
    const W = window.innerWidth, H = window.innerHeight, box = id => $(id).getBoundingClientRect(), view = document.body.dataset.salon;
    const theme = box('fashionThemeBar'); themeB = view === 'studio' ? box('topHud').bottom : theme.bottom;
    const r = { l: 10, t: box('topHud').bottom + 6, r: W - 10, b: H - 12 };
    if (view === 'studio' || view === 'podium') {
      const panel = box(view === 'studio' ? 'fashionWardrobe' : 'fashionPodiumBox');
      if (panel.left > W * 0.3) { r.r = panel.left - 10; if (view === 'studio') r.l = theme.right + 6; } // side drawer
      else { r.b = panel.top - 6; r.t = theme.bottom + 4; }                                               // phone: bottom sheet
      if (view === 'podium') r.t = theme.bottom + 4;
      if (view === 'studio') {
        const spin = $('studioSpin');
        spin.style.left = `${(r.l + r.r) / 2}px`; spin.style.bottom = `${H - r.b + 4}px`;
        r.b -= 50;
      }
    } else if (view === 'strut' || view === 'judge') { r.t = theme.bottom + 4; r.b = box('fashionRunwayBar').top - 8; }
    return (rectCache = r);
  }

  const getThemeBottom = () => { getStageRect(); return themeB; };

  /* -------- Active Crazy Event Ticker -------- */
  function updateEventBar(activeEvent) {
    const bar = $('eventBar');
    if (!bar) return;
    if (!activeEvent) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    bar.style.borderColor = activeEvent.color || '#ffd44d';
    bar.textContent = `${activeEvent.name}  ·  ${Math.ceil(activeEvent.timeLeft)}s`;
  }

  /* -------- Tower of Hell HUD -------- */
  function updateTowerHud(towerState, playerY, markers) {
    const mins = Math.floor(Math.max(0, towerState.timeLeft) / 60);
    const secs = Math.floor(Math.max(0, towerState.timeLeft) % 60);
    const tEl = $('towerTimer');
    if (tEl) {
      tEl.textContent = `⏱️ ${mins}:${secs < 10 ? '0' : ''}${secs}`;
      tEl.classList.toggle('urgent', towerState.timeLeft < 25);
    }
    const fIdx = Math.min(5, Math.max(0, Math.floor(playerY / towerState.floorH)));
    const fEl = $('towerFloorName');
    if (fEl) fEl.textContent = `Floor ${fIdx + 1}/6 · ${towerState.sectionNames[fIdx] || ''}`;

    const mWrap = $('towerMarkers');
    if (mWrap) {
      const mePct = Math.max(0, Math.min(1, playerY / Math.max(1, towerState.summitY)));
      const all = [{ name: 'YOU', pct: mePct, kind: 'me' }, ...markers];
      mWrap.innerHTML = all.map(m =>
        `<div class="tDot ${m.kind}" style="bottom:${(m.pct * 96).toFixed(1)}%" title="${escapeHtml(m.name)}"></div>`
      ).join('');
    }

    const mutEl = $('towerMutators');
    if (mutEl) {
      mutEl.querySelectorAll('[data-mut]').forEach(btn => {
        btn.classList.toggle('on', !!towerState.mutators[btn.dataset.mut]);
      });
    }
  }

  function setupTowerMutatorUI() {
    const mutEl = $('towerMutators');
    if (!mutEl) return;
    mutEl.innerHTML =
      TOWER_MUTATORS.map(m => `<button class="mutBtn" data-mut="${m.id}" type="button">${m.label} <small>🪙${m.price}</small></button>`).join('') +
      `<button class="mutBtn reroll" data-reroll="1" type="button">🔄 New Tower</button>`;
    mutEl.querySelectorAll('[data-mut]').forEach(btn => btn.onclick = () => { audio(); actions.onBuyMutator(btn.dataset.mut); });
    mutEl.querySelector('[data-reroll]').onclick = () => { audio(); actions.onNewTower(); };
  }

  /* -------- Mystery Egg Hatching Reveal -------- */
  function showEggHatchOverlay(egg, pet, wasDuplicate, refundCoins) {
    const modal = $('eggModal'), card = $('eggCard');
    if (!modal || !card) return;
    const rMeta = RARITY_META[pet.rarity] || RARITY_META.Common;
    modal.classList.remove('hidden');
    card.innerHTML = `
      <div class="eggBig wobble">${egg.emoji}</div>
      <div class="eggTitle">Hatching ${escapeHtml(egg.name)}...</div>
      <div class="eggSub">Crack! Crack! ✨</div>`;
    SFX.eggCrack();

    setTimeout(() => {
      if (pet.rarity === 'Legendary' || pet.rarity === 'Mythic') SFX.legendary();
      else SFX.eggHatch();
      card.innerHTML = `
        <div class="rarityTag" style="background:${rMeta.color};color:#161224">${pet.rarity.toUpperCase()}</div>
        <div class="eggBig popIn" style="filter:drop-shadow(0 0 22px ${rMeta.color})">${pet.emoji}</div>
        <div class="eggTitle" style="color:${rMeta.color}">${escapeHtml(pet.name)}!</div>
        <div class="eggPerk">${escapeHtml(pet.perk || 'Super Cute Companion!')}</div>
        <div class="eggSub">${wasDuplicate ? `Already owned! Converted to +${refundCoins} 🪙 bonus!` : 'Equipped on your shoulder!'}</div>
        <button class="bigBtn" id="eggOkBtn" type="button" style="margin-top:14px;font-size:18px;padding:.4em 1.5em">AWESOME! ▶</button>`;
      $('eggOkBtn').onclick = () => modal.classList.add('hidden');
    }, 850);
  }

  function renderHotbar() {
    const bar = $('hotbar');
    if (!bar) return;
    bar.innerHTML = CATALOG.gear.map(g => {
      const owned = SAVE.owned.gear.includes(g.id);
      const eq = SAVE.eq.gear === g.id;
      return `<button class="slot ${eq ? 'eq' : ''} ${owned ? 'owned' : 'locked'}" data-gear="${g.id}" type="button" title="${g.name}">
        <span class="slotNum">${g.slot}</span>
        <span class="slotEmoji">${g.emoji}</span>
        <span class="slotLbl">${owned ? g.short : `🪙${g.price}`}</span>
      </button>`;
    }).join('');
    bar.querySelectorAll('[data-gear]').forEach(btn => {
      btn.addEventListener('pointerdown', e => { e.stopPropagation(); audio(); actions.onHotbarPress(btn.dataset.gear); });
    });
  }

  function renderLeaderboard(rows) {
    const body = $('lbBody');
    if (!body) return;
    const sorted = [...rows].sort((a, b) => (b.stage - a.stage) || (b.rebirths - a.rebirths));
    body.innerHTML = sorted.map(r => {
      const cls = r.kind === 'me' ? 'lbRow me' : r.kind === 'sister' ? 'lbRow sis' : 'lbRow';
      const crown = r.rebirths > 0 ? `👑${r.rebirths}` : '—';
      return `<div class="${cls}">
        <span class="lbName">${escapeHtml(r.name)}</span>
        <span class="lbStg">${r.stage}</span>
        <span class="lbRb">${crown}</span>
      </div>`;
    }).join('');
  }

  function appendChat(name, text, kind = 'bot', rebirths = 0) {
    chatHistory.push({ name, text, kind, rebirths });
    if (chatHistory.length > 26) chatHistory.shift();
    const log = $('chatLog');
    if (log) {
      log.innerHTML = chatHistory.map(m => {
        const badge = m.rebirths > 0 ? `<span class="chatCrown">👑${m.rebirths}</span>` : '';
        const cls = m.kind === 'me' ? 'chatMe' : m.kind === 'sister' ? 'chatSis' : m.kind === 'sys' ? 'chatSys' : 'chatBot';
        if (m.kind === 'sys') return `<div class="chatLine chatSys">${escapeHtml(m.text)}</div>`;
        return `<div class="chatLine">${badge}<strong class="${cls}">${escapeHtml(m.name)}:</strong> ${escapeHtml(m.text)}</div>`;
      }).join('');
      log.scrollTop = log.scrollHeight;
    }
    const box = $('chatBox');
    if (box && box.classList.contains('hidden')) { chatUnread++; updateChatBadge(); }
  }

  function updateChatBadge() {
    const btn = $('chatToggle');
    if (btn) btn.textContent = chatUnread > 0 ? `💬 ${chatUnread}` : '💬';
  }

  function submitChatText(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return;
    const lower = txt.toLowerCase();
    if (lower.startsWith('/e ')) {
      const cmd = lower.slice(3).trim();
      const found = EMOTES.find(e => e.id === cmd || e.label.toLowerCase() === cmd || e.cmd === lower);
      if (found) { actions.onEmote(found.id); return; }
    }
    actions.onPlayerChat(txt.slice(0, 56));
  }

  function setupChatUI() {
    const chips = $('quickChats');
    if (chips) {
      chips.innerHTML = QUICK_CHATS.map(q => `<button class="qChip" type="button">${escapeHtml(q)}</button>`).join('');
      chips.querySelectorAll('.qChip').forEach(btn => btn.onclick = () => { audio(); submitChatText(btn.textContent); });
    }
    const form = $('chatForm'), inp = $('chatInput');
    if (form && inp) {
      form.onsubmit = e => { e.preventDefault(); audio(); submitChatText(inp.value); inp.value = ''; inp.blur(); };
      inp.addEventListener('keydown', e => e.stopPropagation());
    }
    $('chatToggle').onclick = () => {
      audio();
      const box = $('chatBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) { chatUnread = 0; updateChatBadge(); }
    };
    if (!isWide()) $('chatBox').classList.add('hidden');
  }

  function setupEmoteUI() {
    const bar = $('emoteBar');
    if (bar) {
      bar.innerHTML =
        EMOTES.map(em => `<button class="emBtn" data-em="${em.id}" type="button">${em.emoji} ${em.label}</button>`).join('') +
        `<button class="emBtn reset" data-reset="1" type="button">💀 Reset</button>`;
      bar.querySelectorAll('[data-em]').forEach(btn => btn.onclick = () => { audio(); actions.onEmote(btn.dataset.em); bar.classList.add('hidden'); });
      bar.querySelector('[data-reset]').onclick = () => { audio(); actions.onReset(); bar.classList.add('hidden'); };
    }
    $('emoteToggle').onclick = () => { audio(); $('emoteBar').classList.toggle('hidden'); };
  }

  function renderShop(checkpoints, currentStage) {
    const body = $('shopBody');
    $('shopCoins').textContent = `🪙 ${SAVE.coins}`;

    if (activeTab === 'style') {
      const makeSwatches = (label, key, cols) => `
        <div style="font-weight:800;margin:8px 0 4px;color:#dfe7ff">${label}</div>
        <div class="swatchRow">${cols.map(c => `<button class="swatch ${SAVE.style[key] === c ? 'on' : ''}" style="background:${c}" data-k="${key}" data-c="${c}" type="button"></button>`).join('')}</div>`;
      const makeChoice = (label, key, list) => `
        <div style="font-weight:800;margin:8px 0 6px;color:#dfe7ff">${label}</div>
        <div class="fRow">${list.map(it => `<button class="fChip ${(SAVE.style[key] || list[0].id) === it.id ? 'on' : ''}" data-sk="${key}" data-sv="${it.id}" type="button">${it.emoji} ${it.name}</button>`).join('')}</div>`;
      body.innerHTML =
        `<div style="font-weight:800;margin:4px 0 6px;color:#dfe7ff">Roblox Username</div>
         <div class="nameRow">
           <input id="shopNameInp" class="nameInp" maxlength="18" value="${escapeHtml(SAVE.username)}" placeholder="Your Roblox Name">
           <button id="saveNameBtn" class="tabBtn on" type="button">Save Name</button>
         </div>` +
        makeChoice('Hairstyle (Free!)', 'hairstyle', HAIRSTYLES) +
        makeChoice('Outfit Style (Free!)', 'outfit', OUTFITS) +
        makeChoice('Couture Fabric (Free!)', 'fabric', FABRICS) +
        makeSwatches('Outfit Colour', 'shirt', ['#ff6ab5', '#1ed2c5', '#4a1c78', '#ffb830', '#ff4d6d', '#5e60ce', '#32d583', '#1d1f2b']) +
        makeSwatches('Pants', 'pants', ['#6847b8', '#274c9c', '#171224', '#1f3566', '#ff85a2', '#2b9348', '#f4f4f8']) +
        makeSwatches('Hair Colour', 'hair', ['#ffd873', '#6b4228', '#1d1828', '#d9534f', '#ff85d8', '#78e8ff', '#f5f5f5']) +
        makeSwatches('Skin', 'skin', ['#ffe0c4', '#f7d5b8', '#e0ac80', '#b87d52', '#7d4f32']);
      const inp = $('shopNameInp');
      inp?.addEventListener('keydown', e => e.stopPropagation());
      $('saveNameBtn').onclick = () => {
        const v = (inp?.value || '').trim().slice(0, 18);
        if (v) { SAVE.username = v; persist(); actions.onStyleChange(); SFX.buy(); popText(`Name: ${v}`); }
      };
      body.querySelectorAll('[data-sk]').forEach(btn => {
        btn.onclick = () => {
          SAVE.style[btn.dataset.sk] = btn.dataset.sv;
          persist(); actions.onStyleChange(); renderShop(checkpoints, currentStage); SFX.coin();
        };
      });
      body.querySelectorAll('.swatch').forEach(btn => {
        btn.onclick = () => {
          SAVE.style[btn.dataset.k] = btn.dataset.c;
          persist(); actions.onStyleChange(); renderShop(checkpoints, currentStage); SFX.coin();
        };
      });
      return;
    }

    if (activeTab === 'warp') {
      body.innerHTML = `<div class="shopGrid">${checkpoints.map(cp => {
        const unlocked = cp.stage <= SAVE.maxStage || cp.stage === 0;
        return `<button class="itemCard ${currentStage === cp.stage ? 'eq' : unlocked ? 'owned' : ''}" data-warp="${cp.stage}" ${unlocked ? '' : 'style="opacity:.45"'} type="button">
          <span class="itemEmoji">${cp.gothic ? '🦇' : '⭐'}</span>
          <span class="itemTitle">Stage ${cp.stage + 1}</span>
          <span class="itemPrice">${unlocked ? cp.name : '🔒 Reach first'}</span>
        </button>`;
      }).join('')}</div>`;
      body.querySelectorAll('[data-warp]').forEach(btn => {
        btn.onclick = () => {
          const s = Number(btn.dataset.warp);
          if (s > SAVE.maxStage && s !== 0) return;
          actions.onWarp(s);
          $('shopModal').classList.add('hidden');
        };
      });
      return;
    }

    let prefixHtml = '';
    if (activeTab === 'pets') {
      prefixHtml = `
        <div class="eggBannerHead">🥚 Mystery Pet Eggs — Hatch Rare, Legendary &amp; Mythic Pets!</div>
        <div class="eggGrid">${EGGS.map(egg => `
          <button class="eggShopCard" data-egg="${egg.id}" type="button">
            <span class="itemEmoji">${egg.emoji}</span>
            <span class="itemTitle">${egg.name}</span>
            <span class="itemDesc">${egg.desc}</span>
            <span class="itemPrice">Hatch · 🪙 ${egg.price}</span>
          </button>`).join('')}
        </div>
        <div class="eggBannerHead" style="margin-top:12px">🐾 Pet Collection (${SAVE.owned.pets.length - 1} / ${CATALOG.pets.length - 1})</div>`;
    }

    const eqKey = activeTab === 'pets' ? 'pet' : activeTab === 'hats' ? 'hat' : activeTab === 'trails' ? 'trail' : activeTab === 'gear' ? 'gear' : 'wings';
    body.innerHTML = prefixHtml + `<div class="shopGrid">${CATALOG[activeTab].map(it => {
      const owned = SAVE.owned[activeTab].includes(it.id);
      const eq = SAVE.eq[eqKey] === it.id;
      const rMeta = it.rarity ? RARITY_META[it.rarity] : null;
      const rBadge = (it.rarity && it.id !== 'none') ? `<span class="miniRarity" style="color:${rMeta.color}">${it.rarity}</span>` : '';
      return `<button class="itemCard ${eq ? 'eq' : owned ? 'owned' : ''}" data-item="${it.id}" type="button">
        ${rBadge}
        <span class="itemEmoji">${it.emoji}</span>
        <span class="itemTitle">${it.name}</span>
        ${it.perk ? `<span class="itemPerk">${it.perk}</span>` : it.desc ? `<span class="itemDesc">${it.desc}</span>` : ''}
        <span class="itemPrice">${eq ? '✓ Equipped' : owned ? 'Equip' : `🪙 ${it.price}`}</span>
      </button>`;
    }).join('')}</div>`;

    body.querySelectorAll('[data-egg]').forEach(btn => btn.onclick = () => { audio(); actions.onHatchEgg(btn.dataset.egg); });
    body.querySelectorAll('[data-item]').forEach(btn => btn.onclick = () => actions.onBuyOrEquip(activeTab, btn.dataset.item));
  }

  function openShopTab(tabName, checkpoints, currentStage) {
    activeTab = tabName;
    $('shopTabs').querySelectorAll('.tabBtn').forEach(b => b.classList.toggle('on', b.dataset.tab === tabName));
    renderShop(checkpoints, currentStage);
    $('shopModal').classList.remove('hidden');
  }

  function init(checkpoints, getStage) {
    setupChatUI();
    setupEmoteUI();
    setupTowerMutatorUI();

    const nameInput = $('portalName');
    if (nameInput) {
      nameInput.value = SAVE.username;
      nameInput.addEventListener('keydown', e => e.stopPropagation());
      nameInput.addEventListener('input', () => {
        const v = nameInput.value.trim().slice(0, 18);
        if (v) { SAVE.username = v; persist(); }
      });
    }

    $('pickGrid').querySelectorAll('.pickCard').forEach(btn => {
      btn.classList.toggle('sel', btn.dataset.preset === SAVE.preset);
      btn.onclick = () => {
        $('pickGrid').querySelectorAll('.pickCard').forEach(b => b.classList.remove('sel'));
        btn.classList.add('sel');
        const pre = btn.dataset.preset;
        const p = PRESETS[pre];
        SAVE.preset = pre;
        SAVE.style = { ...p };
        // Unlock & equip the preset's signature wings/hat so Starlight/Midnight/Royal match their portraits!
        if (p.wings && !SAVE.owned.wings.includes(p.wings)) SAVE.owned.wings.push(p.wings);
        if (p.hat && !SAVE.owned.hats.includes(p.hat)) SAVE.owned.hats.push(p.hat);
        SAVE.eq.wings = p.wings || 'fairy';
        SAVE.eq.hat = p.hat || 'none';
        persist();
        actions.onStyleChange();
      };
    });

    const launchMode = mode => {
      const v = (nameInput?.value || '').trim().slice(0, 18);
      if (v) { SAVE.username = v; persist(); }
      audio();
      startMusicIfEnabled();
      $('portal').classList.add('hidden');
      $('hud').classList.add('on');
      $('touchWrap').classList.add('on');
      actions.onStart(mode);
    };
    $('playBtn').onclick = () => launchMode('obby');
    $('playTowerBtn').onclick = () => launchMode('tower');
    $('playFashionBtn').onclick = () => launchMode('fashion');

    $('shopTabs').querySelectorAll('.tabBtn').forEach(btn => {
      btn.onclick = () => {
        $('shopTabs').querySelectorAll('.tabBtn').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        activeTab = btn.dataset.tab;
        renderShop(checkpoints, getStage());
      };
    });
    $('shopBtn').onclick = () => { audio(); renderShop(checkpoints, getStage()); $('shopModal').classList.remove('hidden'); };
    $('eggQuickBtn').onclick = () => { audio(); openShopTab('pets', checkpoints, getStage()); };
    $('closeShop').onclick = () => $('shopModal').classList.add('hidden');
    $('plazaBtn').onclick = () => { audio(); actions.onWarp(0); };
    $('modeBtn').onclick = () => { audio(); actions.onToggleMode(); };
    $('fashionBtn').onclick = () => { audio(); actions.onToggleFashion(); };
    $('eventTriggerBtn').onclick = () => { audio(); actions.onTriggerCrazyEvent(); };

    $('lbToggle').onclick = () => { audio(); $('lbBox').classList.toggle('hidden'); };
    if (window.innerWidth < 740) $('lbBox').classList.add('hidden');

    const syncShiftBtn = () => {
      const b = $('shiftBtn');
      if (b) { b.classList.toggle('active', SAVE.shiftLock); b.textContent = SAVE.shiftLock ? '🔒' : '🔓'; }
    };
    syncShiftBtn();
    $('shiftBtn').onclick = () => {
      audio();
      SAVE.shiftLock = !SAVE.shiftLock;
      persist();
      syncShiftBtn();
      showBanner(SAVE.shiftLock ? '🔒 Shift-Lock ON' : '🔓 Shift-Lock OFF', 1.4);
    };

    const syncAudioBtns = () => {
      $('muteBtn').textContent = isMuted() ? '🔇' : '🔊';
      $('musicBtn').textContent = isMusicOn() ? '🎵' : '🔕';
    };
    syncAudioBtns();
    $('muteBtn').onclick = () => { toggleMute(); syncAudioBtns(); };
    $('musicBtn').onclick = () => { audio(); toggleMusic(); syncAudioBtns(); };

    $('zoomBtn').onclick = () => { audio(); actions.onZoomCycle(); };
    $('sisterBtn').onclick = () => { audio(); actions.onTeleportSister(); };
    $('skipStageBtn').onclick = () => { audio(); actions.onSkipStage(); };

    renderHotbar();

    // The top HUD wraps onto two rows on an iPad: publish its real height so nothing ever sits under it
    const measureHud = () => { document.body.style.setProperty('--hudB', `${Math.ceil($('topHud').getBoundingClientRect().bottom)}px`); rectCache = null; };
    new ResizeObserver(measureHud).observe($('topHud'));
    addEventListener('resize', measureHud);
    $('spinBtn').onclick = () => { audio(); actions.onStudioSpin(); };
  }

  return {
    init,
    showBanner,
    tickBanner,
    popText,
    updateHud,
    updateEventBar,
    updateTowerHud,
    renderFashionUI,
    setWardrobe,
    getStageRect,
    getThemeBottom,
    updateFashionTimer,
    showEggHatchOverlay,
    renderHotbar,
    renderLeaderboard,
    appendChat,
    renderShop,
    openShopTab,
    setSisterVisible(on) { $('sisterBtn').style.display = on ? 'inline-flex' : 'none'; },
    setSkipVisible(on) { $('skipStageBtn').style.display = on ? 'inline-flex' : 'none'; },
  };
}
