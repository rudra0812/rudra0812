const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const route=vm.runInNewContext(fs.readFileSync('Code.gs','utf8')+';route');
const rows=[],agents=['A','B'],msg={source:'Form',event:'1',phone:'050 000 0000',listing:'L1'};
const run=(x={},ms=0)=>route(rows,{...msg,...x},agents,new Date(ms));
rows.push(run());a.equal(rows[0][4],'A');a.equal(run(),null);
rows.push(run({event:'2',phone:'+971500000000'}));a.equal(rows[1][5],'Repeat');a.equal(rows[1][4],'A');
a.equal(run({event:'3',listing:'L2'})[4],'B');a.equal(run({event:'4'},86400000)[5],'New');
a.throws(()=>run({phone:'abc'}));a.equal(run({source:'other'})[5],'Repeat');console.log('8 checks passed');
