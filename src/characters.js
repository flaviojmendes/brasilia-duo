// Storybook-illustrated Canvas 2D renderer for The Little Girl & The Little Boy
// Faithfully modeled after both character style sheets

const INK = '#3b271e';

export function drawCharacter(ctx, char, isLeader, time) {
  const cx = char.x + char.w * 0.5;
  const footY = char.y + char.h;

  ctx.save();

  // Soft ground shadow
  if (char.onGround) {
    ctx.fillStyle = 'rgba(42, 28, 18, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1, 16 * char.scaleX, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Active-player subtle sunlit indicator ring & soft chevron
  if (isLeader) {
    const pulse = 1 + Math.sin(time * 5.2) * 0.08;
    ctx.save();
    ctx.strokeStyle = char.id === 'girl' ? 'rgba(244, 196, 62, 0.92)' : 'rgba(72, 168, 178, 0.92)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1, 20 * pulse, 5.5 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Small floating pointer chevron above leader's head
    const arrowY = char.y - 18 + Math.sin(time * 6) * 3;
    ctx.fillStyle = char.id === 'girl' ? '#f5b82e' : '#3a9ca6';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, arrowY + 7);
    ctx.lineTo(cx - 6, arrowY - 1);
    ctx.lineTo(cx + 6, arrowY - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Transform around feet for squash & stretch, facing flip, and gentle run lean
  ctx.translate(cx, footY);
  const speedRatio = Math.min(1, Math.abs(char.vx) / 310);
  const lean = (char.vx / 340) * 0.11;
  ctx.rotate(lean);
  ctx.scale(char.facing * char.scaleX, char.scaleY);

  // Subtle breathing bob when idle
  const breath = char.onGround && speedRatio < 0.1 ? Math.sin(time * 3.4 + (char.id === 'girl' ? 0 : 1.5)) * 1.1 : 0;
  ctx.translate(0, breath);

  if (char.id === 'girl') {
    drawLittleGirl(ctx, char, time, speedRatio);
  } else {
    drawLittleBoy(ctx, char, time, speedRatio);
  }

  ctx.restore();
}

function drawLittleGirl(ctx, char, time, speedRatio) {
  const skin = '#e3ae88';
  const skinShadow = '#ce936b';
  const dress = '#faf0c8';
  const dressShade = '#e5d196';
  const hair = '#553a2a';
  const hairHi = '#73523d';

  const swing = char.onGround ? Math.sin(char.runCycle) * speedRatio : (char.vy < 0 ? 0.8 : -0.45);
  const ridingTrike = char.tricycleTimer > 0;

  // Optional Red Tricycle behind/around her during Turbo Dash!
  if (ridingTrike) {
    drawRedTricycleBack(ctx, time);
  }

  // Back arm
  ctx.save();
  ctx.translate(-3, -30);
  ctx.rotate(ridingTrike ? -0.95 : -swing * 0.75 - 0.1);
  drawArm(ctx, skin, 0, 0, 12, 5.2);
  ctx.restore();

  // Back leg (barefoot)
  ctx.save();
  ctx.translate(-3, -15);
  ctx.rotate(ridingTrike ? Math.sin(time * 24) * 0.5 - 0.5 : -swing * 0.85);
  drawBarefootLeg(ctx, skinShadow, 0, 0, 13);
  ctx.restore();

  // Front leg (barefoot)
  ctx.save();
  ctx.translate(3, -15);
  ctx.rotate(ridingTrike ? -Math.sin(time * 24) * 0.5 - 0.5 : swing * 0.85);
  drawBarefootLeg(ctx, skin, 0, 0, 13);
  ctx.restore();

  // Cream Butter-Yellow Sleeveless Sundress (flares smoothly with motion & sway!)
  const flutter = char.sway * 5 + Math.sin(time * 7 + char.runCycle) * speedRatio * 2.2;
  ctx.save();
  ctx.fillStyle = dress;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(6, -34);
  ctx.quadraticCurveTo(11, -24, 14 + flutter * 0.4, -12);
  // Wavy skirt hem
  ctx.quadraticCurveTo(7 + flutter * 0.3, -9.5, 0 + flutter * 0.2, -11.5);
  ctx.quadraticCurveTo(-7 + flutter * 0.4, -9.5, -14 + flutter * 0.7, -12.5);
  ctx.quadraticCurveTo(-10, -24, -6, -34);
  ctx.closePath();
  ctx.fill();

  // Soft dress fold shading
  ctx.fillStyle = dressShade;
  ctx.beginPath();
  ctx.moveTo(-2, -26);
  ctx.quadraticCurveTo(-5, -18, -8 + flutter * 0.4, -11.5);
  ctx.lineTo(-3 + flutter * 0.3, -11.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thin shoulder straps
  ctx.fillStyle = dress;
  ctx.fillRect(-5.5, -36.5, 3, 4);
  ctx.strokeRect(-5.5, -36.5, 3, 4);
  ctx.fillRect(2.5, -36.5, 3, 4);
  ctx.strokeRect(2.5, -36.5, 3, 4);
  ctx.restore();

  // Front arm
  ctx.save();
  ctx.translate(3, -30);
  ctx.rotate(ridingTrike ? -0.95 : swing * 0.8 + 0.15);
  drawArm(ctx, skin, 0, 0, 12, 5.2);
  ctx.restore();

  if (ridingTrike) {
    drawRedTricycleFront(ctx, time);
  }

  // Head & Expressive Face
  ctx.save();
  ctx.translate(1, -44);
  ctx.rotate(char.sway * 0.06);

  // Back choppy dark brown hair mass
  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(-1, -1, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing back hair tufts (sway with movement!)
  const hairSway = char.sway * 4.5;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.quadraticCurveTo(-17 + hairSway, 2, -14 + hairSway, 8);
  ctx.quadraticCurveTo(-9, 7, -7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(-6.5, 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Round warm face
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 10.8, 10.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheek blush
  ctx.fillStyle = 'rgba(224, 120, 104, 0.42)';
  ctx.beginPath();
  ctx.ellipse(5.5, 4.2, 3.1, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2.5, 4.2, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressions (directly inspired by her style sheet!)
  drawFaceFeatures(ctx, char, 'girl');

  // Top dark brown choppy bangs & cowlick
  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, -2);
  ctx.quadraticCurveTo(-10, -13, 1, -13.5);
  ctx.quadraticCurveTo(11, -13, 12, -3);
  // Choppy bangs across forehead
  ctx.lineTo(9.5, -5.5);
  ctx.lineTo(7, -1.5);
  ctx.lineTo(4.5, -5);
  ctx.lineTo(1.5, -1.2);
  ctx.lineTo(-1.5, -5.2);
  ctx.lineTo(-4.8, -1.5);
  ctx.lineTo(-7.5, -4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top hair highlight & energetic stray tuft
  ctx.fillStyle = hairHi;
  ctx.beginPath();
  ctx.ellipse(0, -9.2, 5.2, 2, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(-4, -12.5);
  ctx.quadraticCurveTo(-8 + hairSway * 0.6, -17, -1 + hairSway * 0.3, -14.5);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawRedTricycleBack(ctx, time) {
  ctx.save();
  const spin = time * 18;
  // Rear wheel
  drawWheel(ctx, -14, -7, 7, spin);
  // Red frame
  ctx.strokeStyle = '#c93832';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -7);
  ctx.lineTo(-2, -16);
  ctx.lineTo(13, -12);
  ctx.stroke();
  ctx.restore();
}

function drawRedTricycleFront(ctx, time) {
  ctx.save();
  const spin = time * 18;
  // Big front wheel
  drawWheel(ctx, 15, -10, 10, spin);
  // Fork & red stem
  ctx.strokeStyle = '#c93832';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15, -10);
  ctx.lineTo(11, -26);
  ctx.stroke();
  // Silver handlebars
  ctx.strokeStyle = '#d8dde3';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(11, -26);
  ctx.lineTo(7, -27);
  ctx.stroke();
  ctx.restore();
}

function drawWheel(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e7edf2';
  ctx.strokeStyle = '#2d3138';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Spokes
  ctx.strokeStyle = '#8b95a2';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * -r * 0.8, Math.sin(a) * -r * 0.8);
    ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLittleBoy(ctx, char, time, speedRatio) {
  const skin = '#f2c8a7';
  const hair = '#b08a5c';
  const hairHi = '#d1ac7c';
  const navy = '#36465e';
  const teal = '#458386';
  const orange = '#e88c38';
  const pants = '#383d47';
  const sneaker = '#3f577d';

  const swing = char.onGround ? Math.sin(char.runCycle) * speedRatio : (char.vy < 0 ? 0.72 : -0.35);

  // Back arm (navy sleeve)
  ctx.save();
  ctx.translate(-4, -30);
  ctx.rotate(char.glideActive ? -2.4 : -swing * 0.7 - 0.15);
  drawJacketArm(ctx, navy, skin, 0, 0, 12);
  ctx.restore();

  // Back leg (charcoal pants + navy/orange sneaker)
  ctx.save();
  ctx.translate(-3.5, -16);
  ctx.rotate(-swing * 0.82);
  drawBoyLeg(ctx, '#2d313a', sneaker, orange, 0, 0, 14);
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(3.5, -16);
  ctx.rotate(swing * 0.82);
  drawBoyLeg(ctx, pants, sneaker, orange, 0, 0, 14);
  ctx.restore();

  // Two-tone Zip-Up Jacket (Upper Navy, Lower Teal, Orange Zipper)
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';

  // Jacket silhouette
  ctx.beginPath();
  ctx.roundRect(-9.5, -35, 19, 21, 5);
  ctx.fillStyle = navy;
  ctx.fill();

  // Lower teal panel clipped inside jacket
  ctx.save();
  ctx.clip();
  ctx.fillStyle = teal;
  ctx.fillRect(-10, -24.5, 20, 12);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-10, -24.5);
  ctx.lineTo(10, -24.5);
  ctx.stroke();
  ctx.restore();

  // Jacket outer outline
  ctx.beginPath();
  ctx.roundRect(-9.5, -35, 19, 21, 5);
  ctx.stroke();

  // Orange center zipper line & little collar trim
  ctx.strokeStyle = orange;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(3, -34.5);
  ctx.lineTo(3, -14.5);
  ctx.stroke();

  // Small white tee collar peek
  ctx.fillStyle = '#f5f1e6';
  ctx.beginPath();
  ctx.moveTo(-1, -35);
  ctx.lineTo(5.5, -35);
  ctx.lineTo(3, -31);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Blocky Blue Axolotl Plush Toy!!
  // When gliding, he holds it joyfully overhead like a playful kite; otherwise snug under his front arm!
  ctx.save();
  if (char.glideActive) {
    const bob = Math.sin(time * 14) * 2.5;
    ctx.translate(4, -62 + bob);
    ctx.rotate(-0.15 + char.sway * 0.12);
    drawAxolotlPlush(ctx, 1.05, time);
  } else {
    const bounce = Math.sin(char.runCycle * 2) * speedRatio * 1.8;
    ctx.translate(7.5, -21 + bounce);
    ctx.rotate(-0.2 + char.sway * 0.18 + swing * 0.15);
    drawAxolotlPlush(ctx, 0.85, time);
  }
  ctx.restore();

  // Front arm (hugging/holding the axolotl or reaching up when gliding)
  ctx.save();
  ctx.translate(2.5, -30);
  ctx.rotate(char.glideActive ? -2.55 : (swing * 0.35 - 0.45));
  drawJacketArm(ctx, navy, skin, 0, 0, 11.5);
  ctx.restore();

  // Head & Expressive Face
  ctx.save();
  ctx.translate(1, -44);
  ctx.rotate(char.sway * 0.05);

  // Back sandy brown hair
  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(-1, -2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ear
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(-6.5, 2, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 10.6, 10.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks + tiny playful freckles
  ctx.fillStyle = 'rgba(232, 146, 128, 0.42)';
  ctx.beginPath();
  ctx.ellipse(5.5, 4.2, 3, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2.5, 4.2, 2.2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  drawFaceFeatures(ctx, char, 'boy');

  // Tousled sandy light-brown hair & playful tufts
  const hSway = char.sway * 3.5;
  ctx.fillStyle = hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, -1);
  ctx.quadraticCurveTo(-11, -13, 0, -14);
  // Tousled cowlick peaks on top
  ctx.lineTo(2 + hSway * 0.4, -17);
  ctx.lineTo(5, -13.5);
  ctx.quadraticCurveTo(12, -12, 12, -3);
  // Swept bangs
  ctx.lineTo(9, -5.5);
  ctx.lineTo(6.5, -2.5);
  ctx.lineTo(3, -6);
  ctx.lineTo(-0.5, -2.5);
  ctx.lineTo(-4.5, -5.5);
  ctx.lineTo(-8, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm blonde highlight swoosh
  ctx.fillStyle = hairHi;
  ctx.beginPath();
  ctx.ellipse(1, -9.5, 5.5, 2.1, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAxolotlPlush(ctx, scale, time) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  const bodyBlue = '#8697dd';
  const lightBlue = '#aab8ef';
  const gillOrange = '#ec8e35';

  // Stepped blocky tail wagging slightly
  const wag = Math.sin(time * 9) * 1.4;
  ctx.fillStyle = bodyBlue;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(-16, -2 + wag);
  ctx.lineTo(-16, 4 + wag);
  ctx.lineTo(-12, 6 + wag);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Blocky body
  ctx.fillStyle = bodyBlue;
  ctx.beginPath();
  ctx.roundRect(-9, -3, 13, 9, 2);
  ctx.fill();
  ctx.stroke();

  // Little dangling blocky feet
  ctx.fillRect(-7, 5, 3, 4);
  ctx.strokeRect(-7, 5, 3, 4);
  ctx.fillRect(0, 5, 3, 4);
  ctx.strokeRect(0, 5, 3, 4);

  // Orange feathery gills (top & sides)
  ctx.fillStyle = gillOrange;
  const gillOffsets = [
    [-2, -9, -4, -12],
    [1, -10, 2, -13],
    [11, -7, 15, -9],
    [12, -3, 16, -3],
  ];
  for (const [x1, y1, x2, y2] of gillOffsets) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 + 1.5, y2 + 3);
    ctx.lineTo(x1, y1 + 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cube head
  ctx.fillStyle = lightBlue;
  ctx.beginPath();
  ctx.roundRect(0, -9, 13, 11, 2);
  ctx.fill();
  ctx.stroke();

  // Cute square pixel eyes & pink snout
  ctx.fillStyle = '#2c2235';
  ctx.fillRect(3.2, -5.2, 2.2, 2.2);
  ctx.fillRect(9.2, -5.2, 2.2, 2.2);
  ctx.fillStyle = '#cfa2d9';
  ctx.fillRect(5.8, -4.5, 2.8, 1.6);

  ctx.restore();
}

function drawFaceFeatures(ctx, char, who) {
  const expr = char.expression;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';

  // Eyes
  const eyeY = 0.5;
  const leftEyeX = 0.2;
  const rightEyeX = 6.8;

  if (char.isBlinking || expr === 'laugh') {
    // Happy curved laughing/blinking eyes
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 1.2, 2.3, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 1.2, 2.3, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    // Expressive dark brown/hazel eyes with white glint
    const eyeR = expr === 'surprised' ? 2.4 : 2.0;
    ctx.fillStyle = who === 'girl' ? '#362116' : '#4a4332';
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(rightEyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(leftEyeX + 0.6, eyeY - 0.7, 0.75, 0, Math.PI * 2);
    ctx.arc(rightEyeX + 0.6, eyeY - 0.7, 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows (determined squint vs raised surprised vs gentle)
  ctx.strokeStyle = who === 'girl' ? '#4a3122' : '#7a5d3b';
  ctx.lineWidth = 1.6;
  if (expr === 'determined') {
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 2.2, eyeY - 3.6);
    ctx.lineTo(leftEyeX + 2.2, eyeY - 2.2);
    ctx.moveTo(rightEyeX + 2.2, eyeY - 3.6);
    ctx.lineTo(rightEyeX - 2.2, eyeY - 2.2);
    ctx.stroke();
  } else if (expr === 'surprised') {
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY - 3.4, 2.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY - 3.4, 2.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  if (expr === 'laugh') {
    // Joyful open laugh!
    ctx.fillStyle = '#8e3836';
    ctx.beginPath();
    ctx.arc(3.6, 5.2, 3.4, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little white teeth peek
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1.4, 5.2, 4.4, 1.3);
  } else if (expr === 'surprised') {
    ctx.fillStyle = '#9e4743';
    ctx.beginPath();
    ctx.ellipse(3.6, 6.2, 2.1, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'determined') {
    ctx.beginPath();
    ctx.moveTo(1.2, 6.2);
    ctx.quadraticCurveTo(3.6, 5.4, 6.2, 6.1);
    ctx.stroke();
  } else {
    // Warm cheerful smile
    ctx.beginPath();
    ctx.arc(3.6, 4.6, 2.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawArm(ctx, skin, x, y, len, w) {
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y, w, len, w * 0.5);
  ctx.fill();
  ctx.stroke();
}

function drawJacketArm(ctx, sleeveColor, skin, x, y, len) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  // Sleeve
  ctx.fillStyle = sleeveColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.2, y, 6.4, len - 2, 3);
  ctx.fill();
  ctx.stroke();
  // Little hand
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y + len, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBarefootLeg(ctx, skin, x, y, len) {
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(x - 2.9, y, 5.8, len, 2.8);
  ctx.fill();
  ctx.stroke();
  // Bare foot
  ctx.beginPath();
  ctx.ellipse(x + 2, y + len, 4.6, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBoyLeg(ctx, pantsColor, sneakerColor, accentColor, x, y, len) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  // Pants leg
  ctx.fillStyle = pantsColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.4, y, 6.8, len - 2, 2.6);
  ctx.fill();
  ctx.stroke();
  // Sneaker
  ctx.fillStyle = sneakerColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.4, y + len - 3.5, 9.8, 5.2, 2.5);
  ctx.fill();
  ctx.stroke();
  // White sole
  ctx.fillStyle = '#f2f2ee';
  ctx.fillRect(x - 2.8, y + len + 0.3, 8.6, 1.5);
  // Orange stripe accent
  ctx.fillStyle = accentColor;
  ctx.fillRect(x + 1.2, y + len - 2.8, 2.3, 3.0);
}
