/* ==========================================================================
   STARSHIP TROOPERS — Tactical Wingman & Enemy Ace AI Controller
   ========================================================================== */
(function (global) {
  'use strict';

  const DIFF_PROFILES = {
    easy:   { reaction: 0.72, fireRate: 0.55, dodgeChance: 0.14, aggression: 0.55, aimLead: 0.25 },
    normal: { reaction: 0.42, fireRate: 0.85, dodgeChance: 0.36, aggression: 0.78, aimLead: 0.55 },
    hard:   { reaction: 0.20, fireRate: 1.15, dodgeChance: 0.68, aggression: 0.96, aimLead: 0.88 }
  };

  function createAIState() {
    return {
      thinkTimer: 0.1 + Math.random() * 0.3,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 1.0 + Math.random() * 1.5,
      wantBoost: false,
      wantMelee: false,
      wantShoot: false,
      wantSub: false,
      wantSpecial: false,
      wantGuard: false,
      wantStep: false,
      wantAwaken: false,
      moveX: 0,
      moveZ: 0
    };
  }

  let scratchVec = null;

  function updateAI(unit, ctx, dt) {
    if (!scratchVec && global.THREE) scratchVec = new THREE.Vector3();
    const ai = unit.ai;
    const prof = DIFF_PROFILES[ctx.difficulty] || DIFF_PROFILES.normal;

    if (ctx.mode === 'training' && unit.team === 'enemy' && ctx.trainingAiMode === 'passive') {
      return {
        moveX: 0, moveZ: 0, shoot: false, sub: false, subPressed: false,
        melee: false, meleePressed: false, special: false, specialPressed: false,
        boost: false, boostPressed: false, boostDash: false, guard: false,
        lockPressed: false, awakenPressed: false, stepPressed: false, stepDir: { x: 0, z: 0 }
      };
    }

    ai.thinkTimer -= dt;
    ai.strafeTimer -= dt;
    if (ai.strafeTimer <= 0) {
      ai.strafeDir = -ai.strafeDir;
      ai.strafeTimer = 1.1 + Math.random() * 1.6;
    }

    // Choose target based on team and ally wingman command
    const opponents = ctx.units.filter(u => u.team !== unit.team && u.alive && !u.cloaked);
    if (opponents.length === 0) {
      return {
        moveX: 0, moveZ: 0, shoot: false, sub: false, subPressed: false,
        melee: false, meleePressed: false, special: false, specialPressed: false,
        boost: false, boostPressed: false, boostDash: false, guard: false,
        lockPressed: false, awakenPressed: false, stepPressed: false, stepDir: { x: 0, z: 0 }
      };
    }

    let target = unit.target && unit.target.alive && !unit.target.cloaked ? unit.target : opponents[0];
    if (unit.team === 'ally' && !unit.isPlayer && ctx.player && ctx.player.target && ctx.player.target.alive) {
      if (ctx.allyCommand === 'focus') {
        target = ctx.player.target;
      } else if (ctx.allyCommand === 'split' && opponents.length > 1) {
        target = opponents.find(o => o !== ctx.player.target) || opponents[0];
      }
    } else if (!target || !target.alive || Math.random() < 0.005) {
      // Pick closest opponent
      let bestDist = Infinity;
      opponents.forEach(o => {
        const d = unit.pos.distanceTo(o.pos);
        if (d < bestDist) { bestDist = d; target = o; }
      });
    }
    unit.target = target;

    const toTarget = scratchVec ? scratchVec.subVectors(target.pos, unit.pos) : new THREE.Vector3().subVectors(target.pos, unit.pos);
    const dist = toTarget.length();
    const isMeleeSpecialist = unit.def.stats.ratingMelee >= 90;
    const isEvadeOrder = unit.team === 'ally' && !unit.isPlayer && ctx.allyCommand === 'evade';

    const preferredRange = isEvadeOrder ? 68 : (isMeleeSpecialist ? 19 : 52);

    let stepNow = false;
    let boostDashNow = false;
    let meleePressed = false;
    let subPressed = false;
    let specialPressed = false;
    let awakenPressed = false;

    if (ai.thinkTimer <= 0) {
      ai.thinkTimer = prof.reaction * (0.7 + Math.random() * 0.6);

      // Reset pulses
      ai.wantShoot = false;
      ai.wantSub = false;
      ai.wantMelee = false;
      ai.wantSpecial = false;
      ai.wantGuard = false;
      ai.wantBoost = false;

      // Incoming threat detection -> Step evade or Shield Guard!
      let threatNear = false;
      for (let i = 0; i < ctx.projectiles.length; i++) {
        const p = ctx.projectiles[i];
        if (p.team !== unit.team && p.pos.distanceTo(unit.pos) < 22) {
          threatNear = true;
          break;
        }
      }

      if (threatNear && Math.random() < prof.dodgeChance) {
        if (unit.boost > 22 && !unit.overheated) {
          stepNow = true;
        } else {
          ai.wantGuard = true;
        }
      }

      // Movement intent relative to target facing
      if (dist > preferredRange + 12) {
        ai.moveZ = 1;
        ai.moveX = ai.strafeDir * 0.45;
        if (unit.boost > 45 && !unit.overheated && Math.random() < 0.45) {
          ai.wantBoost = true;
          boostDashNow = true;
        }
      } else if (dist < preferredRange - 10) {
        ai.moveZ = isMeleeSpecialist ? 0.6 : -0.8;
        ai.moveX = ai.strafeDir * 0.85;
      } else {
        ai.moveZ = 0.15;
        ai.moveX = ai.strafeDir;
      }

      // Vertical mobility (jump/fly in space or when target is above)
      if (!unit.overheated && unit.boost > 40) {
        if (target.pos.y - unit.pos.y > 7 || (ctx.stage.type === 'space' && Math.random() < 0.35)) {
          ai.wantBoost = true;
        }
      }
      // Conserve boost when low
      if (unit.boost < 26) {
        ai.wantBoost = false;
      }

      // Offensive choices (only if target isn't invulnerable/down and not training evade mode)
      const isTrainingEvade = ctx.mode === 'training' && unit.team === 'enemy' && ctx.trainingAiMode === 'evade';
      if (!isTrainingEvade && target.invulnTimer <= 0 && !ai.wantGuard) {
        const inLock = dist < unit.def.stats.lockRange * 1.05;
        if (dist < unit.def.weapons.melee.range * 1.15 && Math.random() < (isMeleeSpecialist ? 0.8 : 0.45) * prof.aggression) {
          ai.wantMelee = true;
          meleePressed = true;
        } else if (inLock) {
          if (unit.specialCd <= 0 && Math.random() < 0.22 * prof.aggression) {
            ai.wantSpecial = true;
            specialPressed = true;
          } else if (unit.subAmmo > 0 && Math.random() < 0.32 * prof.fireRate) {
            ai.wantSub = true;
            subPressed = true;
          } else if (unit.mainAmmo > 0 && Math.random() < 0.72 * prof.fireRate) {
            ai.wantShoot = true;
          }
        }
      }

      // Awakening trigger
      if (unit.awakenGauge >= 65 && !unit.awakened && (unit.hp < unit.maxHp * 0.55 || unit.awakenGauge >= 98)) {
        awakenPressed = true;
      }
    }

    // Keep staying inside arena boundary
    const distFromCenter = Math.hypot(unit.pos.x, unit.pos.z);
    if (distFromCenter > ctx.stage.arenaRadius - 14) {
      ai.moveZ = 1;
      ai.moveX = 0;
    }

    return {
      moveX: ai.moveX,
      moveZ: ai.moveZ,
      shoot: ai.wantShoot,
      sub: ai.wantSub,
      subPressed,
      melee: ai.wantMelee,
      meleePressed,
      special: ai.wantSpecial,
      specialPressed,
      boost: ai.wantBoost,
      boostPressed: ai.wantBoost && Math.random() < 0.1,
      boostDash: boostDashNow,
      guard: ai.wantGuard,
      lockPressed: false,
      awakenPressed,
      stepPressed: stepNow,
      stepDir: { x: ai.strafeDir, z: 0.2 }
    };
  }

  global.AIController = {
    createAIState,
    updateAI
  };
})(window);
