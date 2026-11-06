import fs from "node:fs"; import { execSync } from "node:child_process";
const W = process.argv[2]; process.chdir(W);
const M = [
 ["M1 basis sans plattePruefen", "src/lib/storage.js", "if(basisCache&&!plattePruefen(AUSSTAND_BASIS_KEY,basisRoh,basisAufPlatte))return basisCache;", "if(basisCache)return basisCache;", "src/__tests__/h2bis/h2bis-1-basis-zwei-tabs.test.js"],
 ["M2 R pas rendue", "src/lib/storage.js", "function h2bisHaltZurueck(key,vor){\n  if(!vor)return;", "function h2bisHaltZurueck(key,vor){\n  return;", "src/__tests__/h2bis/h2bis-2-kollision-retenue.test.js"],
 ["M3 retenues vides", "src/lib/storage.js", "function fileRetenues(){try{", "function fileRetenues(){return[];try{", "src/__tests__/h2bis/h2bis-3-file-journal.test.js"],
 ["M4 compte en clair", "src/lib/storage.js", "function fileKontoHash(k){return k?\"k-\"+h2bisHash(\"josan-konto:\"+k):null;}", "function fileKontoHash(k){return k||null;}", "src/__tests__/h2bis/h2bis-3-file-journal.test.js"],
 ["M5 borne 64 Kio", "src/lib/storage.js", "const SPUR_DETAILS_GRENZE=60*1024;", "const SPUR_DETAILS_GRENZE=64*1024;", "src/__tests__/h2bis/h2bis-4-spur-gross.test.js"],
 ["M6 borne 6", "src/lib/storage.js", "z.n>=SCHLEIFE_MAX", "z.n>SCHLEIFE_MAX", "src/__tests__/h2bis/h2bis-5-schleife.test.js"],
 ["M7 compte le reseau", "src/lib/storage.js", "try{const r=await zusammenfuehrenUndSenden(key,eintrag,serverStand);schleifeZaehlen(key,eintrag);return r;}", "try{schleifeZaehlen(key,eintrag);const r=await zusammenfuehrenUndSenden(key,eintrag,serverStand);return r;}", "src/__tests__/h2bis/h2bis-5-schleife.test.js"],
 ["M8 export avec valeur", "src/modules/diagnose/warteschlange.js", "grund: motiv(e.grund || \"netz\", e.geparkt && e.geparkt.ursache), groesse: groesse(e.json) });", "grund: motiv(e.grund || \"netz\", e.geparkt && e.geparkt.ursache), groesse: groesse(e.json), json: e.json });", "src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js"],
 ["M9 versionVergessen garde leseOhneVersion", "src/lib/storage.js", "zuletztBekannt.delete(key);leseOhneVersion.delete(key);}", "zuletztBekannt.delete(key);}", "src/lib/__tests__/sim5-conf2-eine-gefallene-lesung-schreibt-nicht-blind.test.js"],
 ["M10 sortie non journalisee", "src/lib/storage.js", "basisVergessen(key);fileJournal(art,key,o[key]);", "basisVergessen(key);", "src/__tests__/h2bis/h2bis-3-file-journal.test.js"],
 ["M11 rejeu sans Senden", "src/modules/diagnose/warteschlange.js", "const s = await storage.ausstandSenden();", "const s = null;", "src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js"],
 ["M12 schleife sans parking (rend offen)", "src/lib/storage.js", "return zurEntscheidungParken(key,eintrag,\"schleife\");}", "return\"offen\";}", "src/__tests__/h2bis/h2bis-5-schleife.test.js"],
 ["M13 coupe garde les valeurs", "src/lib/storage.js", "ueberschrieben:u.map((k)=>({pfad:String(k&&k.pfad!=null?k.pfad:\"\").slice(0,512)}))", "ueberschrieben:u.map((k)=>({...k,pfad:String(k&&k.pfad!=null?k.pfad:\"\").slice(0,512)}))", "src/__tests__/h2bis/h2bis-4-spur-gross.test.js"],
];
for (const [n, f, a, b, t] of M) {
  const s = fs.readFileSync(f, "utf8"); const c = s.split(a).length - 1;
  if (c !== 1) { console.log(n, "ANCRE INTROUVABLE", c); continue; }
  fs.writeFileSync(f, s.replace(a, b));
  let out = ""; try { out = execSync(`timeout 300 npx vitest run ${t} 2>&1`, { encoding: "utf8" }); } catch (e) { out = e.stdout || ""; }
  fs.writeFileSync(f, s);
  const m = out.match(/^\s+Tests\s{2,}(.*)$/m); console.log(n, "=>", /failed/.test(m ? m[1] : "") ? "TUE" : "SURVIT", m ? m[1].trim() : out.slice(-300));
}
