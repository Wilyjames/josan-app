// ============================================================
//  « ANDERES DATUM VORSCHLAGEN » (A1, 25.12.2026) — le bureau propose d'autres jours pour un Urlaub, la personne répond par un bouton.
//
//  Aucun statut neuf, aucun droit neuf : la proposition est une Rückfrage (`status: "rueckfrage"`) qui porte en plus `datumVorschlag` = { von, bis, am }.
//  La réponse est le geste (b) que la garde du serveur admet déjà (20261108250600) : retour en « eingereicht » avec `rueckfrageAntwort`, rien d'autre.
//  Le Mitarbeiter n'écrit donc JAMAIS les jours lui-même. Après son « Ja », `mitVorschlag` montre les nouveaux jours partout où le bureau décide,
//  et la décision du bureau les écrit (abwesenheitTor.entscheiden). Les jours d'avant restent dans `datumVorschlag.alt`.
//  Seulement pour Urlaub : les jours d'une Krankmeldung sont un fait, un Vorschuss n'a pas de période.
// ============================================================
import { anzeigeTag } from "../../lib/dates.js";

const tag = (v) => String(v == null ? "" : v).slice(0, 10), istTag = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const JA = "Ja, ", NEIN = "Nein, ";

export const zeitraumWort = (von, bis) => (tag(bis) && tag(bis) !== tag(von) ? `vom ${anzeigeTag(tag(von))} bis ${anzeigeTag(tag(bis))}` : `am ${anzeigeTag(tag(von))}`);
export const vorschlagFrage = (von, bis) => `Geht dein Urlaub auch ${zeitraumWort(von, bis)}?`;
export const vorschlagAntwort = (v, ja) => (ja ? `${JA}${zeitraumWort(v.von, v.bis)} passt.` : `${NEIN}${zeitraumWort(v.von, v.bis)} passt nicht.`);

const vorschlagVon = (a) => { const v = a && a.typ === "urlaub" && a.datumVorschlag; return v && istTag(tag(v.von)) && istTag(tag(v.bis)) && !v.uebernommen ? v : null; };
/** La proposition attend la réponse de la personne : { von, bis } | null. */
export const vorschlagOffen = (a) => (a && a.status === "rueckfrage" && !a.rueckfrageAntwort ? vorschlagVon(a) : null);
/** Ce que la personne a répondu à la proposition : "ja" | "nein" | "". */
export function vorschlagStand(a) { const v = vorschlagVon(a), t = String((v && a.rueckfrageAntwort) || ""); return !v ? "" : t === vorschlagAntwort(v, true) ? "ja" : t === vorschlagAntwort(v, false) ? "nein" : ""; }

/** La demande telle que le bureau doit la juger : après un « Ja », avec les nouveaux jours. Sinon le MÊME objet. */
export function mitVorschlag(a) {
  if (vorschlagStand(a) !== "ja") return a; const v = a.datumVorschlag;
  return { ...a, von: tag(v.von), bis: tag(v.bis), datumVorschlag: { ...v, alt: { von: a.von || null, bis: a.bis || a.von || null }, uebernommen: true } };
}
/** Toute la liste ; sans aucun « Ja », la MÊME liste (rien ne se repeint). */
export function listeMitVorschlag(l) { return Array.isArray(l) && l.some((a) => vorschlagStand(a) === "ja") ? l.map(mitVorschlag) : l; }

/** Ce que le bureau lit sous une demande encore ouverte ; "" : rien. */
export function vorschlagBueroWort(a) {
  const v = a && a.typ === "urlaub" && a.datumVorschlag; if (!v || !["eingereicht", "in_pruefung", "rueckfrage"].includes(a.status)) return "";
  if (v.uebernommen) return `Neue Tage: Die Person sagt Ja.${v.alt && v.alt.von ? ` Vorher ${zeitraumWort(v.alt.von, v.alt.bis)}.` : ""}`;
  return vorschlagStand(a) === "nein" ? `Neue Tage: ${a.rueckfrageAntwort}` : vorschlagOffen(a) ? `Neue Tage vorgeschlagen, ${zeitraumWort(v.von, v.bis)}. Die Antwort fehlt noch.` : "";
}

/** Les champs qu'une Rückfrage pose : la proposition neuve, sans la réponse d'avant ; une question simple retire une proposition restée sans réponse. */
export function rueckfrageFelder(a, vorschlag, am) {
  if (vorschlag) { const { rueckfrageAntwort: _a, rueckfrageAntwortAm: _b, ...rest } = a; return { ...rest, datumVorschlag: { von: tag(vorschlag.von), bis: tag(vorschlag.bis), am } }; }
  if (!vorschlagVon(a) || vorschlagStand(a)) return a; const { datumVorschlag: _c, ...rest } = a; return rest;
}

/** Pourquoi ces jours ne se proposent pas ; "" : ils vont. */
export function vorschlagFehler(a, { von, bis } = {}, heute = "") {
  const v = tag(von), b = tag(bis) || v;
  if (!a || a.typ !== "urlaub") return "Andere Tage gehen nur bei Urlaub."; if (!istTag(v) || !istTag(b)) return "Bitte die neuen Tage wählen.";
  if (b < v) return "Der letzte Tag liegt vor dem ersten Tag."; if (heute && v < heute) return "Diese Tage sind schon vorbei.";
  return v === tag(a.von) && b === (tag(a.bis) || tag(a.von)) ? "Das sind die Tage, die schon im Antrag stehen." : "";
}

/** La cloche de la réponse pour qui décide. Pure. */
export const vorschlagGlocken = (a, ja, entscheider) => entscheider.map((d) => ({ an: `dispo:${d}`, typ: "antrag_neu", prioritaet: "wichtig", id: `urlaub-datum:${a.id}:${String(a.datumVorschlag.am || "")}:p:${d}`,
  titel: ja ? "Urlaub: neue Tage passen" : "Urlaub: neue Tage passen nicht", text: `${a.name || "Mitarbeiter"} · ${vorschlagAntwort(a.datumVorschlag, ja)}`, ziel: { view: "abwesenheiten" } }));
