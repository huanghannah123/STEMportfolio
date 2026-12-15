// Keeps track of the score and the best score.

class ScoreManager {
  // the name the best score is saved under in the browser
  static STORAGE_KEY = 'puffball-drop.best';
  // you have this many seconds to merge again and keep the chain
  static CHAIN_WINDOW = 0.8;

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

  // Add points for a merge. Merging fast in a row gives bonus points.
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

  // Get the saved best score. If there is not one, use 0.
  static loadBest() {
    try {
      return Number(localStorage.getItem(ScoreManager.STORAGE_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  // Save the best score so it is still there next time
  static saveBest(value) {
    try {
      localStorage.setItem(ScoreManager.STORAGE_KEY, String(value));
    } catch {
    }
  }
}
