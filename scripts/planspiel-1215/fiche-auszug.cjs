// Planspiel 1215 · O7 Fiches — relevé figé des éléments de la maquette validée (V23), pour lesen/fiche.js.
// Usage : git fetch origin reprise/planspiel-maquette-1215 && mkdir -p <dossier> && git archive FETCH_HEAD docs/planspiel-1215 | tar -x -C <dossier>
//         NODE_PATH=$(npm root -g) node scripts/planspiel-1215/fiche-auszug.cjs <dossier>/docs/planspiel-1215/veroeffentlicht [<verboten-1215.json>]
//         (le 2e argument : la liste des motifs « maquette ≠ prod » de H1, docs/planspiel-1215/audit/verboten-1215.json sur la branche
//          maquette ; ses motifs sont retirés du relevé et gardés dans fiche.gen.json#verboten pour la garde à la lecture)
// Lecture seule : ouvre la page publiée en local (Chromium), lit PL.info / PL.heim / PL.bezug de chaque élément, et le registre
// element-motor.json. Écrit :
//   · src/modules/planspiel1215/lesen/fiche.gen.json            (le texte de chaque élément : nom, phrase, faits, technique, liens),
//     NETTOYÉ par lesen/ficheSaeubern.js : aucun chiffre ni aucune phrase de l'Übungswelt (un fait qui compte → « nicht gelesen »)
//   · src/modules/planspiel1215/lesen/__tests__/fixtures/maquette-v23-fiche.json (les chiffres que la maquette affiche, pour le contre-calcul)
// Aucun réseau hors localhost, aucune écriture ailleurs. Ne pas éditer les fichiers produits à la main.
// Sans lookbehind (C2-PATCH-BLOQUANT-M, 19.12.2026) : fiche.gen.json#verboten est compilé dans le navigateur
// (ficheSaeubern.js#verbotenSetzen) ; un « (?<!X) » y serait ignoré en silence sur iOS < 16.4. Chaque motif passe par
// ./ohne-lookbehind.cjs (égal pour .test). Le relevé, lui, est filtré par les motifs d'origine (Node), même verdict.
// Étape seule, sans la maquette : node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten docs/planspiel-1215/audit/verboten-1215.json
//   (réécrit SEULEMENT le champ « verboten » de fiche.gen.json ; le reste du fichier à l'octet).
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const D = path.resolve(process.argv[2] || ""), WURZEL = path.resolve(__dirname, "../..");
const GEN = path.join(WURZEL, "src/modules/planspiel1215/lesen/fiche.gen.json");
const FIX = path.join(WURZEL, "src/modules/planspiel1215/lesen/__tests__/fixtures/maquette-v23-fiche.json");
const { ohneLookbehindMuster } = require("./ohne-lookbehind.cjs");
const verbotenLesen = (datei) => JSON.parse(fs.readFileSync(path.resolve(datei), "utf8")).eintraege.map((e) => e.muster);
if (process.argv[2] === "--nur-verboten") {
  const alt = fs.readFileSync(GEN, "utf8"), gen = JSON.parse(alt);
  gen.verboten = verbotenLesen(process.argv[3] || path.join(WURZEL, "docs/planspiel-1215/audit/verboten-1215.json")).map(ohneLookbehindMuster);
  const neu = `${JSON.stringify(gen)}\n`;
  if (neu !== alt) fs.writeFileSync(GEN, neu);
  console.log("verboten", gen.verboten.length, neu === alt ? "· inchangé" : "· réécrit");
  process.exit(0);
}
if (!fs.existsSync(path.join(D, "index.html"))) { console.error("Dossier de la maquette publiée introuvable :", D); process.exit(1); }
const TYP = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css" };
const srv = http.createServer((q, r) => { const p = path.join(D, decodeURIComponent(q.url.split("?")[0]).replace(/^\/$/, "/index.html")); if (!p.startsWith(D)) { r.writeHead(403); r.end(); return; } fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYP[path.extname(p)] || "application/octet-stream" }); r.end(b); }); });
srv.listen(0, "127.0.0.1", async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction(() => window.PL && PL.ids && PL.ids().length > 100, null, { timeout: 60000 });
  const aus = await pg.evaluate(() => {
    const el = {};
    for (const id of PL.ids()) {
      const i = PL.info(id); if (!i) continue; const o = PL.ORT.get(id);
      el[id] = { name: i.name, kurz: i.kurz || "", satz: i.satz || "", gruppe: i.gruppe, typ: i.typ || null, ort: !!i.ort, fakten: i.fakten, technik: i.technik,
        schluessel: i.schluessel || null, programmiert: i.programmiert, lohn: !!i.lohn, wer: i.wer || null, heim: PL.heim(id), bezug: PL.bezug(id),
        oeffnen: i.oeffnen ? i.oeffnen.label || null : null, p: (o && o.p) || null, n: (o && o.n) || null, key: (o && o.key) || null };
    }
    const prof = {}; for (const p of PL.PROFILE) { const x = PL.profil(p); prof[p] = { name: x.name, bahnhoefe: x.bahnhoefe, ablaeufe: x.ablaeufe, schritte: x.schritte.length, signale: x.signale.map((s) => s.typ), vertretung: x.vertretung || null }; }
    const abl = {}; for (const a of PL.A.ablaeufe()) abl[a.id] = { name: PL.ablaufName(a.id), schritte: a.schritte.length, weg: PL.ablaufWeg(a).map((w) => w.p || null) };
    const sig = {}; for (const id of Object.keys(el)) if (id.startsWith("sig.")) sig[id.slice(4)] = PL.signalName(id.slice(4));
    const kat = PL.kat().map((z) => ({ id: z.id, wer: (z.v || []).map((p) => (p === "cockpit" ? "chefin" : p)).filter((p, n, l) => l.indexOf(p) === n && PL.ORT.has(`prof.${p}`)), kanal: PL.kanalVon(z).name }));
    return { el, prof, abl, sig, kat, anzahl: { ids: PL.ids().length, orte: PL.ORT.size, zeilen: PL.kat().length } };
  });
  await b.close(); srv.close();
  const VERB = process.argv[3] ? verbotenLesen(process.argv[3]) : [];
  const { elementSaeubern, verbotenSetzen } = await import(path.join(WURZEL, "src/modules/planspiel1215/lesen/ficheSaeubern.js"));
  verbotenSetzen(VERB);
  const reg = JSON.parse(fs.readFileSync(path.join(D, "element-motor.json"), "utf8")).elemente;
  const elemente = {};
  for (const id of [...new Set([...Object.keys(aus.el), ...Object.keys(reg)])].sort()) {
    const e = aus.el[id] || null, r = reg[id] || null;
    elemente[id] = e ? { ...elementSaeubern(e), motor: r } : { name: null, satz: "", gruppe: null, fakten: [], technik: [], bezug: [], heim: null, lohn: false, programmiert: true, motor: r, nurRegister: true };
  }
  fs.writeFileSync(GEN, `${JSON.stringify({ _quelle: "scripts/planspiel-1215/fiche-auszug.cjs — maquette V23 (reprise/planspiel-maquette-1215), relevé PL.info + element-motor.json ; ne pas éditer à la main", anzahl: { ...aus.anzahl, register: Object.keys(reg).length, elemente: Object.keys(elemente).length }, verboten: VERB.map(ohneLookbehindMuster), elemente })}\n`);
  fs.writeFileSync(FIX, `${JSON.stringify({ _quelle: "scripts/planspiel-1215/fiche-auszug.cjs — ce que la maquette V23 affiche (contre-calcul)", prof: aus.prof, abl: aus.abl, sig: aus.sig, kat: aus.kat })}\n`);
  console.log("éléments", Object.keys(elemente).length, "dont lieux", aus.anzahl.orte, "· registre", Object.keys(reg).length, "· lignes", aus.anzahl.zeilen);
});
