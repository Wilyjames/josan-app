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

const SORTE = [[/^(?:mitarbeiter|abwesenheit|antrag):/u, "person"], [/^schicht:/u, "schicht"], [/^(?:baustelle|bedarf-ort):/u, "baustelle"], [/^fahrzeug:/u, "fahrzeug"], [/^(?:ln|ln-woche|nachweis|dokument|schein):/u, "nachweis"], [/^(?:anfrage|beleg|tank):/u, "beleg"], [/^(?:aufgabe|todo|ablauf):/u, "aufgabe"]];
/** Das Ding nennt seine Sorte nicht (« kompass:… ») : die Ursache nennt sie. Was hier fehlt (Lager, Recht, Konto …), ist keine Sache der vier Anwendungen. */
const NACH_URSACHE = { nachweis: "nachweis", abwesend: "person", stunden: "person", lohn: "person", aufenthalt: "person", fahrzeug: "fahrzeug", uebernahme: "fahrzeug", rechnung: "baustelle", projekt: "baustelle", zuordnung: "baustelle", defizit: "baustelle", bett: "baustelle", fahrt: "baustelle", person: "baustelle", plan: "baustelle", abweichung: "baustelle", zahlung: "kunde", beleg: "beleg", ablauf: "aufgabe", todo: "aufgabe" };
/** Der Nachweis einer Person (SiPo-Schein), nicht der Leistungsnachweis einer Schicht. */
const vonPerson = (s) => s.art === "nachweis" && !/^ln/u.test(s.id) && s.ursache !== "ln";
/** Ein Problem (Ursache und Dinge des Vertrags) → seine Sache, oder null, wenn seine Sorte hier nicht vorkommt. ort, person, titel, tag : was die Zeile selbst zeigt. */
export function sacheAus({ ursache, dinge, ort = "", person = "", titel = "", tag = "" } = {}) {
  const l = dingeRein(dinge), d = l[0]; if (!d) return null; const s = SORTE.find(([re]) => re.test(d.id)), nach = s ? s[1] : NACH_URSACHE[ursache]; if (!nach) return null;
  const viele = l.length > 1, art = nach === "fahrzeug" && !s && ort ? "baustelle" : nach, wo = viele && ort.includes(", ") ? d.name : ort || d.name, wen = viele && !person ? "" : person || (d.namen || [])[0] || d.name;   // « Fahrzeug fehlt » nennt noch keines : die Sache ist die Baustelle ; viele Personen auf einmal sind keine Sache
  const p = platzVon(d.id), ln = /^ln/u.test(d.id), name = { person: wen, schicht: wo, baustelle: wo, nachweis: ln ? wo : wen, aufgabe: d.name || titel }[art] ?? (d.name || ort);
  return name ? sacheRein({ art, id: d.id, name, tag: d.tag || (p ? tagNach(p.montag, p.tag) : tag), ursache, dinge: l }) : null;
}
const tagNach = (montag, n) => new Date(Date.parse(montag) + n * 864e5).toISOString().slice(0, 10);

/** « Musterstadt Gbf, 21.12.2026 » */
export const sacheWort = (s) => [s && s.name, s && s.tag ? anzeigeTag(s.tag) : ""].filter(Boolean).join(", ");

/** Was Wily gefragt wird, wenn eine Sache zu ihm kommt : eine Frage, nie ein Auftrag. MA-3 pflegt die Wörter. */
export function frageFuer(s) {
  const am = s.tag ? ` am ${anzeigeTag(s.tag)}` : "", n = s.name;
  if (!n || (s.art === "aufgabe" && /^ablauf:/u.test(s.id))) return "";   // ein Schritt eines Ablaufs : Wily findet ihn noch nicht unter seinem Namen, also kein Weg zu einer leeren Antwort (MA-3)
  return { person: s.tag ? `Wo arbeitet ${n}${am}?` : `Wo arbeitet ${n} diese Woche?`, schicht: s.tag ? `Wer arbeitet${am} in ${n}?` : `Wer arbeitet diese Woche in ${n}?`, baustelle: s.tag ? `Wer arbeitet${am} in ${n}?` : `Wer arbeitet diese Woche in ${n}?`,
    kunde: `Was ist bei ${n} offen?`, fahrzeug: `Wer fährt ${n}${am || " heute"}?`, nachweis: vonPerson(s) ? `Welche Nachweise von ${n} laufen ab?` : `Fehlt für ${n} der Leistungsnachweis${am}?`, beleg: `Fehlt der Tankbeleg von ${n}?`, aufgabe: `Was ist mit der Aufgabe „${n}“?` }[s.art];
}

/** Das Haus der Stadt, solange die Seite die Sache selbst noch nicht findet (planspielFassung/direkt/form/hausListe.js). */
export const HAUS = Object.freeze({ person: "mitarbeiter", schicht: "wochenplan", baustelle: "baustelle", kunde: "projekte", fahrzeug: "fuhrpark", nachweis: "berichte", beleg: "kraftstoff", aufgabe: "signale" });

/** Der Montag, der Kasten und der Tag in « schicht:<Montag>:<Kasten>-<Tag> » und « ln:… » ; sonst null. */
export function platzVon(id) { const m = /^(?:schicht|ln):(\d{4}-\d\d-\d\d):(\d+)-([0-6])(?:-\d+)?$/u.exec(txt(id, 300)); return m ? { montag: m[1], kasten: +m[2], tag: +m[3] } : null; }

const DIENST = { fahrzeug: "fuhrpark", nachweis: "lnb", beleg: "kraftstoff", kunde: "projektmanager", aufgabe: "einsatzleiter" };
/** Wem in Team dazu geschrieben wird, in der Form von planspielFassung/team/ziel.js#zielZuFaden : die Person selbst, der Chat der Baustelle, sonst der Dienst, der es führt. */
export function teamZiel(s) {
  if (s.art === "person") return { art: "person", id: s.id.replace(/^mitarbeiter:/u, ""), name: s.name };
  if (vonPerson(s)) return { art: "person", id: "", name: s.name };
  if (s.art === "schicht" || s.art === "baustelle") return { art: "baustelle", name: s.name };
  const dienst = (s.ursache && dienstVon(s.ursache, s.dinge)) || DIENST[s.art]; return { art: "dienst", id: dienst, name: s.name };
}

/** Die Sache, wie das Feld « Verbunden » sie kennt (lib/smart/verbundenEins.js#objektEins) ; null : dafür hat es keine Ansicht. `woche(montag)` → die gelesene Woche. */
export function verbundenObjekt(s, woche = () => null) {
  if (!s) return null; if (s.art === "person" || s.art === "baustelle") return s.name ? { art: s.art, name: s.name } : null;
  if (s.art === "fahrzeug") { const id = s.id.replace(/^fahrzeug:/u, ""); return id && id !== s.id ? { art: "fahrzeug", id } : null; }
  if (vonPerson(s)) return { art: "person", name: s.name };
  const p = platzVon(s.id), w = p && woche(p.montag), b = w && Array.isArray(w.blocks) ? w.blocks[p.kasten] : null; if (!b) return null;
  if (s.art === "schicht") { const sid = txt(((b.days || [])[p.tag] || {}).sid, 200); return sid ? { art: "schicht", sid } : null; }
  return s.art === "nachweis" ? { art: "ln", baustelle: txt((b.titles || [])[p.tag] || (b.titles || []).find(Boolean), 200) || s.name, weekTag: txt(w.tag, 60) } : null;
}
