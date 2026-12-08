(function(){
  var lb       = document.getElementById('bal-lightbox');
  var lbInner  = document.getElementById('bal-lightbox-inner');
  var lbImg    = document.getElementById('bal-lightbox-img');
  var lbCap    = document.getElementById('bal-lightbox-caption');
  var lbClose  = document.getElementById('bal-lightbox-close');
  var prevFocus = null;

  function openLightbox(src, caption){
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCap.textContent = caption || '';
    lbCap.style.display = caption ? 'block' : 'none';
    prevFocus = document.activeElement;
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox(){
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function(){ lbImg.src = ''; }, 300);
    if(prevFocus) prevFocus.focus();
  }

  lb.addEventListener('click', function(e){ if(e.target===lb) closeLightbox(); });
  lbClose.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function(e){
    if((e.key==='Escape'||e.keyCode===27) && lb.classList.contains('is-open')) closeLightbox();
  });

  var page = document.querySelector('.media2-page');
  if(!page) return;

  page.addEventListener('click', function(e){
    var img = null;
    var target = e.target;

    if(target.tagName === 'IMG') img = target;

    if(!img){
      var wrapper = target.closest ? target.closest('.media_img') : null;
      if(wrapper) img = wrapper.querySelector('img');
    }

    if(!img || !img.src) return;
    if(img.naturalWidth && img.naturalWidth < 40) return;

    /* Skip readmore PNG buttons */
    if(img.src && img.src.indexOf('readmore') !== -1) return;

    var parentA = img.closest ? img.closest('a') : null;
    if(parentA && parentA.href && !parentA.href.match(/#$/)) return;

    e.preventDefault();
    e.stopPropagation();

    var src = img.dataset.full || img.src;
    var card = img.closest ? img.closest('.media_chunk') : null;
    var caption = '';
    if(card){
      var h = card.querySelector('.media_heading2');
      if(h) caption = h.textContent.trim();
    }
    openLightbox(src, caption);
  });

  /* Set zoom cursor on all image wrappers */
  page.querySelectorAll('.media_img').forEach(function(wrap){
    if(wrap.querySelector('img')) wrap.style.cursor = 'zoom-in';
  });

})();
