// Rebuild js/names.js (search index) from the pattern list in lab.html:  node tools/build_names.js
const fs=require('fs'),p=require('path').join(__dirname,'..'),t=fs.readFileSync(p+'/lab.html','utf8');
const s=t.slice(t.lastIndexOf('<script>{')+9,t.indexOf('/* ---------- page ---------- */'));
const PA=new Function(s+';return PA')();
fs.writeFileSync(p+'/js/names.js','const NAMES='+JSON.stringify(PA.map(x=>[x.id,x.n,x.g])).replace(/\],\[/g,'],\n[')+';\n');console.log(PA.length,'patterns');
