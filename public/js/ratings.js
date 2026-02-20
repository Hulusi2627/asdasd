// ratings.js - rating modal flow (fetch participants -> open modal -> submit ratings)
(function(){
  var _ratingParticipants = [];
  var _ratingListingId = null;
  var ratingScores = {};

  async function openRatingForListing(listingId){
    var u = JSON.parse(localStorage.getItem('currentUser')||'{}');
    if(!u.id) return;
    try {
      var res = await fetch((window.API || '') + '/api/listings/'+listingId+'/participants-for-rating?userId='+u.id);
      var data = await res.json();
      if(!data.success || !data.participants || !data.participants.length) return;
      _ratingParticipants = data.participants;
      _ratingListingId = listingId;
      openRatingModal(data.participants);
    } catch(e){ console.error('Rating participants error:', e); }
  }

  function openRatingModal(participants){
    ratingScores = {};
    var container = document.getElementById('rm-players');
    if(!container) return;
    container.innerHTML = '';
    var subtitle = document.getElementById('rm-subtitle');
    if(subtitle) subtitle.textContent = participants.length+' oyuncuyu değerlendir';

    participants.forEach(function(p){
      ratingScores[p.id] = 0;
      var tags = ['👍 Dakik','⚡ Enerjik','🤝 Takım Oyuncusu','😄 Eğlenceli','💪 Yetenekli','🎯 Odaklı'];
      var avatar = p.profile_photo ? '<img src="'+p.profile_photo+'" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">' : '👤';
      var div = document.createElement('div');
      div.className = 'rm-player';
      div.innerHTML =
        '<div class="rm-player-top">'
          +'<div class="rm-player-avatar">'+avatar+'</div>'
          +'<div class="rm-player-info"><strong>'+ (p.name || 'Oyuncu') +'</strong><span>'+(p.role==='host'?'👑 İlan Sahibi':'👤 Katılımcı')+'</span></div>'
        +'</div>'
        +'<div class="rm-star-row" id="rms-'+p.id+'">'
          +[1,2,3,4,5].map(function(s){ return '<span class="rm-star" data-uid="'+p.id+'" data-star="'+s+'" style="opacity:0.3;cursor:pointer;">⭐</span>'; }).join('')
        +'</div>'
        +'<div class="rm-tags">'
          +tags.map(function(t){ return '<div class="rm-tag">'+t+'</div>'; }).join('')
        +'</div>';
      container.appendChild(div);
    });

    container.querySelectorAll('.rm-star').forEach(function(star){
      star.addEventListener('click', function(){
        var uid = this.dataset.uid;
        var sc = parseInt(this.dataset.star);
        ratingScores[uid] = sc;
        document.querySelectorAll('#rms-'+uid+' .rm-star').forEach(function(s,i){
          s.style.opacity = i < sc ? '1' : '0.3';
        });
      });
    });

    document.getElementById('rm-submit-btn').onclick = submitRatings;
    document.getElementById('rating-overlay').style.display='flex';
  }

  async function submitRatings(){
    var u = JSON.parse(localStorage.getItem('currentUser')||'{}');
    if(!u.id) return;
    document.getElementById('rating-overlay').style.display='none';

    var promises = [];
    _ratingParticipants.forEach(function(p){
      var score = ratingScores[p.id];
      if(score > 0){
        var tags = [];
        var playerEl = document.querySelector('#rms-'+p.id);
        if(playerEl){
          var activeTags = playerEl.closest('.rm-player').querySelectorAll('.rm-tag');
          activeTags.forEach(function(t){ if(t.classList.contains('active')) tags.push(t.textContent); });
        }
        promises.push(fetch((window.API||'') + '/api/ratings', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ raterId: u.id, ratedId: p.id, listingId: _ratingListingId, score, tags })
        }));
      }
    });

    if(promises.length){
      await Promise.all(promises).catch(function(){});
      if(window.showToast) window.showToast('⭐ Değerlendirmeler kaydedildi! +50 XP','success');
      if(window.addXP) window.addXP(50);
      // update user rating display after a short delay
      setTimeout(function(){
        fetch((window.API||'') + '/api/users/'+u.id+'/rating').then(r=>r.json()).then(function(rd){
          if(rd.success){
            var el = document.getElementById('stat-rating');
            if(el) el.textContent = parseFloat(rd.avg||0)>0 ? parseFloat(rd.avg).toFixed(1) : '—';
          }
        }).catch(function(){});
      }, 500);

      if(!window._hasRatingBadge){
        window._hasRatingBadge = true;
        setTimeout(function(){ if(window.showBadgeToast) window.showBadgeToast('🤝','Değerlendirici','İlk oyuncu değerlendirmeni yaptın!','🎉 Yeni Rozet!'); }, 800);
      }
    } else {
      if(window.showToast) window.showToast('⚠️ En az bir oyuncuyu puanla','error');
      document.getElementById('rating-overlay').style.display='flex';
    }
  }

  // expose
  window.openRatingForListing = openRatingForListing;
  window.openRatingModal = openRatingModal;
  window.submitRatings = submitRatings;
})();
