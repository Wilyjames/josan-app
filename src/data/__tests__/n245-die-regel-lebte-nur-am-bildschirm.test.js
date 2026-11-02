// ============================================================
//  n°245 — LA RÈGLE QUI FILTRE UNE SCHICHT NE VIVAIT QU'À L'ÉCRAN
//
//  La question était ouverte depuis le n°243 et avait GRANDI au n°244 : elle
//  ne visait plus une porte mais TROIS, et la trancher trois fois séparément,
//  c'était accepter que la réponse dépende du module qui la pose.
//
//      kraftstoffRepository.einreichen ......... cite le §6 en toutes lettres
//        (« le repository doit bloquer une demande invalide MÊME SI L'UI EST
//        CONTOURNÉE ») et ne l'appliquait qu'à l'identité du Mitarbeiter ;
//      sonstigeAntraegeRepository.checkinBuchen  acceptait n'importe quel
//        `zuweisungRef` sans jamais relire le plan ;
//      sonstigeAntraegeRepository.antragStellen  ne jugeait que par
//        `antragFehler`, une règle de FORME qui ignore le statut du jour.
//
//  DÉCISION (data/schichtTor.js) : la règle vit AU MAGASIN ; l'écran garde le
//  refus motivé et le chemin vers l'étape manquante, il n'est plus la SEULE
//  serrure. MOTIF : ① Wortlaut 06.08 — « tout ce qui concerne le schicht doit
//  etre storniert … dans toute l application », et « toute l'application » ne
//  s'arrête pas à la couche qui dessine ; ② l'application l'avait déjà
//  tranchée deux fois (n°239 : la garde au point de passage unique, l'écran la
//  DEMANDE) ; ③ un refus n'efface rien et se rejoue.
//
//  ET CE QUE LA DÉCISION NE DIT PAS : le doute ne refuse JAMAIS. Plan
//  illisible, semaine purgée, référence d'une autre forme → on laisse passer.
//  Le §6 demande de bloquer l'INVALIDE, pas l'INCONNU : une garde qui bloque
//  quand elle ne sait pas transforme une panne de lecture en salaire retenu.
//
//  DEUX ÉTAGES :
//    UNIT  — `schichtOrt` / `schichtLage` / `schichtTorFehler` par leur
//            surface exportée : les trois formes de référence, le verdict
//            statut par statut, et le silence du doute.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AMONT  `planungRepository` (le plan réel, écrit puis relu) →
//                   les trois magasins ;
//            AVAL   le refus du magasin → l'état qu'il n'a PAS écrit
//                   (`uebersicht()` : aucun check-in, aucun Antrag, aucune
//                   Anfrage de plus), et le voisin qui, lui, passe.
//            Plus la BESTÄTIGUNG (Bloc 17) via le vrai `wochenStatus`.
//
//  Les valeurs attendues viennent du Wortlaut (06.08, n°185, Bloc 17), du
//  catalogue de statuts de `lib/woche.js` et du plan joué en production —
//  jamais de l'implémentation testée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { planungRepository } from "../repositories/planung.js";
import { schichtOrt, schichtLage, schichtTorFehler, SCHICHT_FINDET_NICHT_STATT } from "../schichtTor.js";
import { sonstigeAntraegeRepository } from "../../modules/antraege/repository.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { CONF_KEY } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MA = "T4-MA-STORNO";
const MA_ID = "p-n245-ma";
// La semaine réellement jouée en production au n°244 : le mercredi annulé, le
// jeudi intact — même Baustelle, deux jours de suite, discriminant net.
const MI = 2, DO = 3, FR = 4;

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO, FR]) {
    b.titles[d] = "P-TEST17-STORNO";
    b.days[d].uhrzeit = "07:00-15:00";
  }
  b.days[MI].status = "Storniert";                  // le jour mesuré à l'écran
  b.days[DO].status = "";                           // le témoin : il a lieu
  b.days[FR].status = "Ausfallschicht bezahlt";     // payé — personne n'y va
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO, FR]) b.pers[0].perDay[d].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

// Les TROIS formes de référence, telles que les écrans les construisent.
const kraftstoffId = (d) => `${TAG}_0_${d}_0`;             // e.id de weekEinsaetze
const checkinRef = (d) => `${TAG}:0:${d}:${MA_ID}`;        // zuweisungRef
const tauschRef = (d) => ({ weekTag: TAG, block: 0, tag: d, pi: 0, baustelle: "P-TEST17-STORNO" });

/** Confirmation de la semaine, format v1 (`state:conf`) — celui que
 *  `leseLegacyConf` lit tel quel : la Schicht du jeudi devient `bestaetigt`. */
const bestaetigeWoche = () => sSet(CONF_KEY, { [wKey(TAG, MA)]: "2026-08-17T08:00:00.000Z|app" });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche());
});

// ------------------------------------------------------------
//  UNIT — la règle propre du point de passage, par sa surface exportée
// ------------------------------------------------------------
describe("n°245 · UNIT — schichtOrt lit les TROIS formes de référence", () => {
  it("① l'id d'Einsatz du Kraftstoff (tag_bloc_jour_pers)", () => {
    expect(schichtOrt(kraftstoffId(MI))).toEqual({ weekTag: TAG, block: 0, tag: MI });
  });

  it("② le zuweisungRef du Check-in (tag:bloc:jour:maId)", () => {
    expect(schichtOrt(checkinRef(DO))).toEqual({ weekTag: TAG, block: 0, tag: DO });
  });

  it("③ le schichtRef objet du Schicht-Tausch", () => {
    expect(schichtOrt(tauschRef(FR))).toEqual({ weekTag: TAG, block: 0, tag: FR });
  });

  it("④ un tag de semaine qui CONTIENT le séparateur se lit quand même", () => {
    // On lit par la DROITE (trois champs de queue) : c'est la seule lecture
    // qui survit à un tag composé. Lire par la gauche aurait rendu bloc="08"
    // sur « 17.08-23.08.26 » le jour où le tag prend un underscore.
    expect(schichtOrt("KW_34_2026_1_4_0")).toEqual({ weekTag: "KW_34_2026", block: 1, tag: 4 });
    expect(schichtOrt("KW:34:2026:1:4:p-ma")).toEqual({ weekTag: "KW:34:2026", block: 1, tag: 4 });
  });

  it("⑤ ce qui n'est pas une référence rend null — jamais un objet à moitié", () => {
    for (const x of [null, "", "abc", "a_b", { block: 0, tag: 2 }, { weekTag: TAG, block: "x", tag: 2 }])
      expect(schichtOrt(x)).toBe(null);
  });
});

describe("n°245 · UNIT — schichtLage rend ce que LE PLAN dit", () => {
  it("① le jour annulé : trouvé, et il n'a pas lieu", async () => {
    const l = await schichtLage(kraftstoffId(MI));
    expect(l.gefunden).toBe(true);
    expect(l.status).toBe("Storniert");
    expect(l.findetStatt).toBe(false);
  });

  it("② le jour témoin : trouvé, et il a lieu", async () => {
    const l = await schichtLage(checkinRef(DO));
    expect(l.gefunden).toBe(true);
    expect(l.findetStatt).toBe(true);
  });

  it("③ « Ausfallschicht bezahlt » n'a pas lieu non plus — l'avertissement du n°185", async () => {
    // La Schicht est PAYÉE : `wirk.zaehlt` répondrait « oui, elle compte ».
    // La question posée ici est « quelqu'un va-t-il sur place ? ». Non.
    const l = await schichtLage(tauschRef(FR));
    expect(l.status).toBe("Ausfallschicht bezahlt");
    expect(l.findetStatt).toBe(false);
  });

  it("④ semaine inconnue : NON TROUVÉ — et le doute penche vers « ça a lieu »", async () => {
    const l = await schichtLage("KW99_0_2_0");
    expect(l.gefunden).toBe(false);
    expect(l.findetStatt).toBe(true);
  });
});

describe("n°245 · UNIT — schichtTorFehler : null = valide (convention antragFehler)", () => {
  it("① le jour annulé est refusé, et le refus se nomme", async () => {
    expect(await schichtTorFehler(kraftstoffId(MI))).toBe(SCHICHT_FINDET_NICHT_STATT);
  });

  it("② le jour témoin passe", async () => {
    expect(await schichtTorFehler(checkinRef(DO))).toBe(null);
  });

  it("③ LE DOUTE NE REFUSE JAMAIS — plan illisible, référence inconnue, aucune Schicht", async () => {
    // C'est la moitié de la décision qu'il serait le plus facile d'oublier :
    // une garde qui bloque quand elle ne SAIT pas retient un remboursement de
    // frais réels dès la première panne de lecture.
    expect(await schichtTorFehler(null)).toBe(null);
    expect(await schichtTorFehler("KW99_0_2_0")).toBe(null);
    expect(await schichtTorFehler("pas-une-reference")).toBe(null);
    expect(await schichtTorFehler(`${TAG}_9_2_0`)).toBe(null);   // bloc absent
  });
});

// ------------------------------------------------------------
//  KETTE — les VRAIS magasins voisins, dans les deux sens
// ------------------------------------------------------------
describe("n°245 · KETTE — le Check-in : le magasin refuse ce que l'écran cachait", () => {
  const buchen = (d) => sonstigeAntraegeRepository.checkinBuchen({
    zuweisungRef: checkinRef(d), mitarbeiterId: MA_ID,
    startIso: "2026-08-19T07:00:00.000Z", baustelle: "P-TEST17-STORNO",
  });

  it("① AMONT plan annulé → AVAL le magasin refuse ET N'ÉCRIT RIEN", async () => {
    await expect(buchen(MI)).rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    // Le refus ne vaut que s'il ne laisse pas de trace : une présence à moitié
    // écrite entrerait quand même dans « die Grundlage der LN-Prüfung ».
    const { checkins } = await sonstigeAntraegeRepository.uebersicht();
    expect(checkins).toHaveLength(0);
  });

  it("② le jour suivant, même Baustelle, passe — et arrive vraiment au magasin", async () => {
    await buchen(DO);
    const { checkins } = await sonstigeAntraegeRepository.uebersicht();
    expect(checkins).toHaveLength(1);
    expect(checkins[0].zuweisungRef).toBe(checkinRef(DO));
  });

  it("③ le magasin tient même quand l'écran ne l'a pas demandé", async () => {
    // Appel direct, sans passer par MaSonstigeAntraege : c'est exactement le
    // « MÊME SI L'UI EST CONTOURNÉE » du §6.
    await expect(buchen(FR)).rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    expect((await sonstigeAntraegeRepository.uebersicht()).checkins).toHaveLength(0);
  });
});

describe("n°245 · KETTE — le Schicht-Tausch : la forme ET le statut", () => {
  // 06.09.2026 · DÉCISION 37 (S29) — « Le dépôt exige Grund ET Schicht ». Le
  // témoin de ce bloc porte donc ses trois champs ; ce que le n°245 mesure —
  // la FORME jugée d'abord, le STATUT du jour ensuite, et jamais l'un à la
  // place de l'autre — ne bouge pas d'un mot, et se resserre : le champ
  // manquant s'entend toujours dire QU'IL manque, avant le mot sur le statut.
  const stellen = (d, extra = {}) => sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", mitarbeiterId: MA_ID, name: MA, schichtRef: tauschRef(d),
    grund: "P-n245 Familientermin", zielMitarbeiterId: "p-n245-kollege", ...extra,
  });

  it("① la Schicht annulée est refusée — et aucun Antrag n'est né", async () => {
    await expect(stellen(MI)).rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege).toHaveLength(0);
  });

  it("② le jour témoin passe et atteint le magasin, chez le collègue nommé", async () => {
    const neu = await stellen(DO);
    expect(neu.status).toBe("kollege");
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    expect(antraege).toHaveLength(1);
    expect(antraege[0].schichtRef.tag).toBe(DO);
  });

  it("③ la règle de FORME garde la priorité — on ne masque pas un champ manquant", async () => {
    // `antragFehler` d'abord : un Tausch sans Grund NI Schicht doit toujours
    // s'entendre dire ce qui manque, pas un message sur le statut du jour.
    await expect(sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", mitarbeiterId: MA_ID, name: MA,
    })).rejects.toThrow("Grund und Schicht angeben");
    // …et la FORME passe AVANT le statut : la case du mercredi est annulée,
    // mais c'est le champ manquant que le dépôt nomme, pas le jour.
    await expect(sonstigeAntraegeRepository.antragStellen({
      typ: "tausch", mitarbeiterId: MA_ID, name: MA, schichtRef: tauschRef(MI),
    })).rejects.toThrow("Grund und Schicht angeben");
  });

  it("④ un Tausch justifié par un GRUND seul n'entre plus du tout (décision 37)", async () => {
    await expect(stellen(null, { schichtRef: null }))
      .rejects.toThrow("Grund und Schicht angeben");
    expect((await sonstigeAntraegeRepository.uebersicht()).antraege).toHaveLength(0);
  });
});

describe("n°245 · KETTE — le Kraftstoff : les DEUX portes du Bloc 17 au magasin", () => {
  const einreichen = (extra) => kraftstoffRepository.einreichen({
    maId: MA_ID, name: MA, betragVorschlag: 8.62, ...extra,
  });
  const anfragen = async () => (await kraftstoffRepository.uebersicht(MA_ID)).anfragen;

  it("① porte ① — la Schicht annulée est refusée avant toute écriture", async () => {
    await bestaetigeWoche();
    await expect(einreichen({ schichtId: kraftstoffId(MI) })).rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    expect(await anfragen()).toHaveLength(0);
  });

  it("② porte ② — la Schicht NON CONFIRMÉE est refusée, avec le mot du Bloc 17", async () => {
    // Aucune confirmation écrite : le jeudi a lieu, mais la porte du Bloc 17
    // est fermée. Deux refus DIFFÉRENTS pour deux questions différentes —
    // c'est la leçon du n°243, qui ne doit pas se perdre au magasin.
    await expect(einreichen({ schichtId: kraftstoffId(DO) }))
      .rejects.toThrow("Erst bestätigen, dann Kraftstoff anfragen");
    expect(await anfragen()).toHaveLength(0);
  });

  it("③ CONTRE-ÉPREUVE — la Schicht confirmée qui a lieu passe, et rien ne la retient", async () => {
    // Sans ce cas, la garde pourrait n'être qu'un mur : tout refuser
    // ressemblerait à « ça marche » sur les deux tests précédents.
    await bestaetigeWoche();
    const neu = await einreichen({ schichtId: kraftstoffId(DO) });
    expect(neu.status).toBe("eingereicht");
    expect(await anfragen()).toHaveLength(1);
  });

  it("④ une Besonderheit n'a pas de Schicht — elle n'a rien à prouver", async () => {
    const neu = await einreichen({ schichtId: null, besonderheit: true, besonderheitGrund: "Material abholen" });
    expect(neu.status).toBe("eingereicht");
    expect(await anfragen()).toHaveLength(1);
  });

  it("⑤ MULTI-BAUSTELLE — une seule porte fermée referme la demande entière", async () => {
    // L'écran juge la Schicht primaire ET chaque Baustelle ajoutée depuis le
    // n°243. Une porte ouverte à côté d'une porte fermée ne ferme rien.
    await bestaetigeWoche();
    await expect(einreichen({
      schichtId: kraftstoffId(DO),
      baustellen: [{ schichtId: kraftstoffId(DO), primaer: true }, { schichtId: kraftstoffId(MI) }],
    })).rejects.toThrow(SCHICHT_FINDET_NICHT_STATT);
    expect(await anfragen()).toHaveLength(0);
  });

  it("⑥ NO-REENTRY — un rejeu d'outbox rend l'existant, il ne se fait pas juger deux fois", async () => {
    // Le rejeu porte le même clientRequestId : il n'a rien de neuf à créer.
    // Si la garde passait AVANT l'idempotence, une Schicht annulée entre-temps
    // ferait échouer un rejeu qui n'avait plus rien à écrire — et l'outbox
    // rejouerait sans fin une demande déjà enregistrée.
    await bestaetigeWoche();
    const a = await einreichen({ schichtId: kraftstoffId(DO), clientRequestId: "p-n245-rq" });
    const b = await einreichen({ schichtId: kraftstoffId(DO), clientRequestId: "p-n245-rq" });
    expect(b.id).toBe(a.id);
    expect(await anfragen()).toHaveLength(1);
  });
});
