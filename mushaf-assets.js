'use strict';
// Owner-authorized layout files; all Juz share the original QuranWBW font.
window.MushafAssets=(()=>{
const LAYOUTS={
 1:{asset:['assets/juz1/Juz1_Custom_Layout.json','51d073b6b0240250cd252cfd98ed246cb9c10107d340ac70f9ac74d3be600ecb'],pages:19},
 2:{asset:['assets/juz2/Juz2_Custom_Layout.json','9fe4948df5f5651f6dbbcda7d70851383beaa199f8bebb11ebbb6eec6845a4c5'],pages:18},
 3:{asset:['assets/juz3/Juz3_Custom_Layout.json','05c0cbb5ce7900f488474f0ab21c932c84453466e6cb993d112104d86a8eb01a'],pages:18}
};
const FONT=['assets/juz1/font.ttf','a6463e24e36651404e9eff52dae26e18e9ef0718eb620636a66a20026a75c563'];
const promises=new Map();let fontPromise=null;
function supports(j){return Object.hasOwn(LAYOUTS,j);}
function valid(d,j){
 const n=LAYOUTS[j].pages;
 if(d?.schema!=='hifz-custom-juz-v1'||d.juz!==j||!Array.isArray(d.pages)||d.pages.length!==n||!Array.isArray(d.pageOrder)||d.pageOrder.length!==n)throw Error('Invalid Juz '+j+' layout.');
 const seen=new Set();
 for(const [i,p] of d.pages.entries()){
  if(!Number.isInteger(p.scan)||p.scan<1||p.scan>n||seen.has(p.scan)||p.scan!==d.pageOrder[i]||!Array.isArray(p.frame)||p.frame.length!==4||p.frame.some(x=>!Number.isFinite(x))||p.frame[0]<0||p.frame[1]<0||p.frame[2]>800||p.frame[3]>1200||p.frame[2]<=p.frame[0]||p.frame[3]<=p.frame[1]||!/^[0-9a-f]{64}$/.test(p.sha256)||!Array.isArray(p.lines)||p.lines.length!==(j===1&&p.scan<=2?8:16)||(p.scanHeaderLine!==undefined&&(!Number.isInteger(p.scanHeaderLine)||p.scanHeaderLine<0||p.scanHeaderLine>=p.lines.length))||p.lines.some((l,k)=>!Array.isArray(l)||(k===p.scanHeaderLine?l.length!==0:!l.length)||l.length>50||l.some(w=>typeof w.text!=='string'||typeof w.key!=='string')))throw Error('Invalid page data, Juz '+j+'.');
  seen.add(p.scan);
 }
 return d;
}
async function checked([url,expected]){
 const r=await fetch(new URL(url,document.baseURI));if(!r.ok)throw Error('Could not load '+url);
 const bytes=await r.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==expected)throw Error('File verification failed: '+url);
 return bytes;
}
function font(){
 if(!fontPromise)fontPromise=(async()=>{const bytes=await checked(FONT);const face=new FontFace('IndoPakLocal',bytes);await face.load();document.fonts.add(face);await document.fonts.ready;})().catch(e=>{fontPromise=null;throw e});
 return fontPromise;
}
function load(j=1){
 j=Number(j);if(!supports(j))return Promise.reject(Error('Digital layout is not available for Juz '+j));
 if(!promises.has(j))promises.set(j,(async()=>{
  const [json]=await Promise.all([checked(LAYOUTS[j].asset),font()]);
  return valid(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(json)),j);
 })().catch(e=>{promises.delete(j);throw e}));
 return promises.get(j);
}
return {load,supports,juzs:Object.keys(LAYOUTS).map(Number)};
})();
