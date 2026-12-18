'use strict';
// The checked files are the exact owner-authorized Juz 1 layout and original QuranWBW font.
window.MushafAssets=(()=>{
const ASSETS={layout:['assets/juz1/Juz1_Custom_Layout.json','51d073b6b0240250cd252cfd98ed246cb9c10107d340ac70f9ac74d3be600ecb'],font:['assets/juz1/font.ttf','a6463e24e36651404e9eff52dae26e18e9ef0718eb620636a66a20026a75c563']};
let promise=null;
function valid(d){if(d?.schema!=='hifz-custom-juz-v1'||d.juz!==1||!Array.isArray(d.pages)||d.pages.length!==19)throw Error('Use Juz1_Custom_Layout.json.');const seen=new Set();for(const p of d.pages){if(!Number.isInteger(p.scan)||p.scan<1||p.scan>19||seen.has(p.scan)||!Array.isArray(p.frame)||p.frame.length!==4||p.frame.some(x=>!Number.isFinite(x))||p.frame[0]<0||p.frame[1]<0||p.frame[2]>800||p.frame[3]>1200||p.frame[2]<=p.frame[0]||p.frame[3]<=p.frame[1]||!/^[0-9a-f]{64}$/.test(p.sha256)||!Array.isArray(p.lines)||p.lines.length!==(p.scan<=2?8:16)||p.lines.some(l=>!Array.isArray(l)||!l.length||l.length>50||l.some(w=>typeof w.text!=='string'||typeof w.key!=='string')))throw Error('Invalid page data.');seen.add(p.scan)}return d}
async function checked([url,expected]){
 const r=await fetch(new URL(url,document.baseURI));if(!r.ok)throw Error('Could not load '+url);
 const bytes=await r.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==expected)throw Error('File verification failed: '+url);
 return bytes;
}
function load(){
 if(!promise)promise=(async()=>{
  const [json,bytes]=await Promise.all([checked(ASSETS.layout),checked(ASSETS.font)]);
  const layout=valid(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(json)));
  const face=new FontFace('IndoPakLocal',bytes);await face.load();document.fonts.add(face);await document.fonts.ready;
  return layout;
 })().catch(e=>{promise=null;throw e});
 return promise;
}
return {load};
})();
