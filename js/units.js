/* ==========================================================================
   STARSHIP TROOPERS — 10 Zeon-Inspired Mobile Suits (Realistic PBR Edition)
   Per-unit weathered military armor (albedo + bump + roughness maps),
   Zeon shield decals & stencils, gunmetal inner-frame, optical mono-eye lens
   ========================================================================== */
(function (global) {
  'use strict';

  const UNITS = [
    {
      id: 'zaku2f',
      code: 'MS-06F',
      stencil: '06F',
      chassis: 'zaku',
      cost: 200,
      name: { ja: 'ザク・ヴァンガード', en: 'ZAKU VANGUARD', zh: '扎古·先锋型' },
      role: { ja: '汎用標準機', en: 'ALL-ROUNDER', zh: '通用标准机' },
      desc: {
        ja: '公国軍の象徴たる傑作量産機。扱いやすいマシンガンとヒートホーク、クラッカーで堅実に戦う。',
        en: 'Iconic backbone of the Principality. Reliable 120mm machine gun, grenades, and Heat Hawk.',
        zh: '公国军象征性的经典量产机，凭借120mm机枪、手雷与热能斧稳健作战。'
      },
      colors: { primary: 0x527549, secondary: 0x2d4229, accent: 0x1e2420, trim: 0xd4a843, eye: 0xff2a6d, weapon: 0xff6b2b },
      stats: { hp: 520, moveSpeed: 17, boostSpeed: 31, boostCap: 100, boostRegen: 36, lockRange: 88, hover: false, ratingSpeed: 72, ratingFire: 70, ratingMelee: 70 },
      weapons: {
        main:    { name: { ja: '120mmザク・マシンガン', en: '120mm Machine Gun', zh: '120mm机枪' }, type: 'bullet', dmg: 18, speed: 128, ammo: 36, cooldown: 0.11, reload: 2.2, spread: 0.024, sfx: 'machineGun', color: 0xfde047 },
        sub:     { name: { ja: 'クラッカー投擲 (3連)', en: 'Cracker Grenade x3', zh: '三连装裂解手雷' }, type: 'bazooka', dmg: 55, speed: 66, ammo: 4, cooldown: 0.65, reload: 4.0, burst: 3, spread: 0.14, splash: 6.5, sfx: 'missile', color: 0xfb923c },
        melee:   { name: { ja: 'ヒート・ホーク連撃', en: 'Heat Hawk Combo', zh: '热能斧连斩' }, dmg: 68, range: 18, lunge: 42, hits: 3, color: 0xff5e1a },
        special: { name: { ja: 'ザク・バズーカ強襲', en: 'Heavy Bazooka Blast', zh: '重型火箭筒强袭' }, type: 'bazooka', dmg: 115, speed: 84, cooldown: 6.5, splash: 9.5, knockback: true, sfx: 'bazooka', color: 0xff4500 }
      }
    },
    {
      id: 'zaku2s',
      code: 'MS-06S',
      stencil: '06S',
      chassis: 'zaku_commander',
      cost: 300,
      name: { ja: 'クリムゾン・コメット', en: 'CRIMSON COMET', zh: '赤红彗星指挥官型' },
      role: { ja: '高機動エース機', en: 'HIGH-SPEED ACE', zh: '高机动王牌机' },
      desc: {
        ja: '指揮官用ブレードアンテナを戴く紅のカスタム機。圧倒的な推力と強襲キックで戦場を駆け抜ける。',
        en: 'Commander custom painted crimson red. Blistering vernier acceleration, Bazooka, and flying kick melee.',
        zh: '装备指挥官天线的深红特装机，以压倒性推力与飞踢格斗纵横战场。'
      },
      colors: { primary: 0xc22b2b, secondary: 0xde6e68, accent: 0x261d1e, trim: 0xf5d57a, eye: 0xff2a6d, weapon: 0xff3b5c },
      stats: { hp: 580, moveSpeed: 21.5, boostSpeed: 40, boostCap: 120, boostRegen: 44, lockRange: 96, hover: false, ratingSpeed: 96, ratingFire: 82, ratingMelee: 88 },
      weapons: {
        main:    { name: { ja: '指揮官用バズーカ', en: 'Commander Bazooka', zh: '指挥官火箭筒' }, type: 'bazooka', dmg: 76, speed: 94, ammo: 6, cooldown: 0.55, reload: 2.8, splash: 7.5, sfx: 'bazooka', color: 0xff7b29 },
        sub:     { name: { ja: '高速120mm連射', en: 'Rapid 120mm Burst', zh: '高速120mm连射' }, type: 'bullet', dmg: 16, speed: 138, ammo: 18, cooldown: 0.08, reload: 2.6, burst: 3, spread: 0.03, sfx: 'machineGun', color: 0xfef08a },
        melee:   { name: { ja: '彗星キック＆ヒートホーク', en: 'Comet Kick & Hawk', zh: '彗星飞踢&热能斧' }, dmg: 84, range: 22, lunge: 54, hits: 3, color: 0xff2a6d },
        special: { name: { ja: '3倍速バーニア突撃', en: '3x Speed Blitz Rush', zh: '三倍速喷射突袭' }, type: 'rush', dmg: 135, speed: 68, cooldown: 7.5, sfx: 'awaken', color: 0xff2a6d }
      }
    },
    {
      id: 'gouf',
      code: 'MS-07B',
      stencil: '07B',
      chassis: 'gouf',
      cost: 250,
      name: { ja: 'テンペスト・グフ', en: 'TEMPEST GOUF', zh: '暴风古夫' },
      role: { ja: '格闘特化機', en: 'MELEE DUELIST', zh: '白刃格斗特化机' },
      desc: {
        ja: '「ザクとは違うのだよ！」近接白兵戦に特化した蒼き決闘機。ヒートロッドで敵を痺れさせ斬り伏せる。',
        en: 'No ordinary grunt! Close-quarters duelist armed with Finger Vulcans, stun Heat Rod, and Heat Saber.',
        zh: '绝非扎古可比！专为近身白刃战打造的深蓝决斗机，配备电击热能鞭与热能剑。'
      },
      colors: { primary: 0x2a61bd, secondary: 0x173770, accent: 0x1d2430, trim: 0xf59e0b, eye: 0xff2a6d, weapon: 0xff8c1a },
      stats: { hp: 560, moveSpeed: 19, boostSpeed: 35, boostCap: 110, boostRegen: 40, lockRange: 80, hover: false, ratingSpeed: 84, ratingFire: 64, ratingMelee: 96 },
      weapons: {
        main:    { name: { ja: '5連装フィンガーバルカン', en: '5-Barrel Finger Vulcan', zh: '五联装手指火神炮' }, type: 'bullet', dmg: 15, speed: 122, ammo: 40, cooldown: 0.09, reload: 2.0, spread: 0.04, sfx: 'machineGun', color: 0x93c5fd },
        sub:     { name: { ja: '電撃ヒート・ロッド', en: 'Electric Heat Rod', zh: '电击热能鞭' }, type: 'heatRod', dmg: 64, speed: 118, ammo: 3, cooldown: 0.9, reload: 3.5, stun: 1.1, sfx: 'beam', color: 0x38bdf8 },
        melee:   { name: { ja: 'ヒート・サーベル乱舞', en: 'Heat Saber Flurry', zh: '热能军刀乱舞' }, dmg: 92, range: 24, lunge: 52, hits: 3, color: 0xff9e1b },
        special: { name: { ja: '蒼嵐チャージ斬撃', en: 'Azure Storm Slash', zh: '苍岚蓄力斩击' }, type: 'rush', dmg: 148, speed: 64, cooldown: 7.0, sfx: 'meleeSwing', color: 0x60a5fa }
      }
    },
    {
      id: 'dom',
      code: 'MS-09',
      stencil: '09',
      chassis: 'dom',
      cost: 300,
      name: { ja: 'ファントム・ドム', en: 'PHANTOM DOM', zh: '幻影大魔' },
      role: { ja: '重装甲ホバー機', en: 'HOVER ARTILLERY', zh: '重装气垫炮击机' },
      desc: {
        ja: '熱核ホバーで戦場を滑走する重モビルスーツ。ジャイアントバズと拡散ビーム砲で敵陣を崩す。',
        en: 'Glides effortlessly on thermonuclear hover jets. Dominates mid-range with Giant Bazooka & Flash Beam.',
        zh: '依靠热核气垫高速滑行的重型MS，用巨型火箭筒与胸部扩散光束击溃敌阵。'
      },
      colors: { primary: 0x5c408a, secondary: 0x221d2b, accent: 0xc92c2c, trim: 0xd4a843, eye: 0xff2a6d, weapon: 0x38bdf8 },
      stats: { hp: 640, moveSpeed: 22.5, boostSpeed: 37, boostCap: 112, boostRegen: 38, lockRange: 96, hover: true, ratingSpeed: 88, ratingFire: 88, ratingMelee: 76 },
      weapons: {
        main:    { name: { ja: 'ジャイアント・バズ', en: 'Giant Bazooka', zh: '巨型火箭筒' }, type: 'bazooka', dmg: 88, speed: 90, ammo: 6, cooldown: 0.65, reload: 3.0, splash: 9.0, sfx: 'bazooka', color: 0xf97316 },
        sub:     { name: { ja: '胸部拡散ビーム砲', en: 'Chest Flash Beam', zh: '胸部扩散闪光炮' }, type: 'flash', dmg: 42, speed: 145, ammo: 3, cooldown: 1.0, reload: 4.5, stun: 1.25, sfx: 'beam', color: 0xfef08a },
        melee:   { name: { ja: 'ヒートサーベル突撃', en: 'Hover Saber Thrust', zh: '气垫军刀突刺' }, dmg: 76, range: 21, lunge: 48, hits: 2, color: 0x38bdf8 },
        special: { name: { ja: 'ジェットストリーム砲撃', en: 'Jet Stream Barrage', zh: '喷射气流连射' }, type: 'bazooka', dmg: 65, speed: 96, burst: 3, spread: 0.08, splash: 8.5, cooldown: 7.5, sfx: 'bazooka', color: 0xc084fc }
      }
    },
    {
      id: 'zgok',
      code: 'MSM-07',
      stencil: 'M07',
      chassis: 'zgok',
      cost: 250,
      name: { ja: 'クラーケン・ズゴック', en: 'KRAKEN Z\'GOK', zh: '海妖魔蟹' },
      role: { ja: '水陸両用格闘機', en: 'AMPHIBIOUS BRAWLER', zh: '水陆两用格斗机' },
      desc: {
        ja: '掌部メガ粒子砲と巨大なアイアンネイルを備えた水陸両用MS。近〜中距離の連撃が強力。',
        en: 'Amphibious assault MS equipped with palm Mega Particle Beams, dorsal missiles, and massive Iron Claws.',
        zh: '装备手掌米加粒子炮与巨大铁爪的水陆两用MS，近中距离爆发力惊人。'
      },
      colors: { primary: 0x427c9e, secondary: 0x204057, accent: 0xe04848, trim: 0xe2e8f0, eye: 0xff2a6d, weapon: 0xf43f5e },
      stats: { hp: 570, moveSpeed: 19.5, boostSpeed: 34, boostCap: 108, boostRegen: 42, lockRange: 86, hover: false, ratingSpeed: 82, ratingFire: 78, ratingMelee: 92 },
      weapons: {
        main:    { name: { ja: '腕部メガ粒子砲', en: 'Palm Mega Particle Beam', zh: '腕部米加粒子炮' }, type: 'beam', dmg: 52, speed: 148, ammo: 8, cooldown: 0.36, reload: 2.8, sfx: 'beam', color: 0xf43f5e },
        sub:     { name: { ja: '頭部6連装ミサイル', en: 'Head 6-Tube Missiles', zh: '头部六联装导弹' }, type: 'missile', dmg: 20, speed: 80, ammo: 4, burst: 6, spread: 0.18, cooldown: 0.85, reload: 3.8, splash: 5.5, sfx: 'missile', color: 0x38bdf8 },
        melee:   { name: { ja: 'アイアンネイル連撃', en: 'Iron Claw Rend', zh: '钢铁巨爪连击' }, dmg: 88, range: 22, lunge: 48, hits: 3, color: 0xf43f5e },
        special: { name: { ja: 'ハイドロジェット突貫', en: 'Hydro-Jet Claw Charge', zh: '水压喷射穿刺' }, type: 'rush', dmg: 142, speed: 62, cooldown: 7.0, sfx: 'meleeHit', color: 0x38bdf8 }
      }
    },
    {
      id: 'acguy',
      code: 'MSM-04',
      stencil: 'M04',
      chassis: 'acguy',
      cost: 200,
      name: { ja: 'ベヒーモス・アッガイ', en: 'BEHEMOTH ACGUY', zh: '巨兽亚凯' },
      role: { ja: '隠密援護機', en: 'STEALTH SUPPORT', zh: '隐蔽侦察援护机' },
      desc: {
        ja: '低コストながら多彩な武装とステルス迷彩を備える隠密水陸両用機。味方援護と奇襲に最適。',
        en: 'Low-cost amphibious stealth unit with optical jammer cloak, rapid vulcans, and 6-tube rocket pods.',
        zh: '低成本高性价比的隐秘水陆两用机，擅长光学迷彩隐身、六联火箭齐射与奇袭援护。'
      },
      colors: { primary: 0x917050, secondary: 0x543f2b, accent: 0xc9a882, trim: 0xfacc15, eye: 0xff2a6d, weapon: 0xfacc15 },
      stats: { hp: 490, moveSpeed: 18, boostSpeed: 32, boostCap: 115, boostRegen: 46, lockRange: 84, hover: false, ratingSpeed: 78, ratingFire: 72, ratingMelee: 72 },
      weapons: {
        main:    { name: { ja: '腕部バルカン＆ビーム', en: 'Arm Vulcan & Beam', zh: '腕部机炮与光束' }, type: 'bullet', dmg: 20, speed: 128, ammo: 32, cooldown: 0.12, reload: 2.0, spread: 0.028, sfx: 'machineGun', color: 0xfde047 },
        sub:     { name: { ja: '6連装ロケット弾幕', en: '6-Tube Rocket Salvo', zh: '六联装火箭弹幕' }, type: 'missile', dmg: 21, speed: 76, ammo: 4, burst: 6, spread: 0.21, cooldown: 0.9, reload: 3.6, splash: 6.0, sfx: 'missile', color: 0xfb923c },
        melee:   { name: { ja: 'ローリングクロー', en: 'Rolling Claw Smash', zh: '翻滚巨爪拍击' }, dmg: 70, range: 20, lunge: 44, hits: 2, color: 0xfacc15 },
        special: { name: { ja: 'ステルス・ジャマー迷彩', en: 'Stealth Jammer Cloak', zh: '光学隐身干扰' }, type: 'cloak', dmg: 0, duration: 5.0, cooldown: 9.0, sfx: 'monoEye', color: 0x4ade80 }
      }
    },
    {
      id: 'gelgoog',
      code: 'MS-14A',
      stencil: '14A',
      chassis: 'gelgoog',
      cost: 350,
      name: { ja: 'ヴァルキリー・ゲルググ', en: 'VALKYRIE GELGOOG', zh: '女武神勇士' },
      role: { ja: '高出力万能エース', en: 'ELITE ALL-ROUNDER', zh: '高出力全能王牌' },
      desc: {
        ja: '公国軍初のビームライフル標準装備機。ツインビームナギナタと高耐久装甲で全距離を制圧する。',
        en: 'Principality\'s premier beam-armed ace MS. High-output Beam Rifle and Twin Beam Naginata dominate all ranges.',
        zh: '公国军首款标配光束步枪的高性能名机，兼具双头光束薙刀与重装甲。'
      },
      colors: { primary: 0x6b8c72, secondary: 0x33423a, accent: 0xdcb24d, trim: 0xf5d57a, eye: 0xff2a6d, weapon: 0xfacc15 },
      stats: { hp: 650, moveSpeed: 20, boostSpeed: 36, boostCap: 118, boostRegen: 41, lockRange: 105, hover: false, ratingSpeed: 86, ratingFire: 92, ratingMelee: 88 },
      weapons: {
        main:    { name: { ja: '高出力ビーム・ライフル', en: 'High-Output Beam Rifle', zh: '高出力光束步枪' }, type: 'beam', dmg: 68, speed: 168, ammo: 8, cooldown: 0.42, reload: 2.6, sfx: 'beam', color: 0xfef08a },
        sub:     { name: { ja: 'ツインナギナタ投擲', en: 'Spinning Naginata Throw', zh: '光束薙刀回旋投掷' }, type: 'beam', dmg: 85, speed: 108, ammo: 3, cooldown: 0.85, reload: 3.8, splash: 6.5, sfx: 'meleeSwing', color: 0xfacc15 },
        melee:   { name: { ja: 'ビーム・ナギナタ旋風', en: 'Twin Naginata Whirlwind', zh: '光束薙刀旋风斩' }, dmg: 88, range: 23, lunge: 48, hits: 3, color: 0xfef08a },
        special: { name: { ja: 'フルチャージ照射ビーム', en: 'Max-Output Mega Shot', zh: '全功率蓄力光束炮' }, type: 'megaBeam', dmg: 155, speed: 215, cooldown: 7.5, splash: 8.0, sfx: 'megaBeam', color: 0xfde047 }
      }
    },
    {
      id: 'kampfer',
      code: 'MS-18E',
      stencil: '18E',
      chassis: 'kampfer',
      cost: 350,
      name: { ja: 'ブリッツ・ケンプファー', en: 'BLITZKRIEG KÄMPFER', zh: '闪电战京宝梵' },
      role: { ja: '超火力強襲機', en: 'HEAVY ASSAULT', zh: '超火力强袭机' },
      desc: {
        ja: '装甲を削ぎ落とし全身にバーニアと実弾重火器を満載した強襲機。一瞬の弾幕で敵を粉砕する。',
        en: 'Stripped-down speed demon loaded with Twin Bazookas, Scatter Shotgun, and Chain Mines.',
        zh: '舍弃厚重装甲、全身装满推进器与实弹重火力的强袭机，瞬间弹幕足以粉碎强敌。'
      },
      colors: { primary: 0x205aa0, secondary: 0x132f57, accent: 0xfacc15, trim: 0xfde047, eye: 0xff2a6d, weapon: 0xf97316 },
      stats: { hp: 500, moveSpeed: 23, boostSpeed: 42, boostCap: 125, boostRegen: 46, lockRange: 94, hover: true, ratingSpeed: 98, ratingFire: 96, ratingMelee: 84 },
      weapons: {
        main:    { name: { ja: '二連装ジャイアント・バズ', en: 'Twin Giant Bazooka', zh: '双联装巨型火箭筒' }, type: 'bazooka', dmg: 52, speed: 94, ammo: 6, burst: 2, spread: 0.05, cooldown: 0.62, reload: 3.0, splash: 7.5, sfx: 'bazooka', color: 0xf97316 },
        sub:     { name: { ja: '専用ショットガン散弾', en: 'Heavy Scatter Shotgun', zh: '专用重型霰弹枪' }, type: 'shotgun', dmg: 18, speed: 125, ammo: 5, burst: 6, spread: 0.16, cooldown: 0.55, reload: 3.2, stun: 0.5, sfx: 'bazooka', color: 0xfef08a },
        melee:   { name: { ja: 'ツインビームサーベル', en: 'Twin Beam Saber Blitz', zh: '双持光束军刀连斩' }, dmg: 84, range: 22, lunge: 52, hits: 3, color: 0xfacc15 },
        special: { name: { ja: 'チェーンマイン爆破突撃', en: 'Chain-Mine Demolition', zh: '链式地雷爆破突袭' }, type: 'bazooka', dmg: 165, speed: 100, splash: 13.0, cooldown: 8.0, knockback: true, sfx: 'explosion', color: 0xef4444 }
      }
    },
    {
      id: 'gyan',
      code: 'YMS-15',
      stencil: 'Y15',
      chassis: 'gyan',
      cost: 300,
      name: { ja: 'パラディン・ギャン', en: 'PALADIN GYAN', zh: '圣骑士强人' },
      role: { ja: '騎士道白兵機', en: 'KNIGHT FENCER', zh: '骑士白刃专精机' },
      desc: {
        ja: '西洋甲冑の如きフォルムと大型ミサイルシールドを誇る白兵戦機。ビームサーベルの連続突きは圧巻。',
        en: 'Chivalric melee specialist wielding a Needle Missile Shield, floating Hide Bombs, and rapid Beam Rapier.',
        zh: '宛如中世纪骑士铠甲的格斗特化机，拥有导弹圆盾、浮游机雷与高速光束刺剑。'
      },
      colors: { primary: 0x6786ad, secondary: 0x9cb3cf, accent: 0xdcb24d, trim: 0xf5d57a, eye: 0xff2a6d, weapon: 0xfde047 },
      stats: { hp: 600, moveSpeed: 20, boostSpeed: 36, boostCap: 112, boostRegen: 42, lockRange: 84, hover: false, ratingSpeed: 85, ratingFire: 72, ratingMelee: 98 },
      weapons: {
        main:    { name: { ja: 'シールド・ニードルミサイル', en: 'Shield Needle Missiles', zh: '圆盾针刺导弹' }, type: 'missile', dmg: 22, speed: 108, ammo: 18, burst: 3, spread: 0.08, cooldown: 0.34, reload: 2.5, splash: 4.0, sfx: 'missile', color: 0xfef08a },
        sub:     { name: { ja: 'ハイドボンブ機雷散布', en: 'Hide-Bomb Space Mines', zh: '浮游隐蔽机雷群' }, type: 'mine', dmg: 78, speed: 32, ammo: 4, burst: 3, spread: 0.32, cooldown: 0.85, reload: 4.2, splash: 9.0, sfx: 'missile', color: 0xf43f5e },
        melee:   { name: { ja: '騎士連続突きコンボ', en: 'Rapid Rapier 4-Thrust', zh: '骑士光束疾刺连击' }, dmg: 98, range: 24, lunge: 54, hits: 4, color: 0xfef08a },
        special: { name: { ja: 'シールド突進・必殺突き', en: 'Paladin Shield Lance', zh: '圣盾冲锋必杀穿刺' }, type: 'rush', dmg: 155, speed: 66, cooldown: 7.2, sfx: 'beam', color: 0xfacc15 }
      }
    },
    {
      id: 'zeong',
      code: 'MSN-02',
      stencil: 'N02',
      chassis: 'zeong',
      cost: 400,
      name: { ja: 'ソブリン・ジオング', en: 'SOVEREIGN ZEONG', zh: '霸主吉翁号' },
      role: { ja: 'NT専用決戦機', en: 'NEWTYPE PROTOTYPE', zh: '新人类决战试作机' },
      desc: {
        ja: '「足など飾りです！」全身にメガ粒子砲と有線オールレンジ攻撃を搭載した公国軍最強の決戦兵器。',
        en: 'Legs are just for show! Floating Newtype powerhouse with 10-barrel finger beams & wire-guided all-range bits.',
        zh: '“脚只是装饰品！”全身搭载十联装手指米加粒子炮与有线全方位攻击的公国最强决战兵器。'
      },
      colors: { primary: 0x647387, secondary: 0x2d3a4d, accent: 0xdcb24d, trim: 0xf5d57a, eye: 0xff2a6d, weapon: 0xfacc15 },
      stats: { hp: 740, moveSpeed: 20.5, boostSpeed: 37, boostCap: 135, boostRegen: 44, lockRange: 118, hover: true, ratingSpeed: 88, ratingFire: 100, ratingMelee: 78 },
      weapons: {
        main:    { name: { ja: '5連装メガ粒子砲 (両腕)', en: 'Twin 5-Finger Mega Beams', zh: '双手十联装米加粒子炮' }, type: 'beam', dmg: 38, speed: 162, ammo: 10, burst: 2, spread: 0.045, cooldown: 0.36, reload: 2.7, sfx: 'beam', color: 0xfacc15 },
        sub:     { name: { ja: '有線サイコミュ・オールレンジ', en: 'Wire-Guided All-Range Bits', zh: '有线赛可缪全方位攻击' }, type: 'wireBit', dmg: 52, speed: 122, ammo: 4, burst: 2, cooldown: 0.9, reload: 4.0, sfx: 'megaBeam', color: 0xff2a6d },
        melee:   { name: { ja: 'メガ粒子薙ぎ払い＆体当たり', en: 'Thruster Ram & Beam Sweep', zh: '推进器撞击与光束横扫' }, dmg: 82, range: 20, lunge: 46, hits: 2, color: 0xff2a6d },
        special: { name: { ja: '腰部・頭部メガ粒子一斉照射', en: 'Full Mega-Particle Barrage', zh: '腰部与头部全弹照射' }, type: 'megaBeam', dmg: 175, speed: 205, burst: 3, spread: 0.06, splash: 9.5, cooldown: 8.5, sfx: 'megaBeam', color: 0xffd166 }
      }
    },
    {
      id: 'zakucannon',
      code: 'MS-06K',
      stencil: '06K',
      chassis: 'zaku_cannon',
      cost: 200,
      name: { ja: 'バスティオン・ザクキャノン', en: 'BASTION ZAKU CANNON', zh: '堡垒扎古加农' },
      role: { ja: '長距離砲撃支援', en: 'FIRE SUPPORT', zh: '远程炮击支援机' },
      desc: {
        ja: '右肩に180mm大口径キャノンと腰部ビッグガンを備えた砲撃支援型ザク。中〜遠距離の制圧力が抜群。',
        en: 'Artillery support variant with shoulder 180mm Cannon and twin waist missile pods for relentless suppression.',
        zh: '右肩搭载180mm大口径加农炮与腰部导弹舱的炮击支援型扎古，中远距离火力压制出众。'
      },
      colors: { primary: 0xa68a5b, secondary: 0x594d3a, accent: 0x2a3326, trim: 0xd97706, eye: 0xff2a6d, weapon: 0xf97316 },
      stats: { hp: 550, moveSpeed: 16, boostSpeed: 29, boostCap: 100, boostRegen: 38, lockRange: 112, hover: false, ratingSpeed: 66, ratingFire: 90, ratingMelee: 60 },
      weapons: {
        main:    { name: { ja: '肩部180mmキャノン砲', en: 'Shoulder 180mm Cannon', zh: '肩部180mm加农炮' }, type: 'bazooka', dmg: 82, speed: 112, ammo: 6, cooldown: 0.62, reload: 2.8, splash: 8.0, sfx: 'bazooka', color: 0xf97316 },
        sub:     { name: { ja: 'ビッグガン連装ミサイル', en: 'Big-Gun Twin Missiles', zh: '双联重型导弹舱' }, type: 'missile', dmg: 26, speed: 84, ammo: 4, burst: 4, spread: 0.14, cooldown: 0.85, reload: 3.6, splash: 6.0, sfx: 'missile', color: 0xfde047 },
        melee:   { name: { ja: 'ヒート・ホーク迎撃', en: 'Defensive Heat Hawk', zh: '防卫热能斧' }, dmg: 60, range: 17, lunge: 38, hits: 2, color: 0xff6b2b },
        special: { name: { ja: '180mm榴弾3連斉射', en: '180mm Triple Barrage', zh: '180mm榴弹三连齐射' }, type: 'bazooka', dmg: 68, speed: 105, burst: 3, spread: 0.09, splash: 9.5, cooldown: 7.2, knockback: true, sfx: 'bazooka', color: 0xef4444 }
      }
    },
    {
      id: 'jager',
      code: 'MS-14Jg',
      stencil: '14J',
      chassis: 'jager',
      cost: 350,
      name: { ja: 'イェーガー・スナイパー', en: 'CRIMSON JÄGER', zh: '绯红猎兵狙击型' },
      role: { ja: '精密狙撃エース', en: 'BEAM SNIPER ACE', zh: '精密狙击王牌机' },
      desc: {
        ja: '超高速ビーム・マシンガンと精密長距離狙撃砲を備えた統合整備計画の傑作狙撃機。',
        en: 'Masterwork high-mobility sniper MS armed with rapid Beam Machine Gun and high-velocity piercing sniper shot.',
        zh: '统合整备计划打造的杰作高机动狙击机，配备高速光束机枪与超远程精密狙击炮。'
      },
      colors: { primary: 0x8f2436, secondary: 0x7a7670, accent: 0x262124, trim: 0xf5d57a, eye: 0xff2a6d, weapon: 0x38bdf8 },
      stats: { hp: 610, moveSpeed: 21, boostSpeed: 38.5, boostCap: 122, boostRegen: 44, lockRange: 124, hover: false, ratingSpeed: 92, ratingFire: 98, ratingMelee: 78 },
      weapons: {
        main:    { name: { ja: 'ビーム・マシンガン(3点射)', en: 'Beam Machine Gun (3-Burst)', zh: '光束机枪(三连点射)' }, type: 'beam', dmg: 26, speed: 178, ammo: 12, burst: 3, spread: 0.02, cooldown: 0.42, reload: 2.6, sfx: 'beam', color: 0x38bdf8 },
        sub:     { name: { ja: '腕部スポットガン連射', en: 'Wrist Spot-Beam Rapid', zh: '腕部光束点射炮' }, type: 'beam', dmg: 22, speed: 155, ammo: 6, burst: 2, spread: 0.03, cooldown: 0.3, reload: 3.0, sfx: 'beam', color: 0x7dd3fc },
        melee:   { name: { ja: '精密サーベルカウンター', en: 'Precision Saber Slash', zh: '精密光束军刀反击' }, dmg: 76, range: 21, lunge: 48, hits: 3, color: 0x38bdf8 },
        special: { name: { ja: '超長距離狙撃メガビーム', en: 'Hyper-Velocity Sniper Shot', zh: '超远程狙击穿甲光束' }, type: 'megaBeam', dmg: 168, speed: 265, cooldown: 7.4, splash: 6.5, knockback: true, sfx: 'sniperBeam', color: 0x38bdf8 }
      }
    }
  ];

  function getUnitById(id) {
    return UNITS.find(u => u.id === id) || UNITS[0];
  }

  // =========================================================================
  // REAL-GRADE PROCEDURAL MECHA PBR TEXTURE ENGINE (Albedo + Bump + Roughness)
  // =========================================================================
  const texCache = {};

  function hexToRgb(hex) {
    return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  }
  function rgbStr(r, g, b, a) {
    const cr = Math.max(0, Math.min(255, r | 0));
    const cg = Math.max(0, Math.min(255, g | 0));
    const cb = Math.max(0, Math.min(255, b | 0));
    return a !== undefined ? `rgba(${cr},${cg},${cb},${a})` : `rgb(${cr},${cg},${cb})`;
  }
  function seededRng(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return () => {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wrapSharedTex(canvas, repX, repY) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repX || repY) tex.repeat.set(repX || 1, repY || 1);
    tex.userData = { shared: true };
    return tex;
  }

  // 1. Real-Grade Painted Military Armor PBR (two-tone subpanels, edge chipping, grime, rivets)
  function getMechaArmorPBR(unitDef, roleTag, baseHex) {
    const key = `armor_${unitDef.id}_${roleTag}_${baseHex}`;
    if (texCache[key]) return texCache[key];

    const s = 192;
    const rng = seededRng(key);
    const [br, bg, bb] = hexToRgb(baseHex);
    const [tr, tg, tb] = hexToRgb(unitDef.colors.trim || 0xd4a843);

    const colC = document.createElement('canvas'); colC.width = s; colC.height = s;
    const cCtx = colC.getContext('2d');
    const bmpC = document.createElement('canvas'); bmpC.width = s; bmpC.height = s;
    const bCtx = bmpC.getContext('2d');
    const rghC = document.createElement('canvas'); rghC.width = s; rghC.height = s;
    const rCtx = rghC.getContext('2d');

    // Base military satin paint coat
    cCtx.fillStyle = rgbStr(br, bg, bb);
    cCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = 'rgb(145,145,145)';
    bCtx.fillRect(0, 0, s, s);
    rCtx.fillStyle = 'rgb(138,138,138)'; // semi-matte military paint
    rCtx.fillRect(0, 0, s, s);

    // RG-style two-tone sub-panel shade blocks
    const subPanels = [
      [8, 8, 84, 78, 1.09],
      [98, 8, 86, 78, 0.92],
      [8, 94, 56, 90, 0.94],
      [70, 94, 114, 90, 1.06]
    ];
    subPanels.forEach(([px, py, pw, ph, mult]) => {
      cCtx.fillStyle = rgbStr(br * mult, bg * mult, bb * mult);
      cCtx.fillRect(px, py, pw, ph);
      // Slight elevation per armor plate in bump map
      bCtx.fillStyle = mult > 1 ? 'rgb(168,168,168)' : 'rgb(132,132,132)';
      bCtx.fillRect(px, py, pw, ph);
    });

    // Subtle amphibious mottled camouflage for Acguy / Z'Gok
    if (unitDef.chassis === 'acguy' || unitDef.chassis === 'zgok') {
      for (let i = 0; i < 24; i++) {
        const cx = rng() * s, cy = rng() * s, rx = 12 + rng() * 24, ry = 8 + rng() * 18;
        cCtx.fillStyle = i % 2 === 0 ? rgbStr(br * 0.82, bg * 0.82, bb * 0.82, 0.35) : rgbStr(br * 1.15, bg * 1.15, bb * 1.15, 0.25);
        cCtx.beginPath(); cCtx.ellipse(cx, cy, rx, ry, rng() * 3, 0, Math.PI * 2); cCtx.fill();
      }
    }

    // Brushed metallic micro-grain & subtle combat soot streaks
    for (let i = 0; i < 220; i++) {
      const y = rng() * s;
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
      cCtx.fillRect(0, y, s, 1.2);
    }
    for (let i = 0; i < 10; i++) {
      const sx = rng() * s, sy = rng() * s * 0.6;
      const g = cCtx.createLinearGradient(sx, sy, sx, sy + 42);
      g.addColorStop(0, 'rgba(15,18,16,0.22)');
      g.addColorStop(1, 'rgba(15,18,16,0)');
      cCtx.fillStyle = g;
      cCtx.fillRect(sx - 3, sy, 6, 42);
    }

    // Deep recessed panel seams + metallic edge highlight + oily seam roughness
    cCtx.strokeStyle = 'rgba(10,12,12,0.68)';
    bCtx.strokeStyle = 'rgb(22,22,22)';
    rCtx.strokeStyle = 'rgb(215,215,215)';
    cCtx.lineWidth = 2.2; bCtx.lineWidth = 2.8; rCtx.lineWidth = 3;
    subPanels.forEach(([px, py, pw, ph]) => {
      cCtx.strokeRect(px, py, pw, ph);
      bCtx.strokeRect(px, py, pw, ph);
      rCtx.strokeRect(px, py, pw, ph);

      // Chipped bare-steel edge wear highlights along top/left armor bevels!
      cCtx.strokeStyle = 'rgba(220,230,238,0.28)';
      rCtx.strokeStyle = 'rgb(52,52,52)'; // shiny exposed metal along chipped edges
      cCtx.lineWidth = 1.2; rCtx.lineWidth = 1.5;
      cCtx.beginPath(); cCtx.moveTo(px + 2, py + 2); cCtx.lineTo(px + pw - 2, py + 2); cCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(px + 2, py + 2); rCtx.lineTo(px + pw - 2, py + 2); rCtx.stroke();
      cCtx.strokeStyle = 'rgba(10,12,12,0.68)';
      rCtx.strokeStyle = 'rgb(215,215,215)';
      cCtx.lineWidth = 2.2; rCtx.lineWidth = 3;
    });

    // Combat micro-scratches exposing bright bare titanium/steel underneath
    for (let i = 0; i < 16; i++) {
      const x1 = rng() * s, y1 = rng() * s;
      const len = 6 + rng() * 16;
      const ang = rng() * Math.PI * 2;
      const x2 = x1 + Math.cos(ang) * len, y2 = y1 + Math.sin(ang) * len;
      cCtx.strokeStyle = 'rgba(205,215,222,0.42)';
      bCtx.strokeStyle = 'rgb(55,55,55)';
      rCtx.strokeStyle = 'rgb(45,45,45)';
      cCtx.lineWidth = 1; bCtx.lineWidth = 1.2; rCtx.lineWidth = 1.4;
      cCtx.beginPath(); cCtx.moveTo(x1, y1); cCtx.lineTo(x2, y2); cCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(x1, y1); bCtx.lineTo(x2, y2); bCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x1, y1); rCtx.lineTo(x2, y2); rCtx.stroke();
    }

    // Mechanical Armor Rivets & Recessed Maintenance Screws
    const rivets = [
      [16, 16], [84, 16], [16, 78], [84, 78],
      [106, 16], [176, 16], [106, 78], [176, 78],
      [16, 102], [56, 102], [78, 102], [176, 102], [78, 176], [176, 176]
    ];
    rivets.forEach(([rx, ry]) => {
      cCtx.fillStyle = 'rgba(0,0,0,0.48)';
      cCtx.beginPath(); cCtx.arc(rx, ry, 2.4, 0, Math.PI * 2); cCtx.fill();
      cCtx.fillStyle = 'rgba(255,255,255,0.22)';
      cCtx.beginPath(); cCtx.arc(rx - 0.6, ry - 0.6, 1.0, 0, Math.PI * 2); cCtx.fill();
      bCtx.fillStyle = 'rgb(225,225,225)';
      bCtx.beginPath(); bCtx.arc(rx, ry, 2.4, 0, Math.PI * 2); bCtx.fill();
    });

    // Subtle military caution stencil mark on one sub-panel
    cCtx.fillStyle = rgbStr(tr, tg, tb, 0.72);
    cCtx.fillRect(108, 164, 24, 4);
    cCtx.fillRect(136, 164, 8, 4);

    const pbr = {
      map: wrapSharedTex(colC, 1, 1),
      bumpMap: wrapSharedTex(bmpC, 1, 1),
      roughnessMap: wrapSharedTex(rghC, 1, 1)
    };
    texCache[key] = pbr;
    return pbr;
  }

  // 2. Zeon Shield Emblem, Caution Stripes, Unit Stencil & Battle Damage Texture
  function getShieldDecalPBR(unitDef, baseHex) {
    const key = `shield_${unitDef.id}`;
    if (texCache[key]) return texCache[key];

    const s = 192;
    const rng = seededRng(key);
    const [br, bg, bb] = hexToRgb(baseHex);
    const [tr, tg, tb] = hexToRgb(unitDef.colors.trim || 0xd4a843);

    const colC = document.createElement('canvas'); colC.width = s; colC.height = s;
    const cCtx = colC.getContext('2d');
    const bmpC = document.createElement('canvas'); bmpC.width = s; bmpC.height = s;
    const bCtx = bmpC.getContext('2d');

    cCtx.fillStyle = rgbStr(br, bg, bb);
    cCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = 'rgb(148,148,148)';
    bCtx.fillRect(0, 0, s, s);

    // Armored perimeter border frame
    cCtx.strokeStyle = rgbStr(br * 0.6, bg * 0.6, bb * 0.6);
    cCtx.lineWidth = 10;
    cCtx.strokeRect(5, 5, s - 10, s - 10);
    bCtx.strokeStyle = 'rgb(210,210,210)';
    bCtx.lineWidth = 10;
    bCtx.strokeRect(5, 5, s - 10, s - 10);

    // Diagonal tactical stripe band
    cCtx.fillStyle = rgbStr(tr, tg, tb, 0.85);
    cCtx.fillRect(12, 26, s - 24, 14);
    cCtx.fillStyle = 'rgba(18,22,20,0.75)';
    cCtx.fillRect(12, 42, s - 24, 4);

    // Zeon-inspired Imperial Crest silhouette in center of shield!
    cCtx.save();
    cCtx.translate(s / 2, s * 0.56);
    cCtx.fillStyle = rgbStr(tr, tg, tb, 0.92);
    cCtx.beginPath();
    cCtx.moveTo(0, -34);
    cCtx.lineTo(12, -10);
    cCtx.lineTo(36, -12);
    cCtx.lineTo(18, 6);
    cCtx.lineTo(28, 34);
    cCtx.lineTo(0, 18);
    cCtx.lineTo(-28, 34);
    cCtx.lineTo(-18, 6);
    cCtx.lineTo(-36, -12);
    cCtx.lineTo(-12, -10);
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();

    // Unit Stencil Code (e.g. "06F", "06S", "14A")
    if (cCtx.fillText) {
      cCtx.fillStyle = 'rgba(240,246,242,0.88)';
      cCtx.font = 'bold 24px monospace';
      cCtx.fillText(unitDef.stencil || unitDef.code, 22, s - 18);
    }

    // Bullet ricochet gouges & beam scorch marks on the shield face!
    for (let i = 0; i < 8; i++) {
      const gx = 20 + rng() * (s - 40);
      const gy = 20 + rng() * (s - 40);
      const len = 14 + rng() * 26;
      const ang = -0.6 + rng() * 1.2;
      cCtx.strokeStyle = 'rgba(15,15,18,0.65)';
      cCtx.lineWidth = 4;
      cCtx.beginPath(); cCtx.moveTo(gx, gy); cCtx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len); cCtx.stroke();
      cCtx.strokeStyle = 'rgba(215,225,235,0.7)';
      cCtx.lineWidth = 1.4;
      cCtx.beginPath(); cCtx.moveTo(gx, gy); cCtx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len); cCtx.stroke();

      bCtx.strokeStyle = 'rgb(28,28,28)';
      bCtx.lineWidth = 3.5;
      bCtx.beginPath(); bCtx.moveTo(gx, gy); bCtx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len); bCtx.stroke();
    }

    const pbr = {
      map: wrapSharedTex(colC, 1, 1),
      bumpMap: wrapSharedTex(bmpC, 1, 1)
    };
    texCache[key] = pbr;
    return pbr;
  }

  // 3. Heavy Gunmetal Mechanical Inner-Frame, Pistons & Weapon Steel PBR
  function getGunmetalFramePBR() {
    const key = 'gunmetal_frame';
    if (texCache[key]) return texCache[key];

    const s = 128;
    const colC = document.createElement('canvas'); colC.width = s; colC.height = s;
    const cCtx = colC.getContext('2d');
    const bmpC = document.createElement('canvas'); bmpC.width = s; bmpC.height = s;
    const bCtx = bmpC.getContext('2d');

    cCtx.fillStyle = '#252a30';
    cCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, s, s);

    // Ribbed hydraulic vents & industrial steel machining grooves
    for (let y = 4; y < s; y += 12) {
      cCtx.fillStyle = 'rgba(10,12,16,0.65)';
      cCtx.fillRect(0, y, s, 4);
      cCtx.fillStyle = 'rgba(180,195,210,0.18)';
      cCtx.fillRect(0, y + 4, s, 2);
      bCtx.fillStyle = 'rgb(40,40,40)';
      bCtx.fillRect(0, y, s, 4);
      bCtx.fillStyle = 'rgb(215,215,215)';
      bCtx.fillRect(0, y + 4, s, 3);
    }
    // Cross reinforcement rib + hex bolts
    cCtx.fillStyle = '#333b44';
    cCtx.fillRect(s * 0.44, 0, s * 0.12, s);
    bCtx.fillStyle = 'rgb(220,220,220)';
    bCtx.fillRect(s * 0.44, 0, s * 0.12, s);

    const pbr = {
      map: wrapSharedTex(colC, 1, 2),
      bumpMap: wrapSharedTex(bmpC, 1, 2)
    };
    texCache[key] = pbr;
    return pbr;
  }

  // 4. Cockpit Chest Hatch & Intake Louvers Texture
  function getCockpitHatchPBR(unitDef, baseHex) {
    const key = `chest_${unitDef.id}`;
    if (texCache[key]) return texCache[key];

    const s = 128;
    const [br, bg, bb] = hexToRgb(baseHex);
    const [tr, tg, tb] = hexToRgb(unitDef.colors.trim || 0xd4a843);

    const colC = document.createElement('canvas'); colC.width = s; colC.height = s;
    const cCtx = colC.getContext('2d');
    const bmpC = document.createElement('canvas'); bmpC.width = s; bmpC.height = s;
    const bCtx = bmpC.getContext('2d');

    cCtx.fillStyle = rgbStr(br, bg, bb);
    cCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = 'rgb(140,140,140)';
    bCtx.fillRect(0, 0, s, s);

    // Armored cockpit door seam
    cCtx.strokeStyle = 'rgba(8,10,12,0.85)';
    bCtx.strokeStyle = 'rgb(20,20,20)';
    cCtx.lineWidth = 4; bCtx.lineWidth = 4;
    cCtx.strokeRect(18, 16, s - 36, s - 32);
    bCtx.strokeRect(18, 16, s - 36, s - 32);

    // Upper exhaust louvers
    for (let i = 0; i < 4; i++) {
      const ly = 24 + i * 10;
      cCtx.fillStyle = 'rgba(12,14,16,0.78)';
      cCtx.fillRect(28, ly, s - 56, 5);
      bCtx.fillStyle = 'rgb(30,30,30)';
      bCtx.fillRect(28, ly, s - 56, 5);
    }

    // Caution chevron strip & tiny illuminated hatch sensor
    cCtx.fillStyle = rgbStr(tr, tg, tb, 0.9);
    cCtx.fillRect(26, s - 34, s - 52, 7);
    cCtx.fillStyle = '#4ade80';
    cCtx.fillRect(s - 34, 20, 6, 4);

    const pbr = {
      map: wrapSharedTex(colC, 1, 1),
      bumpMap: wrapSharedTex(bmpC, 1, 1)
    };
    texCache[key] = pbr;
    return pbr;
  }

  // 5. Realistic Optical Mono-Eye Halo Texture (concentric lens flare!)
  function getGlowTexture() {
    if (texCache.monoGlow) return texCache.monoGlow;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,120,175,0.95)');
    g.addColorStop(0.55, 'rgba(255,30,105,0.45)');
    g.addColorStop(1, 'rgba(255,10,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);

    // Horizontal anamorphic optical glint (classic Gundam mono-eye flare!)
    const streak = ctx.createLinearGradient(0, 32, 64, 32);
    streak.addColorStop(0, 'rgba(255,42,109,0)');
    streak.addColorStop(0.5, 'rgba(255,220,235,0.85)');
    streak.addColorStop(1, 'rgba(255,42,109,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, 29, 64, 6);

    const tex = wrapSharedTex(c, 1, 1);
    texCache.monoGlow = tex;
    return tex;
  }

  // ---- Material Helper ----
  function makePBRMat(pbr, metal, rough, bumpScale, tintHex) {
    const m = new THREE.MeshStandardMaterial({
      color: tintHex !== undefined ? tintHex : 0xffffff,
      map: pbr ? pbr.map : null,
      bumpMap: pbr ? pbr.bumpMap : null,
      bumpScale: bumpScale !== undefined ? bumpScale : 0.14,
      roughnessMap: pbr && pbr.roughnessMap ? pbr.roughnessMap : null,
      metalness: metal !== undefined ? metal : 0.45,
      roughness: rough !== undefined ? rough : 0.46,
      emissive: 0x000000,
      emissiveIntensity: 0
    });
    m.userData = { isArmor: true, baseEmissive: 0x000000, baseEmissiveInt: 0 };
    return m;
  }

  // =========================================================================
  // REALISTIC PBR 3D ZEON MOBILE SUIT BUILDER (All 10 Units)
  // =========================================================================
  function buildUnitMesh(unitDef, teamOverride) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const c = unitDef.colors;
    const primaryPBR = getMechaArmorPBR(unitDef, 'pri', c.primary);
    const secondaryPBR = getMechaArmorPBR(unitDef, 'sec', c.secondary);
    const chestPBR = getCockpitHatchPBR(unitDef, c.secondary);
    const shieldPBR = getShieldDecalPBR(unitDef, unitDef.chassis === 'zaku' || unitDef.chassis === 'zaku_commander' ? c.primary : c.secondary);
    const framePBR = getGunmetalFramePBR();

    const isMetallicAce = unitDef.chassis === 'gyan' || unitDef.chassis === 'kampfer' || unitDef.chassis === 'zeong';
    const mPrimary = makePBRMat(primaryPBR, isMetallicAce ? 0.62 : 0.46, isMetallicAce ? 0.34 : 0.44, 0.15);
    const mSecondary = makePBRMat(secondaryPBR, 0.54, 0.46, 0.14);
    const mChestHatch = makePBRMat(chestPBR, 0.52, 0.42, 0.16);
    const mShield = makePBRMat(shieldPBR, 0.50, 0.40, 0.18);
    const mDark = makePBRMat(framePBR, 0.78, 0.34, 0.18, 0xffffff);
    const mAccent = makePBRMat(null, 0.62, 0.32, 0, c.accent);
    const mGold = makePBRMat(null, 0.88, 0.22, 0, c.trim || 0xdcb24d);
    const mChrome = makePBRMat(null, 0.90, 0.18, 0, 0xe2e8f0);
    const mVisor = makePBRMat(null, 0.25, 0.10, 0, 0x050709);

    const mEye = new THREE.MeshBasicMaterial({ color: c.eye });
    const mEyeCore = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mFlameOuter = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 });
    const mFlameCore = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94 });
    const mBladeOuter = new THREE.MeshBasicMaterial({ color: c.weapon, transparent: true, opacity: 0.74 });
    const mBladeCore = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });

    const armorMats = [mPrimary, mSecondary, mChestHatch, mShield, mDark, mAccent, mGold, mChrome];
    const thrusters = [];

    const parts = {
      body,
      leftLeg: new THREE.Group(),
      rightLeg: new THREE.Group(),
      leftArm: new THREE.Group(),
      rightArm: new THREE.Group(),
      head: new THREE.Group(),
      meleeBlade: null,
      shield: null,
      thrusters,
      flameMat: mFlameOuter,
      armorMats,
      eyeGroup: null,
      auraRing: null,
      awakenRing: null,
      hitFlashTimer: 0
    };

    const chassis = unitDef.chassis;
    const isZeong = chassis === 'zeong';
    const isDom = chassis === 'dom';
    const isZgok = chassis === 'zgok';
    const isAcguy = chassis === 'acguy';

    function addThruster(parent, x, y, z, scale) {
      const s = scale || 1;
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * s, 0.36 * s, 0.42 * s, 12), mDark);
      bell.position.set(x, y, z);
      parent.add(bell);
      // Heat-blued inner exhaust liner + metallic gold rim
      const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.28 * s, 0.16 * s, 10), new THREE.MeshBasicMaterial({ color: 0x1e3a5f }));
      liner.position.set(x, y - 0.14 * s, z);
      parent.add(liner);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.34 * s, 0.04 * s, 6, 14), mGold);
      lip.rotation.x = Math.PI / 2;
      lip.position.set(x, y - 0.19 * s, z);
      parent.add(lip);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(x, y - 0.22 * s, z);
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.26 * s, 1.48 * s, 8), mFlameOuter);
      outer.rotation.x = Math.PI;
      outer.position.y = -0.68 * s;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.12 * s, 0.96 * s, 6), mFlameCore);
      inner.rotation.x = Math.PI;
      inner.position.y = -0.45 * s;
      flameGroup.add(outer, inner);
      parent.add(flameGroup);
      thrusters.push(flameGroup);
    }

    function addMonoEye(parent, zOffset, scale) {
      const eg = new THREE.Group();
      eg.position.set(0, 0, zOffset);
      // Metallic camera housing ring around mono-eye lens
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.16 * scale, 0.03 * scale, 6, 14), mDark);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.15 * scale, 12, 10), mEye);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 8), mEyeCore);
      core.position.z = 0.10 * scale;
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15 * scale, 0.95 * scale),
        new THREE.MeshBasicMaterial({
          map: getGlowTexture(),
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      halo.position.z = 0.15 * scale;
      eg.add(bezel, lens, core, halo);
      parent.add(eg);
      parts.eyeGroup = eg;
    }

    // ---- TORSO & WAIST ----
    const torsoY = isZeong ? 4.4 : 4.1;
    if (isZeong) {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 2.82, 2.78, 18), mSecondary);
      skirt.position.y = 2.0;
      skirt.castShadow = true;
      body.add(skirt);

      const trimBot = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.15, 8, 30), mGold);
      trimBot.rotation.x = Math.PI / 2;
      trimBot.position.y = 0.68;
      const trimMid = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.09, 6, 26), mGold);
      trimMid.rotation.x = Math.PI / 2;
      trimMid.position.y = 2.1;
      body.add(trimBot, trimMid);

      addThruster(body, 0, 0.55, 0, 1.9);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        addThruster(body, Math.cos(ang) * 1.55, 0.65, Math.sin(ang) * 1.55, 1.2);
      }

      const chest = new THREE.Mesh(new THREE.BoxGeometry(2.88, 2.08, 1.98), mPrimary);
      chest.position.y = torsoY;
      chest.castShadow = true;
      body.add(chest);

      const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 2.06), mChestHatch);
      frontPlate.position.set(0, torsoY + 0.1, 0.02);
      body.add(frontPlate);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.38, 0.52, 12), mGold);
      collar.position.y = torsoY + 1.06;
      body.add(collar);

      [-0.72, 0.72].forEach(wx => {
        const port = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.44, 12), mGold);
        port.rotation.x = Math.PI / 2;
        port.position.set(wx, torsoY - 0.52, 0.98);
        const glow = new THREE.Mesh(new THREE.CircleGeometry(0.19, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        glow.position.set(wx, torsoY - 0.52, 1.21);
        body.add(port, glow);
      });
    } else if (isZgok || isAcguy) {
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(isAcguy ? 1.26 : 1.16, isAcguy ? 1.48 : 1.26, 2.4, 18),
        mPrimary
      );
      torso.position.y = torsoY;
      torso.castShadow = true;
      body.add(torso);

      const chestBand = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.31, 0.72, 18), mChestHatch);
      chestBand.position.y = torsoY + 0.12;
      body.add(chestBand);

      [-0.5, 0.5].forEach(vx => {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.30, 0.28), mDark);
        vent.position.set(vx, torsoY + 0.26, 1.18);
        body.add(vent);
      });

      const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 0.96, 0.92, 14), mSecondary);
      pelvis.position.y = 2.65;
      body.add(pelvis);
    } else {
      const chest = new THREE.Mesh(new THREE.BoxGeometry(isDom ? 2.48 : 2.08, 1.80, 1.60), mPrimary);
      chest.position.y = torsoY;
      chest.castShadow = true;
      body.add(chest);

      // Detailed Textured Cockpit Hatch Block
      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.22, 1.72), mChestHatch);
      cockpit.position.set(0, torsoY + 0.05, 0.04);
      body.add(cockpit);

      // Recessed metallic chest air intakes
      [-0.68, 0.68].forEach(vx => {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.20), mDark);
        vent.position.set(vx, torsoY + 0.32, 0.82);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.22), mGold);
        rim.position.set(vx, torsoY + 0.50, 0.82);
        body.add(vent, rim);
      });

      if (isDom) {
        const flashFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.32), mDark);
        flashFrame.position.set(-0.60, torsoY + 0.26, 0.82);
        const flasher = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.35), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        flasher.position.set(-0.60, torsoY + 0.26, 0.83);
        body.add(flashFrame, flasher);
      }

      // Segmented Zeon Ribbed Waist Power Cables
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 8), mDark);
        bead.rotation.z = Math.PI / 2;
        bead.rotation.y = -a;
        bead.position.set(Math.cos(a) * 0.94, 3.12, Math.sin(a) * 0.74);
        body.add(bead);
      }

      // Armored Skirt Waist with separate front armor plates
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(1.08, isDom ? 1.85 : 1.46, 1.10, 12),
        mSecondary
      );
      skirt.position.y = 2.75;
      skirt.castShadow = true;
      body.add(skirt);

      const crotch = new THREE.Mesh(new THREE.BoxGeometry(0.70, 1.04, 0.64), mPrimary);
      crotch.position.set(0, 2.72, 0.88);
      body.add(crotch);
    }

    // ---- HEAD & MONO-EYE ----
    parts.head.position.set(0, isZgok ? torsoY + 1.25 : torsoY + 1.48, 0);
    body.add(parts.head);

    if (isZgok) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.14, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mPrimary);
      parts.head.add(dome);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.36, 18, 1, false, -0.78, 1.56), mVisor);
      visor.position.y = 0.05;
      parts.head.add(visor);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 8), mDark);
        tube.position.set(Math.cos(a) * 0.48, 0.96, Math.sin(a) * 0.48);
        parts.head.add(tube);
      }
      addMonoEye(parts.head, 1.09, 1.22);
    } else if (isAcguy) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.16, 18, 12), mPrimary);
      dome.scale.set(1.06, 0.72, 1.0);
      parts.head.add(dome);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 0.28, 18, 1, false, -1.1, 2.2), mVisor);
      parts.head.add(visor);
      addMonoEye(parts.head, 1.08, 1.15);
    } else {
      const headScale = isZeong ? 1.34 : 1.0;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.68 * headScale, 18, 14), mPrimary);
      helmet.scale.set(1.05, 0.92, 1.14);
      helmet.castShadow = true;
      parts.head.add(helmet);

      // Brow ridge cowl above mono-eye visor
      const brow = new THREE.Mesh(new THREE.CylinderGeometry(0.71 * headScale, 0.72 * headScale, 0.12 * headScale, 18, 1, false, -1.1, 2.2), mSecondary);
      brow.position.y = 0.16 * headScale;
      parts.head.add(brow);

      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.70 * headScale, 0.70 * headScale, 0.26 * headScale, 18, 1, false, -1.05, 2.1),
        mVisor
      );
      parts.head.add(visor);
      addMonoEye(parts.head, 0.68 * headScale, headScale);

      if (chassis !== 'gyan' && chassis !== 'dom' && chassis !== 'zeong') {
        const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.60, 10), mSecondary);
        snout.rotation.x = Math.PI / 2;
        snout.position.set(0, -0.22, 0.54);
        const ventGrill = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.12, 8), mDark);
        ventGrill.rotation.x = Math.PI / 2;
        ventGrill.position.set(0, -0.22, 0.84);
        parts.head.add(snout, ventGrill);
      }

      if (chassis === 'zaku_commander' || chassis === 'gouf' || chassis === 'gelgoog' || chassis === 'kampfer' || chassis === 'jager') {
        const horn = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.98, 0.26), chassis === 'gelgoog' || chassis === 'jager' ? mGold : mAccent);
        horn.position.set(0, 0.74, 0.28);
        horn.rotation.x = -0.35;
        parts.head.add(horn);
      } else if (chassis === 'zaku_cannon') {
        // Iconic Zaku Cannon rabbit-ear twin sensor antenna!
        [-0.22, 0.22].forEach(ax => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.14), mGold);
          ear.position.set(ax, 0.78, 0.08);
          ear.rotation.z = ax < 0 ? 0.16 : -0.16;
          parts.head.add(ear);
        });
      } else if (chassis === 'gyan') {
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.18, 6), mGold);
        crest.position.set(0, 0.96, 0);
        parts.head.add(crest);
      } else if (chassis === 'zeong') {
        [-0.58, 0.58].forEach(hx => {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.19, 1.30, 6), mGold);
          horn.position.set(hx, 0.88, 0.22);
          horn.rotation.z = hx < 0 ? 0.38 : -0.38;
          parts.head.add(horn);
        });
      }
    }

    // ---- BACKPACK & VERNIER THRUSTERS ----
    if (!isZeong) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.46, 0.90), mDark);
      pack.position.set(0, torsoY + 0.16, -1.08);
      pack.castShadow = true;
      body.add(pack);

      // Backpack radiator fins & stabilizer vents
      [-0.55, 0.55].forEach(fx => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.35), mSecondary);
        fin.position.set(fx, 0.15, -0.45);
        pack.add(fin);
      });

      addThruster(pack, -0.44, -0.68, -0.15, 0.95);
      addThruster(pack, 0.44, -0.68, -0.15, 0.95);
      if (chassis === 'kampfer' || chassis === 'zaku_commander' || isDom || chassis === 'gelgoog' || chassis === 'jager') {
        addThruster(pack, 0, -0.58, -0.42, 1.22);
      }
      if (chassis === 'zaku_cannon') {
        // Iconic Massive Shoulder-Mounted 180mm Cannon!
        const turret = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 1.2), mSecondary);
        turret.position.set(1.15, 0.92, 0.15);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.6, 12), mDark);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(1.15, 0.92, 2.25);
        const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 6, 12), mGold);
        muzzleRing.position.set(1.15, 0.92, 4.02);
        pack.add(turret, barrel, muzzleRing);
      }
      if (chassis === 'jager') {
        // Twin auxiliary propellant tanks on Jäger sniper backpack!
        [-0.75, 0.75].forEach(tx => {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.5, 10), mSecondary);
          tank.position.set(tx, -0.35, -0.52);
          tank.rotation.x = -0.25;
          pack.add(tank);
        });
      }
      if (chassis === 'kampfer') {
        [-0.78, 0.78].forEach(bx => {
          const baz = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 2.95, 10), mDark);
          baz.position.set(bx, 0.72, -0.35);
          baz.rotation.x = 0.22;
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 10), mGold);
          cap.position.y = 1.36;
          baz.add(cap);
          pack.add(baz);
        });
      }
    }

    // ---- ARMS, PAULDRONS, DECAL SHIELDS & WEAPONS ----
    parts.leftArm.position.set(-1.60, torsoY + 0.56, 0);
    parts.rightArm.position.set(1.60, torsoY + 0.56, 0);
    body.add(parts.leftArm);
    body.add(parts.rightArm);

    function buildArm(armGroup, side) {
      const isLeft = side < 0;
      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(isZeong ? 0.90 : 0.68, 14, 12),
        isZeong ? mSecondary : mPrimary
      );
      shoulder.castShadow = true;
      armGroup.add(shoulder);

      const sRing = new THREE.Mesh(new THREE.TorusGeometry(isZeong ? 0.84 : 0.58, 0.06, 6, 16), mDark);
      sRing.rotation.y = Math.PI / 2;
      sRing.position.x = side * 0.25;
      armGroup.add(sRing);

      // Spiked Zeon Shoulder Pauldrons
      const hasSpikes =
        (isLeft && (chassis === 'zaku' || chassis === 'zaku_commander' || chassis === 'zaku_cannon')) ||
        chassis === 'gouf' ||
        chassis === 'kampfer';
      if (hasSpikes) {
        for (let i = 0; i < 3; i++) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, chassis === 'gouf' ? 0.94 : 0.60, 8), mChrome);
          const ang = (i - 1) * 0.55;
          sp.position.set(side * 0.66, Math.sin(ang) * 0.25 + 0.16, Math.cos(ang) * 0.36 - 0.1);
          sp.rotation.z = -side * Math.PI * 0.45;
          armGroup.add(sp);
        }
      }

      // Decal-Textured Battle-Scarred Shields!
      if (!isLeft && (chassis === 'zaku' || chassis === 'zaku_commander' || chassis === 'zaku_cannon')) {
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.02, 1.36), mShield);
        shield.position.set(0.78, -0.45, 0);
        shield.castShadow = true;
        armGroup.add(shield);
        parts.shield = shield;
      } else if (isLeft && (chassis === 'gouf' || chassis === 'gelgoog' || chassis === 'gyan' || chassis === 'jager')) {
        let shield;
        if (chassis === 'gyan') {
          shield = new THREE.Mesh(new THREE.CylinderGeometry(1.20, 1.20, 0.22, 20), mShield);
          shield.rotation.z = Math.PI / 2;
          const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 8, 22), mGold);
          rim.rotation.x = Math.PI / 2;
          shield.add(rim);
          const boss = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.68, 8), mGold);
          boss.rotation.z = Math.PI / 2;
          boss.position.x = -0.35;
          shield.add(boss);
        } else {
          shield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.34, 1.24), mShield);
        }
        shield.position.set(-0.66, -1.15, 0.25);
        shield.castShadow = true;
        armGroup.add(shield);
        parts.shield = shield;
      }

      // Mechanical Upper Arm, Metallic Elbow Joint & Armored Forearm
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.05, 10), mSecondary);
      upper.position.y = -0.75;
      armGroup.add(upper);

      const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 10), mDark);
      elbow.rotation.z = Math.PI / 2;
      elbow.position.y = -1.26;
      armGroup.add(elbow);

      const forearm = new THREE.Mesh(
        new THREE.CylinderGeometry(isZgok || isAcguy ? 0.44 : 0.38, isZeong ? 0.58 : 0.36, 1.18, 12),
        mPrimary
      );
      forearm.position.set(0, -1.68, 0.22);
      forearm.rotation.x = -0.45;
      forearm.castShadow = true;
      armGroup.add(forearm);

      if (isZgok) {
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.94, 6), mChrome);
          claw.position.set(Math.cos(ang) * 0.22, -2.36, 0.64 + Math.sin(ang) * 0.2);
          claw.rotation.x = Math.PI * 0.65;
          armGroup.add(claw);
        }
      }

      if (isZeong) {
        for (let f = 0; f < 5; f++) {
          const a = (f / 5) * Math.PI * 2;
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          tip.position.set(Math.cos(a) * 0.32, -2.26, 0.55 + Math.sin(a) * 0.32);
          armGroup.add(tip);
        }
      }

      // Detailed Gunmetal Primary Ranged Weapon
      if (!isLeft && !isZgok && !isZeong && !isAcguy) {
        const isSniper = chassis === 'jager';
        const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, isSniper ? 1.8 : 1.35), mDark);
        gunBody.position.set(0.1, -1.85, isSniper ? 1.1 : 0.95);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, isSniper ? 2.85 : 1.75, 10), mDark);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0.1, -1.85, isSniper ? 2.85 : 2.05);
        const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, isSniper ? 0.95 : 0.62, 8), mSecondary);
        scope.rotation.x = Math.PI / 2;
        scope.position.set(0.1, -1.52, 1.2);
        const scopeLens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        scopeLens.position.set(0.1, -1.52, isSniper ? 1.68 : 1.52);
        const muzzle = new THREE.Mesh(new THREE.CircleGeometry(0.12, 8), new THREE.MeshBasicMaterial({ color: c.weapon }));
        muzzle.position.set(0.1, -1.85, isSniper ? 4.30 : 2.94);
        armGroup.add(gunBody, barrel, scope, scopeLens, muzzle);

        if (chassis === 'zaku') {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.26, 14), mSecondary);
          drum.position.set(0.1, -1.52, 1.05);
          armGroup.add(drum);
        }
      }

      // Luminous Dual-Layer Melee Weapon
      if (isLeft) {
        const blade = new THREE.Group();
        if (chassis === 'zaku' || chassis === 'zaku_commander') {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.65, 8), mDark);
          const axeOuter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.98, 0.72), mBladeOuter);
          axeOuter.position.set(0, 0.65, 0.34);
          const axeCore = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.85, 0.56), mBladeCore);
          axeCore.position.set(0, 0.65, 0.38);
          blade.add(handle, axeOuter, axeCore);
        } else if (chassis === 'gelgoog') {
          const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.45, 8), mDark);
          const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.25, 8), mBladeOuter);
          b1.position.y = 1.65;
          const b1c = new THREE.Mesh(new THREE.ConeGeometry(0.10, 2.0, 6), mBladeCore);
          b1c.position.y = 1.60;
          const b2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.25, 8), mBladeOuter);
          b2.rotation.x = Math.PI;
          b2.position.y = -1.65;
          const b2c = new THREE.Mesh(new THREE.ConeGeometry(0.10, 2.0, 6), mBladeCore);
          b2c.rotation.x = Math.PI;
          b2c.position.y = -1.60;
          blade.add(hilt, b1, b1c, b2, b2c);
        } else {
          const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 8), mDark);
          hilt.position.y = -1.1;
          const guard = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), mGold);
          guard.rotation.x = Math.PI / 2;
          guard.position.y = -0.82;
          const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 2.85, 8), mBladeOuter);
          outer.position.y = 0.55;
          const core = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 2.7, 6), mBladeCore);
          core.position.y = 0.55;
          blade.add(hilt, guard, outer, core);
        }
        blade.position.set(-0.15, -2.0, 1.45);
        blade.rotation.x = Math.PI * 0.42;
        blade.visible = (chassis === 'gouf' || chassis === 'gyan' || chassis === 'gelgoog');
        armGroup.add(blade);
        parts.meleeBlade = blade;
      }
    }

    buildArm(parts.leftArm, -1);
    buildArm(parts.rightArm, 1);

    // ---- ARTICULATED LEGS WITH KNEE GUARDS, ANKLE HYDRAULICS & CABLES ----
    if (!isZeong) {
      parts.leftLeg.position.set(-0.80, 2.45, 0);
      parts.rightLeg.position.set(0.80, 2.45, 0);
      body.add(parts.leftLeg);
      body.add(parts.rightLeg);

      [-1, 1].forEach(side => {
        const leg = side < 0 ? parts.leftLeg : parts.rightLeg;
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.40, 1.15, 12), mPrimary);
        thigh.position.y = -0.55;
        leg.add(thigh);

        // Mechanical knee cylinder & armored knee shield
        const kneeJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.66, 10), mDark);
        kneeJoint.rotation.z = Math.PI / 2;
        kneeJoint.position.y = -1.04;
        const knee = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.38), mSecondary);
        knee.position.set(0, -1.02, 0.44);
        leg.add(kneeJoint, knee);

        const flareTop = isDom ? 0.58 : 0.45;
        const flareBot = isDom ? 1.12 : (chassis === 'gelgoog' ? 0.82 : 0.70);
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(flareTop, flareBot, 1.48, 14), mPrimary);
        shin.position.y = -1.65;
        shin.castShadow = true;
        leg.add(shin);

        // External Zeon leg power conduit on Zaku / Gouf / Kampfer
        if (chassis === 'zaku' || chassis === 'zaku_commander' || chassis === 'gouf' || chassis === 'kampfer') {
          const conduit = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.075, 6, 12, Math.PI), mDark);
          conduit.rotation.y = side * Math.PI * 0.5;
          conduit.position.set(side * 0.25, -1.55, -0.08);
          leg.add(conduit);
        }

        if (chassis === 'kampfer') {
          const legVernier = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 8), mGold);
          legVernier.rotation.z = Math.PI / 2;
          legVernier.position.set(side * 0.64, -1.6, 0);
          leg.add(legVernier);
        }

        const ankleGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.28, 10), mSecondary);
        ankleGuard.position.y = -2.18;
        const foot = new THREE.Mesh(new THREE.BoxGeometry(isDom ? 1.42 : 0.90, 0.40, isDom ? 1.86 : 1.42), mDark);
        foot.position.set(0, -2.35, 0.20);
        foot.castShadow = true;
        leg.add(ankleGuard, foot);
      });
    }

    // Team Tactical Ground Ring
    const ringColor = teamOverride === 'player' ? 0x4ade80
      : teamOverride === 'ally' ? 0x38bdf8
      : teamOverride === 'enemy' ? 0xef4444
      : 0xd4a843;
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(teamOverride === 'enemy' ? 1.82 : 1.68, teamOverride === 'enemy' ? 2.18 : 2.08, 28),
      new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    root.add(auraRing);
    parts.auraRing = auraRing;

    const awakenRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.12, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xff2a6d, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
    );
    awakenRing.rotation.x = Math.PI / 2;
    awakenRing.position.y = 3.2;
    awakenRing.visible = false;
    root.add(awakenRing);
    parts.awakenRing = awakenRing;

    // 3D Energy Shield Guard Barrier (appears in front when holding Shield Guard!)
    const guardBarrier = new THREE.Mesh(
      new THREE.CircleGeometry(2.8, 6),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    const guardRim = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 2.85, 6),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    guardBarrier.add(guardRim);
    guardBarrier.position.set(0, 3.8, 2.55);
    guardBarrier.visible = false;
    body.add(guardBarrier);
    parts.guardBarrier = guardBarrier;

    root.userData = parts;
    return root;
  }

  function triggerHitFlash(mesh) {
    if (!mesh || !mesh.userData) return;
    mesh.userData.hitFlashTimer = 0.13;
  }

  function setCloakVisual(mesh, cloaked) {
    if (!mesh || !mesh.userData || !mesh.userData.armorMats) return;
    mesh.userData.armorMats.forEach(m => {
      m.transparent = !!cloaked;
      m.opacity = cloaked ? 0.26 : 1.0;
      m.needsUpdate = true;
    });
  }

  function animateUnitMesh(mesh, anim, dt) {
    const p = mesh.userData;
    if (!p) return;
    const t = anim.time || 0;
    const speed = anim.horizSpeed || 0;
    const isAir = anim.isAir;
    const isHover = anim.hover;

    if (p.hitFlashTimer > 0) {
      p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
      const intensity = p.hitFlashTimer > 0 ? 1.4 : 0;
      p.armorMats.forEach(m => {
        m.emissive.setHex(intensity > 0 ? 0xff4040 : m.userData.baseEmissive);
        m.emissiveIntensity = intensity > 0 ? intensity : m.userData.baseEmissiveInt;
      });
    } else if (anim.awakened) {
      const pulse = 0.18 + Math.sin(t * 14) * 0.1;
      p.armorMats.forEach(m => {
        m.emissive.setHex(0xb91c1c);
        m.emissiveIntensity = pulse;
      });
    } else if (p.armorMats && p.armorMats[0].emissiveIntensity !== p.armorMats[0].userData.baseEmissiveInt) {
      p.armorMats.forEach(m => {
        m.emissive.setHex(m.userData.baseEmissive);
        m.emissiveIntensity = m.userData.baseEmissiveInt;
      });
    }

    if (p.awakenRing) {
      p.awakenRing.visible = !!anim.awakened;
      if (anim.awakened) {
        p.awakenRing.rotation.z = t * 5;
        p.awakenRing.position.y = 3.2 + Math.sin(t * 7) * 0.6;
        const sc = 1.0 + Math.sin(t * 16) * 0.12;
        p.awakenRing.scale.set(sc, sc, 1);
      }
    }

    const boostScale = anim.boosting ? (anim.awakened ? 2.5 : 1.75) : (speed > 2 ? 0.72 : 0.25);
    p.flameMat.color.setHex(anim.awakened ? 0xff2a6d : (anim.boosting ? 0x38bdf8 : 0xfb923c));
    for (let i = 0; i < p.thrusters.length; i++) {
      const flick = 0.85 + Math.sin(t * 48 + i * 2) * 0.22;
      p.thrusters[i].scale.set(1, boostScale * flick, 1);
      p.thrusters[i].visible = boostScale > 0.3;
    }

    const targetTilt = anim.boosting ? 0.30 : (speed > 2 ? 0.10 : 0);
    p.body.rotation.x += (targetTilt - p.body.rotation.x) * Math.min(1, dt * 10);

    if (p.leftLeg.children.length > 0) {
      if (isAir || isHover || anim.boosting) {
        p.leftLeg.rotation.x += (0.30 - p.leftLeg.rotation.x) * Math.min(1, dt * 8);
        p.rightLeg.rotation.x += (-0.20 - p.rightLeg.rotation.x) * Math.min(1, dt * 8);
      } else if (speed > 1.5) {
        const phase = t * 11;
        p.leftLeg.rotation.x = Math.sin(phase) * 0.55;
        p.rightLeg.rotation.x = -Math.sin(phase) * 0.55;
      } else {
        p.leftLeg.rotation.x *= 0.85;
        p.rightLeg.rotation.x *= 0.85;
      }
    }

    if (isHover || anim.awakened) {
      p.body.position.y = Math.sin(t * 5) * 0.18;
    } else {
      p.body.position.y *= 0.85;
    }

    if (anim.meleeTimer > 0) {
      if (p.meleeBlade) p.meleeBlade.visible = true;
      const swing = Math.sin(anim.meleeTimer * 26) * 1.5;
      p.leftArm.rotation.x = -1.35 + swing * 0.62;
      p.leftArm.rotation.y = swing * 0.92;
      p.body.rotation.y = swing * 0.38;
    } else {
      p.body.rotation.y *= 0.8;
      if (anim.guarding) {
        p.leftArm.rotation.x = -0.95;
        p.leftArm.rotation.y = 0.8;
      } else {
        p.leftArm.rotation.x *= 0.85;
        p.leftArm.rotation.y *= 0.85;
      }
      if (p.meleeBlade && !anim.keepBladeVisible) {
        p.meleeBlade.visible = false;
      }
    }

    const targetRightX = anim.shootTimer > 0 ? -1.15 : (speed > 2 ? -0.25 : 0);
    p.rightArm.rotation.x += (targetRightX - p.rightArm.rotation.x) * Math.min(1, dt * 14);

    if (p.guardBarrier) {
      p.guardBarrier.visible = !!anim.guarding;
      if (anim.guarding) {
        p.guardBarrier.rotation.z = t * 1.4;
        const pulse = 0.96 + Math.sin(t * 22) * 0.05;
        p.guardBarrier.scale.set(pulse, pulse, 1);
      }
    }

    if (p.eyeGroup) {
      p.eyeGroup.position.x = Math.sin(t * 2.4) * 0.19;
    }
  }

  global.UnitCatalog = {
    UNITS,
    getUnitById,
    buildUnitMesh,
    animateUnitMesh,
    triggerHitFlash,
    setCloakVisual,
    getGlowTexture
  };
})(window);
