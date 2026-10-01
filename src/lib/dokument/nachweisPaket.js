// ============================================================
//  K0 · 30.09.2026 — LE NACHWEIS-PAKET, PREMIÈRE FORME : SON MANIFESTE.
//  (Concept Datencenter, clause 267, version 3, §11 ; R16 du concept DB,
//  phase G, avant le 13.10.)
//
//  R16 : « un Nachweis-Paket par Baustelle et par période, généré d'un geste
//  […] avec un manifeste d'empreintes ; le Datencenter (clause 267) en est la
//  source unique ». Ce fichier en pose le cœur : la photographie figée des
//  pièces qu'un objet (AKTE, Kasten, Schicht, personne, véhicule) porte sur
//  une période, lue par le lecteur commun, avec l'empreinte de chaque fichier
//  et les lacunes DÉCLARÉES.
//
//  CE QUE LE PAQUET DIT, ET CE QU'IL NE DIT PAS (concept §11). Les empreintes
//  vérifient l'intégrité par rapport au manifeste ; elles ne prouvent ni la
//  véracité d'un contenu, ni l'identité d'un signataire. Le manifeste l'écrit
//  lui-même (`aussage`), pour que personne ne lui fasse dire plus.
//
//  POURQUOI IL EST TOUJOURS « unvollständig » EN K0. La couverture des
//  exigences (concept §8) n'est construite qu'en K2 : sans elle, aucun paquet
//  ne peut affirmer que tout ce qui était exigé est là. La lacune
//  `deckung_nicht_bewertet` est donc toujours déclarée, et un fichier d'avant
//  K0 porte une empreinte `nachgerechnet`, jamais `geprueft`. Un paquet
//  incomplet se prépare ; il se présente comme incomplet.
//
//  RIEN N'EST ÉCRIT. La construction relit les fichiers pour les peser
//  (`dateiEmpreinte`, lib/files.js) et rend un objet ; le téléchargement est
//  l'affaire de l'écran. Les droits sont ceux de la lecture qui a produit les
//  entrées : le paquet n'ajoute aucune pièce qu'elle ne portait pas, et il ne
//  nomme pas ce qu'elle a tenu hors de vue.
//
//  ============================================================
//  01.10.2026 · K1, LA COUCHE QUE L'ÉCRAN DE L'AUDIT-PROBE APPELLE.
//  (Accord de la fenêtre intégratrice du 01.10 : un seul bouton, posé par la
//  mission S5 ; cette fenêtre livre la couche SANS écran. Concept DB R16,
//  déclaration due le 13.10.2026.)
//
//  Quatre ajouts, et aucun changement de ce que K0 rendait :
//   ① PLUSIEURS OBJETS VISÉS (`ziele`). Un paquet « par AKTE » doit porter les
//     pièces de l'AKTE ET celles de ses Kästen : les LN papier ne pointent que
//     sur leur Kasten (C5), aucune ne pointe sur l'AKTE. L'appelant nomme donc
//     tous les objets du périmètre, le manifeste les ÉCRIT (`ziele`), et une
//     AKTE nommée seule déclare la lacune `akte_ohne_kaesten` : le paquet dit
//     quel périmètre il a lu plutôt que de laisser croire qu'il a tout vu.
//   ② LES POINTS EXAMINÉS (`befunde`), ceux de l'Audit-Probe. `null` veut dire
//     qu'ils n'ont pas été relevés (lacune `befunde_unbekannt`), `[]` qu'ils
//     l'ont été et que rien n'est ouvert. Un point `gedeckt: false` entre comme
//     lacune, un point `gedeckt: null` entre comme NON ÉVALUÉ : « il n'obtient
//     pas un dossier déclaré complet parce que l'export a réussi ».
//   ③ LE PAQUET CORRIGÉ (`ersetztDurch`). Le lien en arrière existait déjà
//     (`vorgaengerSumme`) ; le lien en avant se pose APRÈS coup, et il ne doit
//     pas casser la somme d'une photographie déjà figée. `nachweisPaketSumme`
//     écarte donc `manifestSumme` et `ersetztDurch` : un paquet marqué
//     « remplacé » se vérifie encore. La marque ne s'ajoute PAS par défaut (un
//     paquet neuf n'a pas la clé), pour que la somme de K0 reste la même.
//   ④ LA VÉRIFICATION ET LA CHAÎNE (`nachweisPaketPruefen`,
//     `nachweisPaketKette`) : la somme recalculée, et une suite de corrections
//     dont chaque maillon nomme son prédécesseur.
// ============================================================
import { fuerObjekt } from "./leser.js";
import { sha256Hex } from "./empreinte.js";

export const PAKET_ART = "josan-nachweis-paket";
export const PAKET_MODELL_VERSION = 1;

/** Les lacunes qu'un manifeste peut déclarer. Chaque code a son texte
 *  d'écran allemand, traduit à la lecture (règle des six langues). */
export const PAKET_LUECKEN = {
  deckung_nicht_bewertet: "Anforderungsdeckung noch nicht bewertet: das Paket belegt keine Vollständigkeit.",
  quellen_unbekannt: "Nicht bekannt, ob alle Datenquellen gelesen wurden.",
  quelle_nicht_lesbar: "Datenquelle nicht lesbar: ihre Dokumente fehlen möglicherweise.",
  zeitraum_unbekannt: "Dokument ohne bekannten Leistungszeitraum: aufgenommen, Zeitraum ungeprüft.",
  ohne_datei: "Eintrag ohne Datei.",
  zustand_uneinheitlich: "Dasselbe Dokument hat an verschiedenen Kästen verschiedene Stände.",
  empreinte_nachgerechnet: "Prüfsumme erst jetzt berechnet: kein Nachweis über den Stand bei Ablage.",
  empreinte_abweichend: "Prüfsumme weicht vom Stand bei Ablage ab: Inhalt geändert.",
  empreinte_datei_fehlt: "Datei nicht mehr im Speicher.",
  empreinte_nicht_berechenbar: "Prüfsumme nicht berechenbar.",
  empreinte_nicht_lesbar: "Speicher nicht erreichbar: Datei ungeprüft.",
  empreinte_nicht_gewogen: "Prüfsumme nicht ermittelt.",
  // 01.10.2026 · K1 — le périmètre et les points examinés.
  akte_ohne_kaesten: "Nur die Dokumente der AKTE selbst: die Kästen dieses Zeitraums wurden nicht mitgegeben, an einen Kasten gehängte Nachweise fehlen daher.",
  befunde_unbekannt: "Die Prüfpunkte wurden nicht erhoben: das Paket sagt nichts über Deckung, nur über Dokumente.",
  befund_offen: "Prüfpunkt offen.",
  befund_nicht_bewertet: "Prüfpunkt nicht bewertet: eine Quelle fehlt oder war nicht lesbar.",
  // 01.10.2026 · K2 — la couverture des exigences, enfin évaluable.
  anforderung_offen: "Anforderung nicht gedeckt.",
  anforderung_nicht_bewertet: "Anforderung nicht bewertet: eine Quelle, eine Regel oder eine Angabe fehlt.",
};

/** Ce que le paquet démontre et ce qu'il ne permet pas de conclure. */
export const PAKET_AUSSAGE = {
  belegt: [
    "Welche Dokumente und Versionen der Josan-Datenbestand zu diesem Objekt und Zeitraum führt, mit Zuordnung und Stand zum Erstellungszeitpunkt.",
    "Dass Dateien mit Prüfsummenstand „geprueft“ seit ihrer Ablage unverändert sind.",
  ],
  nichtBelegt: [
    "Die inhaltliche Richtigkeit eines Dokuments.",
    "Die Identität eines Unterzeichners.",
    "Dass alle Anforderungen erfüllt sind, solange die Deckung nicht bewertet ist.",
    "Dass Dateien mit Prüfsummenstand „nachgerechnet“ dem Stand bei Ablage entsprechen.",
  ],
};

/** JSON canonique : clés triées, pour qu'un même contenu ait toujours la
 *  même empreinte, quelle que soit la machine qui l'écrit. */
export function kanonisch(wert) {
  if (Array.isArray(wert)) return "[" + wert.map(kanonisch).join(",") + "]";
  if (wert && typeof wert === "object") {
    return "{" + Object.keys(wert).filter((k) => wert[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ":" + kanonisch(wert[k])).join(",") + "}";
  }
  return JSON.stringify(wert === undefined ? null : wert);
}

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les objets visés, normalisés : `ziel` seul, ou `ziele` (plusieurs). Le
 *  premier reste `ziel` dans le manifeste, pour que rien de ce que K0 rendait
 *  ne change. Un doublon ne compte qu'une fois. */
function zieleVon(ziel, ziele) {
  const roh = Array.isArray(ziele) && ziele.length ? ziele : (ziel ? [ziel] : []);
  const out = [];
  for (const z of roh) {
    const art = txt(z && z.art);
    const id = txt(z && z.id);
    if (!art || !id) continue;
    if (out.some((x) => x.art === art && x.id === id)) continue;
    out.push({ art, id, bezeichnung: txt(z.bezeichnung) || null });
  }
  if (!out.length) throw new Error("Nachweis-Paket: Ziel fehlt (art und id).");
  return out;
}

/** Les entrées qui touchent L'UN des objets visés, chacune avec les seuls
 *  Zeiger qui la relient à ce périmètre. Une pièce vue par deux objets du
 *  périmètre ne compte qu'une fois : elle n'a qu'une `wurzel`. */
function trefferVon(eintraege, ziele, zeitraum) {
  const jeWurzel = new Map();
  const reihenfolge = [];
  for (const z of ziele) {
    for (const e of fuerObjekt(eintraege, z, { zeitraum })) {
      const schluessel = `${e.wurzel}|${e.versionId || ""}`;
      const alt = jeWurzel.get(schluessel);
      if (!alt) { jeWurzel.set(schluessel, e); reihenfolge.push(schluessel); continue; }
      const zusatz = (e.treffer || []).filter((t) => !(alt.treffer || []).some((x) => x.id === t.id));
      if (zusatz.length) jeWurzel.set(schluessel, { ...alt, treffer: [...(alt.treffer || []), ...zusatz] });
    }
  }
  return reihenfolge.map((k) => jeWurzel.get(k));
}

/** Un point examiné de l'Audit-Probe, rangé sans être interprété. `gedeckt`
 *  est le seul jugement que ce fichier lit : `true` couvert, `false` ouvert,
 *  `null` NON ÉVALUÉ (une source a manqué). Le reste (le libellé du point, son
 *  résultat en mots, ses sources) est repris tel quel pour le manifeste. */
function normBefund(b) {
  if (!b || typeof b !== "object") return null;
  const punkt = txt(b.punkt);
  if (!punkt) return null;
  return {
    punkt,
    ergebnis: txt(b.ergebnis) || null,
    gedeckt: b.gedeckt === true ? true : b.gedeckt === false ? false : null,
    text: txt(b.text) || null,
    quellen: Array.isArray(b.quellen) ? b.quellen.map(txt).filter(Boolean) : null,
  };
}

/** Le manifeste, PUR : à partir des entrées du lecteur, des objets visés, de
 *  la période et des empreintes déjà pesées (`{ [dateiId]: { sha256, stand } }`).
 *  La somme du manifeste se pose ensuite (`nachweisPaketErstellen`). */
export function nachweisPaketManifest({
  eintraege = [], ziel = null, ziele = null, zeitraum = null, erstelltVon = null, erstelltAm = null,
  empreinten = {}, stand = null, vorgaengerSumme = null, befunde = null, deckung = null, regeln = null,
} = {}) {
  const zieleListe = zieleVon(ziel, ziele);
  const erstes = zieleListe[0];
  const treffer = trefferVon(eintraege, zieleListe, zeitraum);
  const luecken = [];
  const luecke = (code, extra = {}) => luecken.push({ code, text: PAKET_LUECKEN[code], ...extra });

  // ============================================================
  //  01.10.2026 · K2 — LA COUVERTURE, QUAND ELLE A ÉTÉ MESURÉE.
  //
  //  En K0 et en K1, `deckung_nicht_bewertet` était TOUJOURS déclarée, parce
  //  que le moteur du §8 n'existait pas : sans lui, aucun paquet ne pouvait
  //  affirmer que ce qui était exigé est là. Le moteur existe
  //  (`lib/dokument/deckung.js`) ; l'appelant lui passe son résultat, et la
  //  lacune tombe — mais elle ne tombe QUE pour une couverture réellement
  //  mesurée, et ce qui n'est pas couvert entre comme lacune, exigence par
  //  exigence, avec son code et son résultat.
  //
  //  SANS RÉSULTAT DE COUVERTURE, RIEN NE CHANGE : la lacune reste la
  //  première, et le paquet continue de dire qu'il ne prouve aucune
  //  complétude. Un appelant qui oublie d'évaluer n'obtient pas un paquet
  //  plus propre : il obtient le même qu'hier.
  // ============================================================
  const deckungGemessen = deckung && typeof deckung === "object" && txt(deckung.ergebnis)
    && deckung.ergebnis !== "nicht_bewertet";
  if (!deckungGemessen) luecke("deckung_nicht_bewertet");
  if (deckung && typeof deckung === "object") {
    for (const r of Array.isArray(deckung.ergebnisse) ? deckung.ergebnisse : []) {
      if (!r || r.nichtAnwendbar) continue;
      const code = r.anforderung ? txt(r.anforderung.code) : null;
      if (r.ergebnis === "gedeckt") continue;
      if (r.ergebnis === "nicht_bewertet") luecke("anforderung_nicht_bewertet", { anforderung: code });
      else luecke("anforderung_offen", { anforderung: code, ergebnis: r.ergebnis, blockierend: r.blockierend === true });
    }
  }

  if (!stand || stand.fehlendeQuellen == null) luecke("quellen_unbekannt");
  else for (const q of stand.fehlendeQuellen) luecke("quelle_nicht_lesbar", { quelle: q });

  // Une AKTE nommée SEULE ne voit pas les pièces pendues à ses Kästen (C5) :
  // le paquet le dit, au lieu de laisser son lecteur conclure.
  if (zieleListe.length === 1 && erstes.art === "akte") luecke("akte_ohne_kaesten", { akte: erstes.id });

  // Les points examinés. `null` et `[]` ne disent pas la même chose.
  const befundeListe = Array.isArray(befunde) ? befunde.map(normBefund).filter(Boolean) : null;
  if (befundeListe == null) luecke("befunde_unbekannt");
  else for (const b of befundeListe) {
    if (b.gedeckt === false) luecke("befund_offen", { punkt: b.punkt, ergebnis: b.ergebnis });
    else if (b.gedeckt === null) luecke("befund_nicht_bewertet", { punkt: b.punkt, ergebnis: b.ergebnis });
  }

  const stueckliste = treffer.map((e) => {
    const dateien = (e.dateien || []).map((d) => {
      const p = empreinten[d.dateiId] || null;
      // Pas encore pesée (premier passage de `nachweisPaketErstellen`, ou appel pur sans empreintes).
      const empreinteStand = p ? p.stand : "nicht_gewogen";
      if (empreinteStand !== "geprueft") luecke("empreinte_" + empreinteStand, { wurzel: e.wurzel, dateiId: d.dateiId });
      return { dateiId: d.dateiId, rolle: d.rolle, sha256: (p && p.sha256) || null, empreinteStand };
    });
    if (!dateien.length) luecke("ohne_datei", { wurzel: e.wurzel });
    if (e.zeitraumBekannt === false) luecke("zeitraum_unbekannt", { wurzel: e.wurzel });
    if (e.zustand && e.zustand.bearbeitung === "uneinheitlich") luecke("zustand_uneinheitlich", { wurzel: e.wurzel });
    return {
      wurzel: e.wurzel, wurzelArt: e.wurzelArt, versionId: e.versionId, version: e.version,
      kategorie: e.kategorie, typ: e.typ, name: e.name, richtung: e.richtung,
      leistung: e.leistung, eingangAm: e.eingangAm, gueltig: e.gueltig,
      zustand: e.zustand,
      // Les seuls Zeiger qui relient la pièce à CET objet : le paquet ne
      // raconte pas les autres usages d'une pièce.
      zeiger: (e.treffer || []).map((z) => ({ ziel: z.ziel, rolle: z.rolle, sids: z.sids, zeitraum: z.zeitraum, stand: z.stand })),
      herkunft: { modul: e.herkunft && e.herkunft.modul, quelleIds: (e.herkunft && e.herkunft.quelleIds) || [] },
      dateien,
    };
  });

  return {
    art: PAKET_ART,
    modellVersion: PAKET_MODELL_VERSION,
    ziel: erstes,
    // Le PÉRIMÈTRE lu, écrit dans la photographie : un paquet relu dans six
    // mois doit pouvoir dire ce qu'on lui avait demandé de regarder.
    ziele: zieleListe,
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    erstelltAm: erstelltAm || new Date().toISOString(),
    erstelltVon: txt(erstelltVon) || null,
    quelle: stand ? { quelle: stand.quelle, leserVersion: stand.leserVersion, gelesenAm: stand.gelesenAm } : null,
    vorgaengerSumme: txt(vorgaengerSumme) || null,
    // UN PAQUET EST COMPLET QUAND IL N'A PLUS RIEN À DÉCLARER, et pas parce
    // que l'export a réussi. L'invariant tient tout seul : chaque manque
    // connu est une lacune, donc « aucune lacune » est la seule définition
    // honnête de la complétude. Une empreinte seulement recalculée, une
    // source illisible, une exigence ouverte, un point non relevé : chacun
    // laisse une lacune, et chacun suffit à dire non.
    vollstaendig: luecken.length === 0,
    bewertung: deckungGemessen ? txt(deckung.ergebnis) : "nicht_bewertet",
    // Le périmètre de la couverture, dit avec elle : un verdict sans son
    // périmètre est une opinion.
    deckung: deckung && typeof deckung === "object"
      ? { ergebnis: txt(deckung.ergebnis) || null, anteil: deckung.anteil || null,
        blockierend: Array.isArray(deckung.blockierend) ? deckung.blockierend : null }
      : null,
    anzahl: stueckliste.length,
    stueckliste,
    // `null` tant que les points n'ont pas été relevés ; `[]` quand ils l'ont
    // été et que la liste est vide.
    befunde: befundeListe,
    luecken,
    aussage: PAKET_AUSSAGE,
    // K2 · LES VERSIONS DES EXIGENCES LUES (concept §11 : le paquet porte « les
    // versions des exigences ») : `regelStand` du catalogue. La clé n existe que
    // quand l appelant la fournit, pour que la somme d un paquet d avant K2 ne
    // change pas d un octet.
    ...(regeln && typeof regeln === "object" ? { regeln } : {}),
  };
}

/** Le paquet complet : pèse chaque fichier de la liste (un à la fois, pour ne
 *  pas tenir tous les binaires en mémoire), construit le manifeste, puis pose
 *  sa somme SHA-256 sur le JSON canonique. `empreinteLesen(dateiId)` rend
 *  `{ sha256, stand }` (par défaut `dateiEmpreinte` de lib/files.js). */
export async function nachweisPaketErstellen({ eintraege = [], ziel = null, ziele = null, zeitraum = null,
  erstelltVon = null, stand = null, vorgaengerSumme = null, befunde = null, deckung = null, regeln = null,
  empreinteLesen = null, jetzt = null } = {}) {
  const lesen = empreinteLesen || (await import("../files.js")).dateiEmpreinte;
  const gemeinsam = { eintraege, ziel, ziele, zeitraum, erstelltVon, stand, vorgaengerSumme, befunde, deckung, regeln };
  const vorab = nachweisPaketManifest({ ...gemeinsam, erstelltAm: jetzt });
  const empreinten = {};
  for (const posten of vorab.stueckliste) {
    for (const d of posten.dateien) {
      if (empreinten[d.dateiId]) continue;
      try { empreinten[d.dateiId] = await lesen(d.dateiId); }
      catch { empreinten[d.dateiId] = { sha256: null, stand: "nicht_lesbar" }; }
    }
  }
  const manifest = nachweisPaketManifest({ ...gemeinsam, erstelltAm: vorab.erstelltAm, empreinten });
  return { ...manifest, manifestSumme: await nachweisPaketSumme(manifest) };
}

// ------------------------------------------------------------
//  01.10.2026 · K1 — LA SOMME, LA VÉRIFICATION, LA CORRECTION, LA CHAÎNE.
// ------------------------------------------------------------

/**
 *  La somme d'un paquet : le SHA-256 de son JSON canonique, SANS sa propre
 *  somme et SANS la marque de remplacement. La marque se pose après coup
 *  (`nachweisPaketErsetzen`) : si elle entrait dans le calcul, marquer un
 *  paquet « remplacé » rendrait sa photographie invérifiable. Un paquet neuf
 *  n'a pas la clé du tout, et sa somme est donc exactement celle de K0.
 */
export async function nachweisPaketSumme(paket) {
  if (!paket || typeof paket !== "object") throw new Error("Nachweis-Paket: kein Manifest.");
  const { manifestSumme, ersetztDurch, ...ohne } = paket;
  void manifestSumme; void ersetztDurch;
  return sha256Hex(new TextEncoder().encode(kanonisch(ohne)));
}

/**
 *  Le paquet est-il celui qu'il dit être ? Rend
 *    { summeStimmt, summe, erwartet, grund }
 *  `summeStimmt: null` veut dire qu'on ne peut pas juger (le paquet ne porte
 *  pas de somme) : ce n'est ni un oui ni un non.
 */
export async function nachweisPaketPruefen(paket) {
  const erwartet = paket && typeof paket === "object" ? txt(paket.manifestSumme) : "";
  if (!erwartet) return { summeStimmt: null, summe: null, erwartet: null, grund: "ohne_summe" };
  const summe = await nachweisPaketSumme(paket);
  return { summeStimmt: summe === erwartet, summe, erwartet, grund: summe === erwartet ? null : "summe_abweichend" };
}

/**
 *  UNE CORRECTION PRODUIT UN NOUVEAU PAQUET RELIÉ AU PRÉCÉDENT (concept §11).
 *  Le nouveau porte déjà le lien en arrière (`vorgaengerSumme`, posé à sa
 *  construction) ; celui-ci pose le lien en avant sur l'ancien et rend
 *    { alt, neu }   ou   { refus: { code, text } }
 *  L'ancien n'est pas réécrit : il reçoit `ersetztDurch`, sa `stueckliste`
 *  reste intacte, et sa somme reste vérifiable. Un paquet déjà remplacé ne se
 *  remplace pas deux fois, et un nouveau paquet qui ne nomme pas son
 *  prédécesseur est refusé : une chaîne sans maillon n'est pas une chaîne.
 */
export const PAKET_REFUS = {
  ohne_summe: "Ein Paket ohne Prüfsumme kann nicht ersetzt werden.",
  vorgaenger_nicht_genannt: "Das neue Paket nennt seinen Vorgänger nicht: ohne diesen Verweis gibt es keine Kette.",
  schon_ersetzt: "Dieses Paket ist schon ersetzt worden.",
};

export function nachweisPaketErsetzen(alt, neu, { grund = "", am = null } = {}) {
  const refus = (code) => ({ refus: { code, text: PAKET_REFUS[code] } });
  if (!alt || !txt(alt.manifestSumme)) return refus("ohne_summe");
  if (alt.ersetztDurch) return refus("schon_ersetzt");
  if (!neu || txt(neu.vorgaengerSumme) !== txt(alt.manifestSumme)) return refus("vorgaenger_nicht_genannt");
  return {
    alt: { ...alt, ersetztDurch: { summe: txt(neu.manifestSumme) || null, am: am || neu.erstelltAm || null, grund: txt(grund) || null } },
    neu,
  };
}

/**
 *  LA CHAÎNE DES CORRECTIONS, du plus ancien au plus récent. Rend
 *    { ok, laenge, brueche: [{ stelle, grund }] }
 *  Un maillon dont le prédécesseur n'est pas celui qui le précède, ou dont la
 *  marque de remplacement ne désigne pas son successeur, est un BRIS nommé :
 *  la fonction ne répare rien et ne tait rien.
 */
export function nachweisPaketKette(pakete) {
  const liste = Array.isArray(pakete) ? pakete.filter(Boolean) : [];
  const brueche = [];
  for (let i = 0; i < liste.length; i += 1) {
    const p = liste[i];
    const vor = i > 0 ? liste[i - 1] : null;
    if (!txt(p.manifestSumme)) brueche.push({ stelle: i, grund: "ohne_summe" });
    if (!vor) {
      if (txt(p.vorgaengerSumme)) brueche.push({ stelle: i, grund: "vorgaenger_fehlt_in_der_kette" });
      continue;
    }
    if (txt(p.vorgaengerSumme) !== txt(vor.manifestSumme)) brueche.push({ stelle: i, grund: "vorgaenger_stimmt_nicht" });
    const marke = vor.ersetztDurch && txt(vor.ersetztDurch.summe);
    if (!marke) brueche.push({ stelle: i - 1, grund: "ohne_ersetzt_durch" });
    else if (marke !== txt(p.manifestSumme)) brueche.push({ stelle: i - 1, grund: "ersetzt_durch_stimmt_nicht" });
  }
  return { ok: brueche.length === 0, laenge: liste.length, brueche };
}

/** Le nom du fichier téléchargé : l'objet et la période, sans caractère que
 *  un système de fichiers refuserait. */
export function nachweisPaketDateiname(manifest) {
  const sauber = (s) => txt(s).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "x";
  const z = (manifest && manifest.ziel) || {};
  const r = (manifest && manifest.zeitraum) || {};
  return `Nachweis-Paket_${sauber(z.art)}-${sauber(z.id)}_${sauber(r.von || "offen")}_${sauber(r.bis || "offen")}.json`;
}
