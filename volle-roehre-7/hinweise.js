/* Knöpfe der Hinweise, auf der eigenen Seite und im Spiel */
function HinweisKnoepfe(wo,Ü=t=>t){const id=n=>wo.querySelector('#'+n);
id('loeschen').onclick=async()=>{let n=0;try{for(const k of Object.keys(localStorage))if(k.startsWith('lidschlag')){localStorage.removeItem(k);n++}for(const k of await window.caches?.keys()??[])if(k.startsWith('lidschlag7-')){await caches.delete(k);n++}for(const w of await navigator.serviceWorker?.getRegistrations()??[])if(w.scope===new URL('./',location.href).href){await w.unregister();n++}id('ok').textContent=Ü(n?'Gelöscht.':'Es war nichts gespeichert.');if(wo!==document){window.geloescht=true;setTimeout(()=>location.reload(),900)}}catch{id('ok').textContent=Ü('Das hat nicht geklappt. Lösch die Daten bitte in den Browser-Einstellungen.')}};
if(location.hostname.endsWith('.github.io'))id('kontakt').href='https://github.com/'+location.hostname.split('.')[0]+location.pathname.replace(/[^/]*\/[^/]*$/,'')+'issues';
}
if(!window.Eingabe&&document.title.startsWith('Lidschlag: Hinweise'))HinweisKnoepfe(document);
