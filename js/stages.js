/* ==========================================================================
   STARSHIP TROOPERS — 8 Realistic Textured 3D Battle Stages
   Procedural fBm PBR textures (albedo + bump maps), sculpted heightmap terrain,
   animated harbor water, detailed architectural props & horizon vistas
   ========================================================================== */
(function (global) {
  'use strict';

  const STAGES = [
    {
      id: 'odessa',
      type: 'ground',
      gravity: 34,
      maxHeight: 58,
      arenaRadius: 120,
      swatch: 'linear-gradient(135deg,#c99a5b,#784e23)',
      name: { ja: 'オデッサ鉱山砂漠', en: 'ODESSA MINING DESERT', zh: '奥德萨矿山沙漠' },
      desc: {
        ja: 'ジオン資源採掘基地が点在する広大な砂漠戦場。岩峰と鉱山塔を盾に撃ち合え。',
        en: 'Vast arid mining theater with towering rock mesas and Zeon supply domes.',
        zh: '遍布吉翁采矿设施的广阔沙漠，善用巨岩与补给穹顶作为掩体。'
      },
      skyTop: '#3e6d9e', skyMid: '#d9ae78', skyBot: '#b87d44',
      sky: 0xc8a472, fog: 0xc49762,
      ambient: 0xffe6bd, sun: 0xfff3d4, sunPos: [85, 118, 45],
      particleColor: 0xf5d6a4
    },
    {
      id: 'jaburo',
      type: 'ground',
      gravity: 34,
      maxHeight: 58,
      arenaRadius: 115,
      swatch: 'linear-gradient(135deg,#2e6b3e,#143620)',
      name: { ja: 'ジャブロー密林基地', en: 'JABURO JUNGLE BASE', zh: '贾布罗密林基地' },
      desc: {
        ja: '巨木とコンクリート製防空トーチカが入り組む密林地帯。奇襲と格闘戦が熱い。',
        en: 'Dense emerald rainforest with concrete military bunkers and radar towers.',
        zh: '巨树与混凝土堡垒交错的热带密林，适合伏击与高速近身格斗。'
      },
      skyTop: '#224a3a', skyMid: '#4c7f64', skyBot: '#294737',
      sky: 0x45735c, fog: 0x355e49,
      ambient: 0xa6e3be, sun: 0xeaffea, sunPos: [65, 118, 55],
      particleColor: 0xa7f3d0
    },
    {
      id: 'newyork',
      type: 'ground',
      gravity: 34,
      maxHeight: 70,
      arenaRadius: 115,
      swatch: 'linear-gradient(135deg,#c95f36,#3b2b3d)',
      name: { ja: '廃墟都市・ニューヤーク', en: 'NEW YORK CITY RUINS', zh: '废墟都市·纽约' },
      desc: {
        ja: '夕陽に染まる崩壊ビル群。ビルの屋上に飛び乗って立体的な制空権を奪え！',
        en: 'Amber sunset metropolis. Boost onto ruined skyscrapers for vertical high-ground advantage.',
        zh: '夕阳笼罩的摩天大楼废墟，喷射跃上高楼屋顶抢占立体空优！'
      },
      skyTop: '#1b1833', skyMid: '#9e3e33', skyBot: '#eb8d46',
      sky: 0x994c38, fog: 0x7d3d33,
      ambient: 0xffb38a, sun: 0xff8c42, sunPos: [-95, 50, -110],
      particleColor: 0xfb923c
    },
    {
      id: 'side7',
      type: 'lowg',
      gravity: 21,
      maxHeight: 74,
      arenaRadius: 115,
      swatch: 'linear-gradient(135deg,#5a8fb8,#2c3e50)',
      name: { ja: 'サイド7 コロニー内部', en: 'SIDE-7 COLONY INTERIOR', zh: '卫星7号殖民地内部' },
      desc: {
        ja: '低重力シリンダー型コロニー市街地。滞空時間が長く、華麗な空中戦が展開される。',
        en: 'Low-gravity O\'Neill space colony district with docking gantries and extended air time.',
        zh: '低重力圆筒殖民地市区，滞空时间大幅延长，适合华丽的立体空战。'
      },
      skyTop: '#1c3552', skyMid: '#5a84ab', skyBot: '#395570',
      sky: 0x4d7396, fog: 0x3b5b78,
      ambient: 0xd0e8ff, sun: 0xffffff, sunPos: [0, 145, 35],
      particleColor: 0xbae6fd
    },
    {
      id: 'arctic',
      type: 'ground',
      gravity: 32,
      maxHeight: 58,
      arenaRadius: 120,
      swatch: 'linear-gradient(135deg,#8ecae6,#1d3557)',
      name: { ja: '北極基地・サイクロプス', en: 'ARCTIC BASE CYCLOPS', zh: '北极基地·独眼巨人' },
      desc: {
        ja: 'オーロラ輝く氷原基地。巨大な氷山と冷凍格納庫が立ち並ぶ高速滑走ステージ。',
        en: 'Aurora-lit polar fortress with jagged icebergs, steel hangars, and brisk terrain.',
        zh: '极光闪耀的冰原军事基地，巨大冰山与钢铁机库林立的高速战场。'
      },
      skyTop: '#071324', skyMid: '#153654', skyBot: '#3a6c8c',
      sky: 0x16324f, fog: 0x1e4363,
      ambient: 0xa8e8ff, sun: 0xdbf6ff, sunPos: [55, 88, -60],
      particleColor: 0xffffff
    },
    {
      id: 'port',
      type: 'ground',
      gravity: 34,
      maxHeight: 60,
      arenaRadius: 118,
      swatch: 'linear-gradient(135deg,#1d4e66,#0c1c29)',
      name: { ja: 'キャリフォルニア軍港', en: 'CALIFORNIA PORT DOCK', zh: '加利福尼亚军港' },
      desc: {
        ja: '夜間の軍港ドックと浅瀬海域。コンテナ埠頭と停泊巡洋艦の間で激闘を繰り広げろ。',
        en: 'Nighttime naval harbor featuring cargo docks, gantry cranes, and a moored battleship.',
        zh: '夜间军事港口与浅海船坞，在集装箱码头与停泊战舰之间展开激战。'
      },
      skyTop: '#050b14', skyMid: '#10263d', skyBot: '#1d4563',
      sky: 0x0e1d2e, fog: 0x10263e,
      ambient: 0x7cb5d9, sun: 0xcbe8ff, sunPos: [-45, 95, 70],
      particleColor: 0x7dd3fc
    },
    {
      id: 'solomon',
      type: 'space',
      gravity: 9,
      maxHeight: 92,
      arenaRadius: 130,
      swatch: 'linear-gradient(135deg,#3b2066,#0b0914)',
      name: { ja: 'ソロモン暗礁宙域', en: 'SOLOMON ASTEROID BELT', zh: '所罗门暗礁宙域' },
      desc: {
        ja: '無重力に近い3D空間戦場！浮遊小惑星と戦艦残骸を縦横無尽に飛び回れ。',
        en: 'Near zero-G deep space debris field with floating asteroids and wrecked cruiser hulls.',
        zh: '近乎无重力的三维宇宙战场！在漂浮小行星与战舰残骸间自由翱翔。'
      },
      skyTop: '#03020a', skyMid: '#180d30', skyBot: '#090617',
      sky: 0x070612, fog: 0x0d0a1f,
      ambient: 0xb29cff, sun: 0xffe8c8, sunPos: [95, 85, -80],
      particleColor: 0xc4b5fd
    },
    {
      id: 'abaoaqu',
      type: 'space',
      gravity: 10,
      maxHeight: 95,
      arenaRadius: 132,
      swatch: 'linear-gradient(135deg,#7d1d1d,#1a0c12)',
      name: { ja: '最終要塞ア・バオア・クー', en: 'A BAOA QU FORTRESS', zh: '阿·巴瓦·库要塞' },
      desc: {
        ja: '公国軍最終防衛線！紅蓮の閃光飛び交う要塞装甲甲板と砲台群での最終決戦。',
        en: 'Principality\'s final space bastion! Crimson-lit fortress trenches, heavy turrets, and zero-G skies.',
        zh: '公国军最终防线！在深红闪光交织的宇宙要塞装甲板与重炮台群中决一死战。'
      },
      skyTop: '#080308', skyMid: '#360d18', skyBot: '#14060b',
      sky: 0x14080c, fog: 0x260e16,
      ambient: 0xff9494, sun: 0xffd0b5, sunPos: [-75, 95, -90],
      particleColor: 0xfca5a5
    }
  ];

  function getStageById(id) {
    return STAGES.find(s => s.id === id) || STAGES[0];
  }

  // =========================================================================
  // DETERMINISTIC NOISE & PROCEDURAL PBR TEXTURE ENGINE (Albedo + Bump Maps)
  // =========================================================================
  function makeRng(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Fast precomputed permutation table for instant seamless tileable 2D fBm noise
  const PERM = new Uint8Array(512);
  (function initPerm() {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    let s = 133791;
    for (let i = 255; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = p[i]; p[i] = p[j]; p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
  })();

  function tileNoise(x, y, periodMask, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const x0 = ix & periodMask;
    const y0 = iy & periodMask;
    const x1 = (ix + 1) & periodMask;
    const y1 = (iy + 1) & periodMask;
    const sd = seed & 255;
    const a = PERM[(PERM[(x0 + sd) & 255] + y0) & 255] * 0.0039215686;
    const b = PERM[(PERM[(x1 + sd) & 255] + y0) & 255] * 0.0039215686;
    const c = PERM[(PERM[(x0 + sd) & 255] + y1) & 255] * 0.0039215686;
    const d = PERM[(PERM[(x1 + sd) & 255] + y1) & 255] * 0.0039215686;
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbmTile(u, v, basePow2, octaves, seed) {
    let val = 0;
    let amp = 0.5;
    let norm = 0;
    let freq = basePow2;
    for (let o = 0; o < octaves; o++) {
      val += tileNoise(u * freq, v * freq, freq - 1, seed + o * 37) * amp;
      norm += amp;
      freq <<= 1;
      amp *= 0.5;
    }
    return val / norm;
  }

  function clampByte(n) {
    return n < 0 ? 0 : (n > 255 ? 255 : (n | 0));
  }

  const pbrCache = {};

  function buildCanvasPair(cacheKey, size, pixelFn, overlayFn, repeatX, repeatY) {
    const fullKey = `${cacheKey}_${size}_${repeatX || 1}_${repeatY || 1}`;
    if (pbrCache[fullKey]) return pbrCache[fullKey];

    const colC = document.createElement('canvas');
    colC.width = size; colC.height = size;
    const colCtx = colC.getContext('2d');

    const bmpC = document.createElement('canvas');
    bmpC.width = size; bmpC.height = size;
    const bmpCtx = bmpC.getContext('2d');

    if (pixelFn && colCtx.createImageData && bmpCtx.createImageData) {
      const colImg = colCtx.createImageData(size, size);
      const bmpImg = bmpCtx.createImageData(size, size);
      const cd = colImg.data;
      const bd = bmpImg.data;
      const out = [0, 0, 0, 128];
      const inv = 1 / size;
      for (let y = 0; y < size; y++) {
        const v = y * inv;
        for (let x = 0; x < size; x++) {
          const u = x * inv;
          pixelFn(u, v, out);
          const idx = (y * size + x) << 2;
          cd[idx] = clampByte(out[0]);
          cd[idx + 1] = clampByte(out[1]);
          cd[idx + 2] = clampByte(out[2]);
          cd[idx + 3] = 255;
          const b = clampByte(out[3]);
          bd[idx] = b; bd[idx + 1] = b; bd[idx + 2] = b; bd[idx + 3] = 255;
        }
      }
      colCtx.putImageData(colImg, 0, 0);
      bmpCtx.putImageData(bmpImg, 0, 0);
    }
    if (overlayFn) overlayFn(colCtx, bmpCtx, size);

    const map = new THREE.CanvasTexture(colC);
    const bumpMap = new THREE.CanvasTexture(bmpC);
    [map, bumpMap].forEach(t => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX || 1, repeatY || 1);
      t.userData = { shared: true };
    });
    const pair = { map, bumpMap };
    pbrCache[fullKey] = pair;
    return pair;
  }

  // ---- Specific Realistic PBR Material Texture Generators (Power-of-2 frequencies!) ----
  function makeDesertSandPBR(sz) {
    return buildCanvasPair('desertSand', sz, (u, v, out) => {
      const n = fbmTile(u, v, 8, 3, 11);
      const grain = tileNoise(u * 32, v * 32, 31, 77);
      const ripple = Math.sin((u * 14 + v * 4 + n * 2.4) * Math.PI * 2) * 0.5 + 0.5;
      const shade = 0.78 + ripple * 0.16 + (n - 0.5) * 0.22 + (grain - 0.5) * 0.08;
      out[0] = 210 * shade;
      out[1] = 160 * shade;
      out[2] = 98 * shade;
      out[3] = 70 + ripple * 135 + grain * 40;
    }, null, 18, 18);
  }

  function makeSandstoneRockPBR(sz) {
    return buildCanvasPair('sandstone', sz, (u, v, out) => {
      const n = fbmTile(u, v, 4, 3, 29);
      const strata = Math.sin((v * 10 + n * 1.4) * Math.PI * 2) * 0.5 + 0.5;
      const crack = fbmTile(u, v, 16, 2, 53);
      const s = 0.65 + strata * 0.28 + (crack - 0.5) * 0.28;
      out[0] = 172 * s;
      out[1] = 114 * s;
      out[2] = 66 * s;
      out[3] = 50 + strata * 110 + crack * 90;
    }, null, 2, 2);
  }

  function makeJungleFloorPBR(sz) {
    return buildCanvasPair('jungleFloor', sz, (u, v, out) => {
      const moss = fbmTile(u, v, 8, 3, 101);
      const detail = fbmTile(u, v, 16, 2, 211);
      const wet = moss > 0.54 ? 1 : 0;
      const mix = Math.max(0, Math.min(1, (moss - 0.35) * 2.4));
      out[0] = (54 * (1 - mix) + 46 * mix) * (0.78 + detail * 0.42);
      out[1] = (46 * (1 - mix) + 92 * mix) * (0.78 + detail * 0.42);
      out[2] = (32 * (1 - mix) + 44 * mix) * (0.78 + detail * 0.42);
      out[3] = 65 + detail * 150 + wet * 25;
    }, null, 18, 18);
  }

  function makeBarkPBR(sz) {
    return buildCanvasPair('bark', sz, (u, v, out) => {
      const furrow = fbmTile(u * 2, v, 8, 3, 303);
      const fine = tileNoise(u * 32, v * 16, 31, 317);
      const s = 0.55 + furrow * 0.5 + fine * 0.15;
      out[0] = 92 * s;
      out[1] = 66 * s;
      out[2] = 44 * s;
      out[3] = 35 + furrow * 185 + fine * 35;
    }, null, 2, 4);
  }

  function makeFoliagePBR(sz) {
    return buildCanvasPair('foliage', sz, (u, v, out) => {
      const leaf = fbmTile(u, v, 16, 3, 409);
      const d = 0.65 + leaf * 0.6;
      out[0] = 30 * d;
      out[1] = 94 * d;
      out[2] = 42 * d;
      out[3] = 55 + leaf * 180;
    }, null, 3, 3);
  }

  function makeConcretePBR(sz, tintR, tintG, tintB, repX, repY) {
    const r = tintR || 128, g = tintG || 134, b = tintB || 130;
    return buildCanvasPair(`conc_${r}_${g}_${b}`, sz, (u, v, out) => {
      const grime = fbmTile(u, v, 8, 3, 503);
      const grit = tileNoise(u * 32, v * 32, 31, 521);
      const streak = tileNoise(u * 16, v * 4, 15, 541);
      const s = 0.72 + grime * 0.25 + (grit - 0.5) * 0.16 - streak * 0.14;
      out[0] = r * s;
      out[1] = g * s;
      out[2] = b * s;
      out[3] = 85 + grit * 105 + grime * 45;
    }, (cCtx, bCtx, s) => {
      cCtx.strokeStyle = 'rgba(20,24,22,0.32)';
      bCtx.strokeStyle = 'rgb(28,28,28)';
      cCtx.lineWidth = 2; bCtx.lineWidth = 2;
      cCtx.strokeRect(2, 2, s - 4, s - 4);
      bCtx.strokeRect(2, 2, s - 4, s - 4);
      cCtx.beginPath(); cCtx.moveTo(0, s / 2); cCtx.lineTo(s, s / 2); cCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, s / 2); bCtx.lineTo(s, s / 2); bCtx.stroke();
    }, repX || 2, repY || 2);
  }

  function makeUrbanAsphaltPBR(sz) {
    return buildCanvasPair('asphalt', sz, (u, v, out) => {
      const wear = fbmTile(u, v, 8, 3, 601);
      const agg = tileNoise(u * 32, v * 32, 31, 613);
      const s = 0.62 + wear * 0.30 + (agg - 0.5) * 0.22;
      out[0] = 66 * s;
      out[1] = 67 * s;
      out[2] = 74 * s;
      out[3] = 70 + agg * 130 + wear * 40;
    }, (cCtx, bCtx, s) => {
      cCtx.strokeStyle = 'rgba(180,185,195,0.22)';
      cCtx.lineWidth = Math.max(2, s * 0.02);
      cCtx.strokeRect(s * 0.08, s * 0.08, s * 0.84, s * 0.84);
      cCtx.strokeStyle = 'rgba(235,175,55,0.42)';
      cCtx.lineWidth = Math.max(2, s * 0.015);
      for (let i = 0; i < 6; i++) {
        cCtx.beginPath();
        cCtx.moveTo(s * 0.5, i * (s / 6) + s * 0.02);
        cCtx.lineTo(s * 0.5, i * (s / 6) + s * 0.11);
        cCtx.stroke();
      }
      cCtx.strokeStyle = 'rgba(15,15,18,0.55)';
      bCtx.strokeStyle = 'rgb(15,15,15)';
      cCtx.lineWidth = 1.5; bCtx.lineWidth = 2;
      cCtx.beginPath();
      cCtx.moveTo(s * 0.18, s * 0.22); cCtx.lineTo(s * 0.32, s * 0.36); cCtx.lineTo(s * 0.28, s * 0.52);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(s * 0.18, s * 0.22); bCtx.lineTo(s * 0.32, s * 0.36); bCtx.lineTo(s * 0.28, s * 0.52);
      bCtx.stroke();
    }, 12, 12);
  }

  function makeSkyscraperPBR(sz, baseHex, winHex, ruined) {
    return buildCanvasPair(`bldg_${baseHex}_${ruined ? 1 : 0}`, sz, (u, v, out) => {
      const n = fbmTile(u, v, 8, 2, 709);
      const base = ruined ? [82, 80, 86] : [162, 176, 192];
      const s = 0.82 + n * 0.28;
      out[0] = base[0] * s; out[1] = base[1] * s; out[2] = base[2] * s;
      out[3] = 140 + n * 55;
    }, (cCtx, bCtx, s) => {
      const cols = 6, rows = 8;
      const cw = s / cols, rh = s / rows;
      const rng = makeRng(baseHex + winHex);
      for (let r = 0; r < rows; r++) {
        cCtx.fillStyle = 'rgba(18,22,28,0.45)';
        cCtx.fillRect(0, r * rh, s, Math.max(2, rh * 0.16));
        bCtx.fillStyle = 'rgb(225,225,225)';
        bCtx.fillRect(0, r * rh, s, Math.max(2, rh * 0.18));

        for (let c = 0; c < cols; c++) {
          const padX = cw * 0.18, padY = rh * 0.26;
          const wx = c * cw + padX, wy = r * rh + padY;
          const ww = cw - padX * 2, wh = rh - padY * 1.4;
          const roll = rng();
          if (ruined && roll < 0.24) {
            cCtx.fillStyle = '#0e1015';
          } else if (roll < 0.58) {
            cCtx.fillStyle = winHex;
          } else {
            cCtx.fillStyle = ruined ? 'rgba(65,42,46,0.85)' : 'rgba(55,85,115,0.82)';
          }
          cCtx.fillRect(wx, wy, ww, wh);
          bCtx.fillStyle = 'rgb(45,45,45)';
          bCtx.fillRect(wx, wy, ww, wh);
        }
      }
      if (ruined) {
        for (let i = 0; i < 6; i++) {
          const sx = rng() * s;
          const g = cCtx.createLinearGradient(sx, 0, sx, s * 0.65);
          g.addColorStop(0, 'rgba(15,12,12,0.52)');
          g.addColorStop(1, 'rgba(15,12,12,0)');
          cCtx.fillStyle = g;
          cCtx.fillRect(sx - 8, 0, 16, s * 0.65);
        }
      }
    }, 2, 3);
  }

  function makeColonyDeckPBR(sz) {
    return buildCanvasPair('colonyDeck', sz, (u, v, out) => {
      const n = fbmTile(u, v, 8, 2, 811);
      const s = 0.85 + n * 0.2;
      out[0] = 104 * s; out[1] = 118 * s; out[2] = 132 * s;
      out[3] = 130 + n * 40;
    }, (cCtx, bCtx, s) => {
      cCtx.strokeStyle = 'rgba(30,45,60,0.55)';
      bCtx.strokeStyle = 'rgb(40,40,40)';
      cCtx.lineWidth = 2; bCtx.lineWidth = 2;
      for (let i = 0; i <= 4; i++) {
        const p = (i / 4) * s;
        cCtx.beginPath(); cCtx.moveTo(p, 0); cCtx.lineTo(p, s); cCtx.stroke();
        cCtx.beginPath(); cCtx.moveTo(0, p); cCtx.lineTo(s, p); cCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, s); bCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(s, p); bCtx.stroke();
      }
      cCtx.fillStyle = 'rgba(234,179,8,0.45)';
      cCtx.fillRect(0, s * 0.48, s, s * 0.04);
    }, 16, 16);
  }

  function makeSnowTerrainPBR(sz) {
    return buildCanvasPair('snowTerrain', sz, (u, v, out) => {
      const drift = fbmTile(u, v, 4, 3, 907);
      const wind = Math.sin((u * 9 - v * 5 + drift * 2.2) * Math.PI * 2) * 0.5 + 0.5;
      const sparkle = tileNoise(u * 32, v * 32, 31, 929);
      const shade = 0.78 + drift * 0.18 + wind * 0.08;
      out[0] = 216 * shade + sparkle * 18;
      out[1] = 232 * shade + sparkle * 16;
      out[2] = 248 * shade + sparkle * 12;
      out[3] = 85 + wind * 95 + drift * 55 + sparkle * 20;
    }, null, 16, 16);
  }

  function makeGlacialIcePBR(sz) {
    return buildCanvasPair('glacialIce', sz, (u, v, out) => {
      const facet = fbmTile(u, v, 8, 3, 953);
      const vein = Math.abs(fbmTile(u, v, 16, 2, 977) - 0.5) * 2;
      const s = 0.72 + facet * 0.32;
      out[0] = (145 + vein * 60) * s;
      out[1] = (208 + vein * 38) * s;
      out[2] = (242 + vein * 15) * s;
      out[3] = 55 + vein * 155 + facet * 40;
    }, null, 2, 2);
  }

  function makeOceanWaterPBR(sz) {
    return buildCanvasPair('oceanWater', sz, (u, v, out) => {
      const w1 = fbmTile(u, v, 8, 3, 1013);
      const w2 = Math.sin((u * 12 + v * 7 + w1 * 3.0) * Math.PI * 2) * 0.5 + 0.5;
      const foam = w1 > 0.72 ? (w1 - 0.72) * 3.0 : 0;
      out[0] = 16 + w2 * 22 + foam * 120;
      out[1] = 58 + w2 * 38 + foam * 130;
      out[2] = 92 + w2 * 48 + foam * 120;
      out[3] = 60 + w2 * 135 + w1 * 55;
    }, null, 16, 16);
  }

  function makeContainerPBR(sz, hexColor) {
    const r = (hexColor >> 16) & 255;
    const g = (hexColor >> 8) & 255;
    const b = hexColor & 255;
    return buildCanvasPair(`cont_${hexColor}`, sz, (u, v, out) => {
      const rib = Math.sin(u * 18 * Math.PI * 2) * 0.5 + 0.5;
      const rust = fbmTile(u, v, 8, 2, 1103);
      const s = 0.74 + rib * 0.28 - rust * 0.14;
      out[0] = r * s + (rust > 0.68 ? 42 : 0);
      out[1] = g * s + (rust > 0.68 ? 18 : 0);
      out[2] = b * s;
      out[3] = 45 + rib * 185;
    }, (cCtx, bCtx, s) => {
      cCtx.strokeStyle = 'rgba(0,0,0,0.45)';
      cCtx.lineWidth = Math.max(2, s * 0.04);
      cCtx.strokeRect(2, 2, s - 4, s - 4);
    }, 1, 1);
  }

  function makeAsteroidPBR(sz) {
    return buildCanvasPair('asteroid', sz, (u, v, out) => {
      const n = fbmTile(u, v, 8, 3, 1201);
      const grit = tileNoise(u * 32, v * 32, 31, 1237);
      const s = 0.52 + n * 0.45 + (grit - 0.5) * 0.24;
      out[0] = 104 * s;
      out[1] = 96 * s;
      out[2] = 122 * s;
      out[3] = 55 + n * 120 + grit * 75;
    }, (cCtx, bCtx, s) => {
      const rng = makeRng('craters');
      for (let i = 0; i < 12; i++) {
        const cx = rng() * s, cy = rng() * s, cr = s * (0.04 + rng() * 0.1);
        const cg = cCtx.createRadialGradient(cx, cy, cr * 0.15, cx, cy, cr);
        cg.addColorStop(0, 'rgba(18,16,24,0.55)');
        cg.addColorStop(0.75, 'rgba(38,34,48,0.28)');
        cg.addColorStop(0.92, 'rgba(165,155,185,0.32)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        cCtx.fillStyle = cg;
        cCtx.beginPath(); cCtx.arc(cx, cy, cr, 0, Math.PI * 2); cCtx.fill();

        const bg = bCtx.createRadialGradient(cx, cy, cr * 0.15, cx, cy, cr);
        bg.addColorStop(0, 'rgb(18,18,18)');
        bg.addColorStop(0.78, 'rgb(65,65,65)');
        bg.addColorStop(0.92, 'rgb(235,235,235)');
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = bg;
        bCtx.beginPath(); bCtx.arc(cx, cy, cr, 0, Math.PI * 2); bCtx.fill();
      }
    }, 2, 2);
  }

  function makeFortressArmorPBR(sz, accentHex, repX, repY) {
    return buildCanvasPair(`fort_${accentHex || 'none'}`, sz, (u, v, out) => {
      const wear = fbmTile(u, v, 8, 3, 1307);
      const scratch = tileNoise(u * 32, v * 16, 31, 1361);
      const s = 0.65 + wear * 0.34 + (scratch - 0.5) * 0.14;
      out[0] = 68 * s;
      out[1] = 62 * s;
      out[2] = 76 * s;
      out[3] = 100 + wear * 75 + scratch * 40;
    }, (cCtx, bCtx, s) => {
      cCtx.strokeStyle = 'rgba(10,10,14,0.75)';
      bCtx.strokeStyle = 'rgb(18,18,18)';
      cCtx.lineWidth = 3; bCtx.lineWidth = 3;
      cCtx.strokeRect(2, 2, s - 4, s - 4);
      bCtx.strokeRect(2, 2, s - 4, s - 4);
      cCtx.beginPath();
      cCtx.moveTo(0, s * 0.5); cCtx.lineTo(s, s * 0.5);
      cCtx.moveTo(s * 0.5, 0); cCtx.lineTo(s * 0.5, s * 0.5);
      cCtx.moveTo(s * 0.25, s * 0.5); cCtx.lineTo(s * 0.25, s);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, s * 0.5); bCtx.lineTo(s, s * 0.5);
      bCtx.moveTo(s * 0.5, 0); bCtx.lineTo(s * 0.5, s * 0.5);
      bCtx.moveTo(s * 0.25, s * 0.5); bCtx.lineTo(s * 0.25, s);
      bCtx.stroke();

      cCtx.fillStyle = 'rgba(180,175,195,0.35)';
      bCtx.fillStyle = 'rgb(235,235,235)';
      [[10, 10], [s - 10, 10], [10, s - 10], [s - 10, s - 10], [s * 0.5 + 10, 10], [10, s * 0.5 + 10]].forEach(([rx, ry]) => {
        cCtx.beginPath(); cCtx.arc(rx, ry, 2.5, 0, Math.PI * 2); cCtx.fill();
        bCtx.beginPath(); bCtx.arc(rx, ry, 2.5, 0, Math.PI * 2); bCtx.fill();
      });

      if (accentHex) {
        cCtx.fillStyle = accentHex;
        cCtx.fillRect(s * 0.08, s * 0.48, s * 0.34, Math.max(2, s * 0.025));
      }
    }, repX || 12, repY || 12);
  }

  // =========================================================================
  // REALISTIC SCULPTED HEIGHTMAP FUNCTIONS PER STAGE
  // =========================================================================
  function createHeightFunction(stageId, arenaRadius) {
    if (stageId === 'odessa') {
      // Rolling desert sand dunes! Gentle in battle center, rising toward canyon rim
      return function (x, z) {
        const d = Math.hypot(x, z);
        const dune =
          Math.sin(x * 0.045 + z * 0.025) * 1.45 +
          Math.cos(z * 0.055 - x * 0.02) * 1.15 +
          Math.sin((x + z) * 0.085) * 0.45;
        const rim = d > arenaRadius * 0.88 ? Math.pow((d - arenaRadius * 0.88) / 28, 1.8) * 12 : 0;
        return Math.max(0, dune + 2.2 + rim);
      };
    }
    if (stageId === 'jaburo') {
      // Undulating mossy rainforest floor with sunken riverbed channel & outer cliffs
      return function (x, z) {
        const d = Math.hypot(x, z);
        const hill = Math.sin(x * 0.04) * Math.cos(z * 0.045) * 1.9 + Math.sin((x - z) * 0.07) * 0.55;
        const river = Math.exp(-Math.pow((x - Math.sin(z * 0.03) * 16) / 14, 2)) * -1.4;
        const rim = d > arenaRadius * 0.88 ? Math.pow((d - arenaRadius * 0.88) / 24, 1.8) * 15 : 0;
        return Math.max(0, hill + river + 1.9 + rim);
      };
    }
    if (stageId === 'arctic') {
      // Flat central frozen airbase tarmac flanked by sculpted snowdrifts & glacier ridge
      return function (x, z) {
        const d = Math.hypot(x, z);
        const runwayMask = Math.min(1, Math.max(0, (Math.abs(x) - 18) / 20));
        const drift = (Math.sin(x * 0.05 + z * 0.03) * 1.5 + Math.cos(z * 0.06) * 1.1 + 1.8) * runwayMask;
        const rim = d > arenaRadius * 0.9 ? Math.pow((d - arenaRadius * 0.9) / 25, 1.8) * 16 : 0;
        return Math.max(0, drift + rim);
      };
    }
    // Flat tactical ground / asphalt / colony deck / harbor water / space deck
    return function () { return 0; };
  }

  function createSkyDome(stageDef) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, stageDef.skyTop);
    g.addColorStop(0.52, stageDef.skyMid);
    g.addColorStop(1, stageDef.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.globalAlpha = stageDef.type === 'space' ? 0.24 : 0.16;
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = stageDef.type === 'space'
        ? (stageDef.id === 'abaoaqu' ? '#ef4444' : '#8b5cf6')
        : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(Math.random() * 256, 62 + Math.random() * 92, 28 + Math.random() * 58, 6 + Math.random() * 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    return new THREE.Mesh(
      new THREE.SphereGeometry(400, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
    );
  }

  // =========================================================================
  // MAIN STAGE BUILDER
  // =========================================================================
  function buildStageScene(scene, stageDef, quality) {
    const group = new THREE.Group();
    scene.add(group);
    const obstacles = [];
    const animatedProps = [];
    const scrollingTextures = [];

    const texSize = quality === 'low' ? 128 : (quality === 'high' ? 192 : 160);
    const propTexSize = quality === 'low' ? 96 : 128;
    const R = stageDef.arenaRadius;
    const getGroundHeight = createHeightFunction(stageDef.id, R);

    scene.background = new THREE.Color(stageDef.sky);
    scene.fog = new THREE.FogExp2(stageDef.fog, stageDef.type === 'space' ? 0.0017 : 0.0033);

    group.add(createSkyDome(stageDef));

    // Three-point outdoor/space illumination
    const hemi = new THREE.HemisphereLight(stageDef.ambient, 0x18201b, 0.94);
    group.add(hemi);

    const sp = stageDef.sunPos || [70, 110, 50];
    const sun = new THREE.DirectionalLight(stageDef.sun, 1.35);
    sun.position.set(sp[0], sp[1], sp[2]);
    if (quality !== 'low') {
      sun.castShadow = true;
      sun.shadow.mapSize.width = quality === 'high' ? 2048 : 1024;
      sun.shadow.mapSize.height = quality === 'high' ? 2048 : 1024;
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 360;
      const d = 140;
      sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
      sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    }
    group.add(sun);

    const rimLight = new THREE.DirectionalLight(stageDef.type === 'space' ? 0xff4d6d : 0x7dd3fc, 0.45);
    rimLight.position.set(-sp[0], 45, -sp[2]);
    group.add(rimLight);

    const rng = makeRng(stageDef.id);

    // ---- Build Realistic Textured Ground / Heightmap Terrain ----
    let groundPBR;
    let groundRough = 0.88;
    let groundMetal = 0.06;
    let groundBumpScale = 1.4;
    let groundOpacity = 1.0;

    if (stageDef.id === 'odessa') {
      groundPBR = makeDesertSandPBR(texSize);
      groundRough = 0.92; groundBumpScale = 1.8;
    } else if (stageDef.id === 'jaburo') {
      groundPBR = makeJungleFloorPBR(texSize);
      groundRough = 0.90; groundBumpScale = 1.7;
    } else if (stageDef.id === 'newyork') {
      groundPBR = makeUrbanAsphaltPBR(texSize);
      groundRough = 0.82; groundMetal = 0.1; groundBumpScale = 1.2;
    } else if (stageDef.id === 'side7') {
      groundPBR = makeColonyDeckPBR(texSize);
      groundRough = 0.52; groundMetal = 0.35; groundBumpScale = 0.9;
    } else if (stageDef.id === 'arctic') {
      groundPBR = makeSnowTerrainPBR(texSize);
      groundRough = 0.48; groundMetal = 0.08; groundBumpScale = 1.4;
    } else if (stageDef.id === 'port') {
      groundPBR = makeOceanWaterPBR(texSize);
      groundRough = 0.16; groundMetal = 0.42; groundBumpScale = 1.3;
      scrollingTextures.push({ tex: groundPBR.map, vx: 0.014, vy: 0.008 });
      scrollingTextures.push({ tex: groundPBR.bumpMap, vx: 0.014, vy: 0.008 });
    } else if (stageDef.id === 'solomon') {
      groundPBR = makeFortressArmorPBR(texSize, 'rgba(139,92,246,0.35)', 14, 14);
      groundRough = 0.55; groundMetal = 0.5; groundBumpScale = 0.8; groundOpacity = 0.24;
    } else {
      groundPBR = makeFortressArmorPBR(texSize, 'rgba(239,68,68,0.52)', 16, 16);
      groundRough = 0.48; groundMetal = 0.58; groundBumpScale = 1.3; groundOpacity = 0.82;
    }

    const isHilly = (stageDef.id === 'odessa' || stageDef.id === 'jaburo' || stageDef.id === 'arctic');
    const segs = isHilly ? (quality === 'low' ? 38 : 68) : 16;
    const terrainSpan = (R + 68) * 2;
    const groundGeo = new THREE.PlaneGeometry(terrainSpan, terrainSpan, segs, segs);
    groundGeo.rotateX(-Math.PI / 2);

    if (isHilly && groundGeo.attributes && groundGeo.attributes.position) {
      const posAttr = groundGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        posAttr.setY(i, getGroundHeight(vx, vz));
      }
      if (typeof groundGeo.computeVertexNormals === 'function') groundGeo.computeVertexNormals();
    }

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundPBR.map,
      bumpMap: groundPBR.bumpMap,
      bumpScale: groundBumpScale,
      roughness: groundRough,
      metalness: groundMetal,
      transparent: groundOpacity < 1.0,
      opacity: groundOpacity
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    group.add(groundMesh);

    // Arena Boundary Perimeter Ring (conforms directly to sculpted terrain height!)
    const ringGeo = new THREE.RingGeometry(R - 0.9, R + 0.5, 84, 1);
    ringGeo.rotateX(-Math.PI / 2);
    if (isHilly && ringGeo.attributes && ringGeo.attributes.position) {
      const rp = ringGeo.attributes.position;
      for (let i = 0; i < rp.count; i++) {
        const rx = rp.getX(i);
        const rz = rp.getZ(i);
        rp.setY(i, getGroundHeight(rx, rz) + 0.45);
      }
    }
    const borderRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xd4a843, transparent: true, opacity: 0.58, side: THREE.DoubleSide })
    );
    if (!isHilly) borderRing.position.y = 0.25;
    group.add(borderRing);

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const px = Math.cos(a) * R;
      const pz = Math.sin(a) * R;
      const py = getGroundHeight(px, pz);
      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.62, 11, 6),
        new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.42 })
      );
      pylon.position.set(px, py + 5.5, pz);
      group.add(pylon);
    }

    function addBoxObstacle(x, baseY, z, w, h, d, matOpts) {
      const m = new THREE.MeshStandardMaterial(Object.assign({
        color: 0xffffff,
        metalness: 0.22,
        roughness: 0.72
      }, matOpts));
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, baseY + h / 2, z);
      mesh.castShadow = quality !== 'low';
      mesh.receiveShadow = true;
      group.add(mesh);
      obstacles.push({ x, y: baseY + h / 2, z, hx: w / 2, hy: h / 2, hz: d / 2 });
      return mesh;
    }

    // ---- Stage-Specific Detailed Props, Textures & Horizon Vistas ----
    if (stageDef.id === 'odessa') {
      const rockPBR = makeSandstoneRockPBR(propTexSize);
      const domePBR = makeConcretePBR(propTexSize, 88, 114, 84, 3, 2);

      // Desert sun disc
      const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(30, 24), new THREE.MeshBasicMaterial({ color: 0xfff7cc, fog: false }));
      sunDisc.position.set(175, 145, 90);
      sunDisc.lookAt(0, 0, 0);
      group.add(sunDisc);

      // Sculpted Stratified Rock Mesas & Desert Ridges
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + rng() * 0.3;
        const dist = 28 + rng() * 68;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist;
        const gy = getGroundHeight(x, z) - 0.6;
        const rad = 6 + rng() * 6.5;
        const h = 9 + rng() * 19;

        const rockMat = new THREE.MeshStandardMaterial({
          map: rockPBR.map, bumpMap: rockPBR.bumpMap, bumpScale: 2.2,
          roughness: 0.92, metalness: 0.04
        });
        // Tapered natural mesa silhouette (octagonal flat-top rock pillar)
        const mesa = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.72, rad * 1.12, h, 8), rockMat);
        mesa.position.set(x, gy + h / 2, z);
        mesa.rotation.y = rng() * Math.PI;
        mesa.castShadow = quality !== 'low';
        mesa.receiveShadow = true;
        group.add(mesa);
        obstacles.push({ x, y: gy + h / 2, z, hx: rad * 0.85, hy: h / 2, hz: rad * 0.85 });
      }

      // Zeon Armored Resource Supply Domes + Mining Derricks
      [[-32, -26], [36, 28]].forEach(([dx, dz]) => {
        const gy = getGroundHeight(dx, dz) - 0.5;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ map: domePBR.map, bumpMap: domePBR.bumpMap, bumpScale: 1.0, metalness: 0.48, roughness: 0.48 })
        );
        dome.position.set(dx, gy, dz);
        dome.castShadow = quality !== 'low';
        const ring = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.5, 8, 24), new THREE.MeshStandardMaterial({ color: 0x334136, metalness: 0.6, roughness: 0.4 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(dx, gy + 0.5, dz);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2a6d }));
        beacon.position.set(dx, gy + 11.4, dz);
        group.add(dome, ring, beacon);
        obstacles.push({ x: dx, y: gy + 5, z: dz, hx: 9.5, hy: 5, hz: 9.5 });
      });

      // Distant Canyon Mountain Horizon Ring
      const farRockMat = new THREE.MeshStandardMaterial({ map: rockPBR.map, roughness: 0.95 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const d = R + 58 + rng() * 26;
        const mh = 26 + rng() * 34;
        const mtn = new THREE.Mesh(new THREE.ConeGeometry(28 + rng() * 16, mh, 6), farRockMat);
        mtn.position.set(Math.cos(a) * d, mh * 0.45, Math.sin(a) * d);
        group.add(mtn);
      }
    } else if (stageDef.id === 'jaburo') {
      const barkPBR = makeBarkPBR(propTexSize);
      const leafPBR = makeFoliagePBR(propTexSize);
      const bunkerPBR = makeConcretePBR(propTexSize, 108, 118, 108, 2, 2);

      const barkMat = new THREE.MeshStandardMaterial({ map: barkPBR.map, bumpMap: barkPBR.bumpMap, bumpScale: 2.0, roughness: 0.94 });
      const leafMat1 = new THREE.MeshStandardMaterial({ map: leafPBR.map, bumpMap: leafPBR.bumpMap, bumpScale: 1.5, roughness: 0.86 });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: 0xbef264, map: leafPBR.map, roughness: 0.84 });

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + rng() * 0.25;
        const dist = 24 + rng() * 68;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist;
        const gy = getGroundHeight(x, z) - 0.5;
        if (i % 3 === 0) {
          addBoxObstacle(x, gy, z, 14, 9, 14, { map: bunkerPBR.map, bumpMap: bunkerPBR.bumpMap, bumpScale: 1.4, roughness: 0.82 });
          // Bunker dark firing slit + rotating radar dish
          const slit = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, 14.3), new THREE.MeshBasicMaterial({ color: 0x0f1512 }));
          slit.position.set(x, gy + 6.5, z);
          const dish = new THREE.Mesh(
            new THREE.CylinderGeometry(3.2, 0.5, 1.2, 10),
            new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.35 })
          );
          dish.position.set(x, gy + 11.2, z);
          dish.rotation.z = 0.5;
          group.add(slit, dish);
          animatedProps.push({ mesh: dish, spinY: 0.9 });
        } else {
          const h = 18 + rng() * 16;
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 3.0, h, 8), barkMat);
          trunk.position.set(x, gy + h / 2, z);
          trunk.castShadow = quality !== 'low';
          trunk.receiveShadow = true;
          const c1 = new THREE.Mesh(new THREE.ConeGeometry(13, 13, 9), leafMat1);
          c1.position.set(x, gy + h + 3, z);
          const c2 = new THREE.Mesh(new THREE.ConeGeometry(9.5, 10, 9), leafMat2);
          c2.position.set(x, gy + h + 9.5, z);
          group.add(trunk, c1, c2);
          obstacles.push({ x, y: gy + h / 2, z, hx: 2.4, hy: h / 2, hz: 2.4 });
        }
      }
      // Surrounding Rainforest Valley Cliffs
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const d = R + 54;
        const c = new THREE.Mesh(new THREE.ConeGeometry(30, 44 + rng() * 20, 7), leafMat1);
        c.position.set(Math.cos(a) * d, 20, Math.sin(a) * d);
        group.add(c);
      }
    } else if (stageDef.id === 'newyork') {
      const sunset = new THREE.Mesh(new THREE.CircleGeometry(44, 28), new THREE.MeshBasicMaterial({ color: 0xffa94d, fog: false }));
      sunset.position.set(-165, 62, -225);
      sunset.lookAt(0, 20, 0);
      group.add(sunset);

      const bldgPBR = makeSkyscraperPBR(propTexSize, '#42454f', 'rgba(251,191,36,0.78)', true);
      const roofPBR = makeConcretePBR(propTexSize, 88, 86, 92, 2, 2);
      const coords = [
        [-42, -42], [0, -48], [42, -42],
        [-48, 0], [48, 0],
        [-42, 42], [0, 48], [42, 42],
        [-22, -18], [24, 20], [-26, 26], [26, -24]
      ];
      coords.forEach(([bx, bz]) => {
        const w = 13 + rng() * 7;
        const d = 13 + rng() * 7;
        const h = 14 + rng() * 28;
        addBoxObstacle(bx, 0, bz, w, h, d, { map: bldgPBR.map, bumpMap: bldgPBR.bumpMap, bumpScale: 1.5, metalness: 0.35, roughness: 0.62 });
        // Rooftop parapet & HVAC detail
        const hvac = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.45, 2.2, d * 0.45),
          new THREE.MeshStandardMaterial({ map: roofPBR.map, roughness: 0.85 })
        );
        hvac.position.set(bx, h + 1.1, bz);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.5, 6), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
        ant.position.set(bx + w * 0.25, h + 2.75, bz - d * 0.25);
        const light = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        light.position.set(bx + w * 0.25, h + 5.7, bz - d * 0.25);
        group.add(hvac, ant, light);
      });
      // Distant Silhouetted Outer City Skyline
      const farMat = new THREE.MeshStandardMaterial({ map: bldgPBR.map, color: 0x6b5c66, roughness: 0.8 });
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const d = R + 55 + rng() * 25;
        const bh = 32 + rng() * 55;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(16 + rng() * 10, bh, 16 + rng() * 10), farMat);
        tower.position.set(Math.cos(a) * d, bh / 2, Math.sin(a) * d);
        group.add(tower);
      }
    } else if (stageDef.id === 'side7') {
      const colPBR = makeSkyscraperPBR(propTexSize, '#9db0c4', 'rgba(224,242,254,0.88)', false);
      for (let i = -2; i <= 2; i++) {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(R * 0.98, 2.6, 10, 42, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xb8d4eb, emissive: 0x38bdf8, emissiveIntensity: 0.22, metalness: 0.55, roughness: 0.35 })
        );
        arch.position.set(0, 0, i * 42);
        group.add(arch);
      }
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const dist = 30 + rng() * 62;
        const w = 12 + rng() * 8;
        const h = 10 + rng() * 20;
        addBoxObstacle(Math.cos(ang) * dist, 0, Math.sin(ang) * dist, w, h, w, {
          map: colPBR.map, bumpMap: colPBR.bumpMap, bumpScale: 1.2, metalness: 0.45, roughness: 0.42
        });
      }
    } else if (stageDef.id === 'arctic') {
      const icePBR = makeGlacialIcePBR(propTexSize);
      const hangarPBR = makeConcretePBR(propTexSize, 96, 114, 130, 3, 2);

      // Central frozen runway strip
      const runway = new THREE.Mesh(
        new THREE.PlaneGeometry(24, R * 1.75),
        new THREE.MeshStandardMaterial({ map: hangarPBR.map, bumpMap: hangarPBR.bumpMap, bumpScale: 0.8, roughness: 0.58, metalness: 0.25 })
      );
      runway.rotation.x = -Math.PI / 2;
      runway.position.y = 0.08;
      runway.receiveShadow = true;
      group.add(runway);

      // Multi-band glowing Aurora Borealis curtains
      [
        { y: 92, z: -155, col: 0x34d399, op: 0.26 },
        { y: 110, z: -138, col: 0x38bdf8, op: 0.20 },
        { y: 100, z: -170, col: 0xa78bfa, op: 0.16 }
      ].forEach((a, idx) => {
        const ribbon = new THREE.Mesh(
          new THREE.PlaneGeometry(380, 58),
          new THREE.MeshBasicMaterial({ color: a.col, transparent: true, opacity: a.op, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })
        );
        ribbon.position.set((idx - 1) * 35, a.y, a.z);
        group.add(ribbon);
      });

      const iceMat = new THREE.MeshStandardMaterial({
        map: icePBR.map, bumpMap: icePBR.bumpMap, bumpScale: 2.0,
        roughness: 0.22, metalness: 0.18
      });

      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + rng() * 0.2;
        const dist = 30 + rng() * 64;
        const x = Math.cos(ang) * dist;
        const z = Math.sin(ang) * dist;
        const gy = getGroundHeight(x, z) - 0.5;
        if (i % 3 === 0) {
          addBoxObstacle(x, gy, z, 18, 10, 12, { map: hangarPBR.map, bumpMap: hangarPBR.bumpMap, bumpScale: 1.2, metalness: 0.55, roughness: 0.45 });
        } else {
          const rad = 5.5 + rng() * 4.5;
          const h = 14 + rng() * 22;
          const berg = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.45, rad * 1.15, h, 6), iceMat);
          berg.position.set(x, gy + h / 2, z);
          berg.rotation.y = rng() * Math.PI;
          berg.castShadow = quality !== 'low';
          berg.receiveShadow = true;
          group.add(berg);
          obstacles.push({ x, y: gy + h / 2, z, hx: rad * 0.8, hy: h / 2, hz: rad * 0.8 });
        }
      }
      // Surrounding Glacial Ridge
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const d = R + 60;
        const peak = new THREE.Mesh(new THREE.ConeGeometry(28 + rng() * 14, 38 + rng() * 28, 5), iceMat);
        peak.position.set(Math.cos(a) * d, 18, Math.sin(a) * d);
        group.add(peak);
      }
    } else if (stageDef.id === 'port') {
      const pierPBR = makeConcretePBR(propTexSize, 96, 108, 118, 3, 8);
      const hullPBR = makeFortressArmorPBR(propTexSize, 'rgba(212,168,67,0.35)', 4, 8);

      // Textured Concrete Pier & Harbor Islands
      addBoxObstacle(-44, 0, 0, 26, 6, 85, { map: pierPBR.map, bumpMap: pierPBR.bumpMap, bumpScale: 1.3, roughness: 0.72 });
      addBoxObstacle(0, 0, -52, 24, 8, 16, { map: pierPBR.map, bumpMap: pierPBR.bumpMap, bumpScale: 1.3, roughness: 0.75 });
      addBoxObstacle(0, 0, 52, 24, 8, 16, { map: pierPBR.map, bumpMap: pierPBR.bumpMap, bumpScale: 1.3, roughness: 0.75 });

      // Moored Zeon Musai-class Cruiser with riveted armor plating
      addBoxObstacle(48, 0, -10, 18, 12, 68, { color: 0x6f8f73, map: hullPBR.map, bumpMap: hullPBR.bumpMap, bumpScale: 1.4, metalness: 0.6, roughness: 0.42 });
      addBoxObstacle(48, 12, -18, 10, 14, 16, { color: 0x5c7860, map: hullPBR.map, bumpMap: hullPBR.bumpMap, bumpScale: 1.4, metalness: 0.62, roughness: 0.40 });
      [-10, 10].forEach(ex => {
        const pod = new THREE.Mesh(
          new THREE.CylinderGeometry(3.2, 3.6, 18, 12),
          new THREE.MeshStandardMaterial({ color: 0x58705c, map: hullPBR.map, metalness: 0.65, roughness: 0.38 })
        );
        pod.rotation.x = Math.PI / 2;
        pod.position.set(48 + ex, 9, 26);
        group.add(pod);
      });

      // Searchlights + Steel Gantry Crane Frame over Pier
      [[-32, -30], [-32, 30]].forEach(([sx, sz]) => {
        const beam = new THREE.Mesh(
          new THREE.ConeGeometry(12, 74, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        beam.position.set(sx, 37, sz);
        beam.rotation.z = -0.35;
        group.add(beam);
      });

      // Corrugated Weathered Shipping Containers
      const containerColors = [0x991b1b, 0x1e40af, 0x3f6212, 0xb45309];
      const containerPBRs = containerColors.map(c => makeContainerPBR(Math.min(128, texSize), c));
      for (let i = 0; i < 10; i++) {
        const cx = -36 + (i % 2) * 14;
        const cz = -32 + Math.floor(i / 2) * 16;
        const cp = containerPBRs[i % containerPBRs.length];
        addBoxObstacle(cx, 6, cz, 8, 6, 12, { map: cp.map, bumpMap: cp.bumpMap, bumpScale: 1.6, metalness: 0.45, roughness: 0.58 });
      }
    } else if (stageDef.id === 'solomon' || stageDef.id === 'abaoaqu') {
      // Full 360-degree Starfield
      const starGeo = new THREE.BufferGeometry();
      const starCount = quality === 'low' ? 650 : 1700;
      const pos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const rad = 225 + Math.random() * 145;
        pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = rad * Math.cos(phi);
        pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      group.add(new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, transparent: true, opacity: 0.92, fog: false })
      ));

      // Textured Distant Planet / Earth Sphere
      const planetPBR = stageDef.id === 'solomon' ? makeOceanWaterPBR(128) : makeAsteroidPBR(128);
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(42, 26, 20),
        new THREE.MeshStandardMaterial({
          map: planetPBR.map,
          color: stageDef.id === 'solomon' ? 0x60a5fa : 0xb91c1c,
          emissive: stageDef.id === 'solomon' ? 0x1d4ed8 : 0x7f1d1d,
          emissiveIntensity: 0.42,
          roughness: 0.65,
          fog: false
        })
      );
      planet.position.set(175, 118, -215);
      group.add(planet);

      if (stageDef.id === 'solomon') {
        const astPBR = makeAsteroidPBR(propTexSize);
        const astMat = new THREE.MeshStandardMaterial({
          map: astPBR.map, bumpMap: astPBR.bumpMap, bumpScale: 2.6,
          roughness: 0.92, metalness: 0.14
        });
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2 + rng() * 0.3;
          const dist = 26 + rng() * 78;
          const alt = 4 + rng() * 44;
          const sz = 9 + rng() * 13;
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(sz * 0.62, 1), astMat);
          rock.position.set(Math.cos(ang) * dist, alt, Math.sin(ang) * dist);
          rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
          rock.scale.set(0.85 + rng() * 0.35, 0.78 + rng() * 0.4, 0.85 + rng() * 0.35);
          group.add(rock);
          animatedProps.push({ mesh: rock, spinY: (rng() - 0.5) * 0.12 });
          obstacles.push({
            x: rock.position.x, y: alt, z: rock.position.z,
            hx: sz * 0.48, hy: sz * 0.48, hz: sz * 0.48
          });
        }
      } else {
        const fortPBR = makeFortressArmorPBR(propTexSize, 'rgba(239,68,68,0.75)', 2, 3);
        for (let i = 0; i < 14; i++) {
          const ang = (i / 14) * Math.PI * 2;
          const dist = 30 + rng() * 72;
          const h = 14 + rng() * 28;
          const w = 12 + rng() * 10;
          const x = Math.cos(ang) * dist;
          const z = Math.sin(ang) * dist;
          addBoxObstacle(x, 0, z, w, h, w, {
            map: fortPBR.map, bumpMap: fortPBR.bumpMap, bumpScale: 1.8,
            metalness: 0.62, roughness: 0.40,
            emissive: i % 4 === 0 ? 0x5c1111 : 0x000000, emissiveIntensity: i % 4 === 0 ? 0.5 : 0
          });
          // Twin heavy fortress gun barrels on every 3rd bastion
          if (i % 3 === 0) {
            [-1.2, 1.2].forEach(bx => {
              const barrel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.45, 0.6, 8, 8),
                new THREE.MeshStandardMaterial({ color: 0x3f3a47, metalness: 0.75, roughness: 0.35 })
              );
              barrel.position.set(x + bx, h + 2.5, z);
              barrel.rotation.x = 0.6;
              group.add(barrel);
            });
          }
        }
        addBoxObstacle(0, 0, 0, 18, 12, 18, {
          map: fortPBR.map, bumpMap: fortPBR.bumpMap, bumpScale: 2.0,
          metalness: 0.68, roughness: 0.36, emissive: 0x450a0a, emissiveIntensity: 0.45
        });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.8, 14, 14), new THREE.MeshBasicMaterial({ color: 0xff2a6d }));
        beacon.position.set(0, 14.8, 0);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.25, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        halo.position.set(0, 14.8, 0);
        group.add(beacon, halo);
        animatedProps.push({ mesh: halo, spinY: 1.4, spinX: 0.7 });
      }
    }

    // Drifting Ambient Atmospheric Particles
    const ambCount = quality === 'low' ? 90 : 220;
    const ambGeo = new THREE.BufferGeometry();
    const ambPos = new Float32Array(ambCount * 3);
    for (let i = 0; i < ambCount; i++) {
      ambPos[i * 3] = (Math.random() - 0.5) * R * 1.8;
      ambPos[i * 3 + 1] = Math.random() * 70 + 4;
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * R * 1.8;
    }
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
    const ambientParticles = new THREE.Points(
      ambGeo,
      new THREE.PointsMaterial({
        color: stageDef.particleColor || 0xffffff,
        size: stageDef.id === 'arctic' ? 1.15 : 0.75,
        transparent: true,
        opacity: 0.55
      })
    );
    group.add(ambientParticles);

    return { group, obstacles, animatedProps, ambientParticles, scrollingTextures, getGroundHeight };
  }

  global.StageCatalog = {
    STAGES,
    getStageById,
    buildStageScene
  };
})(window);
