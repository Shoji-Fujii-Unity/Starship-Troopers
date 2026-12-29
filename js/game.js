/* ==========================================================================
   STARSHIP TROOPERS — Upgraded 3D Mecha Versus Action Engine
   ACES tone mapping, 3D particles/slash arcs, damage popups, clean GPU disposal
   ========================================================================== */
(function (global) {
  'use strict';

  let renderer, scene, camera;
  let clock;
  let modeState = 'menu'; // menu | hangar | battle
  let paused = false;
  let quality = 'medium';
  let camSensitivity = 1.0;

  // Hangar 3D preview objects
  let hangarGroup = null;
  let hangarParticles = null;
  let hangarRimLight = null;
  let showcaseMesh = null;
  let showcaseUnitId = 'zaku2s';
  let showcaseYaw = 0.45;
  let showcaseAutoSpin = true;
  let showcaseCycleTimer = 0;

  // Battle state & session guard (prevents stale timers on restart/exit)
  let battle = null;
  let battleSessionId = 0;
  let pendingTimers = [];
  let onBattleEnd = null;
  let onRadio = null;
  let onMedalUnlocked = null;

  // DOM HUD refs cache
  const HUD = {};
  let radarCtx = null;

  function cacheHUD() {
    const ids = [
      'hud-ally-cost', 'hud-ally-cost-fill', 'hud-enemy-cost', 'hud-enemy-cost-fill',
      'hud-ally-wingman', 'hud-wingman-name', 'hud-wingman-hp', 'hud-ally-cmd',
      'hud-enemy-list', 'hud-mode-badge', 'hud-timer', 'hud-wave',
      'lock-reticle', 'reticle-name', 'reticle-hp', 'reticle-dist',
      'warning-banner', 'awaken-banner', 'center-banner', 'damage-flash', 'damage-popups',
      'offscreen-arrows', 'kill-feed', 'training-bar',
      'hud-gravity-tag', 'hud-player-unit', 'hud-guard-tag', 'hud-overheat-tag', 'hud-combo-tag',
      'hud-hp-text', 'hud-hp-fill', 'hud-boost-pct', 'hud-boost-fill',
      'hud-awaken-pct', 'hud-awaken-fill',
      'hud-w-main-name', 'hud-ammo-main', 'hud-ammo-main-bar',
      'hud-w-sub-name', 'hud-ammo-sub', 'hud-ammo-sub-bar',
      'hud-w-spec-name', 'hud-ammo-spec', 'hud-ammo-spec-bar'
    ];
    ids.forEach(id => (HUD[id] = document.getElementById(id)));
    const rc = document.getElementById('radar-canvas');
    if (rc) radarCtx = rc.getContext('2d');
  }

  function clearPendingTimers() {
    pendingTimers.forEach(id => clearTimeout(id));
    pendingTimers = [];
  }

  function scheduleBattleTimeout(fn, delayMs) {
    const sid = battleSessionId;
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter(t => t !== id);
      if (sid === battleSessionId && battle) fn();
    }, delayMs);
    pendingTimers.push(id);
    return id;
  }

  function disposeObject(obj) {
    if (!obj) return;
    obj.traverse(child => {
      if (child.geometry && typeof child.geometry.dispose === 'function') {
        child.geometry.dispose();
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(m => {
          ['map', 'bumpMap', 'roughnessMap'].forEach(tk => {
            if (m[tk] && (!m[tk].userData || !m[tk].userData.shared) && typeof m[tk].dispose === 'function') {
              m[tk].dispose();
            }
          });
          if (typeof m.dispose === 'function') m.dispose();
        });
      }
    });
  }

  function init(callbacks) {
    if (callbacks) {
      onBattleEnd = callbacks.onBattleEnd;
      onRadio = callbacks.onRadio;
      onMedalUnlocked = callbacks.onMedalUnlocked;
    }
    cacheHUD();

    if (typeof THREE === 'undefined') {
      const b = document.getElementById('center-banner');
      if (b) {
        b.textContent = global.I18N ? global.I18N.t('errThreeLoad') : 'Three.js CDN load failed';
        b.classList.remove('hidden');
      }
      console.error('Three.js could not be loaded from CDN.');
      return;
    }

    const canvas = document.getElementById('game-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }
    if (THREE.sRGBEncoding !== undefined) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.5, 600);
    clock = new THREE.Clock();

    window.addEventListener('resize', onResize);

    // Hangar drag-to-rotate controls on canvas
    let dragging = false;
    let lastX = 0;
    let spinResumeTimer = null;
    canvas.addEventListener('pointerdown', e => {
      if (modeState === 'hangar' || modeState === 'menu') {
        dragging = true;
        lastX = e.clientX;
        showcaseAutoSpin = false;
        clearTimeout(spinResumeTimer);
      }
    });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      showcaseYaw += dx * 0.01;
    });
    window.addEventListener('pointerup', () => {
      if (dragging) {
        dragging = false;
        clearTimeout(spinResumeTimer);
        spinResumeTimer = setTimeout(() => { showcaseAutoSpin = true; }, 1600);
      }
    });

    enterHangar('menu', 'zaku2s');
    requestAnimationFrame(loop);
  }

  function setQuality(q) {
    quality = q || 'medium';
    if (!renderer) return;
    const pr = quality === 'low' ? 1 : (quality === 'high' ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, 1.4));
    renderer.setPixelRatio(pr);
    renderer.shadowMap.enabled = quality !== 'low';
    onResize();
  }

  function setCameraSensitivity(v) {
    camSensitivity = v || 1.0;
  }

  function onResize() {
    if (!renderer || !camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function createEnvReflectionMap(topHex, midHex, botHex) {
    if (!THREE.CubeTexture) return null;
    const faces = [];
    for (let i = 0; i < 6; i++) {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      if (i === 2) {
        // +Y sky / overhead studio softbox
        ctx.fillStyle = topHex;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = 'rgba(255,250,235,0.65)';
        ctx.fillRect(14, 14, 36, 36);
      } else if (i === 3) {
        // -Y ground bounce
        ctx.fillStyle = botHex;
        ctx.fillRect(0, 0, 64, 64);
      } else {
        // Side horizon gradients with specular light bands
        const g = ctx.createLinearGradient(0, 0, 0, 64);
        g.addColorStop(0, topHex);
        g.addColorStop(0.5, midHex);
        g.addColorStop(1, botHex);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = 'rgba(255,248,225,0.28)';
        ctx.fillRect(0, 26, 64, 6);
      }
      faces.push(c);
    }
    const cube = new THREE.CubeTexture(faces);
    cube.needsUpdate = true;
    return cube;
  }

  function clearScene() {
    clearPendingTimers();
    if (HUD['damage-popups']) HUD['damage-popups'].innerHTML = '';
    if (HUD['offscreen-arrows']) HUD['offscreen-arrows'].innerHTML = '';
    if (HUD['kill-feed']) HUD['kill-feed'].innerHTML = '';
    if (scene && scene.environment && typeof scene.environment.dispose === 'function') {
      scene.environment.dispose();
      scene.environment = null;
    }
    while (scene.children.length > 0) {
      const child = scene.children[0];
      disposeObject(child);
      scene.remove(child);
    }
    hangarGroup = null;
    hangarParticles = null;
    hangarRimLight = null;
    showcaseMesh = null;
  }

  // =========================================================================
  // ENHANCED HANGAR / TITLE SHOWCASE MODE
  // =========================================================================
  function enterHangar(targetMode, unitId) {
    modeState = targetMode || 'hangar';
    paused = false;
    battle = null;
    battleSessionId++;
    global.AudioSys.setClimax(false);
    clearScene();

    scene.background = new THREE.Color(0x09100c);
    scene.fog = new THREE.FogExp2(0x09100c, 0.022);
    scene.environment = createEnvReflectionMap('#3b5242', '#706040', '#162018');

    hangarGroup = new THREE.Group();
    scene.add(hangarGroup);

    const amb = new THREE.HemisphereLight(0xcbe8d4, 0x121d16, 0.95);
    const key = new THREE.DirectionalLight(0xfff4de, 1.45);
    key.position.set(10, 17, 12);
    key.castShadow = quality !== 'low';
    const rim = new THREE.PointLight(0xff2a6d, 2.2, 32);
    rim.position.set(-7, 7.5, -6);
    hangarRimLight = rim;
    const goldLight = new THREE.PointLight(0xd4a843, 1.5, 28);
    goldLight.position.set(8, 6, -5);
    const underLight = new THREE.PointLight(0x4ade80, 0.9, 14);
    underLight.position.set(0, 0.6, 3.2);
    hangarGroup.add(amb, key, rim, goldLight, underLight);

    // Hangar Deck Floor + Armored Turntable
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 0.4, 36),
      new THREE.MeshStandardMaterial({ color: 0x141e17, metalness: 0.62, roughness: 0.48 })
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    hangarGroup.add(floor);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.7, 0.36, 28),
      new THREE.MeshStandardMaterial({ color: 0x243328, metalness: 0.72, roughness: 0.34 })
    );
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    hangarGroup.add(pad);

    const ringOuter = new THREE.Mesh(
      new THREE.RingGeometry(4.65, 4.95, 42),
      new THREE.MeshBasicMaterial({ color: 0xd4a843, side: THREE.DoubleSide })
    );
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.y = 0.05;
    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(5.6, 5.75, 42),
      new THREE.MeshBasicMaterial({ color: 0xff2a6d, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.y = 0.04;
    hangarGroup.add(ringOuter, ringInner);

    // Volumetric-style Overhead Spotlight Cone
    const spotCone = new THREE.Mesh(
      new THREE.ConeGeometry(5.8, 16, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xd4f5de,
        transparent: true,
        opacity: 0.045,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    spotCone.position.set(0, 8.2, 0);
    hangarGroup.add(spotCone);

    // Hangar Gantry Pillars & Crimson Warning Strips
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const px = Math.cos(a) * 14.5;
      const pz = Math.sin(a) * 14.5;
      const pil = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 16, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x1d2b21, metalness: 0.55, roughness: 0.55 })
      );
      pil.position.set(px, 8, pz);
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.35, 1.3),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xd4a843 : 0xc82d2d })
      );
      strip.position.set(px, 5.2, pz);
      hangarGroup.add(pil, strip);
    }

    // Floating Hangar Dust Sparks
    const pGeo = new THREE.BufferGeometry();
    const pCnt = 90;
    const pPos = new Float32Array(pCnt * 3);
    for (let i = 0; i < pCnt; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = Math.random() * 11 + 0.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    hangarParticles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xf5d57a, size: 0.14, transparent: true, opacity: 0.55 })
    );
    hangarGroup.add(hangarParticles);

    setShowcaseUnit(unitId || showcaseUnitId);
  }

  function setShowcaseUnit(unitId) {
    showcaseUnitId = unitId;
    if (!hangarGroup) return;
    if (showcaseMesh) {
      disposeObject(showcaseMesh);
      hangarGroup.remove(showcaseMesh);
      showcaseMesh = null;
    }
    const def = global.UnitCatalog.getUnitById(unitId);
    showcaseMesh = global.UnitCatalog.buildUnitMesh(def, 'neutral');
    showcaseMesh.position.set(0, 0.3, 0);
    showcaseMesh.rotation.y = showcaseYaw;
    hangarGroup.add(showcaseMesh);
    refreshShowcaseLabel();
  }

  function setHangarStageTint(stageId) {
    if (!hangarRimLight || !global.StageCatalog) return;
    const st = global.StageCatalog.getStageById(stageId);
    if (st && st.ambient) {
      hangarRimLight.color.setHex(st.type === 'space' ? 0xff2a6d : st.ambient);
    }
  }

  function refreshShowcaseLabel() {
    const def = global.UnitCatalog.getUnitById(showcaseUnitId);
    const codeEl = document.getElementById('title-showcase-code');
    const nameEl = document.getElementById('title-showcase-name');
    if (codeEl) codeEl.textContent = def.code;
    if (nameEl) nameEl.textContent = global.I18N.pick(def.name);
  }

  // =========================================================================
  // BATTLE CREATION & SPAWNING
  // =========================================================================
  function createCombatUnit(def, team, isPlayer, spawnPos, facingAngle) {
    const mesh = global.UnitCatalog.buildUnitMesh(def, isPlayer ? 'player' : team);
    mesh.position.copy(spawnPos);
    mesh.rotation.y = facingAngle;
    scene.add(mesh);

    const wMain = def.weapons.main;
    const wSub = def.weapons.sub;

    return {
      def,
      team,
      isPlayer,
      mesh,
      pos: spawnPos.clone(),
      vel: new THREE.Vector3(),
      yaw: facingAngle,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      boost: def.stats.boostCap,
      maxBoost: def.stats.boostCap,
      overheated: false,
      awakenGauge: 0,
      awakened: false,
      awakenTimer: 0,
      alive: true,
      respawnTimer: 0,
      invulnTimer: 1.5,
      stunTimer: 0,
      downTimer: 0,
      cloaked: false,
      cloakTimer: 0,
      guarding: false,
      guardAge: 0,
      boosting: false,
      boostDashing: false,
      stepTimer: 0,
      stepVec: new THREE.Vector3(),
      onGround: spawnPos.y <= 0.05,

      mainAmmo: wMain.ammo,
      mainCd: 0,
      mainIdleTimer: 0,
      mainReloadTimer: 0,
      subAmmo: wSub.ammo,
      subCd: 0,
      subReloadTimer: 0,
      specialCd: 0,

      meleeTimer: 0,
      meleeCombo: 0,
      meleeWindow: 0,
      meleeHitApplied: false,
      meleeDashDir: new THREE.Vector3(),
      shootAnimTimer: 0,
      trailTimer: 0,

      target: null,
      ai: isPlayer ? null : global.AIController.createAIState()
    };
  }

  function startBattle(config) {
    modeState = 'battle';
    paused = false;
    battleSessionId++;
    global.InputManager.resetLatches();
    global.AudioSys.setClimax(false);
    clearScene();

    const stage = global.StageCatalog.getStageById(config.stageId);
    const built = global.StageCatalog.buildStageScene(scene, stage, quality);
    scene.environment = createEnvReflectionMap(stage.skyTop || '#334455', stage.skyMid || '#8899aa', stage.skyBot || '#222830');

    const maxCost = config.mode === 'duel1v1' ? 600 : 1000;
    const matchDuration = config.mode === 'survival' ? 999 : (config.mode === 'training' ? 999 : 180);
    const getGroundHeight = built.getGroundHeight || (() => 0);
    const startAlt = stage.type === 'space' ? 14 : 0;
    const pGround = getGroundHeight(-12, 56);

    // Initialize camera cleanly behind player spawn
    const initCamPos = new THREE.Vector3(-12, pGround + startAlt + 10, 76);

    battle = {
      config,
      stage,
      obstacles: built.obstacles,
      animatedProps: built.animatedProps || [],
      ambientParticles: built.ambientParticles || null,
      scrollingTextures: built.scrollingTextures || [],
      getGroundHeight,
      units: [],
      projectiles: [],
      effects: [],
      particles: [],
      allyCost: maxCost,
      enemyCost: maxCost,
      maxCost,
      timeLeft: matchDuration,
      elapsed: 0,
      phase: 'intro',
      phaseTimer: 1.5,
      wave: 1,
      allyCommand: 'focus',
      trainingAiMode: 'sparring', // sparring | passive | evade
      trainingInfBoost: false,
      timeScale: 1.0,
      hitStopTimer: 0,
      koFocusPos: null,
      camPos: initCamPos,
      camLook: new THREE.Vector3(0, startAlt + 4, 0),
      camManualYaw: 0,
      camShake: 0,
      stats: { kills: 0, deaths: 0, damage: 0 },
      comboDisplay: 0,
      comboDisplayTimer: 0,
      lowCostWarned: false,
      hitFlashDomTimer: 0
    };

    const pDef = global.UnitCatalog.getUnitById(config.playerUnit);
    const aDef = global.UnitCatalog.getUnitById(config.allyUnit);
    const eDef = global.UnitCatalog.getUnitById(config.enemyUnit);

    const spawnAt = (x, z) => new THREE.Vector3(x, getGroundHeight(x, z) + startAlt, z);

    const player = createCombatUnit(pDef, 'ally', true, spawnAt(-12, 56), Math.PI);
    battle.units.push(player);
    battle.player = player;

    if (config.mode === 'team2v2') {
      const ally = createCombatUnit(aDef, 'ally', false, spawnAt(16, 60), Math.PI);
      battle.units.push(ally);
      battle.ally = ally;
    }

    if (config.mode === 'team2v2') {
      const e2List = global.UnitCatalog.UNITS.filter(u => u.id !== eDef.id);
      const e2Def = e2List[Math.floor(Math.random() * e2List.length)];
      battle.units.push(createCombatUnit(eDef, 'enemy', false, spawnAt(-14, -56), 0));
      battle.units.push(createCombatUnit(e2Def, 'enemy', false, spawnAt(16, -60), 0));
    } else if (config.mode === 'survival') {
      spawnSurvivalWave(1);
    } else {
      battle.units.push(createCombatUnit(eDef, 'enemy', false, spawnAt(0, -56), 0));
    }

    pickInitialTarget(player);
    initBattleHUDStatic();
    showBanner(global.I18N.t('bannerReady'), 1.4);
    emitRadio('command', global.I18N.t('radioStart'));
    global.AudioSys.play('monoEye');
  }

  function spawnSurvivalWave(waveNum) {
    battle.wave = waveNum;
    const allUnits = global.UnitCatalog.UNITS;
    const count = Math.min(3, 1 + Math.floor(waveNum / 2));
    const startAlt = battle.stage.type === 'space' ? 16 : 0;
    for (let i = 0; i < count; i++) {
      const pool = allUnits.filter(u => u.cost <= 200 + waveNum * 50);
      const def = pool[Math.floor(Math.random() * pool.length)] || allUnits[0];
      const ang = (i / count) * Math.PI * 1.2 - 0.6;
      const sx = Math.sin(ang) * 58;
      const sz = -Math.cos(ang) * 58;
      const pos = new THREE.Vector3(sx, battle.getGroundHeight(sx, sz) + startAlt, sz);
      const enemy = createCombatUnit(def, 'enemy', false, pos, 0);
      battle.units.push(enemy);
    }
    showBanner(global.I18N.t('bannerWave', { w: waveNum }), 2.0);
    global.AudioSys.play('warning');
    if (waveNum > 1 && global.StorageManager) {
      notifyMedals(global.StorageManager.recordCombatEvent('wave', waveNum));
    }
  }

  function notifyMedals(medals) {
    if (!medals || !medals.length || !onMedalUnlocked) return;
    medals.forEach(m => onMedalUnlocked(m));
  }

  function pushKillFeed(attacker, victim, costLost) {
    const feed = HUD['kill-feed'];
    if (!feed) return;
    const row = document.createElement('div');
    row.className = 'kf-item ' + (victim.team === 'enemy' ? 'ally-kill' : 'enemy-kill');
    const atkCode = attacker ? attacker.def.code : 'SYS';
    const costTag = costLost > 0 ? ` <span class="kf-cost">-${costLost}</span>` : '';
    row.innerHTML = `<strong>${atkCode}</strong> ✕ <strong>${victim.def.code}</strong>${costTag}`;
    feed.appendChild(row);
    while (feed.children.length > 4) feed.removeChild(feed.firstChild);
    setTimeout(() => { if (row.parentNode) row.parentNode.removeChild(row); }, 4200);
  }

  function initBattleHUDStatic() {
    if (!battle) return;
    const modeKeys = { team2v2: 'hudMode2v2', duel1v1: 'hudMode1v1', survival: 'hudModeSurv', training: 'hudModeTrain' };
    if (HUD['hud-mode-badge']) HUD['hud-mode-badge'].textContent = global.I18N.t(modeKeys[battle.config.mode] || 'hudMode2v2');
    if (HUD['hud-wave']) HUD['hud-wave'].classList.toggle('hidden', battle.config.mode !== 'survival');
    if (HUD['training-bar']) HUD['training-bar'].classList.toggle('hidden', battle.config.mode !== 'training');
    if (HUD['hud-ally-wingman']) HUD['hud-ally-wingman'].classList.toggle('hidden', !battle.ally);
    if (HUD['hud-gravity-tag']) {
      const gKey = battle.stage.type === 'space' ? 'gravSpace' : (battle.stage.type === 'lowg' ? 'gravLowG' : 'gravGround');
      HUD['hud-gravity-tag'].textContent = global.I18N.t(gKey);
    }
    updateWeaponNamesHUD();
  }

  function updateWeaponNamesHUD() {
    if (!battle || !battle.player) return;
    const p = battle.player;
    const modeKeys = { team2v2: 'hudMode2v2', duel1v1: 'hudMode1v1', survival: 'hudModeSurv', training: 'hudModeTrain' };
    if (HUD['hud-mode-badge']) HUD['hud-mode-badge'].textContent = global.I18N.t(modeKeys[battle.config.mode] || 'hudMode2v2');
    if (HUD['hud-gravity-tag']) {
      const gKey = battle.stage.type === 'space' ? 'gravSpace' : (battle.stage.type === 'lowg' ? 'gravLowG' : 'gravGround');
      HUD['hud-gravity-tag'].textContent = global.I18N.t(gKey);
    }
    if (HUD['hud-player-unit']) HUD['hud-player-unit'].textContent = `${global.I18N.t('teamYou')} ${p.def.code} ${global.I18N.pick(p.def.name)}`;
    if (HUD['hud-w-main-name']) HUD['hud-w-main-name'].textContent = global.I18N.pick(p.def.weapons.main.name);
    if (HUD['hud-w-sub-name']) HUD['hud-w-sub-name'].textContent = global.I18N.pick(p.def.weapons.sub.name);
    if (HUD['hud-w-spec-name']) HUD['hud-w-spec-name'].textContent = global.I18N.pick(p.def.weapons.special.name);
  }

  function pickInitialTarget(u) {
    const enemies = battle.units.filter(o => o.team !== u.team && o.alive && !o.cloaked);
    u.target = enemies[0] || null;
  }

  function switchTarget(u) {
    const enemies = battle.units.filter(o => o.team !== u.team && o.alive && !o.cloaked);
    if (enemies.length === 0) { u.target = null; return; }
    const idx = enemies.indexOf(u.target);
    u.target = enemies[(idx + 1) % enemies.length];
    if (u.isPlayer) global.AudioSys.play('lockSwitch');
  }

  function showBanner(text, duration) {
    if (!HUD['center-banner']) return;
    HUD['center-banner'].textContent = text;
    HUD['center-banner'].classList.remove('hidden');
    clearTimeout(showBanner._t);
    showBanner._t = setTimeout(() => {
      if (HUD['center-banner']) HUD['center-banner'].classList.add('hidden');
    }, (duration || 1.6) * 1000);
  }

  function emitRadio(senderType, message) {
    if (onRadio) onRadio(senderType, message);
  }

  // =========================================================================
  // ENHANCED 3D VFX, PARTICLES, SLASH ARCS & FLOATING DAMAGE NUMBERS
  // =========================================================================
  function spawnParticles(pos, count, colorHex, speed, life, size) {
    if (!battle) return;
    const cap = quality === 'low' ? 40 : 120;
    const n = Math.min(count, Math.max(0, cap - battle.particles.length));
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(size || 0.42, size || 0.42, size || 0.42),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
      );
      m.position.copy(pos);
      scene.add(m);
      const vx = (Math.random() - 0.5) * 2;
      const vy = (Math.random() - 0.3) * 2;
      const vz = (Math.random() - 0.5) * 2;
      const v = new THREE.Vector3(vx, vy, vz).normalize().multiplyScalar((0.45 + Math.random() * 0.75) * (speed || 22));
      battle.particles.push({ mesh: m, vel: v, age: 0, life: (life || 0.45) * (0.7 + Math.random() * 0.5) });
    }
  }

  function spawnExplosion(pos, radius, colorHex) {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })
    );
    core.position.copy(pos);
    scene.add(core);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 10),
      new THREE.MeshBasicMaterial({ color: colorHex || 0xff6a1a, transparent: true, opacity: 0.88 })
    );
    sphere.position.copy(pos);
    scene.add(sphere);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.0, 22),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending })
    );
    ring.position.copy(pos);
    ring.lookAt(camera.position);
    scene.add(ring);

    let light = null;
    if (quality !== 'low') {
      light = new THREE.PointLight(colorHex || 0xff7b29, 3.2, (radius || 6) * 4.5);
      light.position.copy(pos);
      scene.add(light);
    }

    battle.effects.push({ mesh: sphere, core, ring, light, age: 0, life: 0.48, maxScale: radius || 6.0 });
    spawnParticles(pos, quality === 'low' ? 6 : 14, colorHex || 0xff7b29, 26, 0.55, 0.52);
    spawnParticles(pos, quality === 'low' ? 3 : 7, 0x334155, 16, 0.65, 0.7);

    // Ground blast scorch mark when explosion happens near terrain!
    if (battle.stage.type !== 'space') {
      const gy = battle.getGroundHeight(pos.x, pos.z);
      if (pos.y - gy < 5.0) {
        const scorch = new THREE.Mesh(
          new THREE.CircleGeometry(Math.min(7.5, (radius || 5) * 0.65), 14),
          new THREE.MeshBasicMaterial({ color: 0x0b0a09, transparent: true, opacity: 0.55, depthWrite: false })
        );
        scorch.rotation.x = -Math.PI / 2;
        scorch.position.set(pos.x, gy + 0.14, pos.z);
        scene.add(scorch);
        battle.effects.push({ mesh: scorch, age: 0, life: 5.5, maxScale: 1.0, fixedScale: true });
      }
    }
  }

  function spawnRainbowRing(pos) {
    [0xff2a6d, 0x38bdf8, 0xfacc15].forEach((col, i) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.6 + i * 0.45, 2.0 + i * 0.45, 20),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(pos.x, pos.y + 1.8 + i * 0.85, pos.z);
      scene.add(ring);
      battle.effects.push({ mesh: ring, age: 0, life: 0.30, maxScale: 2.8 });
    });
  }

  function spawnSpark(pos, colorHex) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshBasicMaterial({ color: colorHex || 0xfde047, transparent: true, opacity: 1 })
    );
    mesh.position.copy(pos);
    scene.add(mesh);
    battle.effects.push({ mesh, age: 0, life: 0.22, maxScale: 2.8 });
    spawnParticles(pos, 5, colorHex || 0xfef08a, 18, 0.28, 0.28);
  }

  function spawnSlashArc(unit, colorHex) {
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 5.2, 18, 1, -0.9, 1.8),
      new THREE.MeshBasicMaterial({
        color: colorHex || 0xff5e1a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      })
    );
    const fwd = new THREE.Vector3(Math.sin(unit.yaw), 0, Math.cos(unit.yaw));
    arc.position.copy(unit.pos).add(new THREE.Vector3(0, 4.0, 0)).addScaledVector(fwd, 2.2);
    arc.rotation.y = unit.yaw;
    arc.rotation.x = Math.PI * 0.48 + (unit.meleeCombo % 2 === 0 ? 0.35 : -0.35);
    scene.add(arc);
    battle.effects.push({ mesh: arc, age: 0, life: 0.22, maxScale: 1.55, spinZ: 5.5 });
  }

  function spawnDamagePopup(worldPos, dmg, guarded, isCrit, customLabel) {
    const container = HUD['damage-popups'];
    if (!container || !camera) return;
    const p = worldPos.clone().add(new THREE.Vector3(0, 6.2, 0)).project(camera);
    if (p.z >= 1) return;
    const sx = (p.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-p.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'dmg-float' + (customLabel ? ' just-guard' : (guarded ? ' guarded' : (isCrit ? ' crit' : '')));
    el.textContent = customLabel || `-${dmg}`;
    el.style.left = `${sx + (Math.random() - 0.5) * 26}px`;
    el.style.top = `${sy}px`;
    container.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 820);
  }

  // =========================================================================
  // COMBAT ACTIONS & PROJECTILES
  // =========================================================================
  function fireWeapon(unit, weapon, isSpecial) {
    const burst = weapon.burst || 1;
    const target = unit.target && unit.target.alive && !unit.target.cloaked ? unit.target : null;

    if (weapon.type === 'cloak') {
      unit.cloaked = true;
      unit.cloakTimer = weapon.duration || 5.0;
      global.UnitCatalog.setCloakVisual(unit.mesh, true);
      global.AudioSys.play(weapon.sfx || 'monoEye');
      spawnSpark(unit.pos.clone().add(new THREE.Vector3(0, 4, 0)), 0x4ade80);
      return;
    }

    if (weapon.type === 'rush') {
      unit.meleeTimer = 0.55;
      unit.meleeHitApplied = false;
      unit.meleeSpecialDmg = weapon.dmg;
      const dir = new THREE.Vector3(Math.sin(unit.yaw), 0, Math.cos(unit.yaw));
      if (target) {
        dir.subVectors(target.pos, unit.pos).normalize();
        unit.yaw = Math.atan2(dir.x, dir.z);
      }
      unit.meleeDashDir.copy(dir).multiplyScalar(weapon.speed || 62);
      global.AudioSys.play(weapon.sfx || 'meleeSwing');
      spawnSlashArc(unit, weapon.color);
      spawnParticles(unit.pos.clone().add(new THREE.Vector3(0, 4, 0)), 10, weapon.color, 26, 0.38, 0.36);
      return;
    }

    const originBase = unit.pos.clone().add(new THREE.Vector3(0, 4.2, 0));
    const fwd = new THREE.Vector3(Math.sin(unit.yaw), 0, Math.cos(unit.yaw));

    let aimDir = fwd.clone();
    let homingTarget = null;
    if (target) {
      const dist = unit.pos.distanceTo(target.pos);
      const inRedLock = dist <= unit.def.stats.lockRange;
      const tPos = target.pos.clone().add(new THREE.Vector3(0, 3.6, 0));
      if (inRedLock) {
        const travel = dist / Math.max(30, weapon.speed || 100);
        tPos.addScaledVector(target.vel, Math.min(0.45, travel * 0.65));
        if (['missile', 'wireBit', 'bazooka', 'beam'].includes(weapon.type)) {
          homingTarget = target;
        }
      }
      aimDir.subVectors(tPos, originBase).normalize();
      unit.yaw = Math.atan2(aimDir.x, aimDir.z);
    }

    if (unit.isPlayer || (battle.player && unit.pos.distanceTo(battle.player.pos) < 115)) {
      global.AudioSys.play(weapon.sfx || 'beam');
      if (unit.isPlayer && (weapon.type === 'bazooka' || weapon.type === 'megaBeam' || weapon.type === 'shotgun')) {
        global.InputManager.rumble(weapon.type === 'megaBeam' ? 0.65 : 0.35, 0.25, 110);
      }
    }

    const dmgMult = unit.awakened ? 1.25 : 1.0;

    for (let i = 0; i < burst; i++) {
      let spawnPos = originBase.clone().addScaledVector(aimDir, 2.5);
      let dir = aimDir.clone();

      if (weapon.type === 'wireBit' && target) {
        const side = i % 2 === 0 ? 1 : -1;
        const perp = new THREE.Vector3(-aimDir.z * side, 0.35, aimDir.x * side).normalize();
        spawnPos = target.pos.clone().add(new THREE.Vector3(0, 5, 0)).addScaledVector(perp, 24);
        dir.subVectors(target.pos.clone().add(new THREE.Vector3(0, 3.6, 0)), spawnPos).normalize();
        spawnSpark(spawnPos, 0xff2a6d);
      } else if (weapon.spread) {
        dir.x += (Math.random() - 0.5) * weapon.spread;
        dir.y += (Math.random() - 0.5) * weapon.spread * 0.6;
        dir.z += (Math.random() - 0.5) * weapon.spread;
        dir.normalize();
      }

      // Luminous Multi-Layer Projectile Meshes
      const holder = new THREE.Group();
      const col = weapon.color || 0xfde047;
      if (weapon.type === 'megaBeam') {
        const outer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.95, 16, 10),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
        );
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        outer.rotation.x = Math.PI / 2;
        core.rotation.x = Math.PI / 2;
        holder.add(outer, core);
      } else if (weapon.type === 'beam' || weapon.type === 'heatRod' || weapon.type === 'flash') {
        const outer = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 7.2, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
        );
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 7.0, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        outer.rotation.x = Math.PI / 2;
        core.rotation.x = Math.PI / 2;
        holder.add(outer, core);
      } else if (weapon.type === 'bazooka' || weapon.type === 'missile') {
        const warhead = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.8, 8), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
        warhead.rotation.x = Math.PI / 2;
        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
        glow.position.z = -0.8;
        holder.add(warhead, glow);
      } else if (weapon.type === 'mine') {
        const mine = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), new THREE.MeshBasicMaterial({ color: col }));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 6, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        holder.add(mine, ring);
      } else {
        const tracer = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 2.8), new THREE.MeshBasicMaterial({ color: col }));
        holder.add(tracer);
      }

      holder.position.copy(spawnPos);
      holder.lookAt(spawnPos.clone().add(dir));
      scene.add(holder);

      battle.projectiles.push({
        owner: unit,
        team: unit.team,
        type: weapon.type,
        mesh: holder,
        pos: spawnPos,
        vel: dir.multiplyScalar(weapon.speed || 100),
        speed: weapon.speed || 100,
        dmg: Math.round(weapon.dmg * dmgMult),
        splash: weapon.splash || 0,
        stun: weapon.stun || 0,
        knockback: !!(weapon.knockback || weapon.type === 'megaBeam' || isSpecial),
        homing: weapon.type === 'missile' ? 3.8 : (weapon.type === 'bazooka' ? 1.0 : (weapon.type === 'beam' ? 0.65 : 0)),
        target: homingTarget,
        life: weapon.type === 'mine' ? 6.5 : 2.3,
        color: col,
        trailTick: 0
      });
    }
    unit.shootAnimTimer = 0.26;
    spawnSpark(originBase.clone().addScaledVector(aimDir, 2.2), weapon.color);
  }

  function startMelee(unit) {
    const m = unit.def.weapons.melee;
    if (unit.meleeTimer > 0.14) return;
    if (unit.meleeWindow > 0 && unit.meleeCombo < m.hits) {
      unit.meleeCombo += 1;
    } else {
      unit.meleeCombo = 1;
    }
    unit.meleeTimer = 0.34;
    unit.meleeWindow = 0.65;
    unit.meleeHitApplied = false;
    unit.meleeSpecialDmg = 0;

    const dir = new THREE.Vector3(Math.sin(unit.yaw), 0, Math.cos(unit.yaw));
    if (unit.target && unit.target.alive && !unit.target.cloaked) {
      const dist = unit.pos.distanceTo(unit.target.pos);
      if (dist < m.range * 1.9) {
        dir.subVectors(unit.target.pos, unit.pos).normalize();
        unit.yaw = Math.atan2(dir.x, dir.z);
      }
    }
    const mult = unit.awakened ? 1.25 : 1.0;
    unit.meleeDashDir.copy(dir).multiplyScalar(m.lunge * mult);
    unit.boost = Math.max(0, unit.boost - 8);
    spawnSlashArc(unit, m.color);
    if (unit.isPlayer || (battle.player && unit.pos.distanceTo(battle.player.pos) < 85)) {
      global.AudioSys.play('meleeSwing');
    }
  }

  function applyDamage(victim, attacker, amount, opts) {
    if (!victim.alive || victim.invulnTimer > 0) return;
    opts = opts || {};

    let finalDmg = amount;
    let guarded = false;
    let justGuarded = false;
    if (victim.guarding && attacker) {
      const toAtk = new THREE.Vector3().subVectors(attacker.pos, victim.pos);
      if (toAtk.lengthSq() > 0.01) {
        toAtk.normalize();
        const facing = new THREE.Vector3(Math.sin(victim.yaw), 0, Math.cos(victim.yaw));
        if (toAtk.dot(facing) > 0.25) {
          guarded = true;
          if (victim.guardAge <= 0.30) {
            // PERFECT JUST GUARD! 0 Damage + Boost & Spirit Counter Refill!
            justGuarded = true;
            finalDmg = 0;
            victim.boost = Math.min(victim.maxBoost, victim.boost + 22);
            victim.overheated = false;
            victim.awakenGauge = Math.min(100, victim.awakenGauge + 14);
            global.AudioSys.play('justGuard');
            spawnExplosion(victim.pos.clone().add(new THREE.Vector3(0, 4, 0)), 6.5, 0x38bdf8);
            if (victim.isPlayer) {
              global.InputManager.rumble(0.45, 0.65, 120);
              spawnDamagePopup(victim.pos, 0, true, false, global.I18N.t('justGuardPop'));
              if (global.StorageManager) notifyMedals(global.StorageManager.recordCombatEvent('justGuard', 1));
            }
          } else {
            finalDmg = Math.round(amount * 0.25);
            global.AudioSys.play('guard');
            spawnSpark(victim.pos.clone().add(new THREE.Vector3(0, 4, 0)), 0x38bdf8);
          }
        }
      }
    }

    if (justGuarded) return;

    victim.hp = Math.max(0, victim.hp - finalDmg);
    victim.awakenGauge = Math.min(100, victim.awakenGauge + finalDmg * 0.14);
    global.UnitCatalog.triggerHitFlash(victim.mesh);

    if (attacker) {
      attacker.awakenGauge = Math.min(100, attacker.awakenGauge + finalDmg * 0.09);
      if (attacker.isPlayer) {
        battle.stats.damage += finalDmg;
        spawnDamagePopup(victim.pos, finalDmg, guarded, finalDmg >= 90 || opts.knockdown);
      }
    }

    if (victim.isPlayer && !guarded) {
      battle.hitFlashDomTimer = 0.22;
      global.InputManager.rumble(opts.knockdown ? 0.8 : 0.4, 0.35, opts.knockdown ? 220 : 100);
    }

    if (!guarded) {
      if (opts.stun) victim.stunTimer = Math.max(victim.stunTimer, opts.stun);
      if (opts.knockdown) {
        victim.downTimer = 1.15;
        victim.invulnTimer = 1.9;
        const push = new THREE.Vector3();
        if (attacker) {
          push.subVectors(victim.pos, attacker.pos).setY(0);
          if (push.lengthSq() < 0.05) {
            push.set(Math.sin(attacker.yaw), 0, Math.cos(attacker.yaw));
          } else {
            push.normalize();
          }
        } else {
          push.set(-Math.sin(victim.yaw), 0, -Math.cos(victim.yaw));
        }
        victim.vel.x = push.x * 26;
        victim.vel.z = push.z * 26;
        victim.vel.y = 12;
      }
      if (victim.isPlayer || (attacker && attacker.isPlayer)) {
        battle.camShake = Math.max(battle.camShake, opts.knockdown ? 0.55 : 0.22);
      }
    }

    if (victim.hp <= 0) {
      handleUnitDestroyed(victim, attacker);
    }
  }

  function handleUnitDestroyed(victim, attacker) {
    victim.alive = false;
    victim.mesh.visible = false;
    victim.respawnTimer = 3.0;
    victim.awakened = false;
    if (victim.cloaked) {
      victim.cloaked = false;
      global.UnitCatalog.setCloakVisual(victim.mesh, false);
    }

    spawnExplosion(victim.pos.clone().add(new THREE.Vector3(0, 4, 0)), 15, 0xff4500);
    global.AudioSys.play('explosion');
    battle.camShake = Math.max(battle.camShake, 0.9);
    global.InputManager.rumble(0.85, 0.6, 260);
    const costLost = battle.config.mode === 'training' || (battle.config.mode === 'survival' && victim.team === 'enemy') ? 0 : victim.def.cost;
    pushKillFeed(attacker, victim, costLost);

    if (attacker && attacker.isPlayer) {
      battle.stats.kills += 1;
      emitRadio('command', global.I18N.t('radioKill'));
    }
    if (victim.isPlayer) {
      battle.stats.deaths += 1;
    } else if (victim.team === 'ally') {
      emitRadio('wingman', global.I18N.t('radioAllyDown'));
    }

    if (battle.config.mode === 'training') return;

    if (battle.config.mode === 'survival') {
      if (victim.team === 'ally') {
        battle.allyCost = Math.max(0, battle.allyCost - victim.def.cost);
        if (battle.allyCost <= 0) endBattle(false, 'resSubSurvival');
      } else {
        disposeObject(victim.mesh);
        scene.remove(victim.mesh);
        battle.units = battle.units.filter(u => u !== victim);
        const remaining = battle.units.filter(u => u.team === 'enemy' && u.alive);
        if (remaining.length === 0) {
          if (battle.player && battle.player.alive) {
            battle.player.hp = Math.min(battle.player.maxHp, battle.player.hp + Math.round(battle.player.maxHp * 0.35));
          }
          scheduleBattleTimeout(() => {
            if (battle && battle.phase === 'active') spawnSurvivalWave(battle.wave + 1);
          }, 1600);
        }
      }
      return;
    }

    if (victim.team === 'ally') {
      battle.allyCost = Math.max(0, battle.allyCost - victim.def.cost);
      if (battle.allyCost > 0 && battle.allyCost <= 300 && !battle.lowCostWarned) {
        battle.lowCostWarned = true;
        emitRadio('command', global.I18N.t('radioLowCost'));
      }
      if (battle.allyCost <= 0) {
        battle.koFocusPos = victim.pos.clone();
        endBattle(false, 'resSubAllyCost');
      }
    } else {
      battle.enemyCost = Math.max(0, battle.enemyCost - victim.def.cost);
      if (battle.enemyCost <= 0) {
        battle.koFocusPos = victim.pos.clone();
        endBattle(true, 'resSubEnemyCost');
      }
    }
  }

  function respawnUnit(u) {
    const teamCost = u.team === 'ally' ? battle.allyCost : battle.enemyCost;
    if (battle.config.mode !== 'training' && teamCost <= 0) return;

    let hpRatio = 1.0;
    if (battle.config.mode !== 'training' && teamCost < u.def.cost) {
      hpRatio = Math.max(0.3, teamCost / u.def.cost);
    }

    u.alive = true;
    u.mesh.visible = true;
    u.hp = Math.round(u.maxHp * hpRatio);
    u.boost = u.maxBoost;
    u.overheated = false;
    u.invulnTimer = 2.6;
    u.downTimer = 0;
    u.stunTimer = 0;
    u.mainAmmo = u.def.weapons.main.ammo;
    u.subAmmo = u.def.weapons.sub.ammo;

    const ang = Math.random() * Math.PI * 2;
    const dist = 52;
    const rx = Math.cos(ang) * dist;
    const rz = Math.sin(ang) * dist;
    const spawnY = battle.getGroundHeight(rx, rz) + (battle.stage.type === 'space' ? 18 : 6);
    u.pos.set(rx, spawnY, rz);
    u.vel.set(0, 0, 0);
    u.mesh.position.copy(u.pos);
    spawnSpark(u.pos.clone().add(new THREE.Vector3(0, 4, 0)), 0x4ade80);
  }

  function endBattle(victory, reasonKey) {
    if (!battle || battle.phase === 'ended') return;
    battle.phase = 'ended';
    battle.timeScale = 0.24; // Dramatic Arcade Slow-Motion KO Finale!

    const score =
      battle.stats.kills * 500 +
      Math.round(battle.stats.damage * 0.4) +
      (victory ? 1200 + Math.round(battle.allyCost * 0.8) : 200) +
      (battle.config.mode === 'survival' ? battle.wave * 400 : 0);

    global.AudioSys.stopBGM();
    global.AudioSys.play('koFinish');
    global.InputManager.rumble(1.0, 0.8, 420);
    showBanner(global.I18N.t(victory ? 'bannerKoWin' : 'bannerKoLose'), 1.8);

    // Chained dramatic secondary explosions around final defeated unit
    if (battle.koFocusPos) {
      [280, 620, 960].forEach(delay => {
        scheduleBattleTimeout(() => {
          const jitter = new THREE.Vector3((Math.random() - 0.5) * 8, 2 + Math.random() * 5, (Math.random() - 0.5) * 8);
          spawnExplosion(battle.koFocusPos.clone().add(jitter), 11, 0xff6a1a);
        }, delay);
      });
    }

    scheduleBattleTimeout(() => {
      global.AudioSys.play(victory ? 'victory' : 'defeat');
      if (onBattleEnd && battle) {
        onBattleEnd({
          victory,
          reasonKey,
          mode: battle.config.mode,
          unitId: battle.config.playerUnit,
          stageId: battle.config.stageId,
          wave: battle.wave,
          kills: battle.stats.kills,
          deaths: battle.stats.deaths,
          damage: battle.stats.damage,
          score
        });
      }
    }, 1750);
  }

  // =========================================================================
  // PHYSICS, COLLISION & UPDATE LOOP
  // =========================================================================
  function resolveObstacles(unit, prevY) {
    const r = 2.0;
    const h = 6.2;
    let landedOnBox = false;

    for (let i = 0; i < battle.obstacles.length; i++) {
      const b = battle.obstacles[i];
      const dx = unit.pos.x - b.x;
      const dz = unit.pos.z - b.z;
      const ox = (b.hx + r) - Math.abs(dx);
      const oz = (b.hz + r) - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        const boxTop = b.y + b.hy;
        const boxBot = b.y - b.hy;
        if (prevY >= boxTop - 0.8 && unit.pos.y <= boxTop + 0.25 && unit.vel.y <= 0) {
          unit.pos.y = boxTop;
          unit.vel.y = 0;
          unit.onGround = true;
          landedOnBox = true;
        } else if (unit.pos.y < boxTop - 0.4 && unit.pos.y + h > boxBot) {
          if (ox < oz) {
            unit.pos.x += dx >= 0 ? ox : -ox;
            unit.vel.x = 0;
          } else {
            unit.pos.z += dz >= 0 ? oz : -oz;
            unit.vel.z = 0;
          }
        }
      }
    }

    if (!landedOnBox) {
      const groundY = battle.getGroundHeight(unit.pos.x, unit.pos.z);
      if (unit.pos.y <= groundY) {
        unit.pos.y = groundY;
        if (unit.vel.y < 0) unit.vel.y = 0;
        unit.onGround = true;
      } else {
        unit.onGround = false;
      }
    }

    if (unit.pos.y > battle.stage.maxHeight) {
      unit.pos.y = battle.stage.maxHeight;
      if (unit.vel.y > 0) unit.vel.y = 0;
    }
    const maxR = battle.stage.arenaRadius - 2.5;
    const rad = Math.hypot(unit.pos.x, unit.pos.z);
    if (rad > maxR) {
      unit.pos.x = (unit.pos.x / rad) * maxR;
      unit.pos.z = (unit.pos.z / rad) * maxR;
    }
  }

  function updateCombatUnit(u, input, dt) {
    if (!u.alive) {
      u.respawnTimer -= dt;
      if (u.isPlayer && u.respawnTimer > 0 && battle.phase === 'active') {
        showBanner(global.I18N.t('bannerRespawn', { s: Math.ceil(u.respawnTimer) }), 0.3);
      }
      if (u.respawnTimer <= 0 && battle.phase === 'active') {
        respawnUnit(u);
      }
      return;
    }

    if (u.invulnTimer > 0) u.invulnTimer = Math.max(0, u.invulnTimer - dt);
    if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
    if (u.downTimer > 0) u.downTimer = Math.max(0, u.downTimer - dt);
    if (u.mainCd > 0) u.mainCd -= dt;
    if (u.subCd > 0) u.subCd -= dt;
    if (u.specialCd > 0) u.specialCd = Math.max(0, u.specialCd - dt);
    if (u.meleeWindow > 0) u.meleeWindow -= dt;
    if (u.shootAnimTimer > 0) u.shootAnimTimer -= dt;

    // Cloak expiry
    if (u.cloaked) {
      u.cloakTimer -= dt;
      if (u.cloakTimer <= 0) {
        u.cloaked = false;
        global.UnitCatalog.setCloakVisual(u.mesh, false);
      }
    }

    // Awakening timer
    if (u.awakened) {
      u.awakenTimer -= dt;
      u.awakenGauge = Math.max(0, (u.awakenTimer / 9.5) * 100);
      if (u.awakenTimer <= 0) {
        u.awakened = false;
        u.awakenGauge = 0;
        if (u.mesh.userData.auraRing) u.mesh.userData.auraRing.scale.set(1, 1, 1);
      } else if (u.mesh.userData.auraRing) {
        const s = 1.35 + Math.sin(battle.elapsed * 14) * 0.15;
        u.mesh.userData.auraRing.scale.set(s, s, 1);
      }
    }

    // Weapon auto-reload & passive partial recharge (authentic Gundam VS feel)
    const wMain = u.def.weapons.main;
    const wSub = u.def.weapons.sub;
    const reloadMult = u.awakened ? 1.65 : 1.0;

    if (u.mainAmmo <= 0) {
      u.mainReloadTimer += dt * reloadMult;
      if (u.mainReloadTimer >= wMain.reload) {
        u.mainAmmo = wMain.ammo;
        u.mainReloadTimer = 0;
      }
    } else if (u.mainAmmo < wMain.ammo) {
      u.mainIdleTimer += dt;
      if (u.mainIdleTimer > 2.6) {
        u.mainReloadTimer += dt * reloadMult;
        const stepSec = Math.max(0.25, wMain.reload / Math.max(1, Math.min(8, wMain.ammo)));
        if (u.mainReloadTimer >= stepSec) {
          u.mainAmmo = Math.min(wMain.ammo, u.mainAmmo + 1);
          u.mainReloadTimer = 0;
        }
      }
    }

    if (u.subAmmo < wSub.ammo) {
      u.subReloadTimer += dt * reloadMult;
      if (u.subReloadTimer >= wSub.reload) {
        u.subAmmo = Math.min(wSub.ammo, u.subAmmo + 1);
        u.subReloadTimer = 0;
      }
    }

    if (!u.target || !u.target.alive || u.target.cloaked) {
      pickInitialTarget(u);
    }

    if (u.isPlayer) {
      if (input.lockPressed) switchTarget(u);
      if (input.allyCmdPressed || input.allyDirectCmd >= 0) {
        const cmds = ['focus', 'split', 'evade'];
        if (input.allyDirectCmd >= 0) {
          battle.allyCommand = cmds[input.allyDirectCmd];
        } else {
          battle.allyCommand = cmds[(cmds.indexOf(battle.allyCommand) + 1) % cmds.length];
        }
        const msgKey = battle.allyCommand === 'focus' ? 'radioCmdFocus' : (battle.allyCommand === 'split' ? 'radioCmdSplit' : 'radioCmdEvade');
        emitRadio('wingman', global.I18N.t(msgKey));
        global.AudioSys.play('click');
      }
    }

    if (input.awakenPressed && !u.awakened && u.awakenGauge >= 50 && u.downTimer <= 0) {
      u.awakened = true;
      u.awakenTimer = 6.0 + (u.awakenGauge / 100) * 4.5;
      u.boost = u.maxBoost;
      u.overheated = false;
      u.mainAmmo = wMain.ammo;
      u.subAmmo = wSub.ammo;
      u.specialCd = 0;
      global.AudioSys.play('awaken');
      spawnExplosion(u.pos.clone().add(new THREE.Vector3(0, 4, 0)), 10, 0xff2a6d);
      if (u.isPlayer) {
        emitRadio('command', global.I18N.t('radioAwaken'));
        battle.camShake = 0.5;
        global.InputManager.rumble(0.7, 0.7, 240);
        if (global.StorageManager) notifyMedals(global.StorageManager.recordCombatEvent('awaken', 1));
      }
    }

    // Training Infinite Boost & Spirit assist
    if (battle.config.mode === 'training' && u.isPlayer && battle.trainingInfBoost) {
      u.boost = u.maxBoost;
      u.overheated = false;
      if (!u.awakened) u.awakenGauge = 100;
    }

    let refYaw = u.yaw;
    if (u.isPlayer) {
      if (u.target && u.target.alive) {
        refYaw = Math.atan2(u.target.pos.x - u.pos.x, u.target.pos.z - u.pos.z) + battle.camManualYaw;
      } else {
        refYaw = u.yaw + battle.camManualYaw;
      }
    } else if (u.target && u.target.alive) {
      refYaw = Math.atan2(u.target.pos.x - u.pos.x, u.target.pos.z - u.pos.z);
    }

    const fwd = new THREE.Vector3(Math.sin(refYaw), 0, Math.cos(refYaw));
    const right = new THREE.Vector3(-Math.cos(refYaw), 0, Math.sin(refYaw));

    const incapacitated = u.downTimer > 0 || u.stunTimer > 0 || battle.phase !== 'active';
    const nextGuard = !incapacitated && input.guard && u.meleeTimer <= 0;
    u.guardAge = nextGuard ? (u.guarding ? u.guardAge + dt : 0) : 0;
    u.guarding = nextGuard;

    // Step Evade & Authentic Gundam VS Rainbow Step Cancel (虹ステ)!
    if (!incapacitated && input.stepPressed && u.boost >= 16 && !u.overheated && u.stepTimer <= 0) {
      const isCancel = u.meleeTimer > 0 || u.shootAnimTimer > 0;
      u.meleeTimer = 0;
      u.shootAnimTimer = 0;
      u.stepTimer = 0.24;
      u.boost = Math.max(0, u.boost - 18);
      const sx = input.stepDir.x || 0;
      const sz = input.stepDir.z || 0;
      u.stepVec.set(0, 0, 0).addScaledVector(right, sx).addScaledVector(fwd, sz);
      if (u.stepVec.lengthSq() < 0.01) u.stepVec.copy(right);
      u.stepVec.normalize().multiplyScalar(u.def.stats.boostSpeed * 1.48);
      battle.projectiles.forEach(p => { if (p.target === u) p.target = null; });
      if (isCancel) {
        if (u.isPlayer) global.AudioSys.play('rainbowStep');
        spawnRainbowRing(u.pos);
      } else {
        if (u.isPlayer) global.AudioSys.play('step');
        spawnParticles(u.pos.clone().add(new THREE.Vector3(0, 3, 0)), 8, 0x38bdf8, 18, 0.3, 0.35);
      }
    }

    // Authentic Boost Dash Cancel (BDキャンセル) out of shooting recovery!
    if (!incapacitated && input.boostDash && u.shootAnimTimer > 0 && u.boost > 14 && !u.overheated) {
      u.shootAnimTimer = 0;
      u.boostDashing = true;
      if (u.isPlayer) global.AudioSys.play('boost');
    }

    if (!incapacitated && !u.guarding) {
      if (input.meleePressed) {
        startMelee(u);
      } else if (input.specialPressed && u.specialCd <= 0 && u.meleeTimer <= 0) {
        u.specialCd = u.def.weapons.special.cooldown * (u.awakened ? 0.65 : 1.0);
        fireWeapon(u, u.def.weapons.special, true);
      } else if (input.subPressed && u.subAmmo > 0 && u.subCd <= 0 && u.meleeTimer <= 0) {
        u.subAmmo -= 1;
        u.subCd = wSub.cooldown;
        fireWeapon(u, wSub, false);
      } else if (input.shoot && u.mainAmmo > 0 && u.mainCd <= 0 && u.meleeTimer <= 0) {
        u.mainAmmo -= 1;
        u.mainCd = wMain.cooldown;
        u.mainIdleTimer = 0;
        u.mainReloadTimer = 0;
        fireWeapon(u, wMain, false);
      }
    }

    const prevY = u.pos.y;
    const speedMult = u.awakened ? 1.28 : 1.0;

    if (u.meleeTimer > 0) {
      u.meleeTimer -= dt;
      u.vel.x = u.meleeDashDir.x;
      u.vel.z = u.meleeDashDir.z;
      u.vel.y = u.meleeDashDir.y * 0.6;
      u.boosting = true;

      if (!u.meleeHitApplied) {
        const opponents = battle.units.filter(o => o.team !== u.team && o.alive && o.invulnTimer <= 0);
        for (let i = 0; i < opponents.length; i++) {
          const opp = opponents[i];
          if (u.pos.distanceTo(opp.pos) < 8.6) {
            u.meleeHitApplied = true;
            const mDef = u.def.weapons.melee;
            const isFinisher = u.meleeSpecialDmg > 0 || u.meleeCombo >= mDef.hits;
            const dmg = Math.round((u.meleeSpecialDmg || mDef.dmg) * (u.awakened ? 1.25 : 1.0));
            applyDamage(opp, u, dmg, { stun: isFinisher ? 0 : 0.45, knockdown: isFinisher });
            global.AudioSys.play('meleeHit');
            spawnSpark(opp.pos.clone().add(new THREE.Vector3(0, 4, 0)), mDef.color);
            if (u.isPlayer) {
              battle.hitStopTimer = isFinisher ? 0.065 : 0.04;
              global.InputManager.rumble(isFinisher ? 0.8 : 0.45, 0.5, isFinisher ? 160 : 90);
              battle.comboDisplay = u.meleeSpecialDmg ? 1 : u.meleeCombo;
              battle.comboDisplayTimer = 1.4;
              if (global.StorageManager) notifyMedals(global.StorageManager.recordCombatEvent('combo', battle.comboDisplay));
            }
            break;
          }
        }
      }
    } else if (u.stepTimer > 0) {
      u.stepTimer -= dt;
      u.vel.x = u.stepVec.x;
      u.vel.z = u.stepVec.z;
      u.boosting = true;
    } else if (!incapacitated) {
      const moveVec = new THREE.Vector3().addScaledVector(right, input.moveX).addScaledVector(fwd, input.moveZ);
      const hasMove = moveVec.lengthSq() > 0.02;
      if (hasMove) moveVec.normalize();

      if (input.boostDash && !u.overheated && u.boost > 12) {
        u.boostDashing = true;
        if (u.isPlayer) global.AudioSys.play('boost');
      }
      if (!input.boost) u.boostDashing = false;

      const usingBoost = input.boost && !u.overheated && u.boost > 0 && !u.guarding;
      u.boosting = usingBoost;

      if (usingBoost) {
        const drain = u.boostDashing ? 34 : 26;
        u.boost = Math.max(0, u.boost - drain * dt);
        if (u.boost <= 0) {
          u.overheated = true;
          u.boostDashing = false;
          if (u.isPlayer) global.AudioSys.play('overheat');
        }
        if (u.boostDashing && hasMove) {
          u.vel.x = moveVec.x * u.def.stats.boostSpeed * speedMult;
          u.vel.z = moveVec.z * u.def.stats.boostSpeed * speedMult;
          u.vel.y = Math.max(u.vel.y, battle.stage.type === 'space' ? 2 : -1.5);
        } else {
          const lift = battle.stage.type === 'space' ? 24 : 26;
          u.vel.y = Math.min(lift, u.vel.y + 68 * dt);
          if (hasMove) {
            const spd = u.def.stats.boostSpeed * 0.86 * speedMult;
            u.vel.x += (moveVec.x * spd - u.vel.x) * Math.min(1, dt * 8);
            u.vel.z += (moveVec.z * spd - u.vel.z) * Math.min(1, dt * 8);
          }
        }
      } else {
        const spd = (u.guarding ? u.def.stats.moveSpeed * 0.25 : u.def.stats.moveSpeed) * speedMult;
        const accel = u.def.stats.hover ? 5.2 : (u.onGround ? 12 : 4.5);
        u.vel.x += ((hasMove ? moveVec.x * spd : 0) - u.vel.x) * Math.min(1, dt * accel);
        u.vel.z += ((hasMove ? moveVec.z * spd : 0) - u.vel.z) * Math.min(1, dt * accel);

        u.vel.y -= battle.stage.gravity * dt;
        if (battle.stage.type === 'space' && u.vel.y < -9) u.vel.y = -9;

        if (u.onGround || battle.stage.type === 'space') {
          const regen = u.onGround ? u.def.stats.boostRegen * 2.1 : u.def.stats.boostRegen * 0.9;
          u.boost = Math.min(u.maxBoost, u.boost + regen * dt);
          if (u.overheated && (u.boost >= u.maxBoost * 0.95 || (u.onGround && u.boost >= u.maxBoost * 0.55))) {
            u.overheated = false;
          }
        }
      }

      if (u.shootAnimTimer > 0 || u.guarding) {
        if (u.target && u.target.alive) {
          const aimYaw = Math.atan2(u.target.pos.x - u.pos.x, u.target.pos.z - u.pos.z);
          u.yaw = lerpAngle(u.yaw, aimYaw, dt * 14);
        }
      } else if (hasMove) {
        const moveYaw = Math.atan2(moveVec.x, moveVec.z);
        u.yaw = lerpAngle(u.yaw, moveYaw, dt * 10);
      } else if (u.target && u.target.alive) {
        const lookYaw = Math.atan2(u.target.pos.x - u.pos.x, u.target.pos.z - u.pos.z);
        u.yaw = lerpAngle(u.yaw, lookYaw, dt * 6);
      }
    } else {
      u.vel.x *= Math.pow(0.15, dt);
      u.vel.z *= Math.pow(0.15, dt);
      u.vel.y -= battle.stage.gravity * dt;
      u.boosting = false;
    }

    // Vernier Boost Plasma Trail & Low-Altitude Terrain Dust / Snow / Water Spray!
    if (u.boosting && quality !== 'low') {
      u.trailTimer -= dt;
      if (u.trailTimer <= 0) {
        u.trailTimer = 0.055;
        spawnParticles(u.pos.clone().add(new THREE.Vector3(0, 3.2, 0)), 1, u.awakened ? 0xff2a6d : 0x38bdf8, 5, 0.24, 0.34);
        if (battle.stage.type !== 'space') {
          const gy = battle.getGroundHeight(u.pos.x, u.pos.z);
          if (u.pos.y - gy < 4.8) {
            spawnParticles(new THREE.Vector3(u.pos.x, gy + 0.5, u.pos.z), 1, battle.stage.particleColor || 0xd6c4a0, 9, 0.35, 0.55);
          }
        }
      }
    }

    u.pos.addScaledVector(u.vel, dt);
    resolveObstacles(u, prevY);

    u.mesh.position.copy(u.pos);
    u.mesh.rotation.y = u.yaw;
    u.mesh.rotation.z = u.downTimer > 0 ? 1.15 : 0;

    if (u.invulnTimer > 0) {
      u.mesh.visible = Math.floor(battle.elapsed * 16) % 2 === 0;
    } else {
      u.mesh.visible = true;
    }

    global.UnitCatalog.animateUnitMesh(u.mesh, {
      time: battle.elapsed,
      horizSpeed: Math.hypot(u.vel.x, u.vel.z),
      isAir: !u.onGround,
      hover: u.def.stats.hover,
      boosting: u.boosting,
      awakened: u.awakened,
      meleeTimer: u.meleeTimer,
      shootTimer: u.shootAnimTimer,
      guarding: u.guarding,
      keepBladeVisible: ['gouf', 'gyan', 'gelgoog'].includes(u.def.chassis)
    }, dt);
  }

  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * Math.min(1, t);
  }

  function updateProjectiles(dt) {
    let playerThreat = false;

    for (let i = battle.projectiles.length - 1; i >= 0; i--) {
      const p = battle.projectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        disposeObject(p.mesh);
        scene.remove(p.mesh);
        battle.projectiles.splice(i, 1);
        continue;
      }

      if (p.homing > 0 && p.target && p.target.alive && !p.target.cloaked) {
        const desired = p.target.pos.clone().add(new THREE.Vector3(0, 3.6, 0)).sub(p.pos).normalize();
        const currDir = p.vel.clone().normalize();
        currDir.lerp(desired, Math.min(1, p.homing * dt)).normalize();
        p.vel.copy(currDir).multiplyScalar(p.speed);
      }

      if (p.type === 'mine') {
        p.vel.multiplyScalar(Math.pow(0.25, dt));
        p.mesh.rotation.y += dt * 3;
      }

      // Smoke & plasma trails for missiles & bazookas
      if ((p.type === 'bazooka' || p.type === 'missile') && quality !== 'low') {
        p.trailTick -= dt;
        if (p.trailTick <= 0) {
          p.trailTick = 0.04;
          spawnParticles(p.pos, 1, 0xcbd5e1, 3, 0.25, 0.36);
        }
      }

      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      if (p.vel.lengthSq() > 1 && p.type !== 'mine') {
        p.mesh.lookAt(p.pos.clone().add(p.vel));
      }

      if (battle.player && battle.player.alive && p.team !== battle.player.team) {
        if (p.pos.distanceTo(battle.player.pos) < 26) playerThreat = true;
      }

      let hit = p.pos.y <= battle.getGroundHeight(p.pos.x, p.pos.z) + 0.25;
      if (!hit) {
        for (let k = 0; k < battle.obstacles.length; k++) {
          const b = battle.obstacles[k];
          if (Math.abs(p.pos.x - b.x) < b.hx && Math.abs(p.pos.y - b.y) < b.hy && Math.abs(p.pos.z - b.z) < b.hz) {
            hit = true;
            break;
          }
        }
      }

      let hitUnit = null;
      if (!hit) {
        const hitRadius = p.type === 'mine' ? 5.2 : (p.type === 'megaBeam' ? 4.4 : 3.2);
        for (let j = 0; j < battle.units.length; j++) {
          const u = battle.units[j];
          if (u.team === p.team || !u.alive) continue;
          const center = u.pos.clone().add(new THREE.Vector3(0, 3.6, 0));
          if (p.pos.distanceTo(center) < hitRadius) {
            hit = true;
            hitUnit = u;
            break;
          }
        }
      }

      if (hit) {
        if (p.splash > 0) {
          spawnExplosion(p.pos, p.splash, p.color);
          global.AudioSys.play('hit');
          battle.units.forEach(u => {
            if (u.team !== p.team && u.alive && u.pos.distanceTo(p.pos) < p.splash + 3.0) {
              applyDamage(u, p.owner, p.dmg, { stun: p.stun, knockdown: p.knockback });
            }
          });
        } else if (hitUnit) {
          spawnSpark(p.pos, p.color);
          global.AudioSys.play('hit');
          applyDamage(hitUnit, p.owner, p.dmg, { stun: p.stun, knockdown: p.knockback });
        } else {
          spawnSpark(p.pos, p.color);
        }
        disposeObject(p.mesh);
        scene.remove(p.mesh);
        battle.projectiles.splice(i, 1);
      }
    }

    if (HUD['warning-banner']) {
      HUD['warning-banner'].classList.toggle('hidden', !playerThreat);
    }
  }

  function updateEffects(dt) {
    for (let i = battle.effects.length - 1; i >= 0; i--) {
      const fx = battle.effects[i];
      fx.age += dt;
      const t = fx.age / fx.life;
      if (t >= 1) {
        disposeObject(fx.mesh); scene.remove(fx.mesh);
        if (fx.core) { disposeObject(fx.core); scene.remove(fx.core); }
        if (fx.ring) { disposeObject(fx.ring); scene.remove(fx.ring); }
        if (fx.light) scene.remove(fx.light);
        battle.effects.splice(i, 1);
        continue;
      }
      const sc = fx.fixedScale ? 1.0 : (0.5 + t * fx.maxScale);
      if (!fx.fixedScale) fx.mesh.scale.setScalar(sc);
      if (fx.mesh.material) fx.mesh.material.opacity = Math.max(0, (fx.fixedScale ? 0.55 : 1) * (1 - t));
      if (fx.spinZ) fx.mesh.rotation.z += fx.spinZ * dt;
      if (fx.core) {
        fx.core.scale.setScalar(sc * 0.65);
        fx.core.material.opacity = Math.max(0, 1 - t * 1.4);
      }
      if (fx.ring) {
        fx.ring.scale.setScalar(sc * 1.5);
        fx.ring.material.opacity = Math.max(0, 1 - t);
        fx.ring.lookAt(camera.position);
      }
      if (fx.light) {
        fx.light.intensity = Math.max(0, 3.2 * (1 - t));
      }
    }

    for (let i = battle.particles.length - 1; i >= 0; i--) {
      const pt = battle.particles[i];
      pt.age += dt;
      const t = pt.age / pt.life;
      if (t >= 1) {
        disposeObject(pt.mesh);
        scene.remove(pt.mesh);
        battle.particles.splice(i, 1);
        continue;
      }
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.vel.multiplyScalar(Math.pow(0.25, dt));
      pt.mesh.rotation.x += dt * 6;
      pt.mesh.rotation.y += dt * 5;
      pt.mesh.scale.setScalar(Math.max(0.1, 1 - t * 0.8));
      pt.mesh.material.opacity = Math.max(0, 1 - t);
    }
  }

  function updateBattleCamera(input, dt) {
    const p = battle.player;
    if (!p) return;

    battle.camManualYaw -= input.camYaw * 2.2 * camSensitivity * dt;
    if (Math.abs(input.camYaw) < 0.05) {
      battle.camManualYaw *= Math.pow(0.25, dt);
    }

    let lookYaw = p.yaw;
    let targetPos = p.pos.clone().add(new THREE.Vector3(Math.sin(p.yaw) * 28, 4.5, Math.cos(p.yaw) * 28));

    if (p.target && p.target.alive) {
      lookYaw = Math.atan2(p.target.pos.x - p.pos.x, p.target.pos.z - p.pos.z) + battle.camManualYaw;
      targetPos.copy(p.pos).lerp(p.target.pos, 0.36);
      targetPos.y += 4.2;
    }

    // Dramatic KO Finale Orbiting Camera!
    if (battle.phase === 'ended' && battle.koFocusPos) {
      const ang = battle.elapsed * 1.4;
      const desired = new THREE.Vector3(
        battle.koFocusPos.x + Math.cos(ang) * 26,
        battle.koFocusPos.y + 12,
        battle.koFocusPos.z + Math.sin(ang) * 26
      );
      battle.camPos.lerp(desired, Math.min(1, dt * 4));
      battle.camLook.lerp(battle.koFocusPos.clone().add(new THREE.Vector3(0, 4, 0)), Math.min(1, dt * 6));
      camera.position.copy(battle.camPos);
      camera.lookAt(battle.camLook);
      return;
    }

    const backDist = p.awakened ? 19.5 : 17.5;
    const heightOff = 8.6;
    const cx = p.pos.x - Math.sin(lookYaw) * backDist;
    const cz = p.pos.z - Math.cos(lookYaw) * backDist;
    const minCamY = battle.getGroundHeight(cx, cz) + 3.0;
    const desiredCam = new THREE.Vector3(cx, Math.max(minCamY, p.pos.y + heightOff), cz);

    battle.camPos.lerp(desiredCam, Math.min(1, dt * 7.5));
    battle.camLook.lerp(targetPos, Math.min(1, dt * 10));

    camera.position.copy(battle.camPos);
    if (battle.camShake > 0) {
      battle.camShake = Math.max(0, battle.camShake - dt * 1.8);
      camera.position.x += (Math.random() - 0.5) * battle.camShake * 2.2;
      camera.position.y += (Math.random() - 0.5) * battle.camShake * 2.2;
    }
    camera.lookAt(battle.camLook);
  }

  // =========================================================================
  // BATTLE HUD & ANIMATED ZEON CRT RADAR
  // =========================================================================
  function updateBattleHUD() {
    const p = battle.player;
    if (!p) return;

    // Trigger Climax BGM when player awakens OR low team cost!
    const isClimax = p.awakened || (battle.config.mode !== 'training' && (battle.allyCost <= 300 || (battle.config.mode !== 'survival' && battle.enemyCost <= 300)));
    global.AudioSys.setClimax(isClimax);

    if (HUD['damage-flash']) {
      HUD['damage-flash'].style.opacity = battle.hitFlashDomTimer > 0 ? Math.min(0.65, battle.hitFlashDomTimer * 3) : 0;
    }

    if (HUD['hud-ally-cost']) HUD['hud-ally-cost'].textContent = battle.allyCost;
    if (HUD['hud-enemy-cost']) HUD['hud-enemy-cost'].textContent = battle.config.mode === 'survival' ? '∞' : battle.enemyCost;
    if (HUD['hud-ally-cost-fill']) HUD['hud-ally-cost-fill'].style.width = `${(battle.allyCost / battle.maxCost) * 100}%`;
    if (HUD['hud-enemy-cost-fill']) HUD['hud-enemy-cost-fill'].style.width = battle.config.mode === 'survival' ? '100%' : `${(battle.enemyCost / battle.maxCost) * 100}%`;

    if (HUD['hud-timer']) {
      if (battle.config.mode === 'training' || battle.config.mode === 'survival') {
        const m = Math.floor(battle.elapsed / 60);
        const s = Math.floor(battle.elapsed % 60);
        HUD['hud-timer'].textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      } else {
        const t = Math.max(0, Math.ceil(battle.timeLeft));
        const m = Math.floor(t / 60);
        const s = t % 60;
        HUD['hud-timer'].textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
    }
    if (HUD['hud-wave'] && battle.config.mode === 'survival') {
      HUD['hud-wave'].textContent = global.I18N.t('waveLabel', { w: battle.wave });
    }

    if (battle.ally && HUD['hud-wingman-name']) {
      HUD['hud-wingman-name'].textContent = battle.ally.def.code;
      HUD['hud-wingman-hp'].style.width = `${(battle.ally.hp / battle.ally.maxHp) * 100}%`;
      const cKey = battle.allyCommand === 'focus' ? 'cmdFocus' : (battle.allyCommand === 'split' ? 'cmdSplit' : 'cmdEvade');
      HUD['hud-ally-cmd'].textContent = global.I18N.t(cKey);
    }

    if (HUD['hud-enemy-list']) {
      const enemies = battle.units.filter(u => u.team === 'enemy');
      HUD['hud-enemy-list'].innerHTML = enemies.map(e =>
        `<span>${global.I18N.t('teamEnemy')} ${e.def.code} ${Math.round((e.hp / e.maxHp) * 100)}%</span>`
      ).join('');
    }

    const hpPct = (p.hp / p.maxHp) * 100;
    HUD['hud-hp-text'].textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    HUD['hud-hp-fill'].style.width = `${hpPct}%`;
    HUD['hud-hp-fill'].style.background = hpPct < 30 ? '#ef4444' : (hpPct < 55 ? '#f59e0b' : 'linear-gradient(90deg,#16a34a,#4ade80)');

    const bPct = Math.round((p.boost / p.maxBoost) * 100);
    HUD['hud-boost-pct'].textContent = `${bPct}%`;
    HUD['hud-boost-fill'].style.width = `${bPct}%`;
    HUD['hud-boost-fill'].classList.toggle('overheat', p.overheated);

    const aPct = Math.round(p.awakenGauge);
    HUD['hud-awaken-pct'].textContent = `${aPct}%`;
    HUD['hud-awaken-fill'].style.width = `${aPct}%`;
    HUD['hud-awaken-fill'].classList.toggle('ready', aPct >= 50 || p.awakened);

    HUD['hud-guard-tag'].classList.toggle('hidden', !p.guarding);
    HUD['hud-overheat-tag'].classList.toggle('hidden', !p.overheated);
    HUD['awaken-banner'].classList.toggle('hidden', !p.awakened);

    if (battle.comboDisplayTimer > 0) {
      HUD['hud-combo-tag'].classList.remove('hidden');
      HUD['hud-combo-tag'].textContent = global.I18N.t('hitCombo', { n: battle.comboDisplay });
    } else {
      HUD['hud-combo-tag'].classList.add('hidden');
    }

    const wMain = p.def.weapons.main;
    const wSub = p.def.weapons.sub;
    const wSpec = p.def.weapons.special;
    HUD['hud-ammo-main'].textContent = p.mainAmmo > 0 ? p.mainAmmo : global.I18N.t('hudReload');
    HUD['hud-ammo-main-bar'].style.width = p.mainAmmo > 0 ? `${(p.mainAmmo / wMain.ammo) * 100}%` : `${(p.mainReloadTimer / wMain.reload) * 100}%`;

    HUD['hud-ammo-sub'].textContent = p.subAmmo;
    HUD['hud-ammo-sub-bar'].style.width = `${(p.subAmmo / wSub.ammo) * 100}%`;

    HUD['hud-ammo-spec'].textContent = p.specialCd <= 0 ? global.I18N.t('hudReady') : `${Math.ceil(p.specialCd)}s`;
    HUD['hud-ammo-spec-bar'].style.width = p.specialCd <= 0 ? '100%' : `${(1 - p.specialCd / wSpec.cooldown) * 100}%`;

    const ret = HUD['lock-reticle'];
    if (p.target && p.target.alive && !p.target.cloaked) {
      const worldPt = p.target.pos.clone().add(new THREE.Vector3(0, 4.0, 0));
      const proj = worldPt.project(camera);
      if (proj.z < 1) {
        const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
        ret.classList.remove('hidden');
        ret.style.left = `${Math.max(46, Math.min(window.innerWidth - 46, sx))}px`;
        ret.style.top = `${Math.max(66, Math.min(window.innerHeight - 86, sy))}px`;

        const dist = Math.round(p.pos.distanceTo(p.target.pos));
        const stateClass = p.target.invulnTimer > 0 ? 'yellow' : (dist <= p.def.stats.lockRange ? 'red' : 'green');
        ret.className = `lock-reticle ${stateClass}`;
        HUD['reticle-name'].textContent = p.target.def.code;
        HUD['reticle-hp'].style.width = `${(p.target.hp / p.target.maxHp) * 100}%`;
        HUD['reticle-dist'].textContent = `${dist}m`;
      } else {
        ret.classList.add('hidden');
      }
    } else {
      ret.classList.add('hidden');
    }

    // Off-Screen Enemy Directional Threat Arrows (crucial for 2v2 situational awareness!)
    const arrowLayer = HUD['offscreen-arrows'];
    if (arrowLayer) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const htmlParts = [];
      const enemies = battle.units.filter(u => u.team === 'enemy' && u.alive && !u.cloaked);
      enemies.forEach(e => {
        const pt = e.pos.clone().add(new THREE.Vector3(0, 4, 0)).project(camera);
        const behind = pt.z > 1;
        let nx = behind ? -pt.x : pt.x;
        let ny = behind ? -pt.y : pt.y;
        const off = behind || Math.abs(nx) > 0.96 || Math.abs(ny) > 0.92;
        if (!off) return;
        const ang = Math.atan2(-ny, nx);
        const ex = Math.max(54, Math.min(w - 54, w * 0.5 + Math.cos(ang) * (w * 0.44)));
        const ey = Math.max(76, Math.min(h - 90, h * 0.5 + Math.sin(ang) * (h * 0.40)));
        const dist = Math.round(p.pos.distanceTo(e.pos));
        const isLocked = p.target === e;
        const deg = Math.round((ang * 180) / Math.PI);
        htmlParts.push(`<div class="off-arrow${isLocked ? ' locked' : ''}" style="left:${ex}px;top:${ey}px"><span class="off-tri" style="transform:rotate(${deg}deg)">▶</span><span class="off-lbl">${e.def.code} ${dist}m</span></div>`);
      });
      arrowLayer.innerHTML = htmlParts.join('');
    }

    drawRadar();
  }

  function drawRadar() {
    if (!radarCtx || !battle || !battle.player) return;
    const ctx = radarCtx;
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const rad = W * 0.45;
    const scale = rad / battle.stage.arenaRadius;

    ctx.clearRect(0, 0, W, H);

    // Sweeping military CRT radar scanner beam
    const sweepAng = (battle.elapsed * 2.1) % (Math.PI * 2);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rad, sweepAng - 0.5, sweepAng);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.arc(cx, cy, rad * 0.5, 0, Math.PI * 2);
    ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
    ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
    ctx.stroke();

    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camYaw = Math.atan2(camDir.x, camDir.z);

    const toRadar = (wx, wz) => {
      const dx = (wx - battle.player.pos.x) * scale;
      const dz = (wz - battle.player.pos.z) * scale;
      const c = Math.cos(camYaw);
      const s = Math.sin(camYaw);
      const rx = -(dx * c - dz * s);
      const ry = -(dx * s + dz * c);
      return { x: cx + rx, y: cy + ry };
    };

    ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rad * 0.85, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();

    battle.units.forEach(u => {
      if (!u.alive || (u.cloaked && u.team !== 'ally')) return;
      const pt = toRadar(u.pos.x, u.pos.z);
      const d = Math.hypot(pt.x - cx, pt.y - cy);
      if (d > rad) {
        pt.x = cx + ((pt.x - cx) / d) * rad;
        pt.y = cy + ((pt.y - cy) / d) * rad;
      }

      if (u.isPlayer) {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 5);
        ctx.lineTo(cx + 5, cy + 4);
        ctx.lineTo(cx - 5, cy + 4);
        ctx.closePath();
        ctx.fill();
      } else if (u.team === 'ally') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
      } else {
        const isLocked = battle.player.target === u;
        ctx.fillStyle = isLocked ? '#ff2a6d' : '#ef4444';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isLocked ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (isLocked) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    });
  }

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta());

    if (modeState === 'menu' || modeState === 'hangar') {
      if (showcaseMesh) {
        if (showcaseAutoSpin) showcaseYaw += dt * 0.45;
        showcaseMesh.rotation.y = showcaseYaw;
        const def = global.UnitCatalog.getUnitById(showcaseUnitId);
        global.UnitCatalog.animateUnitMesh(showcaseMesh, {
          time: clock.elapsedTime,
          horizSpeed: 0,
          isAir: false,
          hover: def.stats.hover,
          boosting: false,
          awakened: false,
          meleeTimer: 0,
          shootTimer: 0,
          guarding: false,
          keepBladeVisible: true
        }, dt);
      }
      if (hangarParticles) {
        hangarParticles.rotation.y += dt * 0.08;
      }

      if (modeState === 'menu') {
        showcaseCycleTimer += dt;
        if (showcaseCycleTimer > 6.5) {
          showcaseCycleTimer = 0;
          const units = global.UnitCatalog.UNITS;
          const idx = (units.findIndex(u => u.id === showcaseUnitId) + 1) % units.length;
          setShowcaseUnit(units[idx].id);
        }
        camera.position.set(-3.2, 5.2, 11.4);
        camera.lookAt(-2.2, 3.6, 0);
      } else {
        camera.position.set(0, 4.9, 11.2);
        camera.lookAt(0, 3.5, 0);
      }

      global.InputManager.sample();
      renderer.render(scene, camera);
      return;
    }

    if (battle) {
      const playerInput = global.InputManager.sample();
      if (!paused) {
        if (battle.hitStopTimer > 0) {
          battle.hitStopTimer = Math.max(0, battle.hitStopTimer - dt);
          updateBattleCamera(playerInput, dt);
          renderer.render(scene, camera);
          return;
        }
        const simDt = dt * (battle.timeScale || 1.0);
        battle.elapsed += simDt;
        if (battle.comboDisplayTimer > 0) battle.comboDisplayTimer -= simDt;
        if (battle.hitFlashDomTimer > 0) battle.hitFlashDomTimer = Math.max(0, battle.hitFlashDomTimer - dt);

        for (let i = 0; i < battle.animatedProps.length; i++) {
          const ap = battle.animatedProps[i];
          if (ap.spinY) ap.mesh.rotation.y += ap.spinY * simDt;
          if (ap.spinX) ap.mesh.rotation.x += ap.spinX * simDt;
        }
        if (battle.ambientParticles) {
          battle.ambientParticles.rotation.y += simDt * 0.025;
        }
        for (let i = 0; i < battle.scrollingTextures.length; i++) {
          const st = battle.scrollingTextures[i];
          if (st.tex && st.tex.offset) {
            st.tex.offset.x = (st.tex.offset.x + st.vx * simDt) % 1;
            st.tex.offset.y = (st.tex.offset.y + st.vy * simDt) % 1;
          }
        }

        if (battle.phase === 'intro') {
          battle.phaseTimer -= dt;
          if (battle.phaseTimer <= 0) {
            battle.phase = 'active';
            showBanner(global.I18N.t('bannerEngage'), 1.1);
            global.AudioSys.play('monoEye');
          }
        } else if (battle.phase === 'active') {
          if (battle.config.mode !== 'training' && battle.config.mode !== 'survival') {
            battle.timeLeft -= simDt;
            if (battle.timeLeft <= 0) {
              const win = battle.allyCost >= battle.enemyCost;
              endBattle(win, win ? 'resSubTimeWin' : 'resSubTimeLose');
            }
          }
        }

        for (let i = 0; i < battle.units.length; i++) {
          const u = battle.units[i];
          const inp = u.isPlayer ? playerInput : global.AIController.updateAI(u, {
            units: battle.units,
            projectiles: battle.projectiles,
            stage: battle.stage,
            difficulty: battle.config.difficulty,
            mode: battle.config.mode,
            player: battle.player,
            allyCommand: battle.allyCommand,
            trainingAiMode: battle.trainingAiMode
          }, simDt);
          updateCombatUnit(u, inp, simDt);
        }

        updateProjectiles(simDt);
        updateEffects(simDt);
        updateBattleCamera(playerInput, dt);
        updateBattleHUD();
      }
      renderer.render(scene, camera);
    }
  }

  function setTrainingOptions(opts) {
    if (!battle) return;
    if (opts.aiMode) battle.trainingAiMode = opts.aiMode;
    if (typeof opts.infBoost === 'boolean') battle.trainingInfBoost = opts.infBoost;
  }

  function resetTrainingPositions() {
    if (!battle || battle.config.mode !== 'training') return;
    const startAlt = battle.stage.type === 'space' ? 14 : 0;
    battle.units.forEach(u => {
      u.hp = u.maxHp;
      u.boost = u.maxBoost;
      u.overheated = false;
      u.downTimer = 0;
      u.stunTimer = 0;
      u.vel.set(0, 0, 0);
      const sx = u.isPlayer ? 0 : 0;
      const sz = u.isPlayer ? 46 : -46;
      u.pos.set(sx, battle.getGroundHeight(sx, sz) + startAlt, sz);
      u.yaw = u.isPlayer ? Math.PI : 0;
      u.mesh.position.copy(u.pos);
    });
    global.AudioSys.play('monoEye');
  }

  function setPaused(val) { paused = !!val; }
  function isPaused() { return paused; }
  function getModeState() { return modeState; }

  global.GameEngine = {
    init,
    enterHangar,
    setShowcaseUnit,
    setHangarStageTint,
    refreshShowcaseLabel,
    startBattle,
    setTrainingOptions,
    resetTrainingPositions,
    setPaused,
    isPaused,
    getModeState,
    setQuality,
    setCameraSensitivity,
    updateWeaponNamesHUD
  };
})(window);
