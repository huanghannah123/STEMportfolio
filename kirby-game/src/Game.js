// The main game. It has the rules and uses all the other classes.

class Game {
  // the physics runs 60 times a second
  static FIXED_DT = 1 / 60;
  // seconds you wait between drops
  static DROP_COOLDOWN = 0.5;
  // a new ball can be over the line for this long
  static GRACE_PERIOD = 1.2;
  // you lose if a ball stays over the line this many seconds
  static DANGER_LIMIT = 2.5;

  constructor(canvas) {
    this.layout = {
      width: 480,
      height: 800,
      box: { x: 40, y: 140, w: 400, h: 590 },
      // the line you can not go over
      lineY: 95,
      dropY: 45,
    };
    this.renderer = new Renderer(canvas, this.layout);
    this.sound = new SoundFX();
    this.score = new ScoreManager();
    this.particles = new ParticleSystem();
    this.input = new InputController(canvas, this.renderer, {
      onAim: (x) => (this.aimX = x),
      onNudge: (dx) => (this.aimX = this.clampAim(this.aimX + dx, CHARACTERS[this.queue.current].radius)),
      onDrop: () => (this.state === 'over' ? this.restart() : this.drop()),
      onRestart: () => this.restart(),
      onToggleMute: () => this.toggleMute(),
      onFirstGesture: () => this.sound.unlock(),
    });
    this.onMuteChange = null;
    this.restart();

    this.accumulator = 0;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  // Set everything back to the start
  restart() {
    const { box } = this.layout;
    this.world = new PhysicsWorld({ width: box.w, height: box.h });
    this.world.setContactListener((a, b) => this.handleContact(a, b));
    this.queue = new PieceQueue();
    this.score.reset();
    this.particles.clear();
    this.pendingMerges = [];
    this.aimX = box.w / 2;
    this.dropCooldown = 0;
    this.dangerTime = 0;
    this.biggestTier = 0;
    this.heroesMade = 0;
    this.state = 'playing';
  }

  toggleMute() {
    const muted = this.sound.toggleMute();
    if (this.onMuteChange) this.onMuteChange(muted);
  }

  // Stop the ball from going through the walls
  clampAim(x, radius) {
    return Math.max(radius, Math.min(this.layout.box.w - radius, x));
  }

  // Drop the ball you are holding
  drop() {
    if (this.state !== 'playing' || this.dropCooldown > 0) return;
    const type = CHARACTERS[this.queue.take()];
    const ball = new Ball(type, this.clampAim(this.aimX, type.radius), this.layout.dropY);
    // a tiny random push so the balls do not stack perfectly
    ball.vx = (Math.random() - 0.5) * 2;
    this.world.add(ball);
    this.dropCooldown = Game.DROP_COOLDOWN;
    this.sound.drop();
  }

  // When 2 balls touch, check if they are the same.
  // If they are, save them in a list to merge after the physics is done.
  handleContact(a, b) {
    if (a.type !== b.type || a.removed || b.removed) return false;
    a.removed = true;
    b.removed = true;
    this.pendingMerges.push([a, b]);
    return true;
  }

  // Take out the 2 old balls and put the next bigger one in the middle
  resolveMerges() {
    for (const [a, b] of this.pendingMerges) {
      this.world.remove(a);
      this.world.remove(b);
      const tier = a.tier;
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const nextType = CHARACTERS[tier + 1];
      let points;
      if (nextType) {
        const merged = new Ball(nextType, x, y);
        merged.vx = (a.vx + b.vx) / 2;
        merged.vy = Math.min(0, (a.vy + b.vy) / 2) - 120;
        merged.spawnScale = 0.6;
        this.world.add(merged);
        this.biggestTier = Math.max(this.biggestTier, nextType.tier);
        points = this.score.addMerge(nextType.points);
        this.particles.emitMerge(x, y, nextType.radius, 'black', points);
        if (nextType.hero) {
          this.heroesMade++;
          this.particles.emitHero(x, y, this.layout.box.w / 2, this.layout.box.h * 0.35);
          this.sound.fanfare();
        }
      } else {
        // 2 Poppys: there is nothing bigger, so they disappear for a lot of points
        points = this.score.addMerge(a.type.points * 4);
        this.particles.emitMerge(x, y, a.radius * 1.5, 'black', points);
      }
      this.sound.merge(tier + 1);
    }
    this.pendingMerges.length = 0;
  }

  // You lose if a ball stays above the line too long
  checkGameOver(dt) {
    const { lineY } = this.layout;
    const overLine = this.world.bodies.some(
      (b) => b.age > Game.GRACE_PERIOD && b.y - b.radius < lineY && Math.abs(b.vy) < 200
    );
    this.dangerTime = overLine ? this.dangerTime + dt : 0;
    if (this.dangerTime > Game.DANGER_LIMIT) {
      this.state = 'over';
      this.sound.gameOver();
    }
  }

  update(dt) {
    this.input.update(dt);
    this.particles.update(dt);
    for (const b of this.world.bodies) b.update(dt);
    if (this.state !== 'playing') return;

    this.dropCooldown = Math.max(0, this.dropCooldown - dt);
    this.score.update(dt);

    this.accumulator += dt;
    while (this.accumulator >= Game.FIXED_DT) {
      this.world.step(Game.FIXED_DT);
      this.resolveMerges();
      this.accumulator -= Game.FIXED_DT;
    }
    this.checkGameOver(dt);
  }

  // The game loop. Update, draw, then do it again for the next frame.
  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.renderer.render(this, dt);
    requestAnimationFrame((t) => this.loop(t));
  }
}
