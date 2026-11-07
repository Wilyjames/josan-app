import {execSync} from 'child_process';
for (const f of ['ANKER-LECTEUR-K7.json','ANKER-LECTEUR-KONTROLLE.json','ANKER-LECTEUR-V3.json']) {
  const p='docs/AUTOPILOT/VT2609/LAUF-4/'+f;
  const a=JSON.parse(execSync(`git show 39f14f7cc:${p}`,{maxBuffer:1e9}));
  const b=JSON.parse(execSync(`git show HEAD:${p}`,{maxBuffer:1e9}));
  const A=a.decisions, B=b.decisions;
  for (const k of Object.keys(B)) { if (JSON.stringify(A[k])===JSON.stringify(B[k])) continue;
    const anc=(B[k]&&B[k].anker)||[k]; const m=(B[k].motif||'').match(/\(([^)]*\.jsx?:\d+)\)/);
    let hit=''; for (const n of anc){ try{hit+=execSync(`git grep -n -F '"${n}"' HEAD -- src ':!src/__tests__' ':!src/diagnose'`).toString().split('\n')[0].slice(5,90);}catch{hit+='ABSENT('+n+')';} }
    console.log(f.slice(14,-5).padEnd(9), k, (A[k]||{}).proposition,'->',B[k].proposition,'|',hit);
  }
}
