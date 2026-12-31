export function runDemoEngine(){

(function(){
"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var finePointer=matchMedia("(pointer: fine)").matches;
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var smooth=function(t){t=clamp(t,0,1);return t*t*(3-2*t)};
function hexRgb(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function rgbStr(c){return "rgb("+Math.round(c[0])+","+Math.round(c[1])+","+Math.round(c[2])+")"}

/* ---------- preloader: swing, fall once, hero letters roll in ---------- */
var loader=$("#loader"),loaderDone=false;
var loadCount=$("#loadCount"),loadFill=$("#loadFill"),loadT0=performance.now();
(function countTick(now){
  if(loaderDone)return;
  var p=clamp((now-loadT0)/(reduced?250:1500),0,1);
  var eased=1-Math.pow(1-p,3);
  loadCount.textContent=Math.round(eased*100)+"%";
  loadFill.style.transform="scaleX("+eased+")";
  if(p<1)requestAnimationFrame(countTick);
})(loadT0);
function dropLoader(){
  if(loaderDone)return;loaderDone=true;
  document.body.classList.remove("locked");
  loader.classList.add("fall");
  heroIn(); /* letters roll as the splash falls — one smooth handoff */
  startEngine();
  setTimeout(function(){loader.remove()},850);
  setTimeout(loadGL,700); /* heavy WebGL arrives after the hero is alive */
}
loader.addEventListener("click",dropLoader);
loader.addEventListener("keydown",dropLoader);
setTimeout(dropLoader,reduced?300:1650);

$$(".roll .row").forEach(function(row,ri){
  row.getAttribute("data-roll").split("").forEach(function(ch,i){
    var s=document.createElement("span");s.className="ch";s.textContent=ch;
    s.style.transform="translateY(115%) rotate(6deg)";
    s.style.transition="transform 1.05s cubic-bezier(.2,.95,.25,1) "+(ri*.28+i*.045)+"s";
    row.appendChild(s);
  });
  if(ri===1){var d=document.createElement("span");d.className="ch dot";d.textContent=".";
    d.style.transform="translateY(115%)";
    d.style.transition="transform 1.05s cubic-bezier(.2,.95,.25,1) .75s";row.appendChild(d)}
});
function heroIn(){$$(".roll .ch").forEach(function(c){c.style.transform="none"})}
if(reduced)heroIn();

/* ---------- word-by-word scrub targets ---------- */
$$("[data-words]").forEach(function(el){
  var base=parseFloat(el.getAttribute("data-at")||"0"),idx=0;
  Array.prototype.slice.call(el.childNodes).forEach(function(node){
    var wrap=function(text,parent){
      text.split(/(\s+)/).forEach(function(part){
        if(!part)return;
        if(/^\s+$/.test(part)){parent.appendChild(document.createTextNode(" "));return}
        var w=document.createElement("span");w.className="w";w.textContent=part;
        w.dataset.at=base+idx*.008;w.dataset.dur=.07;w.dataset.fx="up";idx++;
        parent.appendChild(w);
      });
    };
    if(node.nodeType===3){var frag=document.createDocumentFragment();wrap(node.textContent,frag);el.replaceChild(frag,node)}
    else if(node.nodeType===1){var t=node.textContent;node.textContent="";wrap(t,node)}
  });
});

/* ---------- chapters, rail (tab pill glide), search, menu ---------- */
var chapters=$$(".chapter");
chapters.forEach(function(ch){
  ch._flood=hexRgb(ch.getAttribute("data-flood"));
  ch._accent=hexRgb(ch.getAttribute("data-accent"));
  ch._inner=$(".pin-inner",ch);
  ch._mega=$(".mega",ch);
  ch._tokens=$$(".token",ch);
  ch._fx=$$("[data-fx]",ch).concat($$(".w",ch));
  ch._fx.forEach(function(el){
    el._at=parseFloat(el.dataset.at||"0");
    el._dur=parseFloat(el.dataset.dur||".15");
    el._fx=el.dataset.fx||"up";
    el._isDetail=el.classList.contains("detail");
    el._isContactWrap=el.classList.contains("contact-wrap");
    el._isFinaleSig=el.classList.contains("finale-sig");
  });
  ch._tokens.forEach(function(tok){
    tok._depth=parseFloat(tok.getAttribute("data-depth")||"80")});
  ch._card=$(".card",ch);
});
var rail=$("#rail"),railPill=$(".pill",rail),railBtns=[];
chapters.forEach(function(ch,i){
  var b=document.createElement("button");b.textContent=ch.getAttribute("data-rail");
  b.setAttribute("aria-label","Go to "+ch.getAttribute("data-rail")+" chapter");
  b.addEventListener("click",function(){
    scrollTo({top:ch.offsetTop+4,behavior:reduced?"auto":"smooth"});
  });
  rail.appendChild(b);railBtns.push(b);
});
function moveRail(i){
  var b=railBtns[i];if(!b)return;
  railPill.style.top=b.offsetTop+"px";railPill.style.height=b.offsetHeight+"px";
  railBtns.forEach(function(x,j){x.classList.toggle("on",j===i)});
}
moveRail(0);

var searchWrap=$("#searchWrap"),searchInput=$("#searchInput");
$("#searchBtn").addEventListener("click",function(){
  searchWrap.classList.toggle("open");
  if(searchWrap.classList.contains("open"))searchInput.focus();
});
function searchJump(){
  var q=searchInput.value.trim().toLowerCase();if(!q)return;
  var hit=chapters.filter(function(c){
    return (c.getAttribute("data-name")||"").indexOf(q)>-1})[0];
  if(hit)scrollTo({top:hit.offsetTop+innerHeight*.4,behavior:reduced?"auto":"smooth"});
}
searchInput.addEventListener("keydown",function(e){if(e.key==="Enter")searchJump()});
searchInput.addEventListener("input",function(){
  if(searchInput.value.trim().length>2)searchJump();
});
var menu=$("#menu"),menuBtn=$("#menuBtn");
menuBtn.addEventListener("click",function(e){e.stopPropagation();menu.classList.toggle("open")});
document.addEventListener("click",function(e){if(!menu.contains(e.target))menu.classList.remove("open")});
$$("#menu a").forEach(function(a){a.addEventListener("click",function(){menu.classList.remove("open")})});

/* ---------- magnetic buttons (spring back) ---------- */
if(finePointer&&!reduced){
  $$(".magnetic,.explore").forEach(function(btn){
    var tx=0,ty=0,cx=0,cy=0,raf=null;
    function tick(){
      cx=lerp(cx,tx,.16);cy=lerp(cy,ty,.16);
      btn.style.transform="translate("+cx+"px,"+cy+"px)";
      if(Math.abs(cx-tx)>.1||Math.abs(cy-ty)>.1)raf=requestAnimationFrame(tick);else raf=null;
    }
    btn.addEventListener("pointermove",function(e){
      var r=btn.getBoundingClientRect();
      tx=(e.clientX-r.left-r.width/2)*.32;ty=(e.clientY-r.top-r.height/2)*.42;
      if(!raf)tick();
    });
    btn.addEventListener("pointerleave",function(){tx=0;ty=0;if(!raf)tick()});
  });
  /* card shine follows cursor */
  $$(".tilt").forEach(function(card){
    card.addEventListener("pointermove",function(e){
      var r=card.getBoundingClientRect();
      card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
      card.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
    });
  });
}
/* bubble-expand: hover (fine pointer) or tap splits Explore into
   Webpage + Panel; placeholder links hint instead of navigating */
$$("[data-explore]").forEach(function(box){
  var bubble=$(".explore-bubble",box);
  function setOpen(on){box.classList.toggle("open",on);bubble.setAttribute("aria-expanded",on)}
  bubble.addEventListener("click",function(e){
    e.stopPropagation();setOpen(!box.classList.contains("open"))});
  if(finePointer){
    box.addEventListener("mouseenter",function(){setOpen(true)});
    box.addEventListener("mouseleave",function(){setOpen(false)});
  }
  /* keyboard: Tab to the bubble, Enter opens, Tab reaches the links */
  box.addEventListener("focusout",function(e){
    if(!box.contains(e.relatedTarget))setOpen(false)});
  $$(".explore-link",box).forEach(function(a){
    a.addEventListener("click",function(e){
      if(a.getAttribute("href").indexOf("PASTE-")===0){
        e.preventDefault();
        var note=$(".explore-note",box.parentNode);
        if(note){note.textContent="Paste your real links in the code to activate";
          setTimeout(function(){note.textContent="Class demo only"},2600)}
      }
    });
  });
});
document.addEventListener("click",function(e){
  $$("[data-explore].open").forEach(function(box){
    if(!box.contains(e.target)){box.classList.remove("open");
      $(".explore-bubble",box).setAttribute("aria-expanded","false")}
  });
});

/* skeleton handoff */
$$(".card").forEach(function(card){
  var img=$("img",card);
  function ready(){setTimeout(function(){card.classList.add("ready")},350)}
  if(img.complete&&img.naturalWidth)ready();
  else{img.addEventListener("load",ready);img.addEventListener("error",ready)}
});

/* kinetic marquee track (duplicated for a seamless loop) */
(function(){
  var words="Think Again <b>💀</b> Trap Caught <b>89/100</b> PhishGuard <b>✓</b> Made By 4SUPS <b>●</b> ";
  var half="";for(var i=0;i<3;i++)half+="<span>"+words+"</span>";
  $("#marqTrack").innerHTML=half+half;
})();

/* liquid heart with particle burst */
(function(){
  var heart=$("#guardHeart");if(!heart)return;
  var burst=$(".burst",heart);
  for(var i=0;i<10;i++){
    var d=document.createElement("i"),a=i/10*Math.PI*2;
    d.style.setProperty("--bx",Math.cos(a)*34+"px");
    d.style.setProperty("--by",Math.sin(a)*34+"px");
    burst.appendChild(d);
  }
  heart.addEventListener("click",function(){
    var loved=heart.classList.toggle("loved");
    heart.setAttribute("aria-pressed",loved);
    if(loved){ /* restart burst */
      burst.style.display="none";void burst.offsetWidth;burst.style.display="";
    }
  });
})();

/* toggle squash: FX on/off really switches grain, veil, nebula, particles */
var fxOn=true;
$("#fxToggle").addEventListener("click",function(){
  fxOn=!fxOn;
  this.classList.toggle("off",!fxOn);
  this.setAttribute("aria-pressed",fxOn);
  document.body.classList.toggle("fx-off",!fxOn);
  refreshDustVisibility();
});

/* hold-to-confirm: press & hold WhatsApp to open; a quick tap only hints.
   Keyboard Enter still follows the link normally. */
(function(){
  var btn=$("#waHold"),fill=$(".holdfill",btn),hint=$("#holdHint");
  var raf=null,t0=0,confirmed=false,HOLD=850;
  function step(now){
    var p=clamp((now-t0)/HOLD,0,1);
    fill.style.transform="scaleX("+p+")";
    if(p>=1){confirmed=true;hint.textContent="Confirmed — opening WhatsApp ✓";
      window.open(btn.href,"_blank","noopener");reset();return}
    raf=requestAnimationFrame(step);
  }
  function reset(){cancelAnimationFrame(raf);raf=null;
    fill.style.transition="transform .35s";fill.style.transform="scaleX(0)";
    setTimeout(function(){fill.style.transition=""},380)}
  btn.addEventListener("pointerdown",function(e){
    if(e.pointerType==="mouse"&&e.button!==0)return;
    confirmed=false;t0=performance.now();
    hint.textContent="Keep holding…";
    raf=requestAnimationFrame(step);
  });
  ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
    btn.addEventListener(ev,function(){
      if(raf&&!confirmed){reset();hint.textContent="Press & hold to confirm"}
    });
  });
  btn.addEventListener("click",function(e){
    if(e.detail>0)e.preventDefault(); /* pointer clicks go through hold; keyboard (detail 0) passes */
  });
})();

/* ---------- scan scene ---------- */
var scanLine=$("#scanLine"),scoreArc=$("#scoreArc"),scoreNum=$("#scoreNum"),
    verdictWord=$("#verdictWord"),verdictText=$("#verdictText"),
    flagTags=$$(".flagtag"),scanSteps=$$("#scanSteps li"),browserBox=$("#browserBox");
var CIRC=364.4,scanOverride=null,lastScanP=-1;
flagTags.forEach(function(t){
  t.style.transition="opacity .4s,transform .5s cubic-bezier(.34,1.6,.4,1)"});
function renderScan(p){
  if(Math.abs(p-lastScanP)<.001)return;lastScanP=p;
  var pageH=typeof fakeH!=="undefined"?fakeH:420;
  scanLine.style.transform="translateY("+(-80+p*(pageH+110))+"px)";
  var score=Math.round(clamp(p,0,1)*89);
  scoreNum.textContent=score;
  scoreArc.style.strokeDashoffset=CIRC-(CIRC*score/100);
  flagTags.forEach(function(t,i){
    var on=p>=parseFloat(t.getAttribute("data-at"));
    t.style.opacity=on?1:0;
    t.style.transform=on?"scale(1) rotate(-3deg)":"scale(.6) rotate(-4deg)";
    if(scanSteps[i])scanSteps[i].classList.toggle("on",on);
  });
  if(p<.15){verdictWord.textContent="Scanning…";verdictText.textContent="The page looks friendly. Looks are the trap."}
  else if(p<.55){verdictWord.textContent="Suspicious";verdictText.textContent="Red flags are stacking up. Keep scrolling."}
  else if(p<.9){verdictWord.textContent="High Risk";verdictText.textContent="This page takes logins and answers to nobody."}
  else{verdictWord.textContent="Trap Caught 💀";verdictText.textContent="89/100 — never type a password here. PhishGuard wins."}
}
/* button-to-progress: fills while the scan replays */
var runBtn=$("#runScan"),runFill=$(".fill",runBtn),runLbl=$(".lbl",runBtn);
runBtn.addEventListener("click",function(){
  if(runBtn.classList.contains("running"))return;
  runBtn.classList.add("running");runLbl.textContent="Scanning…";
  var t0=performance.now(),DUR=reduced?60:2600;
  (function step(now){
    var p=clamp((now-t0)/DUR,0,1);
    var eased=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    scanOverride=eased;renderScan(eased);
    runFill.style.transform="scaleX("+p+")";
    if(p<1)requestAnimationFrame(step);
    else{
      runLbl.textContent="Trap caught — scan again";
      setTimeout(function(){
        runBtn.classList.remove("running");
        runFill.style.transition="transform .5s";runFill.style.transform="scaleX(0)";
        runLbl.textContent="Run the scan again";scanOverride=null;lastScanP=-1;
        setTimeout(function(){runFill.style.transition=""},550);
      },900);
    }
  })(t0);
});
var storyFill=$("#storyFill"),lastStoryFill=-1;

/* ================================================================
   GOLDEN FALCON — one hero emblem, front layer, fixed lane per
   chapter (coffee-reel pattern: the product travels, the flavour
   floods). Layered object: chapter-colour glow + two counter-
   rotating scan rings + transparent falcon artwork + specular
   sheen, tilted in CSS 3D by scroll lane and pointer. It rides
   ABOVE the content layer so it can never vanish behind cards or
   sheets on mobile, and every lane is empty space so it never
   covers text or buttons. Three.js WebGL runs the particle and
   fine-dust field behind it. Travel happens only in the last stretch
   of a chapter — predictable, never wandering.
   Performance: transform/opacity only, capped pixel ratio, cached
   layout, no per-frame allocations, FPS auto-quality sheds
   effects before it ever drops frames.
   ================================================================ */
var canvas=$("#gl"),renderer,scene,camera,particleLayers=[];
var accentMats=[],mouseX=0,mouseY=0,glowTex=null;
addEventListener("pointermove",function(e){
  mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2;
},{passive:true});

function makeGlowTexture(){
  if(glowTex)return glowTex;
  var cv=document.createElement("canvas");cv.width=cv.height=128;
  var g=cv.getContext("2d"),grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,"rgba(255,255,255,.9)");grad.addColorStop(.35,"rgba(255,255,255,.32)");
  grad.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=grad;g.fillRect(0,0,128,128);
  glowTex=new THREE.CanvasTexture(cv);return glowTex;
}
var glStarted=false;
function loadGL(){
  if(glStarted||reduced)return;glStarted=true;
  try{initGL();canvas.classList.add("on");
    tmpCol=new THREE.Color();tmpCol2=new THREE.Color(0xbdd2ff);accentDirty=true;
  }catch(err){canvas.style.display="none";renderer=null}
}
function initGL(){
  var startMobile=innerWidth<900;
  renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,startMobile?1:1.15));
  renderer.setSize(innerWidth,innerHeight);
  if(THREE.sRGBEncoding!==undefined)renderer.outputEncoding=THREE.sRGBEncoding;
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,60);
  camera.position.set(0,0,9.2);

  /* fine dust — three depth layers (Awwwards-style starfield, not
     blobby orbs): tiny dim far stars, mid motes, sparse near dust.
     Slow drift, per-layer mouse parallax, gentle twinkle, chapter
     colour tint at a different strength per layer. Capped counts:
     940 points desktop / 376 mobile, three draw calls total. */
  function makeDust(n,size,opacity,spread,depth,tint,parallax,rot){
    var pos=new Float32Array(n*3);
    for(var j=0;j<n;j++){
      pos[j*3]=(Math.random()-.5)*spread;
      pos[j*3+1]=(Math.random()-.5)*spread*.58;
      pos[j*3+2]=depth+Math.random()*2.4;
    }
    var g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(pos,3));
    var mat=new THREE.PointsMaterial({size:size,map:makeGlowTexture(),
      transparent:true,opacity:opacity,depthWrite:false,color:0xbdd2ff,
      blending:THREE.AdditiveBlending,sizeAttenuation:true});
    var pts=new THREE.Points(g,mat);scene.add(pts);
    accentMats.push({m:mat,k:tint,dust:true});
    particleLayers.push({pts:pts,mat:mat,base:opacity,parallax:parallax,rot:rot,
      phase:Math.random()*6.28,cx:0,cy:0});
  }
  if(startMobile){
    makeDust(210,.045,.5,17,-4.5,.3,.12,.006);
    makeDust(120,.075,.55,15,-2.8,.5,.3,-.009);
    makeDust(46,.13,.6,13,-1.2,.75,.55,.013);
  }else{
    makeDust(520,.04,.5,18,-4.5,.3,.14,.006);
    makeDust(300,.07,.55,16,-2.8,.5,.34,-.009);
    makeDust(120,.12,.62,14,-1.2,.75,.6,.013);
  }
  refreshDustVisibility();
}

/* ===== emblem lanes: [xVw, yVh, size, rotYdeg] per chapter =====
   Desktop size is vmin, mobile size is vw (box unit switches in CSS).
   Every lane was checked against that chapter's panels: detail sheet,
   card, scan panels, story steps and contact card stay clear. */
var posesDesktop=[
  [40,-33,18,-8],     /* hero — SMALL, top-right lane, clear of the headline */
  [34,-27,26,9],      /* insta — top-right lane (detail left, card bottom-right) */
  [-34,-27,26,-9],    /* pixel — top-left lane (detail right, card bottom-left) */
  [34,-27,26,9],      /* mfc — top-right lane */
  [-34,-27,27,-7],    /* phishguard — top-left lane, calmer */
  [-42,-36,13,6],     /* scan — small, top-left corner, clear of both panels */
  [12,-23,22,-6],     /* story — right of the heading, left of the tool chips */
  [36,-28,20,-5],     /* team — top-right lane (head left, cards bottom) */
  [31,-24,20,5],      /* finale — right lane, clear of the rail and card */
  [-10,25,17,3]       /* footer dock fallback — real seat is the measured .footer-dock slot right of the footer text */
];
var posesMobile=[
  [22,-19,30,-6],     /* hero — small, right lane, above the title, clear of rail */
  [-27,-30,34,8],     /* projects — top-left safe zone (card top-right, sheet bottom) */
  [-27,-30,34,-8],
  [-27,-30,34,8],
  [-27,-30,34,-6],
  [22,-34,26,6],      /* scan — top-right, clear of rail and panels */
  [-24,-31,32,-5],    /* story — top-left, above the heading and steps */
  [-27,-30,34,-5],    /* team — top-left, above the heading and cards */
  [23,-25,28,5],      /* finale — right lane above the signature, clear of card */
  [22,21,27,2]        /* footer dock fallback — real seat is the measured .footer-dock slot right of the footer text */
];
var poseOut=[0,0,0,0],lastArc=0,lastEmblemO=-1;
function samplePose(idx,p,mobile){
  var poses=mobile?posesMobile:posesDesktop;
  var a=poses[Math.min(idx,poses.length-2)],b=poses[Math.min(idx+1,poses.length-1)];
  var t=((idx>=1&&idx<=4)||idx===7)?smooth((p-.84)/.16):smooth((p-.58)/.4); /* project stay: hold lane, travel only after the dwell */
  for(var i=0;i<4;i++)poseOut[i]=lerp(a[i],b[i],t);
  /* crossing arc: dip through the empty middle (or lift over the
     scan panels on those two legs), shrink and soften while
     travelling side-to-side, so it never crosses over text, the
     header, or a panel */
  var arc=Math.sin(t*Math.PI);
  lastArc=arc;
  if(idx===4||idx===5)poseOut[1]-=arc*(mobile?7:5);
  else poseOut[1]+=arc*8;
  poseOut[2]*=(1-arc*.34);
  return poseOut;
}
var emblemLayer=$("#emblemLayer"),emblemBox=$("#emblemBox"),
    emblemGlow=$("#emblemGlow"),emblemRing=$("#emblemRing"),
    emblemRing2=$("#emblemRing2"),flavourGlow=$("#flavourGlow"),
    emblemImg=$("#emblemImg");
var lastEmblemT="",lastGlowO=-1,lastFlavourT="";
var emblemCur=(innerWidth<900?posesMobile:posesDesktop)[0].slice();
var ringAngle=0,ringSpeed=.25,lastFlavour="";
var eyeGlows=$$(".eye-glow"),eyeCur=0,lastEyeO=-1;

/* ---------- cached layout (no layout reads inside the frame) ---------- */
var vh=innerHeight,docMax=1,isMobile=innerWidth<900,fakeH=420;
var bgImgs=$$("#chapterBg img"),nebEl=$("#nebula");
var footerEl=document.querySelector("footer"),footerTop=1e9,footerH=1;
var dockEl=document.querySelector(".footer-dock"),dockDocX=0,dockDocY=0,dockSizePx=160;
var floodEl=$("#flood"),progressEl=$("#progress");
function measure(){
  vh=innerHeight;isMobile=innerWidth<900;
  docMax=Math.max(document.documentElement.scrollHeight-vh,1);
  chapters.forEach(function(ch){ch._top=ch.offsetTop;ch._h=ch.offsetHeight;ch._lastP=-9});
  footerTop=footerEl.offsetTop;footerH=Math.max(footerEl.offsetHeight,1);
  var dr=dockEl.getBoundingClientRect();
  dockDocX=dr.left+dr.width/2;dockDocY=dr.top+scrollY+dr.height/2;dockSizePx=dr.width;
  var fp=browserBox.querySelector(".fakepage");
  if(fp)fakeH=fp.offsetHeight;
}
measure();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
addEventListener("load",measure);
var resizeT=null;
addEventListener("resize",function(){
  clearTimeout(resizeT);
  resizeT=setTimeout(function(){
    measure();moveRail(activeIdx);
    if(renderer){
      camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
      renderer.setSize(innerWidth,innerHeight);
    }
  },120);
},{passive:true});

/* anchor links glide instead of jumping (native smooth-scroll fights the scrub) */
$$('a[href^="#"]').forEach(function(a){
  a.addEventListener("click",function(e){
    var id=a.getAttribute("href");if(id.length<2)return;
    var target=document.querySelector(id);if(!target)return;
    e.preventDefault();
    scrollTo({top:target.offsetTop+4,behavior:reduced?"auto":"smooth"});
  });
});

/* ---------- sound touch: WebAudio whoosh + click, no files ----------
   Sound is ON by default. Browsers only unlock audio on a real gesture,
   so the context is created AND resumed on the first pointerdown /
   touchstart / keydown anywhere (splash tap included), and every later
   gesture re-resumes it if the browser suspended it again. Until it is
   running, a small "Tap for sound" hint sits at the bottom. Mute toggle
   lives in the nav. */
var audioCtx=null,masterGain=null,soundOn=true,noiseBuf=null,playCount=0,lastWhoosh=0;
var soundHint=$("#soundHint");
function updateSoundHint(){
  var locked=soundOn&&(!audioCtx||audioCtx.state!=="running");
  if(soundHint)soundHint.classList.toggle("show",locked);
}
function initAudio(){
  try{
    if(!audioCtx){
      var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      audioCtx=new AC();
      masterGain=audioCtx.createGain();masterGain.gain.value=1;
      masterGain.connect(audioCtx.destination);
      noiseBuf=audioCtx.createBuffer(1,audioCtx.sampleRate*.7,audioCtx.sampleRate);
      var d=noiseBuf.getChannelData(0);
      for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      audioCtx.onstatechange=updateSoundHint;
    }
    if(audioCtx.state==="suspended"){
      var p=audioCtx.resume();
      if(p&&p.catch)p.catch(function(){});
    }
  }catch(e){audioCtx=null}
  updateSoundHint();
}
/* persistent, not once-only: any gesture unlocks / re-unlocks audio */
["pointerdown","touchstart","keydown"].forEach(function(ev){
  addEventListener(ev,initAudio,{passive:true});
});
function whoosh(){
  if(!soundOn||!audioCtx)return;
  var now=performance.now();
  if(now-lastWhoosh<320)return; /* fast chapter flips don't stack whooshes */
  lastWhoosh=now;
  if(audioCtx.state==="suspended")initAudio();
  var t=audioCtx.currentTime+.03;
  var src=audioCtx.createBufferSource();src.buffer=noiseBuf;
  var bp=audioCtx.createBiquadFilter();bp.type="bandpass";bp.Q.value=.75;
  bp.frequency.setValueAtTime(420,t);
  bp.frequency.exponentialRampToValueAtTime(1800,t+.24);
  bp.frequency.exponentialRampToValueAtTime(560,t+.52);
  var g=audioCtx.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(.22,t+.17);
  g.gain.exponentialRampToValueAtTime(.0001,t+.55);
  src.connect(bp);bp.connect(g);g.connect(masterGain);
  src.start(t);src.stop(t+.6);
  playCount++;
}
function clickSfx(){
  if(!soundOn||!audioCtx)return;
  if(audioCtx.state==="suspended")initAudio();
  var t=audioCtx.currentTime+.02;
  var o=audioCtx.createOscillator();o.type="triangle";
  o.frequency.setValueAtTime(920,t);
  o.frequency.exponentialRampToValueAtTime(620,t+.09);
  var g=audioCtx.createGain();
  g.gain.setValueAtTime(.18,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+.14);
  o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+.16);
  playCount++;
}
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest(".explore-bubble,.explore-link,.magnetic,#rail button,#menuBtn,#runScan,#guardHeart,.navlinks a,#menu a"))
    clickSfx();
});
var soundBtn=$("#soundToggle");
soundBtn.addEventListener("click",function(){
  soundOn=!soundOn;
  soundBtn.classList.toggle("muted",!soundOn);
  soundBtn.setAttribute("aria-pressed",soundOn);
  soundBtn.setAttribute("aria-label",soundOn?"Mute sound":"Unmute sound");
  if(soundOn){initAudio();clickSfx()}
  updateSoundHint();
});
updateSoundHint();
/* tiny read-only hook so the sound state can be verified in a probe */
window.__soundState=function(){
  return {on:soundOn,state:audioCtx?audioCtx.state:"none",plays:playCount};
};

/* ---------- hero trap counter: count-up, then slow live ticks ---------- */
(function(){
  var el=$("#trapCount");if(!el)return;
  var target=1247,start=1180,t0=null;
  function fmt(n){return n.toLocaleString("en-US")}
  if(reduced){el.textContent=fmt(target)}
  else{
    (function up(now){
      if(t0===null)t0=now;
      var p=clamp((now-t0)/1700,0,1),e=1-Math.pow(1-p,3);
      el.textContent=fmt(Math.round(lerp(start,target,e)));
      if(p<1)requestAnimationFrame(up);
    })(performance.now());
  }
  (function tick(){
    setTimeout(function(){
      target++;
      el.textContent=fmt(target);
      if(!reduced){el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}
      tick();
    },2800+Math.random()*2600);
  })();
})();

/* ---------- cursor dust trail: fine golden motes, chapter-tinted ----------
   Fine pointers only; off on touch/mobile and reduced-motion; capped
   particle count, own rAF that sleeps when the trail is empty. */
(function(){
  var cv=$("#trail");
  if(!finePointer||reduced){cv.style.display="none";return}
  var ctx=cv.getContext("2d"),parts=[],raf=null,lastX=-99,lastY=-99,lastSpawn=0;
  function size(){
    var dpr=Math.min(devicePixelRatio||1,1.5);
    cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  size();addEventListener("resize",size,{passive:true});
  function loop(){
    raf=null;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.globalCompositeOperation="lighter";
    for(var i=parts.length-1;i>=0;i--){
      var q=parts[i];q.life-=.016;
      if(q.life<=0){parts.splice(i,1);continue}
      q.x+=q.vx;q.y+=q.vy;q.vx*=.96;q.vy=q.vy*.96-.012; /* dust drifts up */
      var a=q.life/q.max;
      ctx.beginPath();
      ctx.arc(q.x,q.y,q.r*(0.6+a*.4),0,6.283);
      ctx.fillStyle="rgba("+q.c+","+(a*.55).toFixed(3)+")";
      ctx.fill();
    }
    if(parts.length)raf=requestAnimationFrame(loop);
    else ctx.clearRect(0,0,innerWidth,innerHeight);
  }
  addEventListener("pointermove",function(e){
    if(!fxOn||e.pointerType!=="mouse")return;
    var now=performance.now();
    var dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(now-lastSpawn<24||dx*dx+dy*dy<36)return;
    lastSpawn=now;lastX=e.clientX;lastY=e.clientY;
    var tint=accentCur?Math.round(accentCur[0])+","+Math.round(accentCur[1])+","+Math.round(accentCur[2]):"232,182,76";
    for(var i=0;i<2&&parts.length<90;i++){
      parts.push({x:e.clientX+(Math.random()-.5)*10,y:e.clientY+(Math.random()-.5)*10,
        vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5+.15,
        r:1+Math.random()*2.1,life:.7+Math.random()*.7,max:1.4,c:tint});
    }
    if(!raf)raf=requestAnimationFrame(loop);
  },{passive:true});
})();

/* ---------- master rAF: time-based smoothing + scrub engine ---------- */
var smoothY=scrollY,lastY=scrollY,scrollVel=0,activeIdx=0;
var accentCur=chapters[0]._accent.slice(),accentTarget=accentCur.slice();
var rootStyle=document.documentElement.style;
var lastFlood="",lastAccentCss="",lastGp=-1,lastBgW=bgImgs.map(function(){return -1});
var tmpCol=null,tmpCol2=null,accentDirty=true,lastAccentSet=[-99,-99,-99];
/* falcon colour morph: rotate the golden artwork (dominant hue ~38deg)
   onto the live accent hue. Unwrapped so red->pink->cyan never spins
   the long way round; written only when the hue actually moves. */
var lastHueRot=null;
function rgbHue(c){
  var r=c[0]/255,g=c[1]/255,b=c[2]/255;
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  if(d<.001)return 38;
  var h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
  return h*60<0?h*60+360:h*60;
}

/* FPS auto-quality: shed effects before ever dropping frames */
var quality=2,fpsEma=60,qualityClock=0,rafId=null,lastNow=performance.now(),lastGlRender=0,engineOn=false;
function refreshDustVisibility(){
  for(var i=0;i<particleLayers.length;i++)
    particleLayers[i].pts.visible=fxOn&&!(quality===0&&i===2);
}
function applyQuality(){
  refreshDustVisibility();
  document.body.classList.toggle("lowq",quality===0);
  if(!renderer)return;
  var cap=isMobile?1:1.15;
  renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.05,cap][quality]));
}
function applyFx(el,p){
  var t=reduced?1:smooth((p-el._at)/el._dur);
  t=Math.round(t*50)/50; /* quantized: identical frames write nothing */
  if(el._lastT===t)return;el._lastT=t;
  el.style.opacity=t;
  var d=1-t,fx=el._fx;
  if(fx==="up")el.style.transform="translateY("+(d*24)+"px)";
  else if(fx==="left")el.style.transform="translateX("+(-d*70)+"px)";
  else if(fx==="right")el.style.transform="translateX("+(d*70)+"px)";
  else if(fx==="scale")el.style.transform="scale("+(1-d*.25)+")";
  if(el._isDetail&&!isMobile)
    el.style.transform="translateY(-50%) "+el.style.transform;
  if(el._isContactWrap)
    el.style.transform="translateX(-50%) translateY("+(d*60)+"px)";
  if(el._isFinaleSig)
    el.style.transform="translateX(-50%) translateY("+(d*40)+"px)";
}

function frame(now){
  rafId=requestAnimationFrame(frame);
  var dt=Math.min((now-lastNow)/1000,.05);lastNow=now;
  if(dt>0)fpsEma=lerp(fpsEma,1/Math.max(dt,.001),.05);
  qualityClock+=dt;
  if(qualityClock>2.5){
    qualityClock=0;
    window.__supsFps=Math.round(fpsEma);
    if(fpsEma<45&&quality>0){quality--;applyQuality()}
  }
  var y=scrollY;
  scrollVel=lerp(scrollVel,dt>0?(y-lastY)/dt:0,.14);lastY=y;
  /* snappy time-based smoothing: follows the finger, no trailing lag */
  var kY=(reduced||isMobile)?1:1-Math.exp(-dt*20); /* touch scroll is native-smooth; smoothing only trails it */
  smoothY=lerp(smoothY,y,kY);
  if(Math.abs(y-smoothY)>vh*1.15)smoothY=y-Math.sign(y-smoothY)*vh*1.15;
  if(Math.abs(y-smoothY)<.05)smoothY=y;
  var gp=clamp(smoothY/docMax,0,1);
  if(Math.abs(gp-lastGp)>.0004){
    lastGp=gp;
    progressEl.style.transform="scaleX("+gp+")";
    canvas.style.opacity=gp>.985?.35:1;
  }

  var idx=0,p=0;
  for(var ci=0;ci<chapters.length;ci++){
    var ch=chapters[ci];
    ch._p=reduced?1:clamp((smoothY-ch._top+vh*.55)/Math.max(ch._h-vh+vh*.55,1),0,1);
    ch._near=smoothY+vh>ch._top&&smoothY<ch._top+ch._h;
    if(ch._top<=smoothY+vh*.5){idx=ci;p=ch._p}
  }
  if(idx!==activeIdx){activeIdx=idx;moveRail(idx);if(engineOn)whoosh()}

  /* flavour flood + accent, written only when they actually change */
  var cur=chapters[idx],nxt=chapters[Math.min(idx+1,chapters.length-1)];
  /* stay time: project chapters (1-4) hold their own colour pure until
     p=.84 — the Explore button is fully in by p=.56, so there is a long
     plateau to open it and click Webpage/Panel before any transition */
  var blend=((idx>=1&&idx<=4)||idx===7)?smooth((p-.84)/.16):smooth((p-.6)/.4);
  var floodCss="rgb("+Math.round(lerp(cur._flood[0],nxt._flood[0],blend)/2)*2+","+
    Math.round(lerp(cur._flood[1],nxt._flood[1],blend)/2)*2+","+
    Math.round(lerp(cur._flood[2],nxt._flood[2],blend)/2)*2+")";
  if(floodCss!==lastFlood){lastFlood=floodCss;floodEl.style.background=floodCss}
  for(var i=0;i<3;i++){
    accentTarget[i]=lerp(cur._accent[i],nxt._accent[i],blend);
    accentCur[i]=lerp(accentCur[i],accentTarget[i],1-Math.exp(-dt*8));
  }
  var accentCss=Math.round(accentCur[0])+","+Math.round(accentCur[1])+","+Math.round(accentCur[2]);
  var accentChanged=Math.abs(accentCur[0]-lastAccentSet[0])>=6||
    Math.abs(accentCur[1]-lastAccentSet[1])>=6||Math.abs(accentCur[2]-lastAccentSet[2])>=6;
  if(accentChanged){
    lastAccentCss=accentCss;accentDirty=true;
    lastAccentSet=[accentCur[0],accentCur[1],accentCur[2]];
    rootStyle.setProperty("--accent","rgb("+accentCss+")");
    rootStyle.setProperty("--accent-rgb",accentCss);
    flavourGlow.style.background="radial-gradient(circle,rgba("+accentCss+",.13),rgba("+
      accentCss+",.05) 42%,transparent 68%)";
  }
  /* the falcon itself takes the chapter colour, in sync with the flood */
  var hueRot=rgbHue(accentCur)-38;
  if(lastHueRot!==null){
    while(hueRot-lastHueRot>180)hueRot-=360;
    while(hueRot-lastHueRot<-180)hueRot+=360;
  }
  if(lastHueRot===null||Math.abs(hueRot-lastHueRot)>=1.5){
    lastHueRot=hueRot;
    emblemImg.style.filter="hue-rotate("+hueRot.toFixed(1)+"deg) saturate(1.35) brightness(1.03)";
  }
  /* backdrop worlds crossfade on opacity only */
  for(var bi=0;bi<bgImgs.length;bi++){
    var w=idx===bi?1-blend:(idx===bi-1?blend:0);
    var op=w*(bi===0?.6:.66);
    if(Math.abs(op-lastBgW[bi])>.004){
      lastBgW[bi]=op;bgImgs[bi].style.opacity=op.toFixed(3);
      bgImgs[bi].style.visibility=op>.003?"visible":"hidden";
    }
  }

  /* scrub nearby chapters; skip chapters whose progress has not moved */
  var velTilt=reduced?0:clamp(scrollVel*.012,-5,5);
  for(var cj=0;cj<chapters.length;cj++){
    var c=chapters[cj];
    if(!c._near&&!reduced)continue;
    var cp=c._p;
    if(Math.abs(cp-c._lastP)<.0006&&Math.abs(velTilt-(c._lastTilt||0))<.08)continue;
    c._lastP=cp;c._lastTilt=velTilt;
    for(var fi=0;fi<c._fx.length;fi++)applyFx(c._fx[fi],cp);
    if(c._mega){
      var dir=c.classList.contains("flip")?-1:1;
      c._mega.style.transform="translate(calc(-50% + "+((.5-cp)*dir*9)+"vw),-50%)";
    }
    for(var ti2=0;ti2<c._tokens.length;ti2++){
      var tok=c._tokens[ti2];
      tok.style.transform="translateY("+((.5-cp)*tok._depth)+"px) rotate("+((.5-cp)*7)+"deg)";
      tok.style.opacity=smooth(cp/.12)*(1-smooth((cp-.88)/.12));
    }
    if(c._card){
      var t=smooth((cp-.1)/.3),exit=c.classList.contains("proj")?smooth((cp-.9)/.1):smooth((cp-.86)/.14);
      var side=c.classList.contains("flip")?-1:1;
      c._card.style.opacity=t*(1-exit*.9);
      c._card.style.transform=
        "perspective(1100px) translateX("+(side*(1-t)*130-exit*side*60)+"px)"+
        " translateY("+((1-t)*70-exit*50)+"px)"+
        " rotateY("+(side*(-14+10*t))+"deg) rotateX("+velTilt+"deg)"+
        " scale("+(.9+.1*t-exit*.12)+")";
    }
    if(c._inner&&!reduced){
      var ex=c.classList.contains("proj")?smooth((cp-.93)/.07):smooth((cp-.9)/.1),en=smooth(cp/.06);
      if(ex>0||en<1){
        c._inner.style.opacity=Math.min(en,1-ex*.85);
        c._inner.style.transform="scale("+(1-ex*.045)+") translateY("+(-ex*46)+"px)";
        c._innerDirty=true;
      }else if(c._innerDirty){
        c._inner.style.opacity="";c._inner.style.transform="";c._innerDirty=false;
      }
    }
  }

  if(scanOverride===null)renderScan(clamp((chapters[5]._p-.16)/.74,0,1));
  var sf=clamp((chapters[6]._p-.14)/.76,0,1);
  if(Math.abs(sf-lastStoryFill)>.002){lastStoryFill=sf;
    storyFill.style.transform="scaleX("+sf+")"}

  /* ----- Golden Falcon: lane travel, 3D tilt, rings, glow ----- */
  var t2=now*.001;
  var pose=samplePose(idx,p,isMobile);
  if(!isMobile&&innerWidth<1250&&idx>=8){pose[0]-=2;pose[2]-=2}
  if(idx===8){
    /* finale dock: the falcon descends the right lane, then glides left
       along the footer row and sits in the measured .footer-dock slot —
       immediately RIGHT of the "made by 4SUPS" footer text, same row,
       clear of the rail and links; reverses on scroll-up. The slot is
       in-flow, so the footer stays compact with no empty zone beneath. */
    var dock=smooth(1-(docMax-smoothY)/(vh*1.15));
    var pp=isMobile?posesMobile:posesDesktop;
    var slotX=(dockDocX/innerWidth-.5)*100;
    var slotY=((dockDocY-docMax)/vh-.5)*100;
    var slotSize=isMobile?dockSizePx/innerWidth*100
                         :dockSizePx/Math.min(innerWidth,vh)*100;
    var descend=smooth(dock/.68),slide=smooth((dock-.52)/.48);
    pose[0]=lerp(pp[8][0],slotX,slide);
    pose[1]=lerp(pp[8][1],slotY,descend);
    pose[2]=lerp(pp[8][2],slotSize,dock)*(1-Math.sin(slide*Math.PI)*.28);
    pose[3]=lerp(pp[8][3],3,dock);
    lastArc=Math.sin(slide*Math.PI)*.85;
  }
  var bob=reduced?0:Math.sin(t2*1.25)*(isMobile?.5:.7);
  var kPos=1-Math.exp(-dt*9),kRot=1-Math.exp(-dt*8);
  emblemCur[0]=lerp(emblemCur[0],pose[0],kPos);
  emblemCur[1]=lerp(emblemCur[1],pose[1]+bob,kPos);
  emblemCur[2]=lerp(emblemCur[2],pose[2],1-Math.exp(-dt*10));
  emblemCur[3]=lerp(emblemCur[3],pose[3],kRot);
  var tiltY=emblemCur[3]+(finePointer?mouseX*6:0)+(reduced?0:Math.sin(t2*.5)*1.8);
  var tiltX=(finePointer?-mouseY*6:0)+(reduced?0:Math.sin(t2*.42)*1.6);
  var emblemT="translate(-50%,-50%) translate("+emblemCur[0].toFixed(2)+"vw,"+emblemCur[1].toFixed(2)+"vh)"+
    " scale("+(emblemCur[2]/40).toFixed(4)+") rotateY("+tiltY.toFixed(2)+"deg) rotateX("+tiltX.toFixed(2)+"deg)";
  if(emblemT!==lastEmblemT){lastEmblemT=emblemT;emblemBox.style.transform=emblemT}
  /* falcon eye glow: soft accent glint everywhere, full green flare on
     PhishGuard (and a flash as the live scan catches its trap) — the
     scan ring spins up with it, trap-caught feel */
  var eyeI=0;
  if(idx===4)eyeI=smooth((p-.04)/.22)*(1-smooth((p-.9)/.1));
  else if(idx===5)eyeI=smooth((p-.78)/.18)*.85;
  eyeCur=lerp(eyeCur,eyeI,1-Math.exp(-dt*5));
  var eyeO=Math.round((.16+eyeCur*.84+(reduced?0:Math.sin(t2*3.2)*.05*eyeCur))*40)/40;
  if(eyeO!==lastEyeO){lastEyeO=eyeO;
    for(var ei=0;ei<eyeGlows.length;ei++)eyeGlows[ei].style.opacity=eyeO}
  /* scan rings: fast + urgent on trap chapters, calm on finale,
     fastest while the falcon's eyes flare on PhishGuard */
  var danger=[.5,1,1,1,.12,1,.55,.18,.1][idx]||.4;
  ringSpeed=lerp(ringSpeed,reduced?0:lerp(4,34,danger)+eyeCur*52,1-Math.exp(-dt*3));
  ringAngle=(ringAngle+ringSpeed*dt)%360;
  emblemRing.style.transform="rotate("+ringAngle.toFixed(2)+"deg)";
  emblemRing2.style.transform="rotate("+(-ringAngle*.62).toFixed(2)+"deg)";
  var glowO=Math.round((.72+danger*.28+eyeCur*.35+(reduced?0:Math.sin(t2*1.8)*.08))*50)/50;
  if(glowO!==lastGlowO){lastGlowO=glowO;emblemGlow.style.opacity=glowO}
  /* flavour flood glow follows the emblem like the coffee glass (transform only) */
  var emblemO=Math.round((1-lastArc*.35)*50)/50;
  if(emblemO!==lastEmblemO){lastEmblemO=emblemO;emblemLayer.style.opacity=emblemO}
  var flavourT="translate("+emblemCur[0].toFixed(1)+"vw,"+emblemCur[1].toFixed(1)+"vh)";
  if(flavourT!==lastFlavourT){lastFlavourT=flavourT;flavourGlow.style.transform=flavourT}

  if(!renderer)return;
  if(!reduced){
    for(var li=0;li<particleLayers.length;li++){
      var L=particleLayers[li];if(!L.pts.visible)continue;
      L.pts.rotation.y=t2*L.rot; /* slow counter-drift per depth */
      var kDust=1-Math.exp(-dt*2.2);
      L.cx=lerp(L.cx,mouseX*L.parallax,kDust);
      L.cy=lerp(L.cy,-mouseY*L.parallax*.55+Math.sin(t2*.22+L.phase)*.07,kDust);
      L.pts.position.x=L.cx;L.pts.position.y=L.cy;
      L.mat.opacity=L.base*(0.82+0.18*Math.sin(t2*.7+L.phase)); /* twinkle */
    }
  }

  if(accentDirty&&tmpCol){accentDirty=false;
    tmpCol.setRGB(accentCur[0]/255,accentCur[1]/255,accentCur[2]/255);
    for(var ai=0;ai<accentMats.length;ai++){
      var a=accentMats[ai];
      if(a.dust)a.m.color.copy(tmpCol2).lerp(tmpCol,a.k);
      else if(!a.keepColor)a.m.color.copy(tmpCol).multiplyScalar(a.k===1?1:.55+a.k*.45);
      if(a.emissive!==undefined&&a.m.emissive)a.m.emissive.copy(tmpCol);
    }
  }
  /* WebGL at ~30fps: the field drifts slowly, DOM motion stays at full rate */
  if(now-lastGlRender>=33&&fxOn){lastGlRender=now;renderer.render(scene,camera)}
}
function startEngine(){
  if(engineOn)return;engineOn=true;
  lastNow=performance.now();lastY=scrollY;smoothY=scrollY;
  rafId=requestAnimationFrame(frame);
}
if(reduced)startEngine();
/* pause everything when the tab is hidden — no wasted frames */
document.addEventListener("visibilitychange",function(){
  if(document.hidden){
    if(rafId)cancelAnimationFrame(rafId);rafId=null;
  }else if(!rafId&&engineOn){
    lastNow=performance.now();lastY=scrollY;smoothY=scrollY;
    rafId=requestAnimationFrame(frame);
  }
});
})();

}
