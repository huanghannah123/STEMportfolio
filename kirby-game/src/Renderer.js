/**
 * Renderer: draws a Game snapshot onto the canvas. It reads game state but never changes it,
 * which keeps drawing code separate from game rules. Also handles high-DPI scaling and
 * converts screen coordinates into world coordinates for the InputController.
 */
class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} layout logical sizes shared with Game
   */
  constructor(canvas, layout) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.layout = layout;
    this.dpr = 1;
    this.time = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.layout.width * this.dpr;
    this.canvas.height = this.layout.height * this.dpr;
  }

  /** Screen X (CSS pixels) -> world X inside the jar. */
  toWorldX(clientX) {
    const rect = this.canvas.getBoundingClientRect();
    const logicalX = ((clientX - rect.left) / rect.width) * this.layout.width;
    return logicalX - this.layout.box.x;
  }

  render(game, dt) {
    this.time += dt;
    const ctx = this.ctx;
    const { box } = this.layout;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.drawBackground(ctx);
    this.drawHeader(ctx, game);
    this.drawJar(ctx, box);

    // Everything inside the jar uses world coordinates.
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.beginPath();
    ctx.rect(-box.x, -box.y, this.layout.width, box.h + box.y); // clip only the bottom/sides lightly
    ctx.clip();
    this.drawDangerLine(ctx, game);
    if (game.state === 'playing') this.drawAim(ctx, game);
    for (const ball of game.world.bodies) ball.draw(ctx);
    game.particles.draw(ctx);
    ctx.restore();

    this.drawEvolutionChain(ctx);
    if (game.state === 'over') this.drawGameOver(ctx, game);
  }

  drawBackground(ctx) {
    const { width, height } = this.layout;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
  }

  drawHeader(ctx, game) {
    const { width } = this.layout;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'black';
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText('Kirby Game', 24, 40);

    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = 'black';
    ctx.fillText('SCORE', 24, 68);
    ctx.fillText('BEST', 150, 68);
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillStyle = 'black';
    ctx.fillText(String(game.score.score), 24, 96);
    ctx.fillStyle = 'black';
    ctx.fillText(String(game.score.best), 150, 96);

    // goal: the hero
    const hero = CHARACTERS[HERO_TIER];
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = 'black';
    ctx.fillText('GOAL', 262, 68);
    ctx.save();
    ctx.translate(278, 88);
    ctx.scale(15 / hero.radius, 15 / hero.radius);
    hero.draw(ctx, hero.radius);
    ctx.restore();
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = 'black';
    ctx.fillText(`x${game.heroesMade}`, 300, 96);

    if (game.score.chain > 1 && game.score.chainTimer > 0) {
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillStyle = 'black';
      ctx.fillText(`Chain x${game.score.chain}!`, 24, 122);
    }

    // next-piece preview card
    const cx = width - 62;
    const cy = 62;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 44, cy - 46, 88, 92);
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'black';
    ctx.fillText('NEXT', cx, cy - 30);
    const next = CHARACTERS[game.queue.next];
    const scale = Math.min(1, 28 / next.radius);
    ctx.save();
    ctx.translate(cx, cy + 10);
    ctx.scale(scale, scale);
    next.draw(ctx, next.radius);
    ctx.restore();
  }

  drawJar(ctx, box) {
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.strokeRect(box.x - 2, box.y - 2, box.w + 4, box.h + 4);
  }

  drawDangerLine(ctx, game) {
    const { box, lineY } = this.layout;
    const danger = game.dangerTime > 0;
    const flash = danger ? 0.5 + 0.5 * Math.sin(this.time * 18) : 0;
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = danger ? 4 : 2;
    ctx.strokeStyle = danger ? `rgba(0, 0, 0, ${0.3 + flash * 0.7})` : '#999';
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(box.w, lineY);
    ctx.stroke();
    ctx.restore();
  }

  drawAim(ctx, game) {
    const { dropY, box } = this.layout;
    const type = CHARACTERS[game.queue.current];
    const x = game.clampAim(game.aimX, type.radius);
    const ready = game.dropCooldown <= 0;
    ctx.save();
    ctx.setLineDash([4, 8]);
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, dropY + type.radius);
    ctx.lineTo(x, box.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = ready ? 1 : 0.35;
    ctx.translate(x, dropY + Math.sin(this.time * 4) * 2);
    type.draw(ctx, type.radius);
    ctx.restore();
  }

  drawEvolutionChain(ctx) {
    const { width, height } = this.layout;
    const y = height - 26;
    const step = (width - 48) / CHARACTERS.length;
    CHARACTERS.forEach((type, i) => {
      const x = 24 + step * (i + 0.5);
      const r = type.hero ? 16 : 7 + i * 1.1;
      ctx.save();
      ctx.translate(x, y);
      const s = r / type.radius;
      ctx.scale(s, s);
      type.draw(ctx, type.radius);
      ctx.restore();
    });
  }

  drawGameOver(ctx, game) {
    const { width, height } = this.layout;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'white';
    ctx.fillRect(width / 2 - 160, height / 2 - 110, 320, 220);
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.strokeRect(width / 2 - 160, height / 2 - 110, 320, 220);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'black';
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillText('Jar is full!', width / 2, height / 2 - 55);
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = 'black';
    ctx.fillText(`Score: ${game.score.score}`, width / 2, height / 2 - 15);
    ctx.fillStyle = 'black';
    ctx.fillText(`Best: ${game.score.best}`, width / 2, height / 2 + 12);
    ctx.fillStyle = 'black';
    ctx.font = '15px "Courier New", monospace';
    const friendLine = game.heroesMade > 0
      ? `You made Poppy ${game.heroesMade}x!`
      : `Biggest friend: ${CHARACTERS[game.biggestTier].name}`;
    ctx.fillText(friendLine, width / 2, height / 2 + 42);
    ctx.fillText('Click or press R to play again', width / 2, height / 2 + 75);
    ctx.restore();
  }
}
