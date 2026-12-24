// ============================================================
//  SCHICHT-DETAIL · LE SEMIS DE DÉMONSTRATION (02.10.2026, clauses 345 et 346).
//
//  CE QUE CE FICHIER NE FAIT PAS, ET POURQUOI IL FAUT LE LIRE AVANT DE
//  L'ÉCRIRE AUTREMENT. Il n'écrit AUCUNE clé de magasin, et ce n'est pas un
//  oubli : tout ce que le Schicht-Detail montre vit DANS LA SEMAINE — la Betra,
//  la SiPla, l'« Art der Arbeit » et le Leistungsnachweis du jour sont le `z`
//  de la cellule (index 14), l'Auftrag est `block.eigentum`, les statuts du
//  matériel planifié sont `block.nachweis.planStatus`, et les Box sont sur la
//  ligne de matériel. Or `App.jsx` COPIE les semaines (`unpackWeek(packWeek(w))`)
//  AVANT que les semis tournent : une clé posée ici n'atteindrait jamais
//  l'écran, et un magasin écrit en parallèle de la semaine ferait deux vérités
//  sur le même jour. Ces données sont donc dans `src/lib/demoData.js`, à
//  l'endroit où l'écran les lit, et ce fichier-ci les VÉRIFIE.
//
//  VÉRIFIER EST UN TRAVAIL, PAS UNE CONSOLATION. Le semis rend la liste de ce
//  que la démonstration porte vraiment, et NOMME ce qui manque. Le jour où
//  quelqu'un touchera `demoData.js` et fera tomber la Betra, la démo le dira
//  d'elle-même au lieu d'ouvrir un panneau vide en silence.
//
//  IL LIT PAR LES PORTES, jamais par la forme. Les statuts ne se lisent pas
//  dans `planStatus` à la main : ils passent par `materialAusPlan`,
//  `nachweisMaterial` et `materialStatusAmTag`, c'est-à-dire exactement le
//  chemin de l'écran. Une démonstration vérifiée par un autre chemin que celui
//  de l'écran ne prouve rien de l'écran.
//
//  REJOUÉ, IL NE DOUBLE RIEN : il n'écrit pas, donc il ne peut rien doubler,
//  et sa phrase est la même au deuxième tour qu'au premier.
// ============================================================
import { isoDay, dayDate } from "../dates.js";
import { materialAusPlan, nachweisMaterial } from "../nachweis.js";
import { materialStatusAmTag, istAmTag, MATERIAL_STATI } from "../lnwMaterial.js";

/** Les jours d'un Kasten qui portent quelque chose, avec leur date réelle. */
function tageVon(block, monday) {
  const out = [];
  for (let t = 0; t < 7; t += 1) {
    const mat = (block.mat || []).filter((m) => Number(m.tag) === t);
    const titel = (block.titles || [])[t] || "";
    if (!titel && !mat.length) continue;
    out.push({ tag: t, datum: isoDay(dayDate(monday, t)), mat });
  }
  return out;
}

/** Les lignes de matériel du Kasten, lues PAR LE CHEMIN DE L'ÉCRAN. */
function materialDesKastens(block, monday) {
  const tage = tageVon(block, monday);
  if (!tage.length) return { tage, zeilen: [] };
  return { tage, zeilen: nachweisMaterial(block.nachweis, materialAusPlan(tage)) };
}

/**
 *  CE QUE LA DÉMONSTRATION DOIT MONTRER, point par point.
 *
 *  Chaque point porte son nom et la façon de le trouver. Un point qui n'est
 *  trouvé nulle part est NOMMÉ : il ne disparaît pas dans un total.
 */
function befundVon(wochen) {
  const gefunden = new Map();
  const merken = (punkt, wo) => { if (!gefunden.has(punkt)) gefunden.set(punkt, wo); };

  for (const w of wochen) {
    if (!w || !Array.isArray(w.blocks)) continue;
    for (const b of w.blocks) {
      const titel = (b.titles || []).find(Boolean) || "?";

      // ① LE VOLET DOCUMENTAIRE DU JOUR
      for (let t = 0; t < 7; t += 1) {
        const z = (b.days || [])[t] && b.days[t].z;
        if (!z) continue;
        if (z.betra) merken("Betra", titel);
        if (z.sipla) merken("SiPla", titel);
        if (z.artDerArbeit) merken("Art der Arbeit", titel);
      }

      // ② L'AUFTRAG TRANCHÉ, des deux côtés. « fremd » sans la firme ne compte
      //    pas : une entreprise étrangère non nommée est un demi-fait.
      const e = b.eigentum || null;
      if (e && e.massnahme === "josan") merken("Auftrag Josan", titel);
      if (e && e.massnahme === "fremd" && e.firma) merken("Auftrag Fremdfirma", titel);

      // ③ LE MATÉRIEL ET SES STATUTS, par le chemin de l'écran.
      const { tage, zeilen } = materialDesKastens(b, w.monday);
      for (const z of zeilen) {
        for (const tg of tage) {
          const st = materialStatusAmTag(z, tg.datum);
          if (st) {
            merken(MATERIAL_STATI.includes(st) ? "Status " + st : "Freier Status", titel);
          } else if (istAmTag(z, tg.datum)) {
            // Présent ce jour-là, et SANS statut : c'est la décision « ohne
            // Status », pas une absence. Les deux se distinguent ici, comme à
            // l'écran, parce qu'elles ne disent pas la même chose.
            merken("Ohne Status", titel);
          }
        }
      }

      // ④ LES ATWS ET LEURS BOX. `packWeek` ne garde le nombre de Box que pour
      //    un ATWS : le vérifier APRÈS l'aller-retour, c'est vérifier ce que
      //    l'écran reçoit, pas ce que la source écrit.
      for (const m of b.mat || []) {
        if (Number.isFinite(Number(m.boxen)) && Number(m.boxen) > 0) merken("ATWS mit Box-Anzahl", titel);
      }
    }
  }
  return gefunden;
}

/** Les points attendus, dans l'ordre où la démonstration les raconte. */
export const ERWARTET = Object.freeze([
  "Betra", "SiPla", "Art der Arbeit",
  "Auftrag Josan", "Auftrag Fremdfirma",
  "Status Aufbau", "Status Vorhaltung", "Status Abbau", "Status Aufbau und Abbau",
  "Freier Status", "Ohne Status", "ATWS mit Box-Anzahl",
]);

/**
 *  Rend une phrase courte, et seulement ce qui est vrai.
 *
 *  `lage` = `{ ma, w0, w1, w2, data }`. On lit les trois semaines : un chantier
 *  de la semaine passée raconte autant qu'un chantier de la semaine courante.
 */
export async function seede(lage) {
  const wochen = [lage && lage.w0, lage && lage.w1, lage && lage.w2].filter(Boolean);
  if (!wochen.length) return "keine Woche — nichts zu prüfen";

  const gefunden = befundVon(wochen);
  const fehlt = ERWARTET.filter((p) => !gefunden.has(p));
  const da = ERWARTET.filter((p) => gefunden.has(p));
  const orte = [...new Set([...gefunden.values()])];

  if (!fehlt.length) {
    return `${da.length} Punkte im Plan (${orte.join(", ")}) — nichts zu säen, alles steht in der Woche`;
  }
  return `${da.length} von ${ERWARTET.length} Punkten im Plan; es fehlen: ${fehlt.join(", ")}`;
}
