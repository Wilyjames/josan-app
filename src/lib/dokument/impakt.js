// ============================================================
//  K3 · 01.10.2026 : MONTRER L'IMPACT AVANT L'ÉCHÉANCE.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ③.)
//
//  CE QUI EXISTE. La prévenance à J-30 et J-7 (`WARNUNG_STANDARD`), la
//  Vorschau de S2 (une pièce qui expire avant des vacations déjà au plan,
//  trente jours par défaut, décision 54), et la lage de couverture de K2
//  (`modules/datencenter/deckungLage.js`), qui juge chaque vacation prévue à SA
//  date avec le moteur commun.
//
//  CE QUE CE FICHIER AJOUTE, SANS RIEN JUGER LUI-MÊME :
//   · trois HORIZONS, 30, 60 et 90 jours : chaque fait de la lage tombe dans
//     l'horizon de SA PREMIÈRE conséquence (la première vacation touchée) ;
//   · la PRIORITÉ EXPLIQUÉE : une pièce qui conditionne plusieurs vacations
//     dans le premier horizon dit combien, et lesquelles ; une seule vacation
//     lointaine reste « normale » ;
//   · qui peut la RÉSOUDRE : l'autorité de l'exigence (`autoritaet`), jamais
//     une personne devinée ;
//   · les RENOUVELLEMENTS À PRÉPARER : une pièce qui expire dans l'horizon sans
//     qu'aucune vacation prévue ne soit touchée est un renouvellement, pas une
//     alarme, et elle se dit à part.
//
//  QUI LE LANCE : l'écran qui lit la lage (cockpit, Verwaltung) en lui passant
//  un horizon de 90 jours. QUI REÇOIT : la Verwaltung (renouvellements) et
//  l'Einsatzleitung (vacations touchées), par la file (`pflicht_vor_einsatz`,
//  `nachweis_laeuft_ab`) qui en est déjà la porte.
//
//  Pur : l'instant vient de l'appelant (`lage.heute`).
// ============================================================

export const IMPAKT_HORIZONTE = Object.freeze([30, 60, 90]);
export const PRIORITAET = Object.freeze({ HOCH: "hoch", NORMAL: "normal" });

const txt = (v) => String(v == null ? "" : v).trim();
const tageZwischen = (von, bis) => Math.round((new Date(bis + "T12:00:00") - new Date(von + "T12:00:00")) / 86400000);

/** L'horizon d'une date à partir d'aujourd'hui : 30, 60, 90, ou `null` au delà. */
export function horizontVon(heute, tag) {
  if (!heute || !tag) return null;
  const n = tageZwischen(heute, tag);
  if (n < 0) return null;
  return IMPAKT_HORIZONTE.find((h) => n <= h) || null;
}

/**
 *  L'IMPACT DE LA LAGE.
 *    impaktHorizonte(lage, { maDokumente, typen })
 *  `lage` : `personenDeckungsLage(...)` calculée avec `horizontTage: 90`.
 *  `maDokumente`, `typen` : pour les renouvellements sans vacation touchée.
 *  Rend `{ gemessen, faelle, erneuerungen }` ; `faelle: null` quand la lage
 *  n'est pas mesurée.
 */
export function impaktHorizonte(lage, { maDokumente = null, typen = null } = {}) {
  if (!lage || !Array.isArray(lage.faelle) || !lage.heute) return { gemessen: false, faelle: null, erneuerungen: null };
  const heute = lage.heute;
  const erster = IMPAKT_HORIZONTE[0];
  const faelle = lage.faelle.map((f) => {
    const nah = f.schichten.filter((s) => { const n = tageZwischen(heute, s.tag); return n >= 0 && n <= erster; });
    const hoch = nah.length >= 2;
    return {
      ...f,
      horizont: horizontVon(heute, f.ersteSchicht.tag),
      ersteFolgeAm: f.ersteSchicht.tag,
      loesbarDurch: f.autoritaet || null,
      prioritaet: {
        stufe: hoch ? PRIORITAET.HOCH : PRIORITAET.NORMAL,
        // L'EXPLICATION, découpée (le nombre à côté de sa clé).
        teile: hoch
          ? [{ zahl: nah.length, text: "Schichten in den nächsten 30 Tagen hängen an diesem Nachweis" }]
          : [{ zahl: f.schichten.length, text: "geplante Schichten betroffen, die erste am" }, { zahl: null, text: f.ersteSchicht.tag }],
        schichten: nah.map((s) => ({ tag: s.tag, baustelle: s.baustelle, funktion: s.funktion })),
      },
    };
  });
  const beruehrt = new Set(lage.faelle.map((f) => `${f.maId}|${f.code}`));
  let erneuerungen = null;
  if (Array.isArray(maDokumente) && Array.isArray(typen)) {
    const typIds = new Set(typen.filter((t) => t && (t.pflicht === true || (Array.isArray(t.voraussetzungFuerFunktionen) && t.voraussetzungFuerFunktionen.length))).map((t) => txt(t.id)));
    erneuerungen = [];
    for (const d of maDokumente) {
      if (!d || d.deletedAt || !typIds.has(txt(d.typId)) || !txt(d.ablaufAm)) continue;
      const bis = txt(d.ablaufAm).slice(0, 10);
      const h = horizontVon(heute, bis);
      if (!h || beruehrt.has(`${txt(d.mitarbeiterId)}|${txt(d.typId)}`)) continue;
      // Un exemplaire plus récent qui va au delà rend celui-ci sans objet.
      const besser = maDokumente.some((x) => x && x !== d && !x.deletedAt && txt(x.mitarbeiterId) === txt(d.mitarbeiterId)
        && txt(x.typId) === txt(d.typId) && (!txt(x.ablaufAm) || txt(x.ablaufAm).slice(0, 10) > bis));
      if (besser) continue;
      erneuerungen.push({ maId: txt(d.mitarbeiterId), typId: txt(d.typId), dokumentId: txt(d.id), bis, horizont: h,
        grund: "Keine geplante Schicht betroffen: eine Erneuerung ist vorzubereiten, keine Alarmmeldung" });
    }
    erneuerungen.sort((a, b) => a.bis.localeCompare(b.bis) || a.maId.localeCompare(b.maId));
  }
  return { gemessen: true, faelle, erneuerungen };
}
