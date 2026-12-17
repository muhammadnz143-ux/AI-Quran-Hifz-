import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyQulFiles,getQulSelection} from '../src/qul-files.js';
const layout={name:'taj-indopak-16-lines.db(1).zip'}, script={name:'indopak-nastaleeq.db.zip'}, font={name:'font.ttf.zip'};
test('detect original archives in any order',()=>assert.deepEqual(classifyQulFiles([font,script,layout]),[layout,script,font]));
test('reject missing, duplicate and unknown files',()=>{
 assert.throws(()=>classifyQulFiles([layout,script]),/all three/);
 assert.throws(()=>classifyQulFiles([layout,layout,script,font]),/only one/);
 assert.throws(()=>classifyQulFiles([layout,script,{name:'wrong.zip'}]),/Unrecognized/);
});

test('Android one-at-a-time picker selection keeps each previously chosen resource',()=>{
 const pickers=[[],[],[]];
 assert.equal(getQulSelection(pickers).count,0);
 pickers[0]=[layout]; assert.equal(getQulSelection(pickers).count,1);
 pickers[1]=[script]; assert.equal(getQulSelection(pickers).count,2); assert.equal(getQulSelection(pickers).ready,false);
 pickers[2]=[font]; assert.deepEqual(getQulSelection(pickers),{files:[layout,script,font],count:3,ready:true});
 pickers[0]=[{name:'taj-indopak-16-lines.db.zip'}]; assert.equal(getQulSelection(pickers).files[1],script); assert.equal(getQulSelection(pickers).files[2],font);
});

test('reject JSON ZIP with clear SQLite guidance before install',()=>{
 const json={name:'indopak-nastaleeq.json.zip'};
 const selection=getQulSelection([[layout],[json],[font]]);
 assert.equal(selection.count,3);assert.equal(selection.ready,false);assert.match(selection.error,/indopak-nastaleeq\.db\.zip/);
 assert.equal(getQulSelection([[layout],[script],[font]]).ready,true);
});
