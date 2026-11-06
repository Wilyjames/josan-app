import fs from "node:fs"; import { execSync } from "node:child_process";
process.chdir(process.argv[2]);
const M = [
 ["N1 porte sans rendu de R", "src/lib/storage.js", ".catch((f)=>{h2bisHaltZurueck(key,h2bisVor);throw f;})", "", "src/__tests__/h2bis/zz-sonde-porte-lignes.test.js"],
 ["N1b porte sans rendu de R (bancs du lot)", "src/lib/storage.js", ".catch((f)=>{h2bisHaltZurueck(key,h2bisVor);throw f;})", "", "src/__tests__/h2bis/h2bis-*.test.js"],
 ["N2 ohneGeste sans rendu de R", "src/lib/storage.js", "ausstandErledigt(key,json,\"ohne_geste_raus\");h2bisHaltZurueck(key,h2bisVor);", "ausstandErledigt(key,json,\"ohne_geste_raus\");", "src/__tests__/h2bis/h2bis-2-kollision-retenue.test.js"],
 ["N3 exemption schleife retiree", "src/lib/storage.js", "if(e&&(e.entschieden||e.grund===\"bestaetigt\"))return false;", "", "src/__tests__/h2bis/h2bis-5-schleife.test.js"],
 ["N4 journal vorab toujours ecrit", "src/lib/storage.js", "if(vorab){if(!vor||vor.json!==neu.json||FILE_VORAB.get(key)===neu.json)FILE_VORAB.set(key,neu.json);return;}", "if(vorab){fileJournal(\"eingereiht\",key,neu);return;}", "src/__tests__/h2bis/h2bis-3-file-journal.test.js"],
 ["N5 journal: eingereiht jamais ecrit apres vorab", "src/lib/storage.js", "if(FILE_VORAB.get(key)===neu.json){FILE_VORAB.delete(key);fileJournal(\"eingereiht\",key,neu);return;}", "if(FILE_VORAB.get(key)===neu.json){FILE_VORAB.delete(key);return;}", "src/__tests__/h2bis/h2bis-3-file-journal.test.js"],
 ["N6 bouton sur toutes les lignes", "src/modules/diagnose/warteschlange.js", "wiederherstellbar: i === l.length - 1", "wiederherstellbar: true", "src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js"],
];
for (const [n, f, a, b, t] of M) {
  const s = fs.readFileSync(f, "utf8"); const c = s.split(a).length - 1;
  if (c !== 1) { console.log(n, "ANCRE", c); continue; }
  fs.writeFileSync(f, s.replace(a, b));
  let out = ""; try { out = execSync(`timeout 300 npx vitest run ${t} 2>&1`, { encoding: "utf8" }); } catch (e) { out = e.stdout || ""; }
  fs.writeFileSync(f, s);
  const m = out.match(/^\s+Tests\s{2,}(.*)$/m); console.log(n, "=>", /failed/.test(m ? m[1] : "") ? "TUE" : "SURVIT", m ? m[1].trim() : out.slice(-300));
}
