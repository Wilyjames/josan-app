// ============================================================
//  V2 · AUDIT 18-20 · bilanzKontext.js — concept §18.6 : « L'évolution d'un volume commercial, du périmètre des projets
//  ou de la qualité des données doit apparaître dans le bilan. » L'audit n'a trouvé ce contexte ni dans
//  gedaechtnis/nutzen.js ni dans messen/ (C2-NUTZEN) : ce calcul le pose. PUR, LECTURE SEULE des chiffres fournis.
//  Projekte : seulement compter le périmètre fourni ; rien n'est créé, modifié ni automatisé (Lohn/Projekte manuell).
//  Une valeur non fournie → « nicht gemessen », jamais 0. Les trois évolutions sont montrées TOUJOURS, séparément.
// ============================================================
const NICHT = "nicht gemessen";
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const anteil = (x) => zahl(x) && x >= 0 && x <= 1;

export const DIMENSIONEN = Object.freeze([
  { key: "auftragsvolumen", titel: "Auftragsvolumen", einheit: "Std.", gueltig: (x) => zahl(x) && x >= 0 },
  { key: "projektumfang", titel: "Projektumfang", einheit: "Projekte", gueltig: (x) => Number.isInteger(x) && x >= 0 },
  { key: "datenqualitaet", titel: "Datenqualität", einheit: "%", gueltig: anteil },
]);

// C2-RELECTURE-C2-MOTEURS (I25) : la variation affichée = valeur affichée après − valeur affichée avant (en dixièmes ou en
// points entiers). Avant, la différence brute était arrondie à part : « 13 % → 12 % (−0 Prozentpunkte) », baisse de 0,25 Std.
// dite « −0,2 » et hausse de 0,25 dite « +0,3 », égalité dite « +0 ». Les variations nettes gardent le même texte.
const stufen = (d, x) => (d.key === "datenqualitaet" ? Math.round(x * 100) : Math.round(x * 10));   // points %, ou dixièmes
const fmt = (d, x) => (d.key === "datenqualitaet" ? `${stufen(d, x)} %` : `${String(stufen(d, x) / 10).replace(".", ",")} ${d.einheit}`);
const diff = (d, r, a) => {
  const s = stufen(d, a) - stufen(d, r);
  const z = s > 0 ? "+" : s < 0 ? "−" : "±";
  return d.key === "datenqualitaet" ? `${z}${Math.abs(s)} Prozentpunkte` : `${z}${String(Math.abs(s) / 10).replace(".", ",")} ${d.einheit}`;
};

/**
 * @param {{ referenz?: object|null, aktuell?: object|null }} e — chacun { auftragsvolumen?, projektumfang?, datenqualitaet? }
 * @returns {{ zeilen: Array<{key,titel,stand,referenz,aktuell,veraenderung,text}>, hinweis: string }}
 */
export function bilanzKontext({ referenz = null, aktuell = null } = {}) {
  const zeilen = DIMENSIONEN.map((d) => {
    const r = referenz && d.gueltig(referenz[d.key]) ? referenz[d.key] : null;
    const a = aktuell && d.gueltig(aktuell[d.key]) ? aktuell[d.key] : null;
    if (r === null || a === null) {
      return { key: d.key, titel: d.titel, stand: NICHT, referenz: r, aktuell: a, veraenderung: null,
        text: `${d.titel}: ${NICHT} (${r === null ? "Referenzzeitraum" : "aktueller Zeitraum"} nicht gelesen)` };
    }
    return { key: d.key, titel: d.titel, stand: "gemessen", referenz: r, aktuell: a, veraenderung: a - r,
      text: `${d.titel}: ${fmt(d, r)} → ${fmt(d, a)} (${diff(d, r, a)})` };
  });
  return { zeilen, hinweis: "Kennzahlen nur zusammen mit diesen Veränderungen lesen: mehr Volumen, mehr Projekte oder bessere Daten erklären einen Teil der Abweichung." };
}
