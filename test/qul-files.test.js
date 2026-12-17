import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyQulFiles} from '../src/qul-files.js';
const layout={name:'taj-indopak-16-lines.db(1).zip'}, script={name:'indopak-nastaleeq.db.zip'}, font={name:'font.ttf.zip'};
test('detect original archives in any order',()=>assert.deepEqual(classifyQulFiles([font,script,layout]),[layout,script,font]));
test('reject missing, duplicate and unknown files',()=>{
 assert.throws(()=>classifyQulFiles([layout,script]),/all three/);
 assert.throws(()=>classifyQulFiles([layout,layout,script,font]),/only one/);
 assert.throws(()=>classifyQulFiles([layout,script,{name:'wrong.zip'}]),/Unrecognized/);
});
