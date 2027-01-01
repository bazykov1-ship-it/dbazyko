(function(){
  'use strict';
  var sliders = [].slice.call(document.querySelectorAll('[data-blog-slider]'));
  if (!sliders.length) return;
  sliders.forEach(function(slider){
    var section = slider.closest('section') || document;
    var slides = [].slice.call(slider.querySelectorAll('.blog-slide'));
    if (!slides.length) return;
    var prev = section.querySelector('[data-blog-prev]');
    var next = section.querySelector('[data-blog-next]');
    var counter = section.querySelector('[data-blog-counter]');
    var progress = section.querySelector('[data-blog-progress]');

    function step(){
      return slides.length > 1 ? (slides[1].offsetLeft - slides[0].offsetLeft) : slides[0].offsetWidth;
    }
    function maxScroll(){ return Math.max(0, slider.scrollWidth - slider.clientWidth); }
    function pages(){
      var st = step();
      return st > 0 ? Math.max(1, Math.ceil(maxScroll() / st) + 1) : 1;
    }
    function pageIndexAt(left){
      var st = step();
      if (st <= 0 || maxScroll() <= 1) return 0;
      if (left >= maxScroll() - 1) return pages() - 1;
      return Math.max(0, Math.min(pages() - 1, Math.round(left / st)));
    }
    function visibleRangeAt(left){
      var right = left + slider.clientWidth;
      var first = 0, last = slides.length - 1;
      for (var i = 0; i < slides.length; i++) {
        var l = slides[i].offsetLeft - slides[0].offsetLeft;
        if (l + slides[i].offsetWidth > left + 4) { first = i; break; }
      }
      for (var j = slides.length - 1; j >= 0; j--) {
        var l2 = slides[j].offsetLeft - slides[0].offsetLeft;
        if (l2 < right - 4) { last = j; break; }
      }
      return first === last ? (first + 1) + ' из ' + slides.length : (first + 1) + '–' + (last + 1) + ' из ' + slides.length;
    }
    function updateMeta(left){
      if (typeof left !== 'number') left = slider.scrollLeft;
      var max = maxScroll();
      var idx = pageIndexAt(left);
      if (counter) counter.textContent = visibleRangeAt(left);
      if (progress) {
        var total = pages();
        var pct = total > 1 ? Math.round((idx + 1) / total * 100) : 100;
        progress.style.width = Math.max(8, Math.min(100, pct)) + '%';
      }
      if (prev) prev.disabled = left <= 1;
      if (next) next.disabled = left >= max - 1;
    }
    function goTo(i){
      var total = pages();
      i = Math.max(0, Math.min(total - 1, i));
      var left = Math.min(maxScroll(), i * step());
      updateMeta(left);
      if (slider.scrollTo) slider.scrollTo({ left: left, behavior: 'smooth' });
      else slider.scrollLeft = left;
    }

    if (prev) prev.addEventListener('click', function(){ goTo(pageIndexAt(slider.scrollLeft) - 1); });
    if (next) next.addEventListener('click', function(){ goTo(pageIndexAt(slider.scrollLeft) + 1); });
    slider.addEventListener('scroll', function(){ updateMeta(slider.scrollLeft); }, { passive: true });
    slider.addEventListener('keydown', function(ev){
      if (ev.key === 'ArrowRight') { ev.preventDefault(); goTo(pageIndexAt(slider.scrollLeft) + 1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); goTo(pageIndexAt(slider.scrollLeft) - 1); }
    });
    var touchX = 0, touchY = 0, touchActive = false;
    slider.addEventListener('touchstart', function(ev){
      if (!ev.touches || ev.touches.length !== 1) { touchActive = false; return; }
      touchActive = true;
      touchX = ev.touches[0].clientX;
      touchY = ev.touches[0].clientY;
    }, { passive: true });
    slider.addEventListener('touchend', function(ev){
      if (!touchActive || !ev.changedTouches || !ev.changedTouches.length) return;
      touchActive = false;
      var dx = ev.changedTouches[0].clientX - touchX;
      var dy = ev.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      goTo(pageIndexAt(slider.scrollLeft) + (dx < 0 ? 1 : -1));
    }, { passive: true });
    window.addEventListener('resize', function(){ updateMeta(slider.scrollLeft); });
    updateMeta(slider.scrollLeft);
  });
})();
