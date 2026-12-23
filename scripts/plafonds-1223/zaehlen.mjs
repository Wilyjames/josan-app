// C2-PLAFONDS (23.12.2026) — le tri compté des plafonds, pas par pas puis Ablauf par Ablauf. Lecture seule, aucune donnée de la maison.
//   PLAFONDS_AUS=/tmp/inv.json npx vitest run scripts/plafonds-1223/inventar.test.js && node scripts/plafonds-1223/zaehlen.mjs /tmp/inv.json [liste.tsv]
// Classes d'un pas plafonné à 1 ou sans geste enregistré :
//   selbst : l'app ou le serveur le fait déjà, sans personne (la raison écrite dans le code, ou un pas du profil « system »)
//   a : plafond juste (parole, fait sur place, argent, décision, réglage, santé, envoi, signature) ; b : le geste existe mais ne vit que dans la
//   fenêtre ouverte ; c : aucune raison propre (même cas qu'un autre Ablauf, rien à relever) ; auto_app : part d'un fait, dans l'app ouverte, sans clic
import fs from "node:fs";
const [inv, liste] = process.argv.slice(2);
const alle = JSON.parse(fs.readFileSync(inv, "utf8"));
const art = new Map(JSON.parse(fs.readFileSync("docs/ablaeufe-1217/KATALOG.json", "utf8")).ablaeufe.map((a) => [a.id, a.ereignis && a.ereignis.art]));
const SELBST = /Läuft schon selbst|folgt schon der Quelle|räumt schon der tägliche|läuft immer, unabhängig|Rechnet das offene Cockpit selbst/;
const DOPPELT = /ein Fall, ein Vorgang|Wirkt schon im Ablauf/;
const FENSTER = /Fenster|Ansicht|Gabarit|Vorlage des Dokuments|Wochenplan|nur aus der Ansicht/;
// dans la fenêtre, mais une décision, de l'argent, un envoi ou un réglage : le brancher dehors ne lèverait pas la validation humaine
const FENSTER_MENSCH = /entscheid|genehmig|annehm|stornier|send|versand|rechnung|abrechnen|pauschale|marge|kontingent|ausnahme|freigeb|import|setzen|löschen|entfernen|umbenennen|unterschr|anlegen|umschalten|ablehnen|beantworten|korrigieren|bestätig|zurücknehmen|zurückgeben|austritt|übernehmen|ändern|umstellen|handeln|weiterleiten|speichern|starten|ohne ln|geprüft|pflegen|eintragen|nachricht/i;
const klasse = (a, s) => {
  if (s.deckel != null && s.deckel > 1) return `stufe${s.deckel}`;
  if (s.deckel == null) return s.profil === "system" ? "selbst" : art.get(a.id) === "eingabe" || !/^D5\./.test(a.id) ? "a" : "auto_app";
  if (SELBST.test(s.grund)) return "selbst"; if (DOPPELT.test(s.grund)) return "c";
  return FENSTER.test(s.grund) ? (FENSTER_MENSCH.test(s.text) ? "a" : "b") : "a";
};
const n = { schritte: {}, paie: {}, ablaeufe: {}, paieAblaeufe: 0 }; const z = (o, k) => { o[k] = (o[k] || 0) + 1; };
const zeilen = []; const b = [];
for (const a of alle) {
  const k = a.schritte.map((s) => klasse(a, s)); k.forEach((x, i) => { z(a.paie ? n.paie : n.schritte, x); if (!a.paie && x === "b") b.push(`${a.id} · ${a.schritte[i].text}`); });
  if (k.some((x) => /^stufe/.test(x))) continue;
  if (a.paie) { n.paieAblaeufe += 1; continue; }
  const w = k.includes("b") ? "b" : k.includes("a") ? "a" : k.includes("auto_app") ? "auto_app" : k.includes("selbst") ? "selbst" : "c";
  z(n.ablaeufe, w); zeilen.push([w, a.id, a.titel, a.schritte.map((s, i) => `${s.geste}=${k[i]}`).join(" "), [...new Set(a.schritte.map((s) => s.grund).filter(Boolean))].join(" | ")].join("\t"));
}
console.log(JSON.stringify(n, null, 1)); console.log(b.join("\n"));
if (liste) fs.writeFileSync(liste, `klasse\tablauf\ttitel\tschritte\tgrund\n${zeilen.sort().join("\n")}\n`);
