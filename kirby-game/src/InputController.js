/**
 * InputController: turns raw pointer / keyboard events into game intents
 * (aim, drop, restart, mute). The Game never touches DOM events directly.
 */
class InputController {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ toWorldX(clientX: number): number }} mapper converts screen coords to world coords
   * @param {{ onAim(x:number):void, onNudge(dx:number):void, onDrop():void, onRestart():void, onToggleMute():void, onFirstGesture():void }} handlers
   */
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
    // Drop on release so touch players can drag to aim, then lift to drop.
    c.addEventListener('pointerup', (e) => {
      e.preventDefault();
      this.handlers.onAim(this.mapper.toWorldX(e.clientX));
      this.handlers.onDrop();
    });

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

  /** Continuous keyboard aiming, polled once per frame. */
  update(dt) {
    const speed = 380;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('a')) this.handlers.onNudge(-speed * dt);
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('d')) this.handlers.onNudge(speed * dt);
  }
}
