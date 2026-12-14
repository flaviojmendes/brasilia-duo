// Five handcrafted Brasília, Brazil obstacle stages
// Includes authentic landmarks, playful Cerrado threats, friendly capybaras, checkpoints, and Par Times

export const STAGE_META = [
  { id: 0, shortName: '1. Esplanada & Catedral', mission: 'Ride the fountains to the cathedral.', parTime: 32 },
  { id: 1, shortName: '2. Congresso Nacional', mission: 'Cross the reflecting pools to reach Congress.', parTime: 41 },
  { id: 2, shortName: '3. Parque da Cidade', mission: 'Chain spring jumps past the rocket playground.', parTime: 35 },
  { id: 3, shortName: '4. SQS 308 & Igrejinha', mission: 'Climb the balconies or open the gates together.', parTime: 42 },
  { id: 4, shortName: '5. Ponte JK & Alvorada', mission: 'Sprint through dust devils or call the axolotls.', parTime: 49 },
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
  const lvl = { oneways: [], waters: [], ...fn() };
  lvl.index = index;
  lvl.parTime = lvl.parTime || STAGE_META[index % STAGE_META.length].parTime;
  lvl.time = 0;
  const finish = lvl.solids.find(s => s.x <= lvl.goal.x && s.x + s.w > lvl.goal.x);
  lvl.goal.y = finish.y - lvl.goal.h;
  for (const [i, s] of lvl.solids.entries()) {
    const next = lvl.solids[i + 1];
    if (next && s.x + s.w === next.x && s.y === next.y) {
      s.joinRight = next.joinLeft = true;
    }
  }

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

// Heights below are measured up from the promenade. Each gap has a matching
// pool so a missed jump sends the player back to the last solid landing.
const G = 560;
function course(index, theme, finish, label) {
  return {
    name: STAGE_META[index].shortName.slice(3), theme, groundY: G,
    width: finish + 240, height: 680, spawn: { x: 110, y: G - 60 },
    goal: { x: finish, y: G - 110, w: 96, h: 110, label },
  };
}

const floor = (x, end, rise = 0, style = 'concrete') =>
  ({ x, w: end - x, y: G - rise, h: 140 + rise, style });
const lawn = (x, end) => floor(x, end, 0, 'grass');
const pool = (x, end) => ({ x, w: end - x, y: G + 38, h: 160 });
const balcony = (x, rise, w = 145) =>
  ({ x, y: G - rise, w, pillarH: rise, accent: '#208f99' });
const lift = (x1, rise, x2, endRise, phase = 0) =>
  ({ x1, y1: G - rise, x2, y2: G - endRise, w: 150, h: 20, speed: 1.65, phase });
const spring = (x, power = 730) => ({ x, y: G - 16, w: 116, power });
const jet = x => ({ x, y: G + 8, w: 82, height: 158, power: 680 });
const raft = (x, rise, phase) => ({ x, y: G - rise, w: 164, h: 20, phase });
const flag = x => ({ x, y: G });
const bird = (x1, x2) => ({ type: 'quero', x1, x2, y: G - 36, speed: 86 });
const wind = (x1, x2) => ({ type: 'whirlwind', x1, x2, y: G - 54, speed: 90 });
const landmark = (kind, x, scale = 1) => ({ type: 'landmark', kind, x, y: G, scale });
const tree = (x, scale = .8) => ({ type: 'ipe', x, y: G, scale });
const snack = (x, rise, type = 'watermelon') => ({ type, x, y: G - rise });
const flowers = (...points) => points.map(([x, rise]) => ({ type: 'blossom', x, y: G - rise }));

// Start with a low arc, then teach the fountain launch on dry ground.
function buildStage1Esplanada() {
  return {
    ...course(0, 'morning', 4200, 'CATEDRAL'),
    decorations: [tree(270), landmark('museu', 870, .85), tree(1760), landmark('catedral', 4210, 1.14), tree(3770)],
    solids: [
      lawn(0, 940), floor(940, 1390), floor(1390, 1620, 85),
      lawn(1620, 2230), floor(2410, 2660, 70), lawn(2660, 3100), floor(3100, 3600), lawn(3600, 4010), floor(4010, 4440, 65),
    ],
    fountains: [jet(1160), jet(2148)],
    waters: [pool(2230, 2410)],
    checkpoints: [flag(1890)],
    threats: [bird(520, 636), bird(2790, 2930)],
    collectibles: [
      ...flowers([395, 35], [495, 121], [590, 154], [690, 106], [802, 35]),
      ...flowers([1080, 35], [1200, 140], [1310, 215]), snack(1470, 125),
      ...flowers([2050, 35], [2205, 147], [2320, 213], [2500, 108]),
      ...flowers([2780, 112], [2870, 155], [2970, 95]), snack(3080, 38, 'sushi'), ...flowers([3450, 38], [3610, 126], [3720, 186], [3830, 102], [3970, 38], [4070, 150]),
    ],
  };
}

// Two reflecting pools. The second crossing adds a third lift.
function buildStage2Congresso() {
  return {
    ...course(1, 'afternoon', 4520, 'CONGRESSO'),
    decorations: [tree(290), landmark('itamaraty', 930), landmark('bandeira', 1560), landmark('congresso', 4470, 1.1), tree(3700)],
    solids: [lawn(0, 610), floor(1200, 1450, 50), floor(1450, 2080), floor(2930, 3780), lawn(3780, 4250), floor(4250, 4770, 60)],
    waters: [pool(610, 1200), pool(2080, 2930)],
    movingPlatforms: [
      lift(675, 18, 733, 78), lift(945, 95, 993, 34, Math.PI),
      lift(2140, 20, 2200, 90), lift(2400, 112, 2460, 58, Math.PI), { ...lift(2690, 45, 2710, 100), w: 190 },
    ],
    checkpoints: [flag(1520), flag(3020)],
    threats: [wind(1700, 1870)],
    collectibles: [
      ...flowers([522, 35], [652, 151], [800, 115], [930, 202], [1042, 134]), snack(1290, 92),
      ...flowers([1685, 109], [1790, 156], [1900, 102]),
      ...flowers([2010, 35], [2140, 150], [2260, 125], [2390, 215]),
      snack(2520, 175, 'sushi'), ...flowers([2660, 205], [2790, 140], [2940, 70], [3350, 42], [3660, 135], [3810, 185], [3960, 95], [4110, 45], [4290, 155]),
    ],
  };
}

// The first three pads are one running stride apart at full bounce speed.
function buildStage3ParqueCidade() {
  return {
    ...course(2, 'midday', 4650, 'TORRE DE TV'),
    decorations: [landmark('foguetinho', 320, .85), tree(1540), tree(2370), landmark('torre', 4600), tree(4360)],
    solids: [lawn(0, 1730), floor(1730, 2090), lawn(2090, 2760), floor(2950, 3160, 88), lawn(3160, 3890), floor(4070, 4290, 70), lawn(4290, 4890)],
    trampolines: [spring(480), spring(790), spring(1100, 820), spring(2644, 825), spring(3774, 815)],
    capybaras: [{ x: 1800, y: G - 32, power: 815 }],
    oneways: [balcony(1985, 155, 176)],
    waters: [pool(2760, 2950), pool(3890, 4070)],
    threats: [bird(2260, 2400), bird(3240, 3350)],
    checkpoints: [flag(1630), flag(2510), flag(3550)],
    collectibles: [
      ...flowers([360, 36], [585, 184], [670, 220], [760, 150], [900, 184], [985, 220], [1070, 150]),
      snack(1300, 265), ...flowers([1420, 140], [1710, 38], [1850, 164]), snack(2075, 193, 'sushi'),
      ...flowers([2330, 152], [2590, 35], [2760, 203], [2850, 257], [3040, 127], [3310, 150], [3650, 42], [3880, 196], [3970, 255], [4110, 133], [4320, 46], [4430, 125]),
    ],
  };
}

// The arcade has two routes. Climb the balconies for snacks or open
// the gates at street level. The second switch needs both partners.
function buildStage4SQS308() {
  return {
    ...course(3, 'golden', 4500, 'IGREJINHA'),
    decorations: [landmark('superquadra', 750), tree(1580), landmark('superquadra', 2300), landmark('igrejinha', 4410, 1.1), tree(3650), {type:'sign', x:3930, y:G-54, topText:'SQS 308', subText:'IGREJINHA →'}],
    solids: [lawn(0, 430), floor(430, 1440), lawn(1440, 1910), floor(1910, 2900), lawn(2900, 3780), floor(3780, 4180, 54), lawn(4180, 4750)],
    oneways: [balcony(470, 84), balcony(710, 173), balcony(955, 230, 195),
      balcony(1930, 86, 190), balcony(2150, 178, 210), balcony(2400, 251, 234)],
    buttons: [
      { x: 865, y: G, w: 85, requiredWeight: 1, targetGate: 'west' },
      { x: 2340, y: G, w: 144, requiredWeight: 2, targetGate: 'east' },
    ],
    gates: [
      { id: 'west', x: 1040, y: G - 175, w: 24, h: 175, stayOpen: true },
      { id: 'east', x: 2490, y: G - 192, w: 24, h: 192, stayOpen: true },
    ],
    checkpoints: [flag(1510), flag(2790)],
    threats: [bird(1650, 1760), wind(3010, 3170)],
    collectibles: [
      ...flowers([365, 35], [550, 122], [790, 211]), snack(1050, 270),
      ...flowers([1190, 165], [1320, 42], [1710, 151], [2045, 124], [2270, 216]),
      snack(2535, 292, 'sushi'), ...flowers([2640, 184], [2740, 65], [2990, 117], [3100, 156], [3210, 103], [3530, 36], [3750, 132], [3890, 192], [4040, 78], [4210, 144]),
    ],
  };
}

function buildStage5PonteJK() {
  return {
    ...course(4, 'sunset', 5200, 'ALVORADA!'),
    decorations: [{ type: 'buriti', x: 260, y: G }, landmark('alvorada', 5210, 1.12), { type: 'buriti', x: 4970, y: G }],
    solids: [floor(0, 540), floor(1310, 1790), floor(2400, 2900), floor(3640, 4140), floor(4850, 5440)],
    waters: [pool(540, 1310), pool(1790, 2400), pool(2900, 3640), pool(4140, 4850)],
    buoys: [raft(605, 8, 0), raft(860, 43, 1.2), raft(1100, 18, 2.4),
      raft(1990, 28, 1), raft(2215, 8, 2), raft(2940, 20, 0), raft(3430, 12, 2), raft(4190, 15, 1), raft(4650, 26, 2.2)],
    movingPlatforms: [{ ...lift(3160, 56, 3230, 108), w: 185 }, { ...lift(4390, 44, 4450, 94), w: 185 }],
    trampolines: [spring(1674, 810)],
    checkpoints: [flag(1440), flag(2460), flag(3720)],
    threats: [wind(2590, 2720), wind(3820, 3920)],
    collectibles: [
      ...flowers([440, 36], [580, 150], [684, 54], [810, 166], [930, 88], [1050, 190], [1170, 60]),
      snack(1340, 44), ...flowers([1590, 35], [1790, 217], [1880, 258], [2070, 72], [2210, 173]),
      ...flowers([2330, 52], [2660, 153], [2830, 36], [2960, 144], [3040, 62]),
      snack(3260, 189, 'sushi'), ...flowers([3420, 184], [3520, 58], [3660, 134], [3910, 165], [4140, 78], [4360, 164], [4510, 126], [4670, 174], [4760, 62], [4850, 146]),
    ],
  };
}
