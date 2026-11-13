const r=require(process.argv[2]);const root=process.argv[3]||'';
console.log(`# ${r.numPassedTests} verts, ${r.numFailedTests} rouges, ${r.numPendingTests} sautés, fichiers ${r.numTotalTestSuites}`);
for(const s of r.testResults){const f=s.name.replace(root+'/','');const bad=s.assertionResults.filter(a=>a.status==='failed');
 if(bad.length||s.status==='failed') console.log(f+'\t'+bad.length+'\t'+(bad[0]?bad[0].title.slice(0,80):(s.message||'').split('\n')[0].slice(0,120)));}
