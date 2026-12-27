import fs from 'fs'; const src = ['core.js','p1.js','p2.js','p3.js','p4.js','p5.js','map.js'].filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n'); fs.writeFileSync('/tmp/nn/bank.mjs', src);
const B = await import('/tmp/nn/bank.mjs?'+Date.now()); const bad={}, add=(k,...m)=>{(bad[k]=bad[k]||[]).push(m.join(' | '))}; const uni={};
for (const id in B.G) for (let i=0;i<(+process.argv[2]||300);i++) { let L=i%2?'ar':'en',x; try { x=B.build(id,L); } catch(e) { add(id,'throws',e&&e.message||e); break; }
  const all=x.text+' '+x.ans+' '+x.steps.flat().join(' ')+' '+(x.opts||[]).join(' ')+(x.tr||[]).map(t=>t[L==='ar'?2:1]).join(' ');
  if (/undefined|NaN|Infinity|\[object|\+ −|− −\d|\+ \+/.test(all)) add(id,'text',all.slice(0,260)); if (((x.text.match(/\$/g)||[]).length)%2 || (x.steps.some(s=>((s[1].match(/\$/g)||[]).length+(s[0].match(/\$/g)||[]).length)%2))) add(id,'$',x.text);
  if (L==='ar' && /[A-Za-z]{4,}/.test(x.text.replace(/\$[^$]*\$/g,''))) add(id,'english in arabic',x.text); if (L==='en' && /[\u0600-\u06FF]/.test(all)) add(id,'arabic in english',all.slice(0,200));
  if (x.ch) { if (new Set(x.opts).size<x.opts.length) add(id,'same choices',x.opts.join(' / ')); if(!B.mark(x,x.right).ok) add(id,'choice'); (uni[id]=uni[id]||new Set()).add(x.text+x.ans); continue; }
  // the answer as a student would type it
  const type = x.v!==undefined ? String(x.dp!==undefined?+x.v.toFixed(x.dp):x.sf?+x.v.toPrecision(x.sf):x.v) : x.set ? x.set.map(v=>x.dp!==undefined?v.toFixed(x.dp):v).join(', ') : x.pt ? '('+x.pt.map(v=>x.dp!==undefined?v.toFixed(x.dp):v).join(', ')+')' : x.iq ? 'x'+x.iq[0]+x.iq[1] : null;
  const r = type!==null ? B.mark(x,type) : null; if (type!==null && !(r&&r.ok)) add(id,'own answer',type,x.text);
  // the written answer, read back
  const back=x.ans.replace(/\$/g,'').replace(/\[([^\[\]]*)\/\/([^\[\]]*)\]/g,'(($1)/($2))').replace(/\[([^\[\]]*)\/\/([^\[\]]*)\]/g,'(($1)/($2))').replace(/√\{([^{}]*)\}/g,'√($1)').replace(/\{/g,'(').replace(/\}/g,')').replace(/\u2009/g,'').replace(/^[a-z] = (?=[^,]*$)/,'');
  if (x.ex) { const q=B.mark(x,back); if(!(q&&q.ok)) add(id,'written answer',back,x.ex,JSON.stringify(q)); }
  else if (x.v!==undefined && !x.a) { const q=B.mark(x,back); if(!(q&&q.ok)) add(id,'written number',back); }
  else if (x.v!==undefined) { const q=B.mark(x,back); if(!(q&&q.ok)) add(id,'written value',back,x.v); }
  for (const [w,e,a] of x.tr||[]) { if(!e||!a) add(id,'trap text'); if (isFinite(w)&&Math.abs(w-x.v)>3*B.tolOf(x,x.v)) { const q=B.mark(x,String(w)); if(q&&q.ok) add(id,'trap ok',w,x.v); } }
  (uni[id]=uni[id]||new Set()).add(x.text);
}
console.log(Object.keys(B.G).length,'makers; with problems',Object.keys(bad).length); for (const k in bad) console.log(k,bad[k].length,bad[k][0].slice(0,300)); console.log('few different:',Object.entries(uni).filter(([,s])=>s.size<Math.min(12,(+process.argv[2]||300)/3)).map(([k,s])=>k+' '+s.size).join(', '));
if (B.check) B.check();
