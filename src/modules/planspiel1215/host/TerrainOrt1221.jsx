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
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → terrain/V2TerrainLeitung.jsx,
//  V2TerrainMa.jsx, maModell.js, fiktiv.js. Clé fix:planspiel_l9_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la
//  section ci-dessus à l'octet, aucun module V2 chargé (import() dynamique, jamais exécuté) ; AN = §10.5 le jour sur les Baustellen
//  (V2TerrainLeitung, sa règle des noms) et la forme du téléphone sur la copie (TerrainMaKarte, Schichten inventées, marquée).
//  La vue réelle par salarié : aucune lecture n'existe ici → inchangée (« nicht gelesen »).
// ============================================================
import React, { useEffect, useMemo, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoDay } from "../../../lib/dates.js";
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
  beispiel: "Beispiel auf der Kopie mit erfundenen Schichten, damit du die Form siehst.",
  laedt: "wird geladen …",
  echt: "Die echte Ansicht eines Mitarbeiters: nur auf seinem eigenen Telefon. Hier: nicht gelesen.",
});

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 de la section. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l9_ecrans_v2_1221";
export function ecransV2An(lesen = schalterAn) {
  try { return lesen(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([
      import("../../v2/ansicht/terrain/V2TerrainLeitung.jsx"), import("../../v2/ansicht/terrain/V2TerrainMa.jsx"),
      import("../../v2/ansicht/terrain/maModell.js"), import("../../v2/ansicht/terrain/fiktiv.js"),
    ]).then(([l, t, mm, f]) => (ecransV2 = { V2TerrainLeitung: l.V2TerrainLeitung, TerrainMaKarte: t.TerrainMaKarte, maSicht: mm.maSicht, maFiktiv: f.maFiktiv }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(ja) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!ja || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [ja]);
  return ja ? (m || ecransV2) : null;
}

/** Clé AN : la forme du téléphone sur la copie (même calcul que la copie de l'écran : maSicht(maFiktiv(heute))). */
export function TelefonBeispiel({ m, jetzt = null }) {
  const z = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const heute = isoDay(z);
  const sicht = useMemo(() => m.maSicht({ schichten: m.maFiktiv(heute), online: true, jetztMs: z.getTime() }), [heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <m.TerrainMaKarte sicht={sicht} kopie />;
}

/** La section. `zustand` / `jetzt` : portes des bancs. */
export function TerrainOrt({ zustand = ecranTerrainZustand, jetzt = null }) {
  const an = (() => { try { return zustand() === "an"; } catch { return false; } })();
  const v2an = an && ecransV2An();
  const m = useEcransV2(v2an);
  return (
    <section className="pli-v2terrain" aria-label={TEXT.titel} data-v2terrain={an ? "an" : "aus"}>
      <style>{TERRAIN_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.intro}</p>
      {!an ? <p data-teil-block="10.5">{TEXT.aus}</p> : (
        <>
          <h3 data-teil-titel="10.5-heute">{TEXT.heute}</h3>
          {!v2an ? <p data-teil-block="10.5-heute" data-nicht-verfuegbar="">{TEXT.heute}: {TEXT.gesperrt}</p>
            : !m ? <p data-teil-block="10.5-heute" data-v2-laedt="">{TEXT.heute}: {TEXT.laedt}</p>
            : <div data-teil-block="10.5-heute"><m.V2TerrainLeitung /></div>}
          <h3 data-teil-titel="10.5-telefon">{TEXT.telefon}</h3>
          {!v2an ? <p data-teil-block="10.5-telefon" data-nicht-verfuegbar="">{TEXT.telefon}: {TEXT.gesperrt}</p>
            : !m ? <p data-teil-block="10.5-telefon" data-v2-laedt="">{TEXT.telefon}: {TEXT.laedt}</p>
            : <><p data-v2terrain-beispiel="">{TEXT.beispiel}</p><div data-teil-block="10.5-telefon"><TelefonBeispiel m={m} jetzt={jetzt} /></div></>}
          <p data-v2terrain-echt="nicht">{TEXT.echt}</p>
        </>
      )}
    </section>
  );
}
export default TerrainOrt;
