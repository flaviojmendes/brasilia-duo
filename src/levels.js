// Three handcrafted Brasília, Brazil obstacle stages
// Every gap, step, seesaw, fountain, and duo switch is tuned to our exact physics constants

export function getLevelCount() {
  return 3;
}

export function createLevel(index) {
  const builders = [buildStage1Esplanada, buildStage2Congresso, buildStage3PonteJK];
  const fn = builders[index % builders.length];
  const lvl = fn();
  lvl.index = index;
  lvl.time = 0;
  // Normalize defaults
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
  return lvl;
}

// STAGE 1: Esplanada dos Ministérios & Catedral Metropolitana (Golden Morning)
function buildStage1Esplanada() {
  const H = 680;
  const G = 560; // main ground Y

  return {
    name: 'Esplanada & Catedral',
    subtitle: 'Golden Morning in Plano Piloto',
    theme: 'morning',
    width: 3180,
    height: H,
    spawn: { x: 110, y: G - 60 },
    hints: [
      { x: 140, y: G - 135, text: 'Move: Arrows / WASD · Jump: Space' },
      { x: 520, y: G - 150, text: 'Switch Partner anytime: Tab or E' },
      { x: 1090, y: G - 155, text: 'Ride the Espelho d’Água Fountain!' },
      { x: 1710, y: G - 160, text: 'Push the Athos Bulcão block onto the switch!' },
      { x: 2430, y: G - 165, text: 'Bounce on your partner or use the canopy!' },
    ],
    decorations: [
      { type: 'ipe', x: 180, y: G, scale: 1.05 },
      { type: 'sign', x: 265, y: G, topText: 'EIXO MONUMENTAL', subText: 'ESPLANADA →' },
      { type: 'mural', x: 350, y: G - 115, w: 180, h: 115, seed: 2 },
      { type: 'ipe', x: 770, y: G - 55, scale: 0.92 },
      { type: 'landmark', kind: 'museu', x: 920, y: G - 55, scale: 0.92 },
      { type: 'buriti', x: 1385, y: G, scale: 0.95 },
      { type: 'ipe', x: 1465, y: G, scale: 1.1 },
      { type: 'mural', x: 1840, y: G - 130, w: 145, h: 130, seed: 5 },
      { type: 'sign', x: 2335, y: G, topText: 'ESPLANADA', subText: 'CATEDRAL →' },
      { type: 'ipe', x: 2260, y: G, scale: 0.96 },
      { type: 'landmark', kind: 'catedral', x: 2925, y: G, scale: 1.18 },
      { type: 'ipe', x: 2740, y: G, scale: 1.05 },
      { type: 'buriti', x: 3115, y: G, scale: 0.92 },
    ],
    solids: [
      // Opening Cerrado park promenade
      { x: 0, y: G, w: 620, h: 140, style: 'grass' },
      // Graceful Niemeyer ramp up to Piloti terrace
      { x: 620, y: G - 55, w: 130, h: 55, slope: 'up' },
      { x: 750, y: G - 55, w: 260, h: 195, style: 'concrete' },
      // Mirror pool bed below fountain
      { x: 1010, y: G + 32, w: 300, h: 110, style: 'concrete' },
      // Landing plaza after fountain
      { x: 1310, y: G - 45, w: 110, h: 185, style: 'azulejo', seed: 4 },
      { x: 1420, y: G, w: 690, h: 140, style: 'concrete' },
      // High stepped Athos Bulcão terrace behind gate
      { x: 2110, y: G - 40, w: 130, h: 180, style: 'azulejo', seed: 7 },
      { x: 2240, y: G, w: 340, h: 140, style: 'grass' },
      // Elevated plaza leading down to Catedral Metropolitana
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
    collectibles: [
      // Opening trail
      { type: 'blossom', x: 310, y: G - 40 },
      { type: 'blossom', x: 495, y: G - 122 },
      { type: 'blossom', x: 685, y: G - 75 },
      { type: 'blossom', x: 870, y: G - 95 },
      // Fountain arc
      { type: 'blossom', x: 1138, y: G - 170 },
      { type: 'watermelon', x: 1242, y: G - 174 }, // Girl's watermelon snack!
      // Seesaw & plaza
      { type: 'blossom', x: 1545, y: G - 105 },
      { type: 'blossom', x: 1840, y: G - 45 },
      { type: 'blossom', x: 2175, y: G - 95 },
      // Canopy bounce to Catedral
      { type: 'blossom', x: 2510, y: G - 165 },
      { type: 'sushi', x: 2648, y: G - 150 }, // Boy's sushi snack!
      { type: 'blossom', x: 2790, y: G - 85 },
    ],
    goal: { x: 2945, y: G - 110, w: 92, h: 110, label: 'CATEDRAL' },
  };
}

// STAGE 2: Congresso Nacional & Eixo Monumental (Warm Afternoon)
function buildStage2Congresso() {
  const H = 700;
  const G = 575;

  return {
    name: 'Congresso Nacional',
    subtitle: 'Modernist Ramps & Duo Teamwork',
    theme: 'afternoon',
    width: 3440,
    height: H,
    spawn: { x: 100, y: G - 60 },
    hints: [
      { x: 220, y: G - 140, text: 'Shift / X: Girl Tricycle Zoom · Boy Axolotl Glide!' },
      { x: 1030, y: G - 160, text: 'Ride the Niemeyer Sky-Gondola together!' },
      { x: 1940, y: G - 165, text: 'Stand BOTH kids on the 2x DUO switch!' },
    ],
    decorations: [
      { type: 'ipe', x: 165, y: G, scale: 1.0 },
      { type: 'sign', x: 215, y: G, topText: 'EIXO MONUMENTAL', subText: 'CONGRESSO →' },
      { type: 'mural', x: 260, y: G - 110, w: 170, h: 110, seed: 8 },
      { type: 'ipe', x: 890, y: G - 75, scale: 0.9 },
      { type: 'buriti', x: 1650, y: G, scale: 0.95 },
      { type: 'ipe', x: 1730, y: G, scale: 1.08 },
      { type: 'mural', x: 2280, y: G - 120, w: 160, h: 120, seed: 3 },
      { type: 'sign', x: 2845, y: G, topText: 'PRAÇA 3 PODERES', subText: 'CONGRESSO →' },
      { type: 'landmark', kind: 'congresso', x: 3145, y: G, scale: 1.15 },
      { type: 'landmark', kind: 'bandeira', x: 3370, y: G, scale: 1.0 },
      { type: 'ipe', x: 2905, y: G, scale: 1.0 },
    ],
    solids: [
      // Start terrace + sweeping upward ramp
      { x: 0, y: G, w: 480, h: 140, style: 'concrete' },
      { x: 480, y: G - 75, w: 170, h: 75, slope: 'up' },
      { x: 650, y: G - 75, w: 310, h: 215, style: 'azulejo', seed: 9 },
      // Gap with sky-gondola over mirror pool
      { x: 960, y: G + 38, w: 620, h: 100, style: 'concrete' },
      // Central Piloti island
      { x: 1580, y: G, w: 600, h: 140, style: 'concrete' },
      // Modernist double terrace behind Duo Gate
      { x: 2180, y: G, w: 320, h: 140, style: 'grass' },
      { x: 2500, y: G - 65, w: 120, h: 65, slope: 'up' },
      { x: 2620, y: G - 65, w: 140, h: 205, style: 'azulejo', seed: 11 },
      { x: 2760, y: G - 65, w: 110, h: 65, slope: 'down' },
      // Congresso Nacional grand plaza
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
      // Requires BOTH kids standing together (weight >= 2)!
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

// STAGE 3: Ponte JK & Lago Paranoá (Brasília Sunset Finale)
function buildStage3PonteJK() {
  const H = 700;
  const G = 575;

  return {
    name: 'Ponte JK & Lago Paranoá',
    subtitle: 'Pink Ipê Sunset to Palácio da Alvorada',
    theme: 'sunset',
    width: 3580,
    height: H,
    spawn: { x: 95, y: G - 60 },
    hints: [
      { x: 240, y: G - 140, text: 'Hop across the buoyant Lago Paranoá rafts!' },
      { x: 1470, y: G - 155, text: 'Ride the sunset fountains under Ponte JK!' },
      { x: 2640, y: G - 165, text: 'Almost at Palácio da Alvorada!' },
    ],
    decorations: [
      { type: 'ipe', x: 150, y: G, scale: 1.08, pink: true },
      { type: 'sign', x: 265, y: G, topText: 'ORLA LAGO SUL', subText: 'PONTE JK →' },
      { type: 'buriti', x: 345, y: G, scale: 0.96 },
      { type: 'ipe', x: 405, y: G, scale: 0.92, pink: true },
      { type: 'ipe', x: 1150, y: G - 45, scale: 1.0, pink: true },
      { type: 'mural', x: 2155, y: G - 115, w: 150, h: 115, seed: 12 },
      { type: 'sign', x: 2995, y: G, topText: 'LAGO PARANOÁ', subText: 'ALVORADA →' },
      { type: 'ipe', x: 2935, y: G, scale: 1.05, pink: true },
      { type: 'buriti', x: 3060, y: G, scale: 0.94 },
      { type: 'landmark', kind: 'alvorada', x: 3320, y: G, scale: 1.15 },
      { type: 'ipe', x: 3525, y: G, scale: 0.98, pink: true },
    ],
    solids: [
      // Orla do Lago Paranoá boardwalk
      { x: 0, y: G, w: 480, h: 140, style: 'grass' },
      // Bridge pier island 1
      { x: 1050, y: G - 45, w: 280, h: 185, style: 'bridge' },
      // Bridge pier island 2 (central Ponte JK deck)
      { x: 1940, y: G, w: 540, h: 140, style: 'bridge' },
      // Final Orla promenade to Palácio da Alvorada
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
      { x: 2335, y: G, w: 76, requiredWeight: 2, targetGate: 'g3' },
    ],
    gates: [
      { id: 'g3', x: 2445, y: G - 135, w: 22, h: 135, stayOpen: true },
    ],
    fountains: [
      { x: 1450, y: G + 18, w: 56, height: 195, power: 690 },
    ],
    trampolines: [
      { x: 1245, y: G - 65, w: 70, power: 780 },
    ],
    buoys: [
      // Buoyant floating rafts across Lago Paranoá!
      { x: 545, y: G - 2, w: 115, h: 20, phase: 0 },
      { x: 720, y: G - 16, w: 115, h: 20, phase: 1.3 },
      { x: 895, y: G - 28, w: 115, h: 20, phase: 2.6 },
    ],
    waters: [
      { x: 480, y: G + 8, w: 570, h: 130 },
      { x: 1330, y: G + 8, w: 610, h: 130 },
      { x: 2480, y: G + 8, w: 400, h: 130 },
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
