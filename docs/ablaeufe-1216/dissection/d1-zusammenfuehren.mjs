// DISSECTION-1 · assemble les parts (d1-teile/*.json) en D1.json.
// Usage : node docs/ablaeufe-1216/dissection/d1-zusammenfuehren.mjs
// D1.md est rédigé à part (d1-md.mjs) à partir de D1.json.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TEILE } from "./d1-teil-pruefen.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REIHE = Object.keys(TEILE);
const teile = readdirSync(path.join(HIER, "d1-teile")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(path.join(HIER, "d1-teile", f), "utf8")))
  .sort((a, b) => REIHE.indexOf(a.teil) - REIHE.indexOf(b.teil));

const gestes = [], ablaeufe = [], techniques = [], nonEcritures = [], ecrans = [], doutes = [];
const ids = new Map();
for (const t of teile) {
  for (const g of t.gestes || []) {
    if (ids.has(g.id)) { doutes.push(`id ${g.id} en double (${ids.get(g.id)} et ${t.teil}) — fusionné`); const alt = gestes.find((x) => x.id === g.id); alt.appels = [...new Set([...alt.appels, ...g.appels])]; alt.signaux = [...(alt.signaux || []), ...(g.signaux || [])]; continue; }
    ids.set(g.id, t.teil); gestes.push({ ...g, teil: t.teil });
  }
  for (const a of t.ablaeufe || []) ablaeufe.push({ ...a, teil: t.teil });
  for (const x of t.techniques || []) techniques.push({ ...x, teil: t.teil });
  for (const x of t.nonEcritures || []) nonEcritures.push({ ...x, teil: t.teil });
  for (const x of t.ecrans || []) ecrans.push({ ...x, teil: t.teil });
  for (const x of t.doutes || []) doutes.push(`[${t.teil}] ${x}`);
}
// ------------------------------------------------------------
//  LECTURE INTÉGRALE (d1-lecture/*.json) : les écritures que la relecture
//  ligne à ligne a trouvées et que la dissection n'avait pas citées
//  deviennent des gestes (ou des techniques), chacun dans un Ablauf.
// ------------------------------------------------------------
const bugs = [];
let lose = [];
try { lose = readdirSync(path.join(HIER, "d1-lecture")).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(path.join(HIER, "d1-lecture", f), "utf8"))); } catch { /* pas encore de lecture */ }
const zitiert = () => { const s = new Set(); for (const g of gestes) { for (const a of g.appels || []) s.add(a); for (const x of g.signaux || []) if (x.ou) s.add(x.ou); } for (const t of [...techniques, ...nonEcritures]) for (const a of t.appels || []) s.add(a); return s; };
const schonDa = zitiert();
let nNeu = 0, nTech = 0; const neuGesehen = new Set();
for (const l of lose) {
  for (const b of l.bugs || []) bugs.push({ lot: l.lot, text: String(b) });
  for (const m of l.manques || []) {
    const p = m.proposition || {};
    if (/^lohn\./.test(String(p.id || "")) && !schonDa.has(m.ort)) { schonDa.add(m.ort); nonEcritures.push({ appels: [m.ort], raison: "paie — hors dissection (ABL garde les titres existants)", teil: "lecture" }); continue; }
    if (!m || !m.ort || schonDa.has(m.ort) || neuGesehen.has(m.ort + "|" + p.id)) continue;   // une ligne déjà citée n'est pas « manquée » ; une même ligne peut porter plusieurs gestes nouveaux
    neuGesehen.add(m.ort + "|" + p.id);
    const ausloeser = /^geste:/.test(String(p.declencheur || "")) ? String(p.declencheur).slice(6).trim() : null;   // une cascade déclenchée par un geste est un pas MÉTIER suivant, pas une technique
    if (p.technique && !ausloeser) { techniques.push({ id: p.id || `lecture.${l.lot}.${nTech}`, appels: [m.ort], raison: `${p.titre_de || m.ecrit} (relecture intégrale, lot ${l.lot})`, teil: "lecture" }); nTech++; continue; }
    const alt = gestes.find((g) => g.id === p.id);
    if (alt) { alt.appels = [...new Set([...alt.appels, m.ort])]; continue; }
    gestes.push({ id: p.id, titre_de: p.titre_de, appels: [m.ort], ecrit: [{ art: String(m.ecrit || "").split(":")[0] || "kv", cible: String(m.ecrit || "").split(":").slice(1).join(":") || m.ecrit }],
      ecran: m.ecran, bouton: m.bouton ?? null, declencheur: p.declencheur || "clic", suivants: [], profil: m.profil, droit: m.droit, peutAussi: m.peutAussi || [],
      signaux: [], doutes: `trouvé à la relecture intégrale (lot ${l.lot}) — écriture absente de la première dissection`, teil: "lecture" });
    const ag = ausloeser && gestes.find((g) => g.id === ausloeser);
    if (ag) ag.suivants = [...new Set([...(ag.suivants || []), p.id])];
    const aa = ausloeser && ablaeufe.find((a) => (a.schritte || []).some((x) => x.geste === ausloeser));
    if (aa && aa.schritte[0].profil === m.profil) aa.schritte.push({ geste: p.id, profil: m.profil, ecran: m.ecran });
    else { ablaeufe.push({ id: `D1.${p.id}`, titre_de: p.titre_de, schritte: [{ geste: p.id, profil: m.profil, ecran: m.ecran }], weiter: [], teil: "lecture" }); if (aa) aa.weiter = [...new Set([...(aa.weiter || []), `D1.${p.id}`])]; }
    nNeu++;
  }
}
if (lose.length) doutes.push(`[coordinatrice] Relecture intégrale : ${lose.length} lots ; ${nNeu} gestes et ${nTech} techniques ajoutés pour des écritures que la première dissection n'avait pas citées (teil « lecture »).`);

// ------------------------------------------------------------
//  ABGLEICH — relecture de la coordinatrice, appliquée à l'assemblage
//  (les parts restent telles que les agents les ont rendues).
// ------------------------------------------------------------
// ① lignes citées à tort (numéros hors fichier ou sur un commentaire) → la
//    ligne réelle de l'appel, relue dans le code.
const ORT = {
  "src/modules/bestaetigung/components/AblehnungKorrigieren.jsx:245": "src/modules/bestaetigung/components/AblehnungKorrigieren.jsx:63",
  "src/modules/bestaetigung/hooks.js:131": "src/modules/bestaetigung/hooks.js:108",
  "src/modules/bestaetigung/hooks.js:168": "src/modules/bestaetigung/hooks.js:139",
  "src/modules/abwesenheit/wirkung.js:260": "src/modules/abwesenheit/wirkung.js:261",
  "src/modules/maTeamB1/useTeamMaChats.js:216": "src/modules/maTeamB1/useTeamMaChats.js:85",
  "src/modules/maB3/TankNachtraeglich.jsx:232": "src/modules/maB3/TankNachtraeglich.jsx:115",
  "src/modules/maB3/TankNachtraeglich.jsx:239": "src/modules/maB3/TankNachtraeglich.jsx:122",
  "src/modules/maB3/TankNachtraeglich.jsx:245": "src/modules/maB3/TankNachtraeglich.jsx:128",
  "src/modules/maTeamB1/useTeamFuerDich.js:104": "src/modules/maTeamB1/useTeamFuerDich.js:31",
  "src/modules/maTeamB1/useTeamFuerDich.js:146": "src/modules/maTeamB1/useTeamFuerDich.js:31",
  "src/modules/maTeamB1/useTeamFuerDich.js:113": "src/modules/maTeamB1/useTeamFuerDich.js:40",
  "src/modules/maTeamB1/useTeamFuerDich.js:152": "src/modules/maTeamB1/useTeamFuerDich.js:40",
  "src/modules/maTeamB1/useTeamFuerDich.js:114": "src/modules/maTeamB1/useTeamFuerDich.js:41",
  "src/modules/maTeamB1/useTeamFuerDich.js:156": "src/modules/maTeamB1/useTeamFuerDich.js:41",
  "src/modules/maTeamB1/useTeamFuerDich.js:115": "src/modules/maTeamB1/useTeamFuerDich.js:42",
  "src/modules/maTeamB1/useTeamFuerDich.js:159": "src/modules/maTeamB1/useTeamFuerDich.js:42",
  "src/modules/maTeamB2/useMaGruppe.js:188": "src/modules/maTeamB2/useMaGruppe.js:24",
  "src/modules/maTeamB2/useMaGruppe.js:221": "src/modules/maTeamB2/useMaGruppe.js:57",
  "src/modules/maTeamB2/useMaGruppe.js:203": "src/modules/maTeamB2/useMaGruppe.js:39",
  "src/modules/maTeamB1/teamEntwurf.js:61": "src/modules/maTeamB1/teamEntwurf.js:20",
  "src/modules/maTeamB1/teamPush.js:150": "src/modules/maTeamB1/teamPush.js:31",
};
const ort = (a) => ORT[a] || a;
for (const g of gestes) { g.appels = [...new Set((g.appels || []).map(ort))]; for (const s of g.signaux || []) if (s.ou) s.ou = ort(s.ou); }
for (const t of [...techniques, ...nonEcritures]) t.appels = [...new Set((t.appels || []).map(ort))];
// ② droits cités sans chemin complet ou sans ligne.
const DROIT = {
  "app.kontoInfoSpeichern": "supabase/migrations/20261111111500_lot_l_dispoprofile_fremde_eintraege_fest.sql:7 (app_state_eigen_schreiben : chacun son entrée de state:dispoprofiles) — ouvert à tout profil Dispo",
  "koordination.aufgabeEskalationMelden": "src/modules/notifications/waechterTor.js:44 (waechterTor : sentinelle, aucun droit métier explicite)",
};
for (const g of gestes) {
  if (DROIT[g.id]) g.droit = DROIT[g.id];
  g.droit = String(g.droit || "").replace(/(^|[\s(;,])App\.jsx:/g, "$1src/legacy/App.jsx:");
}
// ②b PAIE (ordre REPRISE 16.12) : la branche « Ist-Zeit nach Monatsabschluss »
//    (MaPlan.jsx:171, cloche lohn_klaerung) reste hors dissection, comme dans la part mab.
for (const id of ["ma.istKorrekturNachAbschluss"]) {
  const i = gestes.findIndex((g) => g.id === id); if (i < 0) continue;
  const g = gestes.splice(i, 1)[0];
  nonEcritures.push({ appels: [...new Set([...(g.appels || []), ...(g.signaux || []).map((x) => x.ou).filter(Boolean)])], raison: "paie — hors dissection (Ist-Zeit nach Monatsabschluss → dispo:lohn, lohn_klaerung) ; ABL garde les titres existants", teil: g.teil });
  for (const a of ablaeufe) a.schritte = (a.schritte || []).filter((x) => x.geste !== id);
  for (const x of gestes) x.suivants = (x.suivants || []).filter((y) => y !== id);
}
for (let i = ablaeufe.length - 1; i >= 0; i--) if (!(ablaeufe[i].schritte || []).length) { const weg = ablaeufe.splice(i, 1)[0].id; for (const a of ablaeufe) a.weiter = (a.weiter || []).filter((w) => w !== weg); }
// ③ ids devinés par une part pour un geste d'une autre part du même D1.
const GESTE = { "einsatzsteuerung.planSenden": "einsatzsteuerung.planAnAlleSenden", "einsatz.planSenden": "einsatzsteuerung.planAnAlleSenden" };
const gIds = new Set(gestes.map((g) => g.id));
for (const g of gestes) g.suivants = [...new Set((g.suivants || []).map((s) => GESTE[s] || s))];
// ④ Abläufe suivants devinés → l'Ablauf réel de D1 ; sinon « weiter_extern »
//    (gestes tenus hors du périmètre D1 : ABL les relie aux dissections D2-D5).
const ABLAUF = {
  "D1.einsatz.planBearbeiten": "D1.app.wochenplanAufbauen", "D1.einsatz.planSenden": "D1.einsatzsteuerung.wochePlanenUndSenden",
  "D1.bestdurch.schichtBestaetigen": "D1.bestaetigung.maAntwortet", "D1.ma.planBestaetigen": "D1.ma.wocheBestaetigen",
  "D1.ma.lnHochladen": "D1.ma.leistungsnachweis", "D1.einsatz.schichtUmplanen": "D1.app.wochenplanAufbauen",
  "D1.einsatz.ersatz": "D1.app.ersatzKette", "D1.einsatz.planung": "D1.app.wochenplanAufbauen",
  "D1.app.dispoAntwort": "D1.dispoteam.mitarbeiterFaden", "D1.einsatz.maNachrichtBeantworten": "D1.dispoteam.mitarbeiterFaden",
};
// L'Ablauf « LN eskalieren » ne citait qu'un geste deviné : le pas réel est
// la tâche que la Koordination traite (koordination.aufgabeStatusSetzen).
for (const a of ablaeufe) if (a.id === "D1.app.lnEskalation") {
  a.titre_de = "Abgelehnten LN als Aufgabe in der Koordination erledigen";
  a.schritte = [{ geste: "koordination.aufgabeStatusSetzen", profil: "teamleiter", ecran: "TeamleiterBereich › Aufgaben" }];
}
const aIds = new Set(ablaeufe.map((a) => a.id));
for (const a of ablaeufe) {
  const extern = [];
  a.schritte = (a.schritte || []).map((s) => ({ ...s, geste: GESTE[s.geste] || s.geste })).filter((s) => {
    if (gIds.has(s.geste)) return true;
    extern.push({ geste: s.geste, profil: s.profil, ecran: s.ecran, raison: "geste hors périmètre D1 (id deviné)" }); return false;
  });
  if (extern.length) a.schritte_extern = extern;
  const w = [], we = [...(a.weiter_extern || [])];
  for (const x of a.weiter || []) { const y = ABLAUF[x] || x; if (aIds.has(y)) w.push(y); else we.push(y); }
  a.weiter = [...new Set(w)]; if (we.length) a.weiter_extern = [...new Set(we)];
}
doutes.push("[coordinatrice] Les parts koordination et abwma ont contrôlé leurs fichiers de pure logique (logic.js, sichten.js, regeln, deckung…) par grep d'écriture et non ligne à ligne : aucune écriture n'y a été trouvée, mais la lecture intégrale reste à faire si ABL l'exige.");
doutes.push("[coordinatrice] Doublons d'écran assumés : les écritures du Plan MA existent sous ma.* (MaPlan.jsx, ancien écran) et maDesign2.* (Plan palette, écran rendu sous MQ2) — même écriture, deux écrans ; le check-in existe sous maHeute.* et maTeamB1.*.");
doutes.push("[coordinatrice] Les setters persistants de App.jsx (setConf, setMsgs, updateWeek, setStammdaten…) sont rangés en techniques « app.mechanik.* » par la part app1 ; les gestes métier qui les appellent (dans les autres parts) citent les mêmes lignes.");
doutes.push("[coordinatrice] weiter_extern et schritte_extern nomment des Abläufe/gestes hors périmètre D1 avec des ids DEVINÉS (kraftstoff.*, ln.*, fuhrpark.*, zeitbefund.*, antraege.*…) : ABL les relie aux dissections D2-D5.");

const zaehlen = (arr, f) => arr.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});
const D1 = {
  meta: {
    dissection: "D1", stand: new Date().toISOString().slice(0, 10),
    perimetre: "src/legacy/App.jsx, src/lib/befehle.js, src/lib/befehle.metier.js, modules einsatzsteuerung, wochenplan, dispoteam, koordination, bestaetigung, durchfuehrung, abwesenheit (sans AbwesenheitenView.jsx), ma*, ma-*, maTeam*",
    regle_profil: "profil = le profil métier le plus spécifique de la liste standard du droit (roles.js / garde locale / droit serveur) ; master et chefin en peutAussi sauf s'ils sont seuls (→ chefin).",
    regle_ablauf: "un Ablauf ne contient que les pas d'UN profil ; quand le profil change, l'Ablauf suivant est cité dans weiter.",
    inventaire: "docs/ablaeufe-1216/dissection/d1-inventar.mjs (banc tests/ablaeufe-1216/d1-dissection.test.js)",
    paie: "hors dissection (lohn*, AbwesenheitenView.jsx non lus) ; ABL garde les titres existants",
    decompte_profils: zaehlen(gestes, (g) => g.profil),
    n_gestes: gestes.length, n_ablaeufe: ablaeufe.length, n_techniques: techniques.length,
  },
  gestes, ablaeufe, techniques, nonEcritures, ecrans, doutes, bugs,
  lecture: { registre: "docs/ablaeufe-1216/dissection/registre-lecture.json", perimetre: "docs/ablaeufe-1216/dissection/perimetre-d1.txt", controle: "node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/dissection/registre-lecture.json $(cat docs/ablaeufe-1216/dissection/perimetre-d1.txt)" },
};
writeFileSync(path.join(HIER, "D1.json"), JSON.stringify(D1, null, 1) + "\n");
console.log(`D1.json : ${gestes.length} gestes, ${ablaeufe.length} Abläufe, ${techniques.length} techniques, ${nonEcritures.length} nonEcritures`);
console.log(JSON.stringify(D1.meta.decompte_profils));
