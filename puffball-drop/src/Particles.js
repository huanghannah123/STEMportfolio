/**
 * Visual effects built with inheritance + polymorphism:
 * Particle is the base class; subclasses override update()/draw().
 * ParticleSystem only talks to the base-class interface.
 */
class Particle {
  constructor(x, y, vx, vy, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.age = 0;
  }

  get alive() {
    return this.age < this.life;
  }

  /** 0 at birth, 1 at death. */
  get progress() {
    return Math.min(1, this.age / this.life);
  }

  update(dt) {
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  draw(_ctx) {
    throw new Error('Particle subclasses must implement draw()');
  }
}

/** Little stars that burst out of a merge and fall. */
class SparkParticle extends Particle {
  constructor(x, y, color, speed) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    super(x, y, Math.cos(a) * v, Math.sin(a) * v - 120, 0.5 + Math.random() * 0.4);
    this.color = color;
    this.size = 3 + Math.random() * 4;
    this.spin = Math.random() * Math.PI;
  }

  update(dt) {
    super.update(dt);
    this.vy += 700 * dt;
    this.spin += dt * 6;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = 1 - this.progress;
    ctx.fillStyle = this.color;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.spin);
    CharacterType.star(ctx, 0, 0, this.size, this.size * 0.45);
    ctx.fill();
    ctx.restore();
  }
}

/** Expanding soft ring at the merge point. */
class RingParticle extends Particle {
  constructor(x, y, radius, color) {
    super(x, y, 0, 0, 0.35);
    this.radius = radius;
    this.color = color;
  }

  draw(ctx) {
    const p = this.progress;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.8;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 6 * (1 - p) + 1;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * (0.8 + p * 0.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** Floating "+points" text. */
class ScorePopup extends Particle {
  constructor(x, y, text) {
    super(x, y, 0, -60, 0.9);
    this.text = text;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = 1 - this.progress;
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#d14d84';
    ctx.strokeText(this.text, this.x, this.y);
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

/** Big celebration banner when the hero is made. */
class HeroBanner extends Particle {
  constructor(x, y, text) {
    super(x, y, 0, 0, 2.2);
    this.text = text;
  }

  draw(ctx) {
    const p = this.progress;
    const pop = p < 0.15 ? p / 0.15 : 1; // scale in
    ctx.save();
    ctx.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1;
    ctx.translate(this.x, this.y);
    ctx.scale(pop, pop);
    ctx.rotate(Math.sin(this.age * 6) * 0.04);
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#e8679e';
    ctx.strokeText(this.text, 0, 0);
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}

class ParticleSystem {
  constructor() {
    /** @type {Particle[]} */
    this.particles = [];
  }

  add(p) {
    this.particles.push(p);
  }

  emitMerge(x, y, radius, color, points) {
    this.add(new RingParticle(x, y, radius, color));
    const count = 8 + Math.floor(radius / 8);
    for (let i = 0; i < count; i++) this.add(new SparkParticle(x, y, color, 160 + radius * 3));
    this.add(new ScorePopup(x, y - radius * 0.3, `+${points}`));
  }

  emitHero(x, y, bannerX, bannerY) {
    const colors = ['#ff4f8b', '#ffd34d', '#2bb7a8', '#ffffff', '#a387e3'];
    for (let i = 0; i < 60; i++) this.add(new SparkParticle(x, y, colors[i % colors.length], 520));
    this.add(new HeroBanner(bannerX, bannerY, 'You made Poppy!'));
  }

  update(dt) {
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter((p) => p.alive);
  }

  draw(ctx) {
    for (const p of this.particles) p.draw(ctx);
  }

  clear() {
    this.particles.length = 0;
  }
}
