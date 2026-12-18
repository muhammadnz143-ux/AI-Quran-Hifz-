'use strict';
window.TextMushaf=(()=>{
let layout=null,fontReady=false,enabled=true;const overlays=new Map(),hashes=new Map();
const $=id=>document.getElementById(id);
function requestDB(){return new Promise((ok,no)=>{const req=indexedDB.open('quran-text-hifz-digital-juz1-local',1);req.onupgradeneeded=()=>req.result.createObjectStore('assets');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
async function restore(key){try{const db=await requestDB();const value=await new Promise((ok,no)=>{const r=db.transaction('assets').objectStore('assets').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});db.close();return value}catch(e){return null}}
function valid(d){if(d?.schema!=='hifz-custom-juz-v1'||d.juz!==1||!Array.isArray(d.pages)||d.pages.length!==19)throw Error('Use Juz1_Custom_Layout.json.');const seen=new Set();for(const p of d.pages){if(!Number.isInteger(p.scan)||p.scan<1||p.scan>19||seen.has(p.scan)||!Array.isArray(p.frame)||p.frame.length!==4||p.frame.some(x=>!Number.isFinite(x))||p.frame[0]<0||p.frame[1]<0||p.frame[2]>800||p.frame[3]>1200||p.frame[2]<=p.frame[0]||p.frame[3]<=p.frame[1]||!/^[0-9a-f]{64}$/.test(p.sha256)||!Array.isArray(p.lines)||p.lines.length!==(p.scan<=2?8:16)||p.lines.some(l=>!Array.isArray(l)||!l.length||l.length>50||l.some(w=>typeof w.text!=='string'||typeof w.key!=='string')))throw Error('Invalid page data.');seen.add(p.scan)}return d}

function clear(slot){const old=overlays.get(slot);if(old)old.remove();overlays.delete(slot);}
function resize(){for(const [slot,overlay] of overlays){const width=$(slot.img)?.clientWidth;if(width)overlay.style.transform='scale('+width/800+')';}}
function updateButton(){
 const b=$('textJuz');if(!b)return;b.hidden=juz!==1||edition!=='original';
 b.textContent=layout&&fontReady?(enabled?'Text · show scan':'Scan · show text'):'Set up digital Juz 1';
 b.setAttribute('aria-pressed',String(!!layout&&fontReady&&enabled));
 if($('textJuzStatus'))$('textJuzStatus').textContent=juz===1&&edition==='original'&&layout&&fontReady&&enabled?'Digital Juz 1 draft · compare with scan before memorising.':'';
}
async function matches(url,hash){
 if(!hashes.has(url))hashes.set(url,(async()=>{const r=await fetch(url);if(!r.ok)throw Error('Scan unavailable');const bytes=await r.arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')})().catch(e=>{hashes.delete(url);throw e}));
 return await hashes.get(url)===hash;
}
function fit(block){for(const line of block.querySelectorAll('.tm-line')){const row=line.firstElementChild,h=line.clientHeight,w=line.clientWidth;row.style.fontSize=h*.73+'px';row.style.width='max-content';const natural=row.scrollWidth,maxH=row.scrollHeight,sy=Math.min(1,(h-3)/Math.max(1,maxH)),sx=Math.min(1,(w-4)/Math.max(1,natural));if(natural<w-4&&!block.classList.contains('tm-first')){row.style.width='100%';row.style.transform='scaleY('+sy+')'}else row.style.transform='scale('+sx+','+sy+')';}}
async function paint(slot,loc,img,active){
 clear(slot);
 if(!enabled||!layout||!fontReady||edition!=='original'||loc.j!==1||slot.asset.file)return;
 const p=layout.pages[loc.p-1];if(!p||slot.asset.name!==p.scan+'.png')return;
 try{
 if(!await matches(slot.asset.src,p.sha256))throw Error('Scan hash differs');
 if(!active()||!enabled||edition!=='original'||$(slot.img)!==img)return;
 const overlay=document.createElement('div');overlay.className='tm-overlay';overlay.setAttribute('aria-label','Juz 1 experimental digital text');
 const block=document.createElement('div');block.className='tm-block'+(p.scan<=2?' tm-first':'');const [x0,y0,x1,y1]=p.frame;
 Object.assign(block.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
 for(const words of p.lines){const line=document.createElement('div');line.className='tm-line';const row=document.createElement('div');row.className='tm-row';for(const w of words){const word=document.createElement('span');word.className='tm-word';word.textContent=w.text;word.title=w.basmala?'Basmala':w.key;word.dataset.key=w.key;row.append(word)}line.append(row);block.append(line)}
 overlay.append(block);img.after(overlay);overlays.set(slot,overlay);fit(block);resize();
 }catch(e){if(active()&&$('textJuzStatus'))$('textJuzStatus').textContent='Digital text unavailable: '+e.message+'. Original scan shown.'}
}
function refresh(){for(const slot of Object.values(readerSlots)){if(slot.ready&&slot.loc){const gen=slot.generation;paint(slot,slot.loc,$(slot.img),()=>slot.generation===gen);}}updateButton();}
window.addEventListener('DOMContentLoaded',async()=>{
 const b=$('textJuz');if(b)b.onclick=()=>{if(!layout||!fontReady){location.href='digital-juz1.html';return;}enabled=!enabled;try{localStorage.setItem('quran-text-digital-mode',enabled?'text':'scan')}catch(e){}refresh()};
 try{enabled=localStorage.getItem('quran-text-digital-mode')!=='scan';const d=await restore('layout');if(d)layout=valid(d);const bytes=await restore('font');if(bytes){const face=new FontFace('IndoPakLocal',bytes);await face.load();document.fonts.add(face);await document.fonts.ready;fontReady=true;}}catch(e){console.warn('Digital layout unavailable',e)}
 await readerReady;refresh();
});
return {clear,resize,paint,updateButton};
})();