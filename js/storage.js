/* ==========================================================================
   STARSHIP TROOPERS — LocalStorage Save Data & Zeon Medals Manager
   ========================================================================== */
(function (global) {
  'use strict';

  const SAVE_KEY = 'starship_troopers_zeon_save_v1';

  const MEDALS = [
    { id: 'firstWin',     icon: '🎖️', name: { ja: '初陣の栄誉', en: 'First Victory', zh: '初战告捷' }, desc: { ja: '対戦モードで初勝利を挙げる', en: 'Win your first battle', zh: '赢得你的第一场战斗胜利' } },
    { id: 'aceKills',     icon: '💀', name: { ja: '撃墜王', en: 'Ace Hunter', zh: '击坠王牌' }, desc: { ja: '累計15機以上の敵MSを撃墜する', en: 'Destroy 15+ hostile Mobile Suits', zh: '累计击坠15台以上敌方MS' } },
    { id: 'redComet',     icon: '☄️', name: { ja: '赤い彗星', en: 'Crimson Comet', zh: '赤红彗星' }, desc: { ja: 'MS-06Sで勝利を収める', en: 'Achieve victory piloting MS-06S', zh: '驾驶MS-06S取得战斗胜利' } },
    { id: 'untouchable',  icon: '🛡️', name: { ja: '不沈のエース', en: 'Untouchable', zh: '零损王牌' }, desc: { ja: '一度も撃墜されずに勝利する', en: 'Win a match with 0 losses', zh: '在零被击坠的情况下获胜' } },
    { id: 'justGuard',    icon: '⚡', name: { ja: '見切りの達人', en: 'Perfect Parry', zh: '精准格挡大师' }, desc: { ja: 'ジャストガードを3回成功させる', en: 'Land 3 Just Guards', zh: '累计触发3次精准防御' } },
    { id: 'awakenMaster', icon: '🔥', name: { ja: 'ニュータイプ覚醒', en: 'Newtype Awaken', zh: '新人类觉醒' }, desc: { ja: 'ジオン魂・覚醒を5回発動する', en: 'Activate Zeon Spirit 5 times', zh: '累计发动5次吉翁之魂觉醒' } },
    { id: 'comboAce',     icon: '⚔️', name: { ja: '白兵戦の鬼神', en: 'Blade Master', zh: '白刃战鬼神' }, desc: { ja: '格闘3連撃以上のコンボを決める', en: 'Land a 3+ hit melee combo', zh: '打出3连击以上的格斗连斩' } },
    { id: 'survival5',    icon: '🏆', name: { ja: '鉄壁の防衛線', en: 'Iron Bastion', zh: '钢铁防线' }, desc: { ja: 'サバイバル作戦で第5波に到達する', en: 'Reach Wave 5 in Survival Operation', zh: '在生存作战中到达第5波' } },
    { id: 'arsenal',      icon: '🤖', name: { ja: '公国兵器通', en: 'Zeon Arsenal', zh: '公国兵器专家' }, desc: { ja: '6種類以上のMSで出撃する', en: 'Sortie in 6+ distinct Mobile Suits', zh: '驾驶6种以上不同MS出击' } },
    { id: 'conqueror',    icon: '🌍', name: { ja: '全宙域制覇', en: 'Theater Conqueror', zh: '全战区制霸' }, desc: { ja: '全8ステージで勝利を収める', en: 'Win on all 8 operational theaters', zh: '在全部8张地图均取得胜利' } }
  ];

  function defaultData() {
    return {
      version: 2,
      callsign: 'SIEG-01',
      cp: 0,
      settings: {
        lang: global.I18N ? global.I18N.detectLang() : 'ja',
        soundOn: true,
        bgmVolume: 0.55,
        sfxVolume: 0.80,
        quality: 'medium',
        touchMode: 'auto',
        gpLayout: 'vs',
        gpRumble: true,
        camSens: 1.0
      },
      selection: {
        mode: 'team2v2',
        playerUnit: 'zaku2f',
        allyUnit: 'gouf',
        enemyUnit: 'zaku2s',
        stageId: 'odessa',
        difficulty: 'normal'
      },
      stats: {
        matches: 0,
        wins: 0,
        losses: 0,
        kills: 0,
        deaths: 0,
        damageDealt: 0,
        justGuards: 0,
        awakens: 0,
        maxCombo: 0,
        winStreak: 0,
        bestStreak: 0,
        bestWave: 0,
        highScore: 0,
        unitSorties: {},
        unitWins: {},
        stageWins: {}
      },
      medals: {},
      updatedAt: Date.now()
    };
  }

  let data = defaultData();

  function deepMerge(base, patch) {
    if (!patch || typeof patch !== 'object') return base;
    Object.keys(patch).forEach(k => {
      if (patch[k] && typeof patch[k] === 'object' && !Array.isArray(patch[k]) && base[k] && typeof base[k] === 'object') {
        deepMerge(base[k], patch[k]);
      } else if (patch[k] !== undefined) {
        base[k] = patch[k];
      }
    });
    return base;
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        data = deepMerge(defaultData(), parsed);
      } else {
        data = defaultData();
        save();
      }
    } catch (e) {
      console.warn('LocalStorage unavailable or corrupted, using defaults:', e);
      data = defaultData();
    }
    return data;
  }

  function save() {
    data.updatedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('Failed to write localStorage:', e);
      return false;
    }
  }

  function get() { return data; }

  function updateSetting(key, value) {
    data.settings[key] = value;
    save();
  }

  function updateSelection(patch) {
    Object.assign(data.selection, patch);
    save();
  }

  function setCallsign(name) {
    const clean = (name || 'SIEG-01').trim().slice(0, 14) || 'SIEG-01';
    data.callsign = clean;
    save();
    return clean;
  }

  function evaluateMedals(matchRes) {
    const unlockedNow = [];
    const s = data.stats;
    const grant = id => {
      if (!data.medals[id]) {
        data.medals[id] = Date.now();
        const def = MEDALS.find(m => m.id === id);
        if (def) unlockedNow.push(def);
      }
    };

    if (s.wins >= 1) grant('firstWin');
    if (s.kills >= 15) grant('aceKills');
    if ((s.unitWins.zaku2s || 0) >= 1) grant('redComet');
    if (matchRes && matchRes.victory && matchRes.mode !== 'training' && (matchRes.deaths || 0) === 0) grant('untouchable');
    if ((s.justGuards || 0) >= 3) grant('justGuard');
    if ((s.awakens || 0) >= 5) grant('awakenMaster');
    if ((s.maxCombo || 0) >= 3) grant('comboAce');
    if ((s.bestWave || 0) >= 5) grant('survival5');
    if (Object.keys(s.unitSorties || {}).length >= 6) grant('arsenal');
    if (global.StageCatalog && Object.keys(s.stageWins || {}).length >= global.StageCatalog.STAGES.length) grant('conqueror');

    if (unlockedNow.length > 0) save();
    return unlockedNow;
  }

  function recordCombatEvent(type, value) {
    const s = data.stats;
    if (type === 'justGuard') s.justGuards = (s.justGuards || 0) + 1;
    else if (type === 'awaken') s.awakens = (s.awakens || 0) + 1;
    else if (type === 'combo' && value > (s.maxCombo || 0)) s.maxCombo = value;
    else if (type === 'wave' && value > (s.bestWave || 0)) s.bestWave = value;
    const newly = evaluateMedals(null);
    save();
    return newly;
  }

  function recordMatchResult(res) {
    const prevRank = global.I18N.getRankForCP(data.cp).index;
    const s = data.stats;
    s.matches += 1;
    s.kills += res.kills || 0;
    s.deaths += res.deaths || 0;
    s.damageDealt += Math.round(res.damage || 0);
    s.unitSorties[res.unitId] = (s.unitSorties[res.unitId] || 0) + 1;

    if (res.victory) {
      s.wins += 1;
      s.winStreak += 1;
      if (s.winStreak > s.bestStreak) s.bestStreak = s.winStreak;
      s.unitWins[res.unitId] = (s.unitWins[res.unitId] || 0) + 1;
      s.stageWins[res.stageId] = (s.stageWins[res.stageId] || 0) + 1;
    } else if (res.mode !== 'training') {
      s.losses += 1;
      s.winStreak = 0;
    }

    if (res.wave && res.wave > s.bestWave) s.bestWave = res.wave;
    if (res.score && res.score > s.highScore) s.highScore = res.score;

    const newMedals = evaluateMedals(res);
    const medalBonus = newMedals.length * 100;
    const cpGain = Math.max(20, Math.round((res.score || 0) * 0.12 + (res.victory ? 120 : 40))) + medalBonus;
    data.cp += cpGain;
    save();

    const newRank = global.I18N.getRankForCP(data.cp);
    return {
      cpGain,
      promoted: newRank.index > prevRank,
      rankInfo: newRank,
      newMedals
    };
  }

  function exportJSON() {
    return JSON.stringify(data, null, 2);
  }

  function importJSON(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object' || !parsed.settings || !parsed.stats) {
        return false;
      }
      data = deepMerge(defaultData(), parsed);
      save();
      return true;
    } catch (e) {
      return false;
    }
  }

  function reset() {
    const lang = data.settings.lang;
    data = defaultData();
    data.settings.lang = lang;
    save();
    return data;
  }

  global.StorageManager = {
    MEDALS,
    load,
    save,
    get,
    updateSetting,
    updateSelection,
    setCallsign,
    recordCombatEvent,
    recordMatchResult,
    exportJSON,
    importJSON,
    reset
  };
})(window);
