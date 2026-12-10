/**
 * Ball: one puffball in the jar. Owns its physical state (position, velocity, mass)
 * and its animation state (rolling angle, squash, spawn pop, blinking).
 * Appearance is delegated to its shared CharacterType.
 */
class Ball {
  static #nextId = 1;

  /**
   * @param {CharacterType} type
   * @param {number} x
   * @param {number} y
   */
  constructor(type, x, y) {
    this.id = Ball.#nextId++;
    this.type = type;
    this.radius = type.radius;
    this.mass = type.radius * type.radius; // mass ~ area
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.age = 0;
    this.removed = false; // set when consumed by a merge
    this.squash = 0;      // 0 = round, >0 = squished by an impact
    this.spawnScale = 1;  // grows from <1 to 1 when created by a merge
    this.blinkIn = 2 + Math.random() * 4;
    this.blinkFor = 0;
  }

  get tier() {
    return this.type.tier;
  }

  /** Called by the physics world on a hard impact. */
  onImpact(speed) {
    this.squash = Math.max(this.squash, Math.min(0.22, speed / 2500));
  }

  /** Animation-only update; physics lives in PhysicsWorld. */
  update(dt) {
    this.age += dt;
    this.squash *= Math.pow(0.0005, dt); // fast exponential decay
    this.spawnScale += (1 - this.spawnScale) * Math.min(1, dt * 12);
    if (this.blinkFor > 0) {
      this.blinkFor -= dt;
    } else if ((this.blinkIn -= dt) <= 0) {
      this.blinkFor = 0.13;
      this.blinkIn = 2 + Math.random() * 5;
    }
  }

  draw(ctx) {
    const s = this.spawnScale;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(s * (1 + this.squash), s * (1 - this.squash)); // squash in world space
    ctx.rotate(this.angle);
    this.type.draw(ctx, this.radius, { blinking: this.blinkFor > 0 });
    ctx.restore();
  }
}
