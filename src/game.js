// Main game loop, camera, particle effects, input handling, and HUD wiring

import {
  createCharacter,
  updateWorldObstacles,
  stepCharacterPhysics,
  computeCompanionInput,
  setExpression,
  aabb,
  clamp,
  lerp,
} from './physics.js';
import { drawCharacter } from './characters.js';
import { drawBrasiliaBackground, drawLevelWorld } from './brasilia.js';
import { createLevel, getLevelCount } from './levels.js';
import { SoundEngine } from './audio.js';

class ParticleSystem {
  constructor() {
    this.items = [];
    this.petals = [];
  }

  reset(level) {
    this.items = [];
    this.petals = [];
    const pink = level.theme === 'sunset';
    for (let i = 0; i < 28; i++) {
      this.petals.push({
        x: Math.random() * 1400,
        y: Math.random() * 720,
        vx: -18 - Math.random() * 24,
        vy: 14 + Math.random() * 20,
        size: 3.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 3,
        color: pink
          ? (Math.random() < 0.5 ? '#ff85be' : '#f2579c')
          : (Math.random() < 0.5 ? '#ffd426' : '#ffe875'),
      });
    }
  }

  spawnDust(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      this.items.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: (Math.random() - 0.5) * 90,
        vy: -25 - Math.random() * 55,
        r: 3.5 + Math.random() * 4.5,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.55,
        color: '#f2e8d8',
      });
    }
  }

  spawnSplash(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      this.items.push({
        kind: 'splash',
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: (Math.random() - 0.5) * 170,
        vy: -130 - Math.random() * 190,
        r: 2.8 + Math.random() * 3.2,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.65,
        color: '#c8f2ff',
      });
    }
  }

  spawnSparkles(x, y, color = '#ffe066', count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 130;
      this.items.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        r: 3 + Math.random() * 3.2,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.7,
        color,
      });
    }
  }

  spawnHearts(x, y, count = 3) {
    for (let i = 0; i < count; i++) {
      this.items.push({
        kind: 'heart',
        x: x + (Math.random() - 0.5) * 20,
        y: y - Math.random() * 8,
        vx: (Math.random() - 0.5) * 40,
        vy: -55 - Math.random() * 45,
        r: 6 + Math.random() * 2.5,
        life: 0.85,
        maxLife: 0.85,
        color: '#f05d7b',
      });
    }
  }

  spawnSpeedLine(x, y, dir) {
    this.items.push({
      kind: 'line',
      x,
      y: y + (Math.random() - 0.5) * 20,
      vx: dir * 180,
      vy: 0,
      r: 18 + Math.random() * 14,
      life: 0.22,
      maxLife: 0.22,
      color: 'rgba(255,255,255,0.85)',
    });
  }

  update(dt, viewW, viewH) {
    // Ambient drifting Ipê petals in screen space
    for (const p of this.petals) {
      p.x += (p.vx + Math.sin(p.rot) * 12) * dt;
      p.y += p.vy * dt;
      p.rot += p.rotVel * dt;
      if (p.x < -20) p.x = viewW + 20;
      if (p.y > viewH + 20) {
        p.y = -15;
        p.x = Math.random() * (viewW + 120);
      }
    }

    // World particles
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.life -= dt;
      if (it.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      if (it.kind === 'splash') it.vy += 640 * dt;
      else if (it.kind === 'spark') it.vy += 180 * dt;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
    }
  }

  drawWorld(ctx) {
    for (const it of this.items) {
      const alpha = clamp(it.life / it.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (it.kind === 'dust' || it.kind === 'splash') {
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r * (0.6 + 0.4 * alpha), 0, Math.PI * 2);
        ctx.fill();
      } else if (it.kind === 'spark') {
        ctx.fillStyle = it.color;
        ctx.translate(it.x, it.y);
        ctx.rotate(alpha * 4);
        ctx.fillRect(-it.r * 0.5, -it.r * 0.5, it.r, it.r);
      } else if (it.kind === 'line') {
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(it.x, it.y);
        ctx.lineTo(it.x + it.r, it.y);
        ctx.stroke();
      } else if (it.kind === 'heart') {
        ctx.fillStyle = it.color;
        ctx.translate(it.x, it.y);
        const s = it.r * 0.14;
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.bezierCurveTo(-7, -3, -8, -11, 0, -6);
        ctx.bezierCurveTo(8, -11, 7, -3, 0, 4);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawScreenPetals(ctx) {
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

class BrasiliaDuoGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.audio = new SoundEngine();
    this.particles = new ParticleSystem();

    this.state = 'select'; // 'select' | 'playing' | 'stage_clear' | 'victory'
    this.stageIndex = 0;
    this.activeId = 'girl'; // 'girl' | 'boy'
    this.level = createLevel(0);
    this.chars = {};
    this.trail = [];
    this.trailTimer = 0;
    this.blossomCombo = 0;
    this.totalBlossoms = 0;
    this.collectedBlossoms = 0;
    this.collectedSnacks = 0;
    this.totalSnacks = 0;
    this.swapFlash = 0;

    // Camera & responsive virtual viewport
    this.camX = 0;
    this.camY = 0;
    this.viewW = 1280;
    this.viewH = 720;
    this.worldScale = 1;
    this.isTouchDevice = false;

    // Input state
    this.keys = new Set();
    this.justPressed = new Set();
    this.touch = { left: false, right: false, jump: false, jumpFresh: false, ability: false, abilityFresh: false };

    // Fixed-timestep accumulator (60Hz simulation)
    this.lastFrame = performance.now();
    this.accum = 0;
    this.FIXED_DT = 1 / 60;

    this._initUI();
    this._initInput();
    this._resize();
    window.addEventListener('resize', () => this._resize());

    // Load preview world in background behind Character Selection screen
    this.loadStage(0, 'girl', false);
    requestAnimationFrame((t) => this._loop(t));
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const cssW = Math.max(320, rect.width);
    const cssH = Math.max(300, rect.height);

    // Responsive uniform zoom so phones (portrait or landscape) see plenty of the level
    // without tiny sprites or stretched aspect ratios!
    let scale = 1;
    if (cssW < 820 || cssH < 560) {
      const scaleForWidth = cssW / 760;
      const scaleForHeight = cssH / 620;
      scale = clamp(Math.min(scaleForWidth, scaleForHeight), 0.56, 0.92);
    }
    this.worldScale = scale;
    this.viewW = cssW / scale;
    this.viewH = cssH / scale;

    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  }

  _initUI() {
    this.elSelect = document.getElementById('select-overlay');
    this.elHud = document.getElementById('hud');
    this.elClear = document.getElementById('clear-overlay');
    this.elTouch = document.getElementById('touch-controls');
    this.elTouchAbility = document.getElementById('touch-ability');
    this.elStageName = document.getElementById('hud-stage-name');
    this.elStageSub = document.getElementById('hud-stage-sub');
    this.elBlossomCount = document.getElementById('hud-blossoms');
    this.elSnackCount = document.getElementById('hud-snacks');
    this.elProgressBar = document.getElementById('hud-progress-fill');
    this.elActiveImg = document.getElementById('hud-active-img');
    this.elActiveName = document.getElementById('hud-active-name');
    this.elActivePower = document.getElementById('hud-active-power');
    this.elPartnerImg = document.getElementById('hud-partner-img');
    this.elMuteBtn = document.getElementById('btn-mute');
    this.elClearTitle = document.getElementById('clear-title');
    this.elClearDesc = document.getElementById('clear-desc');
    this.elClearStats = document.getElementById('clear-stats');
    this.elNextStageBtn = document.getElementById('btn-next-stage');

    // Character Selection cards
    document.getElementById('pick-girl').addEventListener('click', () => {
      this.audio.unlock();
      this.startWithCharacter('girl');
    });
    document.getElementById('pick-boy').addEventListener('click', () => {
      this.audio.unlock();
      this.startWithCharacter('boy');
    });

    // Stage pills on selection screen
    document.querySelectorAll('.stage-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.stage-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.stageIndex = Number(btn.dataset.stage);
        this.loadStage(this.stageIndex, this.activeId, false);
      });
    });

    // HUD buttons
    document.getElementById('btn-swap').addEventListener('click', () => {
      this.audio.unlock();
      this.swapCharacter();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.unlock();
      this.loadStage(this.stageIndex, this.activeId, true);
    });
    document.getElementById('btn-menu').addEventListener('click', () => {
      this.state = 'select';
      this.elSelect.classList.remove('hidden');
      this.elHud.classList.add('hidden');
      this.elClear.classList.add('hidden');
      this.elTouch.classList.add('hidden');
      this._clearTouchInputs();
    });
    this.elMuteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.elMuteBtn.textContent = muted ? '🔇' : '🔊';
      this.elMuteBtn.title = muted ? 'Unmute Sound' : 'Mute Sound';
    });

    // Clear / Next stage buttons
    this.elNextStageBtn.addEventListener('click', () => {
      this.audio.unlock();
      if (this.stageIndex + 1 < getLevelCount()) {
        this.stageIndex += 1;
        this.loadStage(this.stageIndex, this.activeId, true);
      } else {
        this.stageIndex = 0;
        this.loadStage(0, this.activeId, true);
      }
    });
    document.getElementById('btn-replay-stage').addEventListener('click', () => {
      this.audio.unlock();
      this.loadStage(this.stageIndex, this.activeId, true);
    });

    // Mobile / Multi-Touch Arcade Controls (with smooth left-right thumb sliding!)
    const activateTouchMode = () => {
      if (!this.isTouchDevice) {
        this.isTouchDevice = true;
        document.body.classList.add('touch-active');
      }
    };
    window.addEventListener('touchstart', activateTouchMode, { passive: true });
    if (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
      activateTouchMode();
    }

    // Unified D-Pad container allows sliding left thumb smoothly between Left & Right!
    const dpad = document.getElementById('touch-dpad');
    const btnLeft = document.getElementById('touch-left');
    const btnRight = document.getElementById('touch-right');
    if (dpad && btnLeft && btnRight) {
      let dpadPointerId = null;
      const updateDpadFromX = (clientX) => {
        const r = dpad.getBoundingClientRect();
        const mid = r.left + r.width * 0.5;
        const goLeft = clientX < mid;
        this.touch.left = goLeft;
        this.touch.right = !goLeft;
        btnLeft.classList.toggle('pressed', goLeft);
        btnRight.classList.toggle('pressed', !goLeft);
      };
      const releaseDpad = () => {
        dpadPointerId = null;
        this.touch.left = false;
        this.touch.right = false;
        btnLeft.classList.remove('pressed');
        btnRight.classList.remove('pressed');
      };
      dpad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        activateTouchMode();
        this.audio.unlock();
        dpadPointerId = e.pointerId;
        dpad.setPointerCapture?.(e.pointerId);
        updateDpadFromX(e.clientX);
      });
      dpad.addEventListener('pointermove', (e) => {
        if (e.pointerId !== dpadPointerId) return;
        e.preventDefault();
        updateDpadFromX(e.clientX);
      });
      dpad.addEventListener('pointerup', (e) => {
        if (e.pointerId === dpadPointerId) releaseDpad();
      });
      dpad.addEventListener('pointercancel', releaseDpad);
    }

    const bindHold = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      let activePid = null;
      const down = (e) => {
        e.preventDefault();
        activateTouchMode();
        this.audio.unlock();
        activePid = e.pointerId;
        el.setPointerCapture?.(e.pointerId);
        if (!this.touch[key]) {
          if (key === 'jump') this.touch.jumpFresh = true;
          if (key === 'ability') this.touch.abilityFresh = true;
        }
        this.touch[key] = true;
        el.classList.add('pressed');
      };
      const up = (e) => {
        if (activePid !== null && e.pointerId !== activePid) return;
        e.preventDefault();
        activePid = null;
        this.touch[key] = false;
        el.classList.remove('pressed');
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    };
    bindHold('touch-jump', 'jump');
    bindHold('touch-ability', 'ability');

    const touchSwap = document.getElementById('touch-swap');
    if (touchSwap) {
      touchSwap.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        activateTouchMode();
        this.audio.unlock();
        this.swapCharacter();
      });
    }
  }

  _clearTouchInputs() {
    this.touch.left = false;
    this.touch.right = false;
    this.touch.jump = false;
    this.touch.jumpFresh = false;
    this.touch.ability = false;
    this.touch.abilityFresh = false;
    document.querySelectorAll('.touch-btn.pressed').forEach(el => el.classList.remove('pressed'));
  }

  _initInput() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      this.audio.unlock();

      if (this.state === 'playing') {
        if (!this.keys.has(code)) {
          this.justPressed.add(code);
          if (code === 'Tab' || code === 'KeyE' || code === 'KeyQ') {
            this.swapCharacter();
          } else if (code === 'KeyR') {
            this.loadStage(this.stageIndex, this.activeId, true);
          }
        }
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  startWithCharacter(id) {
    this.activeId = id;
    this.loadStage(this.stageIndex, id, true);
  }

  loadStage(index, activeId, startPlaying = true) {
    this.stageIndex = index;
    this.activeId = activeId;
    this.level = createLevel(index);
    this.particles.reset(this.level);

    const sx = this.level.spawn.x;
    const sy = this.level.spawn.y;
    // Place active character slightly ahead and companion right beside them!
    this.chars = {
      girl: createCharacter('girl', activeId === 'girl' ? sx + 26 : sx - 28, sy),
      boy: createCharacter('boy', activeId === 'boy' ? sx + 26 : sx - 28, sy),
    };
    this.trail = [];
    this.trailTimer = 0;
    this.blossomCombo = 0;

    this.totalBlossoms = this.level.collectibles.filter(c => c.type === 'blossom').length;
    this.totalSnacks = this.level.collectibles.filter(c => c.type !== 'blossom').length;
    this.collectedBlossoms = 0;
    this.collectedSnacks = 0;

    this.camX = 0;
    this.camY = Math.max(0, this.level.height - this.viewH);

    if (startPlaying) {
      this.state = 'playing';
      this.elSelect.classList.add('hidden');
      this.elClear.classList.add('hidden');
      this.elHud.classList.remove('hidden');
      this.elTouch.classList.remove('hidden');
      this._clearTouchInputs();
    } else {
      this.elTouch.classList.add('hidden');
    }
    this._syncHud();
  }

  swapCharacter() {
    if (this.state !== 'playing') return;
    this.activeId = this.activeId === 'girl' ? 'boy' : 'girl';
    this.trail = [];
    const leader = this.chars[this.activeId];
    const partner = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    setExpression(leader, 'laugh', 0.65);
    setExpression(partner, 'curious', 0.55);
    this.swapFlash = 0.4;
    this.particles.spawnSparkles(
      leader.x + leader.w * 0.5,
      leader.y + leader.h * 0.4,
      this.activeId === 'girl' ? '#ffca28' : '#4cc3c9',
      12
    );
    this.audio.playSwapCharacter(this.activeId === 'girl');
    this._syncHud();
  }

  _syncHud() {
    const isGirl = this.activeId === 'girl';
    this.elStageName.textContent = `${this.stageIndex + 1}. ${this.level.name}`;
    this.elStageSub.textContent = this.level.subtitle;
    this.elBlossomCount.textContent = `${this.collectedBlossoms} / ${this.totalBlossoms}`;
    this.elSnackCount.textContent = `${this.collectedSnacks} / ${this.totalSnacks}`;

    this.elActiveImg.src = isGirl ? './assets/girl_avatar.png' : './assets/boy_avatar.png';
    this.elPartnerImg.src = isGirl ? './assets/boy_avatar.png' : './assets/girl_avatar.png';
    this.elActiveName.textContent = isGirl ? 'The Little Girl' : 'The Little Boy';
    this.elActivePower.textContent = isGirl ? 'Shift: Red Tricycle Zoom' : 'Hold Shift/Space: Axolotl Glide';
    document.getElementById('hud-active-badge').dataset.char = this.activeId;
    if (this.elTouchAbility) {
      this.elTouchAbility.textContent = isGirl ? '🚲' : '🪁';
      this.elTouchAbility.setAttribute('aria-label', isGirl ? 'Red Tricycle Zoom' : 'Axolotl Glide');
    }
  }

  _readPlayerInput() {
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.touch.left;
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touch.right;
    const jumpHeld = this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.touch.jump;
    const jumpJustPressed =
      this.justPressed.has('Space') ||
      this.justPressed.has('ArrowUp') ||
      this.justPressed.has('KeyW') ||
      this.touch.jumpFresh;
    const abilityHeld =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.keys.has('KeyX') ||
      this.keys.has('KeyK') ||
      this.touch.ability;
    const abilityJustPressed =
      this.justPressed.has('ShiftLeft') ||
      this.justPressed.has('ShiftRight') ||
      this.justPressed.has('KeyX') ||
      this.justPressed.has('KeyK') ||
      this.touch.abilityFresh;
    const dropDown = this.keys.has('ArrowDown') || this.keys.has('KeyS');

    this.touch.jumpFresh = false;
    this.touch.abilityFresh = false;
    this.justPressed.clear();

    return {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jumpJustPressed,
      jumpHeld,
      abilityJustPressed,
      abilityHeld,
      glideHeld: jumpHeld,
      dropDown,
    };
  }

  _fixedStep(dt) {
    this.level.time += dt;
    this.swapFlash = Math.max(0, this.swapFlash - dt);

    const leader = this.chars[this.activeId];
    const follower = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    const allChars = [leader, follower];

    // Obstacles update even on title screen so the Brasília scene feels alive!
    updateWorldObstacles(this.level, dt, allChars, this.particles, this.audio);

    if (this.state === 'playing') {
      const playerInput = this._readPlayerInput();
      const prevOnGround = leader.onGround;

      stepCharacterPhysics(leader, playerInput, this.level, dt, this.particles, this.audio, follower);

      // Record breadcrumbs for the Always-Together companion AI
      const leaderJumped = prevOnGround && !leader.onGround && leader.vy < -150;
      this.trailTimer -= dt;
      if (leaderJumped || this.trailTimer <= 0) {
        const last = this.trail[this.trail.length - 1];
        if (!last || leaderJumped || Math.hypot(leader.x - last.x, leader.y - last.y) > 18) {
          this.trail.push({
            x: leader.x,
            y: leader.y,
            jumped: leaderJumped,
            onGround: leader.onGround,
          });
          if (this.trail.length > 90) this.trail.shift();
        }
        this.trailTimer = 0.06;
      }

      const aiInput = computeCompanionInput(follower, leader, this.trail, this.level, dt);
      stepCharacterPhysics(follower, aiInput, this.level, dt, this.particles, this.audio, leader);

      // Subtle floating heart when they share a warm smile together while idle
      if (follower.heartTimer > 4.15) {
        this.particles.spawnHearts((leader.x + follower.x) * 0.5 + 16, Math.min(leader.y, follower.y) - 8, 2);
      }

      // Check collectibles (either character can pick them up!)
      for (const col of this.level.collectibles) {
        if (col.collected) continue;
        for (const c of allChars) {
          const dx = (c.x + c.w * 0.5) - col.x;
          const dy = (c.y + c.h * 0.5) - col.y;
          if (dx * dx + dy * dy < 32 * 32) {
            col.collected = true;
            setExpression(c, 'laugh', 0.65);
            if (col.type === 'blossom') {
              this.collectedBlossoms += 1;
              this.audio.playCollectBlossom(this.blossomCombo++);
              this.particles.spawnSparkles(col.x, col.y, col.pink ? '#ff8ec6' : '#ffe042', 12);
            } else {
              this.collectedSnacks += 1;
              this.audio.playCollectSnack();
              this.particles.spawnHearts(col.x, col.y, 4);
              this.particles.spawnSparkles(col.x, col.y, '#ff9f68', 14);
            }
            this._syncHud();
            break;
          }
        }
      }

      // Check Stage Goal (both arrive or leader enters goal & companion hops right in!)
      const g = this.level.goal;
      if (aabb(leader.x, leader.y, leader.w, leader.h, g.x, g.y, g.w, g.h)) {
        this._completeStage();
      }

      // Update stage progress bar
      const pct = clamp(((leader.x - this.level.spawn.x) / (g.x - this.level.spawn.x)) * 100, 0, 100);
      this.elProgressBar.style.width = `${pct.toFixed(1)}%`;
    } else {
      // Gentle idle animation on title / clear screen
      for (const c of allChars) {
        c.idleTime += dt;
        c.blinkTimer -= dt;
        if (c.blinkTimer <= 0) {
          c.isBlinking = !c.isBlinking;
          c.blinkTimer = c.isBlinking ? 0.11 : 2.5 + Math.random() * 2;
        }
      }
    }

    // Smooth cinematic camera framing both kids with gentle lookahead
    const midX = lerp(leader.x, follower.x, 0.25) + leader.facing * 95;
    const midY = lerp(leader.y, follower.y, 0.25) - 35;
    const targetCamX = clamp(midX - this.viewW * 0.45, 0, Math.max(0, this.level.width - this.viewW));
    const targetCamY = clamp(
      midY - this.viewH * 0.54,
      Math.min(0, this.level.height - this.viewH),
      Math.max(0, this.level.height - this.viewH)
    );
    this.camX = lerp(this.camX, targetCamX, Math.min(1, dt * 6.5));
    this.camY = lerp(this.camY, targetCamY, Math.min(1, dt * 5.0));

    this.particles.update(dt, this.viewW, this.viewH);
  }

  _completeStage() {
    this.state = 'stage_clear';
    this.audio.playStageClear();
    const g = this.level.goal;
    this.particles.spawnSparkles(g.x + g.w * 0.5, g.y + 40, '#ffe066', 28);
    this.particles.spawnHearts(g.x + g.w * 0.5, g.y + 20, 8);
    setExpression(this.chars.girl, 'laugh', 5);
    setExpression(this.chars.boy, 'laugh', 5);

    const isLast = this.stageIndex + 1 >= getLevelCount();
    this.elClearTitle.textContent = isLast ? 'Brasília Adventure Complete!' : `${this.level.name} Cleared!`;
    this.elClearDesc.textContent = isLast
      ? 'You explored Esplanada, Congresso Nacional, Ponte JK, and arrived together at Palácio da Alvorada for sunset snacks!'
      : 'Both friends crossed the obstacles together! Ready for the next Brasília landmark?';
    this.elClearStats.innerHTML = `
      <div class="stat-chip">🌼 Ipê Blossoms: <strong>${this.collectedBlossoms} / ${this.totalBlossoms}</strong></div>
      <div class="stat-chip">🍉🍣 Snacks Found: <strong>${this.collectedSnacks} / ${this.totalSnacks}</strong></div>
    `;
    this.elNextStageBtn.textContent = isLast ? 'Play Again from Stage 1' : 'Next Brasília Stage →';
    this.elTouch.classList.add('hidden');
    this._clearTouchInputs();
    this.elClear.classList.remove('hidden');
  }

  _render() {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;

    ctx.clearRect(0, 0, w, h);

    // 1. Brasília Sky, Sun, Clouds & Parallax Landmarks
    drawBrasiliaBackground(ctx, w, h, this.camX, this.level, this.level.time);

    // 2. World space camera transform
    ctx.save();
    ctx.translate(-Math.round(this.camX), -Math.round(this.camY));

    // World platforms, murals, Ipê trees, interactive obstacles, collectibles & goal
    drawLevelWorld(ctx, this.level, this.level.time);

    // Subtle floating signpost hints in world
    if (this.state === 'playing' && this.level.hints) {
      for (const hint of this.level.hints) {
        drawWorldHint(ctx, hint.x, hint.y, hint.text);
      }
    }

    // Draw companion slightly behind, then active leader on top
    const follower = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    const leader = this.chars[this.activeId];
    drawCharacter(ctx, follower, false, this.level.time);
    drawCharacter(ctx, leader, true, this.level.time);

    // World particles (dust, splashes, hearts, sparkles)
    this.particles.drawWorld(ctx);

    ctx.restore();

    // 3. Ambient foreground drifting Ipê petals
    this.particles.drawScreenPetals(ctx);
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.accum += dt;

    while (this.accum >= this.FIXED_DT) {
      this._fixedStep(this.FIXED_DT);
      this.accum -= this.FIXED_DT;
    }

    this._render();
    requestAnimationFrame((t) => this._loop(t));
  }
}

function drawWorldHint(ctx, x, y, text) {
  ctx.save();
  ctx.font = '600 12px "Nunito", system-ui, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 12;
  const bw = metrics.width + padX * 2;
  const bh = 26;
  ctx.fillStyle = 'rgba(255, 250, 238, 0.9)';
  ctx.strokeStyle = 'rgba(59, 39, 30, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b271e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

// Expose instance for smooth debugging/inspection if needed
window.brasiliaGame = new BrasiliaDuoGame();
