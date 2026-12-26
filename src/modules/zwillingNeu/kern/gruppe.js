// ZWILLING NEU — une ligne qui en réunit plusieurs dit QUOI et COMBIEN (Chef, 24.12.2026). « TÜV: 7 · seit 30.11. · … und 6 weitere Stellen » disait
// sept TÜV abgelaufen : un seul l'était, six véhicules n'avaient pas de date. Un groupe ne mêle donc jamais deux états, et le mot suit la chose
// (Fahrzeuge, Personen, Baustellen, Rechnungen, Artikel). L'état vient du fait (`stand`, `frist`), jamais deviné ; pas dit : null, et le thème garde ses mots. PUR.
import { istNachweis, nachweisZustand } from "./nachweisZeile.js";
import { istRegisterLeer } from "../../ln/rechnungWochen1223.js";
import { isoTag, tagePlus, tagWort } from "./zeit.js";

const s = (x) => String(x ?? "").trim(), L = (x) => (Array.isArray(x) ? x : []);
const TUEV = "fahrzeug_tuev_laeuft_ab", SCHEIN = "fuehrerschein_laeuft_ab", LAGER = "bestand_niedrig";
/** L'état d'un fait, pour les règles qui en réunissent plusieurs ; null ailleurs. */
export function zustandVon(f, regel, heute, frist) {
  const stand = s(f.stand);
  if (istNachweis(regel)) return nachweisZustand(regel, stand, frist, heute);
  if (regel === TUEV) return frist ? (frist < heute ? "ab" : "bald") : stand === "unbekannt" || /TÜV-Datum .*fehlt/.test(s(f.text)) ? "ohne" : null;
  if (regel === SCHEIN) return stand === "fehlt" ? "fehlt" : frist ? (frist < heute ? "ab" : "bald") : null;
  if (regel === "rechnung_fehlt" && istRegisterLeer(f)) return "register";   // une cause pour tous les Kästen : jamais mêlée aux anciennes lignes
  if (regel === LAGER) return stand === "leer" ? "leer" : "niedrig";
  return null;
}
const NACHWEIS = Object.freeze({ fehlt: "Nachweise fehlen", unbekannt: "Nachweise: Gültigkeit unbekannt", ab: "Nachweise abgelaufen", bald: "Nachweise laufen ab", pruefung: "Nachweise nicht geprüft", abgelehnt: "Nachweise abgelehnt", teilweise: "Nachweise reichen nicht", konflikt: "Nachweise widersprüchlich" });
const SATZ = Object.freeze({
  [TUEV]: { ab: "Fahrzeuge: TÜV abgelaufen", ohne: "Fahrzeuge ohne TÜV-Datum", bald: "Fahrzeuge: TÜV läuft ab" },
  [SCHEIN]: { fehlt: "Führerscheine fehlen", ab: "Führerscheine abgelaufen", bald: "Führerscheine laufen ab" },
  [LAGER]: { leer: "Artikel aufgebraucht", niedrig: "Artikel fast aufgebraucht" },
});
/** « 6 Fahrzeuge ohne TÜV-Datum » ; null : cette règle garde « Thema: n ». */
export const gruppenSatz = (regel, zustand, n) => { const w = (istNachweis(regel) ? NACHWEIS : SATZ[regel] || {})[zustand]; return w && n > 1 ? `${n} ${w}` : null; };
/** La clé d'un groupe : même règle, même état. */
export const gruppenKey = (e) => `${e.regel}|${s(e.zustand)}`;

const kurz = (iso) => tagWort(iso).replace(/\d{4}$/, "");
/** Un Nachweis manque POUR un jour : « 4 Nachweise fehlen für heute », « 7 Nachweise fehlen, 4 für heute ». `teile` : [{ tag, n }] ; '' : les jours diffèrent. */
export function fuerWann(teile, heute) {
  const tage = new Set(teile.map((t) => t.tag || "")), da = teile.filter((t) => t.tag === heute).reduce((n, t) => n + t.n, 0);
  if (tage.size === 1 && !tage.has("")) return da ? " für heute" : ` für ${kurz([...tage][0])}`;
  return da ? `, ${da} für heute` : "";
}
/** Le jour d'un groupe : le plus ancien ou le plus proche, dit comme tel quand ils diffèrent. `teile` : les entrées. */
export const bisTag = (e, heute) => (/^heute/.test(s(e.bis)) ? heute : /^morgen/.test(s(e.bis)) ? tagePlus(heute, 1) : isoTag(e.bis));
export function gruppenTag(teile, heute) {
  const t = teile.map((e) => [bisTag(e, heute), e]).filter(([d]) => d).sort(([a], [b]) => a.localeCompare(b)); if (!t.length) return "";
  const [d, e] = t[0], gleich = t.length === teile.length && t.every(([x]) => x === d), tag = s(e.bis).split(",")[0].replace(/(\d\d\.\d\d\.)\d{4}/, "$1"), spaet = e.vorbei || (e.seit && e.seit === e.tag);
  return spaet ? `${gleich ? "" : "am längsten "}seit ${tag}` : `${gleich ? "" : "zuerst "}bis ${tag}`;
}

/** Le mot de ce qui est nommé à droite de la ligne : [féminin/masculin/neutre au singulier, singulier, pluriel]. */
const FAHRZEUG = ["weiteres", "Fahrzeug", "Fahrzeuge"], RECHNUNG = ["weitere", "Rechnung", "Rechnungen"], ARTIKEL = ["weiterer", "Artikel", "Artikel"], PROJEKT = ["weiteres", "Projekt", "Projekte"], AUFGABE = ["weitere", "Aufgabe", "Aufgaben"], PERSON = ["weitere", "Person", "Personen"];
const DING = Object.freeze({
  [TUEV]: FAHRZEUG, panne: FAHRZEUG, [SCHEIN]: PERSON, rechnung_fehlt: RECHNUNG, rechnung_ueberfaellig: RECHNUNG, [LAGER]: ARTIKEL, material_nicht_bereit: ARTIKEL, material_rueckgabe_ueberfaellig: ARTIKEL,
  lv_alarm: PROJEKT, nachtrag_wartet: ["weiterer", "Nachtrag", "Nachträge"], lv_waechter: PROJEKT, aufgabe_ueberfaellig: AUFGABE, aufgabe_blockiert: AUFGABE, unterkunft_leerstand: ["weitere", "Unterkunft", "Unterkünfte"], pflicht_vor_einsatz: ["weiterer", "Nachweis", "Nachweise"], nachweis_laeuft_ab: ["weiterer", "Nachweis", "Nachweise"],
});
const wortBei = (e) => (e.woArt === "baustelle" ? ["weitere", "Baustelle", "Baustellen"] : e.woArt === "person" ? PERSON : e.woArt === "objekt" ? DING[e.regel] || null : null);
/** Un seul mot pour toutes, sinon null : une Baustelle et une personne ne se comptent pas ensemble. */
function wortFuer(teile) { const w = teile.map(wortBei); return w.length && w.every((x) => x && x === w[0] || (x && w[0] && x[1] === w[0][1])) ? w[0] : null; }
const reiheVon = (orte, sicht, wort) => { const mehr = orte.length - sicht; return mehr <= 0 ? orte.join(", ") : `${orte.slice(0, sicht).join(", ")} und ${mehr} ${!wort ? "weitere" : mehr === 1 ? `${wort[0]} ${wort[1]}` : `weitere ${wort[2]}`}`; };
/** Ein Ort, wie ihn ein Mensch liest : « BS 12 · Funktion 150 » ist « BS 12 », « TEST » ist keiner. */
export const ortWort = (x) => { const o = s(x).replace(/\s*·\s*Funktion\b.*$/iu, ""); return /^test$/iu.test(o) ? "" : o; };
/** « Ledermarkt, Mühlfeld » ; à partir de trois, `sicht` noms et le nombre des autres avec leur mot. `max` : jusqu'où tous sont nommés. */
export function woText(teile, { max = 2, sicht = 1 } = {}) {
  const mit = teile.filter((e) => ortWort(e.wo)), echt = mit.filter((e) => !/^zuerst: /.test(e.wo)), nimm = echt.length ? echt : mit.slice(0, 1), orte = [...new Set(nimm.map((e) => ortWort(e.wo)))];
  return orte.length ? reiheVon(orte, orte.length <= max ? max : sicht, wortFuer(nimm)) : null;
}
/** « Alle 6 Fahrzeuge zeigen » : seulement si chaque ligne en est une autre ; sinon '' (« Alle 6 zeigen »). `reihen` : ce que la liste montre. */
export function reihenWort(reihen) {
  const namen = new Set(reihen.map((e) => s(e.person) || s(e.wo))); if (namen.size !== reihen.length || namen.has("")) return "";
  const w = wortFuer(reihen.map((e) => (s(e.person) ? { ...e, woArt: "person" } : e))); return w ? w[2] : "";
}

const TEIL = Object.freeze({ ab: ["abgelaufen"], fehlt: ["fehlt", "fehlen"], ohne: ["ohne Datum"], unbekannt: ["Gültigkeit unbekannt"], bald: ["läuft ab", "laufen ab"], pruefung: ["nicht geprüft"], abgelehnt: ["abgelehnt"], teilweise: ["reicht nicht", "reichen nicht"], konflikt: ["widersprüchlich"], leer: ["aufgebraucht"], niedrig: ["fast aufgebraucht"] });
/** Sous le nombre d'un thème : « 1 abgelaufen, 6 ohne Datum ». Un seul état ou aucun : ''. */
export function staendeText(teile) {
  const m = new Map(); for (const { zustand: z, n } of L(teile)) if (z) m.set(z, (m.get(z) || 0) + n);
  return m.size < 2 ? "" : [...m].map(([z, n]) => `${n} ${n > 1 && TEIL[z][1] ? TEIL[z][1] : TEIL[z][0]}`).join(", ");
}
