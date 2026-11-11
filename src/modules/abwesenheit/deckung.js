// ============================================================
//  04.11.2026 · BUSINESS-AUDIT G2 (AUD-D06-G2-002, -007, AUD-D05-G2-008,
//  AUD-D04-G2-008, AUD-D07-G2-007, -009) — UNE SCHICHT COUVERTE PAR UNE
//  ABSENCE ACCORDÉE.
//
//  Mesuré à l'écran (KW 45, staging) : un Urlaub genehmigt ET freigegeben,
//  une AU bestätigt — et pourtant la Schicht du jour restait « nächste
//  Schicht » chez le salarié, comptait 8:00 dans la Wochenbilanz, partait
//  dans « Alle erinnern » et « Plan an alle senden », se laissait pointer
//  « vor Ort ». Chaque écran posait la question « cet homme travaille-t-il
//  ce jour-là ? » à la cellule du plan, qui ne la connaît pas : le plan dit
//  qui est PRÉVU, l'Antrag dit qui est ABSENT.
//
//  La règle est ici, une fois, et pure :
//   · Krank (ou « abwesend ») accordé : la Schicht est couverte.
//   · Urlaub accordé : couverte, SAUF si l'Einsatzleitung a été saisie
//     (`urlaubFreigaben[antragId]`) et n'a PAS libéré — « offen » (tant
//     qu'elle n'a pas tranché, « le congé existe et la Schicht aussi »,
//     verwaltung/repository.js) ou « abgelehnt » (« Die geplanten Schichten
//     bleiben stehen: der Mitarbeiter arbeitet trotz genehmigtem Urlaub »,
//     AbwesenheitenView.jsx). « freigegeben » : « Der Mitarbeiter geht aus
//     diesen Schichten heraus ».
//  L'identifiant d'abord, le nom seulement pour un Antrag qui n'en porte
//  pas (même doctrine que `abwesenheitAm`, einsatzsteuerung/logic.js).
//  Le doute ne couvre pas : sans date lisible, la Schicht reste due.
// ============================================================
import { abwesenheitInKraft } from "./regeln.js";

const txt = (x) => String(x == null ? "" : x).trim();
const norm = (x) => txt(x).toLowerCase().replace(/\s+/g, " ");
const ZWEI = (n) => String(n).padStart(2, "0");
const iso = (d) => (d instanceof Date && !Number.isNaN(d.getTime())
  ? `${d.getFullYear()}-${ZWEI(d.getMonth() + 1)}-${ZWEI(d.getDate())}` : "");

/** Le jour ISO d'un Einsatz — `datum`/`date` s'il est porté, sinon
 *  `monday` (+ `tag`) : `allEinsaetze` ne porte PAS de `date` (woche.js). */
export function einsatzIso(e, monday = null) {
  if (!e) return "";
  if (typeof e.datum === "string" && /^\d{4}-\d{2}-\d{2}/.test(e.datum)) return e.datum.slice(0, 10);
  if (e.date instanceof Date) return iso(e.date);
  const m = e.monday || monday;
  const t = Number(e.tag);
  if (!m || !Number.isFinite(t)) return "";
  const basis = m instanceof Date ? new Date(m.getTime()) : new Date(m);
  if (Number.isNaN(basis.getTime())) return "";
  basis.setDate(basis.getDate() + t);
  return iso(basis);
}

const ABW_TYPEN = new Set(["urlaub", "krank", "abwesend"]);

/** L'Antrag accordé qui couvre ce jour pour cette personne, ou null. */
export function deckendeAbwesenheit({ antraege = [], freigaben = null, maId = "", name = "", iso: tag = "" } = {}) {
  if (!tag) return null;
  const id = txt(maId), n = norm(name);
  if (!id && !n) return null;
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!a || !ABW_TYPEN.has(a.typ) || !abwesenheitInKraft(a)) continue;
    const von = txt(a.von).slice(0, 10), bis = txt(a.bis || a.von).slice(0, 10);
    if (!von || tag < von || tag > bis) continue;
    const aid = txt(a.mitarbeiterId || a.maId);   // rev 1111 : `maId` est le champ que portent les Anträge (ausDurchfuehrung.js, wirkung.js#maVonAntrag)
    if (aid && id ? aid !== id : norm(a.name) !== n) continue;   // rev 1111 : l'identifiant ne tranche que si les DEUX côtés en ont un — sinon le nom
    if (a.typ === "urlaub") {
      const f = freigaben && a.id ? freigaben[a.id] : null;
      if (f && f.status !== "freigegeben") continue;
    }
    return a;
  }
  return null;
}

/** La même question posée à un Einsatz (cellule du plan). */
export function einsatzAbwesend(e, { antraege = [], freigaben = null, monday = null } = {}) {
  if (!e) return null;
  return deckendeAbwesenheit({ antraege, freigaben, maId: e.maId, name: e.name, iso: einsatzIso(e, monday) });
}

/** Un prédicat prêt à filtrer : `liste.filter((e) => !abw(e))`. */
export function abwesenheitsPruefer({ antraege = [], freigaben = null, monday = null } = {}) {
  const liste = (Array.isArray(antraege) ? antraege : []).filter((a) => a && ABW_TYPEN.has(a.typ) && abwesenheitInKraft(a));
  if (!liste.length) return () => null;
  return (e) => einsatzAbwesend(e, { antraege: liste, freigaben, monday });
}
