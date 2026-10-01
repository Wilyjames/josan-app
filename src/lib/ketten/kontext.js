// ============================================================
//  S3 · LE CONTEXTE D'UNE CHAÎNE D'ABSENCE, FABRIQUÉ DEPUIS LA SEMAINE.
//
//  POURQUOI CE FICHIER EXISTE. L'hôte de l'écran est `src/legacy/App.jsx`, et
//  une mission n'y pose que des LIGNES, jamais de la logique : la règle de la
//  maison depuis le bloc BE est qu'un calcul écrit dans l'hôte n'a pas de banc.
//  Les six champs du contexte se dérivent donc ICI, en logique pure, et l'hôte
//  n'a qu'à appeler.
//
//  IL NE DEVINE PAS LA PERSONNE ABSENTE. Deux chemins, et ils sont NOMMÉS :
//   · `pi` donné — l'opérateur a cliqué sur UNE ligne de personne ;
//   · `pi` absent — la personne se cherche parmi les Anträge d'absence que
//     l'appelant a lus, et s'il y en a zéro ou plusieurs, la fonction rend
//     `{ mehrdeutig }` ou `{ niemand }` AU LIEU de choisir. Choisir à la place
//     de l'humain ferait remplacer quelqu'un que personne n'a désigné.
// ============================================================
import { zelleVon, istArbeitstag, sidVon } from "./planErsatz.js";
import { KETTE_ABWESENHEIT } from "./abwesenheit.js";

const txt = (v) => String(v == null ? "" : v).trim();
const nurListe = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);

export const KONTEXT_REFUS = Object.freeze({
  kein_tag: "An dieser Stelle ist kein Arbeitstag erfasst.",
  zelle_unbekannt: "Diese Zelle steht nicht in dieser Woche.",
  niemand: "Für diese Schicht ist keine Abwesenheit gemeldet: es gibt nichts zu ersetzen.",
  mehrdeutig: "Mehrere Abwesenheiten auf dieser Schicht: bitte die Person auswählen.",
});

/** Le nom effectif de la cellule : `abgerechnet` prime, comme partout
 *  (`effektiveZelle`, woche.js). Recopié ? Non : la règle est demandée à la
 *  cellule sous la même forme que la maison l'écrit, et le banc croise les deux
 *  lectures sur la même semaine. */
const personDerZelle = (pd) => txt(pd && pd.abgerechnet) || txt(pd && pd.gemeldet);

/**
 * Le contexte d'une chaîne « Ersatz vorbereiten ».
 *
 * `abwesenheiten` : les Anträge lus par l'appelant (`abwesenheitTor.liste`).
 *   `null` = NON LU : la recherche par absence ne part pas, et la fonction le
 *   dit (`niemand` n'est PAS rendu pour une source muette).
 *
 * → { kette, kontext } | { refus }
 */
export function ersatzKontext({
  week = null, block = 0, tag = 0, pi = null, ersatz = "", ersatzMaId = "",
  datum = "", abwesenheiten = null,
} = {}) {
  if (!week) return { refus: { code: "zelle_unbekannt", text: KONTEXT_REFUS.zelle_unbekannt } };
  if (!istArbeitstag(week, { block, tag }))
    return { refus: { code: "kein_tag", text: KONTEXT_REFUS.kein_tag } };
  const b = week.blocks[Number(block)];
  const d = Number(tag);
  let index = pi == null ? null : Number(pi);
  if (index == null) {
    // LA PERSONNE SE CHERCHE, ELLE NE SE DEVINE PAS. Sans source d'absences
    // lue, on ne cherche pas : une liste non lue n'autorise pas à conclure.
    if (abwesenheiten == null)
      return { refus: { code: "mehrdeutig", text: KONTEXT_REFUS.mehrdeutig } };
    const tagDatum = txt(datum);
    const abwesend = new Set(nurListe(abwesenheiten)
      .filter((a) => {
        if (!tagDatum) return true;
        const von = txt(a.von), bis = txt(a.bis) || txt(a.von);
        return !!von && von <= tagDatum && tagDatum <= bis;
      })
      .map((a) => txt(a.name).toLowerCase()));
    const treffer = nurListe(b && b.pers).map((p, j) => ({ j, pd: (p.perDay || [])[d] }))
      .filter((x) => x.pd && abwesend.has(personDerZelle(x.pd).toLowerCase()));
    if (!treffer.length) return { refus: { code: "niemand", text: KONTEXT_REFUS.niemand } };
    if (treffer.length > 1) return { refus: { code: "mehrdeutig", text: KONTEXT_REFUS.mehrdeutig } };
    index = treffer[0].j;
  }
  const pd = zelleVon(week, { block, tag, pi: index });
  if (!pd) return { refus: { code: "zelle_unbekannt", text: KONTEXT_REFUS.zelle_unbekannt } };
  const abwesender = personDerZelle(pd);
  if (!abwesender) return { refus: { code: "niemand", text: KONTEXT_REFUS.niemand } };
  return {
    kette: KETTE_ABWESENHEIT,
    kontext: {
      weekTag: txt(week.tag),
      block: Number(block), tag: d, pi: index,
      sid: sidVon(week, { block, tag }) || "",
      // La clé de Kasten que tout le Postfach emploie déjà.
      baustelleKey: `${txt(week.tag)}|${Number(block)}`,
      baustelle: txt((b && b.titles && (b.titles[d] || b.titles.find(Boolean))) || ""),
      abwesender,
      abwesenderMaId: txt(pd.abgerechnet) ? txt(pd.abMaId) : txt(pd.maId),
      ersatz: txt(ersatz), ersatzMaId: txt(ersatzMaId),
      funktion: txt(pd.funktion),
      datum: txt(datum),
    },
  };
}
