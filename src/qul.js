import initSqlJs from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import {unzipSync} from 'fflate';
export const INDO_PAGES=548;
const cacheName='qul-indopak-16-local-v1',url=k=>new URL('./qul-local/'+k,location.href).href;
const starts=['1:1','2:142','2:253','3:93','4:24','4:148','5:82','6:111','7:88','8:41','9:93','11:6','12:53','15:1','17:1','18:75','21:1','23:1','25:21','27:56','29:46','33:31','36:28','39:32','41:47','46:1','51:31','58:1','67:1','78:1'];
const order=k=>{const [s,a]=k.split(':').map(Number);return s*1000+a};
const juzFor=k=>starts.filter(s=>order(s)<=order(k)).length;
async function put(k,v){await(await caches.open(cacheName)).put(url(k),new Response(v))}
async function get(k){return (await caches.open(cacheName)).match(url(k))}
async function unpack(file,exts){const b=new Uint8Array(await file.arrayBuffer());if(exts.some(x=>file.name.toLowerCase().endsWith(x)))return b;const z=unzipSync(b);const entries=Object.entries(z).filter(([k])=>exts.some(x=>k.toLowerCase().endsWith(x)));if(entries.length!==1)throw Error('Expected one '+exts.join(' / ')+' file');return entries[0][1]}
function records(db,q){const r=db.exec(q)[0];return r?r.values.map(v=>Object.fromEntries(r.columns.map((c,i)=>[c,v[i]]))):[]}
export async function qulInstalled(){return !!await get('ready')}
export function buildIndopak(lines,glyphs){
 const map=new Map(),groups=new Map();
 for(const w of glyphs){
  const id=Number(w.word_index??w.id),loc=String(w.word_key??w.location??[w.surah??w.surah_number,w.ayah??w.ayah_number,w.word??w.word_number].join(':'));
  const parts=loc.split(':'),ayah=parts.slice(0,2).join(':'),glyph=w.text??w.glyph;
  if(!Number.isInteger(id)||id<1||map.has(id)||!/^\d+:\d+$/.test(ayah)||typeof glyph!=='string'||!glyph.trim())throw Error('Unsupported or incomplete IndoPak word database');
  const group=groups.get(ayah)||[],item={id,glyph,key:ayah+':'+(group.length+1),marker:false};
  if(parts.length===3&&Number(parts[2])!==group.length+1)throw Error('Non-sequential word key '+loc);
  group.push(item);groups.set(ayah,group);map.set(id,item);
 }
 if(map.size!==83668||groups.size!==6236||groups.get('1:1')?.length!==5||groups.get('114:6')?.length!==4)throw Error('Expected complete IndoPak Nastaleeq script with verse markers (83,668 records)');
 for(const group of groups.values()){if(group.length<2||!/[\uE000-\uF8FF]/u.test(group.at(-1).glyph))throw Error('Missing IndoPak ayah marker');group.at(-1).marker=true}
 const pages={},used=new Set();let next=1;
 for(const line of lines){
  const p=Number(line.page_number),n=Number(line.line_number),list=pages[p]??=[];
  if(!Number.isInteger(p)||p<1||p>INDO_PAGES||n!==list.length+1||n>16||!['ayah','basmallah','surah_name'].includes(line.line_type))throw Error('Invalid layout line');
  const words=[];
  if(line.line_type==='ayah'){
   if(Number(line.first_word_id)!==next||Number(line.last_word_id)<next)throw Error('Non-contiguous layout word IDs');
   for(let id=next;id<=Number(line.last_word_id);id++){const w=map.get(id);if(!w||used.has(id))throw Error('Missing or duplicate word '+id);words.push(w);used.add(id);next=id+1}
  }
  list.push({...line,words});
 }
 if(Object.keys(pages).length!==INDO_PAGES||used.size!==83668||lines.length!==8742)throw Error('Wrong Taj 16-line layout or incomplete word coverage');
 return pages;
}
export async function installQul(layout,script,font){
 const SQL=await initSqlJs({locateFile:()=>wasm});
 const l=new SQL.Database(await unpack(layout,['.db','.sqlite','.sqlite3']));let s;
 try{
  const info=records(l,'SELECT * FROM info')[0];
  if(Number(info?.number_of_pages)!==INDO_PAGES||Number(info?.lines_per_page)!==16||info?.font_name!=='indopak-nastaleeq')throw Error('Choose Taj IndoPak 16-line layout');
  let scriptBytes;try{scriptBytes=await unpack(script,['.db','.sqlite','.sqlite3'])}catch(e){throw Error('Word-by-word Quran file must contain a SQLite database. Select indopak-nastaleeq.db.zip (not JSON ZIP).')}
  s=new SQL.Database(scriptBytes);
  const lines=records(l,'SELECT * FROM pages ORDER BY page_number,line_number');
  const glyphs=records(s,'SELECT * FROM words').sort((a,b)=>Number(a.word_index??a.id)-Number(b.word_index??b.id));
  const pages=buildIndopak(lines,glyphs);
  const bytes=await unpack(font,['.ttf','.otf','.woff','.woff2']);
  const face=new FontFace('IndopakNastaleeq',bytes);await face.load();document.fonts.add(face);
  const cache=await caches.open(cacheName);await cache.delete(url('ready'));
  await put('font',bytes);
  const index={};for(const [p,data] of Object.entries(pages)){await put('page-'+p,JSON.stringify(data));for(const l of data)for(const w of l.words)if(!w.marker)index[w.key]=Number(p)}
  await put('index',JSON.stringify(index));await put('ready','1');
 }finally{l.close();s?.close()}
}
export async function qulPageForWord(k){if(!await qulInstalled())return null;const r=await get('index');return r?(await r.json())[k]??null:null}
export async function qulPage(p){
 if(!await qulInstalled())return null;
 const [r,f]=await Promise.all([get('page-'+p),get('font')]);if(!r||!f)throw Error('IndoPak data incomplete; reinstall resources');
 const family='IndopakNastaleeq';if(![...document.fonts].some(x=>x.family===family&&x.status==='loaded')){const face=new FontFace(family,await f.arrayBuffer());await face.load();document.fonts.add(face)}
 const lines=await r.json(),verses=new Map();
 for(const line of lines)for(const w of line.words){if(w.marker)continue;const key=w.key.split(':').slice(0,2).join(':');if(!verses.has(key))verses.set(key,{key,juz:juzFor(key),rub:0,words:[]});verses.get(key).words.push({position:Number(w.key.split(':')[2]),text:w.glyph,line:line.line_number,page:p})}
 if(!verses.size)throw Error('Empty IndoPak page');return {lines,family,passage:[...verses.values()]};
}
