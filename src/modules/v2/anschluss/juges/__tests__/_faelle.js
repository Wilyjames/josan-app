// V2-RACCORD LOT 4b · LES CAS D'ÉQUIVALENCE (données seules, aucun import) — juges sans paie ↔ juges de la maison.
// Chaque cas porte son résultat ATTENDU explicite. La fenêtre B (seule autorisée à lire la paie) rejoue ces cas avec
// `qualifikationFuer(qualis, person.name, funktion, datum, person.id)` (lib/planungsAssistent.js ; « ungelesen » ↔
// « nicht gelesen ») et `!!abwesenheitAm({ antraege }, person, tag)` (einsatzsteuerung/logic.js ; tableau non lu ↔
// « nicht gelesen ») et `!!schulungAm({ schulungen }, person, tag)` : mêmes réponses attendues. `datum` : Date locale à midi du jour (comme personal/lesen).
// Personnes inventées. Aucun motif d'absence n'est jamais rendu.
const P = { id: "e01", name: "Person MA-01" };
const ANDERE = { id: "e02", name: "Person MA-02" };
const G = (x) => ({ status: "genehmigt", mitarbeiterId: "e01", typ: "urlaub", von: "2026-12-14", bis: "2026-12-18", ...x });

export const QUALI_FAELLE = [
  { id: "Q01", warum: "registre non lu (null)", person: P, qualis: null, funktion: "100", tag: "2026-12-16", erwartet: "nicht gelesen" },
  { id: "Q02", warum: "registre non lu (objet)", person: P, qualis: { kaputt: true }, funktion: "100", tag: "2026-12-16", erwartet: "nicht gelesen" },
  { id: "Q03", warum: "registre lu et vide", person: P, qualis: [], funktion: "100", tag: "2026-12-16", erwartet: "fehlt" },
  { id: "Q04", warum: "fonction sans titre exigé", person: P, qualis: [], funktion: "999", tag: "2026-12-16", erwartet: "unbekannt" },
  { id: "Q05", warum: "SIPO sans date de fin", person: P, qualis: [{ maId: "e01", name: "Prüfungsschein 100 SIPO" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q06", warum: "fin le jour même", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-16" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q07", warum: "expirée la veille", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-15" }], funktion: "100", tag: "2026-12-16", erwartet: "abgelaufen" },
  { id: "Q08", warum: "fin le lendemain", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-17" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q09", warum: "une périmée + une valable", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2025-01-01" }, { maId: "e01", name: "Sicherungsposten", ablauf: "2027-06-30" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q10", warum: "titre d'une autre fonction", person: P, qualis: [{ maId: "e01", name: "SAKRA" }], funktion: "100", tag: "2026-12-16", erwartet: "fehlt" },
  { id: "Q11", warum: "document qui dit ses fonctions", person: P, qualis: [{ maId: "e01", name: "Nachweis", fuerFunktionen: ["100"] }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q12", warum: "rapproché par le nom (ancien registre sans id)", person: { id: "", name: "Person MA-01" }, qualis: [{ maId: "person-ma-01", name: "SIPO" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q13", warum: "titre d'une autre personne", person: P, qualis: [{ maId: "e02", name: "SIPO" }], funktion: "100", tag: "2026-12-16", erwartet: "fehlt" },
  { id: "Q14", warum: "id vide ne matche pas un titre sans id", person: { id: "", name: "X" }, qualis: [{ maId: "", name: "SIPO" }], funktion: "100", tag: "2026-12-16", erwartet: "fehlt" },
  { id: "Q15", warum: "libellé « 150 SA » ↔ SAKRA", person: P, qualis: [{ maId: "e01", name: "SAKRA Prüfung" }], funktion: "150 SA", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q16", warum: "libellé « 100 SI » ↔ SIPO", person: P, qualis: [{ maId: "e01", name: "SIPO" }], funktion: "100 SI", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q17", warum: "200 ↔ HELFER (Wortlaut 552)", person: P, qualis: [{ maId: "e01", name: "Prüfungsschein 200 HELFER Helfer" }], funktion: "200", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q18", warum: "jour donné en Date locale à midi", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-16" }], funktion: "100", tag: { datum: [2026, 11, 16, 12] }, erwartet: "ja" },
  { id: "Q19", warum: "fin avec heure UTC (minuit Berlin = 23:00Z la veille)", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-15T23:00:00Z" }], funktion: "100", tag: "2026-12-16", erwartet: "abgelaufen" },
  { id: "Q20", warum: "fin avec heure, même jour", person: P, qualis: [{ maId: "e01", name: "SIPO", ablauf: "2026-12-16T22:59:00Z" }], funktion: "100", tag: "2026-12-16", erwartet: "ja" },
  { id: "Q21", warum: "425 avec seulement SIPO (clé funktion.sipo_425 AUS)", person: P, qualis: [{ maId: "e01", name: "SIPO" }], funktion: "425", tag: "2026-12-16", erwartet: "fehlt" },
  { id: "Q22", warum: "titre partiel « HELFER » ne vaut pas LF (par mot)", person: P, qualis: [{ maId: "e01", name: "HELFER" }], funktion: "275", tag: "2026-12-16", erwartet: "fehlt" },
];

export const ABWESEND_FAELLE = [
  { id: "A01", warum: "registre non lu", person: P, antraege: null, tag: "2026-12-16", erwartet: "nicht gelesen" },
  { id: "A02", warum: "registre lu et vide", person: P, antraege: [], tag: "2026-12-16", erwartet: false },
  { id: "A03", warum: "Urlaub genehmigt, milieu de période", person: P, antraege: [G()], tag: "2026-12-16", erwartet: true },
  { id: "A04", warum: "premier jour (von)", person: P, antraege: [G()], tag: "2026-12-14", erwartet: true },
  { id: "A05", warum: "dernier jour (bis)", person: P, antraege: [G()], tag: "2026-12-18", erwartet: true },
  { id: "A06", warum: "lendemain de la fin", person: P, antraege: [G()], tag: "2026-12-19", erwartet: false },
  { id: "A07", warum: "veille du début", person: P, antraege: [G()], tag: "2026-12-13", erwartet: false },
  { id: "A08", warum: "beantragt : pas encore une absence", person: P, antraege: [G({ status: "beantragt" })], tag: "2026-12-16", erwartet: false },
  { id: "A09", warum: "abgelehnt", person: P, antraege: [G({ status: "abgelehnt" })], tag: "2026-12-16", erwartet: false },
  { id: "A10", warum: "genehmigt mais supprimé", person: P, antraege: [G({ deletedAt: "2026-12-10T10:00:00Z" })], tag: "2026-12-16", erwartet: false },
  { id: "A11", warum: "un seul jour (bis absent)", person: P, antraege: [G({ von: "2026-12-16", bis: undefined })], tag: "2026-12-16", erwartet: true },
  { id: "A12", warum: "un seul jour, le lendemain", person: P, antraege: [G({ von: "2026-12-16", bis: undefined })], tag: "2026-12-17", erwartet: false },
  { id: "A13", warum: "Krank genehmigt : absent (motif jamais rendu)", person: P, antraege: [G({ typ: "krank" })], tag: "2026-12-16", erwartet: true },
  { id: "A14", warum: "« abwesend » (Krank lu sans droit santé)", person: P, antraege: [G({ typ: "abwesend" })], tag: "2026-12-16", erwartet: true },
  { id: "A15", warum: "autre type (Vorschuss) : pas une absence", person: P, antraege: [G({ typ: "vorschuss" })], tag: "2026-12-16", erwartet: false },
  { id: "A16", warum: "absence d'une autre personne", person: P, antraege: [G({ mitarbeiterId: "e02" })], tag: "2026-12-16", erwartet: false },
  { id: "A17", warum: "ancien Antrag sans id, par le nom (casse ignorée)", person: P, antraege: [G({ mitarbeiterId: undefined, name: "person ma-01" })], tag: "2026-12-16", erwartet: true },
  { id: "A18", warum: "id différent, même nom : l'id gagne", person: P, antraege: [G({ mitarbeiterId: "e99", name: "Person MA-01" })], tag: "2026-12-16", erwartet: false },
  { id: "A19", warum: "champ maId (saisie bureau)", person: P, antraege: [G({ mitarbeiterId: undefined, maId: "e01" })], tag: "2026-12-16", erwartet: true },
  { id: "A20", warum: "demi-journée : le jour compte entier", person: P, antraege: [G({ von: "2026-12-16", bis: "2026-12-16", halbtag: true })], tag: "2026-12-16", erwartet: true },
  { id: "A21", warum: "début stocké en UTC (minuit Berlin = 23:00Z la veille) : lu sur ses 10 caractères", person: P, antraege: [G({ von: "2026-12-15T23:00:00Z", bis: "2026-12-15T23:00:00Z" })], tag: "2026-12-15", erwartet: true },
  { id: "A22", warum: "même stockage, le jour Berlin suivant", person: P, antraege: [G({ von: "2026-12-15T23:00:00Z", bis: "2026-12-15T23:00:00Z" })], tag: "2026-12-16", erwartet: false },
  { id: "A23", warum: "jour donné en Date locale à midi", person: P, antraege: [G()], tag: { datum: [2026, 11, 16, 12] }, erwartet: true },
  { id: "A24", warum: "autre personne sans id ni nom en commun", person: ANDERE, antraege: [G()], tag: "2026-12-16", erwartet: false },
];

const S = (x) => ({ mitarbeiterId: "e01", von: "2026-12-15", bis: "2026-12-16", ...x });
export const SCHULUNG_FAELLE = [
  { id: "S01", warum: "registre non lu", person: P, schulungen: null, tag: "2026-12-15", erwartet: "nicht gelesen" },
  { id: "S02", warum: "registre lu et vide", person: P, schulungen: [], tag: "2026-12-15", erwartet: false },
  { id: "S03", warum: "sa formation, premier jour", person: P, schulungen: [S()], tag: "2026-12-15", erwartet: true },
  { id: "S04", warum: "sa formation, dernier jour", person: P, schulungen: [S()], tag: "2026-12-16", erwartet: true },
  { id: "S05", warum: "lendemain", person: P, schulungen: [S()], tag: "2026-12-17", erwartet: false },
  { id: "S06", warum: "formation d'un autre", person: P, schulungen: [S({ mitarbeiterId: "e02" })], tag: "2026-12-15", erwartet: false },
  { id: "S07", warum: "formation de groupe (sans personne) : vaut pour tous", person: ANDERE, schulungen: [S({ mitarbeiterId: "" })], tag: "2026-12-15", erwartet: true },
  { id: "S08", warum: "un seul jour par `datum`", person: P, schulungen: [{ mitarbeiterId: "e01", datum: "2026-12-18" }], tag: "2026-12-18", erwartet: true },
  { id: "S09", warum: "fin par `bisDatum`", person: P, schulungen: [{ mitarbeiterId: "e01", von: "2026-12-14", bisDatum: "2026-12-15" }], tag: "2026-12-15", erwartet: true },
];

/** `{ datum: [y, m0, d, h] }` → Date locale (le fuseau du banc) ; sinon le jour tel quel. */
export const tagWert = (t) => (t && t.datum ? new Date(...t.datum) : t);
