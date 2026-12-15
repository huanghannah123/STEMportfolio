/**
 * PhysicsWorld: a small custom 2D circle physics engine (no libraries).
 *  - semi-implicit Euler integration with gravity
 *  - sub-stepping for stability when stacking
 *  - circle-vs-wall and circle-vs-circle collision with positional correction,
 *    restitution impulses and Coulomb-style friction
 *  - a contact listener hook so game rules (merging) stay outside the engine
 */
class PhysicsWorld {
  constructor({ width, height, gravity = 1500, substeps = 8, iterations = 4, restitution = 0.15, friction = 0.25 }) {
    this.width = width;
    this.height = height;
    this.gravity = gravity;
    this.substeps = substeps;
    this.iterations = iterations;
    this.restitution = restitution;
    this.friction = friction;
    this.contactSlop = 1.5; // px: resting neighbours still count as touching
    /** @type {Ball[]} */
    this.bodies = [];
    /** @type {(a: Ball, b: Ball) => boolean} returns true if the contact was consumed */
    this.contactListener = () => false;
  }

  add(body) {
    this.bodies.push(body);
  }

  remove(body) {
    const i = this.bodies.indexOf(body);
    if (i !== -1) this.bodies.splice(i, 1);
  }

  setContactListener(fn) {
    this.contactListener = fn;
  }

  step(dt) {
    const h = dt / this.substeps;
    for (let s = 0; s < this.substeps; s++) {
      this.integrate(h);
      for (let i = 0; i < this.iterations; i++) {
        this.solveBodyContacts();
        this.solveWalls();
      }
    }
  }

  integrate(h) {
    const damping = Math.pow(0.995, h * 60);
    for (const b of this.bodies) {
      if (b.removed) continue;
      b.vy += this.gravity * h;
      b.vx *= damping;
      b.vy *= damping;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.angle += (b.vx / b.radius) * h; // visual rolling
    }
  }

  solveWalls() {
    const e = this.restitution;
    for (const b of this.bodies) {
      if (b.removed) continue;
      const r = b.radius;
      if (b.x - r < 0) {
        b.x = r;
        if (b.vx < 0) b.vx = -b.vx * e;
      } else if (b.x + r > this.width) {
        b.x = this.width - r;
        if (b.vx > 0) b.vx = -b.vx * e;
      }
      if (b.y + r > this.height) {
        b.y = this.height - r;
        if (b.vy > 0) {
          if (b.vy > 250) b.onImpact(b.vy);
          b.vy = b.vy > 80 ? -b.vy * e : 0;
        }
        b.vx *= 0.985; // floor friction
      }
    }
  }

  solveBodyContacts() {
    const list = this.bodies;
    const n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[i];
      if (a.removed) continue;
      for (let j = i + 1; j < n; j++) {
        const b = list[j];
        if (b.removed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rSum = a.radius + b.radius;
        const dist2 = dx * dx + dy * dy;
        const touch = rSum + this.contactSlop; // "touching" is a bit wider than "overlapping"
        if (dist2 >= touch * touch) continue;

        // Let game rules react first (e.g. merge two identical puffballs).
        if (this.contactListener(a, b)) {
          if (a.removed) break;
          continue;
        }
        if (dist2 >= rSum * rSum) continue;
        this.resolvePair(a, b, dx, dy, Math.sqrt(dist2) || 0.0001, rSum);
      }
    }
  }

  resolvePair(a, b, dx, dy, dist, rSum) {
    const nx = dx / dist;
    const ny = dy / dist;
    const invA = 1 / a.mass;
    const invB = 1 / b.mass;
    const invSum = invA + invB;

    // 1) positional correction: push apart proportionally to inverse mass
    const overlap = rSum - dist;
    const corr = overlap / invSum;
    a.x -= nx * corr * invA;
    a.y -= ny * corr * invA;
    b.x += nx * corr * invB;
    b.y += ny * corr * invB;

    // 2) velocity impulse along the normal
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const vn = rvx * nx + rvy * ny;
    if (vn >= 0) return; // already separating

    if (-vn > 300) {
      a.onImpact(-vn);
      b.onImpact(-vn);
    }
    const e = -vn > 80 ? this.restitution : 0; // no bounce for resting contacts (kills jitter)
    const j = (-(1 + e) * vn) / invSum;
    a.vx -= j * nx * invA;
    a.vy -= j * ny * invA;
    b.vx += j * nx * invB;
    b.vy += j * ny * invB;

    // 3) friction impulse along the tangent, clamped by the normal impulse
    const tx = -ny;
    const ty = nx;
    const vt = rvx * tx + rvy * ty;
    const maxF = this.friction * j;
    const jt = Math.max(-maxF, Math.min(maxF, -vt / invSum));
    a.vx -= jt * tx * invA;
    a.vy -= jt * ty * invA;
    b.vx += jt * tx * invB;
    b.vy += jt * ty * invB;
  }
}
