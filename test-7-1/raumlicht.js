/* Raumlicht: Am Computer wirft die Szene ihr Licht an die Wand dahinter, wie ein Fernseher im dunklen Zimmer. So stehen neben dem Bild keine leeren Ränder.
   Ein winziges Abbild, weich vergrößert, nur wenige Male in der Sekunde. Auf Handys gibt es das nicht */
(()=>{const s=document.getElementById('szene');if(!s)return;const c=document.createElement('canvas'),g=c.getContext('2d'),breit=matchMedia('(min-aspect-ratio:5/4) and (min-height:621px)');c.width=32;c.height=20;c.id='raumlicht';c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;opacity:.42;image-rendering:auto;filter:blur(14px) saturate(1.15);transform:scale(1.08);pointer-events:none';document.body.append(c);
  setInterval(()=>{c.hidden=!breit.matches;if(document.hidden||c.hidden)return;g.globalAlpha=.16;g.drawImage(s,0,0,256,192,0,0,32,20)},120)})();
