// This is the physics for the game. I did not use a physics library.
// It makes the balls fall, bounce off the walls, and push each other.

class PhysicsWorld {
  constructor({ width, height, gravity = 1500, substeps = 8, iterations = 4, restitution = 0.15, friction = 0.25 }) {
    this.width = width;
    this.height = height;
    // pulls the balls down
    this.gravity = gravity;
    this.substeps = substeps;
    this.iterations = iterations;
    // how bouncy the balls are
    this.restitution = restitution;
    this.friction = friction;
    // balls this close (in pixels) still count as touching
    this.contactSlop = 1.5;
    this.bodies = [];
    // runs when 2 balls touch. Game.js uses it to merge them.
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

  // Move everything forward a little bit.
  // I split it into 8 smaller steps because the balls shake if the steps are too big.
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

  // Gravity changes the speed, then the speed changes the position
  integrate(h) {
    const damping = Math.pow(0.995, h * 60);
    for (const b of this.bodies) {
      if (b.removed) continue;
      b.vy += this.gravity * h;
      b.vx *= damping;
      b.vy *= damping;
      b.x += b.vx * h;
      b.y += b.vy * h;
      b.angle += (b.vx / b.radius) * h;
    }
  }

  // Keep the balls inside the left wall, right wall, and floor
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
        // the floor slows the ball down a little
        b.vx *= 0.985;
      }
    }
  }

  // Check every pair of balls to see if they are touching.
  // If the distance between the centers is less than both radiuses added together, they touch.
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
        const touch = rSum + this.contactSlop;
        if (dist2 >= touch * touch) continue;

        // if they merged, they do not need to bounce
        if (this.contactListener(a, b)) {
          if (a.removed) break;
          continue;
        }
        if (dist2 >= rSum * rSum) continue;
        this.resolvePair(a, b, dx, dy, Math.sqrt(dist2) || 0.0001, rSum);
      }
    }
  }

  // What happens when 2 balls bump into each other
  resolvePair(a, b, dx, dy, dist, rSum) {
    const nx = dx / dist;
    const ny = dy / dist;
    const invA = 1 / a.mass;
    const invB = 1 / b.mass;
    const invSum = invA + invB;

    // Step 1: if they overlap, push them apart. The lighter one moves more.
    const overlap = rSum - dist;
    const corr = overlap / invSum;
    a.x -= nx * corr * invA;
    a.y -= ny * corr * invA;
    b.x += nx * corr * invB;
    b.y += ny * corr * invB;

    // Step 2: bounce. First find how fast they are moving toward each other.
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const vn = rvx * nx + rvy * ny;
    // already moving apart, so do nothing
    if (vn >= 0) return;

    if (-vn > 300) {
      a.onImpact(-vn);
      b.onImpact(-vn);
    }
    // slow balls do not bounce, or the pile would never stop shaking
    const e = -vn > 80 ? this.restitution : 0;
    const j = (-(1 + e) * vn) / invSum;
    a.vx -= j * nx * invA;
    a.vy -= j * ny * invA;
    b.vx += j * nx * invB;
    b.vy += j * ny * invB;

    // Step 3: friction, so they do not slide past each other forever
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
