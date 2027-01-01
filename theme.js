/* The banner shows artwork only. Its own default is trailers on, and the server's "off" arrives in a later request, so a slow start could play one */
(function(){
  function off(){var c=window.slideshowPure&&window.slideshowPure.CONFIG;if(!c)return false;
    try{Object.defineProperty(c,'enableTrailers',{get:function(){return false;},set:function(){},enumerable:true,configurable:true});}catch(e){c.enableTrailers=false;}
    return true;}
  if(!off()){var n=0,t=setInterval(function(){if(off()||++n>600)clearInterval(t);},50);}
})();
/* Home page on TV: predictable remote navigation for the banner */
(function(){
  if(window.__tvHomeNav)return; window.__tvHomeNav=true;
  /* OPTIONAL: address of the helper in optional/ (actor posters and the storage bar), e.g. 'http://192.168.1.10:8097'. Leave empty to go without. */
  var HELPER='';
  var pressed=false,last='play-button',held=false,KEYS={37:'L',38:'U',39:'R',40:'D'};
  /* let the TV draw picture-based subtitles itself, so the server never has to convert the video */
  try{if(document.documentElement.classList.contains('layout-tv')||localStorage.getItem('layout')==='tv'||/web0s|webos/i.test(navigator.userAgent)){if(localStorage.getItem('enableSmoothScroll')===null)localStorage.setItem('enableSmoothScroll','true');if(!localStorage.getItem('tvPgsSet')){localStorage.setItem('subtitlerenderpgs','true');localStorage.setItem('tvPgsSet','1');}}}catch(e){}
  var isTV=document.documentElement.classList.contains('layout-tv')||localStorage.getItem('layout')==='tv'||/web0s|webos/i.test(navigator.userAgent);
  function box(){return document.querySelector('#slides-container');}
  function home(){var p=document.querySelector('#indexPage:not(.hide)'),c=box();
    return !!(document.documentElement.classList.contains('layout-tv')&&p&&c&&c.offsetHeight&&!document.querySelector('.dialogContainer .dialog.opened'));}
  function row(){return document.querySelector('#slides-container .slide.active .button-container');}
  var rawScroll=window.scrollTo.bind(window),gliding=0;
  function glideTop(){if(!window.scrollY||Date.now()-gliding<600)return;if(!pressed){rawScroll({top:0,behavior:'auto'});return;}gliding=Date.now();rawScroll({top:0,behavior:'smooth'});setTimeout(function(){if(window.scrollY&&pinned())rawScroll({top:0,behavior:'auto'});},650);}
  function top0(){glideTop();}
  function go(cls){var r=row();if(!r)return false;var b=r.querySelector('.'+cls)||r.querySelector('.play-button');if(!b)return false;
    b.focus({preventScroll:true});if(window.scrollY)top0();
    return document.activeElement===b;}
  function step(b){var m=/play-button|detail-button|favorite-button/.exec(b.className);if(m)go(m[0]);else b.focus({preventScroll:true});}
  function firstRow(){return [].slice.call(document.querySelectorAll('#indexPage .verticalSection')).filter(function(s){return s.offsetHeight&&s.querySelector('.card');})[0];}
  function slide(dir){var a=document.querySelector('#slides-container .'+(dir>0?'right':'left')+'-arrow');if(!a)return;
    a.click();var n=0,t=setInterval(function(){n++;var f=document.activeElement;if(go('play-button')&&n>3||n>12||(f&&f!==document.body&&!box().contains(f)))clearInterval(t);},80);}
  window.addEventListener('keydown',function(e){
    pressed=true;var k=KEYS[e.keyCode];
    if(k&&((window.__showKey&&window.__showKey(k))||filmKey(k))){e.preventDefault();e.stopImmediatePropagation();return;}
    if(!k||!home())return;
    var a=document.activeElement,c=box(),h=document.querySelector('.skinHeader'),done=false;
    if(c.contains(a)&&k==='U'){
      var hb=h&&[].slice.call(h.querySelectorAll('.emby-tab-button-active,button')).filter(function(x){return x.offsetWidth&&!x.disabled&&!x.classList.contains('hide');}),ht=hb&&(hb.filter(function(x){return x.classList.contains('emby-tab-button-active');})[0]||hb[0]);
      if(ht){ht.focus({preventScroll:true});done=document.activeElement===ht;}
    }else if(c.contains(a)&&a.closest('.tv-pick')&&k!=='D'){
      var q=tiles.indexOf(a);
      if(k==='R'){pick(+a.dataset.i+1,true);done=true;}
      else if(k==='L'){if(q>0)pick(+a.dataset.i-1,true);else go('favorite-button');done=true;}
    }else if(c.contains(a)){
      var r=row(),b=r?[].slice.call(r.querySelectorAll('button')).filter(function(x){return x.offsetWidth;}):[],i=b.indexOf(a);
      if(k==='R'){if(i<0)go('play-button');else if(i<b.length-1)step(b[i+1]);else if(!toTiles())slide(1);done=true;}
      else if(k==='L'){if(i<0)go('play-button');else if(i>0)step(b[i-1]);else slide(-1);done=true;}
      else if(k==='D'){var s=firstRow(),d=s&&s.querySelector('.card');if(d){d.focus({preventScroll:true});done=true;}}
    }else if(h&&h.contains(a)){if(k==='D')done=go(last);}
    else if(!a||a===document.body||a===document.documentElement){done=go(last);}
    else if(k==='U'){var f=firstRow();if(f&&f.contains(a))done=go('play-button');}
    if(done){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  /* hold the slideshow while one of its buttons is selected, so it can't change under your thumb */
  function hold(on){var c=box();if(!c||held===on)return;held=on;c.dispatchEvent(new PointerEvent(on?'pointerenter':'pointerleave',{pointerType:'mouse'}));}
  document.addEventListener('focusin',function(e){if(!home())return;var inside=box().contains(e.target);
    if(inside){var m=/play-button|detail-button|favorite-button/.exec(e.target.className||'');if(m)last=m[0];}hold(inside||!!e.target.closest('.homeSectionsContainer'));});
  /* Jellyfin scrolls every newly selected item to the middle of the screen; while the banner is selected the page stays at the top */
  function pinned(){var a=document.activeElement;return (home()&&box().contains(a))||(isTV&&!!a&&!!a.closest&&!!a.closest('#itemDetailPage .mainDetailButtons,#itemDetailPage.tv-film .infoWrapper'));}
  var slide1=null;
  function glideDown(e){var H=window.innerHeight,r=e.getBoundingClientRect(),y=Math.round(Math.min(document.documentElement.scrollHeight-H,Math.max(H,r.top+window.scrollY+r.height/2-H/2)));
    slide1={el:e,y:y,at:Date.now()};gliding=0;rawScroll({top:y,left:0,behavior:pressed?'smooth':'auto'});}
  [window,document.documentElement,document.body].forEach(function(o){if(!o)return;var f=o.scrollTo;
    o.scrollTo=function(a,b){if(pinned())return glideTop();
      /* below the fold: never stop half-way over the title, and slide there just as moving up slides back */
      var e=document.activeElement,t=a&&typeof a==='object'?a.top:b,H=window.innerHeight;
      if(e&&e.closest&&((filmPage()&&e.closest('.show-eps,.tv-side,.detailPageSecondaryContainer'))||(isTV&&e.closest('#indexPage .homeSectionsContainer')&&document.querySelector('#slides-container .tv-more')))){
        var busy=slide1&&Date.now()-slide1.at<900&&Math.abs(window.scrollY-slide1.y)>2;
        if(window.scrollY<H-2||busy){if(!busy||slide1.el!==e)glideDown(e);return;}
        if(t<H)return f.call(o,{top:H,left:0,behavior:a&&a.behavior||'auto'});
      }
      return f.apply(o,arguments);};});
  /* film and show pages: Down from the buttons always opens the next section, and Up from the cast comes back through it */
  function stops(b){return [].slice.call(b.querySelectorAll('select,button,a,.card,.listItem')).filter(function(x){return x.offsetWidth&&!x.disabled&&x.tabIndex>=0&&!x.closest('.hide');});}
  function filmKey(k){
    var p=(k==='D'||k==='U')&&filmPage(),a=document.activeElement,side=p&&p.querySelector('.tv-side');
    if(!side||!a||!a.closest||document.querySelector('.dialogContainer .dialog.opened'))return false;
    var t=null;
    if(k==='D'&&a.closest('.mainDetailButtons'))t=stops(side)[0];
    else if(k==='D'&&a.closest('.tv-actions')){for(var n=a.closest('.tv-actions').nextElementSibling;n&&!t;n=n.nextElementSibling)if(n.offsetHeight)t=stops(n)[0];}
    else if(k==='U'&&!side.contains(a)){
      var f=[].slice.call(p.querySelectorAll('.detailPageSecondaryContainer .verticalSection')).filter(function(x){return x.offsetHeight&&stops(x).length;})[0];
      if(f&&f.contains(a)){var g=[].slice.call(side.children).filter(function(x){return x.offsetHeight&&stops(x).length;}).pop();if(g)t=stops(g)[0];}
    }else if(k==='U'){
      var y=a.getBoundingClientRect().top;if(!stops(side).some(function(x){return x!==a&&!a.contains(x)&&x.getBoundingClientRect().bottom<=y+4;}))t=p.querySelector('.mainDetailButtons .btnPlay:not(.hide)');
      /* episodes show two panels side by side: Up from the top of either one goes to the buttons above them */
      var g2=!t&&p.classList.contains('tv-episode')&&a.closest('.trackSelections,.itemDetailsGroup'),ac=side.querySelector('.tv-actions');
      if(g2&&ac&&!stops(g2).some(function(x){return x!==a&&x.getBoundingClientRect().bottom<=y+4;}))t=stops(ac)[0];
    }
    if(!t)return false;t.focus({preventScroll:true});return document.activeElement===t;
  }
  /* Home: soft artwork behind the rows, an arrow, and tiles to pick a featured title */
  function show(){var w=window.slideshowPure;return w&&w.STATE&&w.STATE.slideshow&&w.SlideshowManager?w:null;}
  function soften(img,old){
    var c=old||document.createElement('canvas'),x=c.getContext('2d');c.className='tv-soft';c.width=320;c.height=180;x.filter='blur(5px)';
    var k=Math.max(320/img.naturalWidth,180/img.naturalHeight)*1.08,w=img.naturalWidth*k,t=img.naturalHeight*k;x.drawImage(img,(320-w)/2,(180-t)*.3,w,t);return c;
  }
  function homeBelow(){
    var on=isTV&&!!document.querySelector('#indexPage:not(.hide)')&&window.scrollY>window.innerHeight*.35,c=box();
    if(on&&c&&!root.classList.contains('tv-home-below'))homeSoft();
    root.classList.toggle('tv-home-below',on);
  }
  function homeSoft(){var c=box(),i=c&&c.querySelector('.slide.active .backdrop'),o=c&&c.querySelector('.tv-soft');
    if(!i||!i.complete||!i.naturalWidth||(o&&o.dataset.src===i.src))return;var n=soften(i,o);n.dataset.src=i.src;if(!o)c.insertBefore(n,c.firstChild);}
  var tiles=[],N=4,info=null,infoFor='',page=-1,want=null,wantT=null;
  function count(){var w=show();return w?w.STATE.slideshow.totalItems||0:0;}
  function strip(){
    var c=box(),w=show(),n=count();if(!c||!w||!isTV||!home())return;
    if(!c.querySelector('.tv-more')){var m=document.createElement('div');m.className='tv-more';m.setAttribute('aria-hidden','true');m.addEventListener('click',function(){rawScroll({top:window.innerHeight,behavior:'smooth'});});c.appendChild(m);}
    if(n<2)return;
    var ids=w.STATE.slideshow.itemIds,key=ids.join();
    if(infoFor!==key){infoFor=key;info=null;page=-1;var api=window.ApiClient;
      if(api)api.getItems(api.getCurrentUserId(),{Ids:ids.join(','),Limit:ids.length}).then(function(r){if(infoFor!==key)return;info={};r.Items.forEach(function(x){info[x.Id]=x;});page=-1;strip();}).catch(function(){infoFor='';});}
    if(!info)return;
    var p=c.querySelector('.tv-pick');
    if(!p){
      p=document.createElement('div');p.className='tv-pick';p.innerHTML='<div class="tv-pick-head"><b>Featured</b><i class="prev" aria-hidden="true">\u2039</i><span></span><i class="next" aria-hidden="true">\u203a</i></div><div class="tv-pick-row"></div>';
      p.querySelector('.prev').addEventListener('click',function(){pick(cur()-1);});p.querySelector('.next').addEventListener('click',function(){pick(cur()+1);});
      tiles=[];page=-1;for(var i=0;i<N;i++){var b=document.createElement('button');b.type='button';b.addEventListener('click',open);tiles.push(b);p.lastChild.appendChild(b);}
      c.appendChild(p);
    }
    draw();
  }
  function cur(){return want!==null?want:show().STATE.slideshow.currentSlideIndex||0;}
  function draw(){
    var n=count(),i=cur(),g=Math.floor(i/N),p=box().querySelector('.tv-pick'),ids=show().STATE.slideshow.itemIds,api=window.ApiClient;if(!p)return;
    if(g!==page){page=g;tiles.forEach(function(b,j){
      var x=g*N+j,it=info[ids[x]];b.style.visibility=x<n?'':'hidden';b.dataset.i=x;b.textContent='';if(x>=n)return;
      b.setAttribute('aria-label',it?it.Name:'');
      function pic(cls,type,tag,w){var e=new Image();e.className=cls;e.alt='';e.src=api.getUrl('Items/'+ids[x]+'/Images/'+type,{maxWidth:w,quality:80,tag:tag});b.appendChild(e);}
      if(it&&it.BackdropImageTags&&it.BackdropImageTags[0])pic('pic','Backdrop/0',it.BackdropImageTags[0],400);
      if(it&&it.ImageTags&&it.ImageTags.Logo)pic('mark','Logo',it.ImageTags.Logo,320);else{var s=document.createElement('span');s.className='name';s.textContent=it?it.Name:'';b.appendChild(s);}
    });}
    tiles.forEach(function(b){b.classList.toggle('now',+b.dataset.i===i);});
    var h=p.querySelector('span'),t=(i+1)+' of '+n;if(h.textContent!==t)h.textContent=t;
  }
  function toTiles(){var b=tiles.filter(function(x){return x.isConnected&&+x.dataset.i===cur();})[0];if(!b||!b.offsetWidth)return false;b.focus({preventScroll:true});return document.activeElement===b;}
  /* the tile reacts at once; the banner follows as soon as you pause on it */
  function pick(i,focus){
    var n=count();if(!n)return;want=(i+n)%n;draw();if(focus)toTiles();
    clearTimeout(wantT);wantT=setTimeout(function f(){
      var w=show();if(!w){want=null;return;}if(w.STATE.slideshow.isTransitioning){wantT=setTimeout(f,80);return;}
      var x=want;Promise.resolve(w.SlideshowManager.updateCurrentSlide(x)).catch(function(){}).then(function(){if(want===x)want=null;
        var a=document.activeElement;if(home()&&box().contains(a)){held=false;hold(true);}});
    },200);
  }
  function open(e){var i=+e.currentTarget.dataset.i;if(i===cur()&&want===null){var d=row()&&row().querySelector('.detail-button');if(d)d.click();}else pick(i);}
  setInterval(function(){if(document.hidden||!isTV)return;strip();if(root.classList.contains('tv-home-below'))homeSoft();},400);
  /* UK age ratings as badges; any other country's rating keeps its text */
  var rate=false;
  /* request pages: swap the American rating for the UK one, and soften the picture once you scroll down */
  var seerrUrl='';
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(r){var x=/\/JellyfinEnhanced\/jellyseerr\/(movie|tv)\/\d+(?=\?|$)/.exec(r.name);if(x){seerrUrl=x[0];ukRequest();}});}).observe({type:'resource',buffered:true});}catch(e){}
  /* the page opens at the top, with the picture clear */
var wheelAt=0;document.addEventListener('wheel',function(){wheelAt=Date.now();},{passive:true,capture:true});
  /* requests wait 7 seconds before they are sent, so they can be undone */
  var undoHeld=[],undoBar=null,barTimer=0,backTo=null,undoFetch=window.fetch;
  function undoEnd(send){
    clearTimeout(barTimer);var h=undoHeld;undoHeld=[];if(undoBar){undoBar.remove();undoBar=null;}
    h.forEach(function(f){f(send);});var b=backTo;backTo=null;
    var n=0,iv=setInterval(function(){
      var a=document.activeElement,w=document.querySelector('.jellyseerr-season-modal.show'),d=w||document.querySelector('.je-more-info-modal.active');
      if(++n>12||(a&&a!==document.body&&(!d||d.contains(a)))){clearInterval(iv);return;}
      var t=b&&b.isConnected&&b.offsetWidth&&!b.disabled&&(!w||w.contains(b))?b:w?w.querySelector('.jellyseerr-modal-button-primary:not([disabled])'):d&&d.querySelector('.je-more-info-actions button:not([disabled])');
      if(t)t.focus({preventScroll:true});},150);
  }
  function undoHold(){
    return new Promise(function(done){
      undoHeld.push(done);clearTimeout(barTimer);barTimer=setTimeout(function(){undoEnd(true);},7000);
      if(undoBar){var o=undoBar;o.classList.remove('run');void o.offsetWidth;o.classList.add('run');return;}
      backTo=document.activeElement;undoBar=document.createElement('div');undoBar.className='tv-undo run';undoBar.setAttribute('role','alertdialog');
      undoBar.innerHTML='<span>Sending your request\u2026</span><button type="button">Undo</button><button type="button">Send now</button><i></i>';
      var k=undoBar.querySelectorAll('button');k[0].addEventListener('click',function(){undoEnd(false);});k[1].addEventListener('click',function(){undoEnd(true);});
      document.body.appendChild(undoBar);k[0].focus();setTimeout(function(){if(undoBar&&!undoBar.contains(document.activeElement))k[0].focus();},120);
    });
  }
  window.fetch=function(u,o){
    var self=this,args=arguments,url=String(u&&u.url||u),m=String(o&&o.method||u&&u.method||'GET').toUpperCase();
    if(m!=='POST'||!/\/JellyfinEnhanced\/jellyseerr\/request(\/tv\/\d+\/seasons)?\/?(\?|$)/i.test(url))return undoFetch.apply(self,args);
    return undoHold().then(function(send){return send?undoFetch.apply(self,args):new Response('{"message":"Request undone"}',{status:409,headers:{'Content-Type':'application/json'}});});
  };
  window.addEventListener('focusin',function(e){if(undoBar&&undoBar.contains(e.target))e.stopImmediatePropagation();},true);
  window.addEventListener('keydown',function(e){
    if(!undoBar||!undoBar.contains(document.activeElement))return;var k=undoBar.querySelectorAll('button');
    if(/^Arrow/.test(e.key)||(e.keyCode>36&&e.keyCode<41)){e.preventDefault();if(e.keyCode===37)k[0].focus();if(e.keyCode===39)k[1].focus();e.stopImmediatePropagation();}
    else if(e.key==='Enter'||e.keyCode===13)e.stopImmediatePropagation();
  },true);
  /* request pages: the remote glides from one row to the next instead of snapping */
  var askAt=0,askRun=0;
  function askGlide(c,y){
    y=Math.round(Math.max(0,Math.min(y,c.scrollHeight-c.clientHeight)));askAt=y;cancelAnimationFrame(askRun);
    var a=c.scrollTop,t0=0,ms=Math.min(620,320+Math.abs(y-a)*.3);if(Math.abs(y-a)<2)return;
    askRun=requestAnimationFrame(function f(t){t0=t0||t;var p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,3);c.scrollTop=a+(y-a)*e;if(p<1)askRun=requestAnimationFrame(f);else askRun=0;});
  }
  var intoView=Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView=function(){if(document.documentElement.classList.contains('layout-tv')&&this.closest('.je-more-info-modal .modal-content'))return;return intoView.apply(this,arguments);};
  /* the request window: up and down by row, landing on the chosen quality */
  function winRows(w){
    var rows=[];[].filter.call(w.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])'),function(e){return e.offsetWidth&&e.offsetHeight;}).forEach(function(e){
      var g=e.closest('.tv-quality')||e.closest('.jellyseerr-modal-footer')||e,q=rows[rows.length-1];if(q&&q.g===g)q.l.push(e);else rows.push({g:g,l:[e]});});return rows;
  }
  function winLand(r){return r.g.classList.contains('tv-quality')?r.g.querySelector('[aria-checked="true"]')||r.l[0]:r.g.classList.contains('jellyseerr-modal-footer')?r.g.querySelector('.jellyseerr-modal-button-primary:not([disabled])')||r.l[0]:r.l[0];}
  window.addEventListener('keydown',function(e){
    var k=e.keyCode,w=document.querySelector('.jellyseerr-season-modal.show');if(k<37||k>40||!w||undoBar||!document.documentElement.classList.contains('layout-tv'))return;
    var a=document.activeElement;if(a&&a.tagName==='INPUT'&&!/checkbox|radio/.test(a.type))return;
    e.preventDefault();e.stopImmediatePropagation();var R=winRows(w),i=-1,n=0,t;
    R.forEach(function(r,x){var y=r.l.indexOf(a);if(y>=0){i=x;n=y;}});if(!R.length)return;
    if(i<0)t=winLand(R[0]);else if(k===37||k===39)t=R[i].l[n+(k===39?1:-1)];else{var q=R[i+(k===40?1:-1)];t=q&&winLand(q);}
    if(t){t.focus({preventScroll:true});intoView.call(t,{block:'nearest',behavior:'smooth'});}
  },true);
  function askRows(c){
    var b=c.getBoundingClientRect(),l=[].filter.call(c.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]'),function(e){return e.offsetWidth&&e.offsetHeight&&!e.parentElement.closest('button,a');}).map(function(e){var r=e.getBoundingClientRect();return {e:e,x:r.left,y:r.top-b.top+c.scrollTop,h:r.height,side:!!e.closest('.modal-right')};});
    var rows=[];l.filter(function(o){return !o.side;}).sort(function(p,q){return p.y-q.y;}).forEach(function(o){var r=rows[rows.length-1];if(r&&Math.abs(r.y-o.y)<o.h*.6)r.l.push(o);else rows.push({y:o.y,h:o.h,l:[o]});});
    rows.forEach(function(r){r.l.sort(function(p,q){return p.x-q.x;});});return {rows:rows,side:l.filter(function(o){return o.side;}).sort(function(p,q){return p.y-q.y;})};
  }
  window.addEventListener('keydown',function(e){
    var k=e.keyCode;if(k<37||k>40)return;var m=document.querySelector('.je-more-info-modal.active'),c=m&&m.querySelector('.modal-content'),a=document.activeElement;
    if(!c||!document.documentElement.classList.contains('layout-tv')||(a!==document.body&&!m.contains(a))||document.querySelector('.jellyseerr-season-modal.show')||/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return;
    if(m.contains(a)&&!c.contains(a)&&!a.closest('.modal-close,.modal-refresh')&&a!==m)return;
    e.preventDefault();e.stopImmediatePropagation();
    var g=askRows(c),R=g.rows,H=c.clientHeight,at=askRun?askAt:c.scrollTop,ri=-1,ci=0;
    R.forEach(function(r,i){r.l.forEach(function(o,n){if(o.e===a){ri=i;ci=n;}});});
    function go(o,y){o.e.focus({preventScroll:true});if(y!=null)askGlide(c,y);}
    function place(r){return r===R[0]?0:r.y+r.h/2-H/2;}
    var close=m.querySelector('.modal-close'),again=m.querySelector('.modal-refresh'),si=g.side.map(function(o){return o.e;}).indexOf(a);
    if(a===close||a===again){if(k===40&&R[0])go(R[0].l[0],0);else if(k===37&&again)again.focus({preventScroll:true});else if(k===39)close.focus({preventScroll:true});return;}
    if(k===37||k===39){
      if(si>=0){if(k===37){var n=R.slice().sort(function(p,q){return Math.abs(p.y-g.side[si].y)-Math.abs(q.y-g.side[si].y);})[0];if(n)go(n.l[n.l.length-1]);}return;}
      if(ri<0)return;var o=R[ri].l[ci+(k===39?1:-1)];
      if(o){go(o);var w=o.e.parentElement;while(w&&w!==c&&w.scrollWidth<=w.clientWidth+2)w=w.parentElement;if(w&&w!==c){var q=w.getBoundingClientRect(),z=o.e.getBoundingClientRect();w.scrollTo({left:w.scrollLeft+z.left-q.left-(q.width-z.width)/2,behavior:'smooth'});}}
      else if(k===39){var v=g.side.filter(function(o){return o.y>at&&o.y+o.h<at+H;})[0];if(v)go(v);}
      return;
    }
    if(ri<0&&si<0){if(R[0])go(R[0].l[0],0);return;}
    var down=k===40,y0=si>=0?g.side[si].y:R[ri].y,t=(down?R:R.slice().reverse()).filter(function(r){return down?r.y>y0+10:r.y<y0-10;})[0],end=c.scrollHeight-H;
    if(!t){if(down)askGlide(c,Math.min(end,at+H*.6));else if(at>4)askGlide(c,at-H*.6);else if(close)close.focus({preventScroll:true});return;}
    var y=Math.max(0,Math.min(end,place(t)));
    /* a long way off: stop once on the way so nothing is skipped */
    if(Math.abs(y-at)>H*.8){askGlide(c,at+(down?1:-1)*H*.6);return;}
    go(t.l[Math.min(ci,t.l.length-1)],y);
  },true);
  /* quality as a row of buttons; the plugin's own menu stays underneath and is what gets sent */
  function qualityButtons(){
    [].forEach.call(document.querySelectorAll('.jellyseerr-season-modal select[id$="-quality"]'),function(q){
      var o=[].filter.call(q.options,function(x){return x.value;}),sig=o.map(function(x){return x.value+x.text;}).join('|');if(!o.length)return;
      var w=q.parentElement.querySelector('.tv-quality');
      if(!w){w=document.createElement('div');w.className='tv-quality';w.setAttribute('role','radiogroup');w.setAttribute('aria-label','Quality');q.insertAdjacentElement('afterend',w);}
      function mark(){[].forEach.call(w.children,function(b){b.setAttribute('aria-checked',String(b.value===q.value));});}
      if(w.getAttribute('data-sig')!==sig){w.setAttribute('data-sig',sig);w.textContent='';o.forEach(function(x){var b=document.createElement('button');b.type='button';b.value=x.value;b.textContent=x.text;b.setAttribute('role','radio');
        b.addEventListener('click',function(){q.value=x.value;q.dispatchEvent(new Event('change',{bubbles:true}));mark();});w.appendChild(b);});}
      if(!w.hasAttribute('data-seen')){w.setAttribute('data-seen','');setTimeout(function(){var m=w.closest('.jellyseerr-season-modal'),a=document.activeElement;if(m&&!undoBar&&(!m.contains(a)||a.closest('.jellyseerr-modal-footer')))winLand(winRows(m)[0]).focus({preventScroll:true});},80);}
      if(w.getAttribute('data-val')!==q.value){w.setAttribute('data-val',q.value);mark();}
    });
  }
  /* profile page: how full the media drive is, for every account */
  function storageBar(){
    var p=document.querySelector('#myPreferencesMenuPage:not(.hide) .headerUsername');if(!p||p.parentElement.querySelector('.tv-storage'))return;
    var d=document.createElement('div');d.className='tv-storage';d.hidden=true;p.insertAdjacentElement('afterend',d);
    if(!HELPER)return;
    fetch(HELPER+'/disk.json',{credentials:'omit',cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
      var t=j.used+j.free,n=Math.round(j.used/t*100);if(!(t>0))return;
      function size(b){return b>=1e12?(b/1e12).toFixed(1)+' TB':Math.round(b/1e9)+' GB';}
      d.innerHTML='<div class="tv-storage-text"><b>Storage</b><span></span></div><div class="tv-storage-bar" role="progressbar" aria-label="Storage used" aria-valuemin="0" aria-valuemax="100"><i></i></div>';
      d.querySelector('span').textContent=n+'% full \u00b7 '+size(j.free)+' free of '+size(t);
      var b=d.querySelector('.tv-storage-bar');b.setAttribute('aria-valuenow',n);b.firstChild.style.width=n+'%';if(n>=90)d.classList.add('full');d.hidden=false;
    }).catch(function(){});
  }
  function ukRequest(){
    qualityButtons();
    storageBar();
    /* Jellyfin's own "More Like This" stays; the plugin's "Similar" and "Recommended" rows go */
    [].forEach.call(document.querySelectorAll('.jellyseerr-details-section:not([data-tv])'),function(v){var h=v.querySelector('h2');if(!h||!h.textContent.trim())return;v.setAttribute('data-tv','');if(/^(similar|recommended)$/i.test(h.textContent.trim()))v.classList.add('tv-gone');});
    var nm=document.querySelector('.je-more-info-modal:not([data-tv])');if(nm){nm.setAttribute('data-tv','');var nc=nm.querySelector('.modal-content');if(nc&&document.documentElement.classList.contains('layout-tv'))nc.scrollTo=nc.scrollBy=nc.scroll=function(){};cancelAnimationFrame(askRun);askRun=0;askAt=0;}
    [].forEach.call(document.querySelectorAll('.je-more-info-modal button.je-more-info-rating-badge-item:not([disabled])'),function(b){b.disabled=true;});
    [].forEach.call(document.querySelectorAll('.je-more-info-stat-row:not([data-tv])'),function(r){var l=r.querySelector('.je-more-info-stat-label');if(!l)return;r.setAttribute('data-tv','');if(/^(studios?|networks?|streaming)$/i.test(l.textContent.trim()))r.classList.add('tv-skip');});
    var m=document.querySelector('.je-more-info-modal'),b=m&&m.querySelector('.rating-badge');if(!b||m.hasAttribute('data-uk-done'))return;
    var h=m.querySelector('.title'),l=seerrUrl;
    if(!h||!l||!window.ApiClient)return;m.setAttribute('data-uk-done','');
    ApiClient.getJSON(ApiClient.getUrl(l.slice(1))).then(function(d){
      if(!d||h.textContent.trim().indexOf((d.title||d.name||'?').trim())!==0)return;
      var r='';((d.releases||d.contentRatings||{}).results||[]).forEach(function(x){if(x.iso_3166_1!=='GB')return;r=x.rating||(x.release_dates||[]).map(function(y){return y.certification;}).filter(Boolean)[0]||r;});
      if(!r)return;b.classList.add('mediaInfoOfficialRating');b.removeAttribute('data-uk');b.textContent='GB-'+r;badges();
    },function(){});
  }
  new MutationObserver(ukRequest).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('scroll',function(e){var c=e.target;if(!c.classList||!c.classList.contains('modal-content')||!c.closest('.je-more-info-modal'))return;if(Date.now()-wheelAt<800){cancelAnimationFrame(askRun);askRun=0;askAt=c.scrollTop;}else if(!askRun&&Math.abs(c.scrollTop-askAt)>2)c.scrollTop=askAt;c.parentNode.classList.toggle('tv-deep',c.scrollTop>innerHeight*.12);},true);
  function badges(){rate=false;[].forEach.call(document.querySelectorAll('.mediaInfoOfficialRating:not([data-uk]),.spec-cert:not([data-uk])'),function(e){
    var m=/^\s*(?:GB|UK)[-: ]?(U|PG|12A|12|15|18|R18)\s*$/i.exec(e.textContent)||/^\s*(U|12A|12|15|18)\s*$/.exec(e.textContent);if(!e.textContent.trim())return;e.setAttribute('data-uk',m?m[1].toUpperCase():'');if(m){e.setAttribute('role','img');e.setAttribute('aria-label','Rated '+m[1].toUpperCase());}});}
  new MutationObserver(function(){if(!rate){rate=true;requestAnimationFrame(badges);}}).observe(document.documentElement,{childList:true,subtree:true});
  function filmPage(){return isTV&&document.querySelector('#itemDetailPage.tv-film:not(.hide)');}
  var tick=false;
  function below(){tick=false;homeBelow();var p=filmPage();if(p)p.classList.toggle('tv-below',window.scrollY>window.innerHeight*.35);}
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(below);}},{passive:true});
  /* arriving on Home: a page you left comes back exactly as it was; a new one stays hidden until it is in place, then opens on Play */
  var seen=null,timer=null,root=document.documentElement;
  /* the theme arrives late, so the rule that hides an unfinished page has to live here */
  var tvStyle=document.createElement('style');tvStyle.textContent='html.tv-settling #indexPage,html.tv-settling #slides-container,html.tv-settling   .skinHeader{opacity:0!important}html.tv-wait #itemDetailPage>*{opacity:0!important;animation:none!important}html.tv-nobar .skinHeader{opacity:0!important;transform:translateY(-110%)!important;transition:none!important}';document.head.appendChild(tvStyle);
  /* top bar stays away until the remote or pointer is used */
  function bar(){root.classList.remove('tv-nobar');}
  window.addEventListener('keydown',bar,true);window.addEventListener('pointermove',function(e){if(e.movementX||e.movementY)bar();},true);
  function themed(){var c=getComputedStyle(root);return c.getPropertyValue('--tv-home-ready').trim()==='1'&&c.getPropertyValue('--elegantFinFooterText').trim()!==''&&(!document.fonts||document.fonts.status==='loaded');}
  function atHome(){return (/^#\/home/.test(location.hash)||location.hash===''||location.hash==='#/')&&!/tab=[1-9]/.test(location.hash);}
  function arrive(){
    if(timer)clearInterval(timer);timer=null;root.classList.remove('tv-settling');bar();
    if(!atHome()||!isTV)return;
    var t0=Date.now(),ok=0,settled=0;pressed=false;root.classList.add('tv-settling');root.classList.add('tv-nobar');
    function done(){clearInterval(timer);timer=null;root.classList.remove('tv-settling');}
    timer=setInterval(function(){
      var age=Date.now()-t0,p=document.querySelector('#indexPage:not(.hide)'),a=document.activeElement;
      if(!atHome()||age>12000)return done();
      /* already in place: for a few seconds, undo any late jump that didn't come from the remote */
      if(settled){if(pressed||Date.now()-settled>5000)return done();if(home()&&row()&&!box().contains(a))go('play-button');return;}
      if(age>7000)root.classList.remove('tv-settling');
      if(!p)return;
      if(p===seen&&p.contains(a)&&a!==p&&a.closest('.card')){return done();}
      if(pressed&&!root.classList.contains('tv-settling')){seen=p;return done();}
      if(!home()||!row()||!firstRow())return;
      if(!themed()&&age<6000)return;
      var l=document.querySelector('#slides-container .slide.active .logo');
      if(l&&l.tagName==='IMG'&&!l.complete&&age<5000)return;
      if(document.activeElement===row().querySelector('.play-button')&&!window.scrollY)ok++;else{ok=0;go('play-button');}
      if(ok>=3){seen=p;settled=Date.now();root.classList.remove('tv-settling');}
    },50);
  }
  /* film and show pages: full-screen artwork behind the title, shown once the page is filled in */
  var dt=null;
  /* actor pages: what else they have been in, from Wikidata (public, no account); only the actor's IMDb number is sent, and nothing shows if it can't be reached */
  var CREDITS=HELPER;
  /* posters come from TMDB through this server; if that fails, the Wikidata text tiles are used instead */
  function credits(p,person,id){
    var tm=person.ProviderIds&&person.ProviderIds.Tmdb,api=window.ApiClient;
    if(!HELPER||!api||!tm||!/^\d+$/.test(tm))return textCredits(p,person,id);
    Promise.all([fetch(CREDITS+'/tv-credits/'+tm,{credentials:'omit'}).then(function(r){if(!r.ok)throw 0;return r.json();}),
      api.getItems(api.getCurrentUserId(),{PersonIds:id,Recursive:true,IncludeItemTypes:'Movie,Series,Episode',Fields:'ProviderIds',Limit:500})
    ]).then(function(r){
      if(p.getAttribute('data-hero')!==id)return;
      var have={},seen={};r[1].Items.forEach(function(x){if(x.Type!=='Episode'&&x.ProviderIds&&x.ProviderIds.Tmdb)have[(x.Type==='Series'?'tv':'movie')+x.ProviderIds.Tmdb]=1;have[(x.SeriesName||x.Name).toLowerCase()]=1;});
      function score(c){return (c.vote_count||0)*(c.media_type==='tv'&&(c.episode_count||0)<3?.15:1);}
      var list=(r[0].cast||[]).filter(function(c){
        var n=c.title||c.name||'',k=c.media_type+c.id,g=c.genre_ids||[];
        if(!n||seen[k]||have[k]||have[n.toLowerCase()]||c.adult||!c.poster_path||/^untitled/i.test(n)||g.indexOf(10767)>=0||g.indexOf(10763)>=0||/^(self|himself|herself|themselves)\b/i.test(c.character||''))return false;
        return seen[k]=true;}).sort(function(a,b){return score(b)-score(a);}).slice(0,30);
      if(!list.length)return;
      creditRow(p,list.map(function(c){var y=(c.release_date||c.first_air_date||'').slice(0,4);return {t:c.title||c.name,s:[y,c.media_type==='tv'?'TV show':'Film'].filter(Boolean).join(' \u00b7 '),a:c.character?'as '+c.character.split(' / ')[0]:'',p:c.poster_path,id:c.id,k:c.media_type==='tv'?'tv':'movie'};}));
    }).catch(function(){if(p.getAttribute('data-hero')===id)textCredits(p,person,id);});
  }
  window.__tvCredits=credits;
  function creditRow(p,list){
    var s=document.createElement('div');s.className='verticalSection detailVerticalSection tv-credits';
    s.innerHTML='<h2 class="sectionTitle">Also appeared in</h2><div class="tv-credit-wrap"><div class="tv-credit-view"><div class="tv-credit-row focuscontainer-x"></div></div></div>';
    var wrap=s.querySelector('.tv-credit-wrap'),row=s.querySelector('.tv-credit-row'),n=list[0].p?5:4,first=0;
    function el(t,c,x){var e=document.createElement(t);e.className=c;e.textContent=x||'';return e;}
    list.forEach(function(c){var b=el('button','tv-credit'+(c.p?' pic':''));b.type='button';
      if(c.p){var h=el('div','poster'),i=new Image();i.alt='';i.loading='lazy';i.onload=function(){i.classList.add('on');};i.src=CREDITS+'/tv-poster/'+c.p.replace(/[^\w.-]/g,'');h.appendChild(i);b.appendChild(h);}
      b.appendChild(el('b','',c.t));b.appendChild(el('span','',c.s));if(c.a)b.appendChild(el('small','',c.a));
      /* OK opens Jellyseerr's request page for the title */
      if(c.id)b.addEventListener('click',function(){var m=window.JellyfinEnhanced&&window.JellyfinEnhanced.jellyseerrMoreInfo;if(m&&typeof m.open==='function')m.open(c.id,c.k);});
      row.appendChild(b);});
    /* only whole tiles show: the row slides one tile at a time, and an arrow appears at each end that has more */
    var most=Math.max(0,list.length-n);
    var arrows=[-1,1].map(function(d){var a=el('div','tv-credit-more '+(d<0?'prev':'next'));a.setAttribute('aria-hidden','true');a.addEventListener('mousedown',function(e){e.preventDefault();});a.addEventListener('click',function(){slideTo(first+d*n);});wrap.appendChild(a);return a;});
    function slideTo(i){first=Math.max(0,Math.min(most,i));row.style.setProperty('--first',first);arrows[0].classList.toggle('on',first>0);arrows[1].classList.toggle('on',first<most);
      [].forEach.call(row.querySelectorAll('img'),function(x,j){if(j<first+2*n)x.loading='eager';});}
    row.style.setProperty('--n',n);slideTo(0);
    row.addEventListener('focusin',function(e){var i=[].indexOf.call(row.children,e.target.closest('.tv-credit'));if(i<0)return;if(i<first)slideTo(i);else if(i>=first+n)slideTo(i-n+1);});
    p.querySelector('#listChildrenCollapsible').appendChild(s);
  }
  function textCredits(p,person,id){
    var nm=person.ProviderIds&&person.ProviderIds.Imdb,api=window.ApiClient;if(!api||!nm||!/^nm\d+$/.test(nm))return;
    var q='SELECT ?w ?t ?about ?links (SAMPLE(?i) AS ?imdb) (MIN(YEAR(?d)) AS ?year) (MAX(?s) AS ?tv) WHERE { ?p wdt:P345 "'+nm+'" . ?w wdt:P161|wdt:P725 ?p ; wikibase:sitelinks ?links ; rdfs:label ?t . FILTER(LANG(?t)="en") OPTIONAL{?w schema:description ?about . FILTER(LANG(?about)="en")} OPTIONAL{?w wdt:P345 ?i} OPTIONAL{?w wdt:P577|wdt:P580 ?d} OPTIONAL{?w wdt:P2437|wdt:P1113 ?s} } GROUP BY ?w ?t ?about ?links ORDER BY DESC(?links) LIMIT 60';
    var saved=null;try{saved=JSON.parse(sessionStorage.getItem('credits-'+nm));}catch(e){}
    Promise.all([
      saved||fetch('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
        var l=d.results.bindings.map(function(b){return {t:b.t.value,a:b.about?b.about.value:'',i:b.imdb?b.imdb.value:'',y:b.year?b.year.value:'',tv:!!b.tv||/series|sitcom|television|miniseries/i.test(b.about?b.about.value:'')};});
        try{sessionStorage.setItem('credits-'+nm,JSON.stringify(l));}catch(e){}return l;}),
      api.getItems(api.getCurrentUserId(),{PersonIds:id,Recursive:true,IncludeItemTypes:'Movie,Series,Episode',Fields:'ProviderIds',Limit:500})
    ]).then(function(r){
      if(p.getAttribute('data-hero')!==id)return;
      var have={};r[1].Items.forEach(function(x){if(x.ProviderIds&&x.ProviderIds.Imdb)have[x.ProviderIds.Imdb]=1;have[(x.SeriesName||x.Name).toLowerCase()]=1;});
      var list=r[0].filter(function(c){return !(c.i&&have[c.i])&&!have[c.t.toLowerCase()]&&!/^untitled/i.test(c.t)&&!/talk show|award|ceremony|episode of|season of/i.test(c.a);}).slice(0,30);
      if(!list.length)return;
      creditRow(p,list.map(function(c){return {t:c.t,s:[c.y,c.tv?'TV show':'Film'].filter(Boolean).join(' \u00b7 '),a:c.a?c.a.charAt(0).toUpperCase()+c.a.slice(1):''};}));
    }).catch(function(){});
  }
  /* the soft copy is blurred once into a small canvas, so scrolling never has to blur anything live */
  function art(p,url){
    var h=document.createElement('div'),g=new Image();h.className='tv-hero';g.alt='';
    g.onload=function(){
      requestAnimationFrame(function(){h.classList.add('on');});
      var c=document.createElement('canvas'),x=c.getContext('2d');c.className='tv-soft';c.width=320;c.height=180;x.filter='blur(5px)';
      var k=Math.max(320/g.naturalWidth,180/g.naturalHeight)*1.08,w=g.naturalWidth*k,t=g.naturalHeight*k;x.drawImage(g,(320-w)/2,(180-t)*.3,w,t);
      p.insertBefore(c,p.firstChild);
    };
    g.src=url;h.appendChild(g);p.insertBefore(h,p.firstChild);
  }
  /* episode pages: show logo, which episode, its own title and description. Shared with phones */
  function epHead(p,i){
    [].forEach.call(p.querySelectorAll('.ep-head'),function(o){o.remove();});p.classList.remove('ep-long');
    var at=p.querySelector('.infoWrapper'),api=window.ApiClient;if(!at||!i)return;
    var h=document.createElement('div'),n=i.IndexNumber,own=i.ParentLogoImageTag&&i.ParentLogoItemId;h.className='ep-head';
    function link(c,id,text){var a=document.createElement(id?'a':'div');a.className=c;if(id)a.href='#/details?id='+id+'&serverId='+i.ServerId;if(text)a.textContent=text;h.appendChild(a);return a;}
    var show=link('ep-show',i.SeriesId,own?'':i.SeriesName||'');
    if(own){var g=new Image();g.alt=i.SeriesName||'';g.onerror=function(){show.textContent=i.SeriesName||'';};g.src=api.getScaledImageUrl(i.ParentLogoItemId,{type:'Logo',tag:i.ParentLogoImageTag,maxWidth:600});show.appendChild(g);}
    var k=i.ParentIndexNumber===0?['Special']:[i.ParentIndexNumber!=null?'Series '+i.ParentIndexNumber:'',n!=null?'Episode '+n+(i.IndexNumberEnd>n?'\u2013'+i.IndexNumberEnd:''):''].filter(Boolean);
    if(k.length)link('ep-which',i.SeasonId,k.join(' \u00b7 '));
    var t=document.createElement('h1');t.className='ep-title'+((i.Name||'').length>34?' long':'');t.textContent=i.Name||'';h.appendChild(t);
    if(i.Overview){var o=document.createElement('p');o.className='ep-text';var d=document.createElement('div');d.innerHTML=i.Overview.replace(/</g,'&lt;').replace(/&lt;br\s*\/?>/gi,'<br>');o.textContent=d.innerText;h.appendChild(o);
      setTimeout(function(){p.classList.toggle('ep-long',o.scrollHeight>o.clientHeight+4);},600);}
    at.insertBefore(h,at.firstChild);
  }
  window.__epHead=epHead;
  function detail(){
    if(dt)clearInterval(dt);dt=null;root.classList.remove('tv-wait');
    var m=/^#\/details.*[?&]id=([0-9a-f]+)/i.exec(location.hash);if(!m||!isTV)return;
    var id=m[1],t0=Date.now(),url,film=true,person=null,ep=null,tries=0;pressed=false;root.classList.add('tv-wait');
    var api=window.ApiClient;
    if(api)api.getItem(api.getCurrentUserId(),id).then(function(i){
      film=/^(Movie|Series|Season|Episode|BoxSet|Video|MusicVideo)$/.test(i.Type);person=i.Type==='Person'?i:null;ep=i.Type==='Episode'?i:null;
      var own=i.BackdropImageTags&&i.BackdropImageTags[0],src=own?i.Id:i.ParentBackdropItemId,tag=own||(i.ParentBackdropImageTags||[])[0];
      url=src&&tag?api.getUrl('Items/'+src+'/Images/Backdrop/0',{maxWidth:1920,quality:85,tag:tag}):'';
      if(ep&&i.ImageTags&&i.ImageTags.Primary)url=api.getUrl('Items/'+i.Id+'/Images/Primary',{maxWidth:1280,quality:90,tag:i.ImageTags.Primary});
    }).catch(function(){url='';});else url='';
    dt=setInterval(function(){
      var p=document.querySelector('#itemDetailPage:not(.hide)'),age=Date.now()-t0;
      if(p&&url!==undefined&&p.getAttribute('data-hero')!==id){
        p.setAttribute('data-hero',id);[].forEach.call(p.querySelectorAll('.tv-hero,.tv-soft'),function(o){o.remove();});
        [].forEach.call(p.querySelectorAll('.tv-credits'),function(o){o.remove();});if(person)credits(p,person,id);
        p.classList.toggle('tv-film',film);p.classList.toggle('tv-episode',!!ep);p.classList.remove('tv-below');epHead(p,ep);
        if(film){
          var info=p.querySelector('.infoWrapper'),logo=p.querySelector('.detailLogo'),grid=p.querySelector('.detailPagePrimaryContainer');
          if(info&&logo&&logo.parentNode!==info)info.insertBefore(logo,info.firstChild);
          if(grid&&!p.querySelector('.tv-side')){var side=document.createElement('div');side.className='tv-side';
            /* the description and its "Show more" link must share a parent, or Jellyfin stops building the page */
            var about=document.createElement('div');about.className='tv-about';['.overview','.overview-controls'].forEach(function(q){var e=p.querySelector(q);if(e)about.appendChild(e);});side.appendChild(about);
            /* Play stays on the first screen; the other buttons sit under the description, including any a plugin adds later */
            var top=p.querySelector('.mainDetailButtons'),acts=document.createElement('div');acts.className='tv-actions focuscontainer-x';side.appendChild(acts);
            var sort=function(){[].slice.call(top.children).forEach(function(b){if(!b.classList.contains('btnPlay'))acts.appendChild(b);});};
            if(top){sort();new MutationObserver(sort).observe(top,{childList:true});}
            ['.trackSelections','.nextUpSection','#listChildrenCollapsible','.itemDetailsGroup'].forEach(function(q){var e=p.querySelector(q);if(e)side.appendChild(e);});grid.appendChild(side);}
          if(grid&&!p.querySelector('.tv-more')){var m=document.createElement('div');m.className='tv-more';m.setAttribute('aria-hidden','true');
            m.addEventListener('click',function(){rawScroll({top:window.innerHeight,behavior:'smooth'});});grid.appendChild(m);}
        }
        if(url&&film){art(p,url);if(ep){var pic=p.querySelector('.tv-hero');if(pic)pic.addEventListener('click',function(){var b=p.querySelector('.mainDetailButtons .btnPlay:not(.hide)');if(b)b.click();});}}
      }
      var b=p&&p.querySelector('.mainDetailButtons .btnPlay:not(.hide),.tv-actions .btnUserRating:not(.hide),.mainDetailButtons .btnUserRating:not(.hide)'),i=p&&p.querySelector('.itemMiscInfo-primary');
      if((p&&b&&i&&(i.children.length||age>900)&&url!==undefined)||age>2500){
        root.classList.remove('tv-wait');
        /* start on Play, unless the remote has already been used or you came back to where you were */
        var a=document.activeElement,pb=p&&p.querySelector('.mainDetailButtons .btnPlay:not(.hide)');
        if(pb&&!pressed&&pb.offsetWidth&&(!p.contains(a)||a===p))pb.focus({preventScroll:true});
        if(++tries>30||pressed){clearInterval(dt);dt=null;}
      }
    },50);
  }
  window.addEventListener('pointerdown',function(){pressed=true;},true);
  /* Jellyfin moves between pages with pushState, which raises no event of its own */
  var was=null;
  function moved(){if(location.hash===was)return;was=location.hash;arrive();detail();}
  ['pushState','replaceState'].forEach(function(n){var f=history[n];history[n]=function(){var r=f.apply(this,arguments);setTimeout(moved,0);return r;};});
  window.addEventListener('hashchange',moved);window.addEventListener('popstate',function(){setTimeout(moved,0);});
  moved();
})();
/* Computers get the same design as the TV, plus the few things a mouse needs. Choosing Desktop under Settings > Display still wins. */
(function(){
  if(window.__tvPc)return;window.__tvPc=true;
  var root=document.documentElement;
  if(/web0s|webos|tizen|smart-?tv|android|iphone|ipad|mobile|crkey|\baft/i.test(navigator.userAgent)||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches||screen.width<1000)return;
  try{
    var l=localStorage.getItem('layout');
    if((!l||l==='auto')&&!root.classList.contains('layout-tv')&&!sessionStorage.getItem('tv-pc')){sessionStorage.setItem('tv-pc','1');localStorage.setItem('layout','tv');location.reload();return;}
  }catch(e){return;}
  if(!root.classList.contains('layout-tv'))return;
  root.classList.add('tv-pc');
  window.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;if(e.clientY<70)root.classList.add('tv-top');else if(e.clientY>120)root.classList.remove('tv-top');},{passive:true});
  /* arrows on rows: shown while the mouse is over a row that has more to show */
  var row=null,arrows=[-1,1].map(function(d){var b=document.createElement('button');b.type='button';b.tabIndex=-1;b.className='tv-row-arrow '+(d<0?'prev':'next');b.setAttribute('aria-label',d<0?'Back':'More');b.innerHTML='<span class="material-icons '+(d<0?'chevron_left':'chevron_right')+'" aria-hidden="true"></span>';
    b.addEventListener('mousedown',function(e){e.preventDefault();});
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(row){row.scrollBy({left:d*row.clientWidth*.8,behavior:'smooth'});[350,800].forEach(function(t){setTimeout(place,t);});}});
    document.body.appendChild(b);return b;});
  function hide(){row=null;arrows.forEach(function(b){b.classList.remove('on');});}
  function place(){
    if(!row||!row.isConnected||!row.offsetHeight){hide();return;}
    var r=row.getBoundingClientRect(),more=[row.scrollLeft>8,row.scrollLeft+row.clientWidth<row.scrollWidth-8];
    arrows.forEach(function(b,i){b.style.top=r.top+'px';b.style.height=r.height+'px';b.style.left=i?'auto':r.left+'px';b.style.right=i?(root.clientWidth-r.right)+'px':'auto';b.classList.toggle('on',more[i]);});
  }
  document.addEventListener('pointerover',function(e){
    if(e.target.closest&&e.target.closest('.tv-row-arrow'))return;
    var s=e.target.closest&&e.target.closest('.emby-scroller,.se-row');if(s===row)return;if(!s||s.scrollWidth<=s.clientWidth+8){hide();return;}row=s;place();
  },{passive:true});
  document.addEventListener('scroll',function(){if(row)place();},{passive:true,capture:true});
})();
/* phones: on Home and film pages the top bar starts clear and fades in as you scroll */
(function(){
  var r=document.documentElement,asked=0,was='';
  function upd(){asked=0;
    var on=r.classList.contains('layout-mobile')&&!!document.querySelector('#indexPage:not(.hide),#itemDetailPage:not(.hide)');
    if(r.classList.contains('ph-art')!==on)r.classList.toggle('ph-art',on);if(!on)return;
    var h=innerHeight,p=Math.max(0,Math.min(1,(scrollY-h*.12)/(h*.28))).toFixed(3);if(p!==was){was=p;r.style.setProperty('--ph',p);}
  }
  function ask(){if(!asked)asked=requestAnimationFrame(upd);}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);document.addEventListener('viewshow',ask);setInterval(function(){if(!document.hidden)upd();},500);
})();
/* phones: swipe the Home banner, or tap its dots, to change film */
(function(){
  var from=null,ate=0;
  function bar(e){return document.documentElement.classList.contains('layout-mobile')&&e.target.closest&&e.target.closest('#slides-container');}
  function api(){var w=window.slideshowPure;return w&&w.STATE&&w.STATE.slideshow&&w.SlideshowManager?w:null;}
  function to(i){var w=api(),s=w&&w.STATE.slideshow,n=s&&s.totalItems;if(!n||n<2||s.isTransitioning)return;Promise.resolve(w.SlideshowManager.updateCurrentSlide((i+n)%n)).catch(function(){});}
  document.addEventListener('touchstart',function(e){from=e.touches.length===1&&bar(e)?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true,capture:true});
  document.addEventListener('touchend',function(e){
    if(!from)return;var t=e.changedTouches[0],dx=t.clientX-from.x,dy=t.clientY-from.y;from=null;
    if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4)return;
    var w=api();if(!w)return;ate=Date.now();to((w.STATE.slideshow.currentSlideIndex||0)+(dx<0?1:-1));
  },{passive:true,capture:true});
  document.addEventListener('click',function(e){
    var c=bar(e);if(!c)return;if(Date.now()-ate<350){e.preventDefault();e.stopPropagation();return;}
    var box=c.querySelector('.dots-container');if(!box)return;var r=box.getBoundingClientRect();
    if(e.clientY<r.top-16||e.clientY>r.bottom+16||e.clientX<r.left-12||e.clientX>r.right+12)return;
    var best=-1,d=1e9;[].forEach.call(box.querySelectorAll('.dot'),function(x,i){var q=x.getBoundingClientRect(),z=Math.abs(q.left+q.width/2-e.clientX);if(z<d){d=z;best=i;}});
    if(best<0)return;e.preventDefault();e.stopPropagation();var w=api();if(!w)return;
    var n=w.STATE.slideshow.totalItems,k=box.querySelectorAll('.dot').length,i=Math.floor((w.STATE.slideshow.currentSlideIndex||0)/k)*k+best;if(i<n)to(i);
  },true);
  /* one dot per film on phones, in groups of five */
  var wait=setInterval(function(){
    var w=api();if(!w)return;clearInterval(wait);var m=w.SlideshowManager,old=m.updateDots;
    m.updateDots=function(){
      if(!document.documentElement.classList.contains('layout-mobile'))return old.apply(m,arguments);
      var d=document.querySelectorAll('#slides-container .dot'),i=(w.STATE.slideshow.currentSlideIndex||0)%(d.length||1);
      [].forEach.call(d,function(x,j){x.classList.toggle('active',j===i);});
    };m.updateDots();
  },200);
})();
/* phones: season buttons on season pages, and seasons ahead of the small print on show pages */
(function(){
  var root=document.documentElement,info={},busy='';
  function page(){return document.querySelector('#itemDetailPage:not(.hide)');}
  function now(){var m=/^#\/details.*[?&]id=([0-9a-f]{32})/i.exec(location.hash);return m&&m[1].toLowerCase();}
  function go(id,sid){location.replace('#/details?id='+id+(sid?'&serverId='+sid:''));}
  function look(id,api){
    if(busy===id)return;busy=id;var u=api.getCurrentUserId();
    api.getItem(u,id).then(function(x){
      if(x.Type==='Person')return {t:'Person',who:x,face:x.ImageTags&&x.ImageTags.Primary?api.getUrl('Items/'+id+'/Images/Primary',{maxWidth:1000,quality:90,tag:x.ImageTags.Primary}):''};
      if(x.Type==='Episode')return {t:'Episode',ep:x,still:x.ImageTags&&x.ImageTags.Primary?api.getUrl('Items/'+id+'/Images/Primary',{maxWidth:1200,quality:88,tag:x.ImageTags.Primary}):''};
      if(x.Type!=='Season'||!x.SeriesId)return {t:x.Type};
      return api.getSeasons(x.SeriesId,{userId:u}).then(function(r){return {t:'Season',sid:x.ServerId,all:r.Items.map(function(s){return {id:s.Id,n:s.Name};})};});
    }).then(function(v){info[id]=v;busy='';upd();},function(){busy='';info[id]={t:''};});
  }
  function upd(){
    var p=page(),id=now(),api=window.ApiClient;if(!p||!id||!api||!root.classList.contains('layout-mobile'))return;
    var v=info[id];if(!v){look(id,api);return;}
    p.classList.toggle('ph-season',v.t==='Season');p.classList.toggle('ph-series',v.t==='Series');p.classList.toggle('ph-chips',v.t==='Season'&&v.all.length>1);p.classList.toggle('ph-person',v.t==='Person');p.classList.toggle('ph-episode',v.t==='Episode');p.classList.toggle('ph-still',!!v.still);
    /* actor pages: their photo as the artwork, and what else they have been in */
    if(p.getAttribute('data-ph')!==id){p.setAttribute('data-ph',id);[].forEach.call(p.querySelectorAll('.tv-credits'),function(o){o.remove();});
      if(v.t==='Person'){p.style.setProperty('--face',v.face?'url("'+v.face+'")':'none');p.setAttribute('data-hero',id);if(window.__tvCredits)window.__tvCredits(p,v.who,id);}else p.removeAttribute('data-hero');
      if(v.still)p.style.setProperty('--still','url("'+v.still+'")');if(window.__epHead)window.__epHead(p,v.ep||null);}
    var c=p.querySelector('.ph-seasons');
    if(v.t!=='Season'||v.all.length<2){if(c)c.remove();return;}
    if(c&&c.dataset.id===id)return;if(c)c.remove();
    var at=p.querySelector('#listChildrenCollapsible');if(!at)return;
    c=document.createElement('div');c.className='ph-seasons';c.dataset.id=id;c.setAttribute('role','group');c.setAttribute('aria-label','Seasons');
    v.all.forEach(function(s){var b=document.createElement('button');b.type='button';b.textContent=s.n;
      if(s.id===id){b.className='on';b.setAttribute('aria-current','true');}else b.addEventListener('click',function(){go(s.id,v.sid);});c.appendChild(b);});
    at.parentNode.insertBefore(c,at);var on=c.querySelector('.on');if(on)c.scrollLeft=on.offsetLeft-(c.clientWidth-on.offsetWidth)/2;
  }
  document.addEventListener('viewshow',upd);setInterval(function(){if(!document.hidden)upd();},300);
})();
/* UK wording: "Series 1" rather than "Season 1". Only what is shown changes; titles and descriptions that mention seasons are left alone */
(function(){
  var todo=[],asked=0,skip=/^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE)$/;
  function word(t){return t.replace(/^(\s*(?:More from |S\u00e9rie |.{1,80} - )?)Season (\d+)\b/,'$1Series $2').replace(/^(\s*\d+) Seasons?(\s*)$/,'$1 Series$2').replace(/^(\s*)Seasons(\s*)$/,'$1Series$2');}
  function one(n){
    var t=n.nodeValue;if(!t||t.indexOf('Season')<0)return;var p=n.parentElement;
    if(!p||skip.test(p.tagName)||(p.tagName==='OPTION'&&!p.hasAttribute('value'))||p.isContentEditable||p.closest('.overview,.listItem-overview,.listItem-bottomoverview,.plot'))return;
    var w=word(t);if(w!==t)n.nodeValue=w;
  }
  function run(){asked=0;var l=todo;todo=[];l.forEach(function(n){
    if(n.nodeType===3){one(n);return;}if(n.nodeType!==1||!n.isConnected||n.textContent.indexOf('Season')<0)return;
    var w=document.createTreeWalker(n,4),x,all=[];while((x=w.nextNode()))all.push(x);all.forEach(one);});}
  function add(n){todo.push(n);if(!asked)asked=requestAnimationFrame(run);}
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')add(m.target);else [].forEach.call(m.addedNodes,add);});}).observe(document.documentElement,{childList:true,characterData:true,subtree:true});
  add(document.documentElement);
})();
/* Player and pause screen: the title logo, and which episode it is */
(function(){
  if(window.__tvPlayer)return;window.__tvPlayer=true;var root=document.documentElement;
  if(/web0s|webos/i.test(navigator.userAgent))root.classList.add('tv-lg');
  function episode(i){if(i.Type!=='Episode')return '';var a=[];
    if(i.ParentIndexNumber===0)a.push('Special');else{if(i.ParentIndexNumber!=null)a.push('Series '+i.ParentIndexNumber);if(i.IndexNumber!=null)a.push('Episode '+i.IndexNumber);}
    if(i.Name)a.push(i.Name);return a.join(' \u00b7 ');}
  var items={};
  /* what is playing comes from the stream address; the pause screen only works it out once you pause */
  function lookup(id){
    if(items[id])return items[id].item;var api=window.ApiClient;if(!api)return null;var r=items[id]={item:null};
    api.getItem(api.getCurrentUserId(),id).then(function(i){r.item=i;fill();}).catch(function(){setTimeout(function(){delete items[id];},10000);});return null;
  }
  function logoOf(i){var own=i.ImageTags&&i.ImageTags.Logo,id=own?i.Id:i.ParentLogoItemId,tag=own||i.ParentLogoImageTag;
    return id&&tag?window.ApiClient.getScaledImageUrl(id,{type:'Logo',tag:tag,maxWidth:900}):'';}
  function fill(){
    var o=document.querySelector('#videoOsdPage:not(.hide) .osdControls'),v=o&&document.querySelector('.videoPlayerContainer video');
    if(!v){root.classList.remove('tv-osd-named');return;}
    var p=window.JellyfinEnhanced&&window.JellyfinEnhanced.pauseScreenInstance,m=/\/Videos\/([0-9a-f-]{32,36})\//i.exec(v.currentSrc||v.src||''),
        id=m?m[1].replace(/-/g,'').toLowerCase():p&&p.readyItemId,i=id&&lookup(id),t=o.querySelector('.tv-osd-title');
    if(!i){if(t)t.remove();root.classList.remove('tv-osd-named');return;}
    var name=i.SeriesName||i.Name||'',ep=episode(i);
    if(!t){t=document.createElement('div');t.className='tv-osd-title';o.insertBefore(t,o.firstChild);}
    if(t.dataset.key!==id){t.dataset.key=id;t.textContent='';
      var u=logoOf(i),h=document.createElement(u?'img':'b'),e=document.createElement('span');
      if(u){h.alt=name;h.onerror=function(){var b=document.createElement('b');b.textContent=name;h.replaceWith(b);};h.src=u;}else h.textContent=name;
      e.textContent=ep;t.appendChild(h);t.appendChild(e);}
    root.classList.add('tv-osd-named');
    var q=document.getElementById('tv-pause-ep'),d=p&&p.overlayDetails;
    if(!q&&d&&d.parentNode){q=document.createElement('div');q.id='tv-pause-ep';d.parentNode.insertBefore(q,d);}
    if(q){var logo=p.overlayLogo&&p.overlayLogo.getAttribute('src'),x=logo?ep:name+(ep?' \u00b7 '+ep:'');if(q.textContent!==x)q.textContent=x;q.classList.toggle('big',!logo);}
    /* episodes carry no age rating of their own, so show the one their show has */
    if(d&&i.Type==='Episode'&&!i.OfficialRating&&i.SeriesId&&d.children.length&&!d.querySelector('.mediaInfoOfficialRating')){var s=lookup(i.SeriesId);
      if(s&&s.OfficialRating){var c=document.createElement('span');c.className='mediaInfoOfficialRating';c.textContent=s.OfficialRating;d.insertBefore(c,d.children[1]||null);}}
  }
  /* "Bluey - S1:E2 - Hospital" becomes "Bluey" and "Series 1 · Episode 2 · Hospital" */
  function next(){var t=document.querySelector('.upNextContainer:not(.hide) .upNextDialog-title'),m=t&&/^(.*?) - S(\d+):E(\d+)(?:-E?\d+)? - (.*)$/.exec(t.textContent);
    if(m)t.textContent=m[1]+'\nSeries '+(+m[2])+' \u00b7 Episode '+(+m[3])+' \u00b7 '+m[4];}
  setInterval(function(){fill();next();},700);document.addEventListener('je:pause-screen-shown',fill);
})();
/* Film, show and episode pages: a tidier information line, and on episodes how far you have got */
(function(){
  if(window.__tvInfo)return;window.__tvInfo=true;
  var root=document.documentElement,items={},lined='',since='',from=0,used=0;
  function get(id){
    var r=items[id],api=window.ApiClient;if(r)return r.item;if(!api)return null;r=items[id]={item:null};
    api.getItem(api.getCurrentUserId(),id).then(function(i){r.item=i;run();},function(){setTimeout(function(){delete items[id];},8000);});return null;
  }
  function left(t){var m=Math.max(1,Math.round(t/6e8)),h=Math.floor(m/60);return (h?h+'h'+(m%60?' '+m%60+'m':''):m+(m===1?' minute':' minutes'))+' left';}
  function line(p,i){
    var l=p.querySelector('.itemMiscInfo-primary');if(!l)return;
    [].forEach.call(l.children,function(e){
      if(e.children.length)return;var t=e.textContent.trim();
      if(i.Type==='Episode'&&i.PremiereDate&&/^\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}$/.test(t))e.textContent=new Date(i.PremiereDate).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
      else if(/^\d+h 0m$/.test(t))e.textContent=t.replace(' 0m','');
    });
    /* the language is only worth a mention when there is no English */
    var a=l.querySelector('.mediaInfoItem-audioLanguage');
    if(a){var all=[].slice.call(a.querySelectorAll('.audio-language-item')),en=!all.length||all.some(function(x){return /^en/i.test(x.dataset.lang||'')||/english/i.test(x.dataset.langName||'');});if(a.classList.contains('lang-en')!==en)a.classList.toggle('lang-en',en);}
    /* episodes carry no age rating of their own, so show the one their show has */
    if(i.Type==='Episode'&&i.SeriesId&&!i.OfficialRating&&!l.querySelector('.mediaInfoOfficialRating')&&l.children.length){var s=get(i.SeriesId);
      if(s&&s.OfficialRating){var c=document.createElement('div');c.className='mediaInfoItem mediaInfoText mediaInfoOfficialRating';c.textContent=s.OfficialRating;l.insertBefore(c,l.querySelector('.starRatingContainer,.endsAt'));}}
    /* nor do single series have a score or age rating, so they show those of the whole show */
    if(i.Type==='Season'&&i.SeriesId){var w=get(i.SeriesId),q,at=l.querySelector('.endsAt');
      if(w&&w.OfficialRating&&!l.querySelector('.mediaInfoOfficialRating')){q=document.createElement('div');q.className='mediaInfoItem mediaInfoText mediaInfoOfficialRating';q.textContent=w.OfficialRating;l.insertBefore(q,l.querySelector('.starRatingContainer')||at);}
      if(w&&w.CommunityRating&&!i.CommunityRating&&!l.querySelector('.starRatingContainer')){q=document.createElement('div');q.className='starRatingContainer mediaInfoItem';q.title='Score for the whole show';q.innerHTML='<span class="material-icons starIcon star" aria-hidden="true"></span>';q.appendChild(document.createTextNode(w.CommunityRating.toFixed(1)));l.insertBefore(q,at);}
      if(l.children.length)l.classList.remove('hide');}
  }
  function progress(p,i){
    var ep=i.Type==='Episode',d=i.UserData||{},pos=ep&&d.PlaybackPositionTicks||0,all=i.RunTimeTicks||0,on=pos>0&&all>pos,box=p.querySelector('.infoWrapper'),h=p.querySelector('.tv-hero'),e=p.querySelector('.ep-left');
    if(!on){if(e)e.remove();}else if(box){
      if(!e){e=document.createElement('div');e.className='ep-left';e.innerHTML='<i><b></b></i><span></span>';box.appendChild(e);}
      var t=left(all-pos);if(e.lastChild.textContent!==t)e.lastChild.textContent=t;e.querySelector('b').style.width=Math.max(2,pos/all*100)+'%';
    }
    if(!h)return;var b=h.querySelector('.ep-bar'),w=h.querySelector('.ep-seen'),k=p.querySelector('.btnPlaystate'),seen=ep&&(k&&k.hasAttribute('data-played')?k.getAttribute('data-played')==='true':!!d.Played);
    if(!on){if(b)b.remove();}else{if(!b){b=document.createElement('div');b.className='ep-bar';b.appendChild(document.createElement('b'));h.appendChild(b);}b.firstChild.style.width=Math.max(2,pos/all*100)+'%';}
    if(!seen){if(w)w.remove();}else if(!w){w=document.createElement('div');w.className='ep-seen';w.innerHTML='<span class="material-icons check" aria-hidden="true"></span>Watched';h.appendChild(w);}
  }
  /* "More from Series 2" starts at this episode, in line with its heading, so the next ones follow on */
  function align(p,id){
    if(lined===id)return;var s=p.querySelector('.detailPageSecondaryContainer [class*="moreFromSeas"]'),c=s&&s.querySelector('.card[data-id="'+id+'"]'),x=c&&c.closest('.emby-scroller'),h=s&&s.querySelector('h2');
    if(!c||!x||!c.offsetWidth)return;if(since!==id){since=id;from=Date.now();}
    /* Jellyfin centres the row itself a moment later, so keep it in place briefly, unless it is being used */
    if(Date.now()-from>5000||used>from||s.contains(document.activeElement)){lined=id;return;}
    var at=(c.querySelector('.cardScalable')||c).getBoundingClientRect().left-h.getBoundingClientRect().left;if(Math.abs(at)>1)x.scrollTo({left:x.scrollLeft+at,behavior:'instant'});
  }
  ['touchstart','wheel','pointerdown'].forEach(function(n){window.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('.emby-scroller'))used=Date.now();},{passive:true,capture:true});});
  function run(){
    var m=/^#\/details.*[?&]id=([0-9a-f]{32})/i.exec(location.hash),p=m&&document.querySelector('#itemDetailPage:not(.hide)');if(!p){lined=since='';return;}
    var id=m[1].toLowerCase(),i=get(id);if(!i||!/^(Movie|Series|Season|Episode|Video)$/.test(i.Type))return;
    line(p,i);progress(p,i);if(i.Type==='Episode')align(p,id);
  }
  /* look again after watching something, as how far you have got will have changed */
  document.addEventListener('viewshow',function(){items={};lined=since='';setTimeout(run,50);});
  setInterval(function(){if(!document.hidden)run();},300);
})();
/* Show pages: pick up where you left off, or choose an episode. Series buttons and their episodes sit together, and Play says what it will play */
(function(){
  if(window.__tvShow)return;window.__tvShow=true;
  var root=document.documentElement,data={},wait={},chosen={},left={},back=0,timer=null;
  function phone(){return root.classList.contains('layout-mobile');}
  function uk(n){return (n||'').replace(/^Season (\d+)$/,'Series $1');}
  function esc(t){var d=document.createElement('i');d.textContent=t==null?'':t;return d.innerHTML.replace(/"/g,'&quot;');}
  function plain(t){var d=document.createElement('div');d.innerHTML=(t||'').replace(/</g,'&lt;').replace(/&lt;br\s*\/?>/gi,' ');return d.textContent.replace(/\s+/g,' ').trim();}
  function mins(t){var m=Math.max(1,Math.round(t/6e8)),h=Math.floor(m/60);return h?h+'h'+(m%60?' '+m%60+'m':''):m+'m';}
  function part(e){var t=e.UserData&&e.UserData.PlaybackPositionTicks||0;return t>0&&e.RunTimeTicks>t?t/e.RunTimeTicks:0;}
  function toGo(e){var m=Math.max(1,Math.round((e.RunTimeTicks-e.UserData.PlaybackPositionTicks)/6e8));return m>=60?mins(m*6e8)+' left':m+(m===1?' minute':' minutes')+' left';}
  function which(e){return e.ParentIndexNumber===0?'Special':'Series '+e.ParentIndexNumber+(e.IndexNumber!=null?' \u00b7 Episode '+e.IndexNumber:'');}
  function now(){var m=/^#\/details.*[?&]id=([0-9a-f]{32})/i.exec(location.hash);return m&&m[1].toLowerCase();}
  function page(){return document.querySelector('#itemDetailPage:not(.hide)');}
  /* everything the page needs: the show, its series, and what to play next */
  function load(id){
    if(wait[id])return;var api=window.ApiClient;if(!api)return;wait[id]=true;var u=api.getCurrentUserId();
    function done(v){delete wait[id];data[id]=v;run();}
    api.getItem(u,id).then(function(i){
      if(i.Type==='Season'&&i.SeriesId)return done({season:i.Id,show:i.SeriesId,sid:i.ServerId});
      if(i.Type!=='Series')return done({});
      return Promise.all([api.getSeasons(id,{userId:u,IsMissing:false}),api.getNextUpEpisodes({SeriesId:id,UserId:u,Limit:1,EnableResumable:true,Fields:'Overview'}).catch(function(){return {Items:[]};})]).then(function(r){
        var all=r[0].Items.filter(function(s){return s.ChildCount!==0;}),n=r[1].Items[0];if(!all.length)return done({});
        var v={i:i,all:all,eps:{},next:n||null};
        if(n)return done(v);
        /* nothing lined up (all watched, or not started): begin at the first one not yet seen, or at the beginning */
        var first=all.filter(function(s){return s.IndexNumber>0&&!(s.UserData&&s.UserData.Played);})[0]||all.filter(function(s){return s.IndexNumber>0;})[0]||all[0];
        return episodes(v,first.Id).then(function(l){v.next=l.filter(function(e){return !(e.UserData&&e.UserData.Played);})[0]||l[0]||null;done(v);});
      });
    }).catch(function(){delete wait[id];data[id]={bad:true};setTimeout(function(){delete data[id];},8000);});
  }
  function episodes(v,sid){
    if(v.eps[sid])return v.eps[sid];var api=window.ApiClient;
    v.eps[sid]=api.getEpisodes(v.i?v.i.Id:now(),{seasonId:sid,userId:api.getCurrentUserId(),Fields:'Overview',IsMissing:false}).then(function(r){return r.Items.filter(function(e){return e.LocationType!=='Virtual';});});
    v.eps[sid].catch(function(){delete v.eps[sid];});return v.eps[sid];
  }
  function card(e,api,next){
    var f=part(e),seen=e.UserData&&e.UserData.Played,img=e.ImageTags&&e.ImageTags.Primary?api.getUrl('Items/'+e.Id+'/Images/Primary',{maxWidth:640,quality:85,tag:e.ImageTags.Primary}):'',n=e.IndexNumber!=null&&e.ParentIndexNumber!==0?e.IndexNumber+(e.IndexNumberEnd>e.IndexNumber?'\u2013'+e.IndexNumberEnd:'')+'. ':'';
    return '<div class="se-ep'+(e.Id===next?' next':'')+'" data-id="'+e.Id+'" data-serverid="'+e.ServerId+'" data-type="Episode" data-mediatype="Video" data-isfolder="false">'+
      '<button type="button" class="se-open"><span class="se-pic">'+(img?'<img alt="" loading="lazy" src="'+esc(img)+'">':'<span class="material-icons tv" aria-hidden="true"></span>')+(seen?'<span class="se-tick material-icons check" aria-hidden="true"></span>':'')+(f?'<span class="se-bar"><b style="width:'+Math.max(3,f*100)+'%"></b></span>':'')+'</span>'+
      '<span class="se-text"><span class="se-name">'+esc(n+(e.Name||''))+'</span><span class="se-meta">'+esc(f?toGo(e):(e.RunTimeTicks?mins(e.RunTimeTicks):''))+(seen?'<span class="se-sr"> \u00b7 Watched</span>':'')+'</span></span></button>'+
      '<button type="button" class="se-menu itemAction" data-action="menu" tabindex="-1" aria-label="More"><span class="material-icons more_vert" aria-hidden="true"></span></button>'+
      (e.Overview?'<p class="se-about">'+esc(plain(e.Overview))+'</p>':'')+'</div>';
  }
  function fill(box,v,sid,keep){
    var api=window.ApiClient;box.dataset.series=sid;
    [].forEach.call(box.querySelectorAll('.se-chips .se-chip'),function(b){var on=b.dataset.id===sid;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
    var m=box.querySelector('.se-more');if(m){m.dataset.id=sid;m.querySelector('button').setAttribute('aria-label','More for this series');}
    centre(box);
    return episodes(v,sid).then(function(l){
      if(box.dataset.series!==sid||!box.isConnected)return;
      var row=box.querySelector('.se-row'),nx=v.next&&v.next.SeasonId===sid?v.next.Id:'',at=0;l.forEach(function(e,k){if(e.Id===nx)at=k;});
      box.classList.toggle('all',!!keep&&box.classList.contains('all'));
      var open=!phone()||l.length<=6||box.classList.contains('all'),from=open?0:Math.min(at,l.length-4),some=open?l:l.slice(from,from+4);
      row.innerHTML=some.map(function(e){return card(e,api,nx);}).join('');
      var all=box.querySelector('.se-all');all.hidden=open;all.textContent='All '+l.length+' episodes';
      if(!phone()){var c=row.children[at];row.scrollLeft=0;if(c&&at)row.scrollLeft=c.offsetLeft-row.children[0].offsetLeft;}
    });
  }
  function centre(box){var c=box.querySelector('.se-chips'),on=c&&c.querySelector('.on');if(on)c.scrollLeft=on.offsetLeft-(c.clientWidth-on.offsetWidth)/2;}
  function build(p,id,v){
    var old=p.querySelector('.show-eps'),api=window.ApiClient;if(old)old.remove();
    var tv=!phone(),grid=p.querySelector('.detailPagePrimaryContainer'),at=tv?grid:p.querySelector('.detailPagePrimaryContent>.detailSection');if(!at||(tv&&!p.querySelector('.tv-side')))return false;
    var box=document.createElement('div'),one=v.all.length<2;box.className='show-eps'+(one?' one':'');box.dataset.show=id;
    box.innerHTML='<div is="emby-itemscontainer" class="se-head itemsContainer"><div class="se-chips focuscontainer-x" role="group" aria-label="Series">'+(one?'<h2 class="se-title">'+esc(uk(v.all[0].Name))+'</h2>':v.all.map(function(s){return '<button type="button" class="se-chip" data-id="'+s.Id+'" data-serverid="'+s.ServerId+'" data-type="Season" data-isfolder="true">'+esc(uk(s.Name))+'</button>';}).join(''))+
      '<span class="se-more" data-serverid="'+v.i.ServerId+'" data-type="Season" data-isfolder="true"><button type="button" class="itemAction" data-action="menu"><span class="material-icons more_vert" aria-hidden="true"></span></button></span></div></div>'+
      '<div is="emby-itemscontainer" class="se-row itemsContainer focuscontainer-x"></div><button type="button" class="se-all" hidden></button>'+
      '<div is="emby-itemscontainer" class="se-play itemsContainer" hidden></div>';
    if(tv)grid.insertBefore(box,p.querySelector('.tv-side'));else at.appendChild(box);
    box.addEventListener('click',function(e){
      var c=e.target.closest('.se-chip'),o=e.target.closest('.se-open'),a=e.target.closest('.se-all');
      if(c){e.stopPropagation();pick(box,v,c.dataset.id);}
      else if(o){e.stopPropagation();var q=o.closest('.se-ep');left[id]=q.dataset.id;location.hash='#/details?id='+q.dataset.id+'&serverId='+q.dataset.serverid;}
      else if(a){box.classList.add('all');fill(box,v,box.dataset.series,true);}
    });
    /* on a TV, resting on a series is enough to show its episodes */
    box.addEventListener('focusin',function(e){var c=e.target.closest('.se-chip');clearTimeout(timer);if(c&&tv&&!root.classList.contains('tv-pc')&&c.dataset.id!==box.dataset.series)timer=setTimeout(function(){if(document.activeElement===c)pick(box,v,c.dataset.id);},350);});
    var has=function(s){return s&&v.all.some(function(x){return x.Id===s;});},sid=has(chosen[id])?chosen[id]:v.next&&has(v.next.SeasonId)?v.next.SeasonId:v.all[0].Id;
    p.classList.add('show-page');next(p,v);
    fill(box,v,sid).then(function(){
      var l=left[id];if(!l||Date.now()-back>6000)return;delete left[id];var b=box.querySelector('.se-ep[data-id="'+l+'"] .se-open');if(!b)return;
      if(tv){if(!root.classList.contains('tv-pc'))b.focus();}
    },function(){});
    return true;
  }
  function pick(box,v,sid){if(box.dataset.series===sid)return;clearTimeout(timer);chosen[v.i.Id]=sid;
    var row=box.querySelector('.se-row');if(phone())row.style.minHeight=row.offsetHeight+'px';fill(box,v,sid).then(function(){row.style.minHeight='';});}
  /* what Play will do, said beside it */
  function next(p,v){
    var o=p.querySelector('.show-next'),e=v.next,at=p.querySelector('.infoWrapper');if(o)o.remove();if(!e||!at)return;
    o=document.createElement('div');o.className='show-next';var f=part(e);
    o.innerHTML='<b>'+esc(which(e))+'</b><span>'+esc(f?toGo(e):e.Name||'')+'</span>'+(f?'<i><b style="width:'+Math.max(3,f*100)+'%"></b></i>':'');at.appendChild(o);
    var h=p.querySelector('.show-eps .se-play');h.innerHTML='<div data-id="'+e.Id+'" data-serverid="'+e.ServerId+'" data-type="Episode" data-mediatype="Video" data-isfolder="false" data-positionticks="'+(f?e.UserData.PlaybackPositionTicks:0)+'"><button type="button" class="itemAction" data-action="'+(f?'resume':'play')+'" data-positionticks="'+(f?e.UserData.PlaybackPositionTicks:0)+'"></button></div>';
  }
  window.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('#itemDetailPage.show-page .mainDetailButtons .btnPlay'),t=b&&b.closest('#itemDetailPage').querySelector('.se-play .itemAction');
    if(!t)return;e.preventDefault();e.stopImmediatePropagation();t.click();
  },true);
  function count(p,v){
    var l=p.querySelector('.itemMiscInfo-primary'),n=v.all.filter(function(s){return s.IndexNumber>0;}).length;if(!l||!n||!l.children.length||l.querySelector('.show-count'))return;
    var c=document.createElement('div');c.className='mediaInfoItem show-count';c.textContent=n+' series';l.insertBefore(c,l.children[1]||null);
  }
  function beside(p){var b=p.querySelector('.mainDetailButtons .btnPlay:not(.hide)'),n=p.querySelector('.show-next');if(b&&n&&b.offsetWidth&&!phone())n.style.marginLeft='calc('+b.offsetWidth+'px + 1.5vw)';}
  function clear(p){if(!p.classList.contains('show-page'))return;p.classList.remove('show-page');[].forEach.call(p.querySelectorAll('.show-eps,.show-next,.show-count'),function(o){o.remove();});}
  function run(){
    var id=now(),p=id&&page();if(!p)return;
    if(!phone()&&!root.classList.contains('layout-tv'))return;
    var v=data[id];if(!v){var s=p.querySelector('.show-eps');if(s&&s.dataset.show!==id)clear(p);load(id);return;}
    /* a single series opens its show at that series, so there is one place to choose from */
    if(v.season){chosen[v.show]=v.season;location.replace('#/details?id='+v.show+'&serverId='+v.sid);return;}
    if(!v.all){clear(p);return;}
    var b=p.querySelector('.show-eps');if(!b||b.dataset.show!==id||b.show!==v){if(!phone()&&p.getAttribute('data-hero')!==id)return;if(!build(p,id,v))return;p.querySelector('.show-eps').show=v;}
    count(p,v);beside(p);
  }
  /* the remote: Play, then the episodes, with the series buttons just above them */
  window.__showKey=function(k){
    var p=(k==='D'||k==='U')&&document.querySelector('.layout-tv #itemDetailPage.show-page:not(.hide)'),a=document.activeElement,x=p&&p.querySelector('.show-eps');
    if(!x||!a||!a.closest||document.querySelector('.dialogContainer .dialog.opened,.actionSheet'))return false;
    var side=p.querySelector('.tv-side'),play=p.querySelector('.mainDetailButtons .btnPlay:not(.hide)'),row=x.querySelector('.se-row'),t=null;
    function ep(){var l=[].slice.call(row.querySelectorAll('.se-open')),r=row.getBoundingClientRect();return row.querySelector('.se-ep.next .se-open')||l.filter(function(c){return c.getBoundingClientRect().left>=r.left-4;})[0]||l[0];}
    function near(){var l=[].slice.call(row.querySelectorAll('.se-open')),r=row.getBoundingClientRect();return row.last&&row.contains(row.last)?row.last:l.filter(function(c){return c.getBoundingClientRect().left>=r.left-4;})[0]||l[0];}
    if(row.contains(a)){row.last=a;if(k==='U')t=x.querySelector('.se-chip.on')||x.querySelector('.se-more button')||play;
      else t=[].slice.call(side.querySelectorAll('.tv-actions button,select,a')).filter(function(b){return b.offsetWidth&&!b.disabled&&!b.closest('.hide');})[0];}
    else if(x.contains(a))t=k==='U'?play:ep();
    else if(k==='D'&&a.closest('.mainDetailButtons'))t=ep();
    else if(k==='U'&&side.contains(a)){var y=a.getBoundingClientRect().top;if(![].slice.call(side.querySelectorAll('select,button,a,.card')).some(function(b){return b.offsetWidth&&!b.closest('.hide')&&b!==a&&!a.contains(b)&&b.getBoundingClientRect().bottom<=y+4;}))t=near();}
    if(!t)return x.contains(a);t.focus({preventScroll:true});return true;
  };
  document.addEventListener('viewshow',function(){data={};setTimeout(run,30);});
  window.addEventListener('popstate',function(){back=Date.now();});
  setInterval(function(){if(!document.hidden)run();},250);
})();
/* Home banner: Play starts the title right here. The banner's own button asks the server to send a message back to this device, which often never arrives on phones */
(function(){
  if(window.__tvBannerPlay)return;window.__tvBannerPlay=true;
  var busy=0;
  function play(i){
    var pos=i.UserData&&i.UserData.PlaybackPositionTicks||0,act=pos>0?'resume':'play',h=document.querySelector('.banner-play .itemsContainer');
    h.innerHTML='<div data-id="'+i.Id+'" data-serverid="'+i.ServerId+'" data-type="'+i.Type+'" data-mediatype="Video" data-isfolder="'+!!i.IsFolder+'" data-positionticks="'+pos+'"><button type="button" class="itemAction" data-action="'+act+'" data-positionticks="'+pos+'"></button></div>';
    h.querySelector('.itemAction').click();
  }
  /* made in advance: Jellyfin needs a moment to wire it up */
  setInterval(function(){
    if(document.querySelector('.banner-play')||!document.querySelector('#slides-container .slide'))return;
    var h=document.createElement('div');h.className='banner-play';h.hidden=true;h.innerHTML='<div is="emby-itemscontainer" class="itemsContainer"></div>';document.body.appendChild(h);
  },300);
  window.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('#slides-container .play-button'),s=b&&b.closest('.slide'),id=s&&s.getAttribute('data-item-id'),api=window.ApiClient;
    if(!id||!api||!document.querySelector('.banner-play'))return;e.preventDefault();e.stopImmediatePropagation();
    if(Date.now()-busy<1500)return;busy=Date.now();var u=api.getCurrentUserId();
    api.getItem(u,id).then(function(i){
      if(i.Type!=='Series')return i;
      /* a show carries on from the next episode, as it does on its own page */
      return api.getNextUpEpisodes({SeriesId:id,UserId:u,Limit:1,EnableResumable:true}).then(function(r){return r.Items[0]||i;},function(){return i;});
    }).then(play).catch(function(){busy=0;});
  },true);
})();
