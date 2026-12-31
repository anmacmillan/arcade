// Moblox — Classic Roblox HUD, Leaderboard, Chat Box, Backpack Hotbar, Emotes & Shop Modal
import {
  SAVE, persist, PRESETS, CATALOG, EMOTES, QUICK_CHATS,
  SFX, audio, isMuted, toggleMute, isMusicOn, toggleMusic, startMusicIfEnabled,
} from './state.js';

const $ = id => document.getElementById(id);

export function createUI(actions) {
  let activeTab = 'gear';
  let bannerTimer = 0;
  let chatUnread = 0;
  const chatHistory = [];

  const isWide = () => window.innerWidth >= 900;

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

  function updateHud(stageIdx, totalStages) {
    $('stagePill').textContent = `Stage ${stageIdx + 1} / ${totalStages}`;
    $('coinPill').textContent = `🪙 ${SAVE.coins}`;
    const rb = $('rebirthPill');
    if (rb) {
      if (SAVE.rebirths > 0) {
        rb.style.display = 'inline-flex';
        rb.textContent = `👑 ${SAVE.rebirths} (×${(1 + SAVE.rebirths * 0.5).toFixed(1)})`;
      } else {
        rb.style.display = 'none';
      }
    }
    const sc = $('shopCoins');
    if (sc) sc.textContent = `🪙 ${SAVE.coins}`;
    renderHotbar();
  }

  /* -------- Roblox Backpack Hotbar (Slots 1-4) -------- */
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
      btn.addEventListener('pointerdown', e => {
        e.stopPropagation();
        audio();
        actions.onHotbarPress(btn.dataset.gear);
      });
    });
  }

  /* -------- Roblox Top-Right Collapsible Leaderboard -------- */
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

  /* -------- Roblox Chat Box (Quick-Chat + Custom Input) -------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function appendChat(name, text, kind = 'bot', rebirths = 0) {
    chatHistory.push({ name, text, kind, rebirths });
    if (chatHistory.length > 26) chatHistory.shift();
    const log = $('chatLog');
    if (log) {
      log.innerHTML = chatHistory.map(m => {
        const badge = m.rebirths > 0 ? `<span class="chatCrown">👑${m.rebirths}</span>` : '';
        const cls = m.kind === 'me' ? 'chatMe' : m.kind === 'sister' ? 'chatSis' : m.kind === 'sys' ? 'chatSys' : 'chatBot';
        if (m.kind === 'sys') {
          return `<div class="chatLine chatSys">${escapeHtml(m.text)}</div>`;
        }
        return `<div class="chatLine">${badge}<strong class="${cls}">${escapeHtml(m.name)}:</strong> ${escapeHtml(m.text)}</div>`;
      }).join('');
      log.scrollTop = log.scrollHeight;
    }
    const box = $('chatBox');
    if (box && box.classList.contains('hidden')) {
      chatUnread++;
      updateChatBadge();
    }
  }

  function updateChatBadge() {
    const btn = $('chatToggle');
    if (!btn) return;
    btn.textContent = chatUnread > 0 ? `💬 ${chatUnread}` : '💬';
  }

  function submitChatText(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return;
    const lower = txt.toLowerCase();
    // Classic Roblox /e emote slash commands!
    if (lower.startsWith('/e ')) {
      const cmd = lower.slice(3).trim();
      const found = EMOTES.find(e => e.id === cmd || e.label.toLowerCase() === cmd);
      if (found) {
        actions.onEmote(found.id);
        return;
      }
    }
    actions.onPlayerChat(txt.slice(0, 56));
  }

  function setupChatUI() {
    const chips = $('quickChats');
    if (chips) {
      chips.innerHTML = QUICK_CHATS.map(q =>
        `<button class="qChip" type="button">${escapeHtml(q)}</button>`
      ).join('');
      chips.querySelectorAll('.qChip').forEach(btn => {
        btn.onclick = () => { audio(); submitChatText(btn.textContent); };
      });
    }
    const form = $('chatForm');
    const inp = $('chatInput');
    if (form && inp) {
      form.onsubmit = e => {
        e.preventDefault();
        audio();
        submitChatText(inp.value);
        inp.value = '';
        inp.blur();
      };
      // Prevent WASD/Space while typing in chat
      inp.addEventListener('keydown', e => e.stopPropagation());
    }
    $('chatToggle').onclick = () => {
      audio();
      const box = $('chatBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) {
        chatUnread = 0;
        updateChatBadge();
      }
    };
    if (!isWide()) $('chatBox').classList.add('hidden');
  }

  /* -------- Emote Bar & Reset Character -------- */
  function setupEmoteUI() {
    const bar = $('emoteBar');
    if (bar) {
      bar.innerHTML =
        EMOTES.map(em => `<button class="emBtn" data-em="${em.id}" type="button">${em.emoji} ${em.label}</button>`).join('') +
        `<button class="emBtn reset" data-reset="1" type="button">💀 Reset</button>`;
      bar.querySelectorAll('[data-em]').forEach(btn => {
        btn.onclick = () => {
          audio();
          actions.onEmote(btn.dataset.em);
          bar.classList.add('hidden');
        };
      });
      bar.querySelector('[data-reset]').onclick = () => {
        audio();
        actions.onReset();
        bar.classList.add('hidden');
      };
    }
    $('emoteToggle').onclick = () => {
      audio();
      $('emoteBar').classList.toggle('hidden');
    };
  }

  /* -------- Shop & Dress-Up Modal -------- */
  function renderShop(checkpoints, currentStage) {
    const body = $('shopBody');
    $('shopCoins').textContent = `🪙 ${SAVE.coins}`;
    if (activeTab === 'style') {
      const makeSwatches = (label, key, cols) => `
        <div style="font-weight:800;margin:8px 0 4px;color:#dfe7ff">${label}</div>
        <div class="swatchRow">${cols.map(c => `<button class="swatch ${SAVE.style[key] === c ? 'on' : ''}" style="background:${c}" data-k="${key}" data-c="${c}" type="button"></button>`).join('')}</div>`;
      body.innerHTML =
        `<div style="font-weight:800;margin:4px 0 6px;color:#dfe7ff">Roblox Username</div>
         <div class="nameRow">
           <input id="shopNameInp" class="nameInp" maxlength="18" value="${escapeHtml(SAVE.username)}" placeholder="Your Roblox Name">
           <button id="saveNameBtn" class="tabBtn on" type="button">Save Name</button>
         </div>` +
        makeSwatches('Outfit Top', 'shirt', ['#ff6ab5', '#1ed2c5', '#341c54', '#ffb830', '#ff4d6d', '#5e60ce', '#32d583', '#1d1f2b']) +
        makeSwatches('Pants', 'pants', ['#6847b8', '#274c9c', '#171224', '#1f3566', '#ff85a2', '#2b9348', '#f4f4f8']) +
        makeSwatches('Hair', 'hair', ['#ffd873', '#5a3826', '#1d1828', '#d9534f', '#ff85d8', '#78e8ff', '#f5f5f5']) +
        makeSwatches('Skin', 'skin', ['#ffe0c4', '#f7d5b8', '#e0ac80', '#b87d52', '#7d4f32']);
      const inp = $('shopNameInp');
      inp?.addEventListener('keydown', e => e.stopPropagation());
      $('saveNameBtn').onclick = () => {
        const v = (inp?.value || '').trim().slice(0, 18);
        if (v) {
          SAVE.username = v;
          persist();
          actions.onStyleChange();
          SFX.buy();
          popText(`Name: ${v}`);
        }
      };
      body.querySelectorAll('.swatch').forEach(btn => {
        btn.onclick = () => {
          SAVE.style[btn.dataset.k] = btn.dataset.c;
          persist();
          actions.onStyleChange();
          renderShop(checkpoints, currentStage);
          SFX.coin();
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

    const eqKey = activeTab === 'pets' ? 'pet' : activeTab === 'hats' ? 'hat' : activeTab === 'trails' ? 'trail' : activeTab === 'gear' ? 'gear' : 'wings';
    body.innerHTML = `<div class="shopGrid">${CATALOG[activeTab].map(it => {
      const owned = SAVE.owned[activeTab].includes(it.id);
      const eq = SAVE.eq[eqKey] === it.id;
      return `<button class="itemCard ${eq ? 'eq' : owned ? 'owned' : ''}" data-item="${it.id}" type="button">
        <span class="itemEmoji">${it.emoji}</span>
        <span class="itemTitle">${it.name}</span>
        ${it.desc ? `<span class="itemDesc">${it.desc}</span>` : ''}
        <span class="itemPrice">${eq ? '✓ Equipped' : owned ? 'Equip' : `🪙 ${it.price}`}</span>
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-item]').forEach(btn => {
      btn.onclick = () => actions.onBuyOrEquip(activeTab, btn.dataset.item);
    });
  }

  function openShopTab(tabName, checkpoints, currentStage) {
    activeTab = tabName;
    $('shopTabs').querySelectorAll('.tabBtn').forEach(b => b.classList.toggle('on', b.dataset.tab === tabName));
    renderShop(checkpoints, currentStage);
    $('shopModal').classList.remove('hidden');
  }

  /* -------- Wire Buttons & Portal -------- */
  function init(checkpoints, getStage) {
    setupChatUI();
    setupEmoteUI();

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
        SAVE.preset = pre;
        SAVE.style = { ...PRESETS[pre] };
        persist();
        actions.onStyleChange();
      };
    });

    $('playBtn').onclick = () => {
      const v = (nameInput?.value || '').trim().slice(0, 18);
      if (v) { SAVE.username = v; persist(); }
      audio();
      startMusicIfEnabled();
      $('portal').classList.add('hidden');
      $('hud').classList.add('on');
      $('touchWrap').classList.add('on');
      actions.onStart();
    };

    $('shopTabs').querySelectorAll('.tabBtn').forEach(btn => {
      btn.onclick = () => {
        $('shopTabs').querySelectorAll('.tabBtn').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        activeTab = btn.dataset.tab;
        renderShop(checkpoints, getStage());
      };
    });
    $('shopBtn').onclick = () => {
      audio();
      renderShop(checkpoints, getStage());
      $('shopModal').classList.remove('hidden');
    };
    $('closeShop').onclick = () => $('shopModal').classList.add('hidden');
    $('plazaBtn').onclick = () => { audio(); actions.onWarp(0); };

    // Leaderboard collapse
    $('lbToggle').onclick = () => {
      audio();
      $('lbBox').classList.toggle('hidden');
    };
    if (window.innerWidth < 740) $('lbBox').classList.add('hidden');

    // Shift-Lock toggle
    const syncShiftBtn = () => {
      const b = $('shiftBtn');
      if (b) {
        b.classList.toggle('active', SAVE.shiftLock);
        b.textContent = SAVE.shiftLock ? '🔒 Lock' : '🔓';
      }
    };
    syncShiftBtn();
    $('shiftBtn').onclick = () => {
      audio();
      SAVE.shiftLock = !SAVE.shiftLock;
      persist();
      syncShiftBtn();
      showBanner(SAVE.shiftLock ? '🔒 Shift-Lock ON (Precision Jump)' : '🔓 Shift-Lock OFF', 1.4);
    };

    // Music & SFX toggles
    const syncAudioBtns = () => {
      $('muteBtn').textContent = isMuted() ? '🔇' : '🔊';
      $('musicBtn').textContent = isMusicOn() ? '🎵' : '🔕';
    };
    syncAudioBtns();
    $('muteBtn').onclick = () => { toggleMute(); syncAudioBtns(); };
    $('musicBtn').onclick = () => { audio(); toggleMusic(); syncAudioBtns(); };

    $('zoomBtn').onclick = () => { audio(); actions.onZoomCycle(); };
    $('sisterBtn').onclick = () => { audio(); actions.onTeleportSister(); };

    renderHotbar();
  }

  return {
    init,
    showBanner,
    tickBanner,
    popText,
    updateHud,
    renderHotbar,
    renderLeaderboard,
    appendChat,
    renderShop,
    openShopTab,
    setSisterVisible(on) { $('sisterBtn').style.display = on ? 'inline-flex' : 'none'; },
  };
}
