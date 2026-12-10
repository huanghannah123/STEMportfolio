/**
 * PieceQueue: decides which puffball you hold now and which comes next.
 * Only the smallest tiers are ever dropped; bigger ones must be earned by merging.
 */
class PieceQueue {
  /**
   * @param {number} maxDropTier highest tier that can be dropped (inclusive)
   * @param {() => number} [random] injectable RNG, handy for tests
   */
  constructor(maxDropTier = 4, random = Math.random) {
    this.maxDropTier = maxDropTier;
    this.random = random;
    this.current = this.roll();
    this.next = this.roll();
  }

  roll() {
    return Math.floor(this.random() * (this.maxDropTier + 1));
  }

  /** Returns the current tier and advances the queue. */
  take() {
    const tier = this.current;
    this.current = this.next;
    this.next = this.roll();
    return tier;
  }
}
