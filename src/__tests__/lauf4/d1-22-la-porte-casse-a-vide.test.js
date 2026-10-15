// ============================================================
//  LAUF 4 · D1 — « LA PORTE CASSE À VIDE » : CE QUI EST VRAI, CE QUI EST
//  FAUX, ET QUI APPELLE AINSI DANS L'APP RÉELLE.
//
//  DEUX ENTRÉES ROUTÉES CHEZ MOI sous le code `D-PORTE-CASSE-A-VIDE` :
//    · `distanzRepository.setzenViele` — einsatzsteuerung/repository.js:263, 5 gestes
//    · `faelleRepository.antworten`    — einsatzsteuerung/repository.js:149, 3 gestes
//  M4 écrit elle-même de ce code : « appelée sans ses arguments, la porte
//  LÈVE une TypeError au lieu de refuser … NON prouvé en production : l'écran
//  passe toujours un objet. Trou de robustesse d'une ligne. »
//  COORD : « qui, dans l'app RÉELLE, appelle la porte de cette façon ? Si
//  personne, c'est un durcissement et non un défaut vécu. »
//
//  LES DEUX MOTIFS MESURÉS DANS LA PREUVE, mot pour mot :
//    `(paare || []).filter is not a function`
//    `Cannot destructure property 'bereich' of 'undefined' as it is undefined.`
//  et dans les deux cas `aufruf = { modus: "objet", objekt: null }` : une
//  porte POSITIONNELLE appelée en MODE OBJET reçoit l'enveloppe entière dans
//  son PREMIER paramètre, et rien après. C'est la règle de M4, et c'est ce
//  que ce banc reproduit — pas une lecture de code.
//
//  CE QUE LA MESURE SÉPARE, et que le code du défaut mélange :
//   ① `setzenViele` APPELÉE VRAIMENT À VIDE NE LÈVE PAS. Son premier
//      paramètre a un repli (`paare = []`, :263) et son corps en a un second
//      (`(paare || [])`, :264). Elle rend 0. L'accusation est FAUSSE DE FORME
//      sur cette porte : la TypeError ne vient pas de l'absence d'arguments,
//      elle vient d'un OBJET ÉTRANGER posé là où une liste allait.
//   ② `antworten` APPELÉE AVEC UN SEUL ARGUMENT LÈVE. Son second paramètre
//      est déstructuré SANS repli (:149) — alors que sa couche logique,
//      `fallBeantworten`, en a un (`= {}`, logic.js:2379) et REFUSE
//      proprement (`{ ok:false, grund:"kein_absender" }`). Deux autorités sur
//      la même question, et une seule a le repli. UNE LIGNE.
//   ③ AUCUN APPELANT DE L'APP n'appelle ainsi — c'est compté ici, pas cru.
//
//  LA POSE NE RELÈVE AUCUN PLAFOND ET NE CONTOURNE AUCUNE GARDE : elle rend
//  la garde ATTEIGNABLE. Sans repli, `fallBeantworten` n'est jamais appelé ;
//  avec, il refuse — et c'est lui qui a toujours eu le dernier mot.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { distanzRepository, faelleRepository } from "../../modules/einsatzsteuerung/repository.js";
import { fallBeantworten } from "../../modules/einsatzsteuerung/logic.js";
import { appelants } from "../../../scripts/v10/lauf4/d1-appelants-reels.mjs";

/** L'enveloppe que le banc pose dans le premier paramètre — la forme qui a
 *  produit les deux motifs, reprise de `BEWEIS-BANC-2026-11-27.jsonl`. */
const ENVELOPPE = Object.freeze({ woche: "23.11-29.11.26", schichtKey: "b5:t3:p0", name: "Lukas Brandt" });
const FALL = Object.freeze({ schluessel: "VT2609-B01|2026-11-26", baustelle: "VT2609-B01 Frankfurt",
  datum: "2026-11-26", zielBereich: "Einsatztabelle", antwort: [] });

async function welt() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); _resetDemo();
}

describe("D1 · D-PORTE-CASSE-A-VIDE : la forme de l'accusation, et les appelants réels", () => {
  beforeEach(welt);

  it("① LA FORME DE L'ACCUSATION, REPRODUITE — l'enveloppe dans le premier paramètre", async () => {
    // `setzenViele` : RIEN N'EST CORRIGÉ ICI et la TypeError reste, à
    // l'identique du motif de la preuve. C'est voulu : accepter un objet là
    // où une liste de paires va ne durcirait rien, ça masquerait un appel
    // faux. L'accusation est fausse DE FORME, pas la mesure.
    await expect(distanzRepository.setzenViele(ENVELOPPE))
      .rejects.toThrow(/\(paare \|\| \[\]\)\.filter is not a function/);
    // `antworten` : LE MÊME APPEL, AVANT ET APRÈS LA POSE D'UNE LIGNE.
    // AVANT — cette clause portait `.rejects.toThrow(/Cannot destructure
    // property 'bereich' of 'undefined'/)` et le fichier sortait 1.
    // APRÈS — la garde est atteinte et elle refuse, en nommant pourquoi.
    await expect(faelleRepository.antworten(FALL))
      .resolves.toMatchObject({ ok: false, grund: "kein_absender" });
  });

  it("② `setzenViele` APPELÉE VRAIMENT À VIDE NE LÈVE PAS — elle rend 0", async () => {
    await expect(distanzRepository.setzenViele()).resolves.toBe(0);
    await expect(distanzRepository.setzenViele(undefined, "d1")).resolves.toBe(0);
    await expect(distanzRepository.setzenViele([], "d1")).resolves.toBe(0);
    await expect(distanzRepository.setzenViele(null, "d1")).resolves.toBe(0);
  });

  it("③ AUCUN APPELANT DE L'APP n'appelle ces portes à vide — comptés, pas crus", () => {
    // L'INSTRUMENT VIT DANS `scripts/v10/lauf4/d1-appelants-reels.mjs` ET CE
    // BANC L'IMPORTE — doctrine S-072, une liste par fait. Première écriture
    // de cette clause : une copie du chercheur dans le banc, et elle comptait
    // par NOM DE MÉTHODE (`.antworten(`), ce qui ramassait les quatre portes
    // homonymes de quatre modules. L'instrument rend les deux passes à part :
    // je ne juge QUE la passe exacte, celle qui désigne CETTE porte.
    for (const tor of ["distanzRepository.setzenViele", "faelleRepository.antworten"]) {
      const { exacts } = appelants(tor);
      // anti-creux : une clause qu'aucun site ne traverse ne prouve rien.
      expect(exacts.length, `aucun appelant trouvé pour ${tor}`).toBeGreaterThan(0);
      for (const s of exacts)
        expect(s.aVide, `${tor} appelée à vide en ${s.ort} : ${s.texte}`).toBe(false);
    }
    // Et les appelants sont NOMMÉS, pas seulement comptés : un chiffre sans
    // les noms ne se vérifie pas.
    expect(appelants("distanzRepository.setzenViele").exacts.map((s) => s.ort).sort())
      .toEqual(["src/modules/einsatzsteuerung/components/GeoLauf.jsx:192",
        "src/modules/einsatzsteuerung/saat.js:297"]);
    // ━━━ 15.10.2026 · POURQUOI LE NUMÉRO DE LIGNE A QUITTÉ CETTE CLAUSE ━━━
    //  Elle citait `src/legacy/App.jsx:11592`. Le socle `8a7c0a57e` a touché
    //  `App.jsx` (+51/−22) et l'appelant a glissé à `:11612`. RIEN du fait
    //  mesuré n'avait changé : un seul appelant exact, dans ce fichier.
    //
    //  > UN NUMÉRO DE LIGNE APPARTIENT À UN ARBRE COMME UNE ANCRE À UN BUILD :
    //  > UNE CLAUSE QUI EN CITE UN MESURE AUSSI L'ARBRE, ET ROUGIT QUAND UN
    //  > AUTRE LOT RESPIRE AU-DESSUS D'ELLE.
    //
    //  Ce qui est une propriété du fait : le FICHIER, et qu'il n'y en ait
    //  qu'un seul. Le numéro reste IMPRIMÉ dans le message d'échec, pour
    //  aller voir — cité, jamais exigé.
    const av = appelants("faelleRepository.antworten").exacts;
    expect(av.map((s) => s.ort.replace(/:\d+$/, "")),
      `appelants exacts : ${av.map((s) => s.ort).join(", ") || "aucun"}`)
      .toEqual(["src/legacy/App.jsx"]);
  });

  it("④ `antworten` SANS SON OBJET DOIT REFUSER COMME SA COUCHE LOGIQUE REFUSE, pas lever", async () => {
    // la couche logique, elle, a toujours eu le repli et le motif
    expect(fallBeantworten(FALL)).toMatchObject({ ok: false, grund: "kein_absender" });
    const r = await faelleRepository.antworten(FALL, undefined, "d1");
    expect(r).toMatchObject({ ok: false, grund: "kein_absender" });
  });

  it("⑤ LE TÉMOIN — la garde mord toujours, et la porte passe quand on lui parle", async () => {
    await expect(faelleRepository.antworten(FALL, { bereich: "Einsatztabelle", wer: "", text: "x", am: "2026-11-26" }, "d1"))
      .resolves.toMatchObject({ ok: false, grund: "kein_absender" });
    await expect(faelleRepository.antworten(FALL, { bereich: "Einsatztabelle", wer: "dispo", text: "", am: "2026-11-26" }, "d1"))
      .resolves.toMatchObject({ ok: false, grund: "kein_text" });
    const bon = await faelleRepository.antworten(FALL,
      { bereich: "Einsatztabelle", wer: "dispo", text: "Antwort festgehalten", am: "2026-11-26" }, "d1");
    expect(bon.ok).toBe(true);
    expect(bon.fall.antwort.length).toBe(1);
  });
});
