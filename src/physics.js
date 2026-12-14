// Core 2D physics, interactive obstacles, and Always-Together Companion AI

export const GRAVITY = 1520;
export const MAX_FALL = 880;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createCharacter(id, x, y) {
  const isGirl = id === 'girl';
  return {
    id,
    name: isGirl ? 'Ane' : 'José',
    label: isGirl ? 'Ane' : 'José',
    x,
    y,
    vx: 0,
    vy: 0,
    w: 32,
    h: 52,
    facing: 1, // 1 right, -1 left
    onGround: false,
    groundRef: null,
    coyoteTimer: 0,
    jumpBuffer: 0,
    jumpHeld: false,
    // Squash & stretch spring
    scaleX: 1,
    scaleY: 1,
    // Animation state
    runCycle: 0,
    idleTime: 0,
    blinkTimer: 2 + Math.random() * 2.5,
    isBlinking: false,
    expression: 'happy', // happy | laugh | determined | surprised | curious
    expressionTimer: 0,
    // Special abilities
    abilityActive: false,
    abilityTimer: 0,
    abilityCooldown: 0,
    sprintTimer: 0, // Ane’s Sprint
    summonTimer: 0, // Boy's Axolotl Squad summon animation
    glideActive: false,
    // Companion AI state
    catchupTimer: 0,
    catchupArc: null,
    aiJumpCooldown: 0,
    lastLanding: null,
    stepDustTimer: 0,
    // Character tuning (subtle, both feel joyful & crisp)
    maxSpeed: isGirl ? 335 : 310,
    accel: isGirl ? 2400 : 2150,
    airAccel: isGirl ? 1650 : 1500,
    jumpVel: isGirl ? -625 : -605,
    pushPower: isGirl ? 0.85 : 1.35,
    // Trailing axolotl / dress sway physics
    sway: 0,
    swayVel: 0,
    // Water / safe checkpoint & health feedback
    lastSafeX: x,
    lastSafeY: y,
    heartTimer: 0,
    invulnTimer: 0,
  };
}

export function setExpression(char, expr, duration = 0.8) {
  char.expression = expr;
  char.expressionTimer = Math.max(char.expressionTimer, duration);
}

// Compute surface height of a ramp or solid rect at given x
function getRampTopAt(plat, cx) {
  const t = clamp((cx - plat.x) / plat.w, 0, 1);
  if (plat.slope === 'up') {
    // Left is bottom (plat.y + plat.h), Right is top (plat.y)
    return plat.y + plat.h * (1 - t);
  } else {
    // Left is top (plat.y), Right is bottom (plat.y + plat.h)
    return plat.y + plat.h * t;
  }
}

export function updateWorldObstacles(level, dt, chars, particles, audio) {
  const time = level.time;

  // 1. Moving platforms
  for (const m of level.movingPlatforms) {
    m.prevX = m.x;
    m.prevY = m.y;
    const phase = (time * m.speed + (m.phase || 0));
    const s = 0.5 - 0.5 * Math.cos(phase);
    m.x = lerp(m.x1, m.x2, s);
    m.y = lerp(m.y1, m.y2, s);
    m.dx = m.x - m.prevX;
    m.dy = m.y - m.prevY;
  }

  // 2. Buoyant floating rafts on Lago Paranoá
  for (const b of level.buoys) {
    b.prevY = b.y;
    const targetY = b.baseY + Math.sin(time * 2.2 + b.phase) * 5 + b.loadOffset;
    const force = (targetY - b.y) * 28 - b.vy * 4.5;
    b.vy += force * dt;
    b.y += b.vy * dt;
    b.dy = b.y - b.prevY;
    b.loadOffset = lerp(b.loadOffset, 0, Math.min(1, dt * 6));
  }

  // 3. Seesaws (real angular torque + spring centering)
  for (const ss of level.seesaws) {
    ss.prevAngle = ss.angle;
    let torque = -ss.angle * 3.8; // gentle restoring spring
    for (const c of chars) {
      if (c.onGround && c.groundRef === ss) {
        const relX = (c.x + c.w * 0.5) - ss.cx;
        const mass = c.id === 'boy' ? 1.25 : 1.0;
        torque += (relX / (ss.length * 0.5)) * 5.2 * mass;
      }
    }
    for (const cr of level.crates) {
      if (cr.onGround && cr.groundRef === ss) {
        const relX = (cr.x + cr.w * 0.5) - ss.cx;
        torque += (relX / (ss.length * 0.5)) * 7.5;
      }
    }
    ss.angVel += torque * dt;
    ss.angVel *= Math.pow(0.18, dt); // smooth angular damping
    ss.angle += ss.angVel * dt;
    const maxA = ss.maxAngle || 0.34;
    if (ss.angle > maxA) {
      ss.angle = maxA;
      if (ss.angVel > 0) ss.angVel = 0;
    } else if (ss.angle < -maxA) {
      ss.angle = -maxA;
      if (ss.angVel < 0) ss.angVel = 0;
    }
  }

  // 4. Pushable travertine crates
  for (const cr of level.crates) {
    cr.vy = Math.min(MAX_FALL, cr.vy + GRAVITY * dt);
    cr.vx *= Math.pow(0.002, dt);
    if (Math.abs(cr.vx) < 2) cr.vx = 0;

    cr.x += cr.vx * dt;
    // Collide crate X with solids & closed gates
    for (const s of level.solids) {
      if (s.slope) continue;
      if (aabb(cr.x, cr.y, cr.w, cr.h, s.x, s.y, s.w, s.h)) {
        if (cr.vx > 0) cr.x = s.x - cr.w;
        else if (cr.vx < 0) cr.x = s.x + s.w;
        cr.vx = 0;
      }
    }
    for (const g of level.gates) {
      if (g.openRatio > 0.85) continue;
      const gh = g.h * (1 - g.openRatio);
      if (aabb(cr.x, cr.y, cr.w, cr.h, g.x, g.y, g.w, gh)) {
        if (cr.vx > 0) cr.x = g.x - cr.w;
        else if (cr.vx < 0) cr.x = g.x + g.w;
        cr.vx = 0;
      }
    }

    cr.y += cr.vy * dt;
    cr.onGround = false;
    cr.groundRef = null;
    for (const s of level.solids) {
      if (s.slope) {
        const cx = cr.x + cr.w * 0.5;
        if (cx >= s.x && cx <= s.x + s.w) {
          const topY = getRampTopAt(s, cx);
          if (cr.y + cr.h >= topY && cr.y + cr.h <= topY + 26 && cr.vy >= 0) {
            cr.y = topY - cr.h;
            cr.vy = 0;
            cr.onGround = true;
            cr.groundRef = s;
          }
        }
        continue;
      }
      if (aabb(cr.x, cr.y, cr.w, cr.h, s.x, s.y, s.w, s.h)) {
        if (cr.vy >= 0) {
          cr.y = s.y - cr.h;
          cr.vy = 0;
          cr.onGround = true;
          cr.groundRef = s;
        }
      }
    }
    // Seesaw support for crates
    for (const ss of level.seesaws) {
      const cx = cr.x + cr.w * 0.5;
      const half = ss.length * 0.5;
      if (Math.abs(cx - ss.cx) <= half) {
        const surfaceY = ss.cy + Math.tan(ss.angle) * (cx - ss.cx) - 8;
        if (cr.y + cr.h >= surfaceY - 4 && cr.y + cr.h <= surfaceY + 24 && cr.vy >= 0) {
          cr.y = surfaceY - cr.h;
          cr.vy = 0;
          cr.onGround = true;
          cr.groundRef = ss;
        }
      }
    }
    // Keep crate in level bounds
    cr.x = clamp(cr.x, 10, level.width - cr.w - 10);
  }

  // 5. Pressure buttons & gates (single or duo-weight)
  for (const btn of level.buttons) {
    let weight = 0;
    for (const c of chars) {
      if (aabb(c.x, c.y, c.w, c.h + 4, btn.x - 4, btn.y - 12, btn.w + 8, 22)) {
        weight += 1;
      }
    }
    for (const cr of level.crates) {
      if (aabb(cr.x, cr.y, cr.w, cr.h + 4, btn.x - 4, btn.y - 12, btn.w + 8, 22)) {
        weight += 1.2;
      }
    }
    const wasPressed = btn.pressed;
    btn.weight = weight;
    btn.pressed = weight >= (btn.requiredWeight || 1);
    btn.pressAnim = lerp(btn.pressAnim, btn.pressed ? 1 : (weight > 0 ? 0.45 : 0), Math.min(1, dt * 14));
    if (btn.pressed && !wasPressed) {
      audio.playSwitch(true);
      particles.spawnSparkles(btn.x + btn.w * 0.5, btn.y, '#ffd166', 10);
    }
  }

  for (const g of level.gates) {
    const linked = level.buttons.filter(b => b.targetGate === g.id);
    const active = linked.length > 0 && linked.every(b => b.pressed);
    if (active && g.stayOpen) g.latchedOpen = true;
    const shouldOpen = active || g.latchedOpen;
    const prev = g.openRatio;
    g.openRatio = lerp(g.openRatio, shouldOpen ? 1 : 0, Math.min(1, dt * 4.8));
    if (shouldOpen && prev < 0.05 && g.openRatio >= 0.05) {
      audio.playGateOpen();
    }
  }

  // 6. Fountain jets animation
  for (const f of level.fountains) {
    f.jetPhase = time * 4 + (f.phase || 0);
  }

  // 7. Brasília Threats (Quero-Quero birds, Redemoinho dust devils, Spiky Pequi)
  for (const th of level.threats) {
    if (th.stunTimer > 0) {
      th.stunTimer -= dt;
      continue;
    }
    if (th.type === 'quero') {
      // Check if leader is close horizontally & vertically for an alert squawk dash!
      const leader = chars[0];
      const dX = (leader.x + leader.w * 0.5) - (th.x + th.w * 0.5);
      const dY = Math.abs(leader.y - th.y);
      const alert = Math.abs(dX) < 175 && dY < 70;
      th.alert = alert;
      const spd = (th.speed || 95) * (alert ? 1.48 : 1.0);
      th.x += th.dir * spd * dt;
      if (th.x <= th.x1) {
        th.x = th.x1;
        th.dir = 1;
      } else if (th.x + th.w >= th.x2) {
        th.x = th.x2 - th.w;
        th.dir = -1;
      }
      th.anim += dt * (alert ? 14 : 9);
    } else if (th.type === 'whirlwind') {
      const spd = th.speed || 85;
      th.x += th.dir * spd * dt;
      if (th.x <= th.x1) {
        th.x = th.x1;
        th.dir = 1;
      } else if (th.x + th.w >= th.x2) {
        th.x = th.x2 - th.w;
        th.dir = -1;
      }
      th.anim += dt * 11;
    } else if (th.type === 'pequi' || th.type === 'sprinkler') {
      // Rhythmic oscillating lawn sprinkler spray or ground sweep
      th.anim += dt * (th.speed || 2.4);
      if (th.axis === 'y') {
        const s = 0.5 - 0.5 * Math.cos(th.anim + (th.phase || 0));
        th.y = lerp(th.y1, th.y2, s);
      } else {
        const s = 0.5 - 0.5 * Math.cos(th.anim + (th.phase || 0));
        th.x = lerp(th.x1, th.x2, s);
      }
    }
  }

  // 8. Friendly Capybaras gentle breathing & bounce decay
  for (const cap of level.capybaras) {
    cap.bounceAnim = lerp(cap.bounceAnim || 0, 0, Math.min(1, dt * 10));
  }
}

export function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function stepCharacterPhysics(char, input, level, dt, particles, audio, partner) {
  // Timers
  char.coyoteTimer = Math.max(0, char.coyoteTimer - dt);
  char.jumpBuffer = Math.max(0, char.jumpBuffer - dt);
  char.abilityCooldown = Math.max(0, char.abilityCooldown - dt);
  char.expressionTimer = Math.max(0, char.expressionTimer - dt);
  char.aiJumpCooldown = Math.max(0, char.aiJumpCooldown - dt);
  char.heartTimer = Math.max(0, char.heartTimer - dt);
  char.invulnTimer = Math.max(0, char.invulnTimer - dt);
  if (char.expressionTimer <= 0) {
    char.expression = 'happy';
  }

  // Blinking
  char.blinkTimer -= dt;
  if (char.blinkTimer <= 0) {
    char.isBlinking = !char.isBlinking;
    char.blinkTimer = char.isBlinking ? 0.11 : (2.2 + Math.random() * 3.0);
  }

  // Catch-up smooth spring arc (companion teleport-hop if ever left far behind)
  if (char.catchupArc) {
    char.catchupArc.t += dt / char.catchupArc.dur;
    const t = clamp(char.catchupArc.t, 0, 1);
    const ease = t * t * (3 - 2 * t);
    char.x = lerp(char.catchupArc.sx, char.catchupArc.ex, ease);
    const arcH = Math.sin(t * Math.PI) * 110;
    char.y = lerp(char.catchupArc.sy, char.catchupArc.ey, ease) - arcH;
    char.vx = 0;
    char.vy = 0;
    char.scaleX = lerp(char.scaleX, 0.9, dt * 10);
    char.scaleY = lerp(char.scaleY, 1.12, dt * 10);
    setExpression(char, 'laugh', 0.25);
    if (Math.random() < 0.45) {
      particles.spawnSparkles(char.x + char.w * 0.5, char.y + char.h * 0.5, '#ffe066', 1);
    }
    if (t >= 1) {
      char.catchupArc = null;
      char.scaleX = 1.2;
      char.scaleY = 0.82;
      particles.spawnDust(char.x + char.w * 0.5, char.y + char.h, 6);
    }
    return;
  }

  // Carry by moving platform or buoy from last frame
  if (char.onGround && char.groundRef) {
    if (char.groundRef.dx) char.x += char.groundRef.dx;
    if (char.groundRef.dy) char.y += char.groundRef.dy;
    if (char.groundRef.kind === 'buoy') {
      char.groundRef.loadOffset = Math.min(18, char.groundRef.loadOffset + 12);
    }
  }

  // Special abilities
  // Ane: Sprint (Shift / X)
  if (char.id === 'girl') {
    if (input.abilityJustPressed && char.abilityCooldown <= 0) {
      char.sprintTimer = 0.55;
      char.abilityCooldown = 1.15;
      const dir = input.move !== 0 ? Math.sign(input.move) : char.facing;
      char.facing = dir;
      char.vx = dir * 560;
      if (!char.onGround) char.vy = Math.min(char.vy, -120);
      char.scaleX = 1.18;
      char.scaleY = 0.86;
      setExpression(char, 'determined', 0.65);
      audio.playDash();
      particles.spawnDust(char.x + char.w * 0.5, char.y + char.h, 8);
    }
    if (char.sprintTimer > 0) {
      char.sprintTimer -= dt;
      if (Math.random() < 0.5) {
        particles.spawnSpeedLine(char.x + char.w * 0.5 - char.facing * 18, char.y + char.h * 0.65, -char.facing);
      }
    }
    char.glideActive = false;
  } else {
    // Boy: Axolotl Squad Summon! Spawns 4 helper axolotls to attack enemies!
    if (input.abilityJustPressed && char.abilityCooldown <= 0) {
      char.abilityCooldown = 2.2;
      char.summonTimer = 0.45;
      char.scaleX = 1.14;
      char.scaleY = 0.88;
      setExpression(char, 'laugh', 0.75);
      spawnAxolotlSquad(char, level, particles, audio);
    }
    if (char.summonTimer > 0) {
      char.summonTimer = Math.max(0, char.summonTimer - dt);
    }
    char.glideActive = false;
  }

  // Horizontal movement with silky acceleration & friction
  const moveDir = input.move;
  if (moveDir !== 0) {
    char.facing = moveDir > 0 ? 1 : -1;
    char.idleTime = 0;
  } else {
    char.idleTime += dt;
  }

  const speedMult = char.sprintTimer > 0 ? 1.58 : 1.0;
  const targetVx = moveDir * char.maxSpeed * speedMult;
  const accelRate = char.onGround ? char.accel : char.airAccel;

  if (char.sprintTimer > 0 && moveDir === 0) {
    // Keep sprinting when the direction button is released
    char.vx = lerp(char.vx, char.facing * 490, Math.min(1, dt * 8));
  } else if (moveDir !== 0) {
    // Extra snappy turn-around
    const turning = Math.sign(moveDir) !== Math.sign(char.vx) && Math.abs(char.vx) > 40;
    const rate = turning ? accelRate * 1.65 : accelRate;
    if (char.vx < targetVx) char.vx = Math.min(targetVx, char.vx + rate * dt);
    else if (char.vx > targetVx) char.vx = Math.max(targetVx, char.vx - rate * dt);
  } else {
    const friction = char.onGround ? 2100 : 520;
    if (char.vx > 0) char.vx = Math.max(0, char.vx - friction * dt);
    else if (char.vx < 0) char.vx = Math.min(0, char.vx + friction * dt);
  }

  // Jump buffering
  if (input.jumpJustPressed) {
    char.jumpBuffer = 0.13;
  }

  // Execute jump (ground or coyote time)
  if (char.jumpBuffer > 0 && char.coyoteTimer > 0) {
    let boost = 1.0;
    // Seesaw catapult bonus if jumping from rising side!
    if (char.groundRef && char.groundRef.kind === 'seesaw') {
      const ss = char.groundRef;
      const relX = (char.x + char.w * 0.5) - ss.cx;
      const tipVel = ss.angVel * relX;
      if (tipVel < -18) boost = 1.18;
    }
    char.vy = char.jumpVel * boost;
    char.onGround = false;
    char.groundRef = null;
    char.coyoteTimer = 0;
    char.jumpBuffer = 0;
    char.jumpHeld = true;
    char.scaleX = 0.78;
    char.scaleY = 1.26;
    setExpression(char, 'laugh', 0.45);
    audio.playJump(char.id === 'girl' ? 1.12 : 0.96);
    particles.spawnDust(char.x + char.w * 0.5, char.y + char.h, 6);
  }

  // Variable jump height (release jump early for short hop)
  // Only player jumps are shortened by releasing the button.
  if (char.vy >= 0) char.springLaunch = false;
  if (!input.jumpHeld && !char.springLaunch && char.vy < -220) {
    char.vy *= Math.pow(0.08, dt);
  }

  // Gravity with subtle apex hang-time + Boy's Axolotl flutter glide
  let grav = GRAVITY;
  if (Math.abs(char.vy) < 95 && !char.onGround) {
    grav *= 0.76; // pleasant hang-time at peak of jump
  }
  if (char.glideActive) {
    grav *= 0.34;
    char.vy = Math.min(char.vy + grav * dt, 145);
    if (Math.random() < 0.28) {
      particles.spawnSparkles(char.x + char.w * 0.5, char.y + 10, '#8ba0f0', 1);
    }
  } else {
    char.vy = Math.min(MAX_FALL, char.vy + grav * dt);
  }

  // --- Horizontal Integration & Collisions ---
  char.x += char.vx * dt;
  char.x = clamp(char.x, 8, level.width - char.w - 8);

  // Solid X collisions (ignore slopes on X unless hitting steep wall side)
  for (const s of level.solids) {
    if (s.slope) continue;
    if (aabb(char.x, char.y, char.w, char.h, s.x, s.y, s.w, s.h)) {
      if (char.vx > 0) {
        char.x = s.x - char.w;
        char.vx = 0;
      } else if (char.vx < 0) {
        char.x = s.x + s.w;
        char.vx = 0;
      }
    }
  }

  // Closed gates X collisions
  for (const g of level.gates) {
    if (g.openRatio > 0.82) continue;
    const gh = g.h * (1 - g.openRatio);
    if (aabb(char.x, char.y, char.w, char.h, g.x, g.y, g.w, gh)) {
      if (char.vx > 0) char.x = g.x - char.w;
      else if (char.vx < 0) char.x = g.x + g.w;
      char.vx = 0;
    }
  }

  // Pushable crates X interaction
  for (const cr of level.crates) {
    if (aabb(char.x, char.y + 4, char.w, char.h - 8, cr.x, cr.y, cr.w, cr.h)) {
      if (char.x + char.w * 0.5 < cr.x + cr.w * 0.5) {
        char.x = cr.x - char.w;
        if (input.move > 0) {
          cr.vx = Math.max(cr.vx, 125 * char.pushPower);
          char.vx = cr.vx * 0.85;
          setExpression(char, 'determined', 0.25);
        } else {
          char.vx = Math.min(0, char.vx);
        }
      } else {
        char.x = cr.x + cr.w;
        if (input.move < 0) {
          cr.vx = Math.min(cr.vx, -125 * char.pushPower);
          char.vx = cr.vx * 0.85;
          setExpression(char, 'determined', 0.25);
        } else {
          char.vx = Math.max(0, char.vx);
        }
      }
    }
  }

  // --- Vertical Integration & Collisions ---
  const prevBottom = char.y + char.h;
  const wasOnGround = char.onGround;
  const impactVy = char.vy;
  char.y += char.vy * dt;
  char.onGround = false;
  char.groundRef = null;

  // 1. Solid rects & smooth Oscar Niemeyer slopes
  for (const s of level.solids) {
    if (s.slope) {
      const cx = char.x + char.w * 0.5;
      if (cx >= s.x - 4 && cx <= s.x + s.w + 4) {
        const topY = getRampTopAt(s, cx);
        if (char.vy >= 0 && prevBottom <= topY + 20 && char.y + char.h >= topY - 2) {
          char.y = topY - char.h;
          char.vy = 0;
          char.onGround = true;
          char.groundRef = s;
        }
      }
      continue;
    }
    if (aabb(char.x, char.y, char.w, char.h, s.x, s.y, s.w, s.h)) {
      if (char.vy >= 0 && prevBottom <= s.y + 18) {
        char.y = s.y - char.h;
        char.vy = 0;
        char.onGround = true;
        char.groundRef = s;
      } else if (char.vy < 0 && char.y >= s.y + s.h - 20) {
        char.y = s.y + s.h;
        char.vy = 0;
      }
    }
  }

  // 2. One-way platforms (balconies, arches, canopies)
  if (!input.dropDown) {
    for (const p of level.oneways) {
      if (
        char.vy >= 0 &&
        char.x + char.w > p.x + 2 &&
        char.x < p.x + p.w - 2 &&
        prevBottom <= p.y + 12 &&
        char.y + char.h >= p.y
      ) {
        char.y = p.y - char.h;
        char.vy = 0;
        char.onGround = true;
        char.groundRef = p;
      }
    }
  }

  // 3. Moving platforms
  for (const m of level.movingPlatforms) {
    if (
      char.vy >= 0 &&
      char.x + char.w > m.x + 2 &&
      char.x < m.x + m.w - 2 &&
      prevBottom <= m.y + 16 &&
      char.y + char.h >= m.y - 2
    ) {
      char.y = m.y - char.h;
      char.vy = 0;
      char.onGround = true;
      char.groundRef = m;
    }
  }

  // 4. Buoyant Lago Paranoá rafts
  for (const b of level.buoys) {
    if (
      char.vy >= 0 &&
      char.x + char.w > b.x + 2 &&
      char.x < b.x + b.w - 2 &&
      prevBottom <= b.y + 18 &&
      char.y + char.h >= b.y - 2
    ) {
      if (!wasOnGround && impactVy > 150) {
        b.vy += Math.min(220, impactVy * 0.42);
        particles.spawnSplash(b.x + b.w * 0.5, b.y + b.h, 8);
        audio.playSplash(0.5);
      }
      char.y = b.y - char.h;
      char.vy = 0;
      char.onGround = true;
      char.groundRef = b;
    }
  }

  // 5. Seesaws
  for (const ss of level.seesaws) {
    const cx = char.x + char.w * 0.5;
    const half = ss.length * 0.5;
    if (Math.abs(cx - ss.cx) <= half) {
      const surfaceY = ss.cy + Math.tan(ss.angle) * (cx - ss.cx) - 8;
      if (char.vy >= 0 && prevBottom <= surfaceY + 22 && char.y + char.h >= surfaceY - 4) {
        char.y = surfaceY - char.h;
        char.vy = 0;
        char.onGround = true;
        char.groundRef = ss;
      }
    }
  }

  // 6. Standing on top of crates
  for (const cr of level.crates) {
    if (
      char.vy >= 0 &&
      char.x + char.w > cr.x + 2 &&
      char.x < cr.x + cr.w - 2 &&
      prevBottom <= cr.y + 16 &&
      char.y + char.h >= cr.y
    ) {
      char.y = cr.y - char.h;
      char.vy = 0;
      char.onGround = true;
      char.groundRef = cr;
    }
  }

  // 7. Partner Shoulder Boost Bounce!! (Jumping onto your partner's head/shoulders)
  if (partner && !partner.catchupArc && char.vy > 80) {
    const horizOverlap = char.x + char.w > partner.x + 4 && char.x < partner.x + partner.w - 4;
    const headTop = partner.y;
    if (horizOverlap && prevBottom <= headTop + 16 && char.y + char.h >= headTop) {
      char.y = headTop - char.h;
      char.vy = -735; // super fun team boost!
      char.onGround = false;
      char.scaleX = 0.72;
      char.scaleY = 1.32;
      partner.scaleX = 1.24;
      partner.scaleY = 0.78;
      setExpression(char, 'laugh', 0.8);
      setExpression(partner, 'laugh', 0.8);
      audio.playBounce();
      particles.spawnHearts(partner.x + partner.w * 0.5, partner.y - 6, 4);
      particles.spawnSparkles(partner.x + partner.w * 0.5, partner.y, '#ffe066', 10);
    }
  }

  // 8. Fountain water-jets (buoyant vertical boost)
  for (const f of level.fountains) {
    const jetTop = f.y - f.height;
    if (aabb(char.x, char.y, char.w, char.h, f.x, jetTop, f.w, f.height)) {
      const targetVy = -Math.max(540, f.power || 660);
      if (char.vy > targetVy) {
        char.vy = lerp(char.vy, targetVy, Math.min(1, dt * 14));
      }
      char.onGround = false;
      setExpression(char, 'laugh', 0.35);
      if (Math.random() < 0.35) {
        particles.spawnSplash(char.x + char.w * 0.5, char.y + char.h, 2);
      }
      if (!f.soundCooldown || f.soundCooldown <= 0) {
        audio.playFountain();
        f.soundCooldown = 0.35;
      }
    }
    if (f.soundCooldown > 0) f.soundCooldown -= dt;
  }

  // 9. Bouncy modernist umbrellas / trampolines
  for (const tr of level.trampolines) {
    if (
      char.vy >= 0 &&
      char.x + char.w * 0.5 > tr.x + 14 &&
      char.x + char.w * 0.5 < tr.x + tr.w &&
      prevBottom <= tr.y + 20 &&
      char.y + char.h >= tr.y
    ) {
      char.y = tr.y - char.h;
      char.springLaunch = true;
      char.groundRef = null;
      char.coyoteTimer = 0;
      char.vy = -(tr.power || 820);
      char.onGround = false;
      char.scaleX = 0.72;
      char.scaleY = 1.34;
      tr.bounceAnim = 1;
      setExpression(char, 'laugh', 0.75);
      audio.playBounce();
      particles.spawnSparkles(tr.x + tr.w * 0.5, tr.y, '#ff9f1c', 12);
    }
    tr.bounceAnim = lerp(tr.bounceAnim || 0, 0, Math.min(1, dt * 10));
  }

  // 9b. Friendly Chill Capybaras (gentle bouncy cushion + hearts!)
  for (const cap of level.capybaras) {
    if (
      char.vy >= 0 &&
      char.x + char.w > cap.x + 4 &&
      char.x < cap.x + cap.w - 4 &&
      prevBottom <= cap.y + 18 &&
      char.y + char.h >= cap.y
    ) {
      char.y = cap.y - char.h;
      char.springLaunch = true;
      char.vy = -(cap.power || 740);
      char.onGround = false;
      char.scaleX = 0.74;
      char.scaleY = 1.3;
      cap.bounceAnim = 1;
      setExpression(char, 'laugh', 0.75);
      audio.playBounce();
      particles.spawnHearts(cap.x + cap.w * 0.5, cap.y - 6, 3);
    }
  }

  // Landing feedback & safe ground tracking
  if (char.onGround) {
    char.coyoteTimer = 0.13;
    if (!wasOnGround && impactVy > 180) {
      char.scaleX = 1.24;
      char.scaleY = 0.78;
      particles.spawnDust(char.x + char.w * 0.5, char.y + char.h, Math.min(10, Math.floor(impactVy / 75)));
      audio.playLand(clamp(impactVy / 700, 0.25, 1));
      if (impactVy > 580) setExpression(char, 'surprised', 0.3);
    }
    // Save safe position if standing on steady solid ground
    if (char.groundRef && !char.groundRef.kind && !char.groundRef.slope) {
      char.lastSafeX = char.x;
      char.lastSafeY = char.y;
    }
  } else {
    if (char.vy > 480) {
      setExpression(char, 'surprised', 0.15);
    }
  }

  // Water hazards (Lago Paranoá deep water): splash & bouncy safe return!
  for (const w of level.waters) {
    if (aabb(char.x, char.y, char.w, char.h, w.x, w.y + 14, w.w, w.h)) {
      particles.spawnSplash(char.x + char.w * 0.5, w.y + 6, 16);
      audio.playSplash(1.0);
      setExpression(char, 'surprised', 0.7);
      // Bounce back gently to safe checkpoint
      char.catchupArc = {
        sx: char.x,
        sy: w.y - 20,
        ex: char.lastSafeX,
        ey: char.lastSafeY,
        t: 0,
        dur: 0.45,
      };
      break;
    }
  }

  // Fell below level safety net
  if (char.y > level.height + 100) {
    char.catchupArc = {
      sx: char.x,
      sy: level.height - 60,
      ex: char.lastSafeX,
      ey: char.lastSafeY,
      t: 0,
      dur: 0.45,
    };
  }

  // Relax squash & stretch smoothly back to 1,1
  char.scaleX = lerp(char.scaleX, 1, Math.min(1, dt * 13));
  char.scaleY = lerp(char.scaleY, 1, Math.min(1, dt * 13));

  // Run cycle & soft footstep dust
  if (char.onGround && Math.abs(char.vx) > 25) {
    char.runCycle += Math.abs(char.vx) * dt * 0.048;
    char.stepDustTimer -= dt;
    if (char.stepDustTimer <= 0) {
      char.stepDustTimer = 0.19;
      particles.spawnDust(char.x + char.w * 0.5, char.y + char.h, 2);
    }
  } else if (char.onGround) {
    char.runCycle = lerp(char.runCycle, Math.round(char.runCycle / Math.PI) * Math.PI, Math.min(1, dt * 8));
  }

  // Secondary spring sway (hair, yellow dress hem, axolotl plush bounce)
  const targetSway = clamp(-char.vx / 280, -1, 1);
  const swayAccel = (targetSway - char.sway) * 42 - char.swayVel * 7.5;
  char.swayVel += swayAccel * dt;
  char.sway += char.swayVel * dt;
}

// Always-Together Companion AI Controller
export function computeCompanionInput(follower, leader, trail, level, dt) {
  const input = {
    move: 0,
    jumpJustPressed: false,
    jumpHeld: false,
    abilityJustPressed: false,
    abilityHeld: false,
    glideHeld: false,
    dropDown: false,
  };

  if (leader.onGround && leader.groundRef?.w && !leader.catchupArc) {
    follower.lastLanding = { floor: leader.groundRef, x: leader.x };
  }
  // Recover on the last platform crossed by the player. Keep tracking
  // its movement during the hop, including when the player jumps again.
  if (follower.catchupArc && follower.lastLanding && !leader.catchupArc) {
    const { floor, x } = follower.lastLanding;
    const arc = follower.catchupArc;
    arc.ex = clamp(x - Math.sign(x - arc.sx) * 44, floor.x, floor.x + floor.w - follower.w);
    arc.ey = floor.y - follower.h;
  }
  if (follower.catchupArc || leader.catchupArc) {
    trail.length = 0;
    return input;
  }

  const gap = leader.x - follower.x;
  const distance = Math.abs(gap);
  const dir = Math.sign(gap);
  const height = follower.y - leader.y;
  const floor = leader.groundRef;
  const grounded = leader.onGround && floor;
  const approaching = dir * leader.vx > 0;
  // Stay on the same side through small turns. Let the player pass before
  // following a reversal, and brake before reaching the resting distance.
  let spacing = 56;
  if (grounded && floor.w) {
    const edge = dir > 0 ? floor.x : floor.x + floor.w - follower.w;
    spacing = Math.min(spacing, Math.max(0, dir * (leader.x - edge)));
  }
  let target = leader.x - dir * spacing;
  let assisting = false;
  for (const btn of level.buttons) {
    if (btn.requiredWeight < 2 || !grounded || Math.abs(leader.y + leader.h - btn.y) > 10) continue;
    if (leader.x + leader.w < btn.x || leader.x > btn.x + btn.w) continue;
    if (level.gates.some(g => g.id === btn.targetGate && g.latchedOpen)) continue;
    target = clamp(leader.x - dir * 44, btn.x, btn.x + btn.w - follower.w);
    assisting = true;
    break;
  }

  // Recover once on a known landing instead of jumping back over a gap.
  const stuck = grounded && distance > 90 && Math.abs(follower.vx) < 10 && follower.onGround;
  follower.catchupTimer = stuck ? follower.catchupTimer + dt : 0;
  if (grounded && (distance > 360 || follower.catchupTimer > .85 || height > 175)) {
    const landing = floor.w ? clamp(target, floor.x, floor.x + floor.w - follower.w) : leader.x;
    follower.catchupArc = {
      sx: follower.x, sy: follower.y, ex: landing, ey: leader.y, t: 0, dur: .38,
    };
    follower.onGround = false;
    follower.groundRef = null;
    follower.catchupTimer = 0;
    trail.length = 0;
    return input;
  }

  const dx = target - follower.x;
  const ahead = approaching && distance >= spacing - 14;
  const room = assisting || distance > spacing + 6 || ahead;
  if (room) {
    const speed = (ahead ? leader.vx : 0) + dx * 6;
    // A small speed reserve lets José keep up with Ane on long runs.
    input.move = clamp(speed / follower.maxSpeed, -1.22, 1.22);
    if ((!assisting && input.move * dir < 0) || Math.abs(speed) < 12) input.move = 0;
  }
  if (!input.move && distance < 85 && follower.onGround && grounded &&
      follower.idleTime > .7 && leader.idleTime > .7) {
    if (dir) follower.facing = dir;
    if (follower.heartTimer <= 0 && Math.random() < dt * .5) {
      follower.heartTimer = 4.2;
      setExpression(follower, 'laugh', .9);
      setExpression(leader, 'laugh', .9);
    }
  }

  // Consume each takeoff once, discarding points behind us or on an old route.
  while (trail.length) {
    const point = trail[0];
    if (level.time - point.time < 1.3 && point.dir === dir &&
        (point.x - follower.x) * dir >= -16) break;
    trail.shift();
  }
  const moving = input.move * dir > 0 && !assisting;
  const takeoff = trail[0] && (trail[0].x - follower.x) * dir <= 8;
  const climb = grounded && height > 42 && height <= 145 && distance < 155;
  const crossing = distance > 72 && hasGapAhead(follower, dir, level);
  if (follower.onGround && follower.aiJumpCooldown <= 0 &&
      (climb || (moving && (takeoff || crossing || hasWallAhead(follower, dir, level) ||
        hasThreatAhead(follower, dir, level))))) {
    if (takeoff) trail.shift();
    input.jumpJustPressed = true;
    follower.aiJumpCooldown = .32;
  }
  input.jumpHeld = input.jumpJustPressed || (!follower.onGround && follower.vy < 0);
  input.dropDown = grounded && height < -45 && level.oneways.includes(follower.groundRef);
  return input;
}

function hasWallAhead(char, dir, level) {
  if (dir === 0) return false;
  const probeX = dir > 0 ? char.x + char.w + 4 : char.x - 16;
  const probeY = char.y + 10;
  for (const s of level.solids) {
    if (s.slope) continue;
    if (aabb(probeX, probeY, 12, char.h - 14, s.x, s.y, s.w, s.h)) {
      return true;
    }
  }
  for (const cr of level.crates) {
    if (aabb(probeX, probeY, 12, char.h - 14, cr.x, cr.y, cr.w, cr.h)) {
      return true;
    }
  }
  return false;
}

function hasGapAhead(char, dir, level) {
  if (dir === 0) return false;
  const footX = dir > 0 ? char.x + char.w + 18 : char.x - 18;
  const footY = char.y + char.h + 10;
  for (const s of level.solids) {
    if (s.slope) {
      if (footX >= s.x && footX <= s.x + s.w) return false;
      continue;
    }
    if (footX >= s.x && footX <= s.x + s.w && footY >= s.y - 6 && footY <= s.y + 60) {
      return false;
    }
  }
  for (const p of level.oneways) {
    if (footX >= p.x && footX <= p.x + p.w && footY >= p.y - 6 && footY <= p.y + 50) {
      return false;
    }
  }
  for (const m of level.movingPlatforms) {
    if (footX >= m.x && footX <= m.x + m.w && footY >= m.y - 10 && footY <= m.y + 50) {
      return false;
    }
  }
  for (const b of level.buoys) {
    if (footX >= b.x && footX <= b.x + b.w && footY >= b.y - 10 && footY <= b.y + 50) {
      return false;
    }
  }
  for (const ss of level.seesaws) {
    if (Math.abs(footX - ss.cx) <= ss.length * 0.5) return false;
  }
  return true;
}

function hasThreatAhead(char, dir, level) {
  if (dir === 0 || !level.threats) return false;
  const probeX = dir > 0 ? char.x + char.w : char.x - 56;
  for (const th of level.threats) {
    if (th.stunTimer > 0) continue;
    if (aabb(probeX, char.y - 8, 56, char.h + 12, th.x, th.y, th.w, th.h)) {
      return true;
    }
  }
  return false;
}

// Evaluate active leader interactions with threats (returns { type: 'stomp' | 'hit', threat } or null)
export function checkLeaderThreats(leader, level) {
  if (!level.threats || leader.catchupArc) return null;
  for (const th of level.threats) {
    if (th.stunTimer > 0) continue;
    // Slightly forgiving inner hitbox so dodges feel crisp and fair
    const pad = 5;
    if (!aabb(
      leader.x + 3, leader.y + 4, leader.w - 6, leader.h - 4,
      th.x + pad, th.y + pad, th.w - pad * 2, th.h - pad * 2
    )) {
      continue;
    }

    if (th.type === 'whirlwind' && leader.sprintTimer > 0) {
      th.stunTimer = 6.5;
      return { type: 'sprint', threat: th };
    }

    // Quero-Quero birds can be stomped from above!
    const stompWindow = th.type === 'quero' && leader.vy > 40 && (leader.y + leader.h) <= (th.y + th.h * 0.62);
    if (stompWindow) {
      th.stunTimer = 4.2;
      leader.vy = -590;
      leader.scaleX = 0.78;
      leader.scaleY = 1.24;
      setExpression(leader, 'laugh', 0.7);
      return { type: 'stomp', threat: th };
    }

    // Otherwise, if not invulnerable, trigger a playful knockback hit!
    if (leader.invulnTimer <= 0) {
      leader.invulnTimer = 1.65;
      const pushDir = (leader.x + leader.w * 0.5) < (th.x + th.w * 0.5) ? -1 : 1;
      leader.vx = pushDir * 290;
      leader.vy = -420;
      leader.onGround = false;
      leader.scaleX = 1.22;
      leader.scaleY = 0.8;
      setExpression(leader, 'surprised', 0.9);
      return { type: 'hit', threat: th };
    }
  }
  return null;
}

// ============================================================================
// BOY'S AXOLOTL SQUAD POWER — Summons multiple helper axolotls against enemies!
// ============================================================================
const AXOLOTL_VARIANTS = ['blue', 'lavender', 'cyan', 'pink'];

export function spawnAxolotlSquad(boy, level, particles, audio) {
  if (!level.axolotls) level.axolotls = [];
  const originX = boy.x + boy.w * 0.5 + boy.facing * 12;
  const originY = boy.y + 18;
  const count = 4;

  for (let i = 0; i < count; i++) {
    const spreadVx = boy.facing * (185 + i * 48) + (Math.random() - 0.5) * 35;
    const spreadVy = -(230 + i * 52);
    level.axolotls.push({
      x: originX - 13,
      y: originY - 10,
      w: 26,
      h: 18,
      vx: spreadVx,
      vy: spreadVy,
      facing: boy.facing,
      onGround: false,
      hopTimer: 0.15 + i * 0.08,
      life: 6.5,
      maxLife: 6.5,
      variant: AXOLOTL_VARIANTS[i % AXOLOTL_VARIANTS.length],
      spinTimer: 0,
      hits: 0,
      anim: Math.random() * 6,
    });
  }

  // Cap active helper axolotls cleanly for smooth 60fps on mobile
  while (level.axolotls.length > 10) {
    level.axolotls.shift();
  }

  audio.playAxolotlSummon();
  particles.spawnSparkles(originX, originY, '#99a8f2', 14);
  particles.spawnSparkles(originX, originY, '#ee8e33', 8);
  particles.spawnPopup(originX, originY - 22, 'AXOLOTL SQUAD!', '#b1bef5');
}

export function updateHelperAxolotls(level, dt, particles, audio) {
  const takedowns = [];
  if (!level.axolotls || level.axolotls.length === 0) return takedowns;

  for (let i = level.axolotls.length - 1; i >= 0; i--) {
    const ax = level.axolotls[i];
    ax.life -= dt;
    ax.anim += dt * 12;
    ax.hopTimer -= dt;
    ax.spinTimer = Math.max(0, ax.spinTimer - dt);

    if (ax.life <= 0) {
      particles.spawnSparkles(ax.x + ax.w * 0.5, ax.y + ax.h * 0.5, '#96a4e6', 6);
      level.axolotls.splice(i, 1);
      continue;
    }

    // 1. Seek nearest active enemy within 480px!
    let target = null;
    let bestDist = 480;
    for (const th of (level.threats || [])) {
      if (th.stunTimer > 0) continue;
      const d = Math.hypot((th.x + th.w * 0.5) - (ax.x + ax.w * 0.5), (th.y + th.h * 0.5) - (ax.y + ax.h * 0.5));
      if (d < bestDist) {
        bestDist = d;
        target = th;
      }
    }

    if (target) {
      const dx = (target.x + target.w * 0.5) - (ax.x + ax.w * 0.5);
      const dy = (target.y + target.h * 0.5) - (ax.y + ax.h * 0.5);
      const wantDir = dx >= 0 ? 1 : -1;
      ax.facing = wantDir;
      ax.vx = lerp(ax.vx, wantDir * 335, Math.min(1, dt * 8));

      // Leap up eagerly toward aerial enemies (like Pequis) or ledges!
      if (ax.onGround && (dy < -24 || (Math.abs(dx) < 120 && ax.hopTimer <= 0))) {
        ax.vy = dy < -50 ? -555 : -370;
        ax.onGround = false;
        ax.hopTimer = 0.34;
      }
    } else {
      // Playfully scamper & hop ahead scouting!
      ax.vx = lerp(ax.vx, ax.facing * 230, Math.min(1, dt * 4));
      if (ax.onGround && ax.hopTimer <= 0) {
        ax.vy = -275;
        ax.onGround = false;
        ax.hopTimer = 0.32 + Math.random() * 0.2;
      }
    }

    // Gravity
    ax.vy = Math.min(MAX_FALL * 0.85, ax.vy + GRAVITY * 0.82 * dt);

    // Move X & bounce softly off walls
    ax.x += ax.vx * dt;
    if (ax.x < 10) {
      ax.x = 10;
      ax.facing = 1;
      ax.vx = Math.abs(ax.vx);
    } else if (ax.x + ax.w > level.width - 10) {
      ax.x = level.width - 10 - ax.w;
      ax.facing = -1;
      ax.vx = -Math.abs(ax.vx);
    }
    for (const s of level.solids) {
      if (s.slope) continue;
      if (aabb(ax.x, ax.y, ax.w, ax.h, s.x, s.y, s.w, s.h)) {
        if (ax.vx > 0) ax.x = s.x - ax.w;
        else ax.x = s.x + s.w;
        // Try hopping over low walls, otherwise flip direction
        if (ax.onGround) {
          ax.vy = -420;
          ax.onGround = false;
        } else {
          ax.facing = -ax.facing;
          ax.vx = ax.facing * 200;
        }
      }
    }

    // Move Y & land on solids / slopes / oneways / buoys
    const prevBottom = ax.y + ax.h;
    ax.y += ax.vy * dt;
    ax.onGround = false;

    for (const s of level.solids) {
      if (s.slope) {
        const cx = ax.x + ax.w * 0.5;
        if (cx >= s.x && cx <= s.x + s.w) {
          const topY = getRampTopAt(s, cx);
          if (ax.vy >= 0 && prevBottom <= topY + 20 && ax.y + ax.h >= topY - 2) {
            ax.y = topY - ax.h;
            ax.vy = 0;
            ax.onGround = true;
          }
        }
        continue;
      }
      if (aabb(ax.x, ax.y, ax.w, ax.h, s.x, s.y, s.w, s.h)) {
        if (ax.vy >= 0 && prevBottom <= s.y + 18) {
          ax.y = s.y - ax.h;
          ax.vy = 0;
          ax.onGround = true;
        } else if (ax.vy < 0) {
          ax.y = s.y + s.h;
          ax.vy = 0;
        }
      }
    }
    for (const p of level.oneways) {
      if (ax.vy >= 0 && ax.x + ax.w > p.x && ax.x < p.x + p.w && prevBottom <= p.y + 14 && ax.y + ax.h >= p.y) {
        ax.y = p.y - ax.h;
        ax.vy = 0;
        ax.onGround = true;
      }
    }
    // Axolotls LOVE water — bounce playfully off Lago Paranoá surface with a splash!
    for (const w of level.waters) {
      if (aabb(ax.x, ax.y, ax.w, ax.h, w.x, w.y + 4, w.w, w.h)) {
        ax.y = w.y - ax.h + 4;
        ax.vy = -340;
        ax.onGround = false;
        particles.spawnSplash(ax.x + ax.w * 0.5, w.y + 6, 5);
      }
    }

    // 2. Attack / Stun any active enemy on contact!
    for (const th of (level.threats || [])) {
      if (th.stunTimer > 0) continue;
      if (aabb(ax.x - 4, ax.y - 4, ax.w + 8, ax.h + 8, th.x, th.y, th.w, th.h)) {
        th.stunTimer = 6.5; // Knocked out / harmless for 6.5 seconds!
        ax.vy = -330;
        ax.vx = -ax.facing * 140;
        ax.spinTimer = 0.45;
        ax.hits += 1;
        takedowns.push({ x: th.x + th.w * 0.5, y: th.y, threat: th });
        particles.spawnSparkles(th.x + th.w * 0.5, th.y + th.h * 0.5, '#96a4e6', 14);
        particles.spawnHearts(ax.x + ax.w * 0.5, ax.y, 2);
        audio.playStomp();
        break;
      }
    }
  }

  return takedowns;
}
