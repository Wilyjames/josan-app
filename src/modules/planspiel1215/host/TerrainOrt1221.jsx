// ============================================================
//  PLANSPIEL · L9 P-V2-TERRAIN-ORT (compte 3, 21.12.2026, ordre n°138) — la section « Terrain und Telefon » sous l'intérieur du lieu
//  « Der Mitarbeiter macht die Stunde ». Chargée à la demande par le pied host/pied1221/terrainOrt.js, clé planspiel:v2_terrain_ort_1221 AN.
//  MONTE, sans les réécrire, les écrans de v2/ansicht/terrain :
//   · V2TerrainLeitung : « Heute auf den Baustellen » (données de l'écran : réel si concept:v2_echte_daten_1217 AN, sinon la copie
//     marquée « Kopie » ; Wochenplan non lu → « nicht gelesen ») — en lecture : aucun geste (onGehZu absent) ;
//   · TerrainMaKarte sur la COPIE inventée (maFiktiv, « Baustelle A / B », bandeau « Kopie ») : la forme de l'écran du téléphone.
//     La vue réelle d'un salarié n'est lue que sur SON téléphone (ses propres Schichten) : ici « nicht gelesen », jamais un nom.
//     (V2TerrainLeitung garde SA règle des noms : fix:v2_leitung_kennung_1219, namenRegel du bureau ; rien n'y est changé.)
//  Clé de l'écran concept:v2_ecran_terrain_1217 AUS : la section le dit, rien d'autre n'est monté. Lecture seule.
//  REPRISE (21.12, V2_HOSTS gelé n°146) : ce fichier n'importe plus la V2. V2TerrainLeitung.jsx, V2TerrainMa.jsx (TerrainMaKarte),
//  maModell.js et fiktiv.js n'ont aucun hôte inscrit qui les donne (ma-design/MaHeute.jsx garde V2TerrainMa pour lui) → les deux
//  blocs §10.5 BLOQUÉ : « nicht verfügbar ».
// ============================================================
import React from "react";
import { ecranTerrainZustand } from "./terrainOrt1221.js";

export const TERRAIN_ORT_CSS = `
.ps1215 .pli-v2terrain{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md)}
.ps1215 .pli-v2terrain h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-v2terrain h3{margin:.75rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-v2terrain p{margin:.25rem 0}
`;

export const TEXT = Object.freeze({
  titel: "Terrain und Telefon",
  intro: "Was heute auf den Baustellen gilt, und wie der Mitarbeiter es auf seinem Telefon sieht. Nur lesen: hier wird nichts geändert.",
  aus: "Das Terrain-Bild der V2 ist ausgeschaltet, nicht gezeigt.",
  heute: "Heute auf den Baustellen (Büro)",
  telefon: "So sieht es der Mitarbeiter auf dem Telefon",
  gesperrt: "nicht verfügbar",
  echt: "Die echte Ansicht eines Mitarbeiters: nur auf seinem eigenen Telefon. Hier: nicht gelesen.",
});

/** La section. `zustand` : porte des bancs. */
export function TerrainOrt({ zustand = ecranTerrainZustand }) {
  const an = (() => { try { return zustand() === "an"; } catch { return false; } })();
  return (
    <section className="pli-v2terrain" aria-label={TEXT.titel} data-v2terrain={an ? "an" : "aus"}>
      <style>{TERRAIN_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.intro}</p>
      {!an ? <p data-teil-block="10.5">{TEXT.aus}</p> : (
        <>
          <h3 data-teil-titel="10.5-heute">{TEXT.heute}</h3>
          <p data-teil-block="10.5-heute" data-nicht-verfuegbar="">{TEXT.heute}: {TEXT.gesperrt}</p>
          <h3 data-teil-titel="10.5-telefon">{TEXT.telefon}</h3>
          <p data-teil-block="10.5-telefon" data-nicht-verfuegbar="">{TEXT.telefon}: {TEXT.gesperrt}</p>
          <p data-v2terrain-echt="nicht">{TEXT.echt}</p>
        </>
      )}
    </section>
  );
}
export default TerrainOrt;
