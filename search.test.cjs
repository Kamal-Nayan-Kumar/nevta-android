const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { rows, searchRows, isExactMatch, lookup } = vm.runInNewContext(
  ['data.js','search.js'].map(f => fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+
  '\n;({rows,searchRows,isExactMatch,lookup})'
);
const ids = q => Array.from(searchRows(rows,q),r=>r.id).sort();
const expectIds = (q,...expected) => assert.deepEqual(ids(q), expected.sort(),q);
for(const r of rows) {
  assert.ok(searchRows(rows,r.name).includes(r), r.id);
  assert.ok(searchRows(rows,r.name+' '+r.village+' '+r.year).includes(r), r.id);
}
if (!fs.existsSync(__dirname+'/upload')) {
expectIds('उजाला नगर वाले आरव सिंह जी का नेवता कितना है?', '2024-1','2025-1');
expectIds('आरव सिंह केतना देले बा', '2024-1','2025-1');
expectIds('Aarav Singh Ujala Nagar ka neota kitna hai','2024-1','2025-1');
expectIds('आरव सिंग', '2024-1', '2025-1');
expectIds('इशान', '2024-4','2025-2');
expectIds('काव्या सिंह आदर्शपुर','2024-2','2024-3');
expectIds('नील मेहरा','2024-5');
expectIds('अनिका मेहरा नगर', '2024-6','2025-5');
expectIds('२०२५ में उजाला नगर के आरव सिंह ने क्या दिया', '2025-1');
expectIds('रूही सेन','2025-3','2025-4');
expectIds('आरव सिंह 2022');
expectIds('कितना नेवता है');
expectIds('अनजान व्यक्ति सिंह');
const conflict = lookup(rows,['आरव सिंह नीलपुर']);
assert.equal(conflict.auto, false);
assert.equal(conflict.mode, 'suggest');
assert.ok(lookup(rows,['गलत आवाज','आरव सिंह']).best.includes(rows[0]));
assert.equal(lookup(rows,['Aaravv Singh 2024']).auto, false);
assert.equal(lookup(rows,['आरव सिंह']).best.length, 2);
assert.equal(lookup(rows,['आरव सिंह 2024']).best[0].gifts,'पुस्तक');
assert.ok(isExactMatch(rows[0],'आरव सिंह का नेवता'));
assert.ok(!isExactMatch(rows[0],'आरब'));
assert.ok(!isExactMatch(rows[0],'उजाला नगर'));
assert.ok(!isExactMatch(rows[0],'आरव'));
console.log('Verified all '+rows.length+' rows by name and by name + village + year, plus voice, Roman, ambiguity and negative cases.');
expectIds('दादी की पुण्यतिथि में आरव सिंह ने क्या दिया','2024-1');
expectIds('दादा जी की पुण्य तिथि पर आरव सिंह का नेवता','2025-1');
expectIds('Dadi ka Aarav Singh','2024-1');
expectIds('Dada ji Aarav Singh','2025-1');
}
