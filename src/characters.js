import { drawSheetCharacter } from "./poses.js?v=8";
// High-craft storybook Canvas 2D character renderer
// Faithfully modeled after both uploaded character style sheets:
// - The Little Girl: choppy layered dark brown bob, butter-cream strapped pleated sundress, barefoot, vintage red tricycle
// - The Little Boy: sandy tousled hair, navy/teal zip jacket with orange zip & chest patch, charcoal joggers, blue/orange sneakers, blocky blue axolotl plush with jagged orange gills

const INK = '#3b2419';

export function drawCharacter(ctx, char, isLeader, time) {
  const cx = char.x + char.w * 0.5;
  const footY = char.y + char.h;

  ctx.save();

  // Soft invulnerability blink right after a threat bump
  if (char.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }

  // Soft watercolor ground shadow
  if (char.onGround) {
    ctx.fillStyle = 'rgba(42, 26, 16, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1, 20 * char.scaleX, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle sunlit leader ring & floating chevron
  if (isLeader) {
    const pulse = 1 + Math.sin(time * 5.2) * 0.07;
    ctx.save();
    ctx.strokeStyle = char.id === 'girl' ? 'rgba(244, 192, 48, 0.94)' : 'rgba(66, 164, 170, 0.94)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1.5, 24 * pulse, 6.2 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    const arrowY = char.y - 45 + Math.sin(time * 6) * 3.2;
    ctx.fillStyle = char.id === 'girl' ? '#f5b82e' : '#3a9ca6';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, arrowY + 8);
    ctx.lineTo(cx - 6.5, arrowY - 1);
    ctx.lineTo(cx + 6.5, arrowY - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Transform around feet — 1.28x visual storybook scale for rich readable detail on desktop & mobile!
  ctx.translate(cx, footY);
  if (drawSheetCharacter(ctx, char, time)) {
    ctx.restore();
    return;
  }
  // Use the vector animation while the sheets load or if a download fails.
  const speedRatio = Math.min(1, Math.abs(char.vx) / 310);
  const lean = (char.vx / 340) * 0.1;
  ctx.rotate(lean);
  ctx.scale(char.facing * char.scaleX * 1.28, char.scaleY * 1.28);

  // Soft breathing bob when idle
  const breath = char.onGround && speedRatio < 0.1
    ? Math.sin(time * 3.3 + (char.id === 'girl' ? 0 : 1.5)) * 0.95
    : 0;
  ctx.translate(0, breath);

  if (char.id === 'girl') {
    drawLittleGirl(ctx, char, time, speedRatio);
  } else {
    drawLittleBoy(ctx, char, time, speedRatio);
  }

  ctx.restore();
}

// ============================================================================
// THE LITTLE GIRL
// ============================================================================
function drawLittleGirl(ctx, char, time, speedRatio) {
  const skinLight = '#ebb893';
  const skinMid = '#e1a77f';
  const skinShade = '#c98a62';
  const dressTop = '#fdf4d3';
  const dressMid = '#f6e7b8';
  const dressShade = '#dfc788';
  const hairDark = '#4a3122';
  const hairMid = '#5f412e';
  const hairHi = '#866047';

  const swing = char.onGround ? Math.sin(char.runCycle) * speedRatio : (char.vy < 0 ? 0.85 : -0.45);
  const ridingTrike = char.tricycleTimer > 0;

  if (ridingTrike) {
    drawVintageRedTricycleBack(ctx, time);
  }

  // Back arm
  ctx.save();
  ctx.translate(-4, -29);
  ctx.rotate(ridingTrike ? -0.98 : -swing * 0.82 - 0.12);
  drawGirlArm(ctx, skinShade, skinMid, 0, 0, 11.5);
  ctx.restore();

  // Back bare leg
  ctx.save();
  ctx.translate(-3.5, -14.5);
  ctx.rotate(ridingTrike ? Math.sin(time * 24) * 0.52 - 0.45 : -swing * 0.88);
  drawGirlBarefootLeg(ctx, skinShade, skinMid, 0, 0, 12.5);
  ctx.restore();

  // Front bare leg
  ctx.save();
  ctx.translate(3.5, -14.5);
  ctx.rotate(ridingTrike ? -Math.sin(time * 24) * 0.52 - 0.45 : swing * 0.88);
  drawGirlBarefootLeg(ctx, skinMid, skinLight, 0, 0, 12.5);
  ctx.restore();

  // Iconic Butter-Cream Pleated Sundress with square bodice & wide flat straps
  const flutter = char.sway * 5.2 + Math.sin(time * 7 + char.runCycle) * speedRatio * 2.1;
  ctx.save();
  const dressGrad = ctx.createLinearGradient(-12, -33, 12, -10);
  dressGrad.addColorStop(0, dressTop);
  dressGrad.addColorStop(0.65, dressMid);
  dressGrad.addColorStop(1, dressShade);

  ctx.fillStyle = dressGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.lineJoin = 'round';

  // Flared pleated skirt silhouette
  ctx.beginPath();
  ctx.moveTo(-6.5, -31.5);
  ctx.lineTo(6.5, -31.5);
  ctx.quadraticCurveTo(10.5, -24, 15.2 + flutter * 0.45, -11.5);
  // Soft undulating ruffled skirt hem
  ctx.quadraticCurveTo(10 + flutter * 0.35, -8.8, 5 + flutter * 0.25, -10.8);
  ctx.quadraticCurveTo(0 + flutter * 0.22, -8.5, -5 + flutter * 0.32, -10.8);
  ctx.quadraticCurveTo(-10.5 + flutter * 0.5, -8.8, -15.2 + flutter * 0.72, -11.8);
  ctx.quadraticCurveTo(-10.5, -24, -6.5, -31.5);
  ctx.closePath();
  ctx.fill();

  // Watercolor fabric pleat folds from empire waist
  ctx.fillStyle = 'rgba(205, 178, 114, 0.42)';
  ctx.beginPath();
  ctx.moveTo(-3.5, -25.5);
  ctx.lineTo(-9.5 + flutter * 0.48, -10.5);
  ctx.lineTo(-4.8 + flutter * 0.35, -10.4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2.5, -25.5);
  ctx.lineTo(6.5 + flutter * 0.3, -10.4);
  ctx.lineTo(10.5 + flutter * 0.36, -10.8);
  ctx.closePath();
  ctx.fill();

  // Delicate ink pleat creases & empire waist stitch
  ctx.strokeStyle = 'rgba(92, 62, 42, 0.45)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-7.2, -25.8);
  ctx.quadraticCurveTo(0, -24.5, 7.2, -25.8);
  ctx.moveTo(-2.5, -25.2);
  ctx.lineTo(-5.5 + flutter * 0.36, -11.2);
  ctx.moveTo(2.2, -25.2);
  ctx.lineTo(4.8 + flutter * 0.28, -11.2);
  ctx.stroke();

  // Re-stroke dress outline cleanly
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-6.5, -31.5);
  ctx.lineTo(6.5, -31.5);
  ctx.quadraticCurveTo(10.5, -24, 15.2 + flutter * 0.45, -11.5);
  ctx.quadraticCurveTo(10 + flutter * 0.35, -8.8, 5 + flutter * 0.25, -10.8);
  ctx.quadraticCurveTo(0 + flutter * 0.22, -8.5, -5 + flutter * 0.32, -10.8);
  ctx.quadraticCurveTo(-10.5 + flutter * 0.5, -8.8, -15.2 + flutter * 0.72, -11.8);
  ctx.quadraticCurveTo(-10.5, -24, -6.5, -31.5);
  ctx.closePath();
  ctx.stroke();

  // Square bodice neckline & wide flat shoulder straps (matching style sheet!)
  ctx.fillStyle = dressTop;
  ctx.fillRect(-6.2, -35.2, 3.2, 4.2);
  ctx.strokeRect(-6.2, -35.2, 3.2, 4.2);
  ctx.fillRect(3.0, -35.2, 3.2, 4.2);
  ctx.strokeRect(3.0, -35.2, 3.2, 4.2);

  // Soft neck/chest skin triangle visible above square neckline
  ctx.fillStyle = skinMid;
  ctx.fillRect(-2.8, -35.5, 5.6, 3.8);
  ctx.restore();

  // Front arm
  ctx.save();
  ctx.translate(3.5, -29);
  ctx.rotate(ridingTrike ? -0.96 : swing * 0.85 + 0.14);
  drawGirlArm(ctx, skinMid, skinLight, 0, 0, 11.5);
  ctx.restore();

  if (ridingTrike) {
    drawVintageRedTricycleFront(ctx, time);
  }

  // HEAD — faithful toddler proportions & messy feathery layered dark brown bob!
  ctx.save();
  ctx.translate(0.8, -44.2);
  ctx.rotate(char.sway * 0.055);
  const hSway = char.sway * 4.2;

  // Back feathery hair volume with outward-curling wisps
  ctx.fillStyle = hairDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.arc(-1.2, -1.5, 13.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic outward-flicked lower bob wisps behind jaw/neck!
  ctx.fillStyle = hairMid;
  ctx.beginPath();
  ctx.moveTo(-11.5, -4);
  ctx.quadraticCurveTo(-17.8 + hSway, 1.5, -16.2 + hSway, 7.2);
  ctx.quadraticCurveTo(-12.5 + hSway * 0.6, 5.5, -11.5 + hSway * 0.5, 9.4);
  ctx.quadraticCurveTo(-7.2, 8.2, -5.5, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute round ear peeking through hair
  ctx.fillStyle = skinMid;
  ctx.beginPath();
  ctx.ellipse(-6.8, 2.2, 3.1, 3.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft painterly face with chubby toddler cheeks
  const faceGrad = ctx.createRadialGradient(3.5, -1, 2, 1.5, 2, 13);
  faceGrad.addColorStop(0, skinLight);
  faceGrad.addColorStop(0.75, skinMid);
  faceGrad.addColorStop(1, skinShade);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(2.0, 2.0, 11.2, 10.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm watercolor rosy cheeks & tiny upturned button nose!
  ctx.fillStyle = 'rgba(222, 118, 102, 0.44)';
  ctx.beginPath();
  ctx.ellipse(6.8, 4.4, 3.2, 1.9, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2.8, 4.5, 2.6, 1.6, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Cute tiny button nose with soft peach highlight
  ctx.strokeStyle = '#9c6244';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(4.2, 3.0, 1.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Detailed expressive eyes, brows & mouth (matches sheet's 4 expression studies!)
  drawStorybookFace(ctx, char, 'girl');

  // Layered feathery top hair cap & wispy parted forehead bangs
  const hairGrad = ctx.createLinearGradient(0, -15, 0, 2);
  hairGrad.addColorStop(0, hairMid);
  hairGrad.addColorStop(1, hairDark);
  ctx.fillStyle = hairGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11.2, 0.5);
  ctx.quadraticCurveTo(-13.5, -11.5, -1.5, -14.2);
  ctx.quadraticCurveTo(10.5, -14.5, 13.0, -3.5);
  // Side cheek-framing wispy lock on right
  ctx.quadraticCurveTo(14.5 + hSway * 0.25, 2.5, 12.2 + hSway * 0.2, 5.2);
  ctx.quadraticCurveTo(11.4, 0.2, 10.4, -4.6);
  // Wispy choppy bangs across forehead (showing eyebrows cleanly!)
  ctx.lineTo(8.5, -6.4);
  ctx.lineTo(7.2, -2.6);
  ctx.lineTo(5.0, -6.5);
  ctx.lineTo(2.4, -2.5);
  ctx.lineTo(0.2, -6.8);
  ctx.lineTo(-2.6, -2.6);
  ctx.lineTo(-5.2, -6.0);
  ctx.lineTo(-7.6, -1.8);
  ctx.quadraticCurveTo(-9.5, -2.0, -11.2, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm chestnut brush highlights on crown
  ctx.fillStyle = hairHi;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.ellipse(-1.2, -9.8, 5.8, 2.1, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(5.5, -8.8, 2.6, 1.3, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Playful loose top hair strands sticking up (exact signature detail from her sheet!)
  ctx.fillStyle = hairMid;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(-4.8, -13.2);
  ctx.quadraticCurveTo(-9.5 + hSway * 0.6, -18.2, -1.5 + hSway * 0.35, -15.2);
  ctx.quadraticCurveTo(-4.5, -14.5, -4.8, -13.2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2.5, -13.8);
  ctx.quadraticCurveTo(6.5 + hSway * 0.3, -17.6, 8.8 + hSway * 0.3, -14.5);
  ctx.stroke();

  ctx.restore();
}

function drawVintageRedTricycleBack(ctx, time) {
  ctx.save();
  const spin = time * 19;
  drawDetailedWheel(ctx, -14.5, -6.8, 6.8, spin);
  ctx.strokeStyle = '#c73630';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14.5, -6.8);
  ctx.lineTo(-2.5, -16.5);
  ctx.lineTo(13, -12.5);
  ctx.stroke();
  // Little red saddle seat
  ctx.fillStyle = '#a82822';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(-2.5, -17.5, 5.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawVintageRedTricycleFront(ctx, time) {
  ctx.save();
  const spin = time * 19;
  drawDetailedWheel(ctx, 15.2, -9.8, 9.8, spin);
  ctx.strokeStyle = '#c73630';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15.2, -9.8);
  ctx.lineTo(10.8, -26.5);
  ctx.stroke();
  // Chrome handlebars with dark rubber grip
  ctx.strokeStyle = '#d7dde4';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(10.8, -26.5);
  ctx.lineTo(6.5, -27.4);
  ctx.stroke();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(7.4, -27.2);
  ctx.lineTo(5.2, -27.6);
  ctx.stroke();
  ctx.restore();
}

function drawDetailedWheel(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f0f3f7';
  ctx.strokeStyle = '#2d3036';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#8b95a2';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * -r * 0.78, Math.sin(a) * -r * 0.78);
    ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
    ctx.stroke();
  }
  ctx.fillStyle = '#c73630';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// THE LITTLE BOY (with Patagonia-style Navy/Teal Jacket & Blocky Blue Axolotl!)
// ============================================================================
function drawLittleBoy(ctx, char, time, speedRatio) {
  const skinLight = '#f7d5b8';
  const skinMid = '#efc3a1';
  const skinShade = '#d9a47f';
  const hairLight = '#d8b885';
  const hairMid = '#b38c5c';
  const hairDark = '#87653d';
  const navy = '#384860';
  const navyDark = '#29364a';
  const teal = '#478588';
  const tealDark = '#34686b';
  const orange = '#e68836';
  const pants = '#383d48';
  const sneaker = '#425b82';

  const swing = char.onGround ? Math.sin(char.runCycle) * speedRatio : (char.vy < 0 ? 0.76 : -0.35);

  // Back arm (slate navy sleeve + ribbed cuff + warm hand)
  const liftingPlush = char.summonTimer > 0;
  ctx.save();
  ctx.translate(-4.5, -29.5);
  ctx.rotate(liftingPlush ? -2.35 : -swing * 0.74 - 0.14);
  drawBoyJacketArm(ctx, navyDark, skinMid, 0, 0, 12);
  ctx.restore();

  // Back cuffed jogger leg + blue/orange sneaker
  ctx.save();
  ctx.translate(-3.6, -15.5);
  ctx.rotate(-swing * 0.85);
  drawBoyLegDetailed(ctx, '#2b303a', sneaker, orange, 0, 0, 13.5);
  ctx.restore();

  // Front cuffed jogger leg + blue/orange sneaker
  ctx.save();
  ctx.translate(3.6, -15.5);
  ctx.rotate(swing * 0.85);
  drawBoyLegDetailed(ctx, pants, sneaker, orange, 0, 0, 13.5);
  ctx.restore();

  // Iconic Two-Tone Zip-Up Fleece Jacket (Upper Navy, Lower Sea-Teal, Orange Zipper & Chest Patch!)
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.lineJoin = 'round';

  // Cozy slightly rounded jacket torso
  ctx.beginPath();
  ctx.roundRect(-10.2, -34.5, 20.4, 21.2, 5.5);
  const navyGrad = ctx.createLinearGradient(-10, -34, 10, -24);
  navyGrad.addColorStop(0, '#445773');
  navyGrad.addColorStop(1, navy);
  ctx.fillStyle = navyGrad;
  ctx.fill();

  // Lower Sea-Teal colorblock panel clipped neatly inside jacket
  ctx.save();
  ctx.clip();
  const tealGrad = ctx.createLinearGradient(-10, -24, 10, -13);
  tealGrad.addColorStop(0, teal);
  tealGrad.addColorStop(1, tealDark);
  ctx.fillStyle = tealGrad;
  ctx.fillRect(-11, -24.5, 22, 12.5);
  // Horizontal colorblock seam
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-11, -24.5);
  ctx.lineTo(11, -24.5);
  ctx.stroke();
  // Ribbed dark bottom trim
  ctx.fillStyle = navyDark;
  ctx.fillRect(-11, -15.6, 22, 2.5);
  ctx.restore();

  // Outer jacket contour
  ctx.beginPath();
  ctx.roundRect(-10.2, -34.5, 20.4, 21.2, 5.5);
  ctx.stroke();

  // Standing collar with teal inside lining & white tee peek (signature detail!)
  ctx.fillStyle = navy;
  ctx.beginPath();
  ctx.roundRect(-6.5, -36.8, 13, 4.2, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = teal;
  ctx.beginPath();
  ctx.moveTo(-4.8, -36.5);
  ctx.lineTo(4.8, -36.5);
  ctx.lineTo(2.4, -32.6);
  ctx.lineTo(-1.8, -32.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath();
  ctx.moveTo(-2.6, -35.8);
  ctx.lineTo(4.2, -35.8);
  ctx.lineTo(2.2, -32.2);
  ctx.closePath();
  ctx.fill();

  // Signature tiny lavender-grey Patagonia-style chest logo patch on left chest!
  ctx.fillStyle = '#7c7799';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(4.5, -28.6, 4.2, 2.2);
  ctx.strokeRect(4.5, -28.6, 4.2, 2.2);

  // Burnt-orange zipper trim & pull tab running down front
  ctx.strokeStyle = orange;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(2.2, -33.2);
  ctx.lineTo(2.2, -13.8);
  ctx.stroke();
  ctx.fillStyle = orange;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(1.1, -30.5, 2.2, 3.4);
  ctx.strokeRect(1.1, -30.5, 2.2, 3.4);
  ctx.restore();

  // Beloved Minecraft-style Blocky Blue Axolotl Plush Toy!!
  ctx.save();
  if (liftingPlush) {
    const bob = Math.sin(time * 18) * 2.2;
    ctx.translate(6.5, -56 + bob);
    ctx.rotate(-0.18 + char.sway * 0.14);
    drawMinecraftAxolotlPlush(ctx, 1.08, time);
  } else {
    const bounce = Math.sin(char.runCycle * 2) * speedRatio * 1.7;
    ctx.translate(8.0, -21.5 + bounce);
    ctx.rotate(-0.18 + char.sway * 0.16 + swing * 0.14);
    drawMinecraftAxolotlPlush(ctx, 0.92, time);
  }
  ctx.restore();

  // Front arm (hugging the axolotl plush or lifting it up to summon the Axolotl Squad!)
  ctx.save();
  ctx.translate(2.5, -29.5);
  ctx.rotate(liftingPlush ? -2.48 : (swing * 0.3 - 0.52));
  drawBoyJacketArm(ctx, navy, skinLight, 0, 0, 11.5);
  ctx.restore();

  // HEAD — faithful sandy-blonde tousled hair & friendly toddler features!
  ctx.save();
  ctx.translate(0.8, -44.2);
  ctx.rotate(char.sway * 0.05);
  const hSway = char.sway * 3.4;

  // Back sandy hair volume
  ctx.fillStyle = hairDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.arc(-1.0, -2.0, 13.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute visible ear
  ctx.fillStyle = skinMid;
  ctx.beginPath();
  ctx.ellipse(-6.8, 2.2, 3.0, 3.4, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm peachy toddler face
  const faceGrad = ctx.createRadialGradient(3.5, -1, 2, 1.5, 2, 12.8);
  faceGrad.addColorStop(0, skinLight);
  faceGrad.addColorStop(0.75, skinMid);
  faceGrad.addColorStop(1, skinShade);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(2.0, 2.0, 10.9, 10.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks + tiny playful freckles (like his Joyful Smile study!)
  ctx.fillStyle = 'rgba(232, 140, 124, 0.42)';
  ctx.beginPath();
  ctx.ellipse(6.8, 4.4, 3.1, 1.8, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2.8, 4.5, 2.5, 1.5, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Subtle button nose
  ctx.strokeStyle = '#b47b5b';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.arc(4.2, 3.0, 1.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  drawStorybookFace(ctx, char, 'boy');

  // Feathery golden-sandy tousled hair cap & swept layered fringe!
  const hairGrad = ctx.createLinearGradient(0, -16, 0, 2);
  hairGrad.addColorStop(0, hairLight);
  hairGrad.addColorStop(0.55, hairMid);
  hairGrad.addColorStop(1, hairDark);
  ctx.fillStyle = hairGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10.8, 0.5);
  ctx.quadraticCurveTo(-12.2, -10.5, -5.5, -13.6);
  // Fluffy tousled top cowlick tufts (matching the style sheet crown!)
  ctx.lineTo(-4.0 + hSway * 0.25, -16.8);
  ctx.lineTo(-0.5, -14.4);
  ctx.lineTo(2.8 + hSway * 0.35, -17.4);
  ctx.lineTo(5.6, -14.0);
  ctx.quadraticCurveTo(12.2, -12.6, 12.6, -3.2);
  // Side-swept wispy fringe across forehead
  ctx.lineTo(10.0, -5.8);
  ctx.lineTo(8.2, -2.6);
  ctx.lineTo(5.2, -6.4);
  ctx.lineTo(2.0, -2.4);
  ctx.lineTo(-1.2, -6.2);
  ctx.lineTo(-4.6, -2.5);
  ctx.lineTo(-7.8, -5.5);
  ctx.quadraticCurveTo(-9.6, -2.5, -10.8, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit wheat-blonde watercolor hair highlights
  ctx.fillStyle = '#ebcf9e';
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.ellipse(0.5, -10.2, 5.6, 2.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6.5, -8.5, 2.5, 1.3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

// 3D-shaded Minecraft-style Blocky Periwinkle-Blue Axolotl Plush with Jagged Orange Gills!
function drawMinecraftAxolotlPlush(ctx, scale, time) {
  ctx.save();
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.35;
  ctx.lineJoin = 'round';

  const topBlue = '#b1bef5';
  const midBlue = '#8898e0';
  const darkBlue = '#6979c7';
  const gillOrange = '#ee8e33';

  // Stepped jagged finned pixel tail wagging joyfully
  const wag = Math.sin(time * 9.5) * 1.5;
  ctx.fillStyle = midBlue;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-12.5, -2.5 + wag);
  ctx.lineTo(-12.5, -0.5 + wag);
  ctx.lineTo(-17.5, -3 + wag);
  ctx.lineTo(-17.5, 3.5 + wag);
  ctx.lineTo(-13.5, 5.5 + wag);
  ctx.lineTo(-13.5, 4 + wag);
  ctx.lineTo(-8, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner lighter tail ridge
  ctx.fillStyle = topBlue;
  ctx.fillRect(-15.5, -0.8 + wag, 6.5, 2.4);

  // Blocky 3D torso
  ctx.fillStyle = midBlue;
  ctx.beginPath();
  ctx.roundRect(-9.5, -3.5, 13.5, 9.5, 1.5);
  ctx.fill();
  ctx.stroke();
  // Shaded underside strip
  ctx.fillStyle = darkBlue;
  ctx.fillRect(-9, 3.2, 12.5, 2.4);

  // Four cute blocky legs with pixel toes
  ctx.fillStyle = midBlue;
  for (const lx of [-8.2, -2.5, 1.2]) {
    ctx.fillRect(lx, 5.2, 3.2, 4.4);
    ctx.strokeRect(lx, 5.2, 3.2, 4.4);
  }

  // Six signature jagged zigzag ORANGE gills (3 on top/left, 3 on right!)
  ctx.fillStyle = gillOrange;
  const gills = [
    [[-1, -9.5], [-4.5, -13.2], [-2.0, -14.2], [1.2, -10.2]],
    [[2.5, -10.2], [2.2, -14.8], [4.8, -14.5], [4.8, -10.2]],
    [[11.5, -8.5], [16.2, -11.4], [17.0, -9.0], [12.5, -6.5]],
    [[12.2, -5.0], [17.4, -5.8], [17.4, -3.4], [12.2, -2.8]],
    [[11.8, -1.6], [16.4, 0.2], [15.4, 2.2], [11.2, 0.4]],
  ];
  for (const pts of gills) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Chunky 3D isometric cube head
  ctx.fillStyle = topBlue;
  ctx.beginPath();
  ctx.roundRect(-0.5, -10.2, 13.6, 11.6, 1.5);
  ctx.fill();
  ctx.stroke();
  // Slight side shading plane on left edge of cube head
  ctx.fillStyle = midBlue;
  ctx.fillRect(-0.2, -9.6, 3.0, 10.4);

  // Authentic Minecraft Axolotl face: dark purple square pixel eyes + soft pink pixel snout!
  ctx.fillStyle = '#332040';
  ctx.fillRect(3.2, -5.6, 2.4, 2.4);
  ctx.fillRect(9.5, -5.6, 2.4, 2.4);
  ctx.fillStyle = '#dda6e3';
  ctx.fillRect(6.0, -4.7, 3.0, 1.7);

  ctx.restore();
}

// ============================================================================
// EXPRESSIVE STORYBOOK FACIAL FEATURES (Matches Section 2 of both sheets!)
// ============================================================================
function drawStorybookFace(ctx, char, who) {
  const expr = char.expression;
  ctx.save();
  ctx.lineCap = 'round';

  const eyeY = 0.6;
  const leftEyeX = -0.2;
  const rightEyeX = 7.4;

  // EYES
  if (char.isBlinking || expr === 'laugh') {
    // Joyful curved laughing eyes (exact match to "JOYFUL LAUGH" / "JOYFUL SMILE"!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 1.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 1.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    const rY = expr === 'determined' ? 1.85 : (expr === 'surprised' ? 2.85 : 2.35);
    const rX = expr === 'surprised' ? 2.45 : 2.25;

    // Soft white sclera
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(leftEyeX, eyeY, rX + 0.5, rY + 0.3, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX, eyeY, rX + 0.5, rY + 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich dark brown (girl) or warm hazel-olive (boy) iris
    ctx.fillStyle = who === 'girl' ? '#3d2215' : '#534730';
    ctx.beginPath();
    ctx.ellipse(leftEyeX + 0.3, eyeY, rX * 0.85, rY * 0.88, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX + 0.3, eyeY, rX * 0.85, rY * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep pupil
    ctx.fillStyle = '#1b100a';
    ctx.beginPath();
    ctx.arc(leftEyeX + 0.35, eyeY + 0.1, 1.0, 0, Math.PI * 2);
    ctx.arc(rightEyeX + 0.35, eyeY + 0.1, 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp upper eyelid lash line
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 0.4, rX + 0.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 0.4, rX + 0.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Bright dual storybook catchlights!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(leftEyeX + 0.9, eyeY - 0.75, 0.85, 0, Math.PI * 2);
    ctx.arc(rightEyeX + 0.9, eyeY - 0.75, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // EYEBROWS
  ctx.strokeStyle = who === 'girl' ? '#4a2e1f' : '#85643f';
  ctx.lineWidth = 1.65;
  if (expr === 'determined') {
    // Signature Little Girl "DETERMINED SQUINT" furrowed V-brows!
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 2.6, eyeY - 3.8);
    ctx.lineTo(leftEyeX + 2.4, eyeY - 2.1);
    ctx.moveTo(rightEyeX + 2.6, eyeY - 3.8);
    ctx.lineTo(rightEyeX - 2.4, eyeY - 2.1);
    ctx.stroke();
  } else if (expr === 'surprised') {
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY - 3.2, 2.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY - 3.2, 2.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY - 2.3, 2.5, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY - 2.3, 2.5, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }

  // MOUTH
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.55;
  if (expr === 'laugh') {
    // Wide joyful open laugh with pink tongue & bright teeth!
    ctx.fillStyle = '#7e2f2d';
    ctx.beginPath();
    ctx.arc(3.8, 5.4, 3.6, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e07a78';
    ctx.beginPath();
    ctx.ellipse(3.8, 7.6, 2.0, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1.2, 5.5, 5.2, 1.35);
    ctx.stroke();
  } else if (expr === 'surprised') {
    // "WIDE-EYED SURPRISE" rounded O mouth!
    ctx.fillStyle = '#9c4340';
    ctx.beginPath();
    ctx.ellipse(3.8, 6.5, 2.0, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'determined') {
    // Determined little pout/squint frown!
    ctx.beginPath();
    ctx.moveTo(1.2, 6.8);
    ctx.quadraticCurveTo(3.8, 5.6, 6.4, 6.7);
    ctx.stroke();
  } else {
    // Warm cheerful storybook smile with cute corner dimples
    ctx.beginPath();
    ctx.arc(3.8, 4.7, 3.0, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// LIMB HELPERS
// ============================================================================
function drawGirlArm(ctx, skinDark, skinLight, x, y, len) {
  const g = ctx.createLinearGradient(x - 3, y, x + 3, y + len);
  g.addColorStop(0, skinLight);
  g.addColorStop(1, skinDark);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 2.6, y, 5.2, len, 2.6);
  ctx.fill();
  ctx.stroke();
}

function drawGirlBarefootLeg(ctx, skinDark, skinLight, x, y, len) {
  const g = ctx.createLinearGradient(x - 3, y, x + 3, y + len);
  g.addColorStop(0, skinLight);
  g.addColorStop(1, skinDark);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 2.9, y, 5.8, len, 2.8);
  ctx.fill();
  ctx.stroke();
  // Cute barefoot foot with gentle rosy knee touch
  ctx.fillStyle = 'rgba(215, 118, 102, 0.28)';
  ctx.beginPath();
  ctx.arc(x + 0.5, y + 4.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skinLight;
  ctx.beginPath();
  ctx.ellipse(x + 2.1, y + len, 4.8, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBoyJacketArm(ctx, sleeveColor, skinColor, x, y, len) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = sleeveColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.3, y, 6.6, len - 2.2, 3.2);
  ctx.fill();
  ctx.stroke();
  // Ribbed dark cuff
  ctx.fillStyle = '#222d3d';
  ctx.fillRect(x - 3.0, y + len - 4.2, 6.0, 2.2);
  // Warm little hand
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(x, y + len, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBoyLegDetailed(ctx, pantsColor, sneakerColor, accentColor, x, y, len) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  // Relaxed charcoal jogger pants with ankle cuff
  ctx.fillStyle = pantsColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.5, y, 7.0, len - 2.2, 2.8);
  ctx.fill();
  ctx.stroke();
  // Blue sneaker body
  ctx.fillStyle = sneakerColor;
  ctx.beginPath();
  ctx.roundRect(x - 3.5, y + len - 3.8, 10.4, 5.4, 2.6);
  ctx.fill();
  ctx.stroke();
  // Clean white rubber sole
  ctx.fillStyle = '#f5f4ee';
  ctx.fillRect(x - 3.0, y + len + 0.3, 9.4, 1.5);
  // Signature diagonal burnt-orange side stripe on sneaker!
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(x + 0.5, y + len - 3.0);
  ctx.lineTo(x + 2.6, y + len + 0.1);
  ctx.stroke();
}
