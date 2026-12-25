(() => {
  'use strict';
  if (sessionStorage.getItem('aether_tab_active') === '1') return;
  sessionStorage.setItem('aether_tab_active', '1');
  window.addEventListener('load', () => {
    setTimeout(() => {
      const welcome = document.getElementById('welcomeScreen');
      const newBtn = document.getElementById('newChatBtn');
      const alreadyWelcome = welcome && !welcome.classList.contains('hidden');
      if (!alreadyWelcome && newBtn) {
        newBtn.click();
      }
    }, 350);
  });
})();
