// ============================================================
//  DÉCISION n°245 — OÙ VIT UNE RÈGLE QUI FILTRE UNE SCHICHT ?
//
//  LA QUESTION, telle qu'elle a été posée et gardée ouverte (RETEST P3, née
//  au n°243, élargie au n°244) : « une règle métier qui filtre une Schicht
//  doit-elle vivre au MAGASIN, ou l'écran suffit-il ? »
//
//  Elle ne visait plus une porte mais TROIS, et c'est pour cela qu'elle
//  attendait : la trancher trois fois séparément, c'était accepter que la
//  réponse dépende du module qui la pose.
//
//      kraftstoffRepository.einreichen ..... Bloc 17 « pas de Tank-Anfrage
//        pour une Schicht non confirmée » — vérifié dans KraftstoffAnfrage.jsx
//        seulement. Le magasin porte pourtant DÉJÀ, en toutes lettres, la
//        règle §6 : « le repository doit bloquer une demande invalide MÊME SI
//        L'UI EST CONTOURNÉE » — et ne l'appliquait qu'à l'identité du MA.
//      sonstigeAntraegeRepository.checkinBuchen ... accepte n'importe quel
//        `zuweisungRef` sans jamais relire le plan.
//      sonstigeAntraegeRepository.antragStellen ... ne juge que par
//        `antragFehler`, qui ne connaît pas le statut de la Schicht.
//
//  ------------------------------------------------------------
//  DÉCISION : LA RÈGLE VIT AU MAGASIN. L'écran garde le refus MOTIVÉ et le
//  chemin vers l'étape manquante — il cesse d'être la SEULE serrure.
//
//  MOTIF (ordre de décision du contrat) :
//   1. Wortlaut — 06.08.2026, verbatim : « lorsque un schicht est storniert
//      ou manuellement gelöscht..tout ce qui concerne le schicht doit etre
//      storniert ou geloscht dans toute l application..MEME CHEZ LES
//      MITARBEITER ». « toute l'application » ne s'arrête pas à la couche qui
//      dessine ; un acte posé sans écran est encore « dans l'application ».
//   2. Convention DÉJÀ tranchée deux fois par le code lui-même : le n°239
//      (18.08) a posé la garde du mois clos au point de passage unique
//      `kontrolle.js#setzen` — « elle tient quel que soit l'appelant », et
//      l'écran la DEMANDE ; `antragStellen` appelle déjà `antragFehler`, et
//      `einreichen` déjà la garde d'identité. L'application n'invente rien
//      ici : elle finit ce qu'elle avait commencé.
//   3. Le moins destructeur : un refus au magasin n'efface rien, ne
//      déplace rien et est réversible en re-jouant le geste une fois la
//      Schicht rétablie ou confirmée.
//
//  CE QUI PÈSE DANS LA BALANCE : un check-in écrit une PRÉSENCE, et la
//  présence est, de l'aveu du code au n°95, « die Grundlage der LN-Prüfung ».
//  Une Anfrage carburant, elle, finit en euros versés. Ces deux actes-là
//  entrent dans la chaîne de l'argent : leur seule serrure ne peut pas être
//  une condition d'affichage.
//
//  ------------------------------------------------------------
//  CE QUE LA DÉCISION NE DIT PAS — et c'est volontaire :
//
//   · Le magasin ne recopie PAS la règle de l'écran. Il pose la question la
//     plus dure, celle dont la réponse ne dépend pas du contexte de saisie :
//     « cette Schicht a-t-elle encore lieu ? » — `niemandVorOrt` (n°185),
//     l'autorité qui porte déjà ce nom métier et à laquelle le matériel,
//     l'Unterkunft, la Fahrgemeinschaft et `schichtFindetStatt` (n°244)
//     délèguent. Surtout pas `wirk.zaehlt` (vrai pour « Ausfall bezahlt » :
//     payée, mais personne n'y va), surtout pas une copie du §508/509 (qui
//     répond « ça engage des frais ? »).
//
//   · LE DOUTE NE REFUSE JAMAIS. Si le plan est illisible (hors-ligne sans
//     miroir, semaine purgée, référence d'une autre forme), le magasin
//     N'INVENTE PAS un refus : `gefunden:false` laisse passer. Une garde qui
//     bloque quand elle ne sait pas transforme une panne de lecture en perte
//     de salaire — et le §6 demande de bloquer l'INVALIDE, pas l'inconnu.
//
//   · La règle « pas encore confirmée » reste, elle, une règle de WORKFLOW :
//     le n°243 a montré ce que coûte de la confondre avec « n'a pas lieu ».
//     Le magasin ne la porte QUE là où elle est écrite comme une condition de
//     création (Bloc 17, Kraftstoff). Un Check-in ou un Tausch sur une Schicht
//     simplement non confirmée reste offert (décision du n°244).
//
//  ------------------------------------------------------------
//  CE FICHIER est le point de passage unique de la lecture : il traduit les
//  TROIS formes de référence que les modules se transmettent en une adresse
//  du plan, et rend ce que le plan dit. Il ne décide pas à la place des
//  modules : il leur donne le fait, chacun applique SA règle.
// ============================================================
import { planungRepository } from "./repositories/planung.js";
import { niemandVorOrt } from "../lib/woche.js";

/** Refus commun aux trois portes (une seule chaîne à traduire, un seul
 *  vocabulaire pour le Mitarbeiter, quel que soit l'acte tenté). */
export const SCHICHT_FINDET_NICHT_STATT = "Diese Schicht findet nicht statt — storniert oder Ausfall";

const zahl = (x) => (/^\d+$/.test(String(x)) ? +x : null);

/** Adresse d'une Schicht dans le plan → { weekTag, block, tag } ou null.
 *
 *  TROIS formes circulent dans l'application, et elles sont toutes les trois
 *  légitimes — on les lit, on ne les uniformise pas de force :
 *    · `"KW34_0_2_1"`          `${weekTag}_${bloc}_${jour}_${pers}` — l'id
 *      d'Einsatz de `weekEinsaetze` (Kraftstoff : `schichtId`) ;
 *    · `"KW34:0:2:t4-ma-storno"` `${weekTag}:${bloc}:${jour}:${maId}` — le
 *      `zuweisungRef` du Check-in ;
 *    · `{ weekTag, block, tag }` — le `schichtRef` du Schicht-Tausch.
 *  Le tag de semaine peut contenir le séparateur : on lit donc par la DROITE
 *  (trois champs de queue), jamais par la gauche. */
export function schichtOrt(ref) {
  if (!ref) return null;
  if (typeof ref === "object") {
    const weekTag = ref.weekTag || ref.tagLabel || null;
    const block = zahl(ref.block), tag = zahl(ref.tag);
    if (weekTag && block != null && tag != null) return { weekTag: String(weekTag), block, tag };
    return schichtOrt(ref.schichtId || ref.zuweisungRef || ref.ref || null);
  }
  const s = String(ref);
  const sep = s.includes(":") ? ":" : "_";
  const teile = s.split(sep);
  if (teile.length < 4) return null;
  teile.pop();                                   // pers (id) ou mitarbeiterId
  const tag = zahl(teile.pop()), block = zahl(teile.pop());
  const weekTag = teile.join(sep);
  if (!weekTag || block == null || tag == null) return null;
  return { weekTag, block, tag };
}

/** Ce que LE PLAN dit de cette Schicht, ici et maintenant.
 *  `gefunden:false` = on n'a pas pu lire — l'appelant ne doit pas refuser.
 *  `week` est rendue pour que l'appelant pose SA question supplémentaire
 *  (la confirmation du Bloc 17) sans relire le plan une seconde fois. */
export async function schichtLage(ref, { wochen = null } = {}) {   // AUD-D06-G2-005 (04.11.2026) : `wochen` (Map tag → lecture) = une lecture par SEMAINE pour un lot d'appels
  const ort = schichtOrt(ref);
  if (!ort) return { gefunden: false, ort: null, week: null, status: null, findetStatt: true };
  let week = null;
  const lesen = () => planungRepository.readWeek(ort.weekTag, { basis: false }); if (wochen && !wochen.has(ort.weekTag)) wochen.set(ort.weekTag, lesen());
  try { week = await (wochen ? wochen.get(ort.weekTag) : lesen()); }
  catch (e) { console.warn("[schichtTor] Plan nicht lesbar", e); }
  const block = week && week.blocks && week.blocks[ort.block];
  const tagDaten = block && block.days && block.days[ort.tag];
  if (!tagDaten) return { gefunden: false, ort, week, status: null, findetStatt: true };
  const status = tagDaten.status || "";
  return { gefunden: true, ort, week, status, findetStatt: !niemandVorOrt(status) };
}

/** Le refus « cette Schicht n'a pas lieu », ou null. Convention de
 *  l'application (`antragFehler`, `korrekturPruefen`) : null = valide. */
export async function schichtTorFehler(ref) {
  if (!ref) return null;                          // acte sans Schicht : hors sujet
  const lage = await schichtLage(ref);
  return lage.gefunden && !lage.findetStatt ? SCHICHT_FINDET_NICHT_STATT : null;
}
