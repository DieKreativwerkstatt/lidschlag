/* Offline spielen und von selbst aktuell bleiben. Ist eine neue Fassung da, lädt der Startbildschirm einmal neu, nie mitten im Spiel und nie bei laufender Kamera */
if("serviceWorker"in navigator&&!window.geloescht){
  const s=navigator.serviceWorker;let neu=false;const hatte=!!s.controller;
  s.addEventListener("controllerchange",()=>{if(hatte)neu=true});
  s.register("sw.js").then(r=>{const guck=()=>{if(!document.hidden)r.update().catch(()=>{})};document.addEventListener("visibilitychange",guck);setInterval(guck,600000)}).catch(()=>{});
  setInterval(()=>{const l=window.lidschlag;if(neu&&l&&l.G.kap<0&&!l.Eingabe.an()&&!l.belegt?.()&&document.getElementById("meldung").hidden){neu=false;try{const z=+sessionStorage.getItem("neu")||0;if(Date.now()-z<300000)return;sessionStorage.setItem("neu",Date.now());sessionStorage.setItem("tonart",l.tonArt())}catch{return}location.reload()}},500);
}
