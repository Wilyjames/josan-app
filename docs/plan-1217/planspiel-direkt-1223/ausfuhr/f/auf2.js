const r = (await DB.query("select ablauf, status, stufe, count(*)::int n from zwilling_auftraege group by 1,2,3 order by 4 desc")).rows;
const p = JSON.parse(FS.readFileSync(S + "/final/echt/app/pult.json", "utf8")); p.auftraege.ablaufStatus = r; FS.writeFileSync(S + "/final/echt/app/pult.json", JSON.stringify(p)); return r;
