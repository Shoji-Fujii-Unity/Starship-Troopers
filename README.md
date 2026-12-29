# STARSHIP TROOPERS

**Zeon-Inspired 3D Mecha Versus Action Game** (HTML5 / Three.js)  
スマートフォン（横画面）・PC・ゲームパッド対応 3Dモビルスーツ対戦アクション

[日本語](#-日本語) | [English](#-english) | [中文](#-中文)

---

## 🇯🇵 日本語

### 概要
**STARSHIP TROOPERS** は、「機動戦士ガンダム 連邦vs.ジオンDX」の対戦アクションシステムと、ジオン公国軍の重厚なメカニック・UIデザインを参考にして制作されたブラウザ用3Dロボット対戦ゲームです。  
外部ライブラリー（Three.js・Webフォント）はすべてCDNからオンライン取得し、専用フォルダ内で動作します。PC・スマートフォン（横画面）・ゲームパッドのすべてに対応しています。

### 主な特徴
- **連邦vs.ジオンDX系バトルシステム**
  - **チームコストゲージ (1000 / 600)** と撃墜時のコストオーバー再出撃ルール
  - **赤ロック / 緑ロック** のロックオンカメラ & 偏差射撃誘導、画面外敵機マーカー、キルフィード
  - **ブーストゲージ / オーバーヒート / ブーストダッシュキャンセル / 虹ステ（ステップキャンセル）**
  - **ヒットストップ付き格闘ホーミング連撃**、**ジャストガード（0ダメージ＋ブースト＆覚醒回復）**、**ジオン魂・覚醒**、**スローモーション劇的KOフィニッシュ**
  - 2v2での **僚機AIコマンド指示（集中攻撃 / 分散戦闘 / 回避重視）**、フリー演習でのAI切替＆無限ブースト機能
- **ジオン軍インスパイアのリアルPBR造形 & 3D環境**
  - 全機体にPBR装甲テクスチャ（パネルライン・塗装剥がれ・ジオン紋章シールドデカール・環境反射）を採用
  - 全ステージにPBR地形テクスチャ・立体起伏・アニメーション海面・爆撃焦げ跡・砂塵／雪煙パーティクルを実装
- **4つのゲームモード**: `2v2 チームコスト戦` / `1v1 エース決闘` / `サバイバル作戦` / `フリー演習`
- **充実の12機体 & 8ステージ**（地上・低重力コロニー・無重力宇宙、ハンガーおまかせ編成対応）
- **サウンド ON/OFF**: Web Audio APIによるマルチトラック軍楽BGM（覚醒・低コスト時のクライマックス変化付き）と立体効果音を搭載し、ワンクリックでON/OFF切替可能
- **3言語リアルタイム切替**: 日本語 / English / 中文
- **ローカルセーブ＆戦功勲章システム**: 戦績・階級（二等兵〜公国のエース）・**全10種のジオン戦功勲章**・設定を `localStorage` に自動保存（JSONエクスポート/インポート対応）
- **スマホ横画面最適化 & フルゲームパッド対応（振動フィードバック付き）**: Xbox / PlayStation / Switch Pro / Bluetoothコントローラー対応（ガンダムVS配列・アクション配列の2種）

### 収録ユニット（全12機）
| 型式 | 機体名 | コスト | 特徴・主な武装 |
|---|---|---|---|
| MS-06F | ザク・ヴァンガード | 200 | 汎用標準機（120mmマシンガン / クラッカー / ヒートホーク / バズーカ） |
| MS-06S | クリムゾン・コメット | 300 | 紅の高機動エース機（指揮官バズーカ / 連射 / 彗星キック / 3倍速突撃） |
| MS-07B | テンペスト・グフ | 250 | 格闘特化機（フィンガーバルカン / 電撃ヒートロッド / ヒートサーベル） |
| MS-09 | ファントム・ドム | 300 | 重装甲ホバー機（ジャイアントバズ / 胸部拡散ビーム / ジェットストリーム砲撃） |
| MSM-07 | クラーケン・ズゴック | 250 | 水陸両用格闘機（腕部メガ粒子砲 / 頭部6連ミサイル / アイアンネイル） |
| MSM-04 | ベヒーモス・アッガイ | 200 | 隠密援護機（バルカン / 6連ロケット / ステルス・ジャマー迷彩） |
| MS-14A | ヴァルキリー・ゲルググ | 350 | 高出力万能エース（ビームライフル / ナギナタ投擲 / フルチャージ照射） |
| MS-18E | ブリッツ・ケンプファー | 350 | 超火力強襲機（二連バズーカ / ショットガン / チェーンマイン爆破） |
| YMS-15 | パラディン・ギャン | 300 | 騎士道白兵機（ニードルミサイル / ハイドボンブ機雷 / 連続突き） |
| MSN-02 | ソブリン・ジオング | 400 | NT専用決戦機（両腕5連メガ粒子砲 / 有線オールレンジ攻撃 / 一斉照射） |
| MS-06K | バスティオン・ザクキャノン | 200 | 長距離砲撃支援（肩部180mmキャノン / ビッグガンミサイル / 3連榴弾斉射） |
| MS-14Jg | イェーガー・スナイパー | 350 | 精密狙撃エース（3点射ビームマシンガン / スポットガン / 超高速狙撃砲） |

### 収録ステージ（全8種）
1. **オデッサ鉱山砂漠**（地上 1.0G）
2. **ジャブロー密林基地**（地上 1.0G）
3. **廃墟都市・ニューヤーク**（地上 1.0G・高層ビル屋上乗降可能）
4. **サイド7 コロニー内部**（低重力 0.6G）
5. **北極基地・サイクロプス**（地上 1.0G）
6. **キャリフォルニア軍港**（地上 1.0G・停泊巡洋艦あり）
7. **ソロモン暗礁宙域**（宇宙 0G・立体3D空間戦）
8. **最終要塞ア・バオア・クー**（宇宙 0G・要塞砲台決戦）

### 操作方法
- **PC (キーボード & マウス)**
  - `W A S D` / 矢印キー: 移動（素早く2回でステップ回避）
  - `Space` / `Shift`: ジャンプ・上昇（2連打で高速ブーストダッシュ）
  - `左クリック` / `J`: メイン射撃
  - `右クリック` / `U`: サブ射撃
  - `F` / `K`: 格闘攻撃（赤ロックでホーミング連撃）
  - `E` / `L`: 特殊アクション / 必殺技
  - `Q` / `Tab`: ロックオン対象切替
  - `C` / `Ctrl`: シールド防御
  - `R`: ジオン魂・覚醒発動（50%以上）
  - `1` / `2` / `3`: 僚機指示（集中 / 分散 / 回避）
  - `Esc` / `P`: ポーズ
- **ゲームパッド（ガンダムVS配列）**
  - 左スティック / 十字キー: 移動（`L3` でステップ） / 右スティック: カメラ調整
  - `A / ×`: ブースト・ジャンプ / `X / □`: メイン射撃 / `Y / △`: 格闘 / `B / ○`: ロック切替
  - `RB / R1`: サブ射撃 / `LB / L1`: 特殊 / `RT / R2`: 覚醒 / `LT / L2`: 僚機指示 / `R3 / Select`: ガード / `Start`: ポーズ
  - ※メニュー画面の操作もゲームパッドで行えます。
- **スマートフォン（横画面タッチ）**
  - 左側バーチャルスティックで移動（2回連続フリックでステップ）、右側ボタン群で射撃・格闘・ブースト・サブ・特殊・防御・ロック・覚醒を同時操作可能。

### 起動方法
インターネット接続環境（Three.js CDN取得のため）にて、本フォルダ内の `index.html` をブラウザで直接開くか、ローカルWebサーバー（例：`npx serve .` や `python -m http.server`）で配信してアクセスしてください。

---

## 🇺🇸 English

### Overview
**STARSHIP TROOPERS** is a browser-based 3D mecha versus action game inspired by **Mobile Suit Gundam: Federation vs. Zeon DX** and styled after the **Principality of Zeon** military aesthetic.  
External libraries (Three.js and fonts) are loaded directly via CDN, and the entire game lives inside its own dedicated folder. Play seamlessly on **Desktop PC**, **Smartphones (Landscape Mode)**, and **Gamepads**.

### Key Features
- **Federation vs. Zeon DX Combat Mechanics**
  - **Team Cost Gauge (1000 / 600)** with authentic **Cost-Over** reduced-HP respawn rules
  - **Red Lock / Green Lock** tracking camera, off-screen directional threat arrows, and live tactical kill feed
  - **Boost Gauge, Overheat, Boost-Dash Cancels, and Rainbow Step Cancels** (cuts enemy homing!)
  - **Hit-Stop Melee Combos**, **3D Energy Shield & Just Guard** (0 damage + boost/spirit refill), **Zeon Spirit Overdrive**, and **Slow-Motion Dramatic KO Finale**
  - **Wingman AI Tactical Commands** in 2v2 (`Focus`, `Split`, `Evade`) & live **Training Control Bar** (AI mode / Infinite Boost / Reset)
- **Realistic PBR Zeon Aesthetic**: Per-unit weathered metallic armor (`map` + `bumpMap` + `roughnessMap`), Zeon emblem shield decals, dynamic cube-map reflections, PBR sculpted terrain with animated harbor water, ground blast scorches, and sweeping CRT radar.
- **4 Game Modes**: `2v2 Team Cost Battle`, `1v1 Ace Duel`, `Survival Operation`, and `Free Training`.
- **12 Distinct Playable Mobile Suits & 8 Diverse 3D Stages** (Ground `1.0G`, Low-G Colony `0.6G`, and Zero-G Space `0G`, plus Random Sortie builder).
- **Sound ON/OFF Toggle**: Multi-track procedural Web Audio BGM (with dynamic Climax Overdrive escalation) and layered mecha SFX with instant ON/OFF and separate BGM/SFX volume sliders.
- **Tri-Lingual Support**: Instant switching between **Japanese**, **English**, and **Simplified Chinese**.
- **Local Save Data & 10 Military Medals**: Pilot callsign, rank progression (Private to Ace of Vanguard), **10 unlockable Zeon Medals**, combat stats, and preferences are automatically stored in `localStorage` (with JSON Export/Import & Reset).
- **Full Gamepad (with Haptic Rumble) & Landscape Mobile Support**: Compatible with Xbox, PlayStation, Switch Pro, and mobile Bluetooth controllers (*Gundam VS* and *Action Shooter* presets), plus multi-touch virtual landscape controls.

### Playable Units (12 Mobile Suits)
| Model | Unit Name | Cost | Role & Signature Loadout |
|---|---|---|---|
| MS-06F | Zaku Vanguard | 200 | All-Rounder (120mm MG, Cracker x3, Heat Hawk, Heavy Bazooka) |
| MS-06S | Crimson Comet | 300 | High-Speed Ace (Commander Bazooka, Rapid Burst, Comet Kick, 3x Speed Rush) |
| MS-07B | Tempest Gouf | 250 | Melee Duelist (5-Barrel Finger Vulcan, Stun Heat Rod, Heat Saber) |
| MS-09 | Phantom Dom | 300 | Hover Artillery (Giant Bazooka, Chest Flash Beam, Jet Stream Barrage) |
| MSM-07 | Kraken Z'Gok | 250 | Amphibious Brawler (Palm Mega Particle Beam, 6-Tube Missiles, Iron Claws) |
| MSM-04 | Behemoth Acguy | 200 | Stealth Support (Arm Vulcan, 6-Tube Rocket Salvo, Optical Stealth Cloak) |
| MS-14A | Valkyrie Gelgoog | 350 | Elite All-Rounder (Beam Rifle, Naginata Throw, Twin Naginata, Mega Shot) |
| MS-18E | Blitzkrieg Kämpfer | 350 | Heavy Assault (Twin Giant Bazooka, Scatter Shotgun, Chain-Mine Demolition) |
| YMS-15 | Paladin Gyan | 300 | Knight Fencer (Needle Missile Shield, Hide-Bomb Mines, 4-Thrust Rapier) |
| MSN-02 | Sovereign Zeong | 400 | Newtype Prototype (Twin 5-Finger Mega Beams, Wire-Guided All-Range Bits, Full Barrage) |
| MS-06K | Bastion Zaku Cannon | 200 | Fire Support (Shoulder 180mm Cannon, Big-Gun Missiles, Triple Barrage) |
| MS-14Jg | Crimson Jäger | 350 | Beam Sniper Ace (3-Burst Beam MG, Wrist Spot-Beam, Hyper-Velocity Sniper Shot) |

### Battle Stages (8 Operational Theaters)
1. **Odessa Mining Desert** (Ground 1.0G)
2. **Jaburo Jungle Base** (Ground 1.0G)
3. **New York City Ruins** (Ground 1.0G — landable skyscraper rooftops)
4. **Side-7 Colony Interior** (Colony Low-G 0.6G)
5. **Arctic Base Cyclops** (Ground 1.0G)
6. **California Port Dock** (Ground 1.0G — pier & moored cruiser)
7. **Solomon Asteroid Belt** (Zero-G Space 0G)
8. **A Baoa Qu Fortress** (Zero-G Space 0G)

### Controls
- **PC (Keyboard & Mouse)**
  - `W A S D` / Arrows: Move (Double-tap for Boost Step)
  - `Space` / `Shift`: Jump & Boost (Double-tap for Boost Dash)
  - `Left Click` / `J`: Main Weapon | `Right Click` / `U`: Sub Weapon
  - `F` / `K`: Melee Homing Combo | `E` / `L`: Special Action
  - `Q` / `Tab`: Switch Lock-On Target | `C` / `Ctrl`: Shield Guard
  - `R`: Activate Zeon Spirit Overdrive (≥50%)
  - `1` / `2` / `3`: Ally Wingman Orders (Focus / Split / Evade) | `Esc` / `P`: Pause
- **Gamepad (Gundam VS Preset)**
  - Left Stick / D-Pad: Move (`L3`: Step) | Right Stick: Camera Adjust
  - `A / Cross`: Boost & Jump | `X / Square`: Main | `Y / Triangle`: Melee | `B / Circle`: Lock Switch
  - `RB / R1`: Sub | `LB / L1`: Special | `RT / R2`: Awakening | `LT / L2`: Ally Command | `R3 / Select`: Guard | `Start`: Pause
  - Gamepad navigation also works across menus!
- **Mobile Smartphone (Landscape Touch)**
  - Rotate device horizontally. Use Left Virtual Stick (double-flick to Step) and Right Multi-Touch Action Cluster (`SHOOT`, `MELEE`, `BOOST`, `SUB`, `SPEC`, `GUARD`, `LOCK`, `SPIRIT`, `CMD`).

### How to Play
Ensure an internet connection (to load Three.js from CDN), then open `index.html` directly in a modern browser or serve the folder over HTTP (`python -m http.server` / `npx serve .`).

---

## 🇨🇳 中文

### 游戏简介
**STARSHIP TROOPERS** 是一款灵感源自《机动战士高达 联邦VS吉翁DX》并采用**吉翁公国军**风格设计的 HTML5 3D 机甲对战动作游戏。  
所有外部库（Three.js 与字体）均通过网络 CDN 加载，游戏完整独立于专用文件夹中，支持 **PC 键鼠**、**智能手机横屏触控** 以及 **游戏手柄**。

### 核心特色
- **联邦VS吉翁DX 经典对战机制**
  - **团队战力成本槽（1000 / 600）** 与经典的 **成本超支（Cost-Over）残血再出击** 机制
  - **红锁 / 绿锁** 动态追踪视角、屏幕外敌机方向预警箭头与实时战术击坠播报
  - **喷射槽 / 过热惩罚 / 高速喷射取消（BD取消） / 彩虹垫步取消（切诱导）**
  - **格斗顿帧打击感**、**3D能量盾与精准防御（零伤+回复喷射与觉醒）**、**吉翁之魂觉醒**、**慢动作决胜KO特写**
  - 2v2 模式下可随时下达 **僚机 AI 战术指令**，自由演习内置实时 **AI状态切换与无限喷射控制条**
- **写实 PBR 吉翁风格美术设计**：单机专属旧化金属装甲 PBR 贴图（刻线、掉漆、吉翁纹章盾牌涂装、环境反射）、凹凸起伏地形与动态流动海面、地面焦痕与地形扬尘粒子、实时扫描 CRT 雷达。
- **4 种作战模式**：`2v2 团队成本战` / `1v1 王牌决斗` / `生存作战` / `自由演习`。
- **丰富内容：12 台特色机体 & 8 张立体 3D 地图**（涵盖地面 1.0G、殖民地低重力 0.6G、宇宙无重力 0G，支持机库一键随机编队）。
- **音效开关**：内置 Web Audio API 多音轨实时合成军乐 BGM（觉醒与低战力动态高潮加速）与分层战斗音效，支持一键开/关及独立音量调节。
- **三语无缝切换**：支持 **日本語 / English / 简体中文**。
- **本地存档与10枚战功勋章系统**：机师代号、军衔晋升（二等兵～公国王牌）、**10枚吉翁公国战功勋章**、战绩统计及偏好设置自动保存至浏览器 `localStorage`（支持 JSON 导出、导入与重置）。
- **手机横屏优化与完整手柄支持（含震动反馈）**：兼容 Xbox / PlayStation / Switch Pro 及手机蓝牙手柄（内置“高达VS经典”与“现代动作射击”两套按键方案），同时提供横屏多点触控虚拟摇杆与按键布局。

### 可选机体（共 12 台）
| 型号 | 机体名称 | 成本 | 定位与代表武装 |
|---|---|---|---|
| MS-06F | 扎古·先锋型 | 200 | 通用标准机（120mm机枪 / 三连手雷 / 热能斧 / 重型火箭筒强袭） |
| MS-06S | 赤红彗星指挥官型 | 300 | 高机动王牌机（指挥官火箭筒 / 高速连射 / 彗星飞踢 / 三倍速突袭） |
| MS-07B | 暴风古夫 | 250 | 白刃格斗特化机（五联装手指火神炮 / 电击热能鞭 / 热能军刀） |
| MS-09 | 幻影大魔 | 300 | 重装气垫炮击机（巨型火箭筒 / 胸部扩散闪光炮 / 喷射气流连射） |
| MSM-07 | 海妖魔蟹 | 250 | 水陆两用格斗机（腕部米加粒子炮 / 头部六联导弹 / 钢铁巨爪） |
| MSM-04 | 巨兽亚凯 | 200 | 隐蔽侦察援护机（腕部机炮 / 六联装火箭弹 / 光学隐身干扰） |
| MS-14A | 女武神勇士 | 350 | 高出力全能王牌（光束步枪 / 光束薙刀回旋投掷 / 蓄力光束炮） |
| MS-18E | 闪电战京宝梵 | 350 | 超火力强袭机（双联巨型火箭筒 / 重型霰弹枪 / 链式地雷爆破） |
| YMS-15 | 圣骑士强人 | 300 | 骑士白刃专精机（圆盾针刺导弹 / 浮游隐蔽机雷 / 光束疾刺连击） |
| MSN-02 | 霸主吉翁号 | 400 | 新人类决战试作机（双手十联米加粒子炮 / 有线全方位攻击 / 全弹照射） |
| MS-06K | 堡垒扎古加农 | 200 | 远程炮击支援机（肩部180mm加农炮 / 双联重型导弹舱 / 榴弹三连齐射） |
| MS-14Jg | 绯红猎兵狙击型 | 350 | 精密狙击王牌机（三连点射光束机枪 / 腕部光束点射 / 超远程穿甲光束） |

### 作战地图（共 8 张）
1. **奥德萨矿山沙漠**（地面 1.0G）
2. **贾布罗密林基地**（地面 1.0G）
3. **废墟都市·纽约**（地面 1.0G，可喷射登上高楼屋顶）
4. **卫星7号殖民地内部**（殖民卫星低重力 0.6G）
5. **北极基地·独眼巨人**（地面 1.0G）
6. **加利福尼亚军港**（地面 1.0G，含码头与停泊巡洋舰）
7. **所罗门暗礁宙域**（宇宙无重力 0G）
8. **阿·巴瓦·库要塞**（宇宙无重力 0G）

### 操作指南
- **PC 键盘与鼠标**
  - `W A S D` / 方向键：移动（快速双击触发喷射垫步）
  - `Space` / `Shift`：跳跃与喷射（双击高速推进冲刺）
  - `鼠标左键` / `J`：主武器射击 | `鼠标右键` / `U`：副武器射击
  - `F` / `K`：格斗突进连击 | `E` / `L`：特殊武装 / 必杀技
  - `Q` / `Tab`：切换锁定目标 | `C` / `Ctrl`：按住盾牌防御
  - `R`：发动吉翁之魂觉醒（能量 ≥ 50%）
  - `1` / `2` / `3`：僚机指令（集中 / 分散 / 回避） | `Esc` / `P`：暂停
- **游戏手柄（高达VS经典方案）**
  - 左摇杆 / 十字键：移动（`L3` 垫步） | 右摇杆：视角微调
  - `A / ×`：喷射跳跃 | `X / □`：主武器 | `Y / △`：格斗 | `B / ○`：切换锁定
  - `RB / R1`：副武器 | `LB / L1`：特殊技能 | `RT / R2`：觉醒 | `LT / L2`：僚机指令 | `R3 / Select`：防御 | `Start`：暂停
  - 支持直接用手柄浏览标题菜单与机库界面。
- **手机横屏触控**
  - 请横向持握手机，使用左侧虚拟摇杆控制移动（连续拨动触发垫步），右侧按键区域控制射击、格斗、喷射、副武器、特殊技能、防御、锁定、觉醒与僚机指令。

### 运行方式
保持联网（用于从 CDN 加载 Three.js 库），在现代浏览器中直接打开本目录中的 `index.html`，或使用本地 HTTP 服务器运行（例如 `python -m http.server` 或 `npx serve .`）。

---

## Folder Structure / フォルダ構成 / 目录结构
```text
Starship-Troopers/
├── index.html          # Main entry point (loads Three.js from CDN)
├── README.md           # Documentation in Japanese, English, and Chinese
├── css/
│   └── style.css       # Zeon-inspired responsive landscape UI theme
└── js/
    ├── i18n.js         # Japanese / English / Chinese localization
    ├── storage.js      # LocalStorage save manager & pilot rank records
    ├── audio.js        # Procedural Web Audio synthesizer (SFX + BGM)
    ├── units.js        # 12 Zeon-inspired PBR 3D Mobile Suits & decal builder
    ├── stages.js       # 8 Ground / Colony / Space PBR 3D battle arenas
    ├── input.js        # Unified Keyboard, Mouse, Mobile Touch & Gamepad API
    ├── ai.js           # Tactical Wingman & Enemy Ace AI
    ├── game.js         # Core 3D VS combat engine, physics, radar & HUD
    └── ui.js           # Menu, Hangar, Options, Save Tools & Gamepad UI nav
```
