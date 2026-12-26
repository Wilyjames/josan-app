// ============================================================
//  VIER APPS, EINE ANWENDUNG · LA CHOSE (SMART-3, 26.12.2026). PUR : ni écran, ni mémoire, ni horloge.
//  SACHE = { art, id, name, tag, ursache?, dinge? } — la même dans Smart, Team, Wily et la ville ; un champ inconnu est jeté.
//    art      person | schicht | baustelle | kunde | fahrzeug | nachweis | beleg | aufgabe
//    id       l'identifiant du moteur (loesen/vertrag.js : « schicht:<Montag>:<Kasten>-<Tag> », « mitarbeiter:<id> », « fahrzeug:<id> », « anfrage:<id> », « ln:… », « aufgabe:<id> ») ou ""
//    name     ce que l'écran montre ; pour une Schicht : sa Baustelle
//    tag      AAAA-MM-JJ ou ""
//    ursache, dinge   seulement quand la chose est un problème (loesen/vertrag.js#URSACHEN) : l'autre application l'ouvre alors avec ses solutions
// ============================================================
import { anzeigeTag } from "../dates.js";
import { dienstVon, dingeRein, URSACHEN } from "../zwilling/loesen/vertrag.js";

export const APPS = Object.freeze({ smart: "Smart", team: "Team", wily: "Wily", zwilling: "Zwilling" });
export const ARTEN = Object.freeze(["person", "schicht", "baustelle", "kunde", "fahrzeug", "nachweis", "beleg", "aufgabe"]);
const txt = (v, n) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/gu, " ").trim().slice(0, n) : "");
const TAG = /^\d{4}-\d\d-\d\d$/u;

export function sacheRein(s) {
  if (!s || typeof s !== "object" || !ARTEN.includes(s.art)) return null;
  const r = { art: s.art, id: txt(s.id, 300), name: txt(s.name, 160), tag: TAG.test(txt(s.tag, 10)) ? txt(s.tag, 10) : "" }; if (!r.id && !r.name) return null;
  const ursache = txt(s.ursache, 40), dinge = Object.hasOwn(URSACHEN, ursache) ? dingeRein(s.dinge) : []; return dinge.length ? { ...r, ursache, dinge } : r;
}

const SORTE = [[/^mitarbeiter:/u, "person"], [/^schicht:/u, "schicht"], [/^baustelle:/u, "baustelle"], [/^fahrzeug:/u, "fahrzeug"], [/^(?:ln|ln-woche|nachweis|dokument):/u, "nachweis"], [/^(?:anfrage|beleg|tank):/u, "beleg"], [/^(?:aufgabe|todo):/u, "aufgabe"]];
/** Ein Problem (Ursache und Dinge des Vertrags) → seine Sache, oder null, wenn seine Sorte hier nicht vorkommt. */
export function sacheAus({ ursache, dinge, ort = "" } = {}) {
  const l = dingeRein(dinge), d = l[0]; if (!d) return null; const s = SORTE.find(([re]) => re.test(d.id)); if (!s) return null;
  return sacheRein({ art: s[1], id: d.id, name: (s[1] === "schicht" && ort) || d.name || ort, tag: d.tag, ursache, dinge: l });
}

/** « Musterstadt Gbf, 21.12.2026 » */
export const sacheWort = (s) => [s && s.name, s && s.tag ? anzeigeTag(s.tag) : ""].filter(Boolean).join(", ");

/** Was Wily gefragt wird, wenn eine Sache zu ihm kommt : eine Frage, nie ein Auftrag. MA-3 pflegt die Wörter. */
export function frageFuer(s) {
  const am = s.tag ? ` am ${anzeigeTag(s.tag)}` : "", n = s.name;
  if (!n) return "";
  return { person: s.tag ? `Wo arbeitet ${n}${am}?` : `Wo arbeitet ${n} diese Woche?`, schicht: s.tag ? `Wer arbeitet${am} in ${n}?` : `Wer arbeitet diese Woche in ${n}?`, baustelle: s.tag ? `Wer arbeitet${am} in ${n}?` : `Wer arbeitet diese Woche in ${n}?`,
    kunde: `Was ist bei ${n} offen?`, fahrzeug: `Wer fährt ${n}${am || " heute"}?`, nachweis: `Fehlt für ${n} der Leistungsnachweis${am}?`, beleg: `Fehlt der Tankbeleg von ${n}?`, aufgabe: `Was ist mit der Aufgabe „${n}“?` }[s.art];
}

/** Das Haus der Stadt, solange die Seite die Sache selbst noch nicht findet (planspielFassung/direkt/form/hausListe.js). */
export const HAUS = Object.freeze({ person: "mitarbeiter", schicht: "wochenplan", baustelle: "baustelle", kunde: "projekte", fahrzeug: "fuhrpark", nachweis: "berichte", beleg: "kraftstoff", aufgabe: "signale" });

/** Der Montag, der Kasten und der Tag in « schicht:<Montag>:<Kasten>-<Tag> » und « ln:… » ; sonst null. */
export function platzVon(id) { const m = /^(?:schicht|ln):(\d{4}-\d\d-\d\d):(\d+)-([0-6])(?:-\d+)?$/u.exec(txt(id, 300)); return m ? { montag: m[1], kasten: +m[2], tag: +m[3] } : null; }

const DIENST = { fahrzeug: "fuhrpark", nachweis: "lnb", beleg: "kraftstoff", kunde: "projektmanager", aufgabe: "einsatzleiter" };
/** Wem in Team dazu geschrieben wird, in der Form von planspielFassung/team/ziel.js#zielZuFaden : die Person selbst, der Chat der Baustelle, sonst der Dienst, der es führt. */
export function teamZiel(s) {
  if (s.art === "person") return { art: "person", id: s.id.replace(/^mitarbeiter:/u, ""), name: s.name };
  if (s.art === "schicht" || s.art === "baustelle") return { art: "baustelle", name: s.name };
  const dienst = (s.ursache && dienstVon(s.ursache, s.dinge)) || DIENST[s.art]; return { art: "dienst", id: dienst, name: s.name };
}

/** Die Sache, wie das Feld « Verbunden » sie kennt (lib/smart/verbundenEins.js#objektEins) ; null : dafür hat es keine Ansicht. `woche(montag)` → die gelesene Woche. */
export function verbundenObjekt(s, woche = () => null) {
  if (!s) return null; if (s.art === "person" || s.art === "baustelle") return s.name ? { art: s.art, name: s.name } : null;
  if (s.art === "fahrzeug") { const id = s.id.replace(/^fahrzeug:/u, ""); return id ? { art: "fahrzeug", id } : null; }
  const p = platzVon(s.id), w = p && woche(p.montag), b = w && Array.isArray(w.blocks) ? w.blocks[p.kasten] : null; if (!b) return null;
  if (s.art === "schicht") { const sid = txt(((b.days || [])[p.tag] || {}).sid, 200); return sid ? { art: "schicht", sid } : null; }
  return s.art === "nachweis" ? { art: "ln", baustelle: txt((b.titles || [])[p.tag] || (b.titles || []).find(Boolean), 200) || s.name, weekTag: txt(w.tag, 60) } : null;
}
