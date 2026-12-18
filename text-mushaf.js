'use strict';
window.TextMushaf=(()=>{
let enabled=true;const layouts=new Map(),loading=new Set(),loadErrors=new Map();const overlays=new Map(),hashes=new Map(),paintVersions=new Map();
const $=id=>document.getElementById(id);
function clear(slot){paintVersions.set(slot,(paintVersions.get(slot)||0)+1);const old=overlays.get(slot);if(old)old.remove();overlays.delete(slot);}
function resize(){for(const [slot,overlay] of overlays){const width=$(slot.img)?.clientWidth;if(width)overlay.style.transform='scale('+width/800+')';}}
function updateButton(){
 const b=$('textJuz');if(!b)return;const j=Number(juz),available=MushafAssets.supports(j)&&edition==='original',ready=layouts.has(j),error=loadErrors.get(j);
 b.hidden=!available;
 b.textContent=ready?(enabled?'Text · show scan':'Scan · show text'):error?'Retry digital text':'Loading digital text…';b.disabled=loading.has(j);
 b.setAttribute('aria-pressed',String(ready&&enabled));
 if($('textJuzStatus'))$('textJuzStatus').textContent=available?(error?'Digital text unavailable. Original scan shown. Tap Retry digital text.':ready&&enabled?'Digital Juz '+j+' draft · compare with scan before memorising.':''):'';
}
async function matches(url,hash){
 if(!hashes.has(url))hashes.set(url,(async()=>{const r=await fetch(url);if(!r.ok)throw Error('Scan unavailable');const bytes=await r.arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')})().catch(e=>{hashes.delete(url);throw e}));
 return await hashes.get(url)===hash;
}
function fit(block){for(const line of block.querySelectorAll('.tm-line')){const row=line.firstElementChild;if(!row)continue;const h=line.clientHeight,w=line.clientWidth;row.style.fontSize=h*.73+'px';row.style.width='max-content';const natural=row.scrollWidth,maxH=row.scrollHeight,sy=Math.min(1,(h-3)/Math.max(1,maxH)),sx=Math.min(1,(w-4)/Math.max(1,natural));if(natural<w-4&&!block.classList.contains('tm-first')&&!line.classList.contains('tm-centered')){row.style.width='100%';row.style.transform='scaleY('+sy+')'}else row.style.transform='scale('+sx+','+sy+')';}}
async function paint(slot,loc,img,active){
 clear(slot);const paintVersion=paintVersions.get(slot);
 const layout=layouts.get(Number(loc.j));if(!enabled||!layout||edition!=='original'||slot.asset.file)return;
 const p=layout.pages[loc.p-1];if(!p||slot.asset.name!==p.scan+'.png')return;
 try{
 if(!await matches(slot.asset.src,p.sha256))throw Error('Scan hash differs');
 if(!active()||paintVersions.get(slot)!==paintVersion||!enabled||edition!=='original'||$(slot.img)!==img)return;
 const overlay=document.createElement('div');overlay.className='tm-overlay';overlay.setAttribute('aria-label','Juz '+loc.j+' experimental digital text');
 const block=document.createElement('div');block.className='tm-block'+(Number(loc.j)===1&&p.scan<=2?' tm-first':'');const [x0,y0,x1,y1]=p.frame;
 Object.assign(block.style,{left:x0+'px',top:y0+'px',width:(x1-x0)+'px',height:(y1-y0)+'px'});
 if(p.scanHeaderLine!==undefined)block.style.background='transparent';
 for(const [i,words] of p.lines.entries()){const line=document.createElement('div');line.className='tm-line';
 if(i===p.scanHeaderLine){line.classList.add('tm-scan-header');line.style.background='transparent';line.style.border='0';line.setAttribute('role','img');line.setAttribute('aria-label','Original Surah Aal-Imran heading and Bismillah');block.append(line);continue}
 if(p.scanHeaderLine!==undefined)line.style.background='#fffdf5';
 if(p.centeredLines?.includes(i))line.classList.add('tm-centered');
 if((p.openingBand||Number(loc.j)===2&&p.scan===1)&&i===0){line.style.background='#111';line.style.color='#fff'}const row=document.createElement('div');row.className='tm-row';for(const w of words){const word=document.createElement('span');word.className='tm-word';word.textContent=w.text;word.title=w.basmala?'Basmala':w.key;word.dataset.key=w.key;row.append(word)}line.append(row);block.append(line)}
 overlay.append(block);img.after(overlay);overlays.set(slot,overlay);fit(block);resize();
 }catch(e){if(active()&&$('textJuzStatus'))$('textJuzStatus').textContent='Digital text unavailable: '+e.message+'. Original scan shown.'}
}
function refresh(){for(const slot of Object.values(readerSlots)){if(slot.ready&&slot.loc){const gen=slot.generation;paint(slot,slot.loc,$(slot.img),()=>slot.generation===gen);}}updateButton();}
async function loadAssets(j){
 if(loading.has(j)||layouts.has(j))return;loading.add(j);loadErrors.delete(j);updateButton();
 try{layouts.set(j,await MushafAssets.load(j));}catch(e){loadErrors.set(j,e.message);console.warn('Digital layout unavailable for Juz '+j,e);}
 finally{loading.delete(j);await readerReady;refresh();}
}
window.addEventListener('DOMContentLoaded',()=>{
 const b=$('textJuz');if(b)b.onclick=()=>{const j=Number(juz);if(!layouts.has(j)){loadAssets(j);return;}enabled=!enabled;try{localStorage.setItem('quran-text-digital-mode',enabled?'text':'scan')}catch(e){}refresh()};
 try{enabled=localStorage.getItem('quran-text-digital-mode')!=='scan'}catch(e){}
 for(const j of MushafAssets.juzs)loadAssets(j);
});
return {clear,resize,paint,updateButton};
})();