// MA-3, 26.12.2026 — WILY FÜHRT WEITER (zwilling:vier_apps_1226) : « zeig mir das im Zwilling », « öffne das in Smart », « schreib das ins Team ».
//   weiterSatz(satz, { faden, welt, drole }) → null : der Satz will nicht weiter, er geht seinen Weg
//      { auf: { app, sache } }  die andere Anwendung geht auf dieser Sache auf (sache null : nur die Anwendung) ; es wird nichts geschrieben
//      { karte }                der Satz einer Karte, die es schon gibt ; sie wartet auf « Ja », wie jede Nachricht
//      { f }                    Wily fragt nach, weil nicht klar ist, was gemeint ist
//   sacheZu(x, dinge)         → die Sache hinter einer Antwort oder einer Karte, für die Knöpfe « Weiter in ».
// PUR. Ob jemand die andere Anwendung öffnen darf, sagt lib/vierApps/oeffnen.js#weiterDarf ; hier entsteht kein Recht.
import { weiterGesagt, dingeMitNamen, sacheAusStand, sacheAusSatz } from "./vierSache1226.js";
import { antwortForm } from "./xKlassen1226.js"; import { sichtVon } from "../namenDavor.js"; import { APPS, teamZiel } from "../../../lib/vierApps/sache.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), L = (l) => (Array.isArray(l) ? l : []);
const AMT = { fuhrpark: "den Fuhrpark", lnb: "den Leistungsnachweisbeauftragten", kraftstoff: "Kraftstoff", projektmanager: "den Projektmanager", einsatzleiter: "die Einsatzleitung", verwaltung: "die Verwaltung" };

/** Was dieses Profil im Menü ohnehin sieht : ohne Wochenplan keine Person, keine Baustelle, kein Kunde ; ohne Fuhrpark kein Fahrzeug. */
export function dingeFuer(welt, drole) {
  const d = (welt && welt.data) || {}, r = welt && welt.fragen && welt.fragen.fuhrpark, fz = (r && r.wert) || (welt && welt.wissen && welt.wissen.r_fuhrpark), s = sichtVon(drole);
  return dingeMitNamen({ weeks: s.baustellen ? d.weeks : [], stammdaten: s.personen ? d.stammdaten : null, fahrzeuge: s.fahrzeuge ? L(fz && fz.fahrzeuge) : [] });
}
/** Das Letzte, was dasteht : die Sache aus dem Verstandenen, sonst der eine Name im gesagten Satz oder auf der Karte. */
export function sacheZu(x, dinge) {
  if (!x || x.denkt || (x.f && x.f.art === "refus")) return null; if (x.vaSache) return x.vaSache; const s = sacheAusStand(x.e && x.e.frageStand, dinge); if (s) return s;
  return sacheAusSatz(x.text, dinge) || (x.befehl ? sacheAusSatz(x.befehl.frage || x.befehl.satz || "", dinge) : null);
}
/** Der Text der letzten Antwort, so wie sie dasteht. */
export function textVon(x) {
  if (!x) return ""; if (x.befehl) return txt(x.text); const l = L(x.f && x.f.saetze).map((s) => txt(s && s.text)).filter((s) => s && !/^(?:Quelle:|Gerechnet aus)/u.test(s)).map((s) => (/[.!?:…]$/u.test(s) ? s : `${s}.`)), t = l.join(" "); return /wird gelesen/iu.test(t) || (x.f && /^(?:refus|praezisierung)$/u.test(x.f.art)) ? "" : t.length > 900 ? `${t.slice(0, 900).replace(/\s\S*$/u, "")} …` : t;
}
/** An wen in Team : dieselbe Regel wie lib/vierApps/sache.js#teamZiel, in dem Satz der Karte, die Wily dafür schon hat. */
export function teamKarte(sache, text, heute = "") {
  const z = teamZiel(sache); if (z.art === "person") return `Schick ${sache.name} eine Nachricht: ${text}`;
  if (z.art === "baustelle") return `⇢g:team Sag allen in ${sache.name}${sache.tag && sache.tag >= heute ? ` am ${anzeigeTag(sache.tag)}` : ""} Bescheid: ${text}`;
  return AMT[z.id] ? `⇢g:fragen Frag ${AMT[z.id]}: ${text}` : null;
}
const frage = (kopf, satz, chips = []) => ({ f: antwortForm({ kopf, frage: satz, chips: chips.map((s) => ({ art: "frage", text: s, ersetzen: s })) }) });

export function weiterSatz(satz, { faden = [], welt = null, drole = "", heute = berlinTag(new Date()) } = {}) {
  const da = L(faden).filter((x) => x && !x.briefing && !x.denkt), echt = da.filter((x) => !x.vaAuf).slice(-1)[0] || null, zuletzt = da.slice(-1)[0], letzte = zuletzt && zuletzt.vaSache ? zuletzt : echt, dinge = dingeFuer(welt, drole), r = weiterGesagt(satz, { stand: letzte && letzte.e && letzte.e.frageStand, dinge }); if (!r) return null;
  const app = APPS[r.app], sache = r.unklar === "das" ? sacheZu(letzte, dinge) : r.sache;
  if (r.tut === "schreiben") {
    const text = textVon(echt); if (!drole) return text ? { karte: `⇢g:ma_nachricht Schreib der Disposition: ${text}` } : null;   // in der App der Mitarbeiter geht die Nachricht an die Disposition, wie bisher
    if (!text) return frage("Was soll ins Team?", "Sag mir den Text dazu, zum Beispiel: Sag allen in Musterstadt Bescheid: Treffpunkt sechs Uhr am Tor.");
    const karte = sache && teamKarte(sache, text, heute);   // ein vergangener Tag (der Montag einer Woche) : die Karte nimmt den nächsten Einsatz
    return karte ? { karte } : frage("An wen soll das gehen?", "Nenne mir die Person oder die Baustelle. Dann lege ich dir die Nachricht zum Prüfen hin.");
  }
  if (!drole) return null;
  if (sache || !r.unklar) return { auf: { app: r.app, sache: sache || null } };
  return frage(r.unklar === "name" ? "Diesen Namen finde ich nicht eindeutig." : `Was soll ich in ${app} zeigen?`, `Nenne mir die Person, die Baustelle oder das Fahrzeug. Dann öffne ich ${app} genau dort.`, [`Öffne ${app}`]);
}
