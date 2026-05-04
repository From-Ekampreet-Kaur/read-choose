document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('bgAudio');
  const muteBtn = document.getElementById('muteBtn');
  const muteIcon = document.getElementById('muteIcon');

  if (!audio || !muteBtn || !muteIcon) {
    return;
  }

  const syncIcon = () => {
    muteIcon.textContent = audio.paused ? '🔇' : '🔊';
    localStorage.setItem('audioPlaying', String(!audio.paused));
  };

  muteBtn.addEventListener('click', async () => {
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
      syncIcon();
    } catch (error) {
      console.log('Audio toggle failed:', error);
    }
  });

  const shouldPlay = localStorage.getItem('audioPlaying') === 'true';
  muteIcon.textContent = shouldPlay ? '🔊' : '🔇';

  if (shouldPlay) {
    audio.play().catch(error => console.log('Audio resume failed:', error));
  }
});
