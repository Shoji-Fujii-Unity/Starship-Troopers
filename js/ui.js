/* ==========================================================================
   STARSHIP TROOPERS — UI Controller, Hangar, Settings, Save & Gamepad UX
   ========================================================================== */
(function (global) {
  'use strict';

  let activeScreen = 'title';
  let hangarSlot = 'player'; // player | ally | enemy
  let rotateDismissed = false;
  let toastTimer = null;
  let medalToastTimer = null;
  let radioTimer = null;
  let trainAiIdx = 0;
  let trainInfBoost = false;

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function showMedalToast(medalDef) {
    const el = $('medal-toast');
    if (!el || !medalDef) return;
    $('medal-toast-icon').textContent = medalDef.icon;
    $('medal-toast-name').textContent = global.I18N.pick(medalDef.name);
    el.classList.remove('hidden');
    global.AudioSys.play('medalUnlock');
    clearTimeout(medalToastTimer);
    medalToastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
  }

  function showRadio(senderType, msg) {
    const box = $('radio-box');
    if (!box) return;
    $('radio-speaker').textContent = senderType === 'wingman' ? global.I18N.t('radioWingman') : global.I18N.t('radioCommand');
    $('radio-msg').textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(radioTimer);
    radioTimer = setTimeout(() => box.classList.add('hidden'), 3200);
  }

  function switchScreen(name) {
    activeScreen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = $('screen-' + name);
    if (target) target.classList.add('active');
    $('top-bar').classList.toggle('battle-hidden', name === 'battle');
  }

  function updatePilotHeader() {
    const save = global.StorageManager.get();
    const rank = global.I18N.getRankForCP(save.cp);
    $('pilot-rank-badge').textContent = rank.code;
    $('pilot-name-display').textContent = save.callsign;
  }

  function updateSoundButtons() {
    const on = global.AudioSys.isEnabled();
    const label = on ? global.I18N.t('soundOn') : global.I18N.t('soundOff');
    $('sound-icon').textContent = on ? '🔊' : '🔇';
    $('sound-text').textContent = label;
    $('btn-sound-toggle').classList.toggle('muted', !on);
    $('hud-btn-sound').textContent = on ? '🔊' : '🔇';
    $('btn-pause-sound').textContent = `${global.I18N.t('toggleSound')}: ${label}`;
    $('opt-sound-on').classList.toggle('active', on);
    $('opt-sound-off').classList.toggle('active', !on);
  }

  function toggleSound(silent) {
    const next = !global.AudioSys.isEnabled();
    global.AudioSys.setEnabled(next);
    global.StorageManager.updateSetting('soundOn', next);
    updateSoundButtons();
    if (!silent) showToast(global.I18N.t(next ? 'toastSoundOn' : 'toastSoundOff'));
  }

  function checkOrientation() {
    const overlay = $('rotate-overlay');
    if (!overlay) return;
    const isPortraitMobile = window.innerHeight > window.innerWidth && window.innerWidth < 900 && global.InputManager.isTouchDevice();
    overlay.classList.toggle('hidden', !isPortraitMobile || rotateDismissed);
  }

  function requestLandscapeFullscreen() {
    const docEl = document.documentElement;
    const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
    if (req) {
      Promise.resolve(req.call(docEl)).then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      }).catch(() => {});
    }
    rotateDismissed = true;
    $('rotate-overlay').classList.add('hidden');
  }

  // =========================================================================
  // HANGAR RENDERING (10 UNITS & 8 STAGES)
  // =========================================================================
  function openHangar(mode) {
    global.AudioSys.unlock();
    global.AudioSys.play('monoEye');
    global.StorageManager.updateSelection({ mode });
    hangarSlot = 'player';
    switchScreen('hangar');
    const sel = global.StorageManager.get().selection;
    global.GameEngine.enterHangar('hangar', sel.playerUnit);
    renderHangar();
  }

  function renderHangar() {
    const save = global.StorageManager.get();
    const sel = save.selection;
    const modeKeys = { team2v2: 'mode2v2', duel1v1: 'mode1v1', survival: 'modeSurvival', training: 'modeTraining' };
    $('hangar-mode-label').textContent = global.I18N.t(modeKeys[sel.mode] || 'mode2v2');

    // Show/hide Ally & Enemy tabs depending on mode
    document.querySelectorAll('.slot-tab').forEach(tab => {
      const sl = tab.dataset.slot;
      const visible = sl === 'player' || (sl === 'ally' && sel.mode === 'team2v2') || (sl === 'enemy' && sel.mode !== 'survival');
      tab.classList.toggle('hidden', !visible);
      tab.classList.toggle('active', sl === hangarSlot);
    });

    const activeUnitId = hangarSlot === 'player' ? sel.playerUnit : (hangarSlot === 'ally' ? sel.allyUnit : sel.enemyUnit);

    // Render 10 Unit Cards
    const grid = $('unit-grid');
    grid.innerHTML = '';
    global.UnitCatalog.UNITS.forEach(u => {
      const card = document.createElement('button');
      card.className = 'unit-card' + (u.id === activeUnitId ? ' selected' : '');
      const hex = '#' + u.colors.primary.toString(16).padStart(6, '0');
      const badges = [];
      if (sel.playerUnit === u.id) badges.push(`<span class="assign-dot p">${global.I18N.t('badgeP1')}</span>`);
      if (sel.mode === 'team2v2' && sel.allyUnit === u.id) badges.push(`<span class="assign-dot a">${global.I18N.t('badgeAlly')}</span>`);
      if (sel.mode !== 'survival' && sel.enemyUnit === u.id) badges.push(`<span class="assign-dot e">${global.I18N.t('badgeCpu')}</span>`);

      const unitWins = (save.stats.unitWins && save.stats.unitWins[u.id]) || 0;
      const winHtml = unitWins > 0 ? `<span class="unit-win-tag">★${unitWins}</span>` : '';
      card.innerHTML = `
        <div class="unit-card-top">
          <span class="unit-swatch" style="background:${hex}"></span>
          <span class="unit-card-cost">${u.cost}</span>
        </div>
        <div class="unit-card-code">${u.code}</div>
        <div class="unit-card-name">${global.I18N.pick(u.name)}</div>
        <div class="unit-card-tags">${badges.join('')}${winHtml}</div>
      `;
      card.addEventListener('click', () => {
        global.AudioSys.play('click');
        if (hangarSlot === 'player') global.StorageManager.updateSelection({ playerUnit: u.id });
        else if (hangarSlot === 'ally') global.StorageManager.updateSelection({ allyUnit: u.id });
        else global.StorageManager.updateSelection({ enemyUnit: u.id });
        global.GameEngine.setShowcaseUnit(u.id);
        renderHangar();
      });
      grid.appendChild(card);
    });

    // Render Selected Unit Specs
    const u = global.UnitCatalog.getUnitById(activeUnitId);
    $('sel-unit-code').textContent = u.code;
    $('sel-unit-role').textContent = global.I18N.pick(u.role);
    $('sel-unit-cost').textContent = u.cost;
    $('sel-unit-name').textContent = global.I18N.pick(u.name);
    $('sel-unit-desc').textContent = global.I18N.pick(u.desc);

    $('bar-hp').style.width = `${Math.min(100, (u.stats.hp / 760) * 100)}%`;
    $('val-hp').textContent = u.stats.hp;
    $('bar-speed').style.width = `${u.stats.ratingSpeed}%`;
    $('val-speed').textContent = u.stats.ratingSpeed;
    $('bar-fire').style.width = `${u.stats.ratingFire}%`;
    $('val-fire').textContent = u.stats.ratingFire;
    $('bar-melee').style.width = `${u.stats.ratingMelee}%`;
    $('val-melee').textContent = u.stats.ratingMelee;

    $('w-main-name').textContent = global.I18N.pick(u.weapons.main.name);
    $('w-sub-name').textContent = global.I18N.pick(u.weapons.sub.name);
    $('w-melee-name').textContent = global.I18N.pick(u.weapons.melee.name);
    $('w-spec-name').textContent = global.I18N.pick(u.weapons.special.name);

    // Render 8 Stages
    $('stage-count-tag').textContent = global.I18N.t('stagesCount', { n: global.StageCatalog.STAGES.length });
    const sList = $('stage-list');
    sList.innerHTML = '';
    global.StageCatalog.STAGES.forEach(st => {
      const btn = document.createElement('button');
      btn.className = 'stage-item' + (st.id === sel.stageId ? ' selected' : '');
      const gKey = st.type === 'space' ? 'gravSpace' : (st.type === 'lowg' ? 'gravLowG' : 'gravGround');
      const cleared = (save.stats.stageWins[st.id] || 0) > 0;
      btn.innerHTML = `
        <div class="stage-dot" style="background:${st.swatch}"></div>
        <div class="stage-meta">
          <div class="stage-name-row">
            <span class="stage-name">${cleared ? '★ ' : ''}${global.I18N.pick(st.name)}</span>
            <span class="grav-badge ${st.type}">${global.I18N.t(gKey)}</span>
          </div>
          <div class="stage-desc">${global.I18N.pick(st.desc)}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        global.StorageManager.updateSelection({ stageId: st.id });
        if (global.GameEngine.setHangarStageTint) global.GameEngine.setHangarStageTint(st.id);
        renderHangar();
      });
      sList.appendChild(btn);
    });
    if (global.GameEngine.setHangarStageTint) global.GameEngine.setHangarStageTint(sel.stageId);

    // Difficulty buttons
    document.querySelectorAll('.diff-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.diff === sel.difficulty);
    });

    // Squad Summary Line
    const pU = global.UnitCatalog.getUnitById(sel.playerUnit);
    const aU = global.UnitCatalog.getUnitById(sel.allyUnit);
    const eU = global.UnitCatalog.getUnitById(sel.enemyUnit);
    const sumKey = sel.mode === 'team2v2' ? 'squadLine' : (sel.mode === 'duel1v1' ? 'squadLine1v1' : (sel.mode === 'survival' ? 'squadLineSurv' : 'squadLineTrain'));
    $('squad-summary').textContent = global.I18N.t(sumKey, { p: pU.code, a: aU.code, e: eU.code });
  }

  function launchSortie() {
    global.AudioSys.unlock();
    const sel = global.StorageManager.get().selection;
    trainAiIdx = 0;
    trainInfBoost = false;
    const aiBtn = $('btn-train-ai');
    const infBtn = $('btn-train-inf');
    if (aiBtn) { aiBtn.textContent = global.I18N.t('trainAiSpar'); aiBtn.classList.remove('active'); }
    if (infBtn) { infBtn.textContent = global.I18N.t('trainInfOff'); infBtn.classList.remove('active'); }
    switchScreen('battle');
    $('modal-pause').classList.add('hidden');
    $('screen-result').classList.add('hidden');
    global.InputManager.applyTouchVisibility(global.StorageManager.get().settings.touchMode);
    global.AudioSys.startBGM('battle');
    global.GameEngine.startBattle(Object.assign({}, sel));
  }

  // =========================================================================
  // OPTIONS, CONTROLS, GAMEPAD MONITOR & PILOT RECORD MODAL
  // =========================================================================
  function openOptionsModal(tabName) {
    global.AudioSys.play('click');
    $('modal-options').classList.remove('hidden');
    selectOptionsTab(tabName || 'settings');
    syncOptionsUI();
  }

  function selectOptionsTab(tabName) {
    document.querySelectorAll('.m-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + tabName));
    if (tabName === 'controls') renderControlsLists();
    if (tabName === 'record') renderPilotRecord();
  }

  function syncOptionsUI() {
    const s = global.StorageManager.get().settings;
    updateSoundButtons();
    $('rng-bgm').value = Math.round(s.bgmVolume * 100);
    $('val-bgm-vol').textContent = `${Math.round(s.bgmVolume * 100)}%`;
    $('rng-sfx').value = Math.round(s.sfxVolume * 100);
    $('val-sfx-vol').textContent = `${Math.round(s.sfxVolume * 100)}%`;
    $('rng-cam-sens').value = Math.round(s.camSens * 100);
    $('val-cam-sens').textContent = `${s.camSens.toFixed(1)}x`;

    document.querySelectorAll('.opt-qual').forEach(b => b.classList.toggle('active', b.dataset.qual === s.quality));
    document.querySelectorAll('.opt-touch').forEach(b => b.classList.toggle('active', b.dataset.touch === s.touchMode));
    document.querySelectorAll('.opt-gplayout').forEach(b => b.classList.toggle('active', b.dataset.gplayout === s.gpLayout));
    $('opt-rumble-on').classList.toggle('active', s.gpRumble !== false);
    $('opt-rumble-off').classList.toggle('active', s.gpRumble === false);
    global.I18N.applyDOM();
  }

  function renderControlsLists() {
    const s = global.StorageManager.get().settings;
    const fill = (ulId, pairs) => {
      const ul = $(ulId);
      if (!ul || !Array.isArray(pairs)) return;
      ul.innerHTML = pairs.map(([k, d]) => `<li><span class="ctrl-key">${k}</span><span>${d}</span></li>`).join('');
    };
    fill('ctrl-list-pc', global.I18N.t('pcControls'));
    fill('ctrl-list-gp', global.I18N.t(s.gpLayout === 'shooter' ? 'gpControlsShooter' : 'gpControlsVs'));
    fill('ctrl-list-touch', global.I18N.t('touchControls'));
  }

  function renderPilotRecord() {
    const save = global.StorageManager.get();
    const st = save.stats;
    const rank = global.I18N.getRankForCP(save.cp);
    $('input-callsign').value = save.callsign;
    $('rec-rank-title').textContent = `${rank.code} — ${rank.title}`;
    $('rec-cp-total').textContent = `${save.cp} CP`;

    const winRate = st.matches > 0 ? Math.round((st.wins / st.matches) * 100) : 0;
    const clearedStages = Object.keys(st.stageWins || {}).length;

    const items = [
      ['statTotalMatches', st.matches],
      ['statWins', st.wins],
      ['statWinRate', `${winRate}%`],
      ['statKills', st.kills],
      ['statBestWave', st.bestWave],
      ['statHighScore', st.highScore],
      ['statStreak', st.bestStreak],
      ['statClearedStages', `${clearedStages}/${global.StageCatalog.STAGES.length}`]
    ];

    $('record-stats-grid').innerHTML = items.map(([k, v]) => `
      <div class="rec-stat-card"><span>${global.I18N.t(k)}</span><strong>${v}</strong></div>
    `).join('');

    const mGrid = $('medals-grid');
    if (mGrid && global.StorageManager.MEDALS) {
      const unlocked = save.medals || {};
      mGrid.innerHTML = global.StorageManager.MEDALS.map(m => {
        const isUnl = !!unlocked[m.id];
        return `<div class="medal-card${isUnl ? ' unlocked' : ''}">
          <div class="medal-icon">${m.icon}</div>
          <div class="medal-name">${global.I18N.pick(m.name)}</div>
          <div class="medal-desc">${global.I18N.pick(m.desc)}</div>
        </div>`;
      }).join('');
    }
  }

  // =========================================================================
  // BATTLE PAUSE & RESULTS
  // =========================================================================
  function togglePause() {
    if (activeScreen !== 'battle') return;
    if (!$('screen-result').classList.contains('hidden')) return;
    const next = !global.GameEngine.isPaused();
    global.GameEngine.setPaused(next);
    $('modal-pause').classList.toggle('hidden', !next);
    updateSoundButtons();
    global.AudioSys.play(next ? 'click' : 'monoEye');
  }

  function handleBattleEnd(res) {
    const rec = global.StorageManager.recordMatchResult(res);
    updatePilotHeader();

    const banner = $('result-banner');
    banner.textContent = global.I18N.t(res.victory ? 'resVictory' : 'resDefeat');
    banner.className = 'result-banner ' + (res.victory ? 'victory' : 'defeat');
    $('result-subtitle').textContent = global.I18N.t(res.reasonKey, { w: res.wave });

    $('res-kills').textContent = res.kills;
    $('res-deaths').textContent = res.deaths;
    $('res-damage').textContent = Math.round(res.damage);
    $('res-score').textContent = res.score;

    $('res-rank-name').textContent = `${rec.rankInfo.code} — ${rec.rankInfo.title}`;
    $('res-cp-gain').textContent = `+${rec.cpGain} CP`;
    $('res-rank-bar').style.width = `${Math.round(rec.rankInfo.progress * 100)}%`;
    $('res-rank-up').classList.toggle('hidden', !rec.promoted);

    const nmBox = $('res-new-medals');
    if (nmBox) {
      if (rec.newMedals && rec.newMedals.length > 0) {
        nmBox.classList.remove('hidden');
        nmBox.innerHTML = rec.newMedals.map(m =>
          `<span class="res-medal-pill">${m.icon} ${global.I18N.pick(m.name)} (+100 CP)</span>`
        ).join('');
        global.AudioSys.play('medalUnlock');
      } else {
        nmBox.classList.add('hidden');
        nmBox.innerHTML = '';
      }
    }

    $('screen-result').classList.remove('hidden');
  }

  // =========================================================================
  // LANGUAGE & GAMEPAD LIVE STATUS POLLING
  // =========================================================================
  function applyLanguage(lang) {
    global.I18N.setLang(lang);
    global.StorageManager.updateSetting('lang', lang);
    updatePilotHeader();
    updateSoundButtons();
    if (global.GameEngine.refreshShowcaseLabel) global.GameEngine.refreshShowcaseLabel();
    if (activeScreen === 'hangar') renderHangar();
    if (activeScreen === 'battle') {
      global.GameEngine.updateWeaponNamesHUD();
      const trainAiKeys = ['trainAiSpar', 'trainAiPass', 'trainAiEvade'];
      if ($('btn-train-ai')) $('btn-train-ai').textContent = global.I18N.t(trainAiKeys[trainAiIdx] || 'trainAiSpar');
      if ($('btn-train-inf')) $('btn-train-inf').textContent = global.I18N.t(trainInfBoost ? 'trainInfOn' : 'trainInfOff');
    }
    if (!$('modal-options').classList.contains('hidden')) {
      renderControlsLists();
      renderPilotRecord();
    }
    const gp = global.InputManager.getGamepadInfo();
    updateGamepadBadge(gp.connected, gp.name);
  }

  function updateGamepadBadge(connected, name) {
    const badge = $('gamepad-badge');
    const lbl = $('gamepad-label');
    if (badge && lbl) {
      badge.classList.toggle('gamepad-on', connected);
      badge.classList.toggle('gamepad-off', !connected);
      lbl.textContent = global.I18N.t(connected ? 'gpConnected' : 'gpNone');
      badge.title = connected ? name : 'Gamepad';
    }
  }

  function startGamepadMonitor() {
    let gpNavCooldown = 0;
    let gpFocusIndex = 0;
    let lastContextKey = '';
    let prevA = false;
    let prevB = false;

    function getNavigableElements() {
      const modals = ['modal-options', 'modal-pause', 'screen-result'];
      for (let i = 0; i < modals.length; i++) {
        const m = $(modals[i]);
        if (m && !m.classList.contains('hidden')) {
          return {
            key: modals[i],
            items: Array.from(m.querySelectorAll('button:not(.hidden):not(:disabled)')).filter(el => el.offsetParent !== null)
          };
        }
      }
      if (activeScreen === 'title') {
        return {
          key: 'title',
          items: Array.from($('screen-title').querySelectorAll('button')).filter(el => el.offsetParent !== null)
        };
      }
      if (activeScreen === 'hangar') {
        return {
          key: 'hangar',
          items: Array.from($('screen-hangar').querySelectorAll('button')).filter(el => el.offsetParent !== null)
        };
      }
      return { key: '', items: [] };
    }

    setInterval(() => {
      const box = $('gp-live-status');
      const gp = global.InputManager.getGamepadInfo();
      if (box && !$('modal-options').classList.contains('hidden')) {
        if (gp.connected) {
          box.textContent = global.I18N.t('gpLiveReady', {
            name: gp.name.slice(0, 28),
            btns: gp.buttonsText
          });
        } else {
          box.textContent = global.I18N.t('gpLiveNone');
        }
      }

      const inMenu = activeScreen !== 'battle' ||
        !$('modal-pause').classList.contains('hidden') ||
        !$('screen-result').classList.contains('hidden') ||
        !$('modal-options').classList.contains('hidden');

      if (!inMenu || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      let pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) { pad = pads[i]; break; }
      }
      if (!pad) return;

      const pressed = idx => pad.buttons[idx] && (pad.buttons[idx].pressed || pad.buttons[idx].value > 0.5);
      const axX = pad.axes[0] || 0;
      const axY = pad.axes[1] || 0;
      const dirNext = pressed(13) || pressed(15) || axY > 0.55 || axX > 0.55;
      const dirPrev = pressed(12) || pressed(14) || axY < -0.55 || axX < -0.55;
      const aNow = pressed(0);
      const bNow = pressed(1);

      const nav = getNavigableElements();
      if (nav.key !== lastContextKey) {
        lastContextKey = nav.key;
        gpFocusIndex = 0;
      }
      const items = nav.items;
      if (items.length === 0) return;

      if (gpNavCooldown > 0) {
        gpNavCooldown -= 120;
      } else if (dirNext || dirPrev) {
        gpFocusIndex = (gpFocusIndex + (dirNext ? 1 : -1) + items.length) % items.length;
        document.querySelectorAll('.gp-focus').forEach(el => el.classList.remove('gp-focus'));
        const target = items[gpFocusIndex];
        if (target) {
          target.classList.add('gp-focus');
          target.scrollIntoView({ block: 'nearest' });
          global.AudioSys.play('click');
        }
        gpNavCooldown = 200;
      }

      if (aNow && !prevA) {
        const focused = document.querySelector('.gp-focus') || items[0];
        if (focused) focused.click();
      }
      if (bNow && !prevB) {
        if (!$('modal-options').classList.contains('hidden')) $('btn-close-options').click();
        else if (!$('modal-pause').classList.contains('hidden')) $('btn-pause-resume').click();
        else if (activeScreen === 'hangar') $('btn-hangar-back').click();
      }
      prevA = aNow;
      prevB = bNow;
    }, 120);
  }

  // =========================================================================
  // BOOTSTRAP & EVENT WIRING
  // =========================================================================
  function bootstrap() {
    const save = global.StorageManager.load();
    global.I18N.setLang(save.settings.lang);
    global.AudioSys.setEnabled(save.settings.soundOn);
    global.AudioSys.setVolumes(save.settings.bgmVolume, save.settings.sfxVolume);

    global.InputManager.init();
    global.InputManager.setGamepadLayout(save.settings.gpLayout);
    global.InputManager.setRumbleEnabled(save.settings.gpRumble !== false);
    global.InputManager.applyTouchVisibility(save.settings.touchMode);
    global.InputManager.setCallbacks({
      onGamepadChange(connected, name) {
        updateGamepadBadge(connected, name);
        showToast(connected ? global.I18N.t('toastGpOn', { name: name.slice(0, 26) }) : global.I18N.t('toastGpOff'));
      },
      onPausePressed(src) {
        if (!$('modal-options').classList.contains('hidden')) {
          if (src === 'Escape' || src === 'GamepadStart') {
            $('modal-options').classList.add('hidden');
            global.AudioSys.play('cancel');
          }
          return;
        }
        if (activeScreen === 'battle') togglePause();
      }
    });

    global.GameEngine.init({
      onBattleEnd: handleBattleEnd,
      onRadio: showRadio,
      onMedalUnlocked: showMedalToast
    });
    global.GameEngine.setQuality(save.settings.quality);
    global.GameEngine.setCameraSensitivity(save.settings.camSens);

    updatePilotHeader();
    updateSoundButtons();
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    // Unlock Web Audio on first user interaction
    const unlockOnce = () => {
      global.AudioSys.unlock();
      if (activeScreen !== 'battle' && global.AudioSys.isEnabled()) {
        global.AudioSys.startBGM('menu');
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    // Orientation overlay buttons
    $('btn-force-landscape').addEventListener('click', requestLandscapeFullscreen);
    $('btn-dismiss-rotate').addEventListener('click', () => {
      rotateDismissed = true;
      $('rotate-overlay').classList.add('hidden');
    });

    // Top bar controls
    document.querySelectorAll('.lang-btn, .opt-lang').forEach(btn => {
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        applyLanguage(btn.dataset.lang);
      });
    });

    $('btn-sound-toggle').addEventListener('click', () => toggleSound(false));
    $('hud-btn-sound').addEventListener('click', () => toggleSound(false));
    $('btn-pause-sound').addEventListener('click', () => toggleSound(false));

    $('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        requestLandscapeFullscreen();
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });

    $('btn-open-options').addEventListener('click', () => openOptionsModal('settings'));
    $('btn-title-record').addEventListener('click', () => openOptionsModal('record'));
    $('btn-title-controls').addEventListener('click', () => openOptionsModal('controls'));
    $('btn-close-options').addEventListener('click', () => {
      global.AudioSys.play('cancel');
      $('modal-options').classList.add('hidden');
    });

    // Title mode cards -> Hangar
    document.querySelectorAll('.mode-card').forEach(card => {
      card.addEventListener('click', () => openHangar(card.dataset.mode));
    });

    // Hangar slot tabs
    document.querySelectorAll('.slot-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        global.AudioSys.play('click');
        hangarSlot = tab.dataset.slot;
        const sel = global.StorageManager.get().selection;
        const uid = hangarSlot === 'player' ? sel.playerUnit : (hangarSlot === 'ally' ? sel.allyUnit : sel.enemyUnit);
        global.GameEngine.setShowcaseUnit(uid);
        renderHangar();
      });
    });

    // Difficulty selector
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        global.StorageManager.updateSelection({ difficulty: btn.dataset.diff });
        renderHangar();
      });
    });

    $('btn-hangar-back').addEventListener('click', () => {
      global.AudioSys.play('cancel');
      switchScreen('title');
      global.GameEngine.enterHangar('menu', global.StorageManager.get().selection.playerUnit);
    });

    $('btn-hangar-random').addEventListener('click', () => {
      const units = global.UnitCatalog.UNITS;
      const stages = global.StageCatalog.STAGES;
      const pickRand = arr => arr[Math.floor(Math.random() * arr.length)].id;
      const pId = pickRand(units);
      const aId = pickRand(units);
      const eId = pickRand(units);
      const sId = pickRand(stages);
      global.StorageManager.updateSelection({ playerUnit: pId, allyUnit: aId, enemyUnit: eId, stageId: sId });
      global.GameEngine.setShowcaseUnit(pId);
      global.AudioSys.play('monoEye');
      renderHangar();
      showToast(global.I18N.t('toastRandom'));
    });

    $('btn-sortie').addEventListener('click', launchSortie);

    // Free Training Live Control Bar
    const trainAiModes = ['sparring', 'passive', 'evade'];
    const trainAiKeys = ['trainAiSpar', 'trainAiPass', 'trainAiEvade'];
    $('btn-train-ai').addEventListener('click', () => {
      trainAiIdx = (trainAiIdx + 1) % trainAiModes.length;
      const mode = trainAiModes[trainAiIdx];
      $('btn-train-ai').textContent = global.I18N.t(trainAiKeys[trainAiIdx]);
      $('btn-train-ai').classList.toggle('active', mode !== 'sparring');
      global.GameEngine.setTrainingOptions({ aiMode: mode });
      global.AudioSys.play('click');
    });
    $('btn-train-inf').addEventListener('click', () => {
      trainInfBoost = !trainInfBoost;
      $('btn-train-inf').textContent = global.I18N.t(trainInfBoost ? 'trainInfOn' : 'trainInfOff');
      $('btn-train-inf').classList.toggle('active', trainInfBoost);
      global.GameEngine.setTrainingOptions({ infBoost: trainInfBoost });
      global.AudioSys.play('click');
    });
    $('btn-train-reset').addEventListener('click', () => {
      global.GameEngine.resetTrainingPositions();
    });

    // Pause Menu
    $('hud-btn-pause').addEventListener('click', togglePause);
    $('btn-pause-resume').addEventListener('click', togglePause);
    $('btn-pause-controls').addEventListener('click', () => openOptionsModal('controls'));
    $('btn-pause-restart').addEventListener('click', launchSortie);
    $('btn-pause-hangar').addEventListener('click', () => {
      $('modal-pause').classList.add('hidden');
      global.AudioSys.startBGM('menu');
      openHangar(global.StorageManager.get().selection.mode);
    });

    // Results Actions
    $('btn-result-rematch').addEventListener('click', launchSortie);
    $('btn-result-hangar').addEventListener('click', () => {
      $('screen-result').classList.add('hidden');
      global.AudioSys.startBGM('menu');
      openHangar(global.StorageManager.get().selection.mode);
    });
    $('btn-result-title').addEventListener('click', () => {
      $('screen-result').classList.add('hidden');
      global.AudioSys.startBGM('menu');
      switchScreen('title');
      global.GameEngine.enterHangar('menu', global.StorageManager.get().selection.playerUnit);
    });

    // Options Tabs
    document.querySelectorAll('.m-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        global.AudioSys.play('click');
        selectOptionsTab(tab.dataset.tab);
      });
    });

    // Options Controls
    $('opt-sound-on').addEventListener('click', () => { if (!global.AudioSys.isEnabled()) toggleSound(false); });
    $('opt-sound-off').addEventListener('click', () => { if (global.AudioSys.isEnabled()) toggleSound(false); });

    $('rng-bgm').addEventListener('input', e => {
      const v = Number(e.target.value) / 100;
      $('val-bgm-vol').textContent = `${e.target.value}%`;
      global.AudioSys.setVolumes(v, null);
      global.StorageManager.updateSetting('bgmVolume', v);
    });
    $('rng-sfx').addEventListener('input', e => {
      const v = Number(e.target.value) / 100;
      $('val-sfx-vol').textContent = `${e.target.value}%`;
      global.AudioSys.setVolumes(null, v);
      global.StorageManager.updateSetting('sfxVolume', v);
    });
    $('rng-cam-sens').addEventListener('input', e => {
      const v = Number(e.target.value) / 100;
      $('val-cam-sens').textContent = `${v.toFixed(1)}x`;
      global.GameEngine.setCameraSensitivity(v);
      global.StorageManager.updateSetting('camSens', v);
    });

    document.querySelectorAll('.opt-qual').forEach(btn => {
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        global.StorageManager.updateSetting('quality', btn.dataset.qual);
        global.GameEngine.setQuality(btn.dataset.qual);
        syncOptionsUI();
      });
    });

    document.querySelectorAll('.opt-touch').forEach(btn => {
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        global.StorageManager.updateSetting('touchMode', btn.dataset.touch);
        global.InputManager.applyTouchVisibility(btn.dataset.touch);
        syncOptionsUI();
      });
    });

    document.querySelectorAll('.opt-gplayout').forEach(btn => {
      btn.addEventListener('click', () => {
        global.AudioSys.play('click');
        global.StorageManager.updateSetting('gpLayout', btn.dataset.gplayout);
        global.InputManager.setGamepadLayout(btn.dataset.gplayout);
        syncOptionsUI();
        renderControlsLists();
      });
    });

    $('opt-rumble-on').addEventListener('click', () => {
      global.StorageManager.updateSetting('gpRumble', true);
      global.InputManager.setRumbleEnabled(true);
      global.InputManager.rumble(0.4, 0.4, 140);
      syncOptionsUI();
    });
    $('opt-rumble-off').addEventListener('click', () => {
      global.StorageManager.updateSetting('gpRumble', false);
      global.InputManager.setRumbleEnabled(false);
      syncOptionsUI();
    });

    // Save Data Actions
    $('btn-save-callsign').addEventListener('click', () => {
      const clean = global.StorageManager.setCallsign($('input-callsign').value);
      $('input-callsign').value = clean;
      updatePilotHeader();
      global.AudioSys.play('monoEye');
      showToast(global.I18N.t('toastSaved'));
    });

    $('btn-export-save').addEventListener('click', () => {
      const json = global.StorageManager.exportJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'starship-troopers-save.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast(global.I18N.t('toastSaved'));
    });

    $('btn-import-save').addEventListener('click', () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,application/json';
      inp.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          if (global.StorageManager.importJSON(ev.target.result)) {
            const loaded = global.StorageManager.get();
            applyLanguage(loaded.settings.lang);
            global.AudioSys.setEnabled(loaded.settings.soundOn);
            global.GameEngine.setQuality(loaded.settings.quality);
            syncOptionsUI();
            renderPilotRecord();
            showToast(global.I18N.t('toastImportOk'));
          } else {
            showToast(global.I18N.t('toastImportErr'));
          }
        };
        reader.readAsText(file);
      };
      inp.click();
    });

    $('btn-reset-save').addEventListener('click', () => {
      if (window.confirm(global.I18N.t('confirmReset'))) {
        global.StorageManager.reset();
        updatePilotHeader();
        syncOptionsUI();
        renderPilotRecord();
        showToast(global.I18N.t('toastReset'));
      }
    });

    startGamepadMonitor();
  }

  window.addEventListener('DOMContentLoaded', bootstrap);
})(window);
