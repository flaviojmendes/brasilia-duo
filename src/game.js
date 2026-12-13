import {foreground, skylineOffset} from './depth.js?v=9';
// Main game loop, camera, screen shake, floating score popups, hearts, timer, and HUD wiring

import {
  createCharacter,
  updateWorldObstacles,
  stepCharacterPhysics,
  computeCompanionInput,
  checkLeaderThreats,
  updateHelperAxolotls,
  setExpression,
  aabb,
  clamp,
  lerp,
} from './physics.js?v=6';
import { drawCharacter } from './characters.js?v=8';
import { drawBrasiliaBackground, drawLevelWorld, drawPostcard } from './brasilia.js?v=9';
import { createLevel, getLevelCount, STAGE_META } from './levels.js?v=6';
import { SoundEngine } from './audio.js?v=6';

const STORAGE_KEY = 'brasilia_duo_records_v1';

function formatTime(sec) {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveRecord(stageIdx, score, timeSec, stars) {
  const recs = loadRecords();
  const prev = recs[stageIdx];
  const next = {
    bestScore: Math.max(score, prev?.bestScore || 0),
    bestTime: prev?.bestTime ? Math.min(timeSec, prev.bestTime) : timeSec,
    stars: Math.max(stars, prev?.stars || 0),
  };
  recs[stageIdx] = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recs));
  } catch {
    // Ignore storage quota / private mode errors
  }
  return { isNewBest: !prev || score > prev.bestScore, record: next };
}

class ParticleSystem {
  constructor() {
    this.items = [];
    this.petals = [];
    this.popups = [];
  }

  reset(level) {
    this.items = [];
    this.petals = [];
    this.popups = [];
    const palette =
      level.theme === 'sunset'
        ? ['#ff85be', '#f2579c']
        : level.theme === 'midday'
          ? ['#c47ae8', '#9c4cc2']
          : ['#ffd426', '#ffe875'];
    for (let i = 0; i < 28; i++) {
      this.petals.push({
        x: Math.random() * 1400,
        y: Math.random() * 720,
        vx: -18 - Math.random() * 24,
        vy: 14 + Math.random() * 20,
        size: 3.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 3,
        color: palette[i % palette.length],
      });
    }
  }

  spawnPopup(x, y, text, color = '#fff7d6') {
    this.popups.push({
      x,
      y,
      text,
      color,
      vy: -58,
      life: 1.05,
      maxLife: 1.05,
    });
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

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= Math.pow(0.25, dt);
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

    // Crisp floating world score popups
    for (const pop of this.popups) {
      const alpha = clamp(pop.life / (pop.maxLife * 0.55), 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 14px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(59, 39, 30, 0.85)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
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

    this.state = 'select'; // 'select' | 'playing' | 'stage_clear'
    this.stageIndex = 0;
    this.activeId = 'girl';
    this.level = createLevel(0);
    this.chars = {};
    this.trail = [];
    this.trailTimer = 0;

    // Health, Checkpoints, Timer & Score!
    this.maxHearts = 3;
    this.hearts = 3;
    this.respawnPos = { x: 110, y: 500 };
    this.stageElapsed = 0;
    this.stageCollectionScore = 0;
    this.stageStomps = 0;
    this.totalRunScore = 0;
    this.blossomCombo = 0;
    this.comboTimer = 0;
    this.totalBlossoms = 0;
    this.collectedBlossoms = 0;
    this.collectedSnacks = 0;
    this.totalSnacks = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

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
    new ResizeObserver(([entry]) => {
      this.previewHeight = entry.target.offsetHeight;
    }).observe(document.querySelector('.postcard'));
    this._initInput();
    this._resize();
    window.addEventListener('resize', () => this._resize());

    this._refreshStagePills();
    this.loadStage(0, 'girl', false);
    requestAnimationFrame((t) => this._loop(t));
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const cssW = Math.max(320, rect.width);
    const cssH = Math.max(300, rect.height);

    // Responsive uniform scale:
    // - Portrait phones: frame the running lane and at least one landing ahead.
    // - Short landscape phones: frame ~540px virtual height so jump arcs are never clipped!
    // - Wider displays: keep the characters readable on large canvases.
    let scale = 1;
    if (cssW < cssH && cssW < 760) {
      scale = clamp(cssW / 515, 0.62, 1.08);
    } else if (cssW < 860 || cssH < 560) {
      scale = clamp(Math.min(cssW / 760, cssH / 560), 0.56, 0.95);
    }
    if(cssW >= 900 && cssH >= 600) {
      scale = clamp(Math.min(cssW / 920, cssH / 575),1,1.42);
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
    this.elTimer = document.getElementById('hud-timer');
    this.elScore = document.getElementById('hud-score');
    this.elHearts = document.getElementById('hud-hearts');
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
    this.elClearStars = document.getElementById('clear-stars');
    this.elClearStats = document.getElementById('clear-stats');
    this.elNextStageBtn = document.getElementById('btn-next-stage');

    document.getElementById('pick-girl').addEventListener('click', () => {
      this.audio.unlock();
      this.totalRunScore = 0;
      this.startWithCharacter('girl');
    });
    document.getElementById('pick-boy').addEventListener('click', () => {
      this.audio.unlock();
      this.totalRunScore = 0;
      this.startWithCharacter('boy');
    });

    document.querySelectorAll('.stage-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.stage-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.stageIndex = Number(btn.dataset.stage);
        this.loadStage(this.stageIndex, this.activeId, false);
      });
    });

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
      this._refreshStagePills();
      this.elSelect.classList.remove('hidden');
      this.elHud.classList.add('hidden');
      this.elClear.classList.add('hidden');
      this.elTouch.classList.add('hidden');
      this._clearTouchInputs();
    });
    this.elMuteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.elMuteBtn.setAttribute('aria-pressed', String(muted));
      this.elMuteBtn.title = muted ? 'Unmute Sound' : 'Mute Sound';
    });

    this.elNextStageBtn.addEventListener('click', () => {
      this.audio.unlock();
      if (this.stageIndex + 1 < getLevelCount()) {
        this.stageIndex += 1;
        this.loadStage(this.stageIndex, this.activeId, true);
      } else {
        this.stageIndex = 0;
        this.totalRunScore = 0;
        this.loadStage(0, this.activeId, true);
      }
    });
    document.getElementById('btn-replay-stage').addEventListener('click', () => {
      this.audio.unlock();
      this.loadStage(this.stageIndex, this.activeId, true);
    });

    // Mobile / Multi-Touch Arcade Controls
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

  _refreshStagePills() {
    const recs = loadRecords();
    document.querySelectorAll('.stage-pill').forEach((btn) => {
      const idx = Number(btn.dataset.stage);
      const meta = STAGE_META[idx];
      const rec = recs[idx];
      if (!meta) return;
      if (rec && rec.bestScore > 0) {
        const stars = '★'.repeat(rec.stars || 1);
        btn.innerHTML = `${meta.shortName} <span class="pill-star">${stars}</span>`;
      } else {
        btn.textContent = meta.shortName;
      }
      btn.classList.toggle('active', idx === this.stageIndex);
    });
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
    this.respawnPos = { x: sx, y: sy };
    this.chars = {
      girl: createCharacter('girl', activeId === 'girl' ? sx + 26 : sx - 28, sy),
      boy: createCharacter('boy', activeId === 'boy' ? sx + 26 : sx - 28, sy),
    };
    this.trail = [];
    this.trailTimer = 0;

    this.hearts = this.maxHearts;
    this.stageElapsed = 0;
    this.stageCollectionScore = 0;
    this.stageStomps = 0;
    this.blossomCombo = 0;
    this.comboTimer = 0;
    this.shakeTimer = 0;

    this.totalBlossoms = this.level.collectibles.filter(c => c.type === 'blossom').length;
    this.totalSnacks = this.level.collectibles.filter(c => c.type !== 'blossom').length;
    this.collectedBlossoms = 0;
    this.collectedSnacks = 0;

    const gY = this.level.groundY || 560;
    const isPortrait = this.viewH > this.viewW * 1.1;
    const groundAnchorRatio = isPortrait ? 0.68 : 0.78;
    this.camX = 0;
    this.camY = gY - this.viewH * groundAnchorRatio;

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
    this.particles.spawnSparkles(
      leader.x + leader.w * 0.5,
      leader.y + leader.h * 0.4,
      this.activeId === 'girl' ? '#ffca28' : '#4cc3c9',
      12
    );
    this.audio.playSwapCharacter(this.activeId === 'girl');
    this._syncHud();
  }

  _triggerShake(intensity = 6, duration = 0.22) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  _respawnAtCheckpoint() {
    this.hearts = this.maxHearts;
    this.stageCollectionScore = Math.max(0, this.stageCollectionScore - 150);
    const rx = this.respawnPos.x;
    const ry = this.respawnPos.y;
    const leader = this.chars[this.activeId];
    const follower = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    leader.x = rx + 20;
    leader.y = ry;
    leader.vx = 0;
    leader.vy = 0;
    leader.invulnTimer = 2.0;
    leader.catchupArc = null;
    follower.x = Math.max(16, rx - 30);
    follower.y = ry;
    follower.vx = 0;
    follower.vy = 0;
    follower.catchupArc = null;
    this.trail = [];
    this.audio.playRespawn();
    this.particles.spawnSparkles(rx + 20, ry + 20, '#ffe066', 18);
    this.particles.spawnPopup(rx + 20, ry - 18, 'CHECKPOINT RESPAWN!', '#ffe066');
    this._syncHud();
  }

  _syncHud() {
    const isGirl = this.activeId === 'girl';
    this.elStageName.textContent = `${this.stageIndex + 1}/${getLevelCount()} · ${this.level.name}`;
    this.elStageSub.textContent = `Par ${this.level.parTime}s`;
    this.elBlossomCount.textContent = `${this.collectedBlossoms}/${this.totalBlossoms}`;
    this.elSnackCount.textContent = `${this.collectedSnacks}/${this.totalSnacks}`;
    this.elScore.textContent = `${(this.totalRunScore + this.stageCollectionScore).toLocaleString()}`;
    this.elTimer.textContent = formatTime(this.stageElapsed);

    // Hearts display
    let heartHtml = '';
    for (let i = 0; i < this.maxHearts; i++) {
      heartHtml += i < this.hearts ? '<span class="heart-full">❤</span>' : '<span class="heart-empty">♡</span>';
    }
    this.elHearts.innerHTML = heartHtml;

    this.elActiveImg.src = isGirl ? './assets/girl_avatar.png' : './assets/boy_avatar.png';
    this.elPartnerImg.src = isGirl ? './assets/boy_avatar.png' : './assets/girl_avatar.png';
    this.elActiveName.textContent = isGirl ? 'The Little Girl' : 'The Little Boy';
    this.elActivePower.textContent = isGirl ? 'Shift: Red Tricycle Zoom' : 'Shift / X: Axolotl Squad!';
    document.getElementById('hud-active-badge').dataset.char = this.activeId;
    if (this.elTouchAbility) {
      if (isGirl) {
        this.elTouchAbility.innerHTML = `<svg viewBox="0 0 36 28" width="32" height="26" fill="none" stroke="white" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
          <circle cx="7" cy="20" r="5"/><circle cx="26" cy="18" r="8"/>
          <path d="M7 20L14 12L22 9M12 9L17 19H7M9 9H15M26 18L21 3H16"/>
        </svg>`;
        this.elTouchAbility.setAttribute('aria-label', 'Red Tricycle Zoom');
      } else {
        this.elTouchAbility.innerHTML = `<svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true"><path d="M5 6L1 2M9 5L9 1M23 5L23 1M27 6L31 2M27 12L31 12M5 12L1 12" stroke="#ee8e33" stroke-width="2.8" stroke-linecap="round"/><rect x="6" y="5" width="20" height="15" rx="3" fill="#b1bef5" stroke="#3b2419" stroke-width="1.8"/><rect x="10" y="10" width="3" height="3" fill="#332040"/><rect x="19" y="10" width="3" height="3" fill="#332040"/><rect x="14" y="12" width="4" height="2.2" fill="#dda6e3"/></svg>`;
        this.elTouchAbility.setAttribute('aria-label', 'Summon Axolotl Squad');
      }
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
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    const leader = this.chars[this.activeId];
    const follower = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    const allChars = [leader, follower];

    updateWorldObstacles(this.level, dt, allChars, this.particles, this.audio);

    if (this.state === 'playing') {
      this.stageElapsed += dt;
      this.elTimer.textContent = formatTime(this.stageElapsed);

      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.blossomCombo = 0;
      }

      const playerInput = this._readPlayerInput();
      const prevOnGround = leader.onGround;

      stepCharacterPhysics(leader, playerInput, this.level, dt, this.particles, this.audio, follower);

      // Record breadcrumbs for Always-Together companion AI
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

      // Checkpoints!
      for (const cp of (this.level.checkpoints || [])) {
        if (!cp.activated && Math.abs((leader.x + leader.w * 0.5) - cp.x) < 42 && Math.abs(leader.y - cp.y) < 110) {
          cp.activated = true;
          this.respawnPos = { x: cp.x - 10, y: cp.y - 60 };
          if (this.hearts < this.maxHearts) this.hearts += 1;
          this.stageCollectionScore += 100;
          this.audio.playCheckpoint();
          this.particles.spawnSparkles(cp.x, cp.y - 54, '#ffda38', 18);
          this.particles.spawnPopup(cp.x, cp.y - 78, 'CHECKPOINT! +100', '#ffe36e');
          this._syncHud();
        }
      }

      // Helper Axolotl Squad attacking enemies!
      const axTakedowns = updateHelperAxolotls(this.level, dt, this.particles, this.audio);
      if (axTakedowns.length > 0) {
        for (const td of axTakedowns) {
          this.stageStomps += 1;
          this.stageCollectionScore += 150;
          this._triggerShake(4, 0.14);
          this.particles.spawnPopup(td.x, td.y - 16, 'AXOLOTL +150!', '#b1bef5');
        }
        this._syncHud();
      }

      // Threats (Quero-Quero, Redemoinho, Spiky Pequi)
      const threatRes = checkLeaderThreats(leader, this.level);
      if (threatRes) {
        const tx = threatRes.threat.x + threatRes.threat.w * 0.5;
        const ty = threatRes.threat.y;
        if (threatRes.type === 'stomp') {
          this.stageStomps += 1;
          this.stageCollectionScore += 150;
          this.audio.playStomp();
          this._triggerShake(4, 0.14);
          this.particles.spawnSparkles(tx, ty, '#ffffff', 12);
          this.particles.spawnPopup(tx, ty - 14, 'BOUNCE +150!', '#a6ffcb');
          this._syncHud();
        } else if (threatRes.type === 'hit') {
          this.hearts = Math.max(0, this.hearts - 1);
          this.blossomCombo = 0;
          this.audio.playHit();
          this._triggerShake(8, 0.28);
          this.particles.spawnDust(leader.x + leader.w * 0.5, leader.y + leader.h * 0.5, 10);
          this.particles.spawnPopup(leader.x + leader.w * 0.5, leader.y - 16, 'OUCH!', '#ff857a');
          this._syncHud();
          if (this.hearts <= 0) {
            this._respawnAtCheckpoint();
          }
        }
      }

      // Idle smile hearts
      if (follower.heartTimer > 4.15) {
        this.particles.spawnHearts((leader.x + follower.x) * 0.5 + 16, Math.min(leader.y, follower.y) - 8, 2);
      }

      // Collectibles (Ipê Blossoms & Watermelon/Sushi Snacks — characters OR helper axolotls!)
      const collectors = [...allChars, ...(this.level.axolotls || [])];
      for (const col of this.level.collectibles) {
        if (col.collected) continue;
        for (const c of collectors) {
          const dx = (c.x + c.w * 0.5) - col.x;
          const dy = (c.y + c.h * 0.5) - col.y;
          if (dx * dx + dy * dy < 34 * 34) {
            col.collected = true;
            if (c.expression !== undefined) setExpression(c, 'laugh', 0.65);
            if (col.type === 'blossom') {
              this.collectedBlossoms += 1;
              const streakBonus = Math.min(100, this.blossomCombo * 20);
              const pts = 100 + streakBonus;
              this.stageCollectionScore += pts;
              this.audio.playCollectBlossom(this.blossomCombo++);
              this.comboTimer = 2.6;
              this.particles.spawnSparkles(col.x, col.y, col.pink ? '#ff8ec6' : '#ffe042', 12);
              this.particles.spawnPopup(col.x, col.y - 14, `+${pts}`, '#ffe770');
            } else {
              this.collectedSnacks += 1;
              this.stageCollectionScore += 350;
              this.audio.playCollectSnack();
              this.particles.spawnHearts(col.x, col.y, 4);
              this.particles.spawnSparkles(col.x, col.y, '#ff9f68', 14);
              this.particles.spawnPopup(col.x, col.y - 18, 'SNACK +350!', '#ffb580');
            }
            this._syncHud();
            break;
          }
        }
      }

      // Stage Goal
      const g = this.level.goal;
      if (aabb(leader.x, leader.y, leader.w, leader.h, g.x, g.y, g.w, g.h)) {
        this._completeStage();
      }

      const pct = clamp(((leader.x - this.level.spawn.x) / (g.x - this.level.spawn.x)) * 100, 0, 100);
      this.elProgressBar.style.width = `${pct.toFixed(1)}%`;
    } else {
      for (const c of allChars) {
        c.idleTime += dt;
        c.blinkTimer -= dt;
        if (c.blinkTimer <= 0) {
          c.isBlinking = !c.isBlinking;
          c.blinkTimer = c.isBlinking ? 0.11 : 2.5 + Math.random() * 2;
        }
      }
    }

    // Smooth camera framing both kids with lookahead & rock-solid ground-plane anchor!
    const gY = this.level.groundY || 560;
    const isPortrait = this.viewH > this.viewW * 1.1;
    const groundAnchorRatio = isPortrait ? 0.68 : 0.78;
    const baseCamY = gY - this.viewH * groundAnchorRatio;

    const midX = lerp(leader.x, follower.x, 0.25) + leader.facing * (isPortrait ? 55 : 95);
    const midY = lerp(leader.y, follower.y, 0.25);
    // Gently lift camera if players climb high platforms, while keeping ground solidly anchored!
    const climbLift = Math.min(0, midY - (gY - 125));
    const targetCamX = clamp(midX - this.viewW * 0.44, 0, Math.max(0, this.level.width - this.viewW));
    const targetCamY = baseCamY + climbLift * 0.7;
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

    // Score Breakdown: Time Taken Bonus + Collections & Stomps + Remaining Hearts!
    const baseFinish = 500;
    const timeBonus = Math.max(0, Math.round((this.level.parTime - this.stageElapsed) * 30));
    const heartBonus = this.hearts * 150;
    const stageTotal = this.stageCollectionScore + baseFinish + timeBonus + heartBonus;
    this.totalRunScore += stageTotal;

    // 1 to 3 Star rating based on collections + beating par time
    const collectRatio =
      (this.collectedBlossoms + this.collectedSnacks * 2) /
      Math.max(1, this.totalBlossoms + this.totalSnacks * 2);
    let stars = 1;
    if (collectRatio >= 0.6 || this.stageElapsed <= this.level.parTime) stars = 2;
    if (collectRatio >= 0.85 && this.stageElapsed <= this.level.parTime * 1.05) stars = 3;

    const { isNewBest, record } = saveRecord(this.stageIndex, stageTotal, this.stageElapsed, stars);
    this._refreshStagePills();

    const isLast = this.stageIndex + 1 >= getLevelCount();
    this.elClearTitle.textContent = isLast ? 'Brasília Adventure Complete!' : `${this.level.name} Cleared!`;
    this.elClearDesc.textContent = isLast
      ? `You conquered all 5 Brasília landmarks! Total Adventure Score: ${this.totalRunScore.toLocaleString()} pts!`
      : `Time: ${formatTime(this.stageElapsed)} (Par ${this.level.parTime}s)${isNewBest ? ' · 🏆 New Record!' : ''}`;

    this.elClearStars.innerHTML =
      `<span class="stars-lit">${'★'.repeat(stars)}</span><span class="stars-dim">${'★'.repeat(3 - stars)}</span>`;

    this.elClearStats.innerHTML = `
      <div class="score-breakdown">
        <div class="score-row"><span>🌼 Collections (${this.collectedBlossoms}/${this.totalBlossoms} blossoms, ${this.collectedSnacks}/${this.totalSnacks} snacks${this.stageStomps ? `, ${this.stageStomps} bounces` : ''})</span><strong>+${this.stageCollectionScore.toLocaleString()}</strong></div>
        <div class="score-row"><span>⏱️ Time Bonus (${formatTime(this.stageElapsed)} vs ${this.level.parTime}s par)</span><strong>+${(baseFinish + timeBonus).toLocaleString()}</strong></div>
        <div class="score-row"><span>❤️ Hearts Bonus (${this.hearts}/${this.maxHearts})</span><strong>+${heartBonus.toLocaleString()}</strong></div>
        <div class="score-row score-total"><span>Stage Score <small>(Best: ${record.bestScore.toLocaleString()})</small></span><strong>${stageTotal.toLocaleString()} pts</strong></div>
      </div>
    `;

    this.elNextStageBtn.textContent = isLast ? 'Play Again from Stage 1' : `Next: ${STAGE_META[this.stageIndex + 1].shortName} →`;
    this.elTouch.classList.add('hidden');
    this._clearTouchInputs();
    this.elClear.classList.remove('hidden');
  }

  _render() {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;

    ctx.clearRect(0, 0, w, h);

    if (this.state === 'select') {
      drawPostcard(ctx, w, (this.previewHeight || 200) / this.worldScale, this.level);
      this.particles.drawScreenPetals(ctx);
      return;
    }

    // 1. Subtle impact shake
    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.25);
      sx = (Math.random() - 0.5) * mag;
      sy = (Math.random() - 0.5) * mag;
    }

    const renderCamX = Math.round(this.camX + sx);
    const renderCamY = Math.round(this.camY + sy);
    const groundScreenY = (this.level.groundY || 560) - renderCamY;
    const worldBottom = Math.ceil(renderCamY + h + 80);

    // Match the projected far edge, including wide screens and camera lifts.
    drawBrasiliaBackground(ctx, w, h, renderCamX, groundScreenY - skylineOffset(w), this.level, this.level.time, true);

    // 3. World space camera transform
    ctx.save();
    ctx.translate(-renderCamX, -renderCamY);

    drawLevelWorld(ctx, this.level, this.level.time, worldBottom, Object.values(this.chars));

    if (this.state === 'playing' && this.level.hints) {
      for (const hint of this.level.hints) {
        const screenX = hint.x - renderCamX;
        if (screenX > 0 && screenX < w) {
          ctx.save();
          ctx.globalAlpha = Math.min(1,screenX/100,(w-screenX)/100);
          drawWorldHint(ctx, hint.x, hint.y, hint.text);
          ctx.restore();
        }
      }
    }

    const follower = this.chars[this.activeId === 'girl' ? 'boy' : 'girl'];
    const leader = this.chars[this.activeId];
    drawCharacter(ctx, follower, false, this.level.time);
    drawCharacter(ctx, leader, true, this.level.time);

    this.particles.drawWorld(ctx);

    ctx.restore();

    foreground(ctx,renderCamX,groundScreenY,w,h,this.level.time,this.level.theme);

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
  ctx.font = '600 11.5px "Nunito", system-ui, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 12;
  const bw = metrics.width + padX * 2;
  x = Math.max(x, bw / 2 + 10);
  const bh = 24;
  ctx.fillStyle = 'rgba(28, 40, 54, 0.72)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5f4f0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

window.brasiliaGame = new BrasiliaDuoGame();
