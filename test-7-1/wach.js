/* Bildschirm anlassen, für „Zu zweit“ und das Sofa. Auf iPhones wirkt die Sperre allein oft nicht, darum läuft dort wie in der Geschichte ein unsichtbares Filmchen mit stiller Tonspur mit */
const Wach=(()=>{
let sperre=null,holt=false,will=false;const apfel=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,film=document.createElement('video');
film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');film.muted=true;film.style.cssText='position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';document.body.append(film);
film.addEventListener('timeupdate',()=>{if(film.currentTime>4)film.currentTime=.1});
fetch('wach.mp4').then(r=>r.blob()).then(b=>film.src=URL.createObjectURL(b)).catch(()=>{});
async function an(){will=true;if(document.hidden)return;if(apfel||!navigator.wakeLock){film.muted=false;if(film.paused&&film.src)film.play().catch(()=>{})}
  if(!navigator.wakeLock||holt||sperre&&!sperre.released)return;holt=true;try{sperre=await navigator.wakeLock.request('screen');if(!will)aus()}catch{}finally{holt=false}}
function aus(){will=false;film.pause();sperre?.release?.().catch(()=>{});sperre=null}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&will)an()});addEventListener('pointerup',()=>{if(will)an()});
/* Auch wer direkt hier einsteigt, kann danach offline spielen */
navigator.serviceWorker?.register('sw.js').catch(()=>{});
return{an,aus,an_:()=>!!sperre&&!sperre.released}})();
