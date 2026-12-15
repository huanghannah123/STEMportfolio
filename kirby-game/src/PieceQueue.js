// Picks which ball you drop now and which one is next.
// Only the 5 smallest can be dropped. You have to merge to get the bigger ones.

class PieceQueue {
  constructor(maxDropTier = 4, random = Math.random) {
    this.maxDropTier = maxDropTier;
    this.random = random;
    this.current = this.roll();
    this.next = this.roll();
  }

  // Pick a random number from 0 to 4
  roll() {
    return Math.floor(this.random() * (this.maxDropTier + 1));
  }

  // Use the current ball, move the next one up, and pick a new next one
  take() {
    const tier = this.current;
    this.current = this.next;
    this.next = this.roll();
    return tier;
  }
}
