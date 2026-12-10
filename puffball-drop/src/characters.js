/**
 * Character roster data: the 10-step evolution chain of original pastel puffballs.
 * Pure data only; CharacterType turns each entry into an object that knows how to draw itself.
 * Two puffballs of the same tier merge into the next tier.
 * The last tier, Poppy the caped hero puffball, is the goal of the game.
 */
const CHARACTER_DATA = Object.freeze([
  { name: 'Pip',    radius: 16,  color: '#ffe3ec', shade: '#e9a3bb', eyes: 'dot',     mouth: 'smile',  accessory: 'sprout' },   // seedling
  { name: 'Bun',    radius: 21,  color: '#ffd8bd', shade: '#ef9f6e', eyes: 'happy',   mouth: 'cat',    accessory: 'ears' },     // bunny
  { name: 'Chirp',  radius: 28,  color: '#fff0a6', shade: '#e2c256', eyes: 'shiny',   mouth: 'beak',   accessory: 'tuft' },     // chick
  { name: 'Hop',    radius: 35,  color: '#c6f1d9', shade: '#72c79a', eyes: 'sleepy',  mouth: 'smile',  accessory: 'frog' },     // frog
  { name: 'Skye',   radius: 43,  color: '#c8e4ff', shade: '#79abe6', eyes: 'shiny',   mouth: 'tongue', accessory: 'droplet' },  // raindrop sprite
  { name: 'Mystic', radius: 52,  color: '#e3d5ff', shade: '#a387e3', eyes: 'sparkle', mouth: 'smile',  accessory: 'wizard' },   // little wizard
  { name: 'Coco',   radius: 62,  color: '#f3d0a8', shade: '#c38f5d', eyes: 'dot',     mouth: 'cat',    accessory: 'chef' },     // baker bear
  { name: 'Melody', radius: 73,  color: '#ffd1a1', shade: '#e8924a', eyes: 'happy',   mouth: 'open',   accessory: 'headphones' }, // DJ
  { name: 'Nimbus', radius: 86,  color: '#f5f8ff', shade: '#aebbe0', eyes: 'sleepy',  mouth: 'o',      accessory: 'cloud' },    // cloud
  { name: 'Poppy',  radius: 100, color: '#ffb8d4', shade: '#e8679e', eyes: 'sparkle', mouth: 'open',   accessory: 'hero', hero: true }, // THE HERO: the goal
]);

/** Tier index of the hero, the character every run is trying to reach. */
const HERO_TIER = CHARACTER_DATA.length - 1;
