// ============================================================
//  Nuit 21.11.2026 · M8.personal — n°156b (OUI M3 7d1p) · LA KRANKMELDUNG DIT SES DATES À L'ALLEMANDE.
//
//  MaC2Antrag.jsx:78 composait le détail « Krank 2026-12-07 – 2026-12-09 · Arzt » :
//  les champs date rendent l'ISO, le texte le gardait tel quel. Les écrans des
//  Anträge, la palette et la file le montrent déjà en DE (`detailZumZeigen`,
//  antraege/logic.js:247 ; `datumDe`, mitteilungen/warteschlange.js:129) ; la
//  recherche du Mitarbeiter (components/MaSearch.jsx:86) le montrait nu.
//
//  Sous la clé : à la création, « Krank 07.12.2026 – 09.12.2026 · Arzt » ; dans
//  la recherche, une ANCIENNE Krankmeldung se montre en DE — rien n'est réécrit
//  au magasin. `von` / `bis` restent ISO (ils sont la donnée ; seul le texte
//  change). La file (warteschlange.js:216) reconnaît la période dans un détail
//  ISO comme dans un détail DE : elle ne la répète pas.
//  Module propre : MaC2Antrag.jsx et MaSearch.jsx sont cités par numéro de ligne.
//
//  INTERRUPTEUR `einreichen:krank_datum_de_1121`, AUS :
//   · AUS (défaut, pas d'entrée, toute valeur autre que « an ») : aujourd'hui,
//     octet pour octet — détail ISO à la création, recherche nue ;
//   · « an » : dates DE à la création et à l'affichage de la recherche.
//  Fiche : docs/schalter/einreichen-krank-datum-de-1121.md
//  Banc : src/__tests__/nuit-1121-personal/n156b-krank-datum-de.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const KRANK_DATUM_DE = "einreichen:krank_datum_de_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function krankDatumDeAn() { try { return schalterAn(KRANK_DATUM_DE) === true; } catch { return false; } }

/** « AAAA-MM-JJ » → « JJ.MM.AAAA » dans un texte (la règle de `detailZumZeigen`). Pur. */
const deDaten = (s) => String(s == null ? "" : s).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3.$2.$1");

/** Le détail d'une Krankmeldung neuve. AUS : la forme d'aujourd'hui, mot pour mot. */
export function krankDetail(von, bis, detail) {
  const de = krankDatumDeAn() ? deDaten : (x) => x;
  return `Krank ${de(von)}${bis && bis !== von ? " – " + de(bis) : ""}${detail ? " · " + detail : ""}`;
}

/** Le détail à MONTRER (recherche du Mitarbeiter). AUS : tel quel. */
export function detailMitDeDatum(s) { return krankDatumDeAn() && typeof s === "string" ? deDaten(s) : s; }
