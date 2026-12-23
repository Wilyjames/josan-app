// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LE MAGASIN DES DOSSIERS.
//  (« Le system des dossier doit etre programmer.. » ; lot F du concept
//  SMART v2, §8 ; dessin de la clause 427.)
//
//  UNE SEULE CLÉ, UNE SEULE FILE. Les dossiers vivent dans app_state sous
//  « state:dossiers », lus par `sGet` et écrits par `sSet` comme les autres
//  magasins de la maison ; chaque écriture passe par `seriellesRepository`
//  (une file par clé, tous les écrivains). Un dossier appartient à la
//  maison, pas à un appareil : il est partagé (§8.2), il voyage.
//
//  LA RÈGLE VIT DANS `lib/smart/dossierBestand.js`, pas ici : ce fichier
//  LIT la liste, applique la fonction pure, appelle la PORTE DE L'HÔTE
//  quand le geste en a une, puis écrit ce que la règle rend. Un refus de la
//  règle ({ refus }) est rendu tel quel, rien n'est écrit.
//
//  LES PORTES DE L'HÔTE, ET PAS DE SECONDE VÉRITÉ.
//    · décider et fermer → `koordinationRepository.entscheidungSchliessen`,
//      le registre des décisions nommées que la file lit (`welt.akten`) : le
//      fait quitte la Lage ET l'Entscheidungsfeld, avec son motif.
//    · reporter → `entscheidungVertagen`, que le Kompass lit.
//    · rouvrir → `entscheidungZuruecknehmen` / `entscheidungAufschubZuruecknehmen`,
//      les deux chemins de retour de la Koordination.
//    · passer le témoin → la cloche (`notificationsRepository.sende`).
//  La porte d'abord, le dossier ensuite : si la porte refuse, le dossier
//  ne prétend rien (doctrine B, « une écriture échouée ne se raconte pas »).
//
//  LE DROIT EST JUGÉ ICI, AVANT D'ÉCRIRE. Sans profil, personne n'écrit
//  dans un dossier, et le refus laisse sa trace (`zugriffVerweigert`).
//  CHAQUE GESTE LAISSE SA LIGNE AU VERLAUF DE LA MAISON (règle n°158), en
//  plus de la chronique du dossier. Un geste qui exige un motif l'exige à
//  la porte même. Une décision prévient le responsable du fait.
//
//  TROIS ÉTATS À LA LECTURE : `null` quand le magasin n'a pas répondu (il
//  LÈVE, react-query le porte), `[]` lu et vide, liste lue.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { logEreignis, ohneWarten, zugriffVerweigert } from "../../lib/verlauf.js";
import { istProfil } from "../../lib/roles.js"; import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { koordinationRepository } from "../koordination/repository.js";
import { faktAbdruck } from "../../lib/kompass.js";
import {
  dossierAnlegen, dossiersAbgleichen, dossierAufschieben, dossierEntscheiden,
  dossierLoesungBestaetigen, dossierWiederOeffnen, dossierWeitergeben,
  dossierKetteVermerken, DOSSIER_STAND,
} from "../../lib/smart/dossierBestand.js";

export const DOSSIER_KEY = "state:dossiers";
export const DOSSIER_QK = ["smart", "dossiers"];
export const DOSSIER_DOMAENE = "dossier";
export const DOSSIER_MELDUNG_TYP = "dossier_weitergegeben";

/** Le mot du refus de droit : une clé allemande, l'écran la traduit. */
export const DOSSIER_RECHT_TEXT = "Ohne Profil wird in keinem Dossier geschrieben.";

const nurListe = (v) => (Array.isArray(v) ? v : null);

/** Le droit, jugé AVANT d'écrire. Rend le texte du refus, ou null. */
const rolleFehler = async (rolle, porte) => {
  if (istProfil(clean(rolle))) return null;
  await zugriffVerweigert({ domaene: DOSSIER_DOMAENE, porte, rolle: rolle || null, grund: DOSSIER_RECHT_TEXT });
  return DOSSIER_RECHT_TEXT;
};
const rechtRefus = (text) => ({ refus: { code: "kein_recht", text } });
/** Une porte de l'hôte a refusé : son mot, tel quel. */
const tuerRefus = (e) => ({ refus: { code: "tuer", text: clean(e && e.message) || "Die Tür hat abgelehnt." } });

/** Une cloche ne doit jamais faire échouer le geste métier déjà écrit. */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[dossier] notification", e); }
}

/** La ligne au Verlauf de la maison : best-effort, un journal muet ne
 *  défait pas un dossier écrit. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: DOSSIER_DOMAENE, ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[dossier] Verlauf", err); }
}

const faktArgs = (d) => {
  const f = (d && d.fakt) || {};
  return {
    id: d.faktId, regel: f.regel || null, sid: f.sid || null, baustelle: f.baustelle || null,
    besitzer: f.besitzer || null, text: f.text || null,
  };
};

/** Le responsable du fait apprend ce qui a été décidé chez lui. */
const besitzerMelden = (d, { titel, text }) => {
  const b = d && d.fakt && d.fakt.besitzer;
  if (!b) return null;
  return melde({ id: `dossier:${d.id}:v${d.version}`, an: `dispo:${b}`, typ: "dossier_entschieden",
    prioritaet: "info", titel, text, ziel: { view: "lage", dossierId: d.id } });
};

const roh = {
  /** Lecture pure, hors file. UNE CLÉ ABSENTE EST UN REGISTRE VIDE (avant le
   *  premier dossier, la base n'a aucune ligne) ; le silence du magasin LÈVE. */
  async liste() {
    const v = await sGet(DOSSIER_KEY, null);
    return nurListe(v) || [];
  },

  /** ① Un dossier naît sur un fait. Idempotent : le dossier en cours est rendu. */
  async anlegen({ fakt, profil = null, wer = null, rolle = null, woche = null, jetzt = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.anlegen");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    const r = dossierAnlegen(alt, { fakt, profil: profil || rolle, wer, rolle, woche, jetzt: jetzt || new Date().toISOString() });
    if (r.refus || !r.neu) {
      if (!r.refus && r.liste !== alt) await sSet(DOSSIER_KEY, r.liste);
      return r;
    }
    await sSet(DOSSIER_KEY, r.liste);
    await spure({ aktion: "dossier_angelegt", akteur: wer, rolle, ref: r.dossier.id,
      nachher: DOSSIER_STAND.OFFEN, details: { faktId: r.dossier.faktId, regel: r.dossier.fakt.regel, nr: r.dossier.nr } });
    return r;
  },

  /** ② La file parle : les dossiers constatent. Rien n'est écrit si rien n'a
   *  changé ; chaque constat laisse sa ligne, au nom de Josan qui l'a vu. */
  async abgleichen({ welt, profil = null, woche = null, jetzt = null } = {}) {
    // Le constat écrit aussi : il se fait au nom d'un profil, jamais d'un inconnu.
    const fehler = await rolleFehler(profil, "dossierRepository.abgleichen");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    const r = dossiersAbgleichen(alt, { welt, profil, woche, jetzt: jetzt || new Date().toISOString(), nurProfil: profil });   // R3.3 P2 : seul le propriétaire du dossier persiste son constat
    if (!r.geaendert) return r;
    await sSet(DOSSIER_KEY, r.liste);
    for (const ev of r.ereignisse) {
      // Chaque constat sous son code ÉCRIT EN CLAIR : le balayage K-1676 et le
      // gate-sweep lisent les codes là où ils sont émis ; un code passé par
      // variable leur serait invisible.
      const b = { akteur: "Josan", rolle: profil || null, ref: ev.dossierId, details: { beobachtet: true, nr: (r.liste.find((x) => x && x.id === ev.dossierId) || {}).nr } };
      if (ev.aktion === "dossier_fakt_geaendert") await spure({ aktion: "dossier_fakt_geaendert", ...b });
      else if (ev.aktion === "dossier_loesung_festgestellt") await spure({ aktion: "dossier_loesung_festgestellt", ...b });
      else if (ev.aktion === "dossier_fakt_wieder_da") await spure({ aktion: "dossier_fakt_wieder_da", ...b });
      else if (ev.aktion === "dossier_aufschub_abgelaufen") await spure({ aktion: "dossier_aufschub_abgelaufen", ...b });
      else if (ev.aktion === "dossier_entschieden") await spure({ aktion: "dossier_entschieden", ...b });
    }
    return r;
  },

  /** ③ Reporter : la porte de la Koordination d'abord (le Kompass la lit). */
  async aufschieben({ id, bis, grund, wer, rolle = null, jetzt = null, version = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.aufschieben");
    if (fehler) return rechtRefus(fehler);
    if (!clean(grund)) return { refus: { code: "grund_fehlt", text: "Dieser Schritt braucht einen Grund." } };
    const now = jetzt || new Date().toISOString();
    const alt = await roh.liste();
    const probe = dossierAufschieben(alt, id, { bis, grund, wer, rolle, jetzt: now, version });
    if (probe.refus) return probe;
    const d = alt.find((x) => x && x.id === id);
    // Lot D1 (LAUF 4) — LE DOSSIER D'ABORD, LE REPORT ENSUITE. Deux onglets
    // qui reportent le même dossier : la collision de l'onglet périmé se
    // révèle à `sSet(DOSSIER_KEY)`, le geste se rejoue (mitWiederholung) et
    // la relecture le refuse sur la version. Écrit avant, son report restait
    // dans state:koordination. Le report ne s'écrit donc qu'une fois le
    // dossier écrit ; si la porte refuse alors, le dossier reprend la liste
    // lue (`alt`) : ni report de trop, ni dossier qui prétend un report.
    await sSet(DOSSIER_KEY, probe.liste);
    try {
      await koordinationRepository.entscheidungVertagen({ ...faktArgs(d), bis, grund: clean(grund), wer,
        abdruck: faktAbdruck(d.fakt || {}) });
    } catch (e) { await sSet(DOSSIER_KEY, alt); return tuerRefus(e); }
    await spure({ aktion: "dossier_aufgeschoben", akteur: wer, rolle, ref: id, grund: clean(grund),
      vorher: d.stand, nachher: DOSSIER_STAND.AUFGESCHOBEN, details: { faktId: d.faktId, bis, nr: d.nr } });
    return probe;
  },

  /** ④ Décider. `erledigen` passe par le registre des décisions nommées. */
  async entscheiden({ id, text, erledigen = true, wer, rolle = null, jetzt = null, version = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.entscheiden");
    if (fehler) return rechtRefus(fehler);
    if (!clean(text)) return { refus: { code: "text_fehlt", text: "Eine Entscheidung braucht ihren Wortlaut." } };
    const now = jetzt || new Date().toISOString();
    const alt = await roh.liste();
    const probe = dossierEntscheiden(alt, id, { text, erledigen, wer, rolle, jetzt: now, version });
    if (probe.refus) return probe;
    const d = alt.find((x) => x && x.id === id);
    if (erledigen) {
      try {
        await koordinationRepository.entscheidungSchliessen({ ...faktArgs(d), grund: clean(text), wer,
          ziel: (d.fakt && d.fakt.ziel) || null });
      } catch (e) { return tuerRefus(e); }
    }
    await sSet(DOSSIER_KEY, probe.liste);
    await spure({ aktion: "dossier_entschieden", akteur: wer, rolle, ref: id, grund: clean(text),
      vorher: d.stand, nachher: probe.dossier.stand, details: { faktId: d.faktId, erledigen: !!erledigen, nr: d.nr } });
    // Fermer prévient déjà le responsable par la Koordination ; une décision
    // qui ne ferme pas le prévient ici.
    if (!erledigen) await besitzerMelden(probe.dossier, { titel: "Entscheidung im Dossier",
      text: `${clean(d.fakt && d.fakt.text)}: ${clean(text)} (${clean(wer)})` });
    return probe;
  },

  /** ⑤ Confirmer la résolution que la file a constatée. */
  async loesungBestaetigen({ id, wer, rolle = null, text = null, jetzt = null, version = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.loesungBestaetigen");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    const r = dossierLoesungBestaetigen(alt, id, { wer, rolle, text, jetzt: jetzt || new Date().toISOString(), version });
    if (r.refus) return r;
    const d = alt.find((x) => x && x.id === id);
    await sSet(DOSSIER_KEY, r.liste);
    await spure({ aktion: "dossier_loesung_bestaetigt", akteur: wer, rolle, ref: id, grund: clean(text) || null,
      vorher: d.stand, nachher: DOSSIER_STAND.ERLEDIGT,
      details: { faktId: d.faktId, festgestelltAm: d.loesung ? d.loesung.festgestelltAm : null, nr: d.nr } });
    await besitzerMelden(r.dossier, { titel: "Dossier erledigt",
      text: `${clean(d.fakt && d.fakt.text)}: Lösung bestätigt (${clean(wer)})` });
    return r;
  },

  /** ⑥ Rouvrir, par les chemins de retour de la Koordination. */
  async wiederOeffnen({ id, grund, wer, rolle = null, jetzt = null, version = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.wiederOeffnen");
    if (fehler) return rechtRefus(fehler);
    if (!clean(grund)) return { refus: { code: "grund_fehlt", text: "Dieser Schritt braucht einen Grund." } };
    const alt = await roh.liste();
    const probe = dossierWiederOeffnen(alt, id, { grund, wer, rolle, jetzt: jetzt || new Date().toISOString(), version });
    if (probe.refus) return probe;
    const d = alt.find((x) => x && x.id === id);
    // Ce que la Koordination ne porte pas (une résolution confirmée, un
    // registre déjà retiré ailleurs) ne bloque pas le retour du dossier.
    const nichtGefunden = (e) => /nicht gefunden/i.test(clean(e && e.message));
    try {
      if (d.stand === DOSSIER_STAND.ERLEDIGT && d.abschluss && d.abschluss.art === "entscheidung") {
        await koordinationRepository.entscheidungZuruecknehmen({ id: d.faktId, grund: clean(grund), wer });
      } else if (d.stand === DOSSIER_STAND.AUFGESCHOBEN && d.aufschub && d.aufschub.bis) {
        await koordinationRepository.entscheidungAufschubZuruecknehmen({
          lfd: `${d.faktId}|vertagt|${d.aufschub.bis}`, grund: clean(grund), wer });
      }
    } catch (e) { if (!nichtGefunden(e)) return tuerRefus(e); }
    // 17.10.2026 (BUGS-947 · train 4, N1) — ROUVRIR PREVIENT CELUI QUI AVAIT
    // CLOS : sa decision ne tient plus, et il ne doit pas l'apprendre par
    // hasard. Meme regle que `weitergeben` juste dessous : la cloche part
    // d'abord, id deterministe (un rejeu remplace l'avis) ; on ne se sonne
    // pas soi-meme (precedent qmFreigabe).
    const klosRolle = clean(d.abschluss && d.abschluss.rolle) || "master";
    if (klosRolle !== clean(rolle)) {
      try {
        await notificationsRepository.sende({ id: `dossier-wieder:${id}:v${probe.dossier.version}`,
          an: `dispo:${klosRolle}`, typ: DOSSIER_MELDUNG_TYP, prioritaet: "wichtig",
          titel: "Dossier wieder geöffnet",
          text: [clean(d.fakt && d.fakt.text), clean(grund)].filter(Boolean).join(": "),
          von: rolle || null, ziel: { view: "lage", dossierId: id } });
      } catch (e) { return tuerRefus(e); }
    }
    await sSet(DOSSIER_KEY, probe.liste);
    await spure({ aktion: "dossier_wieder_geoeffnet", akteur: wer, rolle, ref: id, grund: clean(grund),
      vorher: d.stand, nachher: DOSSIER_STAND.OFFEN, details: { faktId: d.faktId, nr: d.nr } });
    return probe;
  },

  /** ⑦ Passer le témoin : la cloche part d'abord ; sans elle, rien n'est noté. */
  async weitergeben({ id, an, anLabel = null, notiz = null, wer, rolle = null, jetzt = null, version = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.weitergeben");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    const probe = dossierWeitergeben(alt, id, { an, notiz, wer, rolle, jetzt: jetzt || new Date().toISOString(), version });
    if (probe.refus) return probe;
    const d = alt.find((x) => x && x.id === id);
    try {
      await notificationsRepository.sende({ id: `dossier-relais:${id}:v${probe.dossier.version}`,
        an: `dispo:${clean(an)}`, typ: DOSSIER_MELDUNG_TYP, prioritaet: "wichtig",
        titel: "Dossier weitergegeben",
        text: [clean(d.fakt && d.fakt.text), clean(notiz)].filter(Boolean).join(": "),
        von: rolle || null, ziel: { view: "lage", dossierId: id } });
    } catch (e) { return tuerRefus(e); }
    await sSet(DOSSIER_KEY, probe.liste);
    await spure({ aktion: "dossier_weitergegeben", akteur: wer, rolle, ref: id, grund: clean(notiz) || null,
      nachher: clean(anLabel) || clean(an), details: { faktId: d.faktId, an: clean(an), nr: d.nr } });
    return probe;
  },

  /** ⑧ La chaîne ouverte depuis le dossier : notée. La navigation est le geste. */
  async ketteVermerken({ id, ketteId = null, wer, rolle = null, jetzt = null } = {}) {
    const fehler = await rolleFehler(rolle, "dossierRepository.ketteVermerken");
    if (fehler) return rechtRefus(fehler);
    const alt = await roh.liste();
    const r = dossierKetteVermerken(alt, id, { ketteId, wer, rolle, jetzt: jetzt || new Date().toISOString() });
    if (r.refus) return r;
    // 18.10.2026 — le rejeu reconnu (la chaîne déjà notée) n'écrit ni ne
    // retrace : la pièce se rend telle quelle.
    if (r.unveraendert) return r;
    await sSet(DOSSIER_KEY, r.liste);
    await spure({ aktion: "dossier_kette_geoeffnet", akteur: wer, rolle, ref: id,
      details: { ketteId: ketteId || null } });
    return r;
  },
};

export const _dossierRepositoryRoh = roh;
export const dossierRepository = seriellesRepository(DOSSIER_KEY, roh, { nurLesen: ["liste"], wache: torWache("dossier"), still: ["abgleichen"], verweigert: rechtRefus });   // R3.5.1 · 28.10.2026 : le domaine `dossier` (sans qm) ; le constat d ouverture `abgleichen` est sauté sans trace sans le droit (0 écriture, 0 Verlauf)
// K1-UMZUG-U2 (31.10.2026, fin de fichier) — la porte de la ligne de state:dossiers au KERN (schreib_zeile.dossiers, AUS par défaut).
import "./zeilenTuer.js";
