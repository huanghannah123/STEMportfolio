/** Entry point: create the Game and hook up the HTML buttons. */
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

  window.puffballGame = game; // handy for poking at state from the dev console
});
