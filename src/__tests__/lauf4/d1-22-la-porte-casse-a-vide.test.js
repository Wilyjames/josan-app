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
import fs from "node:fs";
import path from "node:path";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { distanzRepository, faelleRepository } from "../../modules/einsatzsteuerung/repository.js";
import { fallBeantworten } from "../../modules/einsatzsteuerung/logic.js";

const RACINE = path.resolve(import.meta.dirname, "../../..");
/** L'enveloppe que le banc pose dans le premier paramètre — la forme qui a
 *  produit les deux motifs, reprise de `BEWEIS-BANC-2026-11-27.jsonl`. */
const ENVELOPPE = Object.freeze({ woche: "23.11-29.11.26", schichtKey: "b5:t3:p0", name: "Lukas Brandt" });
const FALL = Object.freeze({ schluessel: "VT2609-B01|2026-11-26", baustelle: "VT2609-B01 Frankfurt",
  datum: "2026-11-26", zielBereich: "Einsatztabelle", antwort: [] });

/** Les APPELANTS d'une porte dans le code de l'app — jamais les bancs, jamais
 *  les instruments. On compte l'APPEL, et on garde son texte : un site dont
 *  on ne sait pas dire s'il passe ses arguments fait rougir la clause ③
 *  plutôt que d'être compté du bon côté.
 *
 *  La fenêtre est de 3 lignes : un appel de l'app tient sur une à trois
 *  lignes (mesuré : App.jsx:11592 en tient trois). */
function appelants(nom) {
  const out = [];
  const marche = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!/^(__tests__|node_modules)$/.test(e.name)) marche(p); continue; }
      if (!/\.(js|jsx)$/.test(e.name)) continue;
      const rel = path.relative(RACINE, p);
      const lignes = fs.readFileSync(p, "utf8").split("\n");
      for (let i = 0; i < lignes.length; i++) {
        const j = lignes[i].indexOf("." + nom + "(");
        if (j < 0) continue;
        // la définition de la porte elle-même n'est pas un appel
        if (/^\s*(async\s+)?\w+\s*\(/.test(lignes[i])) continue;
        out.push({ ort: `${rel}:${i + 1}`, texte: lignes.slice(i, i + 3).join(" ").slice(j, j + 220) });
      }
    }
  };
  marche(path.join(RACINE, "src"));
  return out;
}
/** L'appel passe-t-il quelque chose dans SA parenthèse ? On regarde ce qui
 *  suit IMMÉDIATEMENT la parenthèse de CET appel, et rien d'autre.
 *
 *  Première écriture de cette ligne : `/\(\s*\)/` cherché dans tout le texte.
 *  Elle a rougi sur `setzenViele(saatDistanzen(), akteur)` — le « () » qu'elle
 *  trouvait était celui de l'appel IMBRIQUÉ. UN MOTIF QUI CHERCHE « À VIDE »
 *  N'IMPORTE OÙ DANS LA LIGNE ACCUSE L'APPEL DU VOISIN. */
const aVide = (texte) => /^\(\s*\)/.test(texte.slice(texte.indexOf("(")));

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
    const sites = { setzenViele: appelants("setzenViele"), antworten: appelants("antworten") };
    // anti-creux : une clause qu'aucun site ne traverse ne prouve rien.
    expect(sites.setzenViele.length).toBeGreaterThan(0);
    expect(sites.antworten.length).toBeGreaterThan(0);
    for (const [nom, liste] of Object.entries(sites))
      for (const s of liste)
        expect(aVide(s.texte), `${nom} appelée à vide en ${s.ort} : ${s.texte}`).toBe(false);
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
