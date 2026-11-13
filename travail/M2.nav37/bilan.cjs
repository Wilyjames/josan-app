const r=require(require('path').resolve(process.argv[2]));
const f=r.testResults; const bad=f.filter(t=>t.status!=="passed");
console.log(`fichiers ${f.length} verts ${f.length-bad.length} rouges ${bad.length} | tests ${r.numPassedTests}/${r.numTotalTests} échecs ${r.numFailedTests} ignorés ${r.numPendingTests+r.numTodoTests}`);
for(const t of bad){console.log("ROUGE",t.name.replace(/^.*\/wt\/[^/]+\//,""));for(const a of t.assertionResults.filter(a=>a.status==="failed"))console.log("   -",a.fullName.slice(0,140),"|",(a.failureMessages[0]||"").split("\n")[0].slice(0,200));if(!t.assertionResults.length)console.log("   -",(t.message||"").slice(0,300));}
