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
//  VUE RÉELLE (21.12, autorisation du Chef 21.12, L9 §10.5 « la vue téléphone réelle par salarié pour la direction » ; « J'autorise
//  l'accès au code de la paie ») : sous la NOUVELLE clé fix:planspiel_l9_vue_reelle_1221 (AUS, pas de ligne dans plan.js), avec la clé
//  des écrans AN, la direction choisit une personne du Wochenplan déjà chargé (anschluss/appStand.js) et voit SA vue téléphone réelle :
//  ses Schichten (ansicht/terrain/maEcht.js, sur lib/schichtKern.js#weekEinsaetzeOhnePaie — le module neutre, sans paie), les jours
//  d'absence retirés par ohneAbwesenheit (le filtre de l'écran, non réécrit). Anträge non lus → rien n'est montré (« nicht gelesen ») :
//  jamais un jour d'absence. Les confirmations (statusVon) ne sont pas lues ici : « Bestätigung: nicht gelesen », jamais un faux statut.
//  Le nom apparaît à l'écran seulement. Clé AUS : la phrase d'hier, à l'octet, rien chargé.
//  STATUTS (L9b, 21.12, décision du Chef : « Tant que c'est dans le concept, ça doit être accepté. ») : sous la NOUVELLE clé
//  fix:planspiel_l9b_status_1221 (AUS, pas de ligne dans plan.js), avec la vue réelle AN, les confirmations sont lues : les 2 lignes KV
//  state:conf et state:conf2 (table app_state, lecture directe, sans lib/storage.js), et statusVon = le statut de
//  lib/schichtKern.js#wochenStatusOhnePaie (statusFuer, mot pour mot). Absentes, illisibles ou refusées (RLS) → « nicht gelesen ».
//  Clé AUS : la vue réelle d'avant (« Bestätigung: nicht gelesen »), aucune lecture.
// ============================================================
import React, { useEffect, useMemo, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoDay } from "../../../lib/dates.js";
import { ecranTerrainZustand } from "./terrainOrt1221.js";

export const TERRAIN_ORT_CSS = `
.ps1215 .pli-v2terrain-reihe{display:flex;flex-wrap:wrap;gap:.375rem;margin:.25rem 0}
.ps1215 .pli-v2terrain-knopf{min-height:2.75rem;padding:.375rem .75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:999rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-sm);cursor:pointer}
.ps1215 .pli-v2terrain-knopf[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#F2F7FA)}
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
  echtTitel: "Die echte Ansicht eines Mitarbeiters (für die Leitung)",
  echtWahl: "Wähle eine Person aus dem geladenen Wochenplan:",
  echtLaedt: "Die echte Ansicht: wird geladen …",
  echtOhnePlan: "Die echte Ansicht: nicht gelesen (kein Wochenplan geladen).",
  echtOhneAntraege: "Die echte Ansicht: nicht gelesen (Abwesenheiten nicht geladen — ohne sie wird nichts gezeigt).",
  echtKeine: "Keine Person im geladenen Wochenplan.",
  echtSchichten: "Seine Schichten (echt, ohne Abwesenheitstage):",
  echtLeer: "Keine Schicht in dieser und der nächsten Woche.",
  bestaetigung: "Bestätigung: nicht gelesen",
  bestaetigungWort: Object.freeze({ bestaetigt: "bestätigt", offen: "offen", geaendert: "geändert — neu zu bestätigen", abgelehnt: "abgelehnt", pendeln: "pendeln" }),
  statusLaedt: "Bestätigungen: werden gelesen …",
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

/** VUE RÉELLE (autorisation du Chef 21.12, L9 §10.5) : la clé. AUS = rien chargé, la phrase d'hier. */
export const VUE_REELLE_SCHALTER = "fix:planspiel_l9_vue_reelle_1221";
export function vueReelleAn(lesen = schalterAn) {
  try { return lesen(VUE_REELLE_SCHALTER) === true; } catch { return false; }
}
let vueReelle = null, vueReelleP = null;
/** Charge la lecture réelle (import() dynamique : seulement sous la clé AN). */
export function vueReelleLaden() {
  if (!vueReelleP) {
    vueReelleP = Promise.all([import("../../v2/anschluss/appStand.js"), import("../../v2/ansicht/terrain/maEcht.js"), import("../../../lib/schichtKern.js")])
      .then(([a, e, k]) => (vueReelle = { appStand: a.appStand, appStandAbonnieren: a.appStandAbonnieren, wochenUmHeute: e.wochenUmHeute, schichtenAusWoche: e.schichtenAusWoche,
        ohneAbwesenheit: e.ohneAbwesenheit, weekEinsaetzeOhnePaie: k.weekEinsaetzeOhnePaie, alleSchichtenVonKern: k.alleSchichtenVonKern, wochenStatusOhnePaie: k.wochenStatusOhnePaie }));
    vueReelleP.catch(() => { vueReelleP = null; });
  }
  return vueReelleP;
}
export const vueReelleStand = () => vueReelle;
const personKey = (p) => (p.maId ? `id:${p.maId}` : `n:${p.name}`);
/** Les personnes des Schichten de cette semaine et de la suivante (comptées), une fois chacune, triées. */
export function echtePersonen(weeks, jetzt, k) {
  const m = new Map();
  for (const w of k.wochenUmHeute(weeks, jetzt)) {
    if (!w) continue;
    for (const e of k.weekEinsaetzeOhnePaie(w)) {
      if (!(e.wirk && e.wirk.zaehlt) && !e.unbestaetigt) continue;
      const p = { name: e.name, maId: e.maId || "" };
      if (!m.has(personKey(p))) m.set(personKey(p), p);
    }
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || a.maId.localeCompare(b.maId));
}
const NICHT_GELESEN_STATUS = () => ({ st: "nicht gelesen" });
/** L9b : la clé des statuts. AUS = aucune lecture, « nicht gelesen ». */
export const STATUS_SCHALTER = "fix:planspiel_l9b_status_1221";
export function statusAn(lesen = schalterAn) {
  try { return lesen(STATUS_SCHALTER) === true; } catch { return false; }
}
/** Les 2 lignes KV des confirmations (state:conf v1, state:conf2 tri-état), lues en direct (table app_state, lecture seule). */
export const KV_TABELLE = "app_state";
export const KV_SCHLUESSEL = Object.freeze(["state:conf", "state:conf2"]);
const kvWert = (v) => {
  if (v && typeof v === "object" && !Array.isArray(v)) return v;
  if (typeof v === "string") { try { const x = JSON.parse(v); return x && typeof x === "object" && !Array.isArray(x) ? x : null; } catch { return null; } }
  return null;
};
/** → { conf, conf2 } | null (absentes, illisibles, refusées : « nicht gelesen »). Ne lève jamais. */
export async function bestaetigungenLesen({ client = null } = {}) {
  try {
    const sb = client || (await import("../../v2/kern/appTor.js")).appSupabase();   // le client déposé (sans paie) ; absent → null
    if (!sb || typeof sb.from !== "function") return null;
    const { data, error } = await sb.from(KV_TABELLE).select("key,value").in("key", [...KV_SCHLUESSEL]);
    if (error || !Array.isArray(data)) return null;
    const m = new Map(data.map((r) => [r && r.key, r ? kvWert(r.value) : null]));
    const conf = m.get("state:conf"), conf2 = m.get("state:conf2");
    return conf && conf2 ? { conf, conf2 } : null;
  } catch { return null; }
}
/** statusVon pour l'écran : le statut de la semaine (wochenStatusOhnePaie) de l'Einsatz ; sans lecture → « nicht gelesen ». */
export function statusVonAus(bst, weeks, jetzt, k) {
  if (!bst) return NICHT_GELESEN_STATUS;
  const map = new Map();
  for (const w of k.wochenUmHeute(weeks, jetzt)) if (w) for (const [id, st] of k.wochenStatusOhnePaie(w, bst.conf, bst.conf2)) map.set(id, st);
  return (e) => { const st = e && map.get(String(e.id)); return st && st.st ? st : { st: "nicht gelesen" }; };
}
/** Les Schichten réelles d'une personne, jours d'absence retirés ; Anträge non lus → null (rien n'est montré). `bst` : les confirmations lues. */
export function echteSchichten({ weeks, antraege }, person, jetzt, k, bst = null) {
  if (!Array.isArray(antraege)) return null;
  const porte = { alleSchichtenVon: (week, name, maId) => k.alleSchichtenVonKern(week, name, maId) };
  const opt = { maId: person.maId || null, jetzt, porte };
  const statusVon = statusVonAus(bst, weeks, jetzt, k);
  const roh = k.wochenUmHeute(weeks, jetzt).flatMap((w) => (w ? k.schichtenAusWoche(w, person.name, statusVon, opt) : []));
  return k.ohneAbwesenheit(roh, { id: person.maId || null, name: person.name }, antraege);
}
const ttmmjjjj = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "(Datum nicht gelesen)");
function useVueReelle(ja) {
  const [k, setK] = useState(null);
  const [, setV] = useState(0);
  useEffect(() => {
    if (!ja) return undefined;
    let lebt = true, ab = null;
    vueReelleLaden().then((x) => { if (!lebt) return; setK(x); try { ab = x.appStandAbonnieren(() => { if (lebt) setV((v) => v + 1); }); } catch { ab = null; } }, () => {});
    return () => { lebt = false; if (typeof ab === "function") ab(); };
  }, [ja]);
  return ja ? (k || vueReelle) : null;
}
/** L9b : les confirmations, lues une fois sous la clé des statuts. → undefined (lecture en cours) | null | { conf, conf2 }. */
function useBestaetigungen(an, lesen) {
  const [b, setB] = useState(undefined);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen()).then((x) => { if (lebt) setB(x && x.conf && x.conf2 ? x : null); }, () => { if (lebt) setB(null); });
    return () => { lebt = false; };
  }, [an, lesen]);
  return an ? b : null;
}
const statusWort = (st) => (st && Object.prototype.hasOwnProperty.call(TEXT.bestaetigungWort, st) ? `Bestätigung: ${TEXT.bestaetigungWort[st]}` : TEXT.bestaetigung);
/** Clé AN : la vue réelle d'une personne choisie. `k` : les modules chargés ; `stand` / `jetzt` / `bst` / `lesen` : portes des bancs. */
export function VueReelle({ m, k, stand = undefined, jetzt = null, anfangsWahl = null, bst: bstPorte = undefined, lesen = bestaetigungenLesen, schalter = schalterAn }) {
  const sAn = statusAn(schalter);
  const bstGelesen = useBestaetigungen(sAn && bstPorte === undefined, lesen);
  const bst = !sAn ? null : bstPorte !== undefined ? bstPorte : bstGelesen;
  const z = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const [wahl, setWahl] = useState(anfangsWahl);
  let st = stand; if (st === undefined) { try { st = k.appStand(); } catch { st = null; } }
  const weeks = st && Array.isArray(st.weeks) ? st.weeks : null;
  if (!weeks) return <p data-v2terrain-echt="ohne-plan">{TEXT.echtOhnePlan}</p>;
  const personen = echtePersonen(weeks, z, k);
  if (!personen.length) return <p data-v2terrain-echt="keine">{TEXT.echtKeine}</p>;
  const p = personen.find((x) => personKey(x) === wahl) || null;
  const schichten = p ? echteSchichten({ weeks, antraege: st.antraege }, p, z, k, bst || null) : null;
  return (
    <div data-v2terrain-echt="an">
      <p>{TEXT.echtWahl}</p>
      <div className="pli-v2terrain-reihe">{personen.map((x) => <button key={personKey(x)} type="button" className="pli-v2terrain-knopf" aria-pressed={personKey(x) === wahl} onClick={() => setWahl(personKey(x))}>{x.name}</button>)}</div>
      {!p ? null : schichten === null ? <p data-v2terrain-echt="ohne-antraege">{TEXT.echtOhneAntraege}</p> : (
        <>
          {sAn && bst === undefined ? <p data-v2terrain-status="laedt" data-v2-laedt="">{TEXT.statusLaedt}</p> : null}
          <div data-teil-block="10.5-echt" data-v2terrain-status={!sAn ? undefined : bst ? "gelesen" : "nicht"}><m.TerrainMaKarte sicht={m.maSicht({ schichten, gelesen: !!bst, online: true, jetztMs: z.getTime() })} /></div>
          <p>{TEXT.echtSchichten}</p>
          {schichten.length ? <ul data-v2terrain-schichten="">{schichten.map((s) => <li key={s.id}>{`am ${ttmmjjjj(s.datum)}${s.uhrzeit ? `, ${s.uhrzeit}` : ""}${s.baustelle ? ` · ${s.baustelle}` : ""} · ${bst ? statusWort(s.status) : TEXT.bestaetigung}`}</li>)}</ul>
            : <p data-v2terrain-schichten="leer">{TEXT.echtLeer}</p>}
        </>
      )}
    </div>
  );
}

/** Clé AN : la forme du téléphone sur la copie (même calcul que la copie de l'écran : maSicht(maFiktiv(heute))). */
export function TelefonBeispiel({ m, jetzt = null }) {
  const z = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const heute = isoDay(z);
  const sicht = useMemo(() => m.maSicht({ schichten: m.maFiktiv(heute), online: true, jetztMs: z.getTime() }), [heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <m.TerrainMaKarte sicht={sicht} kopie />;
}

/** La section. `zustand` / `jetzt` : portes des bancs. */
export function TerrainOrt({ zustand = ecranTerrainZustand, jetzt = null, stand = undefined }) {
  const an = (() => { try { return zustand() === "an"; } catch { return false; } })();
  const v2an = an && ecransV2An();
  const m = useEcransV2(v2an);
  const echtAn = v2an && vueReelleAn();
  const k = useVueReelle(echtAn);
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
          {!echtAn ? <p data-v2terrain-echt="nicht">{TEXT.echt}</p> : (
            <>
              <h3 data-teil-titel="10.5-echt">{TEXT.echtTitel}</h3>
              {!m || !k ? <p data-v2terrain-echt="laedt" data-v2-laedt="">{TEXT.echtLaedt}</p> : <VueReelle m={m} k={k} stand={stand} jetzt={jetzt} />}
            </>
          )}
        </>
      )}
    </section>
  );
}
export default TerrainOrt;
