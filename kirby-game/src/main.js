// Starts the game and makes the buttons work.

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game(document.getElementById('game'));
  const muteBtn = document.getElementById('mute-btn');

  game.onMuteChange = (muted) => (muteBtn.textContent = `Sound: ${muted ? 'off' : 'on'} (M)`);
  muteBtn.addEventListener('click', () => {
    game.sound.unlock();
    game.toggleMute();
    muteBtn.blur();
  });
  document.getElementById('restart-btn').addEventListener('click', (e) => {
    game.restart();
    e.currentTarget.blur();
  });

  // so I can test things in the console
  window.kirbyGame = game;
});
