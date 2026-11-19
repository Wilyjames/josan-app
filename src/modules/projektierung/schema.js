// ============================================================
//  PROJEKTIERUNG · LE SCHÉMA DES VOIES (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 7.
//  Quand le SiPla ne donne aucun plan utilisable, la feuille porte un schéma
//  tracé par l'app : une ligne par voie, un axe gradué en km, la zone de
//  travail, les deux Beginn der Annäherungsstrecke À L'ÉCHELLE — ce que le
//  plan collé à la main ne montrait presque jamais, faute de place.
//
//  Ce fichier ne dessine rien : il rend des positions dans un cadre donné.
//  `blatt.js` les trace dans le PDF, l'écran les tracera en SVG : un seul
//  calcul pour les deux.
//
//  Rien ne repose sur la couleur seule : chaque voie porte son état en toutes
//  lettres, parce que les plans de la DB ont leurs propres codes de couleur
//  et qu'un schéma de la maison ne doit pas être lu avec ceux-là.
// ============================================================

/** Écart sous lequel deux étiquettes de km se chevauchent, en points. */
const ETIKETT_BREITE = 46;

export const GLEIS_STATUS = Object.freeze({
  GEWARNT: "gewarnt", GESPERRT: "gesperrt", FESTE_ABSPERRUNG: "feste_absperrung", ABSPERRPOSTEN: "absperrposten", UNKLAR: "unklar",
});

export const STATUS_TEXT = Object.freeze({
  gewarnt: "Warnung (Handschalter)", gesperrt: "gesperrt", feste_absperrung: "Feste Absperrung",
  absperrposten: "Absperrposten", unklar: "nicht festgelegt",
});

/** Le texte d'une voie avertie suit ce qui déclenche réellement le signal. */
export const WARNUNG_TEXT = Object.freeze({
  handschalter: "Warnung (Handschalter)", technisch: "Warnung (technische Einschaltung)",
  posten: "Warnung (Sicherungsposten)", asa: "Warnung (ASA)", unbekannt: "Warnung",
});

/** Le schéma trace au plus ce nombre de voies : celles de la feuille d'abord, puis leurs voisines. */
export const SCHEMA_GLEISE_MAX = 5;

/** Les voies tracées : toutes s'il y a la place ; sinon celles que la feuille protège, la voie
 *  de travail, puis les voisines les plus proches, dans l'ordre du plan. */
export function schemaGleise(blatt) {
  const alle = (blatt && blatt.gleisbild) || [];
  if (alle.length <= SCHEMA_GLEISE_MAX) return { liste: alle, weggelassen: 0 };
  const schutz = (blatt.schutzgleise || []);
  const kern = alle.map((g, i) => (schutz.includes(g.name) ? i : -1)).filter((i) => i >= 0);
  const rang = alle.map((g, i) => {
    if (kern.includes(i)) return 0;
    if (g.art === "agl") return 0.5;
    return kern.length ? Math.min(...kern.map((k) => Math.abs(k - i))) : i + 1;
  });
  const wahl = alle.map((g, i) => i).sort((a, b) => rang[a] - rang[b] || a - b).slice(0, SCHEMA_GLEISE_MAX).sort((a, b) => a - b);
  return { liste: wahl.map((i) => alle[i]), weggelassen: alle.length - wahl.length };
}

/** L'état d'une voie d'après sa colonne du tableau 3.1. */
export function gleisStatus(spalte) {
  if (!spalte || spalte.fehler) return GLEIS_STATUS.UNKLAR;
  if (spalte.signal === "Ja") return GLEIS_STATUS.GEWARNT;
  if (spalte.sperrung === "Ja") return GLEIS_STATUS.GESPERRT;
  if (spalte.festeAbsperrung === "Ja") return GLEIS_STATUS.FESTE_ABSPERRUNG;
  return GLEIS_STATUS.ABSPERRPOSTEN;
}

export const kmText = (km) => (typeof km === "number" && Number.isFinite(km) ? km.toFixed(3).replace(".", ",") : "");
/** Dans un texte d'écran, « km 71,02 » s'écrit « km 71,020 » : un kilomètre a trois décimales (parcours réel du 19.11.2026). */
export const kmDreistellig = (text) => String(text ?? "").replace(/\bkm (\d{1,3})(?:,(\d{1,2}))?(?![\d,])((?: – \d{1,3}(?:,\d{1,3})?)?)/g, (_, g, d = "", rest) => {
  const drei = (ganz, dez) => `${ganz},${(dez || "").padEnd(3, "0")}`;
  const r = / – (\d{1,3})(?:,(\d{1,3}))?/.exec(rest);
  return `km ${drei(g, d)}${r ? ` – ${drei(r[1], r[2])}` : ""}`;
});
/** « von – bis » ; un bout absent s'écrit `leer`, et sans aucun des deux on écrit `leer` seul (jamais « — – — »). */
export const kmSpanne = (von, bis, leer = "\u2014") => {
  const a = kmText(von); const b = kmText(bis);
  return a || b ? `${a || leer} \u2013 ${b || leer}` : leer;
};

/** Largeur de la colonne des noms de voie, à gauche du tracé à l'échelle. */
const NAMEN_BREITE = 240;

/**
 * Le cadre se lit de haut en bas : la rangée des appareils, les voies (leur
 * nom à gauche, hors de l'échelle), les deux Annäherungsstrecken, l'axe des km.
 * @param {object} blatt   une feuille rendue par planen() (links, rechts, gleisbild)
 * @param {{x:number,y:number,w:number,h:number,namenBreite?:number}} rahmen  cadre, y vers le BAS
 * @returns positions prêtes à tracer, ou {fehler}
 */
/** Ce que le dessin écrit au-dessus d'un poste, selon ce qui déclenche le signal. */
const KUERZEL = Object.freeze({ handschalter: "HFE", technisch: "TD", posten: "Sipo" });

export function schema(blatt, rahmen) {
  const L = blatt && blatt.links;
  const R = blatt && blatt.rechts;
  if (!L || !R || typeof L.beginnKm !== "number" || typeof R.beginnKm !== "number" || L.beginnKm === R.beginnKm) return { fehler: "km_fehlt" };
  // La colonne des noms : 240 points, ou ce que le cadre demande (feuille qui porte aussi le plan de voies).
  const namen = rahmen.namenBreite > 0 ? rahmen.namenBreite : NAMEN_BREITE;
  const x0 = rahmen.x + namen + 26;
  const x1 = rahmen.x + rahmen.w - 30;
  const xVonKm = (km) => x0 + ((km - L.beginnKm) / (R.beginnKm - L.beginnKm)) * (x1 - x0);

  const achseY = rahmen.y + rahmen.h - 16;
  const streckeY = achseY - 13;
  const symbolY = rahmen.y + 6;
  const oben = symbolY + 30;
  const unten = streckeY - 16;

  // Les voies. Sans Arbeitsgleis (travaux à côté de la voie), la zone de
  // travail a sa propre rangée, sous les voies.
  const { liste, weggelassen } = schemaGleise(blatt);
  const ohneAgl = !liste.some((g) => g.art === "agl");
  const reihen = liste.length + (ohneAgl ? 1 : 0);
  const schritt = reihen > 1 ? Math.min(24, (unten - oben) / (reihen - 1)) : 0;
  const start = (oben + unten) / 2 - (schritt * (reihen - 1)) / 2;
  const gleise = liste.map((g, i) => ({
    name: g.name, art: g.art, status: g.status,
    text: g.status === GLEIS_STATUS.GEWARNT
      ? WARNUNG_TEXT[g.verfahren === "asa" ? "asa" : g.einschaltung || ((blatt.schutzgleise || []).includes(g.name) ? blatt.einschaltArt : null)] || WARNUNG_TEXT.unbekannt
      : STATUS_TEXT[g.status] || STATUS_TEXT.unklar,
    y: start + i * schritt, x0: x0 - 18, x1: x1 + 18, nameX: rahmen.x + 4, nameBreite: namen,
    aufDiesemBlatt: g.status === GLEIS_STATUS.GEWARNT && (blatt.schutzgleise || []).includes(g.name),
  }));
  const agl = gleise.find((g) => g.art === "agl");
  const zoneY = agl ? agl.y : start + liste.length * schritt;

  // L'axe des km et ses quatre marques ; deux marques trop proches partagent une étiquette.
  const roh = [
    { art: "beginn_as", km: L.beginnKm }, { art: "arbeitsstelle", km: L.km },
    { art: "arbeitsstelle", km: R.km }, { art: "beginn_as", km: R.beginnKm },
  ].map((m) => ({ ...m, x: xVonKm(m.km), label: kmText(m.km) }));
  const marken = [];
  for (const m of roh) {
    const vor = marken[marken.length - 1];
    if (vor && vor.label && Math.abs(m.x - vor.x) < ETIKETT_BREITE) {
      vor.label = `${vor.label} – ${m.label}`;
      vor.labelX = (vor.x + m.x) / 2;
      marken.push({ ...m, label: "", labelX: m.x });
    } else marken.push({ ...m, labelX: m.x });
  }

  const zone = { x0: xVonKm(L.km), x1: xVonKm(R.km), y: zoneY, nebenDemGleis: ohneAgl, nameX: rahmen.x + 4 };
  return {
    achse: { x0, x1, y: achseY, kmLinks: L.beginnKm, kmRechts: R.beginnKm },
    oben: symbolY, marken, zone, gleise,
    // Voies du plan que le schéma ne trace pas, faute de place (0 = tout est tracé).
    gleiseWeggelassen: weggelassen,
    hinweise: weggelassen ? [{ code: "schema_gleisbild_gekuerzt", gezeichnet: liste.length, weggelassen }] : [],
    annaeherung: [
      { x0, x1: zone.x0, y: streckeY, meter: L.annaeherungsstreckeM },
      { x0: zone.x1, x1, y: streckeY, meter: R.annaeherungsstreckeM },
    ],
    // Au Beginn der Annäherungsstrecke : le poste à Handschalter, le point
    // de détection, ou l'Außenposten qui donne lui-même le signal.
    symbole: blatt.blattArt === "postenplan" ? [
      { art: "posten", x: x0, y: symbolY, kuerzel: KUERZEL.posten },
      { art: "posten", x: (zone.x0 + zone.x1) / 2, y: symbolY, kuerzel: KUERZEL.posten },
      { art: "posten", x: x1, y: symbolY, kuerzel: KUERZEL.posten },
    ] : [
      { art: "posten", x: x0, y: symbolY, kuerzel: KUERZEL[blatt.einschaltArt] || KUERZEL.handschalter },
      { art: "warngeber", x: zone.x0, y: symbolY, kuerzel: "WG" },
      { art: "zentrale", x: (zone.x0 + zone.x1) / 2, y: symbolY, kuerzel: "Zentrale" },
      { art: "warngeber", x: zone.x1, y: symbolY, kuerzel: "WG" },
      { art: "posten", x: x1, y: symbolY, kuerzel: KUERZEL[blatt.einschaltArt] || KUERZEL.handschalter },
    ],
  };
}
