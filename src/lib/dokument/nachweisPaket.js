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

/** Le manifeste, PUR : à partir des entrées du lecteur, de l'objet visé, de
 *  la période et des empreintes déjà pesées (`{ [dateiId]: { sha256, stand } }`).
 *  La somme du manifeste se pose ensuite (`nachweisPaketErstellen`). */
export function nachweisPaketManifest({
  eintraege = [], ziel, zeitraum = null, erstelltVon = null, erstelltAm = null,
  empreinten = {}, stand = null, vorgaengerSumme = null,
} = {}) {
  const art = txt(ziel && ziel.art);
  const id = txt(ziel && ziel.id);
  if (!art || !id) throw new Error("Nachweis-Paket: Ziel fehlt (art und id).");
  const treffer = fuerObjekt(eintraege, { art, id }, { zeitraum });
  const luecken = [{ code: "deckung_nicht_bewertet", text: PAKET_LUECKEN.deckung_nicht_bewertet }];
  const luecke = (code, extra = {}) => luecken.push({ code, text: PAKET_LUECKEN[code], ...extra });

  if (!stand || stand.fehlendeQuellen == null) luecke("quellen_unbekannt");
  else for (const q of stand.fehlendeQuellen) luecke("quelle_nicht_lesbar", { quelle: q });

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
    ziel: { art, id, bezeichnung: txt(ziel && ziel.bezeichnung) || null },
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    erstelltAm: erstelltAm || new Date().toISOString(),
    erstelltVon: txt(erstelltVon) || null,
    quelle: stand ? { quelle: stand.quelle, leserVersion: stand.leserVersion, gelesenAm: stand.gelesenAm } : null,
    vorgaengerSumme: txt(vorgaengerSumme) || null,
    vollstaendig: false,
    anzahl: stueckliste.length,
    stueckliste,
    luecken,
    aussage: PAKET_AUSSAGE,
  };
}

/** Le paquet complet : pèse chaque fichier de la liste (un à la fois, pour ne
 *  pas tenir tous les binaires en mémoire), construit le manifeste, puis pose
 *  sa somme SHA-256 sur le JSON canonique. `empreinteLesen(dateiId)` rend
 *  `{ sha256, stand }` (par défaut `dateiEmpreinte` de lib/files.js). */
export async function nachweisPaketErstellen({ eintraege = [], ziel, zeitraum = null, erstelltVon = null,
  stand = null, vorgaengerSumme = null, empreinteLesen = null, jetzt = null } = {}) {
  const lesen = empreinteLesen || (await import("../files.js")).dateiEmpreinte;
  const vorab = nachweisPaketManifest({ eintraege, ziel, zeitraum, erstelltVon, erstelltAm: jetzt, stand, vorgaengerSumme });
  const empreinten = {};
  for (const posten of vorab.stueckliste) {
    for (const d of posten.dateien) {
      if (empreinten[d.dateiId]) continue;
      try { empreinten[d.dateiId] = await lesen(d.dateiId); }
      catch { empreinten[d.dateiId] = { sha256: null, stand: "nicht_lesbar" }; }
    }
  }
  const manifest = nachweisPaketManifest({ eintraege, ziel, zeitraum, erstelltVon,
    erstelltAm: vorab.erstelltAm, empreinten, stand, vorgaengerSumme });
  const summe = await sha256Hex(new TextEncoder().encode(kanonisch(manifest)));
  return { ...manifest, manifestSumme: summe };
}

/** Le nom du fichier téléchargé : l'objet et la période, sans caractère que
 *  un système de fichiers refuserait. */
export function nachweisPaketDateiname(manifest) {
  const sauber = (s) => txt(s).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "x";
  const z = (manifest && manifest.ziel) || {};
  const r = (manifest && manifest.zeitraum) || {};
  return `Nachweis-Paket_${sauber(z.art)}-${sauber(z.id)}_${sauber(r.von || "offen")}_${sauber(r.bis || "offen")}.json`;
}
