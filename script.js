(function(){
 'use strict';
 var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var navLinks=Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
 var menu=document.getElementById('navLinks');
 var toggle=document.getElementById('menuToggle');

 // Mobile navigation: close after choosing a destination or pressing Escape.
 function closeMenu(){
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Open navigation menu');
 }
 toggle.addEventListener('click',function(){
  var open=!menu.classList.contains('open');
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
 });
 navLinks.forEach(function(link){link.addEventListener('click',closeMenu);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();});

 // Highlight the navigation item for the section currently in view.
 if('IntersectionObserver' in window){
  var navObserver=new IntersectionObserver(function(entries){
   entries.forEach(function(entry){
    if(entry.isIntersecting){
     navLinks.forEach(function(link){link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id);});
    }
   });
  },{rootMargin:'-25% 0px -65% 0px',threshold:0});
  ['home','services','work','process','faq','contact'].forEach(function(id){
   var el=document.getElementById(id);if(el)navObserver.observe(el);
  });
 }

 // Reveal sections as they enter the viewport.
 var revealEls=document.querySelectorAll('.reveal');
 if(reduceMotion||!('IntersectionObserver' in window)){
  revealEls.forEach(function(el){el.classList.add('visible');});
 }else{
  var revealObserver=new IntersectionObserver(function(entries,observer){
   entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}});
  },{threshold:.12});
  revealEls.forEach(function(el){revealObserver.observe(el);});
 }

 // Count up stats only when the stats strip becomes visible.
 var statsDone=false;
 function runCounters(){
  if(statsDone)return;statsDone=true;
  document.querySelectorAll('[data-n]').forEach(function(el){
   var target=Number(el.getAttribute('data-n'))||0,suffix=el.getAttribute('data-s')||'';
   if(reduceMotion){el.textContent=target+suffix;return;}
   var start=null,duration=1100;
   function tick(now){
    if(!start)start=now;
    var progress=Math.min((now-start)/duration,1);
    var eased=1-Math.pow(1-progress,3);
    el.textContent=Math.round(target*eased)+suffix;
    if(progress<1)window.requestAnimationFrame(tick);
   }
   window.requestAnimationFrame(tick);
  });
 }
 var stats=document.querySelector('.stats');
 if('IntersectionObserver' in window){
  var countObserver=new IntersectionObserver(function(entries){
   if(entries.some(function(e){return e.isIntersecting;})){runCounters();countObserver.disconnect();}
  },{threshold:.3});countObserver.observe(stats);
 }else{runCounters();}

 // Work category filters.
 var filterButtons=document.querySelectorAll('.filter-btn');
 var workCards=document.querySelectorAll('.work-card');
 filterButtons.forEach(function(button){
  button.addEventListener('click',function(){
   var filter=button.getAttribute('data-filter');
   filterButtons.forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
   workCards.forEach(function(card){card.hidden=filter!=='all'&&card.getAttribute('data-category')!==filter;});
  });
 });

 // Drive preview modal. Accepts a Drive file ID or a normal Drive share URL.
 var modal=document.getElementById('workModal');
 var modalBody=document.getElementById('modalBody');
 var modalTitle=document.getElementById('modalTitle');
 var closeButton=document.getElementById('modalClose');
 var previousFocus=null;
 var folderUrl='https://drive.google.com/drive/folders/1us2QzgvKJvtgj9TTd789IFB2wcji_kLb?usp=sharing';
 function getDriveId(value){
  if(!value)return '';
  var raw=value.trim();
  if(/^[a-zA-Z0-9_-]{15,}$/.test(raw))return raw;
  var match=raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)||raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match?match[1]:'';
 }
 function openModal(card){
  previousFocus=document.activeElement;
  var title=card.getAttribute('data-title')||'Work preview';
  var fileId=getDriveId(card.getAttribute('data-link')||'');
  modalTitle.textContent=title;
  modalBody.innerHTML='';
  if(fileId){
   var frame=document.createElement('iframe');
   frame.src='https://drive.google.com/file/d/'+encodeURIComponent(fileId)+'/preview';
   frame.title=title+' video preview';
   frame.allow='autoplay; encrypted-media; picture-in-picture';
   frame.allowFullscreen=true;
   modalBody.appendChild(frame);
  }else{
   var fallback=document.createElement('div');fallback.className='modal-fallback';
   var message=document.createElement('p');message.textContent='This sample has no individual video link yet. You can browse the full portfolio folder instead.';
   var link=document.createElement('a');link.className='btn btn-primary';link.href=folderUrl;link.target='_blank';link.rel='noopener';link.textContent='Open full portfolio';
   fallback.appendChild(message);fallback.appendChild(link);modalBody.appendChild(fallback);
  }
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  closeButton.focus();
 }
 function closeModal(){
  if(!modal.classList.contains('open'))return;
  modal.classList.remove('open');modal.setAttribute('aria-hidden','true');modalBody.innerHTML='';document.body.style.overflow='';
  if(previousFocus&&previousFocus.focus)previousFocus.focus();
 }
 workCards.forEach(function(card){card.addEventListener('click',function(){openModal(card);});});
 closeButton.addEventListener('click',closeModal);
 modal.addEventListener('click',function(e){if(e.target===modal)closeModal();});
 modal.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.preventDefault();closeModal();return;}
  if(e.key!=='Tab')return;
  var focusable=modal.querySelectorAll('button,a[href],iframe,[tabindex]:not([tabindex="-1"])');
  if(!focusable.length)return;
  var first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 });

 // Email copy button with a fallback for local/offline file viewing.
 var copyButton=document.getElementById('copyEmail');
 var email='subhanimran11223737@gmail.com';
 copyButton.addEventListener('click',function(){
  function copied(){copyButton.textContent='Copied';window.setTimeout(function(){copyButton.textContent='Copy email';},1600);}
  function fallback(){
   var field=document.createElement('textarea');field.value=email;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';
   document.body.appendChild(field);field.select();
   try{document.execCommand('copy');copied();}catch(err){copyButton.textContent='Select email above';}
   field.remove();
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(copied,fallback);}else{fallback();}
 });
})();
