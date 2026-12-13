// Five handcrafted Brasília, Brazil obstacle stages
// Includes authentic landmarks, playful Cerrado threats, friendly capybaras, checkpoints, and Par Times

export const STAGE_META = [
  { id: 0, shortName: '1. Esplanada & Catedral', parTime: 55 },
  { id: 1, shortName: '2. Congresso Nacional', parTime: 65 },
  { id: 2, shortName: '3. Parque da Cidade', parTime: 68 },
  { id: 3, shortName: '4. SQS 308 & Igrejinha', parTime: 72 },
  { id: 4, shortName: '5. Ponte JK & Alvorada', parTime: 75 },
];

export function getLevelCount() {
  return STAGE_META.length;
}

export function createLevel(index) {
  const builders = [
    buildStage1Esplanada,
    buildStage2Congresso,
    buildStage3ParqueCidade,
    buildStage4SQS308,
    buildStage5PonteJK,
  ];
  const fn = builders[index % builders.length];
  const lvl = fn();
  lvl.index = index;
  lvl.parTime = lvl.parTime || STAGE_META[index % STAGE_META.length].parTime;
  lvl.time = 0;

  lvl.movingPlatforms = (lvl.movingPlatforms || []).map(m => ({
    ...m,
    kind: 'moving',
    x: m.x1,
    y: m.y1,
    prevX: m.x1,
    prevY: m.y1,
    dx: 0,
    dy: 0,
  }));
  lvl.buoys = (lvl.buoys || []).map((b, i) => ({
    ...b,
    kind: 'buoy',
    baseY: b.y,
    prevY: b.y,
    vy: 0,
    dy: 0,
    loadOffset: 0,
    phase: b.phase ?? i * 1.1,
  }));
  lvl.seesaws = (lvl.seesaws || []).map(s => ({
    ...s,
    kind: 'seesaw',
    angle: 0,
    prevAngle: 0,
    angVel: 0,
  }));
  lvl.crates = (lvl.crates || []).map(c => ({
    ...c,
    kind: 'crate',
    vx: 0,
    vy: 0,
    onGround: false,
    groundRef: null,
  }));
  lvl.buttons = (lvl.buttons || []).map(b => ({
    ...b,
    pressed: false,
    pressAnim: 0,
    weight: 0,
  }));
  lvl.gates = (lvl.gates || []).map(g => ({
    ...g,
    openRatio: 0,
    latchedOpen: false,
  }));
  lvl.trampolines = (lvl.trampolines || []).map(t => ({
    ...t,
    bounceAnim: 0,
  }));
  lvl.fountains = (lvl.fountains || []).map(f => ({
    ...f,
    jetPhase: 0,
    soundCooldown: 0,
  }));
  lvl.collectibles = (lvl.collectibles || []).map(c => ({
    ...c,
    collected: false,
  }));
  lvl.checkpoints = (lvl.checkpoints || []).map(cp => ({
    ...cp,
    activated: false,
  }));
  lvl.capybaras = (lvl.capybaras || []).map(cap => ({
    ...cap,
    w: cap.w || 58,
    h: cap.h || 32,
    bounceAnim: 0,
  }));
  lvl.axolotls = [];
  lvl.threats = (lvl.threats || []).map(th => ({
    ...th,
    x: th.x ?? th.x1 ?? 0,
    y: th.y ?? th.y1 ?? 0,
    w: th.w || (th.type === 'quero' ? 38 : th.type === 'whirlwind' ? 36 : 30),
    h: th.h || (th.type === 'quero' ? 36 : th.type === 'whirlwind' ? 54 : 30),
    dir: th.dir || 1,
    anim: 0,
    stunTimer: 0,
    alert: false,
  }));
  return lvl;
}

// ============================================================================
// STAGE 1: Esplanada dos Ministérios & Catedral Metropolitana (Golden Morning)
// ============================================================================
function buildStage1Esplanada() {
  const H = 680;
  const G = 560;

  return {
    name: 'Esplanada & Catedral',
    subtitle: 'Golden Morning in Plano Piloto',
    theme: 'morning',
    parTime: 55,
    groundY: G,
    width: 3180,
    height: H,
    spawn: { x: 110, y: G - 60 },
    hints: [
      { x: 155, y: G - 135, text: 'Watch out for Quero-Quero! Jump on top to bounce!' },
      { x: 1090, y: G - 155, text: 'Ride the Espelho d’Água Fountain!' },
      { x: 1730, y: G - 160, text: 'Push the Athos Bulcão block onto the switch!' },
    ],
    decorations: [
      { type: 'ipe', x: 180, y: G, scale: 1.05 },
      { type: 'lamp', x: 95, y: G },
      { type: 'sign', x: 265, y: G, topText: 'EIXO MONUMENTAL', subText: 'ESPLANADA →' },
      { type: 'mural', x: 350, y: G - 115, w: 180, h: 115, seed: 2 },
      { type: 'lamp', x: 605, y: G },
      { type: 'ipe', x: 770, y: G - 55, scale: 0.92 },
      { type: 'landmark', kind: 'museu', x: 920, y: G - 55, scale: 0.92 },
      { type: 'buriti', x: 1385, y: G, scale: 0.95 },
      { type: 'ipe', x: 1465, y: G, scale: 1.1 },
      { type: 'lamp', x: 1650, y: G },
      { type: 'mural', x: 1840, y: G - 130, w: 145, h: 130, seed: 5 },
      { type: 'sign', x: 2335, y: G, topText: 'ESPLANADA', subText: 'CATEDRAL →' },
      { type: 'ipe', x: 2260, y: G, scale: 0.96 },
      { type: 'lamp', x: 2685, y: G - 105 },
      { type: 'landmark', kind: 'catedral', x: 2925, y: G, scale: 1.18 },
      { type: 'ipe', x: 2740, y: G, scale: 1.05 },
      { type: 'buriti', x: 3115, y: G, scale: 0.92 },
    ],
    solids: [
      { x: 0, y: G, w: 620, h: 140, style: 'grass' },
      { x: 620, y: G - 55, w: 130, h: 55, slope: 'up' },
      { x: 750, y: G - 55, w: 260, h: 195, style: 'concrete' },
      { x: 1010, y: G + 32, w: 300, h: 110, style: 'concrete' },
      { x: 1310, y: G - 45, w: 110, h: 185, style: 'azulejo', seed: 4 },
      { x: 1420, y: G, w: 690, h: 140, style: 'concrete' },
      { x: 2110, y: G - 40, w: 130, h: 180, style: 'azulejo', seed: 7 },
      { x: 2240, y: G, w: 340, h: 140, style: 'grass' },
      { x: 2580, y: G - 105, w: 140, h: 245, style: 'concrete' },
      { x: 2720, y: G - 105, w: 110, h: 105, slope: 'down' },
      { x: 2720, y: G, w: 460, h: 140, style: 'concrete' },
    ],
    oneways: [
      { x: 430, y: G - 88, w: 140, pillarH: 88, accent: '#f2bd24' },
      { x: 1185, y: G - 135, w: 115, pillarH: 155, accent: '#2573b8' },
      { x: 2370, y: G - 75, w: 120, pillarH: 75, accent: '#38989c' },
    ],
    movingPlatforms: [],
    seesaws: [
      { cx: 1545, cy: G - 34, length: 180, maxAngle: 0.3 },
    ],
    crates: [
      { x: 1750, y: G - 56, w: 44, h: 44 },
    ],
    buttons: [
      { x: 1930, y: G, w: 54, requiredWeight: 1, targetGate: 'g1' },
    ],
    gates: [
      { id: 'g1', x: 2050, y: G - 125, w: 22, h: 125, stayOpen: true },
    ],
    fountains: [
      { x: 1110, y: G + 18, w: 54, height: 195, power: 690 },
    ],
    trampolines: [
      { x: 2475, y: G - 20, w: 72, power: 780 },
    ],
    buoys: [],
    waters: [
      { x: 1010, y: G + 6, w: 300, h: 120 },
    ],
    checkpoints: [
      { x: 1445, y: G },
    ],
    capybaras: [],
    threats: [
      // Friendly intro Quero-Quero patrolling the Esplanada grass!
      { type: 'quero', x1: 350, x2: 590, y: G - 36, speed: 86 },
      // Second Quero-Quero guarding the grass near Catedral approach
      { type: 'quero', x1: 2265, x2: 2450, y: G - 36, speed: 96 },
    ],
    collectibles: [
      { type: 'blossom', x: 310, y: G - 40 },
      { type: 'blossom', x: 495, y: G - 122 },
      { type: 'blossom', x: 685, y: G - 75 },
      { type: 'blossom', x: 870, y: G - 95 },
      { type: 'blossom', x: 1138, y: G - 170 },
      { type: 'watermelon', x: 1242, y: G - 174 },
      { type: 'blossom', x: 1545, y: G - 105 },
      { type: 'blossom', x: 1840, y: G - 45 },
      { type: 'blossom', x: 2175, y: G - 95 },
      { type: 'blossom', x: 2510, y: G - 165 },
      { type: 'sushi', x: 2648, y: G - 150 },
      { type: 'blossom', x: 2790, y: G - 85 },
    ],
    goal: { x: 2945, y: G - 110, w: 92, h: 110, label: 'CATEDRAL' },
  };
}

// ============================================================================
// STAGE 2: Congresso Nacional & Praça dos Três Poderes (Warm Afternoon)
// ============================================================================
function buildStage2Congresso() {
  const H = 700;
  const G = 575;

  return {
    name: 'Congresso Nacional',
    subtitle: 'Modernist Ramps & Duo Teamwork',
    theme: 'afternoon',
    parTime: 65,
    groundY: G,
    width: 3440,
    height: H,
    spawn: { x: 100, y: G - 60 },
    hints: [
      { x: 260, y: G - 140, text: 'Boy Special (Shift / X): Summon Helper Axolotls to beat enemies!' },
      { x: 1940, y: G - 165, text: 'Stand BOTH kids on the 2x DUO switch!' },
    ],
    decorations: [
      { type: 'lamp', x: 85, y: G },
      { type: 'ipe', x: 165, y: G, scale: 1.0 },
      { type: 'sign', x: 215, y: G, topText: 'EIXO MONUMENTAL', subText: 'CONGRESSO →' },
      { type: 'mural', x: 260, y: G - 110, w: 170, h: 110, seed: 8 },
      { type: 'lamp', x: 710, y: G - 75 },
      { type: 'ipe', x: 890, y: G - 75, scale: 0.9 },
      { type: 'buriti', x: 1650, y: G, scale: 0.95 },
      { type: 'ipe', x: 1730, y: G, scale: 1.08 },
      { type: 'lamp', x: 1890, y: G },
      { type: 'mural', x: 2280, y: G - 120, w: 160, h: 120, seed: 3 },
      { type: 'sign', x: 2845, y: G, topText: 'PRAÇA 3 PODERES', subText: 'CONGRESSO →' },
      { type: 'lamp', x: 3020, y: G },
      { type: 'landmark', kind: 'congresso', x: 3145, y: G, scale: 1.15 },
      { type: 'landmark', kind: 'bandeira', x: 3370, y: G, scale: 1.0 },
      { type: 'ipe', x: 2905, y: G, scale: 1.0 },
    ],
    solids: [
      { x: 0, y: G, w: 480, h: 140, style: 'concrete' },
      { x: 480, y: G - 75, w: 170, h: 75, slope: 'up' },
      { x: 650, y: G - 75, w: 310, h: 215, style: 'azulejo', seed: 9 },
      { x: 960, y: G + 38, w: 620, h: 100, style: 'concrete' },
      { x: 1580, y: G, w: 600, h: 140, style: 'concrete' },
      { x: 2180, y: G, w: 320, h: 140, style: 'grass' },
      { x: 2500, y: G - 65, w: 120, h: 65, slope: 'up' },
      { x: 2620, y: G - 65, w: 140, h: 205, style: 'azulejo', seed: 11 },
      { x: 2760, y: G - 65, w: 110, h: 65, slope: 'down' },
      { x: 2760, y: G, w: 680, h: 140, style: 'concrete' },
    ],
    oneways: [
      { x: 740, y: G - 165, w: 150, pillarH: 90, accent: '#f2bd24' },
      { x: 1220, y: G - 135, w: 125, pillarH: 160, accent: '#38989c' },
      { x: 2300, y: G - 92, w: 140, pillarH: 92, accent: '#2573b8' },
    ],
    movingPlatforms: [
      { x1: 1000, y1: G - 70, x2: 1150, y2: G - 125, w: 118, h: 20, speed: 1.35, phase: 0 },
      { x1: 1375, y1: G - 115, x2: 1475, y2: G - 25, w: 118, h: 20, speed: 1.4, phase: 1.8 },
    ],
    seesaws: [
      { cx: 1740, cy: G - 34, length: 185, maxAngle: 0.3 },
      { cx: 2945, cy: G - 34, length: 175, maxAngle: 0.28 },
    ],
    crates: [
      { x: 2215, y: G - 54, w: 44, h: 44 },
    ],
    buttons: [
      { x: 1945, y: G, w: 86, requiredWeight: 2, targetGate: 'g2' },
    ],
    gates: [
      { id: 'g2', x: 2110, y: G - 140, w: 24, h: 140, stayOpen: true },
    ],
    fountains: [
      { x: 1255, y: G + 24, w: 54, height: 175, power: 650 },
    ],
    trampolines: [
      { x: 2380, y: G - 20, w: 72, power: 810 },
    ],
    buoys: [],
    waters: [
      { x: 960, y: G + 10, w: 620, h: 125 },
    ],
    checkpoints: [
      { x: 1625, y: G },
    ],
    capybaras: [],
    threats: [
      { type: 'whirlwind', x1: 685, x2: 925, y: G - 75 - 54, speed: 82 },
      { type: 'quero', x1: 2245, x2: 2470, y: G - 36, speed: 98 },
      { type: 'whirlwind', x1: 2870, x2: 3100, y: G - 54, speed: 92 },
    ],
    collectibles: [
      { type: 'blossom', x: 350, y: G - 42 },
      { type: 'blossom', x: 570, y: G - 90 },
      { type: 'watermelon', x: 815, y: G - 204 },
      { type: 'blossom', x: 1100, y: G - 155 },
      { type: 'blossom', x: 1280, y: G - 180 },
      { type: 'blossom', x: 1465, y: G - 125 },
      { type: 'blossom', x: 1740, y: G - 110 },
      { type: 'blossom', x: 1988, y: G - 65 },
      { type: 'sushi', x: 2370, y: G - 135 },
      { type: 'blossom', x: 2688, y: G - 115 },
      { type: 'blossom', x: 2945, y: G - 105 },
    ],
    goal: { x: 3175, y: G - 110, w: 96, h: 110, label: 'CONGRESSO' },
  };
}

// ============================================================================
// STAGE 3 (NEW!): Parque da Cidade Sarah Kubitschek & Torre de TV (Sunny Midday)
// ============================================================================
function buildStage3ParqueCidade() {
  const H = 700;
  const G = 575;

  return {
    name: 'Parque da Cidade & Torre de TV',
    subtitle: 'Ipê Roxo, Foguetinho & Capybaras',
    theme: 'midday',
    parTime: 68,
    groundY: G,
    width: 3560,
    height: H,
    spawn: { x: 95, y: G - 60 },
    hints: [
      { x: 385, y: G - 140, text: 'Rest on the park Capybara to reach the upper canopy!' },
      { x: 1385, y: G - 165, text: 'Time your jump past the pulsing lawn sprinkler!' },
    ],
    decorations: [
      { type: 'lamp', x: 80, y: G },
      { type: 'ipe', x: 160, y: G, scale: 1.06 },
      { type: 'sign', x: 260, y: G, topText: 'PARQUE DA CIDADE', subText: 'FOGUETINHO →' },
      { type: 'landmark', kind: 'foguetinho', x: 560, y: G, scale: 1.05 },
      { type: 'buriti', x: 760, y: G, scale: 0.96 },
      { type: 'ipe', x: 1190, y: G - 55, scale: 0.95 },
      { type: 'lamp', x: 1685, y: G },
      { type: 'mural', x: 1750, y: G - 118, w: 165, h: 118, seed: 10 },
      { type: 'ipe', x: 2040, y: G, scale: 1.1 },
      { type: 'sign', x: 2820, y: G, topText: 'EIXO MONUMENTAL', subText: 'TORRE DE TV →' },
      { type: 'lamp', x: 2910, y: G },
      { type: 'buriti', x: 2980, y: G, scale: 0.95 },
      { type: 'landmark', kind: 'torre', x: 3295, y: G, scale: 1.05 },
      { type: 'ipe', x: 3440, y: G, scale: 0.98 },
    ],
    solids: [
      // Parque da Cidade bike path & Foguetinho playground lawn
      { x: 0, y: G, w: 860, h: 140, style: 'grass' },
      // Elevated park pavilion terrace
      { x: 980, y: G - 55, w: 340, h: 195, style: 'azulejo', seed: 6 },
      // Pond bed under Parque da Cidade lagoon
      { x: 1320, y: G + 32, w: 340, h: 110, style: 'concrete' },
      // Central athletic lawn & crate puzzle
      { x: 1660, y: G, w: 690, h: 140, style: 'grass' },
      // Stepped modernist concrete bleachers toward Fonte Luminosa
      { x: 2350, y: G - 60, w: 130, h: 200, style: 'concrete' },
      { x: 2620, y: G - 95, w: 150, h: 235, style: 'azulejo', seed: 14 },
      { x: 2770, y: G - 95, w: 115, h: 95, slope: 'down' },
      // Torre de TV plaza
      { x: 2770, y: G, w: 790, h: 140, style: 'concrete' },
    ],
    oneways: [
      { x: 420, y: G - 138, w: 145, pillarH: 138, accent: '#9c4cc2' },
      { x: 1415, y: G - 95, w: 130, pillarH: 120, accent: '#f2bd24' },
      { x: 2475, y: G - 125, w: 120, pillarH: 125, accent: '#2573b8' },
    ],
    movingPlatforms: [
      { x1: 865, y1: G - 12, x2: 935, y2: G - 58, w: 105, h: 20, speed: 1.5, phase: 0 },
    ],
    seesaws: [
      { cx: 1845, cy: G - 34, length: 185, maxAngle: 0.3 },
    ],
    crates: [
      { x: 2010, y: G - 56, w: 44, h: 44 },
    ],
    buttons: [
      { x: 2155, y: G, w: 60, requiredWeight: 1, targetGate: 'g3p' },
    ],
    gates: [
      { id: 'g3p', x: 2290, y: G - 135, w: 22, h: 135, stayOpen: true },
    ],
    fountains: [
      // Fonte Luminosa mini water jet over the lagoon!
      { x: 1565, y: G + 18, w: 54, height: 185, power: 680 },
    ],
    trampolines: [
      { x: 2940, y: G - 20, w: 72, power: 790 },
    ],
    buoys: [],
    waters: [
      { x: 1320, y: G + 6, w: 340, h: 125 },
      { x: 2480, y: G + 12, w: 140, h: 120 },
    ],
    checkpoints: [
      { x: 1705, y: G },
    ],
    capybaras: [
      // Chill friendly capybara lounging right beside the Foguetinho!
      { x: 360, y: G - 32, power: 760 },
      // Second capybara resting near Torre de TV lawn
      { x: 2210, y: G - 32, power: 720 },
    ],
    threats: [
      { type: 'quero', x1: 590, x2: 830, y: G - 36, speed: 98 },
      { type: 'sprinkler', axis: 'y', x: 1360, y1: G - 155, y2: G - 25, speed: 2.3, phase: 0 },
      { type: 'quero', x1: 1015, x2: 1285, y: G - 55 - 36, speed: 94 },
      { type: 'whirlwind', x1: 2990, x2: 3200, y: G - 54, speed: 102 },
    ],
    collectibles: [
      { type: 'blossom', x: 300, y: G - 42, pink: true },
      { type: 'watermelon', x: 492, y: G - 176 },
      { type: 'blossom', x: 710, y: G - 48, pink: true },
      { type: 'blossom', x: 1135, y: G - 102, pink: true },
      { type: 'blossom', x: 1480, y: G - 135, pink: true },
      { type: 'blossom', x: 1845, y: G - 105, pink: true },
      { type: 'blossom', x: 2415, y: G - 105, pink: true },
      { type: 'sushi', x: 2535, y: G - 168 },
      { type: 'blossom', x: 2695, y: G - 142, pink: true },
      { type: 'blossom', x: 2976, y: G - 165, pink: true },
      { type: 'blossom', x: 3130, y: G - 52, pink: true },
    ],
    goal: { x: 3325, y: G - 110, w: 96, h: 110, label: 'TORRE DE TV' },
  };
}

// ============================================================================
// STAGE 4 (NEW!): Superquadra 308 Sul & Igrejinha (Golden Hour)
// ============================================================================
function buildStage4SQS308() {
  const H = 700;
  const G = 575;

  return {
    name: 'SQS 308 & Igrejinha',
    subtitle: 'Pilotis, Cobogó & Athos Bulcão Tiles',
    theme: 'golden',
    parTime: 72,
    groundY: G,
    width: 3640,
    height: H,
    spawn: { x: 95, y: G - 60 },
    hints: [
      { x: 230, y: G - 140, text: 'Explore the Pilotis balconies of Superquadra 308 Sul!' },
      { x: 2315, y: G - 160, text: 'Team up on the 2x DUO switch to reach Igrejinha!' },
    ],
    decorations: [
      { type: 'lamp', x: 85, y: G },
      { type: 'ipe', x: 155, y: G, scale: 1.05 },
      { type: 'sign', x: 245, y: G, topText: 'SQS 308 SUL', subText: 'PILOTIS →' },
      { type: 'landmark', kind: 'superquadra', x: 525, y: G, scale: 0.96 },
      { type: 'mural', x: 980, y: G - 125, w: 160, h: 125, seed: 4 },
      { type: 'buriti', x: 1580, y: G, scale: 0.95 },
      { type: 'lamp', x: 1690, y: G },
      { type: 'landmark', kind: 'superquadra', x: 1925, y: G, scale: 0.96 },
      { type: 'ipe', x: 2210, y: G, scale: 1.02 },
      { type: 'sign', x: 3045, y: G, topText: 'EQS 307 / 308', subText: 'IGREJINHA →' },
      { type: 'lamp', x: 3175, y: G },
      { type: 'landmark', kind: 'igrejinha', x: 3340, y: G, scale: 1.15 },
      { type: 'ipe', x: 3530, y: G, scale: 1.0 },
    ],
    solids: [
      // SQS 308 garden & pilotis courtyard
      { x: 0, y: G, w: 720, h: 140, style: 'grass' },
      // Elevated azulejo terrace
      { x: 840, y: G - 55, w: 380, h: 195, style: 'azulejo', seed: 13 },
      // Courtyard gap with moving sky-lift
      { x: 1220, y: G + 32, w: 320, h: 110, style: 'concrete' },
      // Second Superquadra pilotis esplanade
      { x: 1540, y: G, w: 1020, h: 140, style: 'concrete' },
      // High stepped cobogó terrace after Duo Gate
      { x: 2560, y: G - 75, w: 155, h: 215, style: 'azulejo', seed: 7 },
      { x: 2825, y: G - 45, w: 145, h: 185, style: 'concrete' },
      // Igrejinha Nossa Senhora de Fátima square
      { x: 2970, y: G, w: 670, h: 140, style: 'concrete' },
    ],
    oneways: [
      { x: 380, y: G - 92, w: 145, pillarH: 92, accent: '#2573b8' },
      { x: 560, y: G - 155, w: 140, pillarH: 155, accent: '#f2bd24' },
      { x: 1750, y: G - 102, w: 150, pillarH: 102, accent: '#38989c' },
      { x: 1960, y: G - 165, w: 150, pillarH: 165, accent: '#d9694a' },
      { x: 2710, y: G - 135, w: 120, pillarH: 135, accent: '#2573b8' },
    ],
    movingPlatforms: [
      { x1: 1245, y1: G - 60, x2: 1405, y2: G - 15, w: 115, h: 20, speed: 1.55, phase: 0.4 },
    ],
    seesaws: [
      { cx: 1030, cy: G - 89, length: 185, maxAngle: 0.28 },
    ],
    crates: [
      { x: 1680, y: G - 54, w: 44, h: 44 },
    ],
    buttons: [
      { x: 2285, y: G, w: 86, requiredWeight: 2, targetGate: 'g4' },
    ],
    gates: [
      { id: 'g4', x: 2445, y: G - 140, w: 24, h: 140, stayOpen: true },
    ],
    fountains: [
      { x: 752, y: G + 15, w: 54, height: 170, power: 660 },
    ],
    trampolines: [
      { x: 2480, y: G - 20, w: 68, power: 790 },
    ],
    buoys: [],
    waters: [
      { x: 720, y: G + 10, w: 120, h: 125 },
      { x: 1220, y: G + 10, w: 320, h: 125 },
      { x: 2685, y: G + 12, w: 120, h: 120 },
    ],
    checkpoints: [
      { x: 1605, y: G },
    ],
    capybaras: [],
    threats: [
      { type: 'quero', x1: 360, x2: 675, y: G - 36, speed: 104 },
      { type: 'sprinkler', axis: 'y', x: 1360, y1: G - 175, y2: G - 35, speed: 2.5, phase: 1.1 },
      { type: 'whirlwind', x1: 1790, x2: 2150, y: G - 54, speed: 102 },
      { type: 'sprinkler', axis: 'x', x1: 2995, x2: 3220, y: G - 36, speed: 2.2, phase: 0.2 },
    ],
    collectibles: [
      { type: 'blossom', x: 452, y: G - 130 },
      { type: 'watermelon', x: 630, y: G - 196 },
      { type: 'blossom', x: 780, y: G - 155 },
      { type: 'blossom', x: 1030, y: G - 160 },
      { type: 'blossom', x: 1365, y: G - 115 },
      { type: 'blossom', x: 1825, y: G - 142 },
      { type: 'sushi', x: 2035, y: G - 206 },
      { type: 'blossom', x: 2328, y: G - 60 },
      { type: 'blossom', x: 2600, y: G - 120 },
      { type: 'blossom', x: 2875, y: G - 90 },
      { type: 'blossom', x: 3120, y: G - 62 },
    ],
    goal: { x: 3360, y: G - 110, w: 96, h: 110, label: 'IGREJINHA' },
  };
}

// ============================================================================
// STAGE 5: Ponte JK & Lago Paranoá (Brasília Sunset Finale)
// ============================================================================
function buildStage5PonteJK() {
  const H = 700;
  const G = 575;

  return {
    name: 'Ponte JK & Lago Paranoá',
    subtitle: 'Pink Ipê Sunset to Palácio da Alvorada',
    theme: 'sunset',
    parTime: 75,
    groundY: G,
    width: 3580,
    height: H,
    spawn: { x: 95, y: G - 60 },
    hints: [
      { x: 240, y: G - 140, text: 'Hop across the buoyant Lago Paranoá rafts!' },
      { x: 2640, y: G - 165, text: 'Final stretch to Palácio da Alvorada!' },
    ],
    decorations: [
      { type: 'lamp', x: 85, y: G },
      { type: 'ipe', x: 150, y: G, scale: 1.08, pink: true },
      { type: 'sign', x: 265, y: G, topText: 'ORLA LAGO SUL', subText: 'PONTE JK →' },
      { type: 'buriti', x: 345, y: G, scale: 0.96 },
      { type: 'ipe', x: 405, y: G, scale: 0.92, pink: true },
      { type: 'ipe', x: 1150, y: G - 45, scale: 1.0, pink: true },
      { type: 'lamp', x: 2045, y: G },
      { type: 'mural', x: 2155, y: G - 115, w: 150, h: 115, seed: 12 },
      { type: 'sign', x: 2995, y: G, topText: 'LAGO PARANOÁ', subText: 'ALVORADA →' },
      { type: 'lamp', x: 3145, y: G },
      { type: 'ipe', x: 2935, y: G, scale: 1.05, pink: true },
      { type: 'buriti', x: 3060, y: G, scale: 0.94 },
      { type: 'landmark', kind: 'alvorada', x: 3320, y: G, scale: 1.15 },
      { type: 'ipe', x: 3525, y: G, scale: 0.98, pink: true },
    ],
    solids: [
      { x: 0, y: G, w: 480, h: 140, style: 'grass' },
      { x: 1050, y: G - 45, w: 280, h: 185, style: 'bridge' },
      { x: 1940, y: G, w: 540, h: 140, style: 'bridge' },
      { x: 2880, y: G, w: 700, h: 140, style: 'concrete' },
    ],
    oneways: [
      { x: 1135, y: G - 135, w: 130, pillarH: 90, accent: '#e8589a' },
      { x: 1565, y: G - 115, w: 125, pillarH: 145, accent: '#f2bd24' },
      { x: 2560, y: G - 85, w: 120, pillarH: 115, accent: '#e8589a' },
    ],
    movingPlatforms: [
      { x1: 1720, y1: G - 95, x2: 1835, y2: G - 25, w: 115, h: 20, speed: 1.45, phase: 0.4 },
      { x1: 2690, y1: G - 75, x2: 2775, y2: G - 15, w: 110, h: 20, speed: 1.5, phase: 2.1 },
    ],
    seesaws: [
      { cx: 2110, cy: G - 34, length: 180, maxAngle: 0.3 },
    ],
    crates: [
      { x: 2240, y: G - 54, w: 44, h: 44 },
    ],
    buttons: [
      { x: 2335, y: G, w: 76, requiredWeight: 2, targetGate: 'g5' },
    ],
    gates: [
      { id: 'g5', x: 2445, y: G - 135, w: 22, h: 135, stayOpen: true },
    ],
    fountains: [
      { x: 1450, y: G + 18, w: 56, height: 195, power: 690 },
    ],
    trampolines: [
      { x: 1245, y: G - 65, w: 70, power: 780 },
    ],
    buoys: [
      { x: 545, y: G - 2, w: 115, h: 20, phase: 0 },
      { x: 720, y: G - 16, w: 115, h: 20, phase: 1.3 },
      { x: 895, y: G - 28, w: 115, h: 20, phase: 2.6 },
    ],
    waters: [
      { x: 480, y: G + 8, w: 570, h: 130 },
      { x: 1330, y: G + 8, w: 610, h: 130 },
      { x: 2480, y: G + 8, w: 400, h: 130 },
    ],
    checkpoints: [
      { x: 1975, y: G },
    ],
    capybaras: [
      // Sunset Capybara relaxing along the Orla do Lago Paranoá!
      { x: 375, y: G - 32, power: 730 },
    ],
    threats: [
      { type: 'sprinkler', axis: 'y', x: 678, y1: G - 145, y2: G - 20, speed: 2.3, phase: 0.6 },
      { type: 'quero', x1: 1068, x2: 1235, y: G - 45 - 36, speed: 102 },
      { type: 'sprinkler', axis: 'y', x: 1695, y1: G - 175, y2: G - 45, speed: 2.4, phase: 1.9 },
      { type: 'whirlwind', x1: 2940, x2: 3205, y: G - 54, speed: 106 },
    ],
    collectibles: [
      { type: 'blossom', x: 310, y: G - 44, pink: true },
      { type: 'blossom', x: 602, y: G - 55, pink: true },
      { type: 'blossom', x: 778, y: G - 70, pink: true },
      { type: 'blossom', x: 952, y: G - 82, pink: true },
      { type: 'watermelon', x: 1200, y: G - 175 },
      { type: 'blossom', x: 1478, y: G - 170, pink: true },
      { type: 'blossom', x: 1628, y: G - 155, pink: true },
      { type: 'blossom', x: 2110, y: G - 110, pink: true },
      { type: 'sushi', x: 2620, y: G - 125 },
      { type: 'blossom', x: 2990, y: G - 50, pink: true },
      { type: 'blossom', x: 3120, y: G - 50, pink: true },
    ],
    goal: { x: 3320, y: G - 110, w: 96, h: 110, label: 'ALVORADA!' },
  };
}
