// Moblox — Classic Roblox HUD, Leaderboard, Chat, 6-Slot Hotbar, Egg Hatchery, Tower HUD, Fashion Show & Shop
import {
  SAVE, persist, PRESETS, CATALOG, EGGS, RARITY_META, EMOTES, QUICK_CHATS,
  HAIRSTYLES, OUTFITS, FABRICS, SFX, audio, isMuted, toggleMute, isMusicOn, toggleMusic, startMusicIfEnabled, coinMult,
} from './state.js';
import { TOWER_MUTATORS } from './tower.js';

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
    // Keep joystick & jump active in ALL modes so you can freely walk around the 3D Boutique & Runway!
    const inFashion = mode === 'fashion';
    if ($('touchWrap')) $('touchWrap').style.display = '';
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

  /* -------- Walkable Dress to Impress Boutique & Runway HUD -------- */
  let wardrobeOpen = false;

  function openFashionWardrobe(tabId, fState, playerStyle, playerEq) {
    wardrobeOpen = true;
    fState.activeStationTab = tabId || 'dress';
    renderFashionUI(fState, playerStyle, playerEq, null);
  }

  function renderFashionUI(fState, playerStyle, playerEq, podiumInfo = null) {
    const themeBar = $('fashionThemeBar');
    if (themeBar) {
      const tStr = fState.phase === 'dress' ? ` · ⏱️ ${Math.max(0, Math.ceil(fState.timer))}s` : '';
      themeBar.innerHTML =
        `<div><strong>${escapeHtml(fState.theme.name)}${tStr}</strong> <span class="fHint">${escapeHtml(fState.theme.hint)}</span></div>` +
        (fState.phase === 'dress'
          ? `<div class="fThemeBtns"><button class="fChip on" id="toggleWardrobeBtn" type="button">${wardrobeOpen ? '✕ Hide Rack' : '👗 Open Wardrobe'}</button><button class="fChip walkNow" id="quickWalkBtn" type="button">✨ Walk Runway ▶</button></div>`
          : '');
      $('toggleWardrobeBtn')?.addEventListener('click', () => {
        audio(); wardrobeOpen = !wardrobeOpen;
        renderFashionUI(fState, playerStyle, playerEq, podiumInfo);
      });
      $('quickWalkBtn')?.addEventListener('click', () => {
        audio(); wardrobeOpen = false; actions.onFashionWalk();
      });
    }
    const wardrobe = $('fashionWardrobe');
    const runwayBar = $('fashionRunwayBar');
    const podiumBox = $('fashionPodiumBox');

    wardrobe.classList.toggle('hidden', fState.phase !== 'dress' || !wardrobeOpen);
    runwayBar.classList.toggle('hidden', fState.phase !== 'runway');
    podiumBox.classList.toggle('hidden', fState.phase !== 'podium');

    if (fState.phase === 'dress' && wardrobeOpen) {
      const mkChips = (title, items, curVal, attr) => `
        <div class="fSec">${title}</div>
        <div class="fRow">${items.map(it =>
          `<button class="fChip ${curVal === it.id ? 'on' : ''}" data-${attr}="${it.id}" type="button">${it.emoji || ''} ${escapeHtml(it.name)}</button>`
        ).join('')}</div>`;
      const mkSwatches = (title, cols, curVal, attr) => `
        <div class="fSec">${title}</div>
        <div class="fRow">${cols.map(c =>
          `<button class="fSw ${curVal === c ? 'on' : ''}" style="background:${c}" data-${attr}="${c}" type="button"></button>`
        ).join('')}</div>`;

      wardrobe.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <div class="fTitle" style="margin:0">✨ Free Show Wardrobe</div>
          <button class="fChip" id="closeWardrobeBtn" type="button">✕</button>
         </div>` +
        mkChips('Outfit Style', OUTFITS, playerStyle.outfit || 'skirt', 'foutfit') +
        mkChips('Couture Fabric', FABRICS, playerStyle.fabric || 'satin', 'ffabric') +
        mkSwatches('Outfit Colour', ['#ff6ab5', '#1ed2c5', '#4a1c78', '#ffb830', '#ff4d6d', '#5e60ce', '#32d583', '#f4f4f8'], playerStyle.shirt, 'fshirt') +
        mkChips('Hairstyle', HAIRSTYLES, playerStyle.hairstyle || 'ponytails', 'fhairstyle') +
        mkSwatches('Hair Colour', ['#ffd873', '#6b4228', '#1d1828', '#ff85d8', '#78e8ff', '#d9534f'], playerStyle.hair, 'fhair') +
        mkChips('Wings', CATALOG.wings, playerEq.wings, 'fwings') +
        mkChips('Hats & Crowns', CATALOG.hats, playerEq.hat, 'fhat') +
        mkChips('Companion Pet', CATALOG.pets.slice(0, 9), playerEq.pet, 'fpet') +
        `<button class="bigBtn" id="walkRunwayBtn" type="button" style="width:100%;margin-top:10px;font-size:16px;padding:.42em 1em">✨ WALK THE RUNWAY! ▶</button>`;

      $('closeWardrobeBtn').onclick = () => { wardrobeOpen = false; renderFashionUI(fState, playerStyle, playerEq, podiumInfo); };
      wardrobe.querySelectorAll('[data-foutfit]').forEach(b => b.onclick = () => actions.onFashionPick('outfit', b.dataset.foutfit));
      wardrobe.querySelectorAll('[data-ffabric]').forEach(b => b.onclick = () => actions.onFashionPick('fabric', b.dataset.ffabric));
      wardrobe.querySelectorAll('[data-fshirt]').forEach(b => b.onclick = () => actions.onFashionPick('shirt', b.dataset.fshirt));
      wardrobe.querySelectorAll('[data-fhairstyle]').forEach(b => b.onclick = () => actions.onFashionPick('hairstyle', b.dataset.fhairstyle));
      wardrobe.querySelectorAll('[data-fhair]').forEach(b => b.onclick = () => actions.onFashionPick('hair', b.dataset.fhair));
      wardrobe.querySelectorAll('[data-fwings]').forEach(b => b.onclick = () => actions.onFashionPick('wings', b.dataset.fwings));
      wardrobe.querySelectorAll('[data-fhat]').forEach(b => b.onclick = () => actions.onFashionPick('hat', b.dataset.fhat));
      wardrobe.querySelectorAll('[data-fpet]').forEach(b => b.onclick = () => actions.onFashionPick('pet', b.dataset.fpet));
      $('walkRunwayBtn').onclick = () => { audio(); wardrobeOpen = false; actions.onFashionWalk(); };
    } else if (fState.phase === 'runway') {
      const cur = fState.contestants[fState.walkIdx];
      if (cur?.isMe) {
        runwayBar.innerHTML = `
          <div class="fWalkLbl">🌟 STRUT DOWN THE CATWALK! Walk freely &amp; tap poses for bonus stars!</div>
          <div class="fPoseRow">
            <button class="emBtn" data-fpose="starPose" type="button">✨ Star Pose</button>
            <button class="emBtn" data-fpose="dance" type="button">💃 Dance</button>
            <button class="emBtn" data-fpose="wave" type="button">👋 Wave</button>
            <button class="emBtn" data-fpose="flip" type="button">🤸 Flip</button>
            <button class="fChip on" id="doneWalkBtn" type="button">Done ⏭️</button>
          </div>`;
        runwayBar.querySelectorAll('[data-fpose]').forEach(b => b.onclick = () => { audio(); actions.onFashionPose(b.dataset.fpose); });
        $('doneWalkBtn').onclick = () => { audio(); actions.onFashionNextWalker(); };
      } else if (cur) {
        runwayBar.innerHTML = `
          <div class="fWalkLbl">👗 Rate <strong>${escapeHtml(cur.name)}</strong> for "${escapeHtml(fState.theme.name)}"!</div>
          <div class="fPoseRow">${[1, 2, 3, 4, 5].map(n =>
            `<button class="starVoteBtn" data-vote="${n}" type="button">${'⭐'.repeat(n)} ${n}</button>`
          ).join('')}</div>`;
        runwayBar.querySelectorAll('[data-vote]').forEach(b => b.onclick = () => { audio(); actions.onFashionVote(Number(b.dataset.vote)); });
      }
    } else if (fState.phase === 'podium' && podiumInfo) {
      const medals = ['🥇', '🥈', '🥉', '🎀'];
      podiumBox.innerHTML = `
        <div class="fTitle" style="text-align:center">🏆 Fashion Show Results — ${escapeHtml(podiumInfo.theme.name)}</div>
        <div class="fRankList">${podiumInfo.ranked.map((c, i) =>
          `<div class="fRankRow ${c.isMe ? 'me' : ''}"><span>${medals[i] || '✨'} ${escapeHtml(c.name)}</span><span>⭐ ${c.score.toFixed(1)}</span></div>`
        ).join('')}</div>
        <div class="fPoseRow" style="margin-top:10px">
          <button class="bigBtn" id="nextFashionBtn" type="button" style="font-size:16px;padding:.4em 1.2em">👗 Next Theme! ▶</button>
          <button class="pill pillBtn plaza" id="exitFashionBtn" type="button" style="padding:8px 14px">🌈 Back to Obby</button>
        </div>`;
      $('nextFashionBtn').onclick = () => { audio(); wardrobeOpen = false; actions.onFashionNextRound(); };
      $('exitFashionBtn').onclick = () => { audio(); actions.onToggleFashion(); };
    }
  }

  function updateFashionTimer(fState) {
    const tStrong = $('fashionThemeBar')?.querySelector('strong');
    if (tStrong && fState.phase === 'dress') {
      tStrong.textContent = `${fState.theme.name} · ⏱️ ${Math.max(0, Math.ceil(fState.timer))}s`;
    }
  }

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
    openFashionWardrobe,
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
