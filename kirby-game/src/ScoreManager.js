/**
 * ScoreManager: current score, best score (persisted in localStorage) and merge chains.
 * Merges that happen in quick succession build a chain that adds a small bonus.
 */
class ScoreManager {
  static STORAGE_KEY = 'puffball-drop.best';
  static CHAIN_WINDOW = 0.8; // seconds between merges to keep a chain going

  constructor() {
    this.best = ScoreManager.loadBest();
    this.reset();
  }

  reset() {
    this.score = 0;
    this.merges = 0;
    this.chain = 0;
    this.chainTimer = 0;
  }

  /** Records a merge and returns the points awarded. */
  addMerge(basePoints) {
    this.chain = this.chainTimer > 0 ? this.chain + 1 : 1;
    this.chainTimer = ScoreManager.CHAIN_WINDOW;
    const bonus = this.chain > 1 ? Math.round(basePoints * 0.25 * (this.chain - 1)) : 0;
    const points = basePoints + bonus;
    this.score += points;
    this.merges++;
    if (this.score > this.best) {
      this.best = this.score;
      ScoreManager.saveBest(this.best);
    }
    return points;
  }

  update(dt) {
    if (this.chainTimer > 0) this.chainTimer -= dt;
  }

  static loadBest() {
    try {
      return Number(localStorage.getItem(ScoreManager.STORAGE_KEY)) || 0;
    } catch {
      return 0; // storage may be unavailable (private mode, sandboxed iframe)
    }
  }

  static saveBest(value) {
    try {
      localStorage.setItem(ScoreManager.STORAGE_KEY, String(value));
    } catch {
      /* ignore */
    }
  }
}
