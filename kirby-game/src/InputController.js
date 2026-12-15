// Handles the mouse, touch screen, and keyboard.

class InputController {
  constructor(canvas, mapper, handlers) {
    this.canvas = canvas;
    this.mapper = mapper;
    this.handlers = handlers;
    this.keysDown = new Set();
    this.bind();
  }

  bind() {
    const c = this.canvas;
    c.addEventListener('pointermove', (e) => this.handlers.onAim(this.mapper.toWorldX(e.clientX)));
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.handlers.onFirstGesture();
      this.handlers.onAim(this.mapper.toWorldX(e.clientX));
    });
    // Drop when you let go, so on a phone you can drag to aim first
    c.addEventListener('pointerup', (e) => {
      e.preventDefault();
      this.handlers.onAim(this.mapper.toWorldX(e.clientX));
      this.handlers.onDrop();
    });

    // Keyboard: space, enter, or down = drop, R = restart, M = sound
    window.addEventListener('keydown', (e) => {
      this.handlers.onFirstGesture();
      this.keysDown.add(e.key);
      switch (e.key) {
        case ' ':
        case 'Enter':
        case 'ArrowDown':
          e.preventDefault();
          this.handlers.onDrop();
          break;
        case 'r':
        case 'R':
          this.handlers.onRestart();
          break;
        case 'm':
        case 'M':
          this.handlers.onToggleMute();
          break;
      }
    });
    window.addEventListener('keyup', (e) => this.keysDown.delete(e.key));
  }

  // Holding left or right (or A and D) keeps moving the ball
  update(dt) {
    const speed = 380;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('a')) this.handlers.onNudge(-speed * dt);
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('d')) this.handlers.onNudge(speed * dt);
  }
}
