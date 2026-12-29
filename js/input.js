/* ==========================================================================
   STARSHIP TROOPERS — Unified Input (Keyboard/Mouse + Mobile Touch + Gamepad)
   ========================================================================== */
(function (global) {
  'use strict';

  const keys = {};
  const touchState = {
    moveX: 0,
    moveY: 0,
    actions: {
      shoot: false, sub: false, melee: false, special: false,
      boost: false, guard: false, lock: false, awaken: false, allyCmd: false
    }
  };

  let mouseButtons = { left: false, right: false };
  let gpLayout = 'vs'; // vs | shooter
  let gpRumbleEnabled = true;
  let connectedPadName = '';
  let activeGpButtonsText = '-';
  let onGamepadChange = null;
  let onPausePressed = null;

  // Previous frame states for edge-triggered actions & double-tap detection
  const prev = {
    boost: false, lock: false, melee: false, sub: false, special: false,
    awaken: false, allyCmd: false, pause: false, step: false
  };

  let lastBoostTapTime = 0;
  let boostDashRequested = false;

  let lastDirKey = '';
  let lastDirTime = 0;
  let stepRequested = false;
  let stepDir = { x: 0, z: 0 };

  let stickPointerId = null;
  let stickOrigin = { x: 0, y: 0 };
  let lastStickFlickTime = 0;
  let stickWasNeutral = true;

  const isTouchDevice = () =>
    ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.matchMedia('(pointer: coarse)').matches;

  function setGamepadLayout(layout) {
    gpLayout = layout === 'shooter' ? 'shooter' : 'vs';
  }

  function setRumbleEnabled(on) {
    gpRumbleEnabled = !!on;
  }

  function rumble(strongMag, weakMag, durationMs) {
    if (!gpRumbleEnabled) return;
    const pad = getActiveGamepad();
    if (!pad || !pad.vibrationActuator || typeof pad.vibrationActuator.playEffect !== 'function') return;
    try {
      pad.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: Math.min(800, Math.max(40, durationMs || 120)),
        strongMagnitude: Math.min(1, Math.max(0, strongMag || 0.3)),
        weakMagnitude: Math.min(1, Math.max(0, weakMag || 0.3))
      }).catch(() => {});
    } catch (e) {}
  }

  function setCallbacks(cbs) {
    if (cbs.onGamepadChange) onGamepadChange = cbs.onGamepadChange;
    if (cbs.onPausePressed) onPausePressed = cbs.onPausePressed;
  }

  function resetLatches() {
    mouseButtons.left = false;
    mouseButtons.right = false;
    stepRequested = false;
    boostDashRequested = false;
    lastDirKey = '';
    Object.keys(touchState.actions).forEach(k => (touchState.actions[k] = false));
    touchState.moveX = 0;
    touchState.moveY = 0;
  }

  function init() {
    // Keyboard listeners
    window.addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const code = e.code;
      if (!keys[code]) {
        // Double-tap WASD / Arrows for Boost Step!
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
          const now = performance.now();
          if (lastDirKey === code && now - lastDirTime < 260) {
            stepRequested = true;
            stepDir.x = (code === 'KeyD' || code === 'ArrowRight') ? 1 : ((code === 'KeyA' || code === 'ArrowLeft') ? -1 : 0);
            stepDir.z = (code === 'KeyW' || code === 'ArrowUp') ? 1 : ((code === 'KeyS' || code === 'ArrowDown') ? -1 : 0);
            lastDirKey = '';
          } else {
            lastDirKey = code;
            lastDirTime = now;
          }
        }
        if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
          const now = performance.now();
          if (now - lastBoostTapTime < 270) {
            boostDashRequested = true;
          }
          lastBoostTapTime = now;
        }
        if (code === 'Escape' || code === 'KeyP') {
          if (onPausePressed) onPausePressed(code);
        }
      }
      keys[code] = true;
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', e => {
      keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      Object.keys(keys).forEach(k => (keys[k] = false));
      resetLatches();
    });

    // Mouse combat bindings on canvas (active only during battle!)
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.addEventListener('mousedown', e => {
        if (global.GameEngine && global.GameEngine.getModeState() !== 'battle') return;
        if (e.button === 0) mouseButtons.left = true;
        if (e.button === 2) mouseButtons.right = true;
      });
      window.addEventListener('mouseup', e => {
        if (e.button === 0) mouseButtons.left = false;
        if (e.button === 2) mouseButtons.right = false;
      });
      canvas.addEventListener('contextmenu', e => e.preventDefault());
    }

    // Virtual Touch Joystick
    const stickZone = document.getElementById('touch-stick-zone');
    const stickKnob = document.getElementById('touch-stick-knob');
    if (stickZone && stickKnob) {
      const maxR = 44;
      const updateKnob = (clientX, clientY) => {
        const dx = clientX - stickOrigin.x;
        const dy = clientY - stickOrigin.y;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        const kx = Math.cos(ang) * clamped;
        const ky = Math.sin(ang) * clamped;
        stickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
        touchState.moveX = kx / maxR;
        touchState.moveY = -ky / maxR; // up = +1

        // Double-flick detection for mobile Boost Step!
        const mag = clamped / maxR;
        if (mag > 0.85 && stickWasNeutral) {
          stickWasNeutral = false;
          const now = performance.now();
          if (now - lastStickFlickTime < 280) {
            stepRequested = true;
            stepDir.x = touchState.moveX;
            stepDir.z = touchState.moveY;
            lastStickFlickTime = 0;
          } else {
            lastStickFlickTime = now;
          }
        } else if (mag < 0.35) {
          stickWasNeutral = true;
        }
      };

      stickZone.addEventListener('pointerdown', e => {
        e.preventDefault();
        stickPointerId = e.pointerId;
        stickZone.setPointerCapture(e.pointerId);
        const rect = stickZone.getBoundingClientRect();
        stickOrigin.x = rect.left + rect.width / 2;
        stickOrigin.y = rect.top + rect.height / 2;
        updateKnob(e.clientX, e.clientY);
      });

      stickZone.addEventListener('pointermove', e => {
        if (e.pointerId !== stickPointerId) return;
        e.preventDefault();
        updateKnob(e.clientX, e.clientY);
      });

      const releaseStick = e => {
        if (e.pointerId !== stickPointerId) return;
        stickPointerId = null;
        stickKnob.style.transform = 'translate(0px, 0px)';
        touchState.moveX = 0;
        touchState.moveY = 0;
        stickWasNeutral = true;
      };
      stickZone.addEventListener('pointerup', releaseStick);
      stickZone.addEventListener('pointercancel', releaseStick);
    }

    // Virtual Action Buttons (multi-touch safe)
    document.querySelectorAll('.t-btn[data-act]').forEach(btn => {
      const act = btn.dataset.act;
      const activePointers = new Set();

      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        activePointers.add(e.pointerId);
        btn.classList.add('pressed');
        touchState.actions[act] = true;
        if (act === 'boost') {
          const now = performance.now();
          if (now - lastBoostTapTime < 290) boostDashRequested = true;
          lastBoostTapTime = now;
        }
      });

      const up = e => {
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          btn.classList.remove('pressed');
          touchState.actions[act] = false;
        }
      };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
    });

    // Gamepad connect / disconnect events
    window.addEventListener('gamepadconnected', e => {
      connectedPadName = e.gamepad.id || 'Gamepad';
      if (onGamepadChange) onGamepadChange(true, connectedPadName);
    });
    window.addEventListener('gamepaddisconnected', () => {
      connectedPadName = '';
      if (onGamepadChange) onGamepadChange(false, '');
    });
  }

  function applyTouchVisibility(mode) {
    const el = document.getElementById('touch-controls');
    if (!el) return;
    const show = mode === 'on' || (mode === 'auto' && isTouchDevice());
    el.classList.toggle('hidden', !show);
    document.body.classList.toggle('touch-active', show);
  }

  function getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        if (!connectedPadName) {
          connectedPadName = pads[i].id || 'Gamepad';
          if (onGamepadChange) onGamepadChange(true, connectedPadName);
        }
        return pads[i];
      }
    }
    return null;
  }

  function btnVal(pad, idx) {
    if (!pad || !pad.buttons || !pad.buttons[idx]) return false;
    const b = pad.buttons[idx];
    return typeof b === 'object' ? (b.pressed || b.value > 0.35) : b > 0.35;
  }

  function deadzone(v, dz) {
    const d = dz || 0.16;
    if (Math.abs(v) < d) return 0;
    return (v - Math.sign(v) * d) / (1 - d);
  }

  function sample() {
    // 1. Keyboard movement
    let mx = 0;
    let mz = 0;
    if (keys.KeyA || keys.ArrowLeft) mx -= 1;
    if (keys.KeyD || keys.ArrowRight) mx += 1;
    if (keys.KeyW || keys.ArrowUp) mz += 1;
    if (keys.KeyS || keys.ArrowDown) mz -= 1;

    // 2. Touch movement
    mx += touchState.moveX;
    mz += touchState.moveY;

    let camYaw = 0;
    let camPitch = 0;

    let shoot = !!(mouseButtons.left || keys.KeyJ || touchState.actions.shoot);
    let sub = !!(mouseButtons.right || keys.KeyU || touchState.actions.sub);
    let melee = !!(keys.KeyF || keys.KeyK || touchState.actions.melee);
    let special = !!(keys.KeyE || keys.KeyL || touchState.actions.special);
    let boost = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight || touchState.actions.boost);
    let guard = !!(keys.KeyC || keys.ControlLeft || keys.ControlRight || touchState.actions.guard);
    let lock = !!(keys.KeyQ || keys.Tab || touchState.actions.lock);
    let awaken = !!(keys.KeyR || touchState.actions.awaken);
    let allyCmd = !!(touchState.actions.allyCmd);
    let allyDirectCmd = keys.Digit1 ? 0 : (keys.Digit2 ? 1 : (keys.Digit3 ? 2 : -1));
    let gpPause = false;
    let gpStep = false;

    // 3. Gamepad sampling
    const pad = getActiveGamepad();
    if (pad) {
      const lx = deadzone(pad.axes[0] || 0, 0.16);
      const ly = deadzone(-(pad.axes[1] || 0), 0.16);
      const rx = deadzone(pad.axes[2] || 0, 0.18);
      const ry = deadzone(-(pad.axes[3] || 0), 0.18);

      // D-Pad support
      let dx = 0, dy = 0;
      if (btnVal(pad, 14)) dx -= 1;
      if (btnVal(pad, 15)) dx += 1;
      if (btnVal(pad, 12)) dy += 1;
      if (btnVal(pad, 13)) dy -= 1;

      mx += lx + dx;
      mz += ly + dy;
      camYaw += rx;
      camPitch += ry;

      if (gpLayout === 'vs') {
        // Authentic Gundam VS Arcade / PS2 Layout
        if (btnVal(pad, 0)) boost = true;          // A / Cross
        if (btnVal(pad, 2)) shoot = true;          // X / Square
        if (btnVal(pad, 3)) melee = true;          // Y / Triangle
        if (btnVal(pad, 1)) lock = true;           // B / Circle
        if (btnVal(pad, 5)) sub = true;            // RB / R1
        if (btnVal(pad, 4)) special = true;        // LB / L1
        if (btnVal(pad, 7)) awaken = true;         // RT / R2
        if (btnVal(pad, 6)) allyCmd = true;        // LT / L2
        if (btnVal(pad, 10)) gpStep = true;        // L3
        if (btnVal(pad, 11) || btnVal(pad, 8)) guard = true; // R3 / Select
      } else {
        // Modern Action / Shooter Layout
        if (btnVal(pad, 7)) shoot = true;          // RT / R2
        if (btnVal(pad, 5)) sub = true;            // RB / R1
        if (btnVal(pad, 0)) boost = true;          // A / Cross
        if (btnVal(pad, 1) || btnVal(pad, 2)) melee = true; // B/Circle or X/Square
        if (btnVal(pad, 3)) lock = true;           // Y / Triangle
        if (btnVal(pad, 4)) guard = true;          // LB / L1
        if (btnVal(pad, 6)) special = true;        // LT / L2
        if (btnVal(pad, 10)) gpStep = true;        // L3
        if (btnVal(pad, 11)) awaken = true;        // R3
        if (btnVal(pad, 8)) allyCmd = true;        // Select/Back
      }

      if (btnVal(pad, 9)) gpPause = true;          // Start / Options

      // Live diagnostic text for Options -> Controls & Gamepad panel
      const pressedList = [];
      for (let i = 0; i < pad.buttons.length; i++) {
        if (btnVal(pad, i)) pressedList.push('B' + i);
      }
      activeGpButtonsText = pressedList.length
        ? pressedList.join(', ')
        : (global.I18N ? global.I18N.t('gpIdle') : 'IDLE');
    } else {
      activeGpButtonsText = '-';
    }

    // Clamp movement vector
    const mag = Math.hypot(mx, mz);
    if (mag > 1) { mx /= mag; mz /= mag; }

    // Edge-triggered actions
    const boostPressed = boost && !prev.boost;
    if (boostPressed && pad) {
      const now = performance.now();
      if (now - lastBoostTapTime < 280) boostDashRequested = true;
      lastBoostTapTime = now;
    }

    const lockPressed = lock && !prev.lock;
    const meleePressed = melee && !prev.melee;
    const subPressed = sub && !prev.sub;
    const specialPressed = special && !prev.special;
    const awakenPressed = awaken && !prev.awaken;
    const allyCmdPressed = allyCmd && !prev.allyCmd;
    const stepEdge = (gpStep && !prev.step) || stepRequested;

    if (gpPause && !prev.pause && onPausePressed) {
      onPausePressed('GamepadStart');
    }

    const outStepDir = stepRequested ? { x: stepDir.x, z: stepDir.z } : { x: mx, z: mz };
    const outBoostDash = boostDashRequested;

    // Reset one-shot latches
    stepRequested = false;
    boostDashRequested = false;

    prev.boost = boost;
    prev.lock = lock;
    prev.melee = melee;
    prev.sub = sub;
    prev.special = special;
    prev.awaken = awaken;
    prev.allyCmd = allyCmd;
    prev.pause = gpPause;
    prev.step = gpStep;

    return {
      moveX: mx,
      moveZ: mz,
      camYaw,
      camPitch,
      shoot,
      sub,
      subPressed,
      melee,
      meleePressed,
      special,
      specialPressed,
      boost,
      boostPressed,
      boostDash: outBoostDash,
      guard,
      lockPressed,
      awakenPressed,
      allyCmdPressed,
      allyDirectCmd,
      stepPressed: stepEdge,
      stepDir: outStepDir
    };
  }

  function getGamepadInfo() {
    return {
      connected: !!connectedPadName,
      name: connectedPadName,
      buttonsText: activeGpButtonsText
    };
  }

  global.InputManager = {
    init,
    sample,
    resetLatches,
    setGamepadLayout,
    setRumbleEnabled,
    rumble,
    setCallbacks,
    applyTouchVisibility,
    getGamepadInfo,
    isTouchDevice
  };
})(window);
