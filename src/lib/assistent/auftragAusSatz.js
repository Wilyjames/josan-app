// ============================================================
//  Wortlaut 456 ④ (08.10.2026) : « l'Assistant appelle ses ordres depuis
//  l'écran (zuAuftrag) ». Concept V5 SMART V2 §7.1 et §7.2.
//
//  Le catalogue des ordres (`auftragKatalog.zuAuftrag`) et le livre
//  (`auftragLauf.auftragAusfuehren`) existaient, testés ; l'écran de
//  l'assistant ne passait que par le Faktenraum, qui ne lit que des
//  QUESTIONS. Une phrase comme « Plane Alain am Montag in Kandel als SA »
//  finissait en « nicht erkannt ». Ce fichier est le pont, pur :
//
//   ① une phrase que le Faktenraum reconnaît reste une QUESTION (il a la
//     priorité, il est plus sûr) ;
//   ② sinon, la grammaire la lit ; si un ordre du catalogue la reconnaît, on
//     rend sa préparation (titre, niveau, étapes, aperçu), ou ce qui lui
//     manque (une case, une porte que l'écran n'offre pas) ;
//   ③ sinon, `null` : l'écran garde sa réponse « nicht erkannt ».
//
//  RIEN NE PART D'ICI. L'écran montre l'aperçu ; le oui de la personne
//  appelle le livre des ordres, qui appelle les portes de l'hôte.
// ============================================================
import { merk } from "./lauf1226.js";
import { istAenderungsauftrag } from "./auftragOffen1224.js";
import { fragenAn } from "./wissen/fragen/schalter.js";
import { lesen } from "./grammatik.js"; import { klarerKopf } from "./klarerKopf1225.js";
import { zuAuftrag, TUER } from "./auftragKatalog.js";
import { katalogAuftrag } from "./auftragKatalog1219.js";   // c3/z1-josan-1219 (josan:auftraege_katalog_1219)

/** Les mots d'un manque, en allemand ; l'écran les traduit. */
export const FEHLT_WORT = Object.freeze({
  person: "Es fehlt ein Name.",
  zeit: "Es fehlt ein Tag oder eine Zeit.",
  ort: "Es fehlt eine Baustelle.",
  verb: "Es fehlt, was Wily tun soll.",
  auftrag: "Diesen Auftrag kennt Wily noch nicht.",
  tuer: "Das kann Wily hier noch nicht. Es ist nichts passiert. Sag es bitte mit anderen Worten.", wache_vorbei: "Dieser Zeitpunkt ist schon vorbei.", wache_text: "Es fehlt, woran Wily dich erinnern soll.", wache_ort: "Diese Baustelle steht nicht eindeutig im Plan. Nenn ihren ganzen Namen.", wache_person: "Diese Person ist nicht eindeutig. Nenn bitte Vor- und Nachnamen.", wache_art: "Darauf kann Wily noch nicht achten. Er kann dir sagen, wenn ein Leistungsnachweis da ist, eine Bestätigung vollständig ist, ein Nachweis oder TÜV abläuft oder Material knapp wird.", tausch_namen: "Für einen Tausch braucht Wily genau zwei Namen, eindeutig geschrieben.", uhrzeit: "Es fehlt die Uhrzeit.", ein_tag: "Ein Dauerauftrag hat einen Tag. Leg für jeden Tag einen eigenen an.", dauer_satz: "Es fehlt, was Wily jedes Mal vorbereiten soll.",   // JOSAN HANDELN 1 (josan:zwilling_eins_1223)
});

/** Le mot d'un manque rendu par `zuAuftrag` (« person », « tuer:planSchreiben »). */
export function fehltWort(code) {
  const c = String(code || "");
  if (c.startsWith("tuer:")) return FEHLT_WORT.tuer;
  return FEHLT_WORT[c] || FEHLT_WORT.auftrag;
}

/** Les noms des portes qu'un hôte offre vraiment (les fonctions de `tueren`). */
export function tuerNamen(tueren) {
  const t = tueren && typeof tueren === "object" ? tueren : {};
  return Object.keys(t).filter((k) => typeof t[k] === "function" && Object.values(TUER).includes(k));
}

/** « Wen muss ich erinnern? », « Was wurde schon verschickt? » : une question ne prépare jamais un envoi (S1-FRAGEN, clé josan:zwilling_eins_1223). */
const NUR_FRAGE = /^(wer|wen|wem|wessen|was|welche[rsnm]?|wie|wo|wohin|woher|wann|warum|wieso)\s.*\?\s*$/i;

/**
 *  @param text      la phrase de la personne
 *  @param opt.erkannt  vrai si le Faktenraum l'a reconnue comme question
 *  @param opt.tueren   l'objet des portes de l'hôte
 *  @param opt.woerter  les mots de la maison (`woerterDerWelt`)
 *  @param opt.jetzt
 *  @returns `null`, ou `{ auftrag, fehlt, titel, lesart }`
 */
const AUFMACHEN = /^(?:bitte\s+)?(?:öffne|zeig|geh|gehe|spring|wechsel|bring\s+mich|navigier|führ\s+mich|show|open)\p{L}*(?!\p{L})|\b(?:mach|schlag)\p{L}*\b.*\bauf[.!]*$|\baufmachen\b/iu;
export function auftragAusSatz(...a) { return merk("auftragAusSatz", a, () => auftragAusSatzEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function auftragAusSatzEinmal(text, { erkannt = false, tueren = null, woerter = null, jetzt = null, zusatz = null } = {}) {   // G3 : `zusatz` (ex. ["antrag"]) passé à lesen et zuAuftrag ; absent = comme avant
  if (erkannt) return null;
  const t = String(text || "").trim();
  if (!t || (NUR_FRAGE.test(t) && fragenAn())) return null;
  const lesart = klarerKopf(t, lesen(t, { woerter: woerter || undefined, jetzt: jetzt ? new Date(jetzt) : undefined, ...(zusatz ? { zusatz } : {}) }));
  const kat = katalogAuftrag(t, lesart, { tueren: tuerNamen(tueren), zusatz });   // c3/z1-josan-1219 : AUS → null, chemin d'hier
  const nurSeite = (a) => !!a && (a.id === "oeffnen" || a.titel === "Öffnen und zeigen") && t.split(/\s+/u).length >= 5 && !AUFMACHEN.test(t) && istAenderungsauftrag(t);   // S2 25.12 : « nimm den Kleinwagen 7 aus der Liste, verkauft » öffnete still den Wochenplan. Ein Auftrag endet nie als aufgeschlagene Seite
  if (kat) return { auftrag: kat.auftrag, fehlt: kat.fehlt, titel: kat.titel, lesart: kat.lesart };
  if (!lesart || !lesart.verb) return null;
  const r = zuAuftrag(lesart, { tueren: tuerNamen(tueren), ...(zusatz ? { zusatz } : {}) });
  if ((!r.auftrag && !r.titel) || nurSeite(r.auftrag || r)) return null;
  return { auftrag: r.auftrag, fehlt: r.fehlt || [], titel: r.auftrag ? r.auftrag.titel : r.titel, lesart };
}
