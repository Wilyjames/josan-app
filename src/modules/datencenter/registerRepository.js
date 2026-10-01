// ============================================================
//  K1 · 01.10.2026 — LES PORTES DU REGISTRE DES DOCUMENTS.
//  (Concept Datencenter, clause 267, version 3, §7, §12, §13.)
//
//  Le MODÈLE est dans `src/lib/dokument/register.js` (pur). Ici vivent les
//  gestes : déposer une fiche, poser un Zeiger, le confirmer, l'écarter, le
//  clore. Rien de plus pour l'instant : `pruefen` (accepter comme preuve) et
//  `endgueltigLoeschen` (Art. 17) attendent la couverture de K2 et la décision
//  du DSB, et une porte écrite avant sa règle serait une porte qui invente.
//
//  ============================================================
//  DEUX CLÉS, DEUX FILES, ET POURQUOI (concept §12, §13).
//  `state:dokumentregister` porte les fiches, `state:dokumentregister_zeiger`
//  porte les Zeiger. Le concept §13 recommande un registre DÉCOUPÉ : « chaque
//  écriture [d'une valeur unique] la réécrit entière et passe par une seule
//  file, de sorte qu'un dépôt de photo attendrait derrière une signature de
//  LN ». Les Zeiger changent bien plus souvent que les fiches (un rattachement
//  par Kasten, par Schicht, par personne) : les séparer évite cette attente.
//
//  UNE FILE PAR CLÉ POUR TOUS SES ÉCRIVAINS (règle de la maison, n°250). Les
//  deux clés ont chacune LEUR `seriellesRepository`, et aucune porte n'écrit
//  la clé de l'autre : un geste qui touche les deux (le dépôt qui porte son
//  Zeiger initial) passe par les deux portes, dans cet ordre, la fiche d'abord
//  — un Zeiger vers une fiche absente serait un lien vers rien.
//
//  ============================================================
//  REJOUER UN GESTE NE LE FAIT PAS DEUX FOIS (concept §7 : « identifiant
//  d'opération pour qu'un geste rejoué ne produise ni doublon ni seconde
//  trace »). Les identités se CALCULENT (`registerWurzel`, `zeigerId`) : un
//  dépôt rejoué retrouve sa fiche et complète ce qui manquait, un Zeiger
//  rejoué retrouve le sien. La porte le DIT (`neu`, `geaendert`) au lieu de le
//  taire, et ne trace au Verlauf que ce qui a réellement changé : une trace
//  par rejeu ferait un journal qui raconte des gestes qui n'ont rien fait.
//
//  LES DROITS SONT CEUX DE LA MATRICE EXISTANTE, sans en inventer une seconde :
//  le domaine est `dateien` (« Dateien & Postfach »), celui du Postfach et du
//  Datencenter où les pièces vivent déjà, et celui que `lib/dokument/ablage.js`
//  consulte. Un Zeiger n'élargit aucun droit : voir un Kasten ne donne pas
//  accès à l'arrêt maladie qui y serait lié (concept §7).
//
//  LA TRACE VIENT APRÈS L'ÉCRITURE, jamais avant, et un échec de trace ne
//  défait pas une écriture réussie (doctrine B : la file réessaie).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import {
  normRegisterDokument, normZeiger, ficheVereinen, zeigerVereinen,
  zeigerSchliessen as zeigerSchliessenAufObjekt, ausLeserEintrag,
  registerWurzel, zeigerId, refus, ZEIGER_ROLLEN, ZIEL_ARTEN,
} from "../../lib/dokument/register.js";

export const REGISTER_KEY = "state:dokumentregister";
export const REGISTER_ZEIGER_KEY = "state:dokumentregister_zeiger";
export const REGISTER_QK = ["dokumentregister"];
export const REGISTER_BEREICH = "dateien";

// n°250 — la clé d'invalidation est écrite EN TOUTES LETTRES, jamais par
// variable : le garde-fou `interaktion.invalidation-clefs` lit les sources.
function invalidateRegister() {
  try { queryClient.invalidateQueries({ queryKey: ["dokumentregister"] }); } catch { /* hors React */ }
}

const wache = torWache(REGISTER_BEREICH, { ohneWache: ["liste", "zeiger", "fuerWurzel", "stand"] });

/** Les fiches du magasin. Un magasin jamais écrit rend `[]` — et c'est la
 *  vérité : il n'y a aucune fiche, pas « on ne sait pas ». Une valeur d'une
 *  autre forme rend `[]` elle aussi, mais le DIT (`stand`). */
const liesFichen = async () => {
  const roh = await sGet(REGISTER_KEY, []);
  return Array.isArray(roh) ? roh.map(normRegisterDokument).filter(Boolean) : [];
};

const liesZeiger = async () => {
  const roh = await sGet(REGISTER_ZEIGER_KEY, []);
  return Array.isArray(roh) ? roh.map(normZeiger).filter(Boolean) : [];
};

/** Remplace une fiche par sa `wurzel`, ou l'ajoute. Jamais deux fois la même. */
const setzeFiche = (liste, fiche) => {
  const i = liste.findIndex((f) => f.wurzel === fiche.wurzel);
  if (i < 0) return [...liste, fiche];
  const kopie = liste.slice();
  kopie[i] = fiche;
  return kopie;
};

const setzeZeiger = (liste, z) => {
  const i = liste.findIndex((x) => x.id === z.id);
  if (i < 0) return [...liste, z];
  const kopie = liste.slice();
  kopie[i] = z;
  return kopie;
};

const jetztIso = () => new Date().toISOString();

// ------------------------------------------------------------
//  LES FICHES
// ------------------------------------------------------------
const fichenRepo = {
  /** Toutes les fiches (lecture, hors file). */
  async liste() { return liesFichen(); },

  /** La fiche d'une `wurzel`, ou d'un identifiant historique (`quelleId`) :
   *  les anciens liens restent résolus (concept §13). `null` quand le registre
   *  ne la porte pas — ce n'est pas une liste vide, c'est une absence. */
  async fuerWurzel(wurzel) {
    const w = String(wurzel == null ? "" : wurzel).trim();
    if (!w) return null;
    const fichen = await liesFichen();
    return fichen.find((f) => f.wurzel === w)
      || fichen.find((f) => f.herkunft.quelleIds.includes(w))
      || null;
  },

  /**
   *  DÉPOSER OU COMPLÉTER UNE FICHE (porte `ablegen` du concept §7).
   *  `fiche` est une fiche du modèle (celle que `ausLeserEintrag` rend, ou une
   *  fiche née au registre). Rend `{ wurzel, neu, geaendert, fiche }`.
   *  Un dépôt rejoué ne crée rien : il complète ce qui manquait, et le dit.
   */
  async ablegen(fiche, { von = null, jetzt = null, grund = "" } = {}) {
    const neuFiche = normRegisterDokument(fiche);
    if (!neuFiche) return { refus: refus("ohne_wurzel") };
    const am = jetzt || jetztIso();
    const alle = await liesFichen();
    const alt = alle.find((f) => f.wurzel === neuFiche.wurzel) || null;
    const erg = ficheVereinen(alt, {
      ...neuFiche,
      erstelltAm: neuFiche.erstelltAm || am,
      erstelltVon: neuFiche.erstelltVon || von,
      geaendertAm: am,
    });
    // Rien n'a changé : on n'écrit pas, et on ne trace pas un geste qui n'a
    // rien fait (un journal doit rester lisible après un semis rejoué).
    if (!erg.neu && !erg.geaendert) return { wurzel: erg.fiche.wurzel, neu: false, geaendert: false, fiche: erg.fiche };
    await sSet(REGISTER_KEY, setzeFiche(alle, erg.fiche));
    invalidateRegister();
    try {
      await logEreignis({
        aktion: erg.neu ? "dokumentregister_angelegt" : "dokumentregister_ergaenzt",
        domaene: REGISTER_BEREICH, akteur: von, ref: erg.fiche.wurzel,
        details: { kategorie: erg.fiche.kategorie, modul: erg.fiche.herkunft.modul,
          quelleIds: erg.fiche.herkunft.quelleIds.length, versionen: erg.fiche.versionen.length },
        ...(grund ? { grund } : {}),
      });
    } catch { /* la trace réessaiera : elle ne défait pas l'écriture */ }
    return { wurzel: erg.fiche.wurzel, neu: erg.neu, geaendert: erg.geaendert, fiche: erg.fiche };
  },

  /**
   *  UN LOT DE FICHES, pour le semis (concept §12). Une seule lecture, une
   *  seule écriture, et le COMPTE de ce qui a été fait, source par source :
   *  « un échec partiel ne s'annonce pas comme une production intacte ».
   *  Les fiches qui échouent sont nommées, et celles qui précèdent restent
   *  écrites : on compte ce qui a été écrit.
   */
  async ablegenViele(fichen, { von = null, jetzt = null } = {}) {
    const am = jetzt || jetztIso();
    const alle = await liesFichen();
    let liste = alle;
    const bericht = { gelesen: 0, neu: 0, ergaenzt: 0, unveraendert: 0, abgelehnt: [] };
    for (const roh of fichen || []) {
      bericht.gelesen += 1;
      const neuFiche = normRegisterDokument(roh);
      if (!neuFiche) { bericht.abgelehnt.push({ grund: "ohne_wurzel" }); continue; }
      const alt = liste.find((f) => f.wurzel === neuFiche.wurzel) || null;
      const erg = ficheVereinen(alt, {
        ...neuFiche,
        erstelltAm: neuFiche.erstelltAm || am,
        erstelltVon: neuFiche.erstelltVon || von,
        geaendertAm: am,
      });
      if (erg.neu) bericht.neu += 1;
      else if (erg.geaendert) bericht.ergaenzt += 1;
      else { bericht.unveraendert += 1; continue; }
      liste = setzeFiche(liste, erg.fiche);
    }
    if (liste !== alle) {
      await sSet(REGISTER_KEY, liste);
      invalidateRegister();
    }
    return bericht;
  },
};

// ------------------------------------------------------------
//  LES ZEIGER
// ------------------------------------------------------------
const zeigerRepo = {
  /** Tous les Zeiger, ou ceux d'une `wurzel` (lecture, hors file). */
  async zeiger(wurzel = null) {
    const alle = await liesZeiger();
    const w = String(wurzel == null ? "" : wurzel).trim();
    return w ? alle.filter((z) => z.wurzel === w) : alle;
  },

  /**
   *  RATTACHER (porte `zeigerSetzen` du concept §7) : c'est aussi l'import
   *  depuis le Datencenter de la clause (21), qui pose un Zeiger au lieu de
   *  recopier une fiche. L'objet, le sens, la période et l'auteur sont NOMMÉS ;
   *  un sens ou une nature d'objet inconnus sont refusés par leur nom.
   *
   *  `bestaetigt` : un rattachement posé par un humain est confirmé ; une
   *  PROPOSITION de l'app (`herkunft: "vorschlag"`) ne l'est pas, et ne compte
   *  donc jamais dans une couverture tant que personne ne l'a confirmée.
   */
  async zeigerSetzen(eingabe, { von = null, jetzt = null, grund = "" } = {}) {
    const am = jetzt || jetztIso();
    const herkunft = String((eingabe && eingabe.herkunft) || "hand");
    const z = normZeiger({
      ...eingabe,
      herkunft,
      gesetztVon: (eingabe && eingabe.gesetztVon) || von,
      gesetztAm: (eingabe && eingabe.gesetztAm) || am,
      bestaetigt: eingabe && eingabe.bestaetigt != null ? eingabe.bestaetigt : herkunft !== "vorschlag",
    });
    if (!z) return { refus: refus("ohne_ziel") };
    if (!z.rolle) return { refus: refus("zeiger_rolle_unbekannt", { rolle: (eingabe && eingabe.rolle) || null, erlaubt: ZEIGER_ROLLEN }) };
    if (!ZIEL_ARTEN.includes(z.ziel.art)) return { refus: refus("ziel_art_unbekannt", { art: z.ziel.art, erlaubt: ZIEL_ARTEN }) };
    // Un lien vers une fiche que le registre ne porte pas serait un lien vers
    // rien : la fiche d'abord, le Zeiger ensuite.
    const fiche = await fichenRepo.fuerWurzel(z.wurzel);
    if (!fiche) return { refus: refus("ohne_wurzel", { wurzel: z.wurzel }) };

    const alle = await liesZeiger();
    const alt = alle.find((x) => x.id === z.id) || null;
    const erg = zeigerVereinen(alt, z);
    if (!erg) return { refus: refus("zeiger_rolle_unbekannt") };
    if (!erg.neu && !erg.geaendert) return { id: erg.zeiger.id, neu: false, geaendert: false, zeiger: erg.zeiger };
    await sSet(REGISTER_ZEIGER_KEY, setzeZeiger(alle, erg.zeiger));
    invalidateRegister();
    try {
      await logEreignis({
        aktion: erg.neu ? "dokumentregister_zeiger_gesetzt" : "dokumentregister_zeiger_ergaenzt",
        domaene: REGISTER_BEREICH, akteur: von, ref: erg.zeiger.wurzel,
        details: { ziel: erg.zeiger.ziel, rolle: erg.zeiger.rolle, bestaetigt: erg.zeiger.bestaetigt, herkunft: erg.zeiger.herkunft },
        ...(grund ? { grund } : {}),
      });
    } catch { /* la trace réessaiera */ }
    return { id: erg.zeiger.id, neu: erg.neu, geaendert: erg.geaendert, zeiger: erg.zeiger };
  },

  /**
   *  RETIRER UN RATTACHEMENT (porte `zeigerSchliessen`) : le lien se CLÔT avec
   *  son motif, il ne s'efface pas. Sans motif, la porte refuse : une
   *  couverture qui tombe doit pouvoir dire pourquoi.
   */
  async zeigerSchliessen(id, { von = null, jetzt = null, grund = "" } = {}) {
    const alle = await liesZeiger();
    const alt = alle.find((x) => x.id === String(id || "").trim()) || null;
    if (!alt) return { refus: refus("ohne_ziel", { id: id || null }) };
    const erg = zeigerSchliessenAufObjekt(alt, { jetzt: jetzt || jetztIso(), von, grund });
    if (erg.refus) return erg;
    await sSet(REGISTER_ZEIGER_KEY, setzeZeiger(alle, erg.zeiger));
    invalidateRegister();
    try {
      await logEreignis({
        aktion: "dokumentregister_zeiger_geschlossen",
        domaene: REGISTER_BEREICH, akteur: von, ref: erg.zeiger.wurzel,
        details: { ziel: erg.zeiger.ziel, rolle: erg.zeiger.rolle }, grund: erg.zeiger.grund,
      });
    } catch { /* la trace réessaiera */ }
    return { id: erg.zeiger.id, zeiger: erg.zeiger };
  },

  /**
   *  CONFIRMER OU ÉCARTER UNE PROPOSITION (portes `vorschlagBestaetigen` et
   *  `vorschlagVerwerfen`). Écarter demande un motif, comme la libération d'un
   *  Tankbeleg proposé (Wortlaut du 25.07, §34) : écarter la proposition, c'est
   *  la clore.
   */
  async vorschlagBestaetigen(id, { von = null, jetzt = null } = {}) {
    const alle = await liesZeiger();
    const alt = alle.find((x) => x.id === String(id || "").trim()) || null;
    if (!alt) return { refus: refus("ohne_ziel", { id: id || null }) };
    if (alt.geschlossenAm) return { refus: refus("zeiger_geschlossen", { id: alt.id }) };
    if (alt.bestaetigt) return { id: alt.id, neu: false, geaendert: false, zeiger: alt };
    const z = normZeiger({ ...alt, bestaetigt: true, gesetztVon: alt.gesetztVon || von, gesetztAm: alt.gesetztAm || jetzt || jetztIso() });
    await sSet(REGISTER_ZEIGER_KEY, setzeZeiger(alle, z));
    invalidateRegister();
    try {
      await logEreignis({
        aktion: "dokumentregister_zeiger_bestaetigt",
        domaene: REGISTER_BEREICH, akteur: von, ref: z.wurzel,
        details: { ziel: z.ziel, rolle: z.rolle, herkunft: z.herkunft },
      });
    } catch { /* la trace réessaiera */ }
    return { id: z.id, neu: false, geaendert: true, zeiger: z };
  },

  async vorschlagVerwerfen(id, { von = null, jetzt = null, grund = "" } = {}) {
    if (!String(grund || "").trim()) return { refus: refus("ohne_grund", { id: id || null }) };
    return zeigerRepo.zeigerSchliessen(id, { von, jetzt, grund });
  },

  /**
   *  UN LOT DE ZEIGER, pour le semis. Mêmes règles que `ablegenViele` : une
   *  lecture, une écriture, le compte de ce qui a été fait. Un Zeiger dont la
   *  fiche n'est pas au registre est REFUSÉ et nommé, pas rangé en silence.
   */
  async zeigerSetzenViele(liste, { von = null, jetzt = null } = {}) {
    const am = jetzt || jetztIso();
    const fichen = await liesFichen();
    const bekannt = new Set(fichen.map((f) => f.wurzel));
    const alle = await liesZeiger();
    let aus = alle;
    const bericht = { gelesen: 0, neu: 0, ergaenzt: 0, unveraendert: 0, abgelehnt: [] };
    for (const roh of liste || []) {
      bericht.gelesen += 1;
      const z = normZeiger({ ...roh, gesetztVon: (roh && roh.gesetztVon) || von, gesetztAm: (roh && roh.gesetztAm) || am });
      if (!z || !z.rolle) { bericht.abgelehnt.push({ grund: "zeiger_rolle_unbekannt", roh: roh && roh.rolle }); continue; }
      if (!ZIEL_ARTEN.includes(z.ziel.art)) { bericht.abgelehnt.push({ grund: "ziel_art_unbekannt", art: z.ziel.art }); continue; }
      if (!bekannt.has(z.wurzel)) { bericht.abgelehnt.push({ grund: "ohne_wurzel", wurzel: z.wurzel }); continue; }
      const alt = aus.find((x) => x.id === z.id) || null;
      const erg = zeigerVereinen(alt, z);
      if (!erg) { bericht.abgelehnt.push({ grund: "zeiger_rolle_unbekannt" }); continue; }
      if (erg.neu) bericht.neu += 1;
      else if (erg.geaendert) bericht.ergaenzt += 1;
      else { bericht.unveraendert += 1; continue; }
      aus = setzeZeiger(aus, erg.zeiger);
    }
    if (aus !== alle) {
      await sSet(REGISTER_ZEIGER_KEY, aus);
      invalidateRegister();
    }
    return bericht;
  },
};

// ------------------------------------------------------------
//  DEUX REPOSITORIES, DEUX FILES, UNE SEULE FAÇADE.
// ------------------------------------------------------------
const fichenSeriell = seriellesRepository(REGISTER_KEY, fichenRepo, {
  nurLesen: ["liste", "fuerWurzel"], wache,
});
const zeigerSeriell = seriellesRepository(REGISTER_ZEIGER_KEY, zeigerRepo, {
  nurLesen: ["zeiger"], wache,
});

/**
 *  CE QUE LE REGISTRE SAIT DE LUI-MÊME (au modèle de `dokumentLeser.stand`).
 *  `gelesen: false` veut dire qu'une des deux clés n'a pas répondu : les
 *  listes rendues sont alors `null`, et `null` n'est pas `[]`.
 */
async function stand() {
  const [fichen, zeiger] = await Promise.all([
    liesFichen().then((x) => x, () => null),
    liesZeiger().then((x) => x, () => null),
  ]);
  return {
    quelle: "dokumentregister",
    gelesenAm: jetztIso(),
    gelesen: fichen != null && zeiger != null,
    fehlendeQuellen: [
      ...(fichen == null ? [REGISTER_KEY] : []),
      ...(zeiger == null ? [REGISTER_ZEIGER_KEY] : []),
    ],
    anzahl: fichen == null ? null : fichen.length,
    zeigerAnzahl: zeiger == null ? null : zeiger.length,
  };
}

/** Ce que les écrans et le semis appellent. `ausLeserEintrag`, `registerWurzel`
 *  et `zeigerId` sont rappelés ici pour qu'un appelant n'ait pas à connaître
 *  deux fichiers. */
export const registerRepository = {
  ...fichenSeriell,
  ...zeigerSeriell,
  stand,
  ausLeserEintrag,
  wurzelVon: registerWurzel,
  zeigerId,
};
