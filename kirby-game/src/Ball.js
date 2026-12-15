// One ball in the jar.
// It remembers where it is, how fast it is moving, and if it is blinking.

class Ball {
  static #nextId = 1;

  constructor(type, x, y) {
    this.id = Ball.#nextId++;
    this.type = type;
    this.radius = type.radius;
    // bigger balls are heavier
    this.mass = type.radius * type.radius;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.age = 0;
    // turns true when the ball gets merged
    this.removed = false;
    // how squished the ball is (0 = not squished)
    this.squash = 0;
    // new balls start small and grow to full size
    this.spawnScale = 1;
    this.blinkIn = 2 + Math.random() * 4;
    this.blinkFor = 0;
  }

  get tier() {
    return this.type.tier;
  }

  // Squish the ball when it hits something hard
  onImpact(speed) {
    this.squash = Math.max(this.squash, Math.min(0.22, speed / 2500));
  }

  // Update the animations. dt is how much time passed since the last frame.
  update(dt) {
    this.age += dt;
    this.squash *= Math.pow(0.0005, dt);
    this.spawnScale += (1 - this.spawnScale) * Math.min(1, dt * 12);
    if (this.blinkFor > 0) {
      this.blinkFor -= dt;
    } else if ((this.blinkIn -= dt) <= 0) {
      this.blinkFor = 0.13;
      this.blinkIn = 2 + Math.random() * 5;
    }
  }

  // Move to where the ball is, squish and turn it, then draw the character
  draw(ctx) {
    const s = this.spawnScale;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(s * (1 + this.squash), s * (1 - this.squash));
    ctx.rotate(this.angle);
    this.type.draw(ctx, this.radius, { blinking: this.blinkFor > 0 });
    ctx.restore();
  }
}
