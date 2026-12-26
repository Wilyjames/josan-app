// TEAM IN DER STADT · WAS DIE STADT ANTIPPT → WELCHER FADEN (JUMEAU-2, 25.12.2026). PUR. Nichts wird geraten : passt ein Name auf zwei Personen, entscheidet der Mensch.
//  Nachricht der Seite : { kanal, v, art: 'team-oeffnen', nr, ziel: ZIEL }
//  ZIEL = { art: 'person',    id: Kennung der Akte | '', name }              → 'ma:<id>' ; ein Kollege aus dem Büro : 'dm:<adresse>'
//       | { art: 'dienst',    id: drole, name }                              → der Kollege, der ihn führt ; mehrere : zur Wahl ; keiner : ein Satz
//       | { art: 'baustelle', name }                                         → 'bs:<faden>' der Woche
//       | { art: 'problem',   id: '<ursache>:<ding>', name, dienste?: [drole] } → seine eigene Gruppe (zwilling_gespraech_oeffnen)
//       | { art: 'faden',     id: 'dm:…' | 'g:…' | 'anf:…' | 'team' | 'alle' }   ein Zeichen, dessen Faden diese Person lesen darf
//  → { faden, titel } | { wahl: [{ faden, name }], titel } | { problem: { schluessel, name, dienste } , titel } | { satz, titel }
import { DROLE_LABEL } from "../../../lib/roles.js";
import { URSACHEN } from "../../../lib/zwilling/loesen/vertrag.js";
const L = (x) => (Array.isArray(x) ? x : []), txt = (x, n = 200) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, n), klein = (x) => txt(x).toLowerCase();
export const ARTEN = Object.freeze(["person", "dienst", "baustelle", "problem", "faden"]);
const HAUS_FADEN = { sakra: "sakra-kanal", mitarbeiter: "alle", kommunikation: "team" };   // Häuser ohne eigenes Profil : ihr gemeinsamer Faden

export const GANZ = { faden: "team", name: "An das ganze Team schreiben" };   // gibt es niemanden für einen Dienst, geht es trotzdem weiter

export function zielRein(z) {
  if (!z || typeof z !== "object" || !ARTEN.includes(z.art)) return null;
  const r = { art: z.art, id: txt(z.id, 300), name: txt(z.name, 120) }; if (z.art === "problem") r.dienste = [...new Set(L(z.dienste).map((d) => txt(d, 40)).filter((d) => /^[a-z_]{2,40}$/.test(d)))].slice(0, 20);
  return r.id || r.name ? r : null;
}
/** Die aktiven Konten des Büros mit ihrem Namen aus state:dispoprofiles (Karte Adresse → Angaben) ; ohne Namen der Teil vor dem @. */
export function kollegen(konten, namen) {
  const je = new Map(Object.entries(namen && typeof namen === "object" ? namen : {}).map(([k, v]) => [klein(k), v]));
  return L(konten).filter((k) => k && k.aktiv !== false).map((k) => { const n = je.get(klein(k.email)) || {}; return { email: klein(k.email), drole: k.drole, name: txt(n.name) || txt([n.vorname, n.nachname].filter(Boolean).join(" ")) }; });
}
/** @param o { mitarbeiter, profile (kollegen(…)), faeden (wochenFaeden), ich: Adresse, wort(drole) } */
export function zielZuFaden(roh, { mitarbeiter = [], profile = [], faeden = [], ich = "", drole = "", wort = (d) => DROLE_LABEL[d] || "" } = {}) {
  const z = zielRein(roh); if (!z) return { satz: "Das lässt sich hier nicht öffnen.", titel: "Team" };
  const titel = z.name || "Team", buero = L(profile).filter((p) => p && txt(p.email) && p.aktiv !== false && klein(p.email) !== klein(ich)), dm = (p) => ({ faden: "dm:" + klein(p.email), name: [txt(p.name) || txt(p.email).split("@")[0], wort(p.drole)].filter(Boolean).join(", ") }), eins = (l, leer) => (l.length === 1 ? { faden: l[0].faden, titel } : l.length ? { wahl: l, titel } : { satz: leer, titel });
  if (z.art === "faden") return /^(dm:.+@.+|g:[0-9a-f-]{36}|anf:.+|ma:.+|bs:.+)$/i.test(z.id) || ["team", "alle", "sakra-kanal"].includes(z.id) ? { faden: z.id, titel } : { satz: "Diesen Chat kann dein Profil nicht öffnen.", titel };
  if (z.art === "person") {
    const genau = z.id ? L(mitarbeiter).filter((m) => m && txt(m.id) === z.id) : [], l = genau.length ? genau : L(mitarbeiter).filter((m) => m && z.name && klein(m.name) === klein(z.name)); if (l.length) return eins(l.map((m) => ({ faden: "ma:" + m.id, name: [txt(m.name), txt(m.funktion)].filter(Boolean).join(", ") })), "");
    return eins(buero.filter((p) => z.name && klein(p.name) === klein(z.name)).map(dm), `Für ${titel} gibt es hier keinen Chat.`);
  }
  if (z.art === "dienst") {
    if (HAUS_FADEN[z.id]) return { faden: HAUS_FADEN[z.id], titel }; const l = buero.filter((p) => p.drole === z.id).map(dm), name = wort(z.id) || titel;
    if (!l.length && z.id === drole) return { faden: "team", titel: name };   // mein eigener Dienst
    return { ...eins(l, `${name}: Zu diesem Dienst gehört gerade kein anderes Konto.`), ...(l.length ? {} : { statt: GANZ }), titel: name };
  }
  if (z.art === "baustelle") {
    const l = L(faeden).filter((f) => f && klein(f.baustelle) === klein(z.name || z.id)), offen = l.filter((f) => !f.archiviert);   // Team zeigt nur die offenen : ein beendeter Faden ginge leer auf (LOTS-VILLE, 26.12.2026)
    if (l.length && !offen.length) return { satz: `${titel}: Die Schichten dieser Woche sind hier vorbei, der Chat ist beendet.`, statt: GANZ, titel };
    return eins(offen.map((f) => ({ faden: "bs:" + f.id, name: [f.baustelle, f.zeitraumLabel].filter(Boolean).join(", ") })), `${titel}: Diese Woche ist hier niemand eingeteilt, darum gibt es keinen Chat.`);
  }
  const ursache = z.id.split(":")[0], dienste = [...new Set([Object.hasOwn(URSACHEN, ursache) ? URSACHEN[ursache] : "", ...z.dienste, drole].filter(Boolean))];   // wer es führt (Vertrag der Lösungen), in wessen Haus es liegt (die Stadt), und wer gerade fragt
  if (!z.id || !dienste.length) return { satz: "Zu diesem Problem fehlt der Dienst. Es wurde nichts angelegt.", titel };
  return { problem: { schluessel: z.id, name: titel, dienste }, titel };
}
