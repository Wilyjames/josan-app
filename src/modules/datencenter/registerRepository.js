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
import { sGet, sSet, seriellesRepository, versionVergessen } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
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

/** C2-BLOCKADEN 23.12 : le serveur vient d'écrire les Zeiger lui-même ; la version connue ici est périmée, la prochaine lecture repart du serveur. */
export async function registerNeuLesen() { versionVergessen(REGISTER_ZEIGER_KEY, false); await liesZeiger(); invalidateRegister(); }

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
//  LA FILE DE CONFIRMATION (concept §10 : « Les propositions entrent dans la
//  file de décision et le Morgen-Digest existants » ; §5.1 : « une proposition
//  non confirmée ne compte jamais dans la couverture »).
//
//  UNE PROPOSITION EST UNE QUESTION POSÉE À UN HUMAIN. Elle sonne donc, avec
//  un identifiant DÉTERMINISTE (celui du Zeiger) : la même proposition posée
//  deux fois rend la cloche d'origine avec son âge, et l'homme ne reçoit rien
//  de neuf (modèle de `unterlageAnfordern`, bord ① de S68). Et la réponse,
//  confirmer ou écarter, RETIRE la question : c'est par sa disparition que le
//  lecteur apprend qu'elle est tranchée (§11.1 de la maison : « l'émetteur
//  retire, avec l'id qu'il avait utilisé »).
//
//  UNE CLOCHE QUI ÉCHOUE NE DÉFAIT PAS UN GESTE RÉUSSI (doctrine B).
// ------------------------------------------------------------
export const VORSCHLAG_GLOCKE = "dokumentregister_vorschlag";
export const ZEIGER_GLOCKE = "dokumentregister_zeiger";

const glockeId = (z) => `${VORSCHLAG_GLOCKE}:${z.id}`; const zeigerSatz = (z) => `${ZIEL_WORT[z.ziel.art] || z.ziel.art} ${z.ziel.id} · ${ROLLE_WORT[z.rolle] || z.rolle}`;   // 11.11 rev (R1) : la cloche parle allemand (« Person … · weist nach »), pas la clé du magasin — mêmes mots que ZIEL_ART_LABEL/ZEIGER_ROLLE_LABEL de blicke.js, copiés ici pour ne pas tirer blicke dans le paquet de démarrage
const ZIEL_WORT = Object.freeze({ person: "Person", kasten: "Baustelle", akte: "Akte", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft", schicht: "Schicht", rechnung: "Rechnung", beleg: "Beleg", antrag: "Antrag", dokument: "Dokument" }); const ROLLE_WORT = Object.freeze({ betrifft: "betrifft", weistNach: "weist nach", decktSchichten: "deckt Schichten", rueckgabeVon: "Rückgabe von", anlageZu: "Anlage zu", ersetzt: "ersetzt" });
// ------------------------------------------------------------
//  08.10.2026 · Wortlaut 477 — DEUX ADRESSES QUE LA CLOCHE NE SAIT PAS LIRE.
//  Ces deux cloches partaient vers « bereich:dateien » et « person:<nom> ».
//  `passtZuWho` ne connaît que dispo, dispo:<profil>, ma:*, ma:<id> et
//  konto:<id> : AUCUNE cloche ne les recevait, et `pruefeEmpfaenger` le
//  criait dans la console à chaque envoi. Et « person:<nom> » visait par le
//  NOM, ce que la clause 436 interdit.
//  Tranché (456, recommandation de l'agent) : elles vont à la Verwaltung, la
//  boîte qui tient déjà les documents de la maison (dokument_ablauf,
//  dokument_geloescht, dokumenttyp_wiederhergestellt y vont) ; l'Administrator
//  les voit comme tout avis de la Disposition. Neuf profils écrivent le
//  domaine `dateien` : leur envoyer à chacun une question d'information
//  aurait fait neuf cloches pour une proposition.
// ------------------------------------------------------------
export const DATEIEN_GLOCKE_AN = "dispo:verwaltung";

/** La question d'une proposition, posée à ceux qui rangent les pièces. */
async function vorschlagGlocke(z) {
  try {
    return await notificationsRepository.sende({
      an: DATEIEN_GLOCKE_AN, typ: VORSCHLAG_GLOCKE, prioritaet: "info",
      id: glockeId(z),
      titel: "Vorgeschlagener Zeiger wartet auf Bestätigung",
      text: zeigerSatz(z),
      ziel: { view: "datencenter" },   // 01.10 : « tab » est le monde du Mitarbeiter ; le Datencenter est une VUE de la Disposition (banc interaktion.notif-ziele-existent)
    });
  } catch (e) { console.warn("[dokumentregister] Vorschlag nicht zugestellt", e); return null; }
}

/** La réponse retire la question. */
async function vorschlagGlockeZurueck(z) {
  try { return await notificationsRepository.zurueckziehen(glockeId(z)); }
  catch (e) { console.warn("[dokumentregister] Vorschlag-Glocke blieb stehen", e); return null; }
}

/** LE RETRAIT D'UN RATTACHEMENT CONFIRMÉ SE DIT À CELUI QUI L'AVAIT POSÉ.
 *  Défaut C7 du concept : « un retrait de pièce ne dit pas quelle décision
 *  perd son appui ». Un lien jamais confirmé, lui, ne sonne pas : personne ne
 *  s'appuyait dessus. */
// 477 : `gesetztVon` est un NOM (clause 436 : jamais une cible) ; il reste
// dans le texte, pour que le lecteur sache qui l'avait posé.
const poseurVon = (z, von) => (z.gesetztVon && z.gesetztVon !== von ? String(z.gesetztVon) : "");
async function zeigerGlocke(z, { art, grund, von }) {
  if (!z.bestaetigt) return null;
  const poseur = poseurVon(z, von);
  // 05.11.2026 — CHAQUE FAIT RETIRE SON CONTRAIRE (§11.1). La clôture retire la
  // cloche « wieder geöffnet », la réouverture celle de la clôture : sinon une
  // seconde réouverture retrouvait sa cloche identique d'avant, `sende` la
  // reconnaissait, et personne n'apprenait que le lien était revenu.
  const gegen = art === "geschlossen" ? "geoeffnet" : "geschlossen";
  try { await notificationsRepository.zurueckziehen(`${ZEIGER_GLOCKE}:${gegen}:${z.id}`); } catch { /* best-effort */ }
  try {
    return await notificationsRepository.sende({
      an: DATEIEN_GLOCKE_AN, typ: ZEIGER_GLOCKE, prioritaet: "wichtig",
      id: `${ZEIGER_GLOCKE}:${art}:${z.id}`,
      titel: art === "geschlossen"
        ? "Zuordnung eines Dokuments wurde zurückgenommen"
        : "Zurückgenommene Zuordnung wurde wieder geöffnet",
      text: `${zeigerSatz(z)}${poseur ? " · " + poseur : ""}${grund ? " · " + grund : ""}`,
      ziel: { view: "datencenter" },   // 01.10 : « tab » est le monde du Mitarbeiter ; le Datencenter est une VUE de la Disposition (banc interaktion.notif-ziele-existent)
    });
  } catch (e) { console.warn("[dokumentregister] Zeiger-Glocke nicht zugestellt", e); return null; }
}


/** UN PASSAGE DE SEMIS LAISSE UNE LIGNE, PAS MILLE (règle n°158 : aucune
 *  écriture muette ; et un journal doit rester lisible). La ligne porte le
 *  COMPTE : lues, inscrites, complétées, inchangées, refusées. Un passage qui
 *  n'a rien écrit n'a rien à raconter. */
async function saatSpur(was, bericht, von, grund = "") {
  if (!bericht.neu && !bericht.ergaenzt) return;
  try {
    await logEreignis({
      aktion: "dokumentregister_saat", domaene: REGISTER_BEREICH, akteur: von,
      ref: was, details: { was, gelesen: bericht.gelesen, neu: bericht.neu,
        ergaenzt: bericht.ergaenzt, unveraendert: bericht.unveraendert,
        abgelehnt: bericht.abgelehnt.length },
      ...(grund ? { grund } : {}),
    });
  } catch { /* la trace réessaiera : elle ne défait pas l'écriture */ }
}

// ------------------------------------------------------------
//  LES FICHES
// ------------------------------------------------------------
const _registerRoh = {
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
   *  @rueckweg ficheZuruecknehmen
   *  `fiche` est une fiche du modèle (celle que `ausLeserEintrag` rend, ou une
   *  fiche née au registre). Rend `{ wurzel, neu, geaendert, fiche }`.
   *  Un dépôt rejoué ne crée rien : il complète ce qui manquait, et le dit.
   */
  async ablegen(fiche, { von = null, jetzt = null, grund = "" } = {}) {
    const neuFiche = normRegisterDokument(fiche);
    if (!neuFiche) return { refus: refus("ohne_wurzel") };
    const am = jetzt || jetztIso();
    // L'ÉTAT SE RELIT PAR LA PORTE DE LECTURE DE CE MAGASIN, pas par un
    // raccourci privé : c'est elle que le balayage des portes voit, et c'est
    // elle qui dira demain « lu chez les tables » au lieu du magasin KV.
    const alle = await _registerRoh.liste();
    const alt = alle.find((f) => f.wurzel === neuFiche.wurzel) || null;
    const erg = ficheVereinen(alt, {
      ...neuFiche,
      erstelltAm: neuFiche.erstelltAm || am,
      erstelltVon: neuFiche.erstelltVon || von,
      geaendertAm: am,
    });
    // RIEN N'A CHANGÉ : on n'écrit pas, on ne trace pas un geste qui n'a rien
    // fait (un journal doit rester lisible après un semis rejoué) — et on le
    // NOMME (`unveraendert`) au lieu de rendre un silence : le second clic
    // entre dans le récit, doctrine K1690.
    if (erg.neu === false && erg.geaendert === false) return { wurzel: erg.fiche.wurzel, neu: false, geaendert: false, unveraendert: true, fiche: erg.fiche };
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
   *  RETIRER UNE FICHE QUE RIEN N'A JAMAIS UTILISÉE (la porte de retour de
   *  `ablegen`). Elle exige son motif, et elle est BORNÉE : une fiche sur
   *  laquelle un Zeiger existe — ouvert ou clos — ne se retire pas, parce
   *  qu'un Zeiger clos porte son motif et son auteur et qu'il est la preuve
   *  d'un usage passé. Ce qui se retire, c'est une inscription que personne
   *  n'a jamais employée : exactement les pièces que le semis signale
   *  « ohne_zeiger ».
   *
   *  ELLE NE TOUCHE AUCUN ORIGINAL : la pièce reste chez sa source, avec ses
   *  octets. Le registre ne possède que l'identité, et c'est elle seule qu'on
   *  reprend ici.
   */
  async ficheZuruecknehmen(wurzel, { von = null, jetzt = null, grund = "" } = {}) {
    const w = String(wurzel == null ? "" : wurzel).trim();
    if (!w) return { refus: refus("ohne_wurzel") };
    if (!String(grund || "").trim()) return { refus: refus("ohne_grund", { wurzel: w }) };
    const alle = await _registerRoh.liste();
    const alt = alle.find((f) => f.wurzel === w) || null;
    if (!alt) return { refus: refus("ohne_wurzel", { wurzel: w }) };
    const zeiger = await _registerZeigerRoh.zeiger(w);
    if (zeiger.length) return { refus: refus("fiche_in_gebrauch", { wurzel: w, zeiger: zeiger.length }) };
    await sSet(REGISTER_KEY, alle.filter((f) => f.wurzel !== w), { entfernen: [w], grund });   // 3.5.4 (Listen-Wache) : le retrait est annoncé
    invalidateRegister();
    try {
      await logEreignis({
        aktion: "dokumentregister_zurueckgenommen",
        domaene: REGISTER_BEREICH, akteur: von, ref: w,
        details: { kategorie: alt.kategorie, quelleIds: alt.herkunft.quelleIds }, grund: String(grund).trim(),
      });
    } catch { /* la trace réessaiera */ }
    return { wurzel: w, zurueckgenommen: true, jetzt: jetzt || null };
  },

  /**
   *  UN LOT DE FICHES, pour le semis (concept §12). Une seule lecture, une
   *  seule écriture, et le COMPTE de ce qui a été fait, source par source :
   *  « un échec partiel ne s'annonce pas comme une production intacte ».
   *  Les fiches qui échouent sont nommées, et celles qui précèdent restent
   *  écrites : on compte ce qui a été écrit.
   *  @rueckweg ficheZuruecknehmen
   */
  async ablegenViele(fichen, { von = null, jetzt = null } = {}) {
    const am = jetzt || jetztIso();
    const alle = await _registerRoh.liste();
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
      else if (erg.geaendert === false) { bericht.unveraendert += 1; continue; }
      liste = setzeFiche(liste, erg.fiche);
    }
    // L'ÉCRITURE EST ELLE-MÊME LE REFUS DU REJEU : un second passage ne change
    // aucune fiche, donc la liste est la même, donc rien n'est écrit.
    if (liste !== alle) await sSet(REGISTER_KEY, liste);
    if (liste !== alle) invalidateRegister();
    await saatSpur("dokumente", bericht, von);
    return bericht;
  },
};

// ------------------------------------------------------------
//  LES ZEIGER
// ------------------------------------------------------------
const _registerZeigerRoh = {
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
    const fiche = await _registerRoh.fuerWurzel(z.wurzel);
    if (!fiche) return { refus: refus("ohne_wurzel", { wurzel: z.wurzel }) };

    const alle = await _registerZeigerRoh.zeiger();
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
    // Une PROPOSITION est une question : elle sonne, et sa cloche porte l'id
    // du Zeiger pour que la même proposition ne sonne jamais deux fois.
    const meldung = erg.zeiger.bestaetigt ? null : await vorschlagGlocke(erg.zeiger);
    return { id: erg.zeiger.id, neu: erg.neu, geaendert: erg.geaendert, zeiger: erg.zeiger, meldung };
  },

  /**
   *  RETIRER UN RATTACHEMENT (porte `zeigerSchliessen`) : le lien se CLÔT avec
   *  son motif, il ne s'efface pas. Sans motif, la porte refuse : une
   *  couverture qui tombe doit pouvoir dire pourquoi.
   */
  async zeigerSchliessen(id, { von = null, jetzt = null, grund = "" } = {}) {
    const alle = await _registerZeigerRoh.zeiger();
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
    await vorschlagGlockeZurueck(erg.zeiger);
    const meldung = await zeigerGlocke(erg.zeiger, { art: "geschlossen", grund: erg.zeiger.grund, von });
    return { id: erg.zeiger.id, zeiger: erg.zeiger, meldung };
  },

  /**
   *  ROUVRIR UN RATTACHEMENT CLOS PAR ERREUR (la porte de retour de
   *  `zeigerSchliessen`). Elle exige son motif, comme la clôture : défaire une
   *  décision est une décision. Elle ne fabrique rien — le lien retrouve
   *  exactement ce qu'il était, son auteur et sa date d'origine comprises — et
   *  elle le DIT à celui qui s'appuyait dessus.
   *
   *  POURQUOI ELLE EXISTE. Sans elle, une clôture par erreur serait sans
   *  retour : l'identifiant d'un Zeiger se calcule, donc reposer le même
   *  rattachement retrouverait le lien clos et ne le réouvrirait pas (c'est la
   *  garde du modèle, et elle est juste). La règle de la maison est de
   *  vérifier la porte de retour AVANT de poser celle de l'aller.
   */
  async zeigerWiederOeffnen(id, { von = null, jetzt = null, grund = "" } = {}) {
    const alle = await _registerZeigerRoh.zeiger();
    const alt = alle.find((x) => x.id === String(id || "").trim()) || null;
    if (!alt) return { refus: refus("ohne_ziel", { id: id || null }) };
    if (!alt.geschlossenAm) return { id: alt.id, geaendert: false, zeiger: alt };
    if (!String(grund || "").trim()) return { refus: refus("ohne_grund", { id: alt.id }) };
    const z = normZeiger({ ...alt, geschlossenAm: null, geschlossenVon: null, grund: null });
    await sSet(REGISTER_ZEIGER_KEY, setzeZeiger(alle, z));
    invalidateRegister();
    try {
      await logEreignis({
        aktion: "dokumentregister_zeiger_wieder_geoeffnet",
        domaene: REGISTER_BEREICH, akteur: von, ref: z.wurzel,
        details: { ziel: z.ziel, rolle: z.rolle, geschlossenAm: alt.geschlossenAm, geschlossenVon: alt.geschlossenVon },
        grund: String(grund).trim(),
      });
    } catch { /* la trace réessaiera */ }
    const meldung = await zeigerGlocke(z, { art: "geoeffnet", grund: String(grund).trim(), von });
    // 24.10.2026 · LOT T10 (gate sweep ⑩) — LA QUESTION RETIRÉE DOIT REVENIR.
    //
    // Mesuré : BEWEIS-BANC-2026-12-04.jsonl:540, `avis: []`. Le Zeiger joué
    // naît d'une PROPOSITION (`herkunft: "vorschlag"` → `bestaetigt: false`,
    // l.356), et `zeigerGlocke` ne sonne — à juste titre — que pour un lien
    // CONFIRMÉ : « un lien jamais confirmé ne sonne pas : personne ne
    // s'appuyait dessus » (l.155-158).
    //
    // CE QUE PERSONNE N'AVAIT VU. La clôture, elle, retire la question de la
    // proposition (`vorschlagGlockeZurueck`, l.408) — et sans condition. Une
    // proposition close puis ROUVERTE redevenait donc « en attente de
    // confirmation » pendant que sa question avait disparu de la boîte de la
    // Verwaltung : plus personne ne pouvait la confirmer, parce que plus
    // personne ne la voyait. Le retrait avait son pendant, la pose non.
    //
    // La question se repose donc par la MÊME fabrique et sous le MÊME
    // identifiant (`dokumentregister_vorschlag:<id>`, l.117) : reposer deux
    // fois ne sonne qu'une fois (règle 19).
    const frage = z.bestaetigt ? null : await vorschlagGlocke(z);
    return { id: z.id, geaendert: true, zeiger: z, jetzt: jetzt || null, meldung, frage };
  },

  /**
   *  CONFIRMER OU ÉCARTER UNE PROPOSITION (portes `vorschlagBestaetigen` et
   *  `vorschlagVerwerfen`). Écarter demande un motif, comme la libération d'un
   *  Tankbeleg proposé (Wortlaut du 25.07, §34) : écarter la proposition, c'est
   *  la clore.
   */
  async vorschlagBestaetigen(id, { von = null, jetzt = null } = {}) {
    const alle = await _registerZeigerRoh.zeiger();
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
    // La question est tranchée : on la retire de la file, avec l'id qui l'y
    // avait posée. C'est par sa disparition que le lecteur l'apprend.
    await vorschlagGlockeZurueck(z);
    return { id: z.id, neu: false, geaendert: true, zeiger: z };
  },

  async vorschlagVerwerfen(id, { von = null, jetzt = null, grund = "" } = {}) {
    if (!String(grund || "").trim()) return { refus: refus("ohne_grund", { id: id || null }) };
    return _registerZeigerRoh.zeigerSchliessen(id, { von, jetzt, grund });
  },

  /**
   *  UN LOT DE ZEIGER, pour le semis. Mêmes règles que `ablegenViele` : une
   *  lecture, une écriture, le compte de ce qui a été fait. Un Zeiger dont la
   *  fiche n'est pas au registre est REFUSÉ et nommé, pas rangé en silence.
   */
  async zeigerSetzenViele(liste, { von = null, jetzt = null } = {}) {
    const am = jetzt || jetztIso();
    const fichen = await _registerRoh.liste();
    const bekannt = new Set(fichen.map((f) => f.wurzel));
    const alle = await _registerZeigerRoh.zeiger();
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
      else if (erg.geaendert === false) { bericht.unveraendert += 1; continue; }
      aus = setzeZeiger(aus, erg.zeiger);
    }
    // Même refus du rejeu que pour les fiches : rien de changé, rien d'écrit.
    if (aus !== alle) await sSet(REGISTER_ZEIGER_KEY, aus);
    if (aus !== alle) invalidateRegister();
    await saatSpur("zeiger", bericht, von);
    return bericht;
  },
};

// ------------------------------------------------------------
//  DEUX REPOSITORIES, DEUX FILES — ET DEUX EXPORTS, POUR ÊTRE BALAYÉS.
//
//  La forme est celle que le balayage des portes exige et qu'il sait lire
//  (`scripts/v10/gardes/gate-sweep.mjs`, `repositoriesVon`) : un export par
//  magasin, `seriellesRepository(CLÉ, _objetNu, { nurLesen, wache })`, avec le
//  domaine en LITTÉRAL dans l'appel. Mesuré : bâtir la façade d'abord et
//  n'exporter qu'elle laissait les onze contrôles ne voir AUCUNE de ces portes
//  — le défaut connu de `dokumentAblage`, dont 49 portes échappent au
//  balayage. Une porte qu'on ne mesure pas est une porte qu'on ne vérifie pas.
// ------------------------------------------------------------
export const dokumentregisterRepository = seriellesRepository(REGISTER_KEY, _registerRoh, {
  nurLesen: ["liste", "fuerWurzel"],
  wache: torWache("dateien", { ohneWache: [] }),
});

export const dokumentregisterZeigerRepository = seriellesRepository(REGISTER_ZEIGER_KEY, _registerZeigerRoh, {
  nurLesen: ["zeiger"],
  wache: torWache("dateien", { ohneWache: [] }),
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
  ...dokumentregisterRepository,
  ...dokumentregisterZeigerRepository,
  stand,
  ausLeserEintrag,
  wurzelVon: registerWurzel,
  zeigerId,
};
