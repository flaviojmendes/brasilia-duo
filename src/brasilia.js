// Authentic ("fidedigna") Brasília, Brazil scenery, Oscar Niemeyer architecture,
// Athos Bulcão azulejos, Praça dos Três Poderes monuments, Ponte JK, and Cerrado flora

const PALETTES = {
  morning: {
    skyTop: '#1f6ec2',
    skyMid: '#5eb0ea',
    skyLow: '#fae8c8',
    sunColor: '#fff7cf',
    sunGlow: 'rgba(255, 236, 158, 0.36)',
    sunPos: [0.76, 0.18],
    cloudColor: 'rgba(255, 253, 248, 0.9)',
    horizonTint: '#b9d4df',
    cerradoHorizon: '#a6876d',
    midCityTint: '#d6e1e8',
    waterTop: '#3393c7',
    waterBot: '#195a85',
    ipeColor: '#f7c518',
    ipeLight: '#ffe666',
    ipeShade: '#d99805',
  },
  afternoon: {
    skyTop: '#1c5db0',
    skyMid: '#559cd8',
    skyLow: '#ffd89c',
    sunColor: '#fff1b5',
    sunGlow: 'rgba(255, 206, 118, 0.42)',
    sunPos: [0.68, 0.21],
    cloudColor: 'rgba(255, 248, 235, 0.88)',
    horizonTint: '#c4cdd6',
    cerradoHorizon: '#b18163',
    midCityTint: '#dfd8cd',
    waterTop: '#2c86b8',
    waterBot: '#164f78',
    ipeColor: '#f5b800',
    ipeLight: '#ffdd52',
    ipeShade: '#c98800',
  },
  midday: {
    skyTop: '#1675d1',
    skyMid: '#5fc2f2',
    skyLow: '#e8f6ec',
    sunColor: '#fffbe0',
    sunGlow: 'rgba(255, 248, 190, 0.4)',
    sunPos: [0.56, 0.16],
    cloudColor: 'rgba(255, 255, 255, 0.94)',
    horizonTint: '#b4d6d9',
    cerradoHorizon: '#8ca17a',
    midCityTint: '#d5e4e8',
    waterTop: '#31a3cf',
    waterBot: '#19698f',
    // Ipê Roxo (vibrant purple Brasília Cerrado blossoms!)
    ipeColor: '#9c4cc2',
    ipeLight: '#cc87ed',
    ipeShade: '#712e94',
  },
  golden: {
    skyTop: '#2a569e',
    skyMid: '#d98a64',
    skyLow: '#ffe1a1',
    sunColor: '#fff0b0',
    sunGlow: 'rgba(255, 195, 102, 0.46)',
    sunPos: [0.78, 0.27],
    cloudColor: 'rgba(255, 234, 206, 0.85)',
    horizonTint: '#c4a89d',
    cerradoHorizon: '#b56e4e',
    midCityTint: '#dec7b6',
    waterTop: '#4b98b8',
    waterBot: '#245875',
    ipeColor: '#f5b400',
    ipeLight: '#ffe05c',
    ipeShade: '#c47e00',
  },
  sunset: {
    skyTop: '#2f245c',
    skyMid: '#c45368',
    skyLow: '#ffba66',
    sunColor: '#ffe799',
    sunGlow: 'rgba(255, 162, 82, 0.48)',
    sunPos: [0.73, 0.3],
    cloudColor: 'rgba(255, 212, 174, 0.8)',
    horizonTint: '#8e5773',
    cerradoHorizon: '#7c4c57',
    midCityTint: '#b47884',
    waterTop: '#dd7c68',
    waterBot: '#334273',
    ipeColor: '#e65296',
    ipeLight: '#ff94c4',
    ipeShade: '#b32e6d',
  },
};

export function drawBrasiliaBackground(ctx, viewW, viewH, camX, level, time) {
  const pal = PALETTES[level.theme] || PALETTES.morning;

  // 1. O Céu de Brasília — famously immense Central Plateau sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.55, pal.skyMid);
  skyGrad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Cerrado Sun
  const sx = viewW * pal.sunPos[0];
  const sy = viewH * pal.sunPos[1];
  const sunRad = ctx.createRadialGradient(sx, sy, 10, sx, sy, 138);
  sunRad.addColorStop(0, pal.sunColor);
  sunRad.addColorStop(0.32, pal.sunGlow);
  sunRad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunRad;
  ctx.beginPath();
  ctx.arc(sx, sy, 138, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.sunColor;
  ctx.beginPath();
  ctx.arc(sx, sy, 29, 0, Math.PI * 2);
  ctx.fill();

  // 2. Towering High-Altitude Cumulus Clouds ("Nuvens de Brasília")
  ctx.fillStyle = pal.cloudColor;
  for (let i = 0; i < 8; i++) {
    const baseW = 140 + (i % 3) * 60;
    const cx = ((i * 270 - camX * 0.055 + time * (5.5 + (i % 3) * 1.8)) % (viewW + 340)) - 150;
    const cy = 58 + (i % 4) * 40;
    drawBrasiliaCloud(ctx, cx, cy, baseW);
  }

  // Cerrado birds gliding across the sky
  ctx.strokeStyle = level.theme === 'sunset' ? 'rgba(55,24,48,0.48)' : 'rgba(48,74,104,0.36)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 250 + time * 20 - camX * 0.1) % (viewW + 200)) - 60;
    const by = 105 + Math.sin(time * 2 + i) * 13 + (i % 3) * 26;
    const flap = Math.sin(time * 6.8 + i * 1.4) * 3.8;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by + flap);
    ctx.quadraticCurveTo(bx - 2, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 2, by - 3, bx + 6, by + flap);
    ctx.stroke();
  }

  // 3. Flat Planalto Central Horizon (authentic flat plateau, NOT jagged mountains!)
  const horizonY = viewH * 0.74;
  ctx.fillStyle = pal.horizonTint;
  ctx.fillRect(0, horizonY, viewW, viewH - horizonY);
  // Subtle warm red Cerrado band along the distant plateau ridge
  ctx.fillStyle = pal.cerradoHorizon;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(0, horizonY, viewW, 6);
  ctx.globalAlpha = 1;

  // Far Skyline (0.16x parallax): Authentic Torre de TV (red/white lattice!), Superquadras, distant Congresso
  const px1 = -camX * 0.16;
  drawAuthenticTorreDeTV(ctx, px1 + 195, horizonY + 8, level.theme);
  drawDistantSuperquadras(ctx, px1 + 380, horizonY + 10, pal.midCityTint);
  drawDistantCongressoSilhouette(ctx, px1 + 950, horizonY + 8, pal.midCityTint);
  drawDistantSuperquadras(ctx, px1 + 1380, horizonY + 10, pal.midCityTint);

  // 4. Midground Hero Landmarks (0.34x parallax) — faithful to each sector of Brasília!
  const px2 = -camX * 0.34;
  const midBaseY = viewH * 0.84;

  if (level.theme === 'sunset') {
    // Sparkling Lago Paranoá water basin
    const lakeGrad = ctx.createLinearGradient(0, midBaseY - 26, 0, viewH);
    lakeGrad.addColorStop(0, '#f39c6f');
    lakeGrad.addColorStop(0.38, '#8f5885');
    lakeGrad.addColorStop(1, '#263661');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, midBaseY - 26, viewW, viewH - (midBaseY - 26));

    // Sun shimmer path across Lago Paranoá
    ctx.fillStyle = 'rgba(255, 224, 148, 0.38)';
    for (let r = 0; r < 9; r++) {
      const ry = midBaseY - 18 + r * 11;
      const rw = 88 - r * 5 + Math.sin(time * 2.4 + r) * 11;
      ctx.fillRect(sx - rw * 0.5, ry, rw, 3);
    }

    // Little sailboats gliding across Lago Paranoá!
    drawLagoSailboat(ctx, px2 + 165 + Math.sin(time * 0.35) * 18, midBaseY - 12, 0.9);
    drawLagoSailboat(ctx, px2 + 1230 - Math.sin(time * 0.28) * 14, midBaseY - 10, 0.72);

    // Authentic Ponte JK (3 diagonal crisscrossing asymmetrical white arches!)
    drawAuthenticPonteJK(ctx, px2 + 210, midBaseY - 6, 980, time);
    drawAuthenticPalacioAlvorada(ctx, px2 + 1410, midBaseY - 4, 0.92);
  } else if (level.theme === 'morning') {
    // Esplanada dos Ministérios: Iconic repeating 10-story Ministry boxes + Museu Nacional + Catedral!
    drawEsplanadaMinisterios(ctx, px2 + 90, midBaseY, 3);
    drawMuseuNacional(ctx, px2 + 640, midBaseY + 2, 0.95);
    drawAuthenticCatedral(ctx, px2 + 1040, midBaseY + 4, 1.05, time);
    drawEsplanadaMinisterios(ctx, px2 + 1440, midBaseY, 3);
  } else if (level.theme === 'midday') {
    // Parque da Cidade Sarah Kubitschek + iconic Foguetinho + towering Torre de TV!
    drawDistantSuperquadras(ctx, px2 + 80, midBaseY + 6, '#d8e6eb');
    drawFoguetinhoParque(ctx, px2 + 540, midBaseY + 4, 0.95);
    drawAuthenticTorreDeTV(ctx, px2 + 1020, midBaseY + 4, 'morning');
    drawEsplanadaMinisterios(ctx, px2 + 1380, midBaseY + 4, 2);
  } else if (level.theme === 'golden') {
    // Superquadra 308 Sul (SQS 308) Pilotis Residential Blocks + Igrejinha N. S. de Fátima!
    drawSuperquadraBlock(ctx, px2 + 120, midBaseY + 2, 0.95);
    drawIgrejinhaFatima(ctx, px2 + 690, midBaseY + 4, 0.96);
    drawSuperquadraBlock(ctx, px2 + 1140, midBaseY + 2, 0.95);
  } else {
    // Eixo Monumental → Congresso Nacional & Praça dos Três Poderes!
    drawMuseuNacional(ctx, px2 + 130, midBaseY + 4, 0.68);
    drawAuthenticCatedral(ctx, px2 + 370, midBaseY + 4, 0.74, time);
    drawAuthenticCongresso(ctx, px2 + 860, midBaseY + 4, 1.08);
    drawBandeiraNacional(ctx, px2 + 1265, midBaseY + 2, 0.95, time);
    drawAuthenticPalacioAlvorada(ctx, px2 + 1560, midBaseY + 4, 0.78);
  }
}

function drawBrasiliaCloud(ctx, x, y, w) {
  ctx.beginPath();
  // Flat cumulus base with billowing sunlit domes (signature Planalto Central clouds!)
  ctx.ellipse(x, y, w * 0.4, w * 0.13, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.2, y - 5, w * 0.24, w * 0.14, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.18, y - 8, w * 0.26, w * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ============================================================================
// AUTHENTIC BRASÍLIA ARCHITECTURAL LANDMARKS
// ============================================================================

// 1. Torre de TV de Brasília — triangular concrete base, hexagonal deck, red-and-white lattice mast!
function drawAuthenticTorreDeTV(ctx, x, baseY, theme) {
  ctx.save();
  const concrete = theme === 'sunset' ? '#c8a6ad' : '#e6ecef';
  const red = theme === 'sunset' ? '#b85060' : '#d14338';
  const white = theme === 'sunset' ? '#f5d2c8' : '#ffffff';

  // Sculptural exposed-concrete tripod base (3 sloped pillars)
  ctx.strokeStyle = concrete;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x - 32, baseY);
  ctx.lineTo(x - 10, baseY - 62);
  ctx.moveTo(x + 32, baseY);
  ctx.lineTo(x + 10, baseY - 62);
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - 62);
  ctx.stroke();

  // Horizontal concrete deck & glass observation Mirante
  ctx.fillStyle = concrete;
  ctx.fillRect(x - 22, baseY - 72, 44, 11);
  ctx.fillStyle = '#5f8eb0';
  ctx.fillRect(x - 18, baseY - 69, 36, 4);

  // Tapered iconic red-and-white painted steel lattice tower!
  const segs = 6;
  const startY = baseY - 72;
  const endY = baseY - 196;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const y0 = startY + (endY - startY) * t0;
    const y1 = startY + (endY - startY) * t1;
    const w0 = 8 * (1 - t0 * 0.72);
    const w1 = 8 * (1 - t1 * 0.72);
    ctx.strokeStyle = i % 2 === 0 ? red : white;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x - w1, y1);
    ctx.moveTo(x + w0, y0);
    ctx.lineTo(x + w1, y1);
    // Cross-bracing X
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.moveTo(x + w0, y0);
    ctx.lineTo(x - w1, y1);
    ctx.stroke();
  }

  // Broadcast needle spire
  ctx.strokeStyle = red;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, endY);
  ctx.lineTo(x, endY - 36);
  ctx.stroke();
  ctx.restore();
}

function drawDistantSuperquadras(ctx, x, baseY, color) {
  ctx.save();
  // Authentic 6-story horizontal residential Superquadra blocks floating on open pilotis!
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 102;
    ctx.fillStyle = color;
    ctx.fillRect(bx, baseY - 46, 82, 32);
    // Subtle cobogó / horizontal louver stripes
    ctx.fillStyle = 'rgba(110, 145, 175, 0.35)';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(bx + 4, baseY - 42 + r * 9, 74, 4);
    }
    // Open pilotis ground floor columns!
    ctx.fillStyle = color;
    for (let p = 0; p < 6; p++) {
      ctx.fillRect(bx + 5 + p * 14, baseY - 14, 3, 14);
    }
  }
  ctx.restore();
}

function drawDistantCongressoSilhouette(ctx, x, baseY, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - 110, baseY - 22, 220, 22);
  ctx.fillRect(x - 19, baseY - 122, 15, 102);
  ctx.fillRect(x + 4, baseY - 122, 15, 102);
  ctx.fillRect(x - 5, baseY - 76, 10, 8);
  ctx.beginPath();
  ctx.arc(x - 62, baseY - 22, 28, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 64, baseY - 50, 32, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.fill();
  ctx.restore();
}

// 2. Esplanada dos Ministérios — iconic repeating rhythmic green-glass modernist Ministry blocks
function drawEsplanadaMinisterios(ctx, x, baseY, count) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = x + i * 158;
    // White marble side frame
    ctx.fillStyle = '#f2f5f7';
    ctx.fillRect(bx, baseY - 76, 126, 62);
    // Signature tinted green-blue horizontal window curtain walls (Esplanada style!)
    ctx.fillStyle = '#6da3b5';
    for (let row = 0; row < 5; row++) {
      ctx.fillRect(bx + 5, baseY - 71 + row * 11, 116, 6.5);
    }
    // Open pilotis colonnade below
    ctx.fillStyle = '#d8e0e6';
    for (let p = 0; p < 7; p++) {
      ctx.fillRect(bx + 6 + p * 19, baseY - 14, 4.5, 14);
    }
  }
  ctx.restore();
}

// 3. Museu Nacional da República (Honestino Guimarães) — pure white semi-sphere + floating curving ramp!
export function drawMuseuNacional(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Subtle mirror reflection plinth
  ctx.fillStyle = '#dde5ec';
  ctx.fillRect(-130, -6, 260, 8);

  // Giant pure-white hemispherical dome
  const domeGrad = ctx.createRadialGradient(-28, -90, 12, 0, -25, 115);
  domeGrad.addColorStop(0, '#ffffff');
  domeGrad.addColorStop(0.75, '#f0f3f7');
  domeGrad.addColorStop(1, '#cfd9e3');
  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = '#9aa9b8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -6, 98, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic floating circular external concrete ramp wrapping right across the dome!
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -10);
  ctx.quadraticCurveTo(-20, -68, 124, -44);
  ctx.stroke();

  // Crisp shadow line beneath the floating ramp
  ctx.strokeStyle = 'rgba(72, 92, 118, 0.42)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-120, -3);
  ctx.quadraticCurveTo(-18, -60, 122, -37);
  ctx.stroke();

  // Recessed dark glass entrance gallery beneath dome
  ctx.fillStyle = '#31465c';
  ctx.fillRect(-34, -26, 68, 20);

  ctx.restore();
}

// 4. Catedral Metropolitana Nossa Senhora Aparecida — 16 hyperboloid pillars, Marianne Peretti stained glass,
//    Campanário bell tower, 4 bronze Evangelists, and surrounding Espelho d'Água!
export function drawAuthenticCatedral(ctx, cx, baseY, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Surrounding circular Espelho d'Água (mirror pool)
  ctx.fillStyle = 'rgba(64, 166, 214, 0.58)';
  ctx.fillRect(-155, -7, 310, 12);

  // Iconic freestanding curved white concrete Campanário (bell tower) to the right!
  ctx.save();
  ctx.translate(132, -6);
  ctx.fillStyle = '#f6f8fa';
  ctx.strokeStyle = '#9eacb9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-12, -55, -4, -96);
  ctx.lineTo(14, -96);
  ctx.quadraticCurveTo(6, -55, 10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bronze bell opening in Campanário
  ctx.fillStyle = '#5a4332';
  ctx.beginPath();
  ctx.arc(4, -78, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Marianne Peretti luminous stained glass (deep sapphire, turquoise, emerald, sunlit white!)
  const glassGrad = ctx.createLinearGradient(0, -168, 0, -6);
  glassGrad.addColorStop(0, 'rgba(210, 245, 255, 0.92)');
  glassGrad.addColorStop(0.32, 'rgba(68, 186, 224, 0.88)');
  glassGrad.addColorStop(0.68, 'rgba(32, 138, 178, 0.86)');
  glassGrad.addColorStop(1, 'rgba(25, 86, 152, 0.92)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-114, -6);
  ctx.quadraticCurveTo(-48, -90, -58, -162);
  ctx.lineTo(58, -162);
  ctx.quadraticCurveTo(48, -90, 114, -6);
  ctx.closePath();
  ctx.fill();

  // Subtle emerald & sapphire stained glass diagonal brush streaks
  ctx.fillStyle = 'rgba(72, 204, 168, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-22, -78, 26, 48, -0.25, 0, Math.PI * 2);
  ctx.ellipse(26, -68, 22, 42, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 16 iconic hyperboloid curving white concrete columns (crisp fan from ground -> waist -> sky crown!)
  const ribs = [-1.0, -0.84, -0.66, -0.46, -0.24, 0, 0.24, 0.46, 0.66, 0.84, 1.0];
  for (const r of ribs) {
    const botX = r * 122;
    const waistX = r * 35;
    const topX = r * 70;
    // Shadow edge
    ctx.strokeStyle = 'rgba(115, 138, 162, 0.42)';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(botX + 2.5, -6);
    ctx.quadraticCurveTo(waistX + 2, -96, topX + 2, -176);
    ctx.stroke();

    // Gleaming sunlit white rib
    ctx.strokeStyle = Math.abs(r) > 0.72 ? '#eef3f7' : '#ffffff';
    ctx.lineWidth = Math.abs(r) === 1 ? 7.8 : 6.2;
    ctx.beginPath();
    ctx.moveTo(botX, -6);
    ctx.quadraticCurveTo(waistX, -96, topX, -176);
    ctx.stroke();
  }

  // Slender white cross crowning the center
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -176);
  ctx.lineTo(0, -198);
  ctx.moveTo(-7.5, -189);
  ctx.lineTo(7.5, -189);
  ctx.stroke();

  // Four bronze Evangelist statues (Alfredo Ceschiatti) flanking the submerged entrance walkway!
  ctx.fillStyle = '#4e3f35';
  for (const ex of [-136, -124, -112, -100]) {
    ctx.fillRect(ex - 2.5, -24, 5, 18);
    ctx.beginPath();
    ctx.arc(ex, -27, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft sunlit shimmer on stained glass
  const glint = 0.5 + 0.5 * Math.sin(time * 2.2);
  ctx.fillStyle = `rgba(255,255,255,${0.2 * glint})`;
  ctx.beginPath();
  ctx.ellipse(0, -116, 28, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// 5. Congresso Nacional — exact proportions: twin 28-story H-towers, convex Senado dome (left),
//    larger concave Câmara bowl (right), horizontal white marble facade & central ramp!
export function drawAuthenticCongresso(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Twin H-Shaped 28-story Office Towers (white marble side slabs + dark glass curtain mullions)
  for (const tx of [-35, 7]) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#9aa8b8';
    ctx.lineWidth = 1.5;
    ctx.fillRect(tx, -228, 28, 188);
    ctx.strokeRect(tx, -228, 28, 188);
    // Dark vertical glass core with crisp horizontal floor bands
    ctx.fillStyle = '#456a8a';
    ctx.fillRect(tx + 4, -222, 20, 178);
    ctx.fillStyle = '#d4e2ee';
    for (let y = -218; y < -46; y += 8) {
      ctx.fillRect(tx + 4, y, 20, 1.8);
    }
  }
  // Iconic mid-height skybridge forming the "H"!
  ctx.fillStyle = '#e5ecf2';
  ctx.strokeStyle = '#9aa8b8';
  ctx.fillRect(-7, -134, 14, 18);
  ctx.strokeRect(-7, -134, 14, 18);

  // Senado Federal Convex Dome (left — smaller & smooth downward curve)
  const domeG = ctx.createRadialGradient(-108, -68, 6, -98, -42, 48);
  domeG.addColorStop(0, '#ffffff');
  domeG.addColorStop(1, '#dce4ec');
  ctx.fillStyle = domeG;
  ctx.strokeStyle = '#9aa8b8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-98, -42, 45, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Câmara dos Deputados Concave Upward Bowl (right — wider & dramatically flared!)
  const bowlG = ctx.createLinearGradient(50, -82, 165, -42);
  bowlG.addColorStop(0, '#ffffff');
  bowlG.addColorStop(0.65, '#eef3f7');
  bowlG.addColorStop(1, '#d1dce6');
  ctx.fillStyle = bowlG;
  ctx.beginPath();
  ctx.moveTo(46, -74);
  ctx.quadraticCurveTo(56, -42, 108, -42);
  ctx.quadraticCurveTo(160, -42, 170, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Shaded elliptical rim inside top of upward bowl
  ctx.fillStyle = '#d6e1ea';
  ctx.beginPath();
  ctx.ellipse(108, -74, 62, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Long Horizontal White Marble Palace Slab
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-190, -42, 380, 36);
  ctx.strokeStyle = '#9eacb9';
  ctx.strokeRect(-190, -42, 380, 36);
  // Continuous recessed dark-blue glass gallery
  ctx.fillStyle = '#48769c';
  ctx.fillRect(-184, -33, 368, 16);
  // Fine vertical pilotis mullions
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.2;
  for (let mx = -176; mx <= 176; mx += 16) {
    ctx.beginPath();
    ctx.moveTo(mx, -33);
    ctx.lineTo(mx, -17);
    ctx.stroke();
  }

  // Iconic wide sweeping white entrance ramp & espelho d'água in front
  ctx.fillStyle = 'rgba(56, 154, 206, 0.55)';
  ctx.fillRect(-185, -7, 370, 9);
  ctx.fillStyle = '#f5f7f9';
  ctx.strokeStyle = '#aebbc7';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-48, -4);
  ctx.lineTo(14, -42);
  ctx.lineTo(44, -42);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// 6. Praça dos Três Poderes: Mastro da Bandeira Nacional (waving Brazilian Flag!) + Os Guerreiros (Dois Candangos)
export function drawBandeiraNacional(ctx, x, baseY, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Iconic 100m multi-tube white steel flagpole (Sérgio Bernardes)
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-1, -185);
  ctx.moveTo(6, 0);
  ctx.lineTo(1, -185);
  ctx.stroke();

  // Waving Bandeira do Brasil!
  const wave = Math.sin(time * 3.2) * 4;
  const wave2 = Math.sin(time * 3.2 - 1.1) * 6;
  ctx.save();
  ctx.translate(2, -182);
  // Green field
  ctx.fillStyle = '#009739';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(32, wave, 64, wave2);
  ctx.lineTo(64, 40 + wave2);
  ctx.quadraticCurveTo(32, 40 + wave, 0, 40);
  ctx.closePath();
  ctx.fill();
  // Yellow diamond
  ctx.fillStyle = '#fedd00';
  ctx.beginPath();
  ctx.moveTo(32, 5 + wave * 0.8);
  ctx.lineTo(56, 20 + wave2 * 0.85);
  ctx.lineTo(32, 35 + wave * 0.8);
  ctx.lineTo(8, 20 + wave * 0.2);
  ctx.closePath();
  ctx.fill();
  // Blue celestial globe & white banner
  ctx.fillStyle = '#012169';
  ctx.beginPath();
  ctx.arc(32, 20 + wave * 0.65, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 24 + wave * 0.65, 9, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.restore();

  // Os Guerreiros / Dois Candangos bronze sculpture by Bruno Giorgi beside the flagpole!
  ctx.save();
  ctx.translate(-46, 0);
  ctx.fillStyle = '#dcd7ce';
  ctx.fillRect(-18, -14, 36, 14); // white travertine pedestal
  ctx.strokeStyle = '#5c4b3b';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  // Left slender bronze figure holding spear
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-9, -46);
  ctx.moveTo(-7, -14);
  ctx.lineTo(-4, -36);
  ctx.moveTo(-11, -34);
  ctx.lineTo(-14, -56);
  ctx.stroke();
  // Right slender bronze figure
  ctx.beginPath();
  ctx.moveTo(7, -14);
  ctx.lineTo(9, -46);
  ctx.moveTo(7, -14);
  ctx.lineTo(4, -36);
  ctx.moveTo(11, -34);
  ctx.lineTo(14, -56);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// 7. Authentic Ponte JK (Ponte Juscelino Kubitschek) — 3 giant DIAGONAL crisscrossing white steel arches!
export function drawAuthenticPonteJK(ctx, x, baseY, totalWidth, time) {
  ctx.save();
  ctx.translate(x, baseY);

  // Elegant sculpted concrete piers dipping into Lago Paranoá
  ctx.fillStyle = '#d4d9e2';
  for (let i = 0; i <= 4; i++) {
    const px = i * (totalWidth / 4);
    ctx.beginPath();
    ctx.moveTo(px - 10, -2);
    ctx.lineTo(px + 10, -2);
    ctx.lineTo(px + 6, 36);
    ctx.lineTo(px - 6, 36);
    ctx.closePath();
    ctx.fill();
  }

  // Three asymmetrical steel arches leaping diagonally across the bridge deck (Alexandre Chan's signature design!)
  const spans = [
    { x0: 25, x1: 375, peakX: 165, peakY: -175, back: false },
    { x0: 285, x1: 685, peakX: 525, peakY: -195, back: true },
    { x0: 595, x1: 955, peakX: 735, peakY: -175, back: false },
  ];

  // Draw far-side crisscrossing arch depth first, then deck, then near arches!
  for (const sp of spans) {
    // Diagonal steel suspender cables connecting arch to bridge deck
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 1.25;
    const steps = 13;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const ax = (1 - t) * (1 - t) * sp.x0 + 2 * (1 - t) * t * sp.peakX + t * t * sp.x1;
      const ay = (1 - t) * (1 - t) * (-12) + 2 * (1 - t) * t * sp.peakY + t * t * (-12);
      const deckX = ax + (sp.back ? -14 : 14);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(deckX, -14);
      ctx.stroke();
    }

    // Subtle shadowed underside of steel box-arch
    ctx.strokeStyle = 'rgba(130, 118, 148, 0.45)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sp.x0, -6);
    ctx.quadraticCurveTo(sp.peakX + 3, sp.peakY + 4, sp.x1, -6);
    ctx.stroke();

    // Gleaming white steel arch rib
    ctx.strokeStyle = sp.back ? '#f4e6e4' : '#ffffff';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(sp.x0, -8);
    ctx.quadraticCurveTo(sp.peakX, sp.peakY, sp.x1, -8);
    ctx.stroke();

    // Shimmering reflection on Lago Paranoá water
    ctx.strokeStyle = 'rgba(255, 232, 206, 0.18)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sp.x0, 12);
    ctx.quadraticCurveTo(sp.peakX, -sp.peakY * 0.42 + Math.sin(time * 2 + sp.x0) * 3, sp.x1, 12);
    ctx.stroke();
  }

  // Slender white horizontal bridge deck cutting cleanly through the arches
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, -16, totalWidth, 10);
  ctx.fillStyle = '#aeb9ca';
  ctx.fillRect(0, -6, totalWidth, 5);
  // Warm sunset streetlamps lining Ponte JK!
  ctx.fillStyle = '#ffe58f';
  for (let lx = 36; lx < totalWidth - 20; lx += 68) {
    ctx.beginPath();
    ctx.arc(lx, -22, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawLagoSailboat(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(13, -4);
  ctx.lineTo(0, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdfba';
  ctx.beginPath();
  ctx.moveTo(-2, -19);
  ctx.lineTo(-10, -4);
  ctx.lineTo(-2, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#475978';
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(14, -3);
  ctx.lineTo(10, 2);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// 8. Authentic Palácio da Alvorada — exact Oscar Niemeyer double-sail inverted marble columns
//    + dark reflective glass + Capela da Alvorada + Espelho d'Água!
export function drawAuthenticPalacioAlvorada(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Espelho d'água reflection plinth
  ctx.fillStyle = 'rgba(78, 148, 194, 0.5)';
  ctx.fillRect(-185, -5, 370, 9);

  // Dark bronze-blue reflective glass curtain wall behind columns
  ctx.fillStyle = '#263b57';
  ctx.fillRect(-158, -80, 316, 68);
  // Subtle warm interior palace glow
  ctx.fillStyle = 'rgba(255, 224, 152, 0.18)';
  ctx.fillRect(-146, -54, 292, 34);

  // Slender white marble roofline & raised marble veranda plinth
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-172, -88, 344, 9);
  ctx.fillRect(-172, -13, 344, 13);

  // Exact Oscar Niemeyer Alvorada curving double-sail marble columns!
  // (Pointed tips touching plinth and roof, sweeping outward at waist like graceful white wings!)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#aebbc9';
  ctx.lineWidth = 1.4;
  for (let i = -3; i <= 3; i++) {
    const x = i * 48;
    ctx.beginPath();
    ctx.moveTo(x - 24, -79);
    ctx.bezierCurveTo(x - 10, -56, x - 3, -36, x - 2.5, -13);
    ctx.lineTo(x + 2.5, -13);
    ctx.bezierCurveTo(x + 3, -36, x + 10, -56, x + 24, -79);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner inverted lower arch connecting neighboring column tips
    if (i < 3) {
      const nx = (i + 1) * 48;
      ctx.beginPath();
      ctx.moveTo(x + 2.5, -13);
      ctx.quadraticCurveTo((x + nx) * 0.5, -48, nx - 2.5, -13);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#aebbc9';
      ctx.lineWidth = 1.4;
    }
  }

  // Iconic little white spiral/cylindrical Capela da Alvorada to the right!
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#aebbc9';
  ctx.beginPath();
  ctx.moveTo(182, -13);
  ctx.quadraticCurveTo(176, -42, 186, -56);
  ctx.lineTo(208, -56);
  ctx.quadraticCurveTo(218, -42, 212, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// FOREGROUND WORLD, ATHOS BULCÃO MURALS, PLACAS VERDES DE BRASÍLIA, CERRADO FLORA
// ============================================================================

export function drawLevelWorld(ctx, level, time) {
  const pal = PALETTES[level.theme] || PALETTES.morning;

  // 1. Background decorative flora, murals, Brasília green signs, and hero monuments
  for (const dec of level.decorations) {
    if (dec.type === 'ipe') {
      drawIpeTree(ctx, dec.x, dec.y, dec.scale || 1, dec.pink ? PALETTES.sunset : pal, time + dec.x * 0.01);
    } else if (dec.type === 'buriti') {
      drawBuritiPalm(ctx, dec.x, dec.y, dec.scale || 1, time + dec.x * 0.01);
    } else if (dec.type === 'sign') {
      drawBrasiliaGreenSign(ctx, dec.x, dec.y, dec.topText, dec.subText);
    } else if (dec.type === 'mural') {
      drawAthosBulcaoMural(ctx, dec.x, dec.y, dec.w, dec.h, dec.seed || 1);
    } else if (dec.type === 'landmark') {
      if (dec.kind === 'catedral') drawAuthenticCatedral(ctx, dec.x, dec.y, dec.scale || 1, time);
      else if (dec.kind === 'museu') drawMuseuNacional(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'congresso') drawAuthenticCongresso(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'bandeira') drawBandeiraNacional(ctx, dec.x, dec.y, dec.scale || 1, time);
      else if (dec.kind === 'alvorada') drawAuthenticPalacioAlvorada(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'foguetinho') drawFoguetinhoParque(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'igrejinha') drawIgrejinhaFatima(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'superquadra') drawSuperquadraBlock(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'torre') drawHeroTorreDeTV(ctx, dec.x, dec.y, dec.scale || 1);
    }
  }

  // 2. Solid platforms & Oscar Niemeyer ramps
  for (const s of level.solids) {
    if (s.slope) drawModernistRamp(ctx, s);
    else drawModernistPlatform(ctx, s);
  }

  // 3. One-way balconies / piloti ledges
  for (const p of level.oneways) drawOnewayBalcony(ctx, p);

  // 4. Moving sky-gondolas
  for (const m of level.movingPlatforms) drawMovingPlatform(ctx, m);

  // 5. Seesaws
  for (const ss of level.seesaws) drawSeesaw(ctx, ss);

  // 6. Pressure switches
  for (const btn of level.buttons) drawPressureButton(ctx, btn);

  // 7. Modernist glass/brass gates
  for (const g of level.gates) drawGate(ctx, g);

  // 8. Pushable travertine crates
  for (const cr of level.crates) drawCrate(ctx, cr);

  // 9. Bouncy modernist canopies
  for (const tr of level.trampolines) drawTrampoline(ctx, tr);

  // 10. Fountain jets
  for (const f of level.fountains) drawFountain(ctx, f, time);

  // 11. Buoyant Lago Paranoá rafts
  for (const b of level.buoys) drawBuoy(ctx, b);

  // 11b. Checkpoints (Marco do Plano Piloto)
  for (const cp of (level.checkpoints || [])) {
    drawCheckpoint(ctx, cp, time);
  }

  // 11c. Friendly Chill Capybaras
  for (const cap of (level.capybaras || [])) {
    drawFriendlyCapybara(ctx, cap, time);
  }

  // 11d. Brasília Threats (Quero-Quero birds, Redemoinho dust devils, Spiky Pequi)
  for (const th of (level.threats || [])) {
    if (th.type === 'quero') drawQueroQuero(ctx, th, time);
    else if (th.type === 'whirlwind') drawCerradoWhirlwind(ctx, th, time);
    else if (th.type === 'pequi') drawSpikyPequi(ctx, th, time);
  }

  // 11e. Summoned Helper Axolotl Squad!!
  for (const ax of (level.axolotls || [])) {
    drawHelperAxolotl(ctx, ax, time);
  }

  // 12. Collectibles (Ipê Blossoms & Watermelon / Sushi Snacks!)
  for (const col of level.collectibles) {
    if (col.collected) continue;
    if (col.type === 'blossom') drawBlossomCollectible(ctx, col.x, col.y, col.pink, time);
    else if (col.type === 'watermelon') drawWatermelonCollectible(ctx, col.x, col.y, time);
    else if (col.type === 'sushi') drawSushiCollectible(ctx, col.x, col.y, time);
  }

  // 13. Goal Arch
  drawStageGoal(ctx, level.goal, time);

  // 14. Shimmering Water / Mirror Pools
  for (const w of level.waters) drawWaterPool(ctx, w, pal, time);
}

// Iconic Brasília Green Highway/Sector Sign ("Placas Verdes do Plano Piloto"!)
function drawBrasiliaGreenSign(ctx, x, baseY, topText = 'EIXO MONUMENTAL', subText = 'CATEDRAL →') {
  ctx.save();
  ctx.translate(x, baseY);
  // Steel posts
  ctx.fillStyle = '#aeb7c2';
  ctx.fillRect(-34, -76, 4, 76);
  ctx.fillRect(30, -76, 4, 76);

  // Authentic Brasília deep green sign board with crisp white border
  ctx.fillStyle = '#0d6b3d';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-52, -96, 104, 38, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 8.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topText, 0, -81);
  ctx.fillStyle = '#ffe169';
  ctx.font = '800 9.5px system-ui, sans-serif';
  ctx.fillText(subText, 0, -67);
  ctx.restore();
}

// Authentic Cerrado Buriti Palm (Mauritia flexuosa — iconic palm of Brasília parks & veredas!)
function drawBuritiPalm(ctx, x, baseY, scale, t) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  const sway = Math.sin(t * 1.3) * 3;
  // Tall straight ringed trunk
  ctx.strokeStyle = '#80644d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -55, sway, -110);
  ctx.stroke();
  // Fan-shaped Buriti fronds radiating in a full circle!
  ctx.translate(sway, -112);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.sin(t * 1.4 + i) * 0.04;
    ctx.strokeStyle = i % 2 === 0 ? '#4d8f46' : '#3a7538';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * 18, Math.sin(a) * 14 - 4, Math.cos(a) * 32, Math.sin(a) * 26 + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawModernistPlatform(ctx, s) {
  ctx.save();
  const style = s.style || 'concrete';

  if (style === 'grass') {
    // Rich Red Cerrado Earth ("Terra Vermelha" — unmistakable Brasília soil!) + Cerrado grass
    ctx.fillStyle = '#b44f32';
    ctx.fillRect(s.x, s.y + 12, s.w, s.h - 12);
    ctx.fillStyle = '#923a22';
    ctx.fillRect(s.x, s.y + 30, s.w, Math.max(0, s.h - 30));
    // Grass cap
    ctx.fillStyle = '#5ca34e';
    ctx.beginPath();
    ctx.roundRect(s.x - 2, s.y, s.w + 4, 16, [6, 6, 3, 3]);
    ctx.fill();
    ctx.fillStyle = '#7ec46b';
    ctx.fillRect(s.x + 2, s.y + 2, s.w - 4, 5);
  } else if (style === 'azulejo') {
    drawAthosBulcaoMural(ctx, s.x, s.y, s.w, s.h, s.seed || 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x - 2, s.y, s.w + 4, 9);
    ctx.fillStyle = '#d3dce4';
    ctx.fillRect(s.x - 2, s.y + 9, s.w + 4, 3);
  } else if (style === 'bridge') {
    ctx.fillStyle = '#eff3f7';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#c5d0dc';
    ctx.fillRect(s.x, s.y + 12, s.w, s.h - 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.w, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x + 4, s.y - 12);
    ctx.lineTo(s.x + s.w - 4, s.y - 12);
    ctx.stroke();
    for (let px = s.x + 12; px < s.x + s.w - 8; px += 38) {
      ctx.beginPath();
      ctx.moveTo(px, s.y - 12);
      ctx.lineTo(px, s.y);
      ctx.stroke();
    }
  } else {
    // Signature Oscar Niemeyer white marble/travertine + Calçadão de Pedra Portuguesa edge trim
    ctx.fillStyle = '#eeebe3';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#dad4c7';
    ctx.fillRect(s.x, s.y + 14, s.w, Math.max(0, s.h - 14));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x - 2, s.y, s.w + 4, 10);
    // Subtle dark-and-white pedra portuguesa mosaic dashes along edge
    ctx.fillStyle = 'rgba(65, 68, 74, 0.25)';
    for (let px = s.x + 6; px < s.x + s.w - 8; px += 14) {
      ctx.fillRect(px, s.y + 7, 7, 2.5);
    }
    ctx.strokeStyle = 'rgba(130, 125, 114, 0.25)';
    ctx.lineWidth = 1.2;
    for (let jx = s.x + 64; jx < s.x + s.w; jx += 64) {
      ctx.beginPath();
      ctx.moveTo(jx, s.y + 10);
      ctx.lineTo(jx, s.y + s.h);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(59, 39, 30, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(s.x, s.y, s.w, s.h);
  ctx.restore();
}

function drawModernistRamp(ctx, s) {
  ctx.save();
  ctx.beginPath();
  if (s.slope === 'up') {
    ctx.moveTo(s.x, s.y + s.h);
    ctx.lineTo(s.x + s.w, s.y);
    ctx.lineTo(s.x + s.w, s.y + s.h);
  } else {
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.w, s.y + s.h);
    ctx.lineTo(s.x, s.y + s.h);
  }
  ctx.closePath();
  ctx.fillStyle = '#f2efe8';
  ctx.fill();
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.38)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (s.slope === 'up') {
    ctx.moveTo(s.x + 2, s.y + s.h - 1);
    ctx.lineTo(s.x + s.w, s.y + 1);
  } else {
    ctx.moveTo(s.x, s.y + 1);
    ctx.lineTo(s.x + s.w - 2, s.y + s.h - 1);
  }
  ctx.stroke();
  ctx.restore();
}

function drawOnewayBalcony(ctx, p) {
  ctx.save();
  ctx.fillStyle = 'rgba(215, 222, 228, 0.72)';
  ctx.fillRect(p.x + 12, p.y + 12, 6, p.pillarH || 70);
  ctx.fillRect(p.x + p.w - 18, p.y + 12, 6, p.pillarH || 70);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 14, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = p.accent || '#2573b8';
  ctx.fillRect(p.x + 6, p.y + 8, p.w - 12, 4);
  ctx.restore();
}

function drawAthosBulcaoMural(ctx, x, y, w, h, seed = 1) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const tile = 26;
  const cols = Math.ceil(w / tile);
  const rows = Math.ceil(h / tile);
  const colors = ['#1b6bb5', '#f2bd24', '#2e9196', '#ffffff'];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = x + c * tile;
      const ty = y + r * tile;
      const hash = Math.abs((c * 37 + r * 17 + seed * 13) % 12);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(tx, ty, tile, tile);

      ctx.fillStyle = colors[hash % 3];
      ctx.beginPath();
      if (hash % 4 === 0) {
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + tile, ty);
        ctx.lineTo(tx, ty + tile);
      } else if (hash % 4 === 1) {
        ctx.moveTo(tx + tile, ty);
        ctx.lineTo(tx + tile, ty + tile);
        ctx.lineTo(tx, ty + tile);
      } else if (hash % 4 === 2) {
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + tile, ty);
        ctx.lineTo(tx + tile, ty + tile);
      } else {
        ctx.arc(tx + tile * 0.5, ty + tile * 0.5, tile * 0.36, 0, Math.PI * 2);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tile, tile);
    }
  }
  ctx.restore();
}

function drawIpeTree(ctx, x, baseY, scale, pal, t) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  const sway = Math.sin(t * 1.4) * 3.5;

  // Authentic gnarled Cerrado trunk (thick corky bark)
  ctx.strokeStyle = '#634736';
  ctx.lineWidth = 12.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-9, -36, 4 + sway * 0.2, -74);
  ctx.stroke();

  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-2, -52);
  ctx.quadraticCurveTo(-24, -72, -35 + sway * 0.5, -86);
  ctx.moveTo(2, -60);
  ctx.quadraticCurveTo(22, -74, 35 + sway * 0.5, -88);
  ctx.stroke();

  const puffs = [
    [-33, -92, 30, pal.ipeShade],
    [33, -92, 28, pal.ipeShade],
    [0, -110, 36, pal.ipeColor],
    [-22, -104, 28, pal.ipeColor],
    [22, -104, 27, pal.ipeColor],
    [-6, -118, 22, pal.ipeLight],
    [16, -114, 18, pal.ipeLight],
  ];
  for (const [px, py, r, col] of puffs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px + sway, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMovingPlatform(ctx, m) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(m.x1 + m.w * 0.5, m.y1 + 9);
  ctx.lineTo(m.x2 + m.w * 0.5, m.y2 + 9);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(m.x, m.y, m.w, m.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3d8f94';
  ctx.fillRect(m.x + 8, m.y + 6, m.w - 16, 6);
  ctx.fillStyle = '#f5c034';
  ctx.beginPath();
  ctx.arc(m.x + 14, m.y + 9, 3, 0, Math.PI * 2);
  ctx.arc(m.x + m.w - 14, m.y + 9, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeesaw(ctx, ss) {
  ctx.save();
  ctx.fillStyle = '#dce2e8';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(ss.cx, ss.cy);
  ctx.lineTo(ss.cx - 18, ss.cy + 34);
  ctx.lineTo(ss.cx + 18, ss.cy + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.translate(ss.cx, ss.cy);
  ctx.rotate(ss.angle);
  ctx.fillStyle = '#e89d42';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-ss.length * 0.5, -8, ss.length, 14, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5d6';
  ctx.fillRect(-ss.length * 0.5 + 8, -4, ss.length - 16, 4);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPressureButton(ctx, btn) {
  ctx.save();
  const dep = btn.pressAnim * 7;
  ctx.fillStyle = '#4f5d6b';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(btn.x - 4, btn.y - 4, btn.w + 8, 8);
  ctx.strokeRect(btn.x - 4, btn.y - 4, btn.w + 8, 8);

  const isDuo = (btn.requiredWeight || 1) > 1;
  ctx.fillStyle = btn.pressed ? '#4ad66d' : (isDuo ? '#f4a236' : '#e5594c');
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y - 12 + dep, btn.w, 10 - dep * 0.5, [5, 5, 0, 0]);
  ctx.fill();
  ctx.stroke();

  if (isDuo && !btn.pressed) {
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.strokeStyle = '#d9811e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(btn.x + btn.w * 0.5 - 24, btn.y - 36, 48, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a4412';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2x DUO', btn.x + btn.w * 0.5, btn.y - 24);
  }
  ctx.restore();
}

function drawGate(ctx, g) {
  ctx.save();
  const visibleH = g.h * (1 - g.openRatio);
  if (visibleH <= 2) {
    ctx.fillStyle = '#4ad66d';
    ctx.fillRect(g.x - 3, g.y - 8, g.w + 6, 8);
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(54, 118, 166, 0.85)';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.fillRect(g.x, g.y, g.w, visibleH);
  ctx.strokeRect(g.x, g.y, g.w, visibleH);

  ctx.strokeStyle = 'rgba(255, 232, 138, 0.7)';
  ctx.lineWidth = 2;
  for (let y = g.y + 14; y < g.y + visibleH - 6; y += 18) {
    ctx.beginPath();
    ctx.moveTo(g.x + 3, y);
    ctx.lineTo(g.x + g.w - 3, y - 6);
    ctx.stroke();
  }
  ctx.fillStyle = g.openRatio > 0.5 ? '#4ad66d' : '#f4a236';
  ctx.fillRect(g.x - 3, g.y - 8, g.w + 6, 8);
  ctx.restore();
}

function drawCrate(ctx, cr) {
  ctx.save();
  ctx.fillStyle = '#f2e6cf';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2b78ba';
  ctx.beginPath();
  ctx.moveTo(cr.x + 6, cr.y + 6);
  ctx.lineTo(cr.x + cr.w - 6, cr.y + 6);
  ctx.lineTo(cr.x + 6, cr.y + cr.h - 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2bd24';
  ctx.beginPath();
  ctx.arc(cr.x + cr.w - 13, cr.y + cr.h - 13, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrampoline(ctx, tr) {
  ctx.save();
  const squash = (tr.bounceAnim || 0) * 8;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(tr.x + 8, tr.y + 22);
  ctx.lineTo(tr.x + 12, tr.y + 4 + squash);
  ctx.moveTo(tr.x + tr.w - 8, tr.y + 22);
  ctx.lineTo(tr.x + tr.w - 12, tr.y + 4 + squash);
  ctx.stroke();

  ctx.fillStyle = '#d9483b';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(tr.x + tr.w * 0.5, tr.y + 4 + squash, tr.w * 0.52, 9 - squash * 0.2, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff3d1';
  ctx.fillRect(tr.x + tr.w * 0.25, tr.y + 1 + squash, tr.w * 0.5, 3);
  ctx.restore();
}

function drawFountain(ctx, f, time) {
  ctx.save();
  const jetTop = f.y - f.height;
  const grad = ctx.createLinearGradient(f.x, f.y, f.x, jetTop);
  grad.addColorStop(0, 'rgba(130, 222, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(205, 244, 255, 0.72)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.15)');
  ctx.fillStyle = grad;

  const wobble = Math.sin(time * 9 + f.x) * 3;
  ctx.beginPath();
  ctx.moveTo(f.x + 6, f.y);
  ctx.quadraticCurveTo(f.x + wobble, f.y - f.height * 0.5, f.x + 2, jetTop + 8);
  ctx.lineTo(f.x + f.w - 2, jetTop + 8);
  ctx.quadraticCurveTo(f.x + f.w - wobble, f.y - f.height * 0.5, f.x + f.w - 6, f.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 6; i++) {
    const p = ((time * 1.8 + i * 0.17) % 1);
    const dy = f.y - p * f.height;
    const dx = f.x + f.w * 0.5 + Math.sin(time * 6 + i * 2.1) * (f.w * 0.34);
    ctx.beginPath();
    ctx.arc(dx, dy, 3.5 * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#dde4ea';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(f.x - 4, f.y - 6, f.w + 8, 10);
  ctx.strokeRect(f.x - 4, f.y - 6, f.w + 8, 10);
  ctx.restore();
}

function drawBuoy(ctx, b) {
  ctx.save();
  ctx.fillStyle = '#f2c166';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(b.x + 6, b.y + b.h - 4, 20, 8, 4);
  ctx.roundRect(b.x + b.w - 26, b.y + b.h - 4, 20, 8, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWaterPool(ctx, w, pal, time) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(1, pal.waterBot);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.82;

  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + 4);
  for (let x = w.x; x <= w.x + w.w; x += 16) {
    const wave = Math.sin(x * 0.06 + time * 3.5) * 3;
    ctx.lineTo(x, w.y + 4 + wave);
  }
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = w.x; x <= w.x + w.w; x += 16) {
    const wave = Math.sin(x * 0.06 + time * 3.5) * 3;
    if (x === w.x) ctx.moveTo(x, w.y + 4 + wave);
    else ctx.lineTo(x, w.y + 4 + wave);
  }
  ctx.stroke();
  ctx.restore();
}

function drawBlossomCollectible(ctx, x, y, pink, time) {
  ctx.save();
  const bob = Math.sin(time * 3.6 + x * 0.04) * 5;
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 2 + x) * 0.15);

  ctx.fillStyle = pink ? 'rgba(255, 140, 195, 0.25)' : 'rgba(255, 224, 72, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pink ? '#f062a5' : '#ffca18';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 5.2, 3.6, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = pink ? '#ffe375' : '#fff5c4';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWatermelonCollectible(ctx, x, y, time) {
  ctx.save();
  const bob = Math.sin(time * 3.2 + x * 0.03) * 5;
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(234, 93, 91, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#539e4c';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -2, 13, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ec5b59';
  ctx.beginPath();
  ctx.arc(0, -2, 10, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3b271e';
  ctx.fillRect(-4, 1, 1.8, 2.4);
  ctx.fillRect(0, 2.5, 1.8, 2.4);
  ctx.fillRect(4, 1, 1.8, 2.4);
  ctx.restore();
}

function drawSushiCollectible(ctx, x, y, time) {
  ctx.save();
  const bob = Math.sin(time * 3.2 + x * 0.03) * 5;
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(84, 168, 174, 0.24)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 7, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ox of [-5.5, 5.5]) {
    ctx.fillStyle = '#2e3836';
    ctx.beginPath();
    ctx.roundRect(ox - 4.5, -4, 9, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ox, -3.5, 4.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0744a';
    ctx.beginPath();
    ctx.arc(ox, -3.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStageGoal(ctx, goal, time) {
  ctx.save();
  const cx = goal.x + goal.w * 0.5;
  const baseY = goal.y + goal.h;

  const glow = 0.55 + 0.35 * Math.sin(time * 3.5);
  const rad = ctx.createRadialGradient(cx, baseY - 54, 10, cx, baseY - 54, 78);
  rad.addColorStop(0, `rgba(255, 226, 112, ${0.42 * glow})`);
  rad.addColorStop(1, 'rgba(255, 226, 112, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, baseY - 54, 78, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 42, baseY);
  ctx.quadraticCurveTo(cx - 38, baseY - 98, cx, baseY - 104);
  ctx.quadraticCurveTo(cx + 38, baseY - 98, cx + 42, baseY);
  ctx.stroke();

  ctx.strokeStyle = '#f0b829';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 42, baseY);
  ctx.quadraticCurveTo(cx - 38, baseY - 98, cx, baseY - 104);
  ctx.quadraticCurveTo(cx + 38, baseY - 98, cx + 42, baseY);
  ctx.stroke();

  ctx.fillStyle = '#fff9e6';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 46, baseY - 126, 92, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b271e';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(goal.label || 'FINISH!', cx, baseY - 111);

  ctx.restore();
}

// ============================================================================
// NEW AUTHENTIC BRASÍLIA LANDMARKS (Parque da Cidade, Igrejinha, SQS 308, Torre de TV)
// ============================================================================

// Beloved Foguetinho do Parque da Cidade Sarah Kubitschek (vintage red-and-white rocket playground!)
export function drawFoguetinhoParque(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Rocket tail fins
  ctx.fillStyle = '#d14338';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-18, -28);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -28);
  ctx.lineTo(34, 0);
  ctx.lineTo(14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fuselage body
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.quadraticCurveTo(-22, -62, 0, -118);
  ctx.quadraticCurveTo(22, -62, 18, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic red nosecone & horizontal stripe
  ctx.fillStyle = '#d14338';
  ctx.beginPath();
  ctx.moveTo(-10, -86);
  ctx.quadraticCurveTo(0, -118, 10, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-17.5, -36, 35, 10);

  // Round porthole windows + curving playground slide on the right!
  ctx.fillStyle = '#4f9ec9';
  ctx.beginPath();
  ctx.arc(0, -64, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -47, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shiny metallic playground slide coming out of the Foguetinho
  ctx.strokeStyle = '#d0d9e2';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -42);
  ctx.quadraticCurveTo(36, -24, 52, -3);
  ctx.stroke();
  ctx.restore();
}

// Igrejinha Nossa Senhora de Fátima (EQS 307/308) — Niemeyer's curving nuns'-cornette roof + Athos Bulcão dove tiles!
export function drawIgrejinhaFatima(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Authentic Athos Bulcão blue-and-white ceramic curved sanctuary wall!
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-84, -66, 168, 66, [8, 8, 0, 0]);
  ctx.clip();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-84, -66, 168, 66);
  // Signature Igrejinha blue & white dove/star tile grid!
  const tile = 18;
  for (let y = -66; y < 0; y += tile) {
    for (let x = -84; x < 84; x += tile) {
      const alt = ((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 0;
      ctx.fillStyle = alt ? '#1b6bb5' : '#4096d6';
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 2);
      ctx.lineTo(x + 16, y + 9);
      ctx.lineTo(x + 9, y + 16);
      ctx.lineTo(x + 2, y + 9);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // White slender triangular Niemeyer roof pillars
  ctx.fillStyle = '#f5f7fa';
  ctx.strokeStyle = '#8b99a8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-98, 0);
  ctx.lineTo(-86, -68);
  ctx.lineTo(-78, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(78, 0);
  ctx.lineTo(86, -68);
  ctx.lineTo(98, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic swooping triangular arched concrete canopy roof (shaped like a nun's cornette!)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#7f8f9e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-116, -60);
  ctx.quadraticCurveTo(0, -118, 116, -60);
  ctx.quadraticCurveTo(0, -82, -116, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Small cross above the sanctuary peak
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(0, -112);
  ctx.moveTo(-6, -104);
  ctx.lineTo(6, -104);
  ctx.stroke();
  ctx.restore();
}

// Authentic Superquadra 308 Sul Residential Block (6-story elevated pilotis + colorful cobogó!)
export function drawSuperquadraBlock(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Open ground-floor pilotis columns
  ctx.fillStyle = '#dce3ea';
  for (let i = -4; i <= 4; i++) {
    ctx.fillRect(i * 28 - 4, -36, 8, 36);
  }

  // Main horizontal modernist slab (6 residential floors)
  ctx.fillStyle = '#f6f4ee';
  ctx.strokeStyle = '#9aa6b2';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-132, -138, 264, 104);
  ctx.strokeRect(-132, -138, 264, 104);

  // Authentic Brasília cobogó / colorful brise-soleil sun-breaker façade panels!
  const cobogoCols = ['#2a7bc2', '#e8b931', '#3d9994', '#d9694a'];
  for (let row = 0; row < 5; row++) {
    const ry = -130 + row * 19;
    // Glass ribbon window
    ctx.fillStyle = '#5c8fb5';
    ctx.fillRect(-124, ry, 248, 11);
    // Colorful brise-soleil louver blocks
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = cobogoCols[(row + c) % cobogoCols.length];
      ctx.fillRect(-122 + c * 42, ry, 14, 11);
    }
  }
  ctx.restore();
}

// Close-up Hero Torre de TV + Fonte Luminosa for Stage 3 Finish!
export function drawHeroTorreDeTV(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  drawAuthenticTorreDeTV(ctx, 0, 0, 'morning');
  ctx.restore();
}

// ============================================================================
// CHECKPOINTS, FRIENDLY CAPYBARAS & BRASÍLIA THREATS
// ============================================================================

function drawCheckpoint(ctx, cp, time) {
  ctx.save();
  ctx.translate(cp.x, cp.y);

  // White modernist Brasília obelisk milestone
  ctx.fillStyle = '#f4f6f8';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8, -68, 16, 68, [6, 6, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Athos Bulcão blue/gold band
  ctx.fillStyle = cp.activated ? '#4ad66d' : '#1f6fb8';
  ctx.fillRect(-6, -42, 12, 12);
  ctx.fillStyle = '#f2bd24';
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(6, -42);
  ctx.lineTo(-6, -30);
  ctx.closePath();
  ctx.fill();

  // Pennant flag pops up and waves when activated!
  const flagY = cp.activated ? -66 : -36;
  const wave = cp.activated ? Math.sin(time * 7) * 3 : 0;
  ctx.fillStyle = cp.activated ? '#ffca18' : '#b8c4d0';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8, flagY);
  ctx.lineTo(36, flagY + 8 + wave);
  ctx.lineTo(8, flagY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (cp.activated) {
    ctx.fillStyle = '#fff9df';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', 0, -74 + Math.sin(time * 5) * 2);
  }
  ctx.restore();
}

function drawFriendlyCapybara(ctx, cap, time) {
  ctx.save();
  const squash = (cap.bounceAnim || 0) * 6;
  const cx = cap.x + cap.w * 0.5;
  const baseY = cap.y + cap.h;
  ctx.translate(cx, baseY);
  ctx.scale(1 + squash * 0.025, 1 - squash * 0.03);

  // Cozy brown lounging capybara body!
  ctx.fillStyle = '#996a48';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-2, -13, 25, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm lighter belly shading
  ctx.fillStyle = '#b5845d';
  ctx.beginPath();
  ctx.ellipse(-4, -15, 18, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Classic boxy friendly capybara snout/head
  ctx.fillStyle = '#8a5d3e';
  ctx.beginPath();
  ctx.roundRect(14, -27, 18, 14, 5);
  ctx.fill();
  ctx.stroke();

  // Cute tiny round ear
  ctx.fillStyle = '#734a2f';
  ctx.beginPath();
  ctx.arc(17, -27, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Peaceful chill half-closed happy eye & snout line
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(22, -22);
  ctx.lineTo(27, -22);
  ctx.stroke();
  ctx.fillStyle = '#3b271e';
  ctx.beginPath();
  ctx.arc(30.5, -20.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Tiny golden Ipê blossom resting peacefully on the capybara's head!
  const bob = Math.sin(time * 3 + cap.x) * 0.8;
  ctx.fillStyle = '#ffd026';
  ctx.beginPath();
  ctx.arc(21, -30 + bob, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// THREAT 1: Quero-Quero (Brasília's famous territorial grass-guarding bird!)
function drawQueroQuero(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const footY = th.y + th.h;
  ctx.translate(cx, footY);

  const stunned = th.stunTimer > 0;
  if (stunned) {
    ctx.globalAlpha = 0.72;
    ctx.scale(th.dir, 0.72);
  } else {
    ctx.scale(th.dir, 1);
  }

  // Long pink-red lapwing legs striding briskly
  const stride = stunned ? 0 : Math.sin(th.anim) * 5;
  ctx.strokeStyle = '#d45058';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(-4 - stride, 0);
  ctx.moveTo(4, -12);
  ctx.lineTo(4 + stride, 0);
  ctx.stroke();

  // Grey-brown feathered back & white belly
  ctx.fillStyle = '#f8f9fb';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(0, -18, 16, 10.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Olive-grey wing (flaps sharply when alerted!)
  const flap = th.alert && !stunned ? Math.sin(time * 24) * 6 : Math.sin(th.anim * 0.5) * 1.5;
  ctx.fillStyle = '#8b8378';
  ctx.beginPath();
  ctx.ellipse(-4, -20 - flap * 0.3, 13, 6.5, -0.25 - flap * 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature black Quero-Quero chest bib!
  ctx.fillStyle = '#252629';
  ctx.beginPath();
  ctx.ellipse(8, -17, 6.5, 8.2, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head & iconic spiky black rear crest!
  ctx.fillStyle = '#c4beb6';
  ctx.beginPath();
  ctx.arc(11, -28, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Long black crest feathers sticking back from crown
  ctx.strokeStyle = '#252629';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(7, -33);
  ctx.lineTo(-4, -39);
  ctx.moveTo(6, -31);
  ctx.lineTo(-3, -34);
  ctx.stroke();

  // Red-orange beak & fierce little red eye!
  ctx.fillStyle = '#e04f3d';
  ctx.beginPath();
  ctx.moveTo(17, -29);
  ctx.lineTo(25, -26.5);
  ctx.lineTo(17, -24.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#e03c31';
  ctx.beginPath();
  ctx.arc(13.5, -29, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Alert "!" badge or dizzy stun stars
  ctx.scale(th.dir, 1); // unflip text
  if (stunned) {
    ctx.fillStyle = '#ffd026';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ ✦', Math.sin(time * 9) * 5, -44);
  } else if (th.alert) {
    ctx.fillStyle = '#e03c31';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -43 + Math.sin(time * 18) * 2);
  }
  ctx.restore();
}

// THREAT 2: Redemoinho do Cerrado (Swirling Brasília dry-season red-earth dust devil!)
function drawCerradoWhirlwind(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const footY = th.y + th.h;
  ctx.translate(cx, footY);

  const stunned = th.stunTimer > 0;
  if (stunned) {
    ctx.globalAlpha = 0.35;
    ctx.scale(1.15, 0.38);
  }

  // Swirling tapered dust-devil rings from bottom tip to wide top
  const rings = 6;
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    const ry = -6 - t * (th.h - 10);
    const rx = 7 + t * 17;
    const wob = Math.sin(time * 12 + i * 1.4) * (3 + t * 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 86, 54, 0.72)' : 'rgba(224, 134, 92, 0.65)';
    ctx.strokeStyle = 'rgba(110, 42, 22, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(wob, ry, rx, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Whirling Cerrado leaves & red dust specks orbiting the funnel!
  ctx.fillStyle = '#f2bd24';
  for (let k = 0; k < 4; k++) {
    const a = time * 8 + k * 1.6;
    const ox = Math.cos(a) * (14 + k * 2.5);
    const oy = -14 - k * 9 + Math.sin(a * 1.5) * 3;
    ctx.beginPath();
    ctx.ellipse(ox, oy, 3.6, 2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stunned) {
    ctx.scale(1 / 1.15, 1 / 0.38);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#ffd026';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ ✦', Math.sin(time * 9) * 5, -24);
  }
  ctx.restore();
}

// THREAT 3: Pequi Espinhoso (Spiky Cerrado Pequi hazard!)
function drawSpikyPequi(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const cy = th.y + th.h * 0.5;
  const r = Math.min(th.w, th.h) * 0.42;
  ctx.translate(cx, cy);
  const stunned = th.stunTimer > 0;
  if (stunned) {
    ctx.globalAlpha = 0.38;
    ctx.scale(0.85, 0.85);
  } else {
    ctx.rotate(time * (th.axis === 'y' ? 2.2 : 4.2));
  }

  // Crisp warning spikes around the Cerrado fruit
  ctx.fillStyle = '#c94336';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.4;
  const spikes = 10;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(r - 3, -3.5);
    ctx.lineTo(r + 7, 0);
    ctx.lineTo(r - 3, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Greenish-gold Cerrado pequi core
  const g = ctx.createRadialGradient(-3, -3, 2, 0, 0, r);
  g.addColorStop(0, '#f2d04b');
  g.addColorStop(0.65, '#769e42');
  g.addColorStop(1, '#4c6e29');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// BOY'S SUMMONED HELPER AXOLOTL SQUAD (Blocky Minecraft-style cute defenders!)
// ============================================================================
const AXOLOTL_PALETTES = {
  blue: { top: '#b1bef5', mid: '#8696de', dark: '#6777c4', gill: '#ee8e33' },
  lavender: { top: '#cfc0fa', mid: '#a791eb', dark: '#8069cc', gill: '#ff9b42' },
  cyan: { top: '#a7edf5', mid: '#6ccad6', dark: '#489fb0', gill: '#f28735' },
  pink: { top: '#ffc4df', mid: '#f294be', dark: '#cf6796', gill: '#ff6996' },
};

function drawHelperAxolotl(ctx, ax, time) {
  const pal = AXOLOTL_PALETTES[ax.variant] || AXOLOTL_PALETTES.blue;
  const cx = ax.x + ax.w * 0.5;
  const footY = ax.y + ax.h;

  ctx.save();
  // Blink gently right before despawning
  if (ax.life < 1.0 && Math.floor(time * 14) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Ground shadow
  if (ax.onGround) {
    ctx.fillStyle = 'rgba(42, 26, 16, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1, 13, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(cx, footY - 8);
  if (ax.spinTimer > 0) {
    ctx.rotate((0.45 - ax.spinTimer) * 14 * ax.facing);
  }
  ctx.scale(ax.facing * 0.96, 0.96);

  ctx.strokeStyle = '#3b2419';
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';

  // Wagging stepped blocky pixel tail
  const wag = Math.sin(ax.anim) * 2.2;
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(-16, -2.5 + wag);
  ctx.lineTo(-16, 3.5 + wag);
  ctx.lineTo(-11.5, 5 + wag);
  ctx.lineTo(-7, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Blocky body
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.roundRect(-8.5, -3.5, 13, 9, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.dark;
  ctx.fillRect(-8, 2.8, 12, 2.2);

  // Scampering pixel feet
  const step = Math.sin(ax.anim) * 2.2;
  ctx.fillStyle = pal.mid;
  ctx.fillRect(-7 + step, 5, 3, 4);
  ctx.strokeRect(-7 + step, 5, 3, 4);
  ctx.fillRect(0.5 - step, 5, 3, 4);
  ctx.strokeRect(0.5 - step, 5, 3, 4);

  // Jagged orange pixel gills!
  ctx.fillStyle = pal.gill;
  const gills = [
    [[-1, -9], [-4, -12.5], [-1.5, -13.2], [1.2, -9.5]],
    [[2.5, -9.5], [2.4, -13.5], [4.8, -13.2], [4.6, -9.5]],
    [[10.5, -7.8], [15.0, -10.2], [15.8, -8.0], [11.5, -5.8]],
    [[11.2, -4.5], [16.0, -5.0], [16.0, -2.8], [11.2, -2.4]],
  ];
  for (const pts of gills) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cube head
  ctx.fillStyle = pal.top;
  ctx.beginPath();
  ctx.roundRect(-0.5, -9.5, 12.6, 10.8, 1.5);
  ctx.fill();
  ctx.stroke();

  // Cute pixel eyes & happy pink snout
  ctx.fillStyle = '#332040';
  ctx.fillRect(3.0, -5.2, 2.2, 2.2);
  ctx.fillRect(8.8, -5.2, 2.2, 2.2);
  ctx.fillStyle = '#dda6e3';
  ctx.fillRect(5.6, -4.3, 2.8, 1.5);

  ctx.restore();
}
