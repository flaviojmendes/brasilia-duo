// Realistic, painterly architectural rendering of Brasília, Brazil
// Natural Planalto Central light, exposed white concrete (concreto aparente),
// Pedra Portuguesa paving, Oscar Niemeyer monuments, Athos Bulcão tiles, and real Cerrado flora

const PALETTES = {
  morning: {
    skyTop: '#1056ae',
    skyMid: '#4cbde7',
    skyHaze: '#b1eeef',
    skyLow: '#f6ead4',
    sunColor: '#fff9e0',
    sunGlow: 'rgba(255, 240, 186, 0.32)',
    sunPos: [0.76, 0.18],
    cloudLight: 'rgba(255, 254, 250, 0.92)',
    cloudShade: 'rgba(186, 204, 224, 0.55)',
    horizonTint: '#b8ccd8',
    cerradoHorizon: '#9e7c62',
    midCityTint: '#cedbe2',
    waterTop: '#3e8bb3',
    waterBot: '#215475',
    ipeColor: '#ffa51b',
    ipeLight: '#ffde46',
    ipeShade: '#ce6323',
  },
  afternoon: {
    skyTop: '#1f5a9e',
    skyMid: '#5e9ace',
    skyHaze: '#d8e0e6',
    skyLow: '#f5dcb6',
    sunColor: '#fff3c4',
    sunGlow: 'rgba(255, 214, 138, 0.36)',
    sunPos: [0.68, 0.22],
    cloudLight: 'rgba(255, 250, 240, 0.88)',
    cloudShade: 'rgba(182, 192, 206, 0.5)',
    horizonTint: '#bec7ce',
    cerradoHorizon: '#a87758',
    midCityTint: '#d6d0c7',
    waterTop: '#357ea8',
    waterBot: '#1b496b',
    ipeColor: '#e6ac0c',
    ipeLight: '#f8d24d',
    ipeShade: '#b37a04',
  },
  midday: {
    skyTop: '#1d6ec2',
    skyMid: '#66b5e6',
    skyHaze: '#d9edf2',
    skyLow: '#eef5ea',
    sunColor: '#fffce8',
    sunGlow: 'rgba(255, 248, 204, 0.34)',
    sunPos: [0.56, 0.15],
    cloudLight: 'rgba(255, 255, 255, 0.94)',
    cloudShade: 'rgba(180, 202, 220, 0.52)',
    horizonTint: '#b6cfd4',
    cerradoHorizon: '#849674',
    midCityTint: '#cedde0',
    waterTop: '#3a94ba',
    waterBot: '#1d5d7d',
    // Ipê Roxo (natural Cerrado purple blossoms)
    ipeColor: '#8e49b0',
    ipeLight: '#bd80db',
    ipeShade: '#622b7d',
  },
  golden: {
    skyTop: '#2c538c',
    skyMid: '#948cb0',
    skyHaze: '#e5b38a',
    skyLow: '#fae0ae',
    sunColor: '#fff0ba',
    sunGlow: 'rgba(255, 196, 112, 0.42)',
    sunPos: [0.78, 0.28],
    cloudLight: 'rgba(255, 236, 212, 0.88)',
    cloudShade: 'rgba(164, 134, 146, 0.5)',
    horizonTint: '#bfa598',
    cerradoHorizon: '#a66547',
    midCityTint: '#d4beb0',
    waterTop: '#4c8ca8',
    waterBot: '#244f6b',
    ipeColor: '#e3a60e',
    ipeLight: '#f7d254',
    ipeShade: '#ad7107',
  },
  sunset: {
    skyTop: '#282652',
    skyMid: '#8a4c6e',
    skyHaze: '#db7d6b',
    skyLow: '#f7c17c',
    sunColor: '#ffebad',
    sunGlow: 'rgba(255, 166, 94, 0.44)',
    sunPos: [0.73, 0.31],
    cloudLight: 'rgba(255, 214, 178, 0.84)',
    cloudShade: 'rgba(116, 70, 98, 0.52)',
    horizonTint: '#8a5a70',
    cerradoHorizon: '#73454e',
    midCityTint: '#ad7a82',
    waterTop: '#cf7d6d',
    waterBot: '#2f3f69',
    ipeColor: '#d4508c',
    ipeLight: '#f28ebb',
    ipeShade: '#9e2e62',
  },
};

export function drawBrasiliaBackground(ctx, viewW, viewH, camX, groundScreenY, level, time) {
  const pal = PALETTES[level.theme] || PALETTES.morning;
  // Lock sky & horizon strictly to the exact world ground plane!
  const horizonY = Math.round(groundScreenY);

  // 1. O Céu de Brasília — spans from top of screen down to the exact ground horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(200, horizonY));
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.48, pal.skyMid);
  skyGrad.addColorStop(0.84, pal.skyHaze);
  skyGrad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, Math.max(horizonY + 20, viewH));

  // Natural diffused Cerrado sunlight positioned gracefully in the sky above the horizon
  const sx = viewW * pal.sunPos[0];
  const sy = Math.max(54, Math.min(horizonY * 0.42, horizonY - 110));
  const sunRad = ctx.createRadialGradient(sx, sy, 8, sx, sy, 160);
  sunRad.addColorStop(0, pal.sunColor);
  sunRad.addColorStop(0.28, pal.sunGlow);
  sunRad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunRad;
  ctx.beginPath();
  ctx.arc(sx, sy, 160, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.sunColor;
  ctx.beginPath();
  ctx.arc(sx, sy, 31, 0, Math.PI * 2);
  ctx.fill();

  // 2. Layered Planalto cumulus clouds (upper & mid-horizon Brasília sky depth!)
  const cloudBandTop = Math.max(40, horizonY * 0.14);
  const cloudBandSpan = Math.max(80, horizonY * 0.56);
  for (let i = 0; i < 8; i++) {
    const baseW = 158 + (i % 3) * 85;
    const speed = 3.5 + (i % 3) * 1.1;
    const cx = ((i * (viewW + 340) / 8 + viewW + 340 - camX * (0.035 + (i % 2) * 0.015) + time * speed) % (viewW + 340)) - 150;
    const cy = cloudBandTop + (((i * 29 + 11) % 100) / 100) * cloudBandSpan;
    drawRealisticCloud(ctx, cx, cy, baseW, pal);
  }

  // Subtle distant soaring Cerrado birds above horizon
  ctx.strokeStyle = level.theme === 'sunset' ? 'rgba(52,26,44,0.38)' : 'rgba(54,76,98,0.24)';
  ctx.lineWidth = 1.25;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 340 + time * 17 - camX * 0.08) % (viewW + 220)) - 70;
    const by = Math.max(55, horizonY * 0.28 + Math.sin(time * 1.8 + i) * 10 + i * 22);
    const flap = Math.sin(time * 6.0 + i * 1.5) * 3.0;
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + flap);
    ctx.quadraticCurveTo(bx - 2, by - 2.5, bx, by);
    ctx.quadraticCurveTo(bx + 2, by - 2.5, bx + 5.5, by + flap);
    ctx.stroke();
  }

  drawLandscape(ctx, viewW, horizonY, camX, level.theme);

  // Stage-specific non-repeating atmospheric distant context resting strictly on horizonY
  const pxSlow = -camX * 0.18;
  if (level.theme === 'sunset') {
    // Stage 5: Calm Lago Paranoá water fills smoothly from horizonY down to bottom of screen
    const lakeGrad = ctx.createLinearGradient(0, horizonY - 8, 0, viewH);
    lakeGrad.addColorStop(0, '#e59a74');
    lakeGrad.addColorStop(0.26, '#7d567a');
    lakeGrad.addColorStop(0.7, '#293961');
    lakeGrad.addColorStop(1, '#1b2645');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, horizonY - 8, viewW, Math.max(0, viewH - horizonY + 12));

    // Sun reflection ribbons across Lago Paranoá
    ctx.fillStyle = 'rgba(255, 224, 158, 0.28)';
    for (let r = 0; r < 8; r++) {
      const ry = horizonY + 4 + r * 12;
      const rw = 78 - r * 4.5 + Math.sin(time * 2.1 + r) * 9;
      ctx.fillRect(sx - rw * 0.5, ry, rw, 2.2);
    }

    // Single iconic Ponte JK spanning Lago Paranoá right on horizonY (NOT repeated anywhere else!)
    drawAuthenticPonteJK(ctx, pxSlow + 160, horizonY + 2, 920, time);
    drawLagoSailboat(ctx, pxSlow + 95 + Math.sin(time * 0.3) * 14, horizonY + 2, 0.82);
  } else {
    // Subtle distant Esplanada / Cerrado atmospheric backdrop resting flush on horizonY
    ctx.save();
    ctx.globalAlpha = 0.82;
    if (level.theme === 'morning') {
      // Far subtle horizontal ministry blocks across the Esplanada (no duplicate Museu or Catedral!)
      drawEsplanadaMinisterios(ctx, pxSlow + 140, horizonY + 2, 4);
    } else if (level.theme === 'afternoon') {
      // Distant western Torre de TV far back on Eixo Monumental (only once, no duplicate Congresso!)
      drawAuthenticTorreDeTV(ctx, pxSlow + 180, horizonY + 2, 'afternoon');
      drawDistantSuperquadras(ctx, pxSlow + 520, horizonY + 2, pal.midCityTint);
    } else if (level.theme === 'midday') {
      // Soft far-off residential Asa Sul skyline across Parque da Cidade (no duplicate Foguetinho/Torre!)
      drawDistantSuperquadras(ctx, pxSlow + 180, horizonY + 2, pal.midCityTint);
      drawDistantSuperquadras(ctx, pxSlow + 760, horizonY + 2, pal.midCityTint);
    } else if (level.theme === 'golden') {
      // Warm distant Plano Piloto tree-lined silhouette (no duplicate SQS 308 or Igrejinha!)
      drawDistantSuperquadras(ctx, pxSlow + 240, horizonY + 2, pal.midCityTint);
    }
    ctx.restore();

    // Solid grounded subterranean Cerrado earth / concrete foundation below horizonY
    // so there is NEVER a floating blue sky gap under the ground or behind mobile touch controls!
    const baseGrad = ctx.createLinearGradient(0, horizonY, 0, viewH);
    if (level.theme === 'midday') {
      baseGrad.addColorStop(0, '#7a452d');
      baseGrad.addColorStop(1, '#4c2618');
    } else if (level.theme === 'golden') {
      baseGrad.addColorStop(0, '#9e8f7e');
      baseGrad.addColorStop(1, '#635648');
    } else {
      baseGrad.addColorStop(0, '#b5afa2');
      baseGrad.addColorStop(1, '#7a7366');
    }
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, horizonY, viewW, Math.max(0, viewH - horizonY + 10));
  }
}

// Tile the distant hills and woodland independently of world geometry.
const scenery = new Map();
function cachedArt(key, width, height, paint) {
  if (!scenery.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const brush = canvas.getContext('2d');
    brush.scale(2, 2);
    paint(brush);
    scenery.set(key, canvas);
  }
  return scenery.get(key);
}

function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function drawLandscape(ctx, width, y, camera, theme) {
  const tones = {
    morning: ['#9ec9da','#6aafba','#357e81','#6cae83'],
    afternoon: ['#abbfd3','#779ab2','#326e78','#80a783'],
    midday: ['#96d0d5','#62b2ac','#237968','#72b766'],
    golden: ['#dd9993','#ab7886','#585579','#9f7476'],
    sunset: ['#ce7783','#975979','#493d68','#754865'],
  }[theme];
  for (let layer = 0; layer < 2; layer++) {
    const tile = cachedArt(theme + layer, 960, 160, c => {
      const ridge = x => 65 + layer * 45 + 17 * Math.sin(x*Math.PI/240 + layer*3)
        + 7*Math.cos(x*Math.PI/96) + 3*Math.sin(x*Math.PI/32);
      c.fillStyle = tones[layer];
      c.beginPath();
      c.moveTo(0,160);
      for (let x = 0; x <= 960; x += 4) c.lineTo(x,ridge(x));
      c.lineTo(960,160);
      c.fill();
      if (!layer) return;
      for (let i = -4; i < 84; i++) {
        const x = i * 12;
        const h = 132 + Math.sin(x * Math.PI/120)*9;
        c.fillStyle = tones[2];
        dot(c,x,h,18 + 7*Math.cos(i*Math.PI/4));
      }
      for (let i = -4; i < 84; i++) {
        const x = i * 12;
        const h = 132 + Math.sin(x * Math.PI/120)*9;
        c.fillStyle = tones[3];
        dot(c,x+3,h+7,15 + 5*Math.sin(i*Math.PI/2));
      }
      c.fillRect(0,150,960,10);
    });
    const offset = Math.round(camera * (layer ? .14 : .07)) % 960;
    for (let x = -offset; x < width; x += 960) ctx.drawImage(tile,x,y-160,960,160);
  }
}

function drawRealisticCloud(ctx, x, y, w, pal) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(w/240,w/240);
  const cloud = new Path2D('M-120 4 Q-115 -7 -88 -7 Q-83 -29 -56 -22 C-46 -69 12 -74 26 -38 Q58 -47 68 -17 Q96 -19 101 -4 L124 2 Q50 16 -120 4');
  const g = ctx.createLinearGradient(0,-62,0,10);
  g.addColorStop(0,pal.sunColor);
  g.addColorStop(.48,pal.cloudLight);
  g.addColorStop(1,pal.cloudShade);
  ctx.fillStyle = g;
  ctx.fill(cloud);
  ctx.fillStyle = pal.cloudShade;
  ctx.globalAlpha = .55;
  ctx.fill(new Path2D('M-90 1 Q-74 -13 -50 -9 Q-30 -38 3 -21 Q36 -33 46 -11 Q70 -13 80 0 Z'));
  ctx.fillStyle = pal.cloudLight;
  ctx.fillRect(-75,14,72,1.8);
  ctx.fillRect(32,10,64,1.4);
  ctx.restore();
}

export function drawPostcard(ctx, width, height, level) {
  const { theme, time } = level;
  const pal = PALETTES[theme];
  const scale = Math.min(width/510, height/385, 1.65);
  drawBrasiliaBackground(ctx,width,height,0,height,level,time);
  const landmark = { morning: drawAuthenticCatedral, afternoon: drawAuthenticCongresso,
    midday: drawFoguetinhoParque, golden: drawIgrejinhaFatima, sunset: drawAuthenticPalacioAlvorada }[theme];
  landmark(ctx,width/2,height,scale,time);
  for (const side of [-1,1]) {
    drawIpeTree(ctx,width*(.5+side*.44),height,scale*1.52,pal,time+side);
    drawIpeTree(ctx,width*(.5+side*.334),height,scale*.86,pal,time+side);
  }
}

// ============================================================================
// AUTHENTIC BRASÍLIA ARCHITECTURAL LANDMARKS
// ============================================================================

function drawAuthenticTorreDeTV(ctx, x, baseY, theme) {
  ctx.save();
  const concrete = theme === 'sunset' ? '#c2a1a8' : '#dfe6ea';
  const red = theme === 'sunset' ? '#ad4c5a' : '#c74238';
  const white = theme === 'sunset' ? '#f0cfc5' : '#f7f9fa';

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

  ctx.fillStyle = concrete;
  ctx.fillRect(x - 22, baseY - 72, 44, 11);
  ctx.fillStyle = '#587f9e';
  ctx.fillRect(x - 18, baseY - 69, 36, 4);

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
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x - w1, y1);
    ctx.moveTo(x + w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.moveTo(x + w0, y0);
    ctx.lineTo(x - w1, y1);
    ctx.stroke();
  }

  ctx.strokeStyle = red;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, endY);
  ctx.lineTo(x, endY - 36);
  ctx.stroke();
  ctx.restore();
}

function drawDistantSuperquadras(ctx, x, baseY, color) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 102;
    ctx.fillStyle = color;
    ctx.fillRect(bx, baseY - 46, 82, 32);
    ctx.fillStyle = 'rgba(98, 128, 152, 0.32)';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(bx + 4, baseY - 42 + r * 9, 74, 4);
    }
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

function drawEsplanadaMinisterios(ctx, x, baseY, count) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const bx = x + i * 158;
    // Sunlit white marble side slab + cool shadow face
    ctx.fillStyle = '#eff2f5';
    ctx.fillRect(bx, baseY - 76, 126, 62);
    ctx.fillStyle = '#d3dce3';
    ctx.fillRect(bx + 118, baseY - 76, 8, 62);
    // Authentic Esplanada tinted green-blue curtain glazing
    ctx.fillStyle = '#5c8fa3';
    for (let row = 0; row < 5; row++) {
      ctx.fillRect(bx + 5, baseY - 71 + row * 11, 112, 6.5);
    }
    // Open shaded pilotis colonnade
    ctx.fillStyle = 'rgba(46, 64, 82, 0.18)';
    ctx.fillRect(bx + 4, baseY - 14, 118, 14);
    ctx.fillStyle = '#d5dde3';
    for (let p = 0; p < 7; p++) {
      ctx.fillRect(bx + 6 + p * 19, baseY - 14, 4.5, 14);
    }
  }
  ctx.restore();
}

export function drawMuseuNacional(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#d5dde5';
  ctx.fillRect(-130, -6, 260, 8);

  const domeGrad = ctx.createRadialGradient(-32, -92, 10, 0, -25, 118);
  domeGrad.addColorStop(0, '#ffffff');
  domeGrad.addColorStop(0.68, '#ebeef2');
  domeGrad.addColorStop(1, '#c3ced9');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(0, -6, 98, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Cast shadow of the famous floating curving ramp across the dome
  ctx.strokeStyle = 'rgba(62, 82, 106, 0.34)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-118, 0);
  ctx.quadraticCurveTo(-18, -56, 120, -34);
  ctx.stroke();

  // Pure white floating external circular concrete ramp
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-124, -10);
  ctx.quadraticCurveTo(-20, -68, 124, -44);
  ctx.stroke();

  ctx.fillStyle = '#2c3f52';
  ctx.fillRect(-34, -26, 68, 20);
  ctx.restore();
}

export function drawAuthenticCatedral(ctx, cx, baseY, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Reflective surrounding Espelho d'Água
  ctx.fillStyle = 'rgba(66, 144, 186, 0.55)';
  ctx.fillRect(-155, -7, 310, 11);

  // Freestanding curved concrete Campanário bell tower
  ctx.save();
  ctx.translate(132, -6);
  ctx.fillStyle = '#f2f5f7';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-12, -55, -4, -96);
  ctx.lineTo(14, -96);
  ctx.quadraticCurveTo(6, -55, 10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfd8e0';
  ctx.beginPath();
  ctx.moveTo(4, -96);
  ctx.lineTo(14, -96);
  ctx.quadraticCurveTo(6, -55, 10, 0);
  ctx.lineTo(4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4c3a2c';
  ctx.beginPath();
  ctx.arc(3, -78, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Marianne Peretti luminous translucent stained glass
  const glassGrad = ctx.createLinearGradient(0, -168, 0, -6);
  glassGrad.addColorStop(0, 'rgba(216, 244, 255, 0.88)');
  glassGrad.addColorStop(0.36, 'rgba(66, 168, 206, 0.84)');
  glassGrad.addColorStop(0.72, 'rgba(34, 126, 164, 0.84)');
  glassGrad.addColorStop(1, 'rgba(24, 78, 134, 0.9)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(-114, -6);
  ctx.quadraticCurveTo(-48, -90, -58, -162);
  ctx.lineTo(58, -162);
  ctx.quadraticCurveTo(48, -90, 114, -6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(72, 188, 158, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-22, -78, 26, 48, -0.25, 0, Math.PI * 2);
  ctx.ellipse(26, -68, 22, 42, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 16 hyperboloid white concrete columns with natural sunlight/shadow modeling
  const ribs = [-1.0, -0.84, -0.66, -0.46, -0.24, 0, 0.24, 0.46, 0.66, 0.84, 1.0];
  for (const r of ribs) {
    const botX = r * 122;
    const waistX = r * 35;
    const topX = r * 70;
    ctx.strokeStyle = 'rgba(116, 134, 154, 0.45)';
    ctx.lineWidth = 8.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(botX + 2.5, -6);
    ctx.quadraticCurveTo(waistX + 2, -96, topX + 2, -176);
    ctx.stroke();

    ctx.strokeStyle = Math.abs(r) > 0.72 ? '#e9eef2' : '#fcfdfd';
    ctx.lineWidth = Math.abs(r) === 1 ? 7.6 : 6.0;
    ctx.beginPath();
    ctx.moveTo(botX, -6);
    ctx.quadraticCurveTo(waistX, -96, topX, -176);
    ctx.stroke();
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -176);
  ctx.lineTo(0, -198);
  ctx.moveTo(-7, -189);
  ctx.lineTo(7, -189);
  ctx.stroke();

  // Four bronze Evangelists on travertine plinths
  for (const ex of [-136, -124, -112, -100]) {
    ctx.fillStyle = '#ddd8ce';
    ctx.fillRect(ex - 4, -9, 8, 5);
    ctx.fillStyle = '#4a3d34';
    ctx.fillRect(ex - 2.2, -25, 4.4, 16);
    ctx.beginPath();
    ctx.arc(ex, -27.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const glint = 0.5 + 0.5 * Math.sin(time * 2.0);
  ctx.fillStyle = `rgba(255,255,255,${0.14 * glint})`;
  ctx.beginPath();
  ctx.ellipse(0, -116, 28, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawAuthenticCongresso(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Twin 28-story H-towers with sunlit white marble face + shaded side + crisp glazing
  for (const tx of [-35, 7]) {
    ctx.fillStyle = '#f5f7f9';
    ctx.fillRect(tx, -228, 28, 188);
    ctx.fillStyle = '#d3dce4';
    ctx.fillRect(tx + 24, -228, 4, 188);
    ctx.fillStyle = '#3f6280';
    ctx.fillRect(tx + 4, -222, 19, 178);
    ctx.fillStyle = '#c8d7e4';
    for (let y = -218; y < -46; y += 8) {
      ctx.fillRect(tx + 4, y, 19, 1.6);
    }
  }
  ctx.fillStyle = '#e0e7ee';
  ctx.fillRect(-7, -134, 14, 18);

  // Senado Federal Convex Dome (left)
  const domeG = ctx.createRadialGradient(-108, -70, 5, -98, -42, 48);
  domeG.addColorStop(0, '#ffffff');
  domeG.addColorStop(0.75, '#e8edf2');
  domeG.addColorStop(1, '#c5d0dc');
  ctx.fillStyle = domeG;
  ctx.beginPath();
  ctx.arc(-98, -42, 45, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Câmara dos Deputados Concave Upward Bowl (right)
  const bowlG = ctx.createLinearGradient(48, -80, 170, -42);
  bowlG.addColorStop(0, '#ffffff');
  bowlG.addColorStop(0.65, '#eaeff3');
  bowlG.addColorStop(1, '#c4d0dc');
  ctx.fillStyle = bowlG;
  ctx.beginPath();
  ctx.moveTo(46, -74);
  ctx.quadraticCurveTo(56, -42, 108, -42);
  ctx.quadraticCurveTo(160, -42, 170, -74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfdbe6';
  ctx.beginPath();
  ctx.ellipse(108, -74, 62, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal white marble palace facade
  ctx.fillStyle = '#f8fafb';
  ctx.fillRect(-190, -42, 380, 36);
  ctx.fillStyle = '#406a8c';
  ctx.fillRect(-184, -33, 368, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.1;
  for (let mx = -176; mx <= 176; mx += 16) {
    ctx.beginPath();
    ctx.moveTo(mx, -33);
    ctx.lineTo(mx, -17);
    ctx.stroke();
  }

  // Front espelho d'água & white ceremonial ramp
  ctx.fillStyle = 'rgba(56, 138, 184, 0.52)';
  ctx.fillRect(-185, -7, 370, 9);
  ctx.fillStyle = '#f2f4f6';
  ctx.beginPath();
  ctx.moveTo(-48, -4);
  ctx.lineTo(14, -42);
  ctx.lineTo(44, -42);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBandeiraNacional(ctx, x, baseY, scale = 1, time = 0) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  ctx.strokeStyle = '#f5f7f9';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-5.5, 0);
  ctx.lineTo(-1, -185);
  ctx.moveTo(5.5, 0);
  ctx.lineTo(1, -185);
  ctx.stroke();

  const wave = Math.sin(time * 3.0) * 3.5;
  const wave2 = Math.sin(time * 3.0 - 1.1) * 5.2;
  ctx.save();
  ctx.translate(2, -182);
  ctx.fillStyle = '#0f8c3d';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(32, wave, 64, wave2);
  ctx.lineTo(64, 40 + wave2);
  ctx.quadraticCurveTo(32, 40 + wave, 0, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2d016';
  ctx.beginPath();
  ctx.moveTo(32, 5 + wave * 0.8);
  ctx.lineTo(56, 20 + wave2 * 0.85);
  ctx.lineTo(32, 35 + wave * 0.8);
  ctx.lineTo(8, 20 + wave * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#112a6b';
  ctx.beginPath();
  ctx.arc(32, 20 + wave * 0.65, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(32, 24 + wave * 0.65, 8.8, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.restore();

  // Os Guerreiros / Dois Candangos bronze sculpture by Bruno Giorgi
  ctx.save();
  ctx.translate(-46, 0);
  ctx.fillStyle = '#dad4ca';
  ctx.fillRect(-18, -14, 36, 14);
  ctx.strokeStyle = '#544537';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-9, -46);
  ctx.moveTo(-7, -14);
  ctx.lineTo(-4, -36);
  ctx.moveTo(-11, -34);
  ctx.lineTo(-14, -56);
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

export function drawAuthenticPonteJK(ctx, x, baseY, totalWidth, time) {
  ctx.save();
  ctx.translate(x, baseY);

  ctx.fillStyle = '#c9d0da';
  for (let i = 0; i <= 4; i++) {
    const px = i * (totalWidth / 4);
    ctx.beginPath();
    ctx.moveTo(px - 9, -2);
    ctx.lineTo(px + 9, -2);
    ctx.lineTo(px + 5.5, 36);
    ctx.lineTo(px - 5.5, 36);
    ctx.closePath();
    ctx.fill();
  }

  const spans = [
    { x0: 25, x1: 375, peakX: 165, peakY: -175, back: false },
    { x0: 285, x1: 685, peakX: 525, peakY: -195, back: true },
    { x0: 595, x1: 955, peakX: 735, peakY: -175, back: false },
  ];

  for (const sp of spans) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 1.1;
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

    ctx.strokeStyle = 'rgba(112, 102, 130, 0.42)';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sp.x0, -6);
    ctx.quadraticCurveTo(sp.peakX + 3, sp.peakY + 4, sp.x1, -6);
    ctx.stroke();

    ctx.strokeStyle = sp.back ? '#f0e2e0' : '#fcfdfd';
    ctx.lineWidth = 9.0;
    ctx.beginPath();
    ctx.moveTo(sp.x0, -8);
    ctx.quadraticCurveTo(sp.peakX, sp.peakY, sp.x1, -8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 228, 200, 0.16)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(sp.x0, 12);
    ctx.quadraticCurveTo(sp.peakX, -sp.peakY * 0.4 + Math.sin(time * 2 + sp.x0) * 3, sp.x1, 12);
    ctx.stroke();
  }

  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, -16, totalWidth, 9);
  ctx.fillStyle = '#a4b0c2';
  ctx.fillRect(0, -7, totalWidth, 5);
  ctx.fillStyle = '#ffe28c';
  for (let lx = 36; lx < totalWidth - 20; lx += 68) {
    ctx.beginPath();
    ctx.arc(lx, -22, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLagoSailboat(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f7f5f0';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(13, -4);
  ctx.lineTo(0, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5d9b8';
  ctx.beginPath();
  ctx.moveTo(-2, -19);
  ctx.lineTo(-10, -4);
  ctx.lineTo(-2, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#42536e';
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(14, -3);
  ctx.lineTo(10, 2);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAuthenticPalacioAlvorada(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(72, 134, 178, 0.48)';
  ctx.fillRect(-185, -5, 370, 9);

  ctx.fillStyle = '#243750';
  ctx.fillRect(-158, -80, 316, 68);
  ctx.fillStyle = 'rgba(255, 220, 148, 0.16)';
  ctx.fillRect(-146, -54, 292, 34);

  ctx.fillStyle = '#f9fafb';
  ctx.fillRect(-172, -88, 344, 9);
  ctx.fillRect(-172, -13, 344, 13);

  ctx.fillStyle = '#fcfdfd';
  ctx.strokeStyle = 'rgba(155, 170, 186, 0.65)';
  ctx.lineWidth = 1.2;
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
  }

  // Capela da Alvorada
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.moveTo(182, -13);
  ctx.quadraticCurveTo(176, -42, 186, -56);
  ctx.lineTo(208, -56);
  ctx.quadraticCurveTo(218, -42, 212, -13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFoguetinhoParque(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Weathered authentic Parque da Cidade Foguetinho structure (no thick cartoon outline!)
  ctx.fillStyle = '#be3e34';
  ctx.beginPath();
  ctx.moveTo(-18, -28);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -28);
  ctx.lineTo(34, 0);
  ctx.lineTo(14, -6);
  ctx.closePath();
  ctx.fill();

  const bodyG = ctx.createLinearGradient(-20, -60, 20, -60);
  bodyG.addColorStop(0, '#ffffff');
  bodyG.addColorStop(0.7, '#eceff2');
  bodyG.addColorStop(1, '#cdd5de');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.quadraticCurveTo(-22, -62, 0, -118);
  ctx.quadraticCurveTo(22, -62, 18, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#c44238';
  ctx.beginPath();
  ctx.moveTo(-10, -86);
  ctx.quadraticCurveTo(0, -118, 10, -86);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-17.5, -36, 35, 9);

  // Dark steel recessed portholes
  ctx.fillStyle = '#3d5a73';
  ctx.beginPath();
  ctx.arc(0, -64, 7, 0, Math.PI * 2);
  ctx.arc(0, -47, 5, 0, Math.PI * 2);
  ctx.fill();

  // Stainless steel playground slide
  ctx.strokeStyle = '#c4ced8';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -42);
  ctx.quadraticCurveTo(36, -24, 52, -3);
  ctx.stroke();
  ctx.restore();
}

export function drawIgrejinhaFatima(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Athos Bulcão authentic blue-and-white ceramic dove/star sanctuary wall
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-84, -66, 168, 66, [6, 6, 0, 0]);
  ctx.clip();
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(-84, -66, 168, 66);
  const tile = 18;
  for (let y = -66; y < 0; y += tile) {
    for (let x = -84; x < 84; x += tile) {
      const alt = ((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 0;
      ctx.fillStyle = alt ? '#1d65a8' : '#3d8bc7';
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

  // Slender white concrete triangular roof pillars
  ctx.fillStyle = '#edf1f5';
  ctx.beginPath();
  ctx.moveTo(-98, 0);
  ctx.lineTo(-86, -68);
  ctx.lineTo(-78, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(78, 0);
  ctx.lineTo(86, -68);
  ctx.lineTo(98, 0);
  ctx.closePath();
  ctx.fill();

  // Signature curving nuns'-cornette roof with soft underside shadow
  ctx.fillStyle = '#cfd8e2';
  ctx.beginPath();
  ctx.moveTo(-116, -58);
  ctx.quadraticCurveTo(0, -112, 116, -58);
  ctx.quadraticCurveTo(0, -79, -116, -58);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-116, -61);
  ctx.quadraticCurveTo(0, -118, 116, -61);
  ctx.quadraticCurveTo(0, -83, -116, -61);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(0, -112);
  ctx.moveTo(-6, -104);
  ctx.lineTo(6, -104);
  ctx.stroke();
  ctx.restore();
}

export function drawSuperquadraBlock(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Shaded open pilotis ground space underneath the block (authentic SQS 308!)
  ctx.fillStyle = 'rgba(42, 54, 66, 0.16)';
  ctx.fillRect(-126, -34, 252, 34);

  ctx.fillStyle = '#dde3e8';
  for (let i = -4; i <= 4; i++) {
    ctx.fillRect(i * 28 - 4, -36, 8, 36);
  }

  // 6-story modernist travertine/concrete residential slab
  ctx.fillStyle = '#f2efe7';
  ctx.fillRect(-132, -138, 264, 104);
  ctx.fillStyle = '#d7d2c6';
  ctx.fillRect(124, -138, 8, 104);

  // Refined authentic cobogó / brise-soleil facades
  const cobogoCols = ['#2a6fa8', '#d9ad30', '#3a8784', '#c26548'];
  for (let row = 0; row < 5; row++) {
    const ry = -130 + row * 19;
    ctx.fillStyle = '#537e9e';
    ctx.fillRect(-124, ry, 248, 11);
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = cobogoCols[(row + c) % cobogoCols.length];
      ctx.fillRect(-122 + c * 42, ry, 14, 11);
    }
  }
  ctx.restore();
}

export function drawHeroTorreDeTV(ctx, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  drawAuthenticTorreDeTV(ctx, 0, 0, 'morning');
  ctx.restore();
}

// ============================================================================
// FOREGROUND WORLD, REAL PAVING, GROUNDED OBSTACLES & REALISTIC THREATS
// ============================================================================

export function drawLevelWorld(ctx, level, time, worldBottom = 900) {
  const pal = PALETTES[level.theme] || PALETTES.morning;
  const gY = level.groundY || 560;

  // 1. Background flora, murals, authentic streetlamps, green signs, and hero monuments
  const transform = ctx.getTransform();
  const left = -transform.e / transform.a;
  const right = left + ctx.canvas.width / transform.a;
  for (const dec of level.decorations) {
    if (dec.x < left - 500 || dec.x > right + 500) continue;
    if (dec.type === 'ipe') {
      drawIpeTree(ctx, dec.x, dec.y, dec.scale || 1, dec.pink ? PALETTES.sunset : pal, time + dec.x * 0.01);
    } else if (dec.type === 'buriti') {
      drawBuritiPalm(ctx, dec.x, dec.y, dec.scale || 1, time + dec.x * 0.01);
    } else if (dec.type === 'lamp') {
      drawBrasiliaStreetlamp(ctx, dec.x, dec.y, level.theme === 'sunset' || level.theme === 'golden');
    } else if (dec.type === 'sign') {
      drawBrasiliaGreenSign(ctx, dec.x, dec.y, dec.topText, dec.subText);
    } else if (dec.type === 'mural') {
      drawAthosBulcaoMural(ctx, dec.x, dec.y, dec.w, dec.h, dec.seed || 1);
      ctx.fillStyle = '#b7dae581';
      ctx.fillRect(dec.x, dec.y, dec.w, dec.h);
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

  // 2. Solid platforms & Oscar Niemeyer concrete ramps — extend foundations cleanly to worldBottom!
  for (const s of level.solids) {
    if (s.x + s.w < left || s.x > right) continue;
    if (s.slope) {
      drawModernistRamp(ctx, s, worldBottom);
    } else {
      const grounded = s.y + s.h >= gY - 10;
      const drawH = grounded ? Math.max(s.h, worldBottom - s.y) : s.h;
      drawModernistPlatform(ctx, s, drawH);
    }
  }

  // 3. One-way balconies / piloti ledges
  for (const p of level.oneways) drawOnewayBalcony(ctx, p);

  // 4. Architectural panoramic glass & steel lifts
  for (const m of level.movingPlatforms) drawMovingPlatform(ctx, m);

  // 5. Parque da Cidade timber seesaws (gangorras)
  for (const ss of level.seesaws) drawSeesaw(ctx, ss);

  // 6. Flush travertine marble floor switches
  for (const btn of level.buttons) drawPressureButton(ctx, btn);

  // 7. Brise-soleil architectural sliding screens
  for (const g of level.gates) drawGate(ctx, g);

  // 8. Pushable travertine & azulejo architectural cubes
  for (const cr of level.crates) drawCrate(ctx, cr);

  // 9. Grounded wooden/rubberized park spring decks
  for (const tr of level.trampolines) drawTrampoline(ctx, tr);

  // 10. Espelho d'água fountain jets
  for (const f of level.fountains) drawFountain(ctx, f, time);

  // 11. Buoyant wooden Orla / Pontão floating piers
  for (const b of level.buoys) drawBuoy(ctx, b);

  // 11b. Minimalist Brasília sector totems (checkpoints)
  for (const cp of (level.checkpoints || [])) drawCheckpoint(ctx, cp, time);

  // 11c. Naturalistic chill Capybaras
  for (const cap of (level.capybaras || [])) drawFriendlyCapybara(ctx, cap, time);

  // 11d. Realistic Brasília Threats (Quero-Queros, Redemoinhos, Park Lawn Sprinklers)
  for (const th of (level.threats || [])) {
    if (th.type === 'quero') drawQueroQuero(ctx, th, time);
    else if (th.type === 'whirlwind') drawCerradoWhirlwind(ctx, th, time);
    else if (th.type === 'pequi' || th.type === 'sprinkler') drawLawnSprinklerHazard(ctx, th, time);
  }

  // 11e. Summoned Helper Axolotl Squad
  for (const ax of (level.axolotls || [])) drawHelperAxolotl(ctx, ax, time);

  // 12. Collectibles (natural fallen Ipê Blossoms & Watermelon / Sushi Snacks)
  for (const col of level.collectibles) {
    if (col.collected || col.x < left - 32 || col.x > right + 32) continue;
    if (col.type === 'blossom') drawBlossomCollectible(ctx, col.x, col.y, col.pink, time);
    else if (col.type === 'watermelon') drawWatermelonCollectible(ctx, col.x, col.y, time);
    else if (col.type === 'sushi') drawSushiCollectible(ctx, col.x, col.y, time);
  }

  // 13. Grounded Brasília architectural monument finish plaque
  drawStageGoal(ctx, level.goal, time);

  // 14. Shimmering Water / Mirror Pools extending cleanly down to worldBottom
  for (const w of level.waters) {
    drawWaterPool(ctx, w, pal, time, Math.max(w.h, worldBottom - w.y));
  }
}

// Authentic slender curved Esplanada / Eixo Monumental modernist streetlamp!
function drawBrasiliaStreetlamp(ctx, x, baseY, lit) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.strokeStyle = '#9ea8b3';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -108);
  ctx.quadraticCurveTo(0, -124, 18, -124);
  ctx.stroke();

  // Sleek horizontal modernist luminaire head
  ctx.fillStyle = '#dde3e8';
  ctx.beginPath();
  ctx.roundRect(12, -127, 16, 5, 2.5);
  ctx.fill();

  if (lit) {
    const glow = ctx.createRadialGradient(20, -121, 2, 20, -121, 34);
    glow.addColorStop(0, 'rgba(255, 232, 160, 0.65)');
    glow.addColorStop(1, 'rgba(255, 232, 160, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(20, -121, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBrasiliaGreenSign(ctx, x, baseY, topText = 'EIXO MONUMENTAL', subText = 'CATEDRAL →') {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#a2acb6';
  ctx.fillRect(-34, -76, 3.5, 76);
  ctx.fillRect(30, -76, 3.5, 76);

  ctx.fillStyle = '#0e6339';
  ctx.strokeStyle = '#f2f5f7';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-52, -96, 104, 37, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 8.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topText, 0, -81);
  ctx.fillStyle = '#f5dd78';
  ctx.font = '800 9.2px system-ui, sans-serif';
  ctx.fillText(subText, 0, -68);
  ctx.restore();
}

function drawBuritiPalm(ctx, x, baseY, scale, t) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  const sway = Math.sin(t * 1.2) * 2.5;
  ctx.strokeStyle = '#7c6450';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -55, sway, -110);
  ctx.stroke();
  ctx.translate(sway, -112);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.sin(t * 1.3 + i) * 0.04;
    ctx.strokeStyle = i % 2 === 0 ? '#4d7f46' : '#396637';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * 18, Math.sin(a) * 14 - 4, Math.cos(a) * 32, Math.sin(a) * 26 + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawModernistPlatform(ctx, s, drawH = s.h) {
  ctx.save();
  const style = s.style || 'concrete';
  const h = drawH;

  if (style === 'grass') {
    ctx.translate(s.x,s.y);
    ctx.beginPath();
    ctx.rect(0,-8,s.w,h+8);
    ctx.clip();
    const soil = ctx.createLinearGradient(0,0,0,Math.max(165,h));
    soil.addColorStop(0,'#a34430');
    soil.addColorStop(.22,'#cd6841');
    soil.addColorStop(.64,'#894035');
    soil.addColorStop(1,'#48283a');
    ctx.fillStyle = soil;
    ctx.fillRect(0,0,s.w,h);
    const turf = cachedArt('turf',320,264,c => {
      for (let i=0; i<90; i++) {
        const x = (i*119)%320;
        const y = 30 + (i*67)%232;
        c.fillStyle = i%2 ? '#ffb56944' : '#581f3336';
        c.beginPath();
        c.ellipse(x,y,3+i%9,1+i%4,i%5*.19-.4,0,Math.PI*2);
        c.fill();
      }
      for (const [y,color] of [[24,'#692e35'],[20,'#20654f'],[14,'#5eac44'],[9,'#a9de53']]) {
        c.fillStyle = color;
        c.fillRect(0,8,320,y-8);
        for (let x=0; x<320; x+=8) dot(c,x+4,y,4+Math.sin(x*.45+y)*2);
      }
      c.fillStyle = '#d4f97e';
      c.fillRect(0,8,320,2);
      for (let x=6; x<315; x+=17) {
        c.fillStyle = x%3 ? '#84ca45' : '#bded62';
        c.beginPath();
        c.moveTo(x-3,11);
        c.lineTo(x-6,4+3*Math.sin(x));
        c.lineTo(x,8);
        c.lineTo(x+4,2);
        c.lineTo(x+3,11);
        c.fill();
      }
    });
    for (let x=0; x<s.w; x+=320) ctx.drawImage(turf,x,-8,320,264);
    ctx.restore();
    return;
  } else if (style === 'azulejo') {
    // Authentic Athos Bulcão glazed ceramic wall band (max ~136px) mounted on calm exposed concrete plinth!
    const tileH = Math.min(h, 136);
    drawAthosBulcaoMural(ctx, s.x, s.y, s.w, tileH, s.seed || 3);
    if (h > tileH) {
      const plinthG = ctx.createLinearGradient(0, s.y + tileH, 0, s.y + h);
      plinthG.addColorStop(0, '#cfc9bc');
      plinthG.addColorStop(1, '#999286');
      ctx.fillStyle = plinthG;
      ctx.fillRect(s.x, s.y + tileH, s.w, h - tileH);
      ctx.fillStyle = 'rgba(60, 54, 46, 0.2)';
      ctx.fillRect(s.x, s.y + tileH, s.w, 3);
    }
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(s.x - 1, s.y, s.w + 2, 9);
    ctx.fillStyle = 'rgba(72, 82, 92, 0.22)';
    ctx.fillRect(s.x, s.y + 9, s.w, 3);
  } else if (style === 'bridge') {
    const brG = ctx.createLinearGradient(0, s.y, 0, s.y + h);
    brG.addColorStop(0, '#eef1f5');
    brG.addColorStop(0.2, '#cfd7e0');
    brG.addColorStop(1, '#8d99a8');
    ctx.fillStyle = brG;
    ctx.fillRect(s.x, s.y, s.w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.w, 5);
    ctx.strokeStyle = 'rgba(240, 244, 248, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s.x + 4, s.y - 14);
    ctx.lineTo(s.x + s.w - 4, s.y - 14);
    ctx.moveTo(s.x + 4, s.y - 7);
    ctx.lineTo(s.x + s.w - 4, s.y - 7);
    ctx.stroke();
    for (let px = s.x + 12; px < s.x + s.w - 8; px += 42) {
      ctx.beginPath();
      ctx.moveTo(px, s.y - 14);
      ctx.lineTo(px, s.y);
      ctx.stroke();
    }
  } else {
    const concG = ctx.createLinearGradient(0, s.y, 0, s.y + h);
    concG.addColorStop(0, '#eae6dd');
    concG.addColorStop(0.2, '#c2d4dc');
    concG.addColorStop(1, '#637697');
    ctx.fillStyle = concG;
    ctx.fillRect(s.x, s.y, s.w, h);

    ctx.fillStyle = '#f8f6f1';
    ctx.fillRect(s.x, s.y, s.w, 9);
    ctx.fillStyle = 'rgba(58, 62, 68, 0.28)';
    for (let px = s.x + 4; px < s.x + s.w - 8; px += 14) {
      ctx.fillRect(px, s.y + 6, 7, 2.5);
    }

    ctx.fillStyle = '#35456a44';
    ctx.fillRect(s.x, s.y+9, s.w, 6);
    ctx.strokeStyle = 'rgba(110, 105, 96, 0.2)';
    ctx.lineWidth = 1;
    for (let jx = s.x + 68; jx < s.x + s.w; jx += 68) {
      ctx.beginPath();
      ctx.moveTo(jx, s.y + 9);
      ctx.lineTo(jx, s.y + h);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(62, 54, 46, 0.2)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(s.x, s.y, s.w, h);
  ctx.restore();
}

function drawModernistRamp(ctx, s, worldBottom = s.y + s.h + 200) {
  ctx.save();
  const botY = Math.max(s.y + s.h, worldBottom);
  ctx.beginPath();
  if (s.slope === 'up') {
    ctx.moveTo(s.x, s.y + s.h);
    ctx.lineTo(s.x + s.w, s.y);
    ctx.lineTo(s.x + s.w, botY);
    ctx.lineTo(s.x, botY);
  } else {
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.w, s.y + s.h);
    ctx.lineTo(s.x + s.w, botY);
    ctx.lineTo(s.x, botY);
  }
  ctx.closePath();
  const rampG = ctx.createLinearGradient(0, s.y, 0, botY);
  rampG.addColorStop(0, '#f2efe8');
  rampG.addColorStop(0.25, '#c2d4dc');
  rampG.addColorStop(1, '#637697');
  ctx.fillStyle = rampG;
  ctx.fill();

  // Crisp sunlit white concrete parapet lip along slope
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.5;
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
  // Slender cylindrical concrete pilotis supports
  ctx.fillStyle = 'rgba(202, 210, 218, 0.78)';
  ctx.fillRect(p.x + 14, p.y + 12, 6, p.pillarH || 70);
  ctx.fillRect(p.x + p.w - 20, p.y + 12, 6, p.pillarH || 70);

  // Crisp modernist white concrete slab with subtle underside shadow
  ctx.fillStyle = '#cfd5dc';
  ctx.fillRect(p.x + 1, p.y + 9, p.w - 2, 5);
  ctx.fillStyle = '#f8f7f3';
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 11, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(72, 66, 58, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Subtle architectural accent trim
  ctx.fillStyle = p.accent || '#256ba8';
  ctx.globalAlpha = 0.72;
  ctx.fillRect(p.x + 6, p.y + 7, p.w - 12, 2.5);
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
  // Refined authentic glazed ceramic azulejo tones
  const colors = ['#1d62a3', '#deb026', '#2e8287', '#f7f8f9'];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = x + c * tile;
      const ty = y + r * tile;
      const hash = Math.abs((c * 37 + r * 17 + seed * 13) % 12);
      ctx.fillStyle = '#f7f8f9';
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
        ctx.arc(tx + tile * 0.5, ty + tile * 0.5, tile * 0.35, 0, Math.PI * 2);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(tx, ty, tile, tile);
    }
  }
  ctx.restore();
}

function drawIpeTree(ctx, x, baseY, scale, pal, t) {
  const crown = cachedArt(pal.ipeColor, 184, 176, c => {
    c.translate(92,176);
    c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const end = -140 + Math.abs(i)*14;
      c.strokeStyle = '#533645';
      c.lineWidth = 6 - Math.abs(i);
      c.beginPath();
      c.moveTo(-2,-48);
      c.quadraticCurveTo(i*13,-70,i*19,end);
      c.stroke();
    }
    // A repeatable scatter keeps the blossoms still as the canopy sways.
    let seed = 41;
    const random = () => (seed = seed*16807 % 2147483647) / 2147483647;
    for (const [cx,cy,r] of [[-53,-96,26],[40,-98,33],[0,-110,33],[58,-119,21],[-34,-127,30],[20,-135,27],[-7,-144,25]]) {
      c.fillStyle = pal.ipeShade;
      dot(c,cx,cy,r);
      for (let i = 0; i < 95; i++) {
        const angle = random()*Math.PI*2;
        const d = Math.sqrt(random())*r;
        const dx = Math.cos(angle)*d, dy = Math.sin(angle)*d;
        const light = dx*.4 - dy + random()*12;
        c.fillStyle = light < -4 ? pal.ipeShade : light < 13 ? pal.ipeColor : pal.ipeLight;
        dot(c,cx+dx,cy+dy,1+random()*6);
        if (light > 14) {
          c.fillStyle = '#fff6ccaa';
          dot(c,cx+dx+2,cy+dy-3,random()*2);
        }
      }
    }
  });
  ctx.save();
  ctx.translate(x,baseY);
  ctx.scale(scale,scale);
  ctx.fillStyle = '#513345';
  ctx.fill(new Path2D('M-16 0 Q-5 -9 -10 -40 L-6 -68 L6 -78 Q-5 -32 11 0Z'));
  ctx.fillStyle = '#ae6549';
  ctx.fill(new Path2D('M6 0 Q-6 -29 4 -68 Q-4 -28 11 0Z'));
  ctx.transform(1,0,Math.sin(t)*.018,1,0,0);
  ctx.drawImage(crown,-92,-176,184,176);
  ctx.restore();
}

function drawMovingPlatform(ctx, m) {
  ctx.save();
  // Subtle brushed-steel cable guide line
  ctx.strokeStyle = 'rgba(215, 224, 232, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(m.x1 + m.w * 0.5, m.y1 + 10);
  ctx.lineTo(m.x2 + m.w * 0.5, m.y2 + 10);
  ctx.stroke();

  // Subtle tinted glass safety balustrade above walkway deck
  ctx.fillStyle = 'rgba(175, 214, 235, 0.28)';
  ctx.fillRect(m.x + 6, m.y - 11, m.w - 12, 11);
  ctx.strokeStyle = 'rgba(240, 245, 250, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(m.x + 6, m.y - 11);
  ctx.lineTo(m.x + m.w - 6, m.y - 11);
  ctx.stroke();

  // Brushed stainless steel & wood-slat architectural platform deck
  ctx.fillStyle = '#c8cfd6';
  ctx.beginPath();
  ctx.roundRect(m.x, m.y, m.w, m.h, 4);
  ctx.fill();
  ctx.fillStyle = '#8b6848';
  ctx.fillRect(m.x + 4, m.y + 2, m.w - 8, 5);
  ctx.strokeStyle = 'rgba(58, 66, 74, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(m.x, m.y, m.w, m.h);
  ctx.restore();
}

// Authentic Parque da Cidade Ipê-Wood & Steel Playground Seesaw ("Gangorra")
function drawSeesaw(ctx, ss) {
  ctx.save();
  // Cast concrete & steel pivot pedestal
  ctx.fillStyle = '#c9cfd6';
  ctx.beginPath();
  ctx.moveTo(ss.cx, ss.cy);
  ctx.lineTo(ss.cx - 16, ss.cy + 34);
  ctx.lineTo(ss.cx + 16, ss.cy + 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(65, 72, 80, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Warm varnished Brazilian hardwood timber plank
  ctx.translate(ss.cx, ss.cy);
  ctx.rotate(ss.angle);
  const woodG = ctx.createLinearGradient(0, -8, 0, 6);
  woodG.addColorStop(0, '#c28b52');
  woodG.addColorStop(1, '#8c5d32');
  ctx.fillStyle = woodG;
  ctx.beginPath();
  ctx.roundRect(-ss.length * 0.5, -7, ss.length, 13, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 36, 20, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Steel grip handles near both ends & center axle bolt
  ctx.fillStyle = '#e2e6ea';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Refined Flush Travertine Marble Floor Switch (replaces cartoon red arcade buttons!)
function drawPressureButton(ctx, btn) {
  ctx.save();
  const dep = btn.pressAnim * 5;
  // Recessed bronze floor bezel
  ctx.fillStyle = '#5c5a56';
  ctx.fillRect(btn.x - 3, btn.y - 3, btn.w + 6, 6);

  const isDuo = (btn.requiredWeight || 1) > 1;
  // Sunlit travertine slab with subtle architectural indicator strip
  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(btn.x, btn.y - 9 + dep, btn.w, 8 - dep * 0.4);
  ctx.fillStyle = btn.pressed ? '#4cb86e' : (isDuo ? '#d69738' : '#3277b0');
  ctx.fillRect(btn.x + 4, btn.y - 6 + dep, btn.w - 8, 3);

  // Subtle architectural double-dot ground engraving for 2-person plates (no cartoon bubble!)
  if (isDuo && !btn.pressed) {
    const cx = btn.x + btn.w * 0.5;
    ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.beginPath();
    ctx.arc(cx - 8, btn.y - 22, 4, 0, Math.PI * 2);
    ctx.arc(cx + 8, btn.y - 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(138, 92, 34, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

// Authentic Modernist Wood & Brushed-Steel Brise-Soleil Architectural Sliding Gate
function drawGate(ctx, g) {
  ctx.save();
  const visibleH = g.h * (1 - g.openRatio);
  // Top anodized aluminum header track
  ctx.fillStyle = g.openRatio > 0.5 ? '#4cb86e' : '#52606e';
  ctx.fillRect(g.x - 3, g.y - 7, g.w + 6, 7);

  if (visibleH <= 2) {
    ctx.restore();
    return;
  }

  // Steel frame + horizontal Brazilian wood brise-soleil louvers
  ctx.fillStyle = 'rgba(64, 78, 92, 0.85)';
  ctx.fillRect(g.x, g.y, g.w, visibleH);
  ctx.fillStyle = '#c2905b';
  for (let y = g.y + 6; y < g.y + visibleH - 4; y += 12) {
    ctx.fillRect(g.x + 3, y, g.w - 6, 6);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(g.x, g.y, g.w, visibleH);
  ctx.restore();
}

// Pushable Travertine & Athos Bulcão Architectural Cube
function drawCrate(ctx, cr) {
  ctx.save();
  const cg = ctx.createLinearGradient(cr.x, cr.y, cr.x + cr.w, cr.y + cr.h);
  cg.addColorStop(0, '#f5efe2');
  cg.addColorStop(1, '#d6ccb8');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(72, 62, 52, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Subtle Athos Bulcão ceramic inlay
  ctx.fillStyle = '#2468a6';
  ctx.beginPath();
  ctx.moveTo(cr.x + 7, cr.y + 7);
  ctx.lineTo(cr.x + cr.w - 7, cr.y + 7);
  ctx.lineTo(cr.x + 7, cr.y + cr.h - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#deb026';
  ctx.beginPath();
  ctx.arc(cr.x + cr.w - 14, cr.y + cr.h - 14, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Grounded Timber & Rubberized Park Spring-Board Deck (replaces circus red trampoline!)
function drawTrampoline(ctx, tr) {
  ctx.save();
  const squash = (tr.bounceAnim || 0) * 6;
  // Brushed steel spring-leaf supports anchored to sidewalk
  ctx.strokeStyle = '#73808c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(tr.x + 8, tr.y + 20);
  ctx.quadraticCurveTo(tr.x + 14, tr.y + 10 + squash, tr.x + 18, tr.y + 5 + squash);
  ctx.moveTo(tr.x + tr.w - 8, tr.y + 20);
  ctx.quadraticCurveTo(tr.x + tr.w - 14, tr.y + 10 + squash, tr.x + tr.w - 18, tr.y + 5 + squash);
  ctx.stroke();

  // Warm timber + terracotta rubberized park deck pad
  ctx.fillStyle = '#b5563c';
  ctx.beginPath();
  ctx.roundRect(tr.x, tr.y + squash, tr.w, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#f2e8d5';
  ctx.fillRect(tr.x + 10, tr.y + 2 + squash, tr.w - 20, 2.5);
  ctx.restore();
}

function drawFountain(ctx, f, time) {
  ctx.save();
  const jetTop = f.y - f.height;
  const grad = ctx.createLinearGradient(f.x, f.y, f.x, jetTop);
  grad.addColorStop(0, 'rgba(155, 224, 248, 0.78)');
  grad.addColorStop(0.7, 'rgba(220, 246, 255, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
  ctx.fillStyle = grad;

  const wobble = Math.sin(time * 8.5 + f.x) * 2.5;
  ctx.beginPath();
  ctx.moveTo(f.x + 8, f.y);
  ctx.quadraticCurveTo(f.x + 2 + wobble, f.y - f.height * 0.5, f.x + 4, jetTop + 8);
  ctx.lineTo(f.x + f.w - 4, jetTop + 8);
  ctx.quadraticCurveTo(f.x + f.w - 2 - wobble, f.y - f.height * 0.5, f.x + f.w - 8, f.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let i = 0; i < 6; i++) {
    const p = ((time * 1.7 + i * 0.17) % 1);
    const dy = f.y - p * f.height;
    const dx = f.x + f.w * 0.5 + Math.sin(time * 6 + i * 2.1) * (f.w * 0.3);
    ctx.beginPath();
    ctx.arc(dx, dy, 3.0 * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // Granite fountain basin nozzle
  ctx.fillStyle = '#c5cdd4';
  ctx.fillRect(f.x - 4, f.y - 6, f.w + 8, 9);
  ctx.restore();
}

// Natural Pontão do Lago Sul Wooden Floating Pier Deck
function drawBuoy(ctx, b) {
  ctx.save();
  const deckG = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  deckG.addColorStop(0, '#c7965c');
  deckG.addColorStop(1, '#8c6135');
  ctx.fillStyle = deckG;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h - 2, 3);
  ctx.fill();
  // Wood plank joints
  ctx.strokeStyle = 'rgba(66, 42, 20, 0.32)';
  ctx.lineWidth = 1;
  for (let px = b.x + 18; px < b.x + b.w - 6; px += 18) {
    ctx.beginPath();
    ctx.moveTo(px, b.y + 1);
    ctx.lineTo(px, b.y + b.h - 3);
    ctx.stroke();
  }
  // White marine pontoons underneath
  ctx.fillStyle = '#e6ecef';
  ctx.beginPath();
  ctx.roundRect(b.x + 8, b.y + b.h - 5, 22, 7, 3);
  ctx.roundRect(b.x + b.w - 30, b.y + b.h - 5, 22, 7, 3);
  ctx.fill();
  ctx.restore();
}

function drawWaterPool(ctx, w, pal, time, drawH = w.h) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, w.y, 0, w.y + drawH);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(1, pal.waterBot);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.85;

  ctx.beginPath();
  ctx.moveTo(w.x, w.y + drawH);
  ctx.lineTo(w.x, w.y + 4);
  for (let x = w.x; x <= w.x + w.w; x += 16) {
    const wave = Math.sin(x * 0.055 + time * 3.0) * 2.2;
    ctx.lineTo(x, w.y + 4 + wave);
  }
  ctx.lineTo(w.x + w.w, w.y + drawH);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = w.x; x <= w.x + w.w; x += 16) {
    const wave = Math.sin(x * 0.055 + time * 3.0) * 2.2;
    if (x === w.x) ctx.moveTo(x, w.y + 4 + wave);
    else ctx.lineTo(x, w.y + 4 + wave);
  }
  ctx.stroke();
  ctx.restore();
}

function drawBlossomCollectible(ctx, x, y, pink, time) {
  ctx.save();
  const bob = Math.sin(time * 3.2 + x * 0.04) * 3.8;
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 1.8 + x) * 0.14);

  // Pale rim and dark keyline keep pickups legible over patterned tiles.
  ctx.fillStyle = pink ? '#ff9acf66' : '#fff28b66';
  dot(ctx,0,0,16+Math.sin(time*4+x));
  ctx.fillStyle = '#713755';
  dot(ctx,0,1,12.5);
  ctx.fillStyle = '#fff8d2';
  dot(ctx,0,0,12);
  for (let i=0; i<5; i++) {
    ctx.rotate(Math.PI*2/5);
    ctx.fillStyle = pink ? '#e12a86' : '#f57b0a';
    dot(ctx,0,-6,4.8);
    ctx.fillStyle = pink ? '#ff83cd' : '#ffd62e';
    dot(ctx,0,-7,3.8);
  }
  ctx.fillStyle = '#fffefa';
  dot(ctx,0,0,3.4);
  const gleam = 2.8 + Math.sin(time*5+x)*2.5;
  ctx.translate(9,-10);
  ctx.scale(gleam,gleam);
  ctx.fill(new Path2D('M0 -1.5 L.25 -.25 L1 0 L.25 .25 L0 1.5 L-.25 .25 L-1 0 L-.25 -.25Z'));
  ctx.restore();
}

function drawWatermelonCollectible(ctx, x, y, time) {
  ctx.save();
  const bob = Math.sin(time * 3.0 + x * 0.03) * 4;
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#4e9147';
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -2, 12.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e05856';
  ctx.beginPath();
  ctx.arc(0, -2, 9.6, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3b271e';
  ctx.fillRect(-3.8, 1, 1.6, 2.2);
  ctx.fillRect(0, 2.4, 1.6, 2.2);
  ctx.fillRect(3.8, 1, 1.6, 2.2);
  ctx.restore();
}

function drawSushiCollectible(ctx, x, y, time) {
  ctx.save();
  const bob = Math.sin(time * 3.0 + x * 0.03) * 4;
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f8f6f2';
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 7, 13.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const ox of [-5.2, 5.2]) {
    ctx.fillStyle = '#2d3735';
    ctx.beginPath();
    ctx.roundRect(ox - 4.2, -4, 8.4, 9.5, 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ox, -3.5, 4.0, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8744a';
    ctx.beginPath();
    ctx.arc(ox, -3.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Grounded Architectural Brasília Monument Finish Plaque & Subtle Sunbeam
function drawStageGoal(ctx, goal, time) {
  ctx.save();
  const cx = goal.x + goal.w * 0.5;
  const baseY = goal.y + goal.h;

  // Soft warm natural sunlit arrival halo (restrained & poetic!)
  const glow = 0.65 + 0.25 * Math.sin(time * 2.5);
  const rad = ctx.createRadialGradient(cx, baseY - 52, 8, cx, baseY - 52, 72);
  rad.addColorStop(0, `rgba(255, 240, 180, ${0.26 * glow})`);
  rad.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, baseY - 52, 72, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted white concrete Niemeyer curved arrival arch
  ctx.strokeStyle = 'rgba(130, 142, 156, 0.35)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 39, baseY);
  ctx.quadraticCurveTo(cx - 35, baseY - 94, cx + 2, baseY - 100);
  ctx.quadraticCurveTo(cx + 39, baseY - 94, cx + 43, baseY);
  ctx.stroke();

  ctx.strokeStyle = '#fcfdfd';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(cx - 41, baseY);
  ctx.quadraticCurveTo(cx - 37, baseY - 96, cx, baseY - 102);
  ctx.quadraticCurveTo(cx + 37, baseY - 96, cx + 41, baseY);
  ctx.stroke();

  // Clean Brasília dark-granite & white architectural monument plaque
  ctx.fillStyle = '#253547';
  ctx.strokeStyle = '#e8e2d5';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 48, baseY - 124, 96, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(goal.label || 'CHEGADA', cx, baseY - 109.5);
  ctx.restore();
}

// ============================================================================
// CHECKPOINTS, NATURALISTIC CAPYBARAS & REALISTIC BRASÍLIA THREATS
// ============================================================================

function drawCheckpoint(ctx, cp, time) {
  ctx.save();
  ctx.translate(cp.x, cp.y);

  // Minimalist white concrete Brasília sector totem
  ctx.fillStyle = '#ece9e1';
  ctx.beginPath();
  ctx.roundRect(-7, -64, 14, 64, [3, 3, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#d1cbc0';
  ctx.fillRect(3, -64, 4, 64);

  // Athos Bulcão glazed ceramic accent band
  ctx.fillStyle = cp.activated ? '#3aa862' : '#1f64a3';
  ctx.fillRect(-5, -42, 10, 12);
  ctx.fillStyle = '#deb026';
  ctx.beginPath();
  ctx.moveTo(-5, -42);
  ctx.lineTo(5, -42);
  ctx.lineTo(-5, -30);
  ctx.closePath();
  ctx.fill();

  // Warm architectural beacon light atop the totem when passed
  const pulse = cp.activated ? 0.8 + 0.2 * Math.sin(time * 5) : 0.25;
  ctx.fillStyle = cp.activated ? `rgba(245, 200, 66, ${pulse})` : 'rgba(155, 168, 180, 0.5)';
  ctx.beginPath();
  ctx.arc(0, -68, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFriendlyCapybara(ctx, cap, time) {
  ctx.save();
  const squash = (cap.bounceAnim || 0) * 5;
  const cx = cap.x + cap.w * 0.5;
  const baseY = cap.y + cap.h;
  ctx.translate(cx, baseY);
  ctx.scale(1 + squash * 0.02, 1 - squash * 0.025);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(40, 28, 18, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Naturalistic shaded warm-brown capybara coat
  const furG = ctx.createRadialGradient(-4, -18, 4, -2, -13, 26);
  furG.addColorStop(0, '#ad7f5a');
  furG.addColorStop(0.7, '#8c6040');
  furG.addColorStop(1, '#6e492e');
  ctx.fillStyle = furG;
  ctx.beginPath();
  ctx.ellipse(-2, -13, 25, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#82583a';
  ctx.beginPath();
  ctx.roundRect(14, -26, 17, 13.5, 5);
  ctx.fill();

  ctx.fillStyle = '#6b452c';
  ctx.beginPath();
  ctx.arc(17, -26, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Peaceful real capybara expression
  ctx.strokeStyle = '#362216';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(22, -21.5);
  ctx.lineTo(26.5, -21.5);
  ctx.stroke();
  ctx.fillStyle = '#362216';
  ctx.beginPath();
  ctx.arc(29.5, -20, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Subtle fallen golden Ipê petal resting on its head
  const bob = Math.sin(time * 2.5 + cap.x) * 0.6;
  ctx.fillStyle = '#f2bf1d';
  ctx.beginPath();
  ctx.ellipse(21, -28 + bob, 3.8, 2.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// REALISTIC THREAT 1: Quero-Quero (Vanellus chilensis — iconic Brasília territorial grass bird!)
function drawQueroQuero(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const footY = th.y + th.h;
  ctx.translate(cx, footY);

  const stunned = th.stunTimer > 0;
  if (stunned) {
    ctx.globalAlpha = 0.55;
    ctx.scale(th.dir, 0.72);
  } else {
    ctx.scale(th.dir, 1);
  }

  // Slender rose-red lapwing legs striding briskly
  const stride = stunned ? 0 : Math.sin(th.anim) * 5;
  ctx.strokeStyle = '#c4545c';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(-4 - stride, 0);
  ctx.moveTo(4, -12);
  ctx.lineTo(4 + stride, 0);
  ctx.stroke();

  // White belly & crisp dove-grey plumage
  ctx.fillStyle = '#f5f5f2';
  ctx.beginPath();
  ctx.ellipse(0, -18, 15.5, 9.8, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Olive-taupe wing (spreads defensively when rushing!)
  const flap = th.alert && !stunned ? Math.sin(time * 22) * 7 : Math.sin(th.anim * 0.5) * 1.4;
  ctx.fillStyle = '#8a8275';
  ctx.beginPath();
  ctx.ellipse(-4, -20 - flap * 0.35, 13.5, 6.0, -0.22 - flap * 0.04, 0, Math.PI * 2);
  ctx.fill();
  // Dark wingtip & subtle white wingbar
  ctx.fillStyle = '#2d2f33';
  ctx.beginPath();
  ctx.ellipse(-12, -18 - flap * 0.25, 5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Signature black Quero-Quero chest bib
  ctx.fillStyle = '#242529';
  ctx.beginPath();
  ctx.ellipse(8, -17, 6.2, 7.6, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head & slender black rear crest
  ctx.fillStyle = '#bfbab2';
  ctx.beginPath();
  ctx.arc(11, -27.5, 7.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#242529';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(7, -32.5);
  ctx.lineTo(-4, -38.5);
  ctx.moveTo(6, -30.5);
  ctx.lineTo(-2.5, -33.5);
  ctx.stroke();

  // Pink-red black-tipped beak & keen red iris
  ctx.fillStyle = '#cf524a';
  ctx.beginPath();
  ctx.moveTo(16.5, -28.5);
  ctx.lineTo(24.5, -26.5);
  ctx.lineTo(16.5, -24.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#242529';
  ctx.fillRect(21.5, -27.2, 3, 1.5);

  ctx.fillStyle = '#c43b35';
  ctx.beginPath();
  ctx.arc(13.5, -28.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  if (stunned) {
    ctx.scale(th.dir, 1);
    ctx.fillStyle = 'rgba(255, 232, 130, 0.9)';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ ✦', Math.sin(time * 8) * 4, -42);
  }
  ctx.restore();
}

// REALISTIC THREAT 2: Redemoinho de Terra Vermelha (Dry-season Brasília atmospheric dust vortex!)
function drawCerradoWhirlwind(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const footY = th.y + th.h;
  ctx.translate(cx, footY);

  const stunned = th.stunTimer > 0;
  if (stunned) {
    ctx.globalAlpha = 0.28;
    ctx.scale(1.15, 0.35);
  }

  // Translucent painterly terracotta dust column gradient
  const coneG = ctx.createLinearGradient(0, 0, 0, -th.h);
  coneG.addColorStop(0, 'rgba(166, 78, 48, 0.48)');
  coneG.addColorStop(0.55, 'rgba(196, 114, 78, 0.32)');
  coneG.addColorStop(1, 'rgba(218, 152, 116, 0.06)');
  ctx.fillStyle = coneG;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-18, -th.h * 0.5, -22, -th.h);
  ctx.lineTo(22, -th.h);
  ctx.quadraticCurveTo(18, -th.h * 0.5, 6, 0);
  ctx.closePath();
  ctx.fill();

  // Soft swirling wind ribbon lines
  ctx.strokeStyle = 'rgba(222, 158, 120, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const ry = -t * (th.h - 6);
    const rx = 6 + t * 15;
    const wob = Math.sin(time * 11 + i * 1.6) * (2.5 + t * 3.5);
    ctx.beginPath();
    ctx.ellipse(wob, ry, rx, 3.8, 0, 0.1 * Math.PI, 1.65 * Math.PI);
    ctx.stroke();
  }

  // Dry Cerrado leaves & red dust motes spiraling upward
  ctx.fillStyle = '#c98838';
  for (let k = 0; k < 5; k++) {
    const a = time * 7.5 + k * 1.4;
    const ox = Math.cos(a) * (10 + k * 2.5);
    const oy = -10 - k * 9 + Math.sin(a * 1.4) * 2.5;
    ctx.beginPath();
    ctx.ellipse(ox, oy, 3.0, 1.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// REALISTIC THREAT 3: Pulsing Esplanada / Parque Lawn Sprinkler Spray Jet (replaces floating cartoon pequis!)
function drawLawnSprinklerHazard(ctx, th, time) {
  ctx.save();
  const cx = th.x + th.w * 0.5;
  const cy = th.y + th.h * 0.5;
  const stunned = th.stunTimer > 0;

  if (stunned) {
    ctx.globalAlpha = 0.35;
  }

  // Crisp translucent high-pressure water spray burst with shimmering mist ring
  const rad = ctx.createRadialGradient(cx, cy, 2, cx, cy, th.w * 0.65);
  rad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  rad.addColorStop(0.45, 'rgba(130, 206, 240, 0.72)');
  rad.addColorStop(1, 'rgba(130, 206, 240, 0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, cy, th.w * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Directional brass sprinkler spray droplets radiating cleanly
  ctx.strokeStyle = 'rgba(224, 246, 255, 0.85)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  const rays = 8;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + (stunned ? 0 : time * 4.2);
    const r0 = 5;
    const r1 = th.w * 0.48 + Math.sin(time * 12 + i) * 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Brass rotary sprinkler core
  ctx.fillStyle = '#c49b4d';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c4b2c';
  ctx.beginPath();
  ctx.arc(cx, cy, 2.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// BOY'S SUMMONED HELPER AXOLOTL SQUAD (Faithful to his plush!)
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
  if (ax.life < 1.0 && Math.floor(time * 14) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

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
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';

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

  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.roundRect(-8.5, -3.5, 13, 9, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.dark;
  ctx.fillRect(-8, 2.8, 12, 2.2);

  const step = Math.sin(ax.anim) * 2.2;
  ctx.fillStyle = pal.mid;
  ctx.fillRect(-7 + step, 5, 3, 4);
  ctx.strokeRect(-7 + step, 5, 3, 4);
  ctx.fillRect(0.5 - step, 5, 3, 4);
  ctx.strokeRect(0.5 - step, 5, 3, 4);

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

  ctx.fillStyle = pal.top;
  ctx.beginPath();
  ctx.roundRect(-0.5, -9.5, 12.6, 10.8, 1.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#332040';
  ctx.fillRect(3.0, -5.2, 2.2, 2.2);
  ctx.fillRect(8.8, -5.2, 2.2, 2.2);
  ctx.fillStyle = '#dda6e3';
  ctx.fillRect(5.6, -4.3, 2.8, 1.5);
  ctx.restore();
}
