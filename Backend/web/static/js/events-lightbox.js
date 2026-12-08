(function(){
  var lb      = document.getElementById('bal-lightbox');
  var lbInner = document.getElementById('bal-lightbox-inner');
  var lbImg   = document.getElementById('bal-lightbox-img');
  var lbCap   = document.getElementById('bal-lightbox-caption');
  var lbClose = document.getElementById('bal-lightbox-close');
  var prevFocus = null;

  /* ---- Open ---- */
  function openLightbox(src, caption){
    lbImg.src   = src;
    lbImg.alt   = caption || '';
    lbCap.textContent = caption || '';
    lbCap.style.display = caption ? 'block' : 'none';
    prevFocus   = document.activeElement;
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  /* ---- Close ---- */
  function closeLightbox(){
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    /* Reset src after animation completes so old image doesn't flash */
    setTimeout(function(){ lbImg.src = ''; }, 300);
    if(prevFocus) prevFocus.focus();
  }

  /* ---- Click overlay to close (but not inner image) ---- */
  lb.addEventListener('click', function(e){
    if(e.target === lb) closeLightbox();
  });
  lbClose.addEventListener('click', closeLightbox);

  /* ---- Keyboard: ESC to close ---- */
  document.addEventListener('keydown', function(e){
    if((e.key === 'Escape' || e.keyCode === 27) && lb.classList.contains('is-open')){
      closeLightbox();
    }
  });

  /* ---- Delegate clicks on all .events-page images ---- */
  var eventsPage = document.querySelector('.events-page');
  if(!eventsPage) return;

  eventsPage.addEventListener('click', function(e){
    /* Find the closest image ancestor of the clicked element */
    var img = null;
    var target = e.target;

    /* Direct image click */
    if(target.tagName === 'IMG'){
      img = target;
    }
    /* Click on the image-wrapper div (zoom icon area) */
    if(!img){
      var wrapper = target.closest
        ? target.closest('.media_row.border_bottom > div:first-child, .event-card__media')
        : null;
      if(wrapper) img = wrapper.querySelector('img');
    }

    if(!img || !img.src) return;

    /* Don't zoom site logos or tiny icons (< 40px) */
    if(img.naturalWidth && img.naturalWidth < 40) return;

    /* Don't zoom images that are actually links to detail pages */
    var parentA = img.closest ? img.closest('a') : null;
    if(parentA && parentA.href && !parentA.href.match(/#$/)){
      /* Let the link work normally — don't intercept */
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    /* Use the highest-res src available */
    var src = img.dataset.full || img.src;
    var caption = img.getAttribute('alt') || img.closest('.media_chunk, .event-card') && img.closest('.media_chunk, .event-card').querySelector('.media_heading, .event-card__title') && img.closest('.media_chunk, .event-card').querySelector('.media_heading, .event-card__title').textContent.trim() || '';

    openLightbox(src, caption);
  });

  /* Add zoom-in cursor to image wrappers */
  eventsPage.querySelectorAll(
    '.media_row.border_bottom > div:first-child, .event-card__media'
  ).forEach(function(wrap){
    if(wrap.querySelector('img')) wrap.style.cursor = 'zoom-in';
  });

})();
