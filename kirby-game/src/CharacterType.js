/**
 * CharacterType (flyweight): shared, immutable description of one tier of puffball.
 * Holds its look (palette, face parts, accessory) and scoring, and knows how to draw itself
 * onto a canvas. Many Ball instances share one CharacterType, so the per-ball state
 * (position, velocity, squash, blink) lives in Ball while the appearance lives here.
 */
const INK = '#4a3048';
const BLUSH = 'rgba(255, 120, 150, 0.45)';

class CharacterType {
  constructor({ tier, name, radius, color, shade, eyes, mouth, accessory, hero = false }) {
    this.tier = tier;
    this.name = name;
    this.radius = radius;
    this.color = color;
    this.shade = shade;
    this.eyes = eyes;
    this.mouth = mouth;
    this.accessory = accessory;
    this.hero = hero;
    this.points = ((tier + 1) * (tier + 2)) / 2; // 1, 3, 6, 10, 15 ...
    Object.freeze(this);
  }

  /**
   * Draw the character centered at (0, 0) with radius r. The caller handles translate/rotate/scale.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} r
   * @param {{blinking?: boolean}} [state]
   */
  draw(ctx, r, state = {}) {
    this.drawAccessory(ctx, r, 'back');
    this.drawBody(ctx, r);
    this.drawFace(ctx, r, state.blinking);
    this.drawAccessory(ctx, r, 'front');
    if (this.hero) CharacterType.drawHeroDetails(ctx, r);
  }

  /** Front-layer details only the hero has: heart antenna and a scarf with a star pin. */
  static drawHeroDetails(ctx, r) {
    ctx.save();
    ctx.strokeStyle = '#e8679e';
    ctx.lineWidth = Math.max(1.5, r * 0.04);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.05, -r * 0.97);
    ctx.quadraticCurveTo(r * 0.25, -r * 1.2, r * 0.18, -r * 1.32);
    ctx.stroke();
    ctx.fillStyle = '#ff4f8b';
    const hx = r * 0.18;
    const hy = -r * 1.42;
    const hs = r * 0.13;
    ctx.beginPath();
    ctx.moveTo(hx, hy + hs);
    ctx.bezierCurveTo(hx - hs * 1.6, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.3, hx, hy - hs * 0.4);
    ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.3, hx + hs * 1.6, hy - hs * 0.2, hx, hy + hs);
    ctx.fill();
    // scarf across the lower body
    ctx.fillStyle = '#2bb7a8';
    ctx.strokeStyle = '#1a8075';
    ctx.lineWidth = Math.max(1.5, r * 0.03);
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.5);
    ctx.quadraticCurveTo(0, r * 0.72, r * 0.72, r * 0.5);
    ctx.lineTo(r * 0.66, r * 0.66);
    ctx.quadraticCurveTo(0, r * 0.88, -r * 0.66, r * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.strokeStyle = '#c99400';
    CharacterType.star(ctx, 0, r * 0.7, r * 0.13, r * 0.06);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawBody(ctx, r) {
    const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.05);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, this.color);
    grad.addColorStop(1, this.shade);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    if (this.accessory !== 'cloud') {
      ctx.lineWidth = Math.max(1.5, r * 0.05);
      ctx.strokeStyle = this.shade;
      ctx.stroke();
    }
    // soft glossy highlight
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.5, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFace(ctx, r, blinking) {
    const eyeX = r * 0.32;
    const eyeY = -r * 0.05;
    // blush
    ctx.fillStyle = BLUSH;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.55, r * 0.2, r * 0.15, r * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.2, r * 0.06);
    for (const side of [-1, 1]) this.drawEye(ctx, side * eyeX, eyeY, r, blinking);
    this.drawMouth(ctx, 0, r * 0.2, r);
  }

  drawEye(ctx, x, y, r, blinking) {
    const s = r * 0.11;
    const style = blinking && ['dot', 'shiny', 'sparkle'].includes(this.eyes) ? 'closed' : this.eyes;
    ctx.beginPath();
    switch (style) {
      case 'closed':
        ctx.moveTo(x - s, y);
        ctx.lineTo(x + s, y);
        ctx.stroke();
        break;
      case 'happy': // ^ ^
        ctx.arc(x, y + s * 0.5, s, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        break;
      case 'sleepy': // u u
        ctx.arc(x, y - s * 0.4, s, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        break;
      case 'dot':
        ctx.arc(x, y, s * 0.7, 0, Math.PI * 2);
        ctx.fill();
        this.sparkle(ctx, x - s * 0.25, y - s * 0.25, s * 0.25);
        break;
      case 'shiny':
        ctx.arc(x, y, s, 0, Math.PI * 2);
        ctx.fill();
        this.sparkle(ctx, x - s * 0.35, y - s * 0.35, s * 0.38);
        this.sparkle(ctx, x + s * 0.35, y + s * 0.4, s * 0.16);
        break;
      case 'sparkle':
        ctx.arc(x, y, s * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        CharacterType.star(ctx, x - s * 0.25, y - s * 0.25, s * 0.55, s * 0.22);
        ctx.fill();
        this.sparkle(ctx, x + s * 0.45, y + s * 0.45, s * 0.18);
        ctx.fillStyle = INK;
        break;
    }
  }

  sparkle(ctx, x, y, size) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawMouth(ctx, x, y, r) {
    const m = r * 0.1;
    ctx.beginPath();
    switch (this.mouth) {
      case 'smile':
        ctx.arc(x, y - m * 0.4, m, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
        break;
      case 'cat': // "w"
        ctx.arc(x - m * 0.5, y - m * 0.3, m * 0.5, Math.PI * 0.1, Math.PI * 0.95);
        ctx.moveTo(x + m * 0.95, y - m * 0.2);
        ctx.arc(x + m * 0.5, y - m * 0.3, m * 0.5, Math.PI * 0.05, Math.PI * 0.9);
        ctx.stroke();
        break;
      case 'beak':
        ctx.fillStyle = '#ff9f43';
        ctx.moveTo(x - m * 0.8, y - m * 0.6);
        ctx.lineTo(x + m * 0.8, y - m * 0.6);
        ctx.lineTo(x, y + m * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = INK;
        break;
      case 'o':
        ctx.ellipse(x, y, m * 0.45, m * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'open':
      case 'tongue': {
        ctx.moveTo(x - m, y - m * 0.3);
        ctx.arc(x, y - m * 0.3, m, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = '#b3405f';
        ctx.fill();
        ctx.fillStyle = '#ff8fa8';
        ctx.beginPath();
        const ty = this.mouth === 'tongue' ? y + m * 0.45 : y + m * 0.25;
        ctx.ellipse(x, ty, m * 0.5, m * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        break;
      }
    }
  }

  drawAccessory(ctx, r, layer) {
    const fn = ACCESSORIES[this.accessory];
    if (fn && fn.layer === layer) {
      ctx.save();
      fn.draw(ctx, r, this);
      ctx.restore();
    }
  }

  /** Builds a star path; callers fill or stroke it. */
  static star(ctx, cx, cy, outer, inner, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    }
    ctx.closePath();
  }
}

/** Accessory painters. 'back' ones draw behind the body, 'front' ones on top of it. */
const ACCESSORIES = {
  sprout: {
    layer: 'front',
    draw(ctx, r) {
      ctx.strokeStyle = '#5bb36a';
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.quadraticCurveTo(r * 0.05, -r * 1.15, 0, -r * 1.25);
      ctx.stroke();
      ctx.fillStyle = '#7fd48b';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * r * 0.2, -r * 1.27, r * 0.22, r * 0.1, side * -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  ears: {
    layer: 'back',
    draw(ctx, r, type) {
      for (const side of [-1, 1]) {
        ctx.fillStyle = type.shade;
        ctx.beginPath();
        ctx.arc(side * r * 0.6, -r * 0.72, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffc2c9';
        ctx.beginPath();
        ctx.arc(side * r * 0.62, -r * 0.76, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  curl: {
    layer: 'front',
    draw(ctx, r, type) {
      ctx.strokeStyle = type.shade;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.bezierCurveTo(-r * 0.05, -r * 1.35, r * 0.4, -r * 1.35, r * 0.3, -r * 1.12);
      ctx.bezierCurveTo(r * 0.22, -r * 0.98, r * 0.06, -r * 1.08, r * 0.14, -r * 1.16);
      ctx.stroke();
    },
  },
  leaf: {
    layer: 'front',
    draw(ctx, r) {
      ctx.translate(r * 0.15, -r * 0.95);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#58b97f';
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, 0);
      ctx.quadraticCurveTo(0, -r * 0.4, r * 0.4, 0);
      ctx.quadraticCurveTo(0, r * 0.18, -r * 0.4, 0);
      ctx.fill();
      ctx.strokeStyle = '#3e9663';
      ctx.lineWidth = Math.max(1, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, 0);
      ctx.lineTo(r * 0.32, -r * 0.03);
      ctx.stroke();
    },
  },
  droplet: {
    layer: 'front',
    draw(ctx, r) {
      const x = r * 0.55;
      const y = -r * 0.85;
      const s = r * 0.2;
      ctx.fillStyle = '#7cc3ff';
      ctx.strokeStyle = '#4a8fd6';
      ctx.lineWidth = Math.max(1, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.6);
      ctx.quadraticCurveTo(x + s, y - s * 0.2, x, y + s * 0.5);
      ctx.quadraticCurveTo(x - s, y - s * 0.2, x, y - s * 1.6);
      ctx.fill();
      ctx.stroke();
    },
  },
  tufts: {
    layer: 'back',
    draw(ctx, r, type) {
      ctx.fillStyle = type.shade;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * r * 0.35, -r * 0.8);
        ctx.quadraticCurveTo(side * r * 0.8, -r * 1.3, side * r * 0.85, -r * 0.45);
        ctx.closePath();
        ctx.fill();
      }
    },
  },
  freckles: {
    layer: 'front',
    draw(ctx, r, type) {
      ctx.fillStyle = type.shade;
      for (const side of [-1, 1]) {
        for (const [dx, dy] of [[0.45, 0.05], [0.58, 0.1], [0.5, 0.17]]) {
          ctx.beginPath();
          ctx.arc(side * r * dx, r * dy, r * 0.025, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  bow: {
    layer: 'front',
    draw(ctx, r) {
      ctx.translate(-r * 0.5, -r * 0.78);
      ctx.rotate(-0.4);
      const s = r * 0.25;
      ctx.fillStyle = '#ff5f8f';
      ctx.strokeStyle = '#c93c69';
      ctx.lineWidth = Math.max(1, r * 0.025);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * s * 1.2, -s * 0.7);
        ctx.quadraticCurveTo(side * s * 1.5, 0, side * s * 1.2, s * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },
  },
  cloud: {
    layer: 'back',
    draw(ctx, r, type) {
      const puffs = 9;
      const outline = () => {
        ctx.beginPath();
        for (let i = 0; i < puffs; i++) {
          const a = (i / puffs) * Math.PI * 2;
          ctx.moveTo(Math.cos(a) * r * 0.82 + r * 0.26, Math.sin(a) * r * 0.82);
          ctx.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, r * 0.26, 0, Math.PI * 2);
        }
      };
      ctx.strokeStyle = type.shade;
      ctx.lineWidth = Math.max(1.5, r * 0.05);
      outline();
      ctx.stroke();
      ctx.fillStyle = type.color;
      outline();
      ctx.fill();
    },
  },
  tuft: {
    layer: 'front',
    draw(ctx, r, type) {
      ctx.fillStyle = type.shade;
      for (const [a, len] of [[-0.35, 0.32], [0, 0.42], [0.35, 0.32]]) {
        ctx.save();
        ctx.translate(0, -r * 0.92);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -r * len * 0.5, r * 0.07, r * len * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  frog: {
    layer: 'back',
    draw(ctx, r, type) {
      for (const side of [-1, 1]) {
        ctx.fillStyle = type.color;
        ctx.strokeStyle = type.shade;
        ctx.lineWidth = Math.max(1.5, r * 0.05);
        ctx.beginPath();
        ctx.arc(side * r * 0.45, -r * 0.8, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  wizard: {
    layer: 'front',
    draw(ctx, r) {
      ctx.translate(r * 0.1, -r * 0.82);
      ctx.rotate(0.25);
      ctx.fillStyle = '#6a4fc7';
      ctx.strokeStyle = '#46329a';
      ctx.lineWidth = Math.max(1.5, r * 0.035);
      ctx.beginPath(); // brim
      ctx.ellipse(0, 0, r * 0.6, r * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); // cone with a floppy tip
      ctx.moveTo(-r * 0.38, -r * 0.02);
      ctx.quadraticCurveTo(-r * 0.1, -r * 0.6, r * 0.3, -r * 0.95);
      ctx.quadraticCurveTo(r * 0.12, -r * 0.5, r * 0.38, -r * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      CharacterType.star(ctx, 0, -r * 0.3, r * 0.12, r * 0.05);
      ctx.fill();
    },
  },
  chef: {
    layer: 'front',
    draw(ctx, r) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d9cfc4';
      ctx.lineWidth = Math.max(1.5, r * 0.03);
      ctx.beginPath(); // band
      ctx.rect(-r * 0.38, -r * 1.02, r * 0.76, r * 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); // puffy top
      for (const [dx, dy, pr] of [[-0.25, -1.15, 0.22], [0.25, -1.15, 0.22], [0, -1.3, 0.26]]) {
        ctx.moveTo(r * (dx + pr), r * dy);
        ctx.arc(r * dx, r * dy, r * pr, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.fill();
    },
  },
  headphones: {
    layer: 'front',
    draw(ctx, r) {
      ctx.strokeStyle = '#5b4a8a';
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 1.0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.fillStyle = '#7ad3c9';
      ctx.strokeStyle = '#5b4a8a';
      ctx.lineWidth = Math.max(1.5, r * 0.04);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * r * 0.9, -r * 0.25, r * 0.16, r * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
  hero: {
    // Poppy: a flowing teal cape behind, a heart-tipped antenna and a little gold scarf pin in front.
    layer: 'back',
    draw(ctx, r) {
      ctx.fillStyle = '#2bb7a8';
      ctx.strokeStyle = '#1a8075';
      ctx.lineWidth = Math.max(1.5, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.35);
      ctx.quadraticCurveTo(-r * 1.35, r * 0.5, -r * 1.05, r * 1.05);
      ctx.quadraticCurveTo(-r * 0.6, r * 0.85, -r * 0.3, r * 1.0);
      ctx.lineTo(r * 0.3, r * 1.0);
      ctx.quadraticCurveTo(r * 0.6, r * 0.85, r * 1.05, r * 1.05);
      ctx.quadraticCurveTo(r * 1.35, r * 0.5, r * 0.7, -r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
  },
  crown: {
    layer: 'front',
    draw(ctx, r) {
      ctx.fillStyle = '#fff6c2';
      ctx.strokeStyle = '#d48a00';
      ctx.lineWidth = Math.max(1.5, r * 0.03);
      CharacterType.star(ctx, 0, -r * 1.0, r * 0.3, r * 0.13);
      ctx.fill();
      ctx.stroke();
      for (const side of [-1, 1]) {
        CharacterType.star(ctx, side * r * 0.4, -r * 0.88, r * 0.13, r * 0.06);
        ctx.fill();
        ctx.stroke();
      }
    },
  },
};

/** The full evolution chain, index === tier. */
const CHARACTERS = CHARACTER_DATA.map((data, tier) => new CharacterType({ ...data, tier }));
