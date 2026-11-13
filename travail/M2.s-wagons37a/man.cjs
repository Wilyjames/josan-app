const fs=require("fs");const F="supabase/baseline/manifest-abweichungen.json";let txt=fs.readFileSync(F,"utf8");
const t=JSON.parse(fs.readFileSync(process.argv[2]));
const v3=t.ausstehend["20261112431500"].filter(e=>!/fuhrpark_fs_rechte_ergaenzen/.test(e));
const blk=JSON.stringify({"20261113431500":v3},null,2).split("\n").slice(1,-1).map(l=>"  "+l).join("\n")+",\n";
const i=txt.indexOf("\"ausstehend\": {");const j=txt.indexOf("\n",txt.indexOf("\"_zweck\"",i))+1;
txt=txt.slice(0,j)+blk+txt.slice(j);const r=JSON.parse(txt);console.log(Object.keys(r.ausstehend).length,v3.length);fs.writeFileSync(F,txt);
