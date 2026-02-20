// badges.js - provides badge/toast helpers and attaches to window for backward compatibility
(function(){
  function dismissBadgeToast(toast){
    if(!toast || !toast.parentNode) return;
    clearTimeout(toast._autoTimer);
    toast.classList.add('hiding');
    setTimeout(function(){ if(toast.parentNode) toast.remove(); }, 320);
  }

  function showBadgeToast(emoji, name, desc, label){
    var existing = document.querySelector('.badge-toast');
    if(existing){ existing.remove(); }

    var toast = document.createElement('div');
    toast.className = 'badge-toast';
    toast.innerHTML =
      '<div class="bt-icon">'+(emoji||'🏅')+'</div>'
      +'<div class="bt-info">'
        +'<div class="bt-label">'+(label||'🎉 Yeni Rozet!')+'</div>'
        +'<div class="bt-name">'+(name||'Rozet')+'</div>'
        +'<div class="bt-desc">'+(desc||'')+'</div>'
      +'</div>'
      +'<button class="bt-close" id="bt-close-btn">✕</button>';

    var phone = document.querySelector('.phone') || document.body;
    phone.appendChild(toast);

    // Kapat butonu
    toast.querySelector('#bt-close-btn').addEventListener('click', function(){
      dismissBadgeToast(toast);
    });

    // 5 saniye sonra otomatik kapat
    var autoTimer = setTimeout(function(){ dismissBadgeToast(toast); }, 5000);
    toast._autoTimer = autoTimer;
  }

  // Backwards-compatible helpers
  function unlockBadge(emoji,name,desc){ showBadgeToast(emoji,name,desc,'🎉 Yeni Rozet!'); }
  function showBadgePreview(emoji,name,desc){ showBadgeToast(emoji,name,desc,'✨ Rozet Bilgisi'); }
  function closeBadgeUnlock(){ var t=document.querySelector('.badge-toast'); if(t) dismissBadgeToast(t); }

  // Expose to window
  window.showBadgeToast = showBadgeToast;
  window.dismissBadgeToast = dismissBadgeToast;
  window.unlockBadge = unlockBadge;
  window.showBadgePreview = showBadgePreview;
  window.closeBadgeUnlock = closeBadgeUnlock;
})();
