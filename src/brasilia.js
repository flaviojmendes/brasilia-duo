// Iconic Brasília, Brazil scenery, landmarks, and modernist obstacle rendering
// Oscar Niemeyer curves, Athos Bulcão tile murals, Ipê trees, and Lago Paranoá

const PALETTES = {
  morning: {
    skyTop: '#2a79c9',
    skyMid: '#68b4eb',
    skyLow: '#fbe9c8',
    sunColor: '#fff6cc',
    sunGlow: 'rgba(255, 238, 165, 0.35)',
    sunPos: [0.76, 0.2],
    cloudColor: 'rgba(255, 253, 248, 0.88)',
    horizonTint: '#b8d7e8',
    midCityTint: '#d6e3ea',
    waterTop: '#3897c9',
    waterBot: '#1d628d',
    ipeColor: '#f7c518',
    ipeLight: '#ffe45e',
    ipeShade: '#d99907',
  },
  afternoon: {
    skyTop: '#2466b5',
    skyMid: '#5ca2db',
    skyLow: '#ffd99e',
    sunColor: '#fff0b3',
    sunGlow: 'rgba(255, 206, 118, 0.4)',
    sunPos: [0.68, 0.23],
    cloudColor: 'rgba(255, 248, 236, 0.86)',
    horizonTint: '#c8d0d8',
    midCityTint: '#dfd8cc',
    waterTop: '#2e88ba',
    waterBot: '#18547d',
    ipeColor: '#f5b700',
    ipeLight: '#ffdb4d',
    ipeShade: '#cc8b00',
  },
  sunset: {
    skyTop: '#3c2e6b',
    skyMid: '#c65c6b',
    skyLow: '#ffbe6b',
    sunColor: '#ffe89e',
    sunGlow: 'rgba(255, 168, 88, 0.45)',
    sunPos: [0.74, 0.32],
    cloudColor: 'rgba(255, 214, 178, 0.78)',
    horizonTint: '#9b647d',
    midCityTint: '#b87b86',
    waterTop: '#d97b6c',
    waterBot: '#394878',
    ipeColor: '#e8589a',
    ipeLight: '#ff96c5',
    ipeShade: '#b83272',
  },
};

export function drawBrasiliaBackground(ctx, viewW, viewH, camX, level, time) {
  const pal = PALETTES[level.theme] || PALETTES.morning;

  // 1. Vast Brasília Sky ("O Céu de Brasília")
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.58, pal.skyMid);
  skyGrad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Warm Cerrado Sun
  const sx = viewW * pal.sunPos[0];
  const sy = viewH * pal.sunPos[1];
  const sunRad = ctx.createRadialGradient(sx, sy, 12, sx, sy, 130);
  sunRad.addColorStop(0, pal.sunColor);
  sunRad.addColorStop(0.32, pal.sunGlow);
  sunRad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunRad;
  ctx.beginPath();
  ctx.arc(sx, sy, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.sunColor;
  ctx.beginPath();
  ctx.arc(sx, sy, 30, 0, Math.PI * 2);
  ctx.fill();

  // 2. Sweeping Iconic Brasília Cumulus Clouds (very slow parallax)
  ctx.fillStyle = pal.cloudColor;
  for (let i = 0; i < 8; i++) {
    const baseW = 130 + (i % 3) * 55;
    const cx = ((i * 270 - camX * 0.06 + time * (6 + (i % 3) * 2)) % (viewW + 320)) - 140;
    const cy = 62 + (i % 4) * 42;
    drawCloud(ctx, cx, cy, baseW);
  }

  // Gentle distant Cerrado birds
  ctx.strokeStyle = level.theme === 'sunset' ? 'rgba(60,30,55,0.45)' : 'rgba(55,80,110,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 240 + time * 22 - camX * 0.12) % (viewW + 200)) - 60;
    const by = 115 + Math.sin(time * 2 + i) * 14 + (i % 3) * 26;
    const flap = Math.sin(time * 7 + i * 1.4) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by + flap);
    ctx.quadraticCurveTo(bx - 2, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 2, by - 3, bx + 6, by + flap);
    ctx.stroke();
  }

  // 3. Far Horizon: Flat Planalto Central plateau & distant skyline
  const horizonY = viewH * 0.74;
  ctx.fillStyle = pal.horizonTint;
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  ctx.lineTo(0, horizonY);
  for (let x = 0; x <= viewW + 80; x += 80) {
    const h = Math.sin((x + camX * 0.1) * 0.004) * 12;
    ctx.lineTo(x, horizonY + h);
  }
  ctx.lineTo(viewW, viewH);
  ctx.closePath();
  ctx.fill();

  // Far landmarks on parallax layer (0.18x)
  const px1 = -camX * 0.18;
  drawDistantTorreDeTV(ctx, px1 + 220, horizonY + 8, pal.midCityTint);
  drawDistantSuperquadras(ctx, px1 + 420, horizonY + 12, pal.midCityTint);
  drawDistantCongressoSilhouette(ctx, px1 + 980, horizonY + 10, pal.midCityTint);
  drawDistantSuperquadras(ctx, px1 + 1450, horizonY + 12, pal.midCityTint);

  // 4. Midground Hero Brasília Landmarks (0.35x parallax) — tailored per stage!
  const px2 = -camX * 0.35;
  const midBaseY = viewH * 0.84;

  // Lago Paranoá shimmer strip in sunset stage
  if (level.theme === 'sunset') {
    const lakeGrad = ctx.createLinearGradient(0, midBaseY - 26, 0, viewH);
    lakeGrad.addColorStop(0, '#f39d72');
    lakeGrad.addColorStop(0.4, '#8d5b86');
    lakeGrad.addColorStop(1, '#2b3d66');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, midBaseY - 26, viewW, viewH - (midBaseY - 26));

    // Sun reflection ribbons on Lago Paranoá
    ctx.fillStyle = 'rgba(255, 224, 150, 0.35)';
    for (let r = 0; r < 9; r++) {
      const ry = midBaseY - 18 + r * 11;
      const rw = 85 - r * 5 + Math.sin(time * 2.5 + r) * 12;
      ctx.fillRect(sx - rw * 0.5, ry, rw, 3);
    }

    // Iconic Ponte JK crisscrossing three white arches spanning Lago Paranoá!
    drawPonteJK(ctx, px2 + 240, midBaseY - 8, 960, time);
    drawPalacioAlvorada(ctx, px2 + 1350, midBaseY - 8, 1.0);
  } else if (level.theme === 'morning') {
    // Esplanada dos Ministérios repeating modernist blocks + Catedral Metropolitana!
    drawEsplanadaBlocks(ctx, px2 + 120, midBaseY, 4);
    drawCatedralMetropolitana(ctx, px2 + 940, midBaseY + 4, 1.15, time);
    drawEsplanadaBlocks(ctx, px2 + 1480, midBaseY, 3);
  } else {
    // Eixo Monumental + Congresso Nacional Hero Landmark!
    drawCatedralMetropolitana(ctx, px2 + 160, midBaseY + 6, 0.78, time);
    drawCongressoNacional(ctx, px2 + 760, midBaseY + 4, 1.15);
    drawPalacioAlvorada(ctx, px2 + 1480, midBaseY + 4, 0.85);
  }
}

function drawCloud(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.38, w * 0.14, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.22, y + 6, w * 0.25, w * 0.11, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.24, y + 5, w * 0.28, w * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDistantTorreDeTV(ctx, x, baseY, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  // Base tripod
  ctx.beginPath();
  ctx.moveTo(x - 28, baseY);
  ctx.lineTo(x - 8, baseY - 68);
  ctx.lineTo(x + 8, baseY - 68);
  ctx.lineTo(x + 28, baseY);
  ctx.stroke();
  // Observation deck (Mezanino)
  ctx.fillRect(x - 18, baseY - 78, 36, 10);
  // Tapered lattice mast & spire
  ctx.beginPath();
  ctx.moveTo(x - 6, baseY - 78);
  ctx.lineTo(x - 1.5, baseY - 190);
  ctx.lineTo(x + 1.5, baseY - 190);
  ctx.lineTo(x + 6, baseY - 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 1, baseY - 224, 2, 36);
  ctx.restore();
}

function drawDistantSuperquadras(ctx, x, baseY, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 95;
    // Elevated horizontal residential slab on pilotis!
    ctx.fillRect(bx, baseY - 42, 74, 28);
    for (let p = 0; p < 5; p++) {
      ctx.fillRect(bx + 6 + p * 15, baseY - 14, 3, 14);
    }
  }
  ctx.restore();
}

function drawDistantCongressoSilhouette(ctx, x, baseY, color) {
  ctx.save();
  ctx.fillStyle = color;
  // Horizontal base
  ctx.fillRect(x - 110, baseY - 24, 220, 24);
  // Twin H towers
  ctx.fillRect(x - 20, baseY - 125, 16, 105);
  ctx.fillRect(x + 4, baseY - 125, 16, 105);
  ctx.fillRect(x - 6, baseY - 78, 12, 8);
  // Downward dome (Senado)
  ctx.beginPath();
  ctx.arc(x - 62, baseY - 24, 30, Math.PI, 0);
  ctx.fill();
  // Upward bowl (Câmara)
  ctx.beginPath();
  ctx.arc(x + 64, baseY - 52, 32, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}

function drawEsplanadaBlocks(ctx, x, baseY, count) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = x + i * 165;
    ctx.fillStyle = '#e7edf2';
    ctx.fillRect(bx, baseY - 74, 122, 58);
    // Horizontal modernist window bands
    ctx.fillStyle = '#89b4cf';
    for (let row = 0; row < 4; row++) {
      ctx.fillRect(bx + 6, baseY - 68 + row * 12, 110, 6);
    }
    // Pilotis columns
    ctx.fillStyle = '#d3dce3';
    for (let p = 0; p < 6; p++) {
      ctx.fillRect(bx + 8 + p * 21, baseY - 16, 5, 16);
    }
  }
  ctx.restore();
}

export function drawCatedralMetropolitana(ctx, cx, baseY, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Mirror pool base (Espelho d'água)
  ctx.fillStyle = 'rgba(72, 168, 214, 0.55)';
  ctx.fillRect(-135, -6, 270, 12);

  // Stained glass luminous interior (blue-turquoise-white glow)
  const glassGrad = ctx.createLinearGradient(0, -165, 0, -6);
  glassGrad.addColorStop(0, 'rgba(135, 224, 255, 0.85)');
  glassGrad.addColorStop(0.55, 'rgba(54, 156, 224, 0.82)');
  glassGrad.addColorStop(1, 'rgba(32, 96, 175, 0.88)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-105, -6);
  ctx.quadraticCurveTo(-48, -86, -54, -158);
  ctx.lineTo(54, -158);
  ctx.quadraticCurveTo(48, -86, 105, -6);
  ctx.closePath();
  ctx.fill();

  // Iconic hyperboloid curving white concrete columns (16 ribs simplified to crisp fan)
  const ribs = [-1.0, -0.78, -0.54, -0.28, 0, 0.28, 0.54, 0.78, 1.0];
  for (const r of ribs) {
    const botX = r * 114;
    const waistX = r * 36;
    const topX = r * 66;
    ctx.strokeStyle = Math.abs(r) > 0.7 ? '#eef3f7' : '#ffffff';
    ctx.lineWidth = Math.abs(r) === 1 ? 8 : 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(botX, -6);
    ctx.quadraticCurveTo(waistX, -94, topX, -172);
    ctx.stroke();

    // Subtle crisp architectural shadow edge
    ctx.strokeStyle = 'rgba(110, 138, 166, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(botX + 3, -6);
    ctx.quadraticCurveTo(waistX + 2, -94, topX + 2, -172);
    ctx.stroke();
  }

  // Subtle cross atop the crown
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -172);
  ctx.lineTo(0, -192);
  ctx.moveTo(-7, -184);
  ctx.lineTo(7, -184);
  ctx.stroke();

  // Shimmering sunlight glint
  const glint = 0.5 + 0.5 * Math.sin(time * 2.2);
  ctx.fillStyle = `rgba(255,255,255,${0.18 * glint})`;
  ctx.beginPath();
  ctx.ellipse(0, -110, 26, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCongressoNacional(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Twin H-Shaped Office Towers (Anexo I)
  ctx.fillStyle = '#f4f6f8';
  ctx.strokeStyle = '#9aa8b8';
  ctx.lineWidth = 1.6;
  // Left tower
  ctx.fillRect(-34, -215, 28, 175);
  ctx.strokeRect(-34, -215, 28, 175);
  // Right tower
  ctx.fillRect(6, -215, 28, 175);
  ctx.strokeRect(6, -215, 28, 175);
  // Connecting skybridge forming the "H"
  ctx.fillStyle = '#dfe6ec';
  ctx.fillRect(-6, -124, 12, 16);

  // Horizontal window lines on towers
  ctx.fillStyle = '#7ba7c7';
  for (let y = -205; y < -52; y += 10) {
    ctx.fillRect(-30, y, 20, 4);
    ctx.fillRect(10, y, 20, 4);
  }

  // Horizontal Palace Slab & Iconic White Ramp
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-175, -42, 350, 36);
  ctx.strokeStyle = '#aeb9c4';
  ctx.strokeRect(-175, -42, 350, 36);
  // Glass band
  ctx.fillStyle = '#6da0c4';
  ctx.fillRect(-170, -32, 340, 14);

  // Downward Senate Dome (left)
  ctx.fillStyle = '#f8fafb';
  ctx.strokeStyle = '#9eacb9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-98, -42, 46, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upward Chamber of Deputies Bowl (right)
  ctx.beginPath();
  ctx.arc(102, -88, 52, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bowl top rim shadow
  ctx.fillStyle = '#dce5ec';
  ctx.beginPath();
  ctx.ellipse(102, -68, 46, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Graceful front modernist ramp
  ctx.fillStyle = '#eef2f5';
  ctx.beginPath();
  ctx.moveTo(-45, -6);
  ctx.lineTo(15, -42);
  ctx.lineTo(42, -42);
  ctx.lineTo(-10, -6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawPonteJK(ctx, x, baseY, totalWidth, time) {
  ctx.save();
  ctx.translate(x, baseY);

  // Bridge deck over Lago Paranoá
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, -14, totalWidth, 12);
  ctx.fillStyle = '#b4bfd0';
  ctx.fillRect(0, -4, totalWidth, 4);

  // Support piers dipping into Lago Paranoá
  ctx.fillStyle = '#c8ced8';
  for (let i = 0; i <= 4; i++) {
    ctx.fillRect(i * (totalWidth / 4) - 6, -2, 12, 38);
  }

  // Three iconic crisscrossing asymmetrical parabolic white steel arches!
  const spans = [
    { x0: 40, x1: 370, peakX: 185, peakY: -165 },
    { x0: 310, x1: 650, peakX: 485, peakY: -182 },
    { x0: 590, x1: 920, peakX: 775, peakY: -165 },
  ];

  for (const sp of spans) {
    // Vertical suspender cables
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    const steps = 11;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const cx = (1 - t) * (1 - t) * sp.x0 + 2 * (1 - t) * t * sp.peakX + t * t * sp.x1;
      const cy = (1 - t) * (1 - t) * (-12) + 2 * (1 - t) * t * sp.peakY + t * t * (-12);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, -14);
      ctx.stroke();
    }

    // Main gleaming white arch rib
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sp.x0, -8);
    ctx.quadraticCurveTo(sp.peakX, sp.peakY, sp.x1, -8);
    ctx.stroke();

    // Soft sunset reflection below on water
    ctx.strokeStyle = 'rgba(255, 240, 220, 0.16)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sp.x0, 12);
    ctx.quadraticCurveTo(sp.peakX, -sp.peakY * 0.45 + Math.sin(time * 2) * 3, sp.x1, 12);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPalacioAlvorada(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Dark glass curtain wall behind columns
  ctx.fillStyle = '#334d6e';
  ctx.fillRect(-150, -76, 300, 66);

  // White modernist roofline & plinth
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-162, -84, 324, 10);
  ctx.fillRect(-162, -12, 324, 12);

  // Iconic Oscar Niemeyer Alvorada curving marble columns!
  ctx.fillStyle = '#f8f9fb';
  ctx.strokeStyle = '#b9c4d0';
  ctx.lineWidth = 1.4;
  for (let i = -3; i <= 3; i++) {
    const x = i * 46;
    ctx.beginPath();
    ctx.moveTo(x - 22, -74);
    ctx.quadraticCurveTo(x - 3, -44, x - 3, -12);
    ctx.lineTo(x + 3, -12);
    ctx.quadraticCurveTo(x + 3, -44, x + 22, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// --- Foreground World Rendering (Platforms, Athos Bulcão Tiles, Ipê Trees, Obstacles) ---

export function drawLevelWorld(ctx, level, time) {
  const pal = PALETTES[level.theme] || PALETTES.morning;

  // 1. Background decorative Ipê trees & lamp posts behind platforms
  for (const dec of level.decorations) {
    if (dec.type === 'ipe') {
      drawIpeTree(ctx, dec.x, dec.y, dec.scale || 1, dec.pink ? PALETTES.sunset : pal, time + dec.x * 0.01);
    } else if (dec.type === 'mural') {
      drawAthosBulcaoMural(ctx, dec.x, dec.y, dec.w, dec.h, dec.seed || 1);
    } else if (dec.type === 'landmark') {
      if (dec.kind === 'catedral') drawCatedralMetropolitana(ctx, dec.x, dec.y, dec.scale || 1, time);
      else if (dec.kind === 'congresso') drawCongressoNacional(ctx, dec.x, dec.y, dec.scale || 1);
      else if (dec.kind === 'alvorada') drawPalacioAlvorada(ctx, dec.x, dec.y, dec.scale || 1);
    }
  }

  // 2. Solid platforms & Oscar Niemeyer ramps
  for (const s of level.solids) {
    if (s.slope) {
      drawModernistRamp(ctx, s);
    } else {
      drawModernistPlatform(ctx, s);
    }
  }

  // 3. One-way balconies / piloti ledges
  for (const p of level.oneways) {
    drawOnewayBalcony(ctx, p);
  }

  // 4. Moving sky-gondolas
  for (const m of level.movingPlatforms) {
    drawMovingPlatform(ctx, m);
  }

  // 5. Seesaws
  for (const ss of level.seesaws) {
    drawSeesaw(ctx, ss);
  }

  // 6. Pressure switches (single & duo)
  for (const btn of level.buttons) {
    drawPressureButton(ctx, btn);
  }

  // 7. Modernist glass/brass gates
  for (const g of level.gates) {
    drawGate(ctx, g);
  }

  // 8. Pushable travertine crates
  for (const cr of level.crates) {
    drawCrate(ctx, cr);
  }

  // 9. Bouncy modernist canopies / trampolines
  for (const tr of level.trampolines) {
    drawTrampoline(ctx, tr);
  }

  // 10. Fountain jets
  for (const f of level.fountains) {
    drawFountain(ctx, f, time);
  }

  // 11. Buoyant floating rafts on Lago Paranoá
  for (const b of level.buoys) {
    drawBuoy(ctx, b);
  }

  // 12. Collectibles (Ipê Blossoms & Special Snacks: Watermelon + Sushi!)
  for (const col of level.collectibles) {
    if (col.collected) continue;
    if (col.type === 'blossom') {
      drawBlossomCollectible(ctx, col.x, col.y, col.pink, time);
    } else if (col.type === 'watermelon') {
      drawWatermelonCollectible(ctx, col.x, col.y, time);
    } else if (col.type === 'sushi') {
      drawSushiCollectible(ctx, col.x, col.y, time);
    }
  }

  // 13. Goal Arch / Picnic Pavilion at end of stage
  drawStageGoal(ctx, level.goal, time);

  // 14. Shimmering Water / Mirror Pools (drawn over bottom bases)
  for (const w of level.waters) {
    drawWaterPool(ctx, w, pal, time);
  }
}

function drawModernistPlatform(ctx, s) {
  ctx.save();
  const style = s.style || 'concrete';

  if (style === 'grass') {
    // Red Cerrado Earth ("Terra Vermelha") + vibrant Cerrado grass top!
    ctx.fillStyle = '#b95c3c';
    ctx.fillRect(s.x, s.y + 12, s.w, s.h - 12);
    // Warm earth strata stripes
    ctx.fillStyle = '#9c482c';
    ctx.fillRect(s.x, s.y + 28, s.w, Math.max(0, s.h - 28));
    // Grass cap
    ctx.fillStyle = '#5fa853';
    ctx.beginPath();
    ctx.roundRect(s.x - 2, s.y, s.w + 4, 16, [6, 6, 3, 3]);
    ctx.fill();
    ctx.fillStyle = '#7ec46b';
    ctx.fillRect(s.x + 2, s.y + 2, s.w - 4, 5);
  } else if (style === 'azulejo') {
    // Athos Bulcão geometric ceramic tiled architectural block!
    drawAthosBulcaoMural(ctx, s.x, s.y, s.w, s.h, s.seed || 3);
    // Crisp white concrete top cap
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x - 2, s.y, s.w + 4, 9);
    ctx.fillStyle = '#d3dce4';
    ctx.fillRect(s.x - 2, s.y + 9, s.w + 4, 3);
  } else if (style === 'bridge') {
    // Ponte JK white concrete roadway with sunlit railing posts
    ctx.fillStyle = '#eff3f7';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#c5d0dc';
    ctx.fillRect(s.x, s.y + 12, s.w, s.h - 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.w, 6);
    // Modernist guardrail dashes
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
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
    // Signature Oscar Niemeyer white modernist travertine concrete slab
    ctx.fillStyle = '#ece9e1';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    // Subtle lower shadow
    ctx.fillStyle = '#d8d2c5';
    ctx.fillRect(s.x, s.y + 14, s.w, Math.max(0, s.h - 14));
    // Crisp sunlit white lip
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x - 2, s.y, s.w + 4, 10);
    // Architectural joint seams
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

  // Bright white sunlit top rail along the Niemeyer slope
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
  // Slender pilotis supports beneath balcony
  ctx.fillStyle = 'rgba(215, 222, 228, 0.72)';
  ctx.fillRect(p.x + 12, p.y + 12, 6, p.pillarH || 70);
  ctx.fillRect(p.x + p.w - 18, p.y + 12, 6, p.pillarH || 70);

  // Curved white modernist slab
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 14, 5);
  ctx.fill();
  ctx.stroke();

  // Cobalt / gold Athos Bulcão accent bar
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
  const colors = ['#1f6fb8', '#f2bd24', '#38989c', '#ffffff', '#e9eff5'];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = x + c * tile;
      const ty = y + r * tile;
      const hash = Math.abs((c * 37 + r * 17 + seed * 13) % 12);
      ctx.fillStyle = '#f9fafb';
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

      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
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

  // Characteristic twisted Cerrado tree trunk
  ctx.strokeStyle = '#6c4f3d';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -36, 4 + sway * 0.2, -74);
  ctx.stroke();

  // Branches
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-2, -52);
  ctx.quadraticCurveTo(-24, -72, -34 + sway * 0.5, -86);
  ctx.moveTo(2, -60);
  ctx.quadraticCurveTo(22, -74, 34 + sway * 0.5, -88);
  ctx.stroke();

  // Lush blooming Ipê canopy puffs!
  const puffs = [
    [-32, -92, 30, pal.ipeShade],
    [32, -92, 28, pal.ipeShade],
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
  // Guide track dotted line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(m.x1 + m.w * 0.5, m.y1 + 9);
  ctx.lineTo(m.x2 + m.w * 0.5, m.y2 + 9);
  ctx.stroke();
  ctx.setLineDash([]);

  // Sleek white-and-teal Niemeyer sky-gondola
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(m.x, m.y, m.w, m.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3d8f94';
  ctx.fillRect(m.x + 8, m.y + 6, m.w - 16, 6);
  // Subtle direction chevrons
  ctx.fillStyle = '#f5c034';
  ctx.beginPath();
  ctx.arc(m.x + 14, m.y + 9, 3, 0, Math.PI * 2);
  ctx.arc(m.x + m.w - 14, m.y + 9, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeesaw(ctx, ss) {
  ctx.save();
  // Fulcrum modernist triangle pedestal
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

  // Tilting plank
  ctx.translate(ss.cx, ss.cy);
  ctx.rotate(ss.angle);
  ctx.fillStyle = '#e89d42';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-ss.length * 0.5, -8, ss.length, 14, 6);
  ctx.fill();
  ctx.stroke();
  // Cream stripe & pivot pin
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
  // Base housing
  ctx.fillStyle = '#4f5d6b';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(btn.x - 4, btn.y - 4, btn.w + 8, 8);
  ctx.strokeRect(btn.x - 4, btn.y - 4, btn.w + 8, 8);

  // Glowing top pad
  const isDuo = (btn.requiredWeight || 1) > 1;
  ctx.fillStyle = btn.pressed ? '#4ad66d' : (isDuo ? '#f4a236' : '#e5594c');
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y - 12 + dep, btn.w, 10 - dep * 0.5, [5, 5, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Duo indicator badge floating above ("2x" / stand together cue!)
  if (isDuo && !btn.pressed) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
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
    // Open top housing only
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

  // Diagonal modernist chevron bars
  ctx.strokeStyle = 'rgba(255, 232, 138, 0.7)';
  ctx.lineWidth = 2;
  for (let y = g.y + 14; y < g.y + visibleH - 6; y += 18) {
    ctx.beginPath();
    ctx.moveTo(g.x + 3, y);
    ctx.lineTo(g.x + g.w - 3, y - 6);
    ctx.stroke();
  }
  // Top gate beam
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

  // Athos Bulcão tile motif on crate face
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
  // Modernist arch supports
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(tr.x + 8, tr.y + 22);
  ctx.lineTo(tr.x + 12, tr.y + 4 + squash);
  ctx.moveTo(tr.x + tr.w - 8, tr.y + 22);
  ctx.lineTo(tr.x + tr.w - 12, tr.y + 4 + squash);
  ctx.stroke();

  // Bouncy crimson & cream canopy pad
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
  // Shimmering vertical water column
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

  // Foamy spray droplets rising
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 6; i++) {
    const p = ((time * 1.8 + i * 0.17) % 1);
    const dy = f.y - p * f.height;
    const dx = f.x + f.w * 0.5 + Math.sin(time * 6 + i * 2.1) * (f.w * 0.34);
    ctx.beginPath();
    ctx.arc(dx, dy, 3.5 * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone fountain nozzle base
  ctx.fillStyle = '#dde4ea';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.fillRect(f.x - 4, f.y - 6, f.w + 8, 10);
  ctx.strokeRect(f.x - 4, f.y - 6, f.w + 8, 10);
  ctx.restore();
}

function drawBuoy(ctx, b) {
  ctx.save();
  // Floating wooden/white Lago Paranoá pier raft
  ctx.fillStyle = '#f2c166';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.stroke();

  // White pontoon floats underneath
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

  // Crisp sunlit water shimmer line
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

  // Soft sunlit aura
  ctx.fillStyle = pink ? 'rgba(255, 140, 195, 0.25)' : 'rgba(255, 224, 72, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  // 5-petal Ipê blossom!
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
  // Callback to Little Girl's "SNACK TIME" pose!
  ctx.save();
  const bob = Math.sin(time * 3.2 + x * 0.03) * 5;
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(234, 93, 91, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // Green rind
  ctx.fillStyle = '#539e4c';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -2, 13, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Juicy red slice
  ctx.fillStyle = '#ec5b59';
  ctx.beginPath();
  ctx.arc(0, -2, 10, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.closePath();
  ctx.fill();

  // Tiny seeds
  ctx.fillStyle = '#3b271e';
  ctx.fillRect(-4, 1, 1.8, 2.4);
  ctx.fillRect(0, 2.5, 1.8, 2.4);
  ctx.fillRect(4, 1, 1.8, 2.4);
  ctx.restore();
}

function drawSushiCollectible(ctx, x, y, time) {
  // Callback to Little Boy's "SNACK TIME" pose!
  ctx.save();
  const bob = Math.sin(time * 3.2 + x * 0.03) * 5;
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(84, 168, 174, 0.24)';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // Little plate
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 7, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Two cute maki sushi rolls!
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

  // Glowing golden Niemeyer Triumph Arch!
  const glow = 0.55 + 0.35 * Math.sin(time * 3.5);
  const rad = ctx.createRadialGradient(cx, baseY - 54, 10, cx, baseY - 54, 78);
  rad.addColorStop(0, `rgba(255, 226, 112, ${0.42 * glow})`);
  rad.addColorStop(1, 'rgba(255, 226, 112, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, baseY - 54, 78, 0, Math.PI * 2);
  ctx.fill();

  // Sculptural white curving Brasília goal arch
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

  // Cheerful pennant / sign
  ctx.fillStyle = '#fff9e6';
  ctx.strokeStyle = '#3b271e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 44, baseY - 126, 88, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b271e';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(goal.label || 'FINISH!', cx, baseY - 111);

  ctx.restore();
}
