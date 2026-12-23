// ============================================================
//  PLANSPIEL · L2 P-V2-TAFEL-BAHNHOF (compte 3, 21.12.2026, ordre n°138) — la section « Tafel V2 » sous l'intérieur d'une gare.
//  Chargée à la demande par host/innenMotor.jsx, SEULEMENT clé planspiel:v2_tafel_bahnhof_1221 AN (AUS : jamais chargée).
//  MONTE les écrans V2 existants, sans les réécrire : tafel/V2Tafel.jsx (§6.2, §6.3, §6.4, §6.7), q6/WirktAuf.jsx (§6.6),
//  ressourcen/V2BelegStand.jsx et ressourcen/V2Nachweis.jsx (§4.2). Les données : celles que ces écrans lisent déjà (copie 17.2
//  marquée « Kopie » ou réel selon concept:v2_echte_daten_1217) ; le Verlauf du §6.6 : celui que le Planspiel a déjà lu
//  (leitstand.historie), sinon « nicht gelesen » — jamais 0, jamais inventé. Gare 6 (paie-1) : « nur sichtbar », rien monté.
//  Lecture seule : rien n'est écrit. Pas de liste déroulante, pas de px sauf 1px.
//  REPRISE (21.12, V2_HOSTS gelé n°146) : ce fichier n'importe plus la V2. tafel/V2Tafel.jsx (§6.2, §6.3, §6.4, §6.7) et
//  ressourcen/V2BelegStand.jsx + V2Nachweis.jsx (§4.2) n'ont aucun hôte inscrit au registre exact V2_HOSTS → BLOQUÉ : la section
//  dit « nicht verfügbar ». §6.6 (q6/WirktAuf.jsx, hors v2) reste monté.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS avec ses cibles exactes.
//  Clé fix:planspiel_l2_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la section ci-dessus à l'octet, aucun module
//  V2 chargé (import() dynamique, jamais exécuté) ; AN = §6.2/§6.3/§6.4/§6.7 montrent V2Tafel, §4.2 V2BelegStand (+ V2Nachweis).
// ============================================================
import React, { Suspense, useEffect, useRef, useState } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { GLIEDER } from "../../zwillingRegler/stundenKette.js";
import { anteileAusHistorie } from "../../zwillingRegler/leitstand/kette.js";
import { wirkungGemessen } from "../../zwillingRegler/q6/wirkung.js";
import { WirktAuf } from "../../zwillingRegler/q6/WirktAuf.jsx";
import { planKonzeptAn } from "./plan1222/tor.js";
import { TEILE, NUR_SICHTBAR, NACHWEIS_SCHALTER, teilZustand } from "./tafelBahnhof1221.js";

const Prognose = faul(() => import("./plan1222/optimum/Bahnhof.jsx"), { still: true });   // PLAN 22.12 (clé planspiel:plan_konzept_1222 ; AUS : jamais chargé)

export const TAFEL_BAHNHOF_CSS = `
.ps1215 .pli-v2tafel{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md)}
.ps1215 .pli-v2tafel h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-v2tafel h3{margin:.75rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-v2tafel p{margin:.25rem 0}
.ps1215 .pli-v2tafel ul.pli-v2teile{list-style:none;margin:.25rem 0;padding:0;display:grid;gap:.25rem}
.ps1215 .pli-v2tafel ul.pli-v2teile li{padding:.375rem .5rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.5rem}
.ps1215 .pli-v2tafel ul.pli-v2teile li[data-zustand="aus"]{border-style:dashed;color:var(--tx-muted,#8FA6B8)}
.ps1215 .pli-v2tafel .pli-v2block{margin:.5rem 0 0}
.ps1215 .pli-v2tafel small{display:block}
.ps1215 .pli-v2tafel [data-nicht-verfuegbar]{font-style:italic}
`;

const TEXT = Object.freeze({
  titel: "Tafel V2 dieses Bahnhofs",
  intro: "Dieselben Kennzahlen wie im Leitstand, hier am Bahnhof. Nur lesen: hier wird nichts geändert.",
  teile: "Was hier zu sehen ist",
  an: "eingeschaltet",
  aus: "ausgeschaltet, nicht gezeigt",
  nurSichtbar: "Freigegeben: nur sichtbar. Die Tafel V2 liest an diesem Bahnhof nichts.",
  abgleich: "Zwei Kennzahlen abgleichen",
  verlaufNicht: "Verlauf der Kette: nicht gelesen.",
  belege: "Belege und Nachweis",
  kennzahlen: "Tafel V2 (Art jedes Werts, Gewinn je Maßnahme, Kennzahlen, bedrohte Stunden)",
  belegeNachweis: "Belege und Nachweis der Machbarkeit",
  laedt: "wird geladen …",
  nachweisAus: "Nachweis der Machbarkeit: ausgeschaltet, nicht gezeigt.",
  gewinnOhnePlan: "Gewinn je Maßnahme: nicht gelesen. Dein Recht „Plan“ ist nicht gelesen.",
  nurEcht: (was) => `${was}: nicht gelesen. Nur mit echten Daten, nicht auf der Kopie.`,
});

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 de la section. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l2_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([
      import("../../v2/ansicht/tafel/V2Tafel.jsx"), import("../../v2/ansicht/ressourcen/V2BelegStand.jsx"), import("../../v2/ansicht/ressourcen/V2Nachweis.jsx"),
      import("../../v2/anschluss/leserHook.js"), import("../../v2/anschluss/schalter.js"), import("../../v2/zeit/anzeigeDatum.js"),
    ]).then(([t, b, n, l, s, d]) => (ecransV2 = { V2Tafel: t.V2Tafel, V2BelegStand: b.V2BelegStand, V2Nachweis: n.V2Nachweis, useLeser: l.useLeser, v2EchteDatenAn: s.v2EchteDatenAn, anzeigeDatum: d.anzeigeDatum }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(an) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  return an ? (m || ecransV2) : null;
}

/** §6.6 : « wirkt auf » du maillon de la gare, mesuré sur le Verlauf que le Planspiel a lu (null = pas lu → « nicht gelesen »). */
export function AbgleichTeil({ nr, historie }) {
  if (!Array.isArray(historie)) return <p data-v2tafel-abgleich="nicht">{TEXT.verlaufNicht}</p>;
  let w = null;
  try { w = wirkungGemessen(anteileAusHistorie(historie), nr, {}); } catch { w = null; }
  if (!w) return <p data-v2tafel-abgleich="nicht">{TEXT.verlaufNicht}</p>;
  return <div data-v2tafel-abgleich={w.gemessen ? "gemessen" : "angenommen"}><WirktAuf w={w} /></div>;
}

/** Un bloc sans voie (V2_HOSTS gelé) : la section le DIT, jamais un chiffre. */
export const NICHT_VERFUEGBAR = "nicht verfügbar";
const Gesperrt = ({ teil, was }) => <p data-teil-block={teil} data-nicht-verfuegbar="">{was}: {NICHT_VERFUEGBAR}</p>;
const Laedt = ({ teil, was }) => <p data-teil-block={teil} data-v2-laedt="">{was}: {TEXT.laedt}</p>;

/** Règle d'écran TT.MM.JJJJ dans cette section : le texte des lignes « Stand » ([data-v2t-stand]) de la Tafel montée passe par
 *  v2/zeit/anzeigeDatum.js (la fonction du fix:datum_anzeige_1219) après chaque rendu ; la Tafel n'est pas modifiée. */
export const STAND_WAHL = "[data-v2t-stand]";
export function datumTT(wurzel, anzeigeDatum = ecransV2 && ecransV2.anzeigeDatum) {
  if (!wurzel || typeof wurzel.querySelectorAll !== "function" || typeof anzeigeDatum !== "function") return 0;
  let n = 0;
  for (const el of wurzel.querySelectorAll(STAND_WAHL)) {
    for (const t of el.childNodes) {
      if (t.nodeType !== 3 || !/\d{4}-\d{2}-\d{2}/.test(t.nodeValue || "")) continue;
      const neu = anzeigeDatum(t.nodeValue); if (neu !== t.nodeValue) { t.nodeValue = neu; n += 1; }
    }
  }
  return n;
}
function DatumTT({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const w = ref.current; if (!w) return undefined;
    datumTT(w);
    if (typeof MutationObserver !== "function") return undefined;
    const mo = new MutationObserver(() => datumTT(w));
    mo.observe(w, { subtree: true, childList: true, characterData: true });
    return () => mo.disconnect();
  }, []);
  return <div ref={ref} data-v2tafel-datum="">{children}</div>;
}

/** §6.2 / §6.3 / §6.7 : la Tafel ne rend leur bloc que sur données réelles (et §6.3 avec le droit « Plan ») ; sinon la section le DIT. */
export function ZusatzHinweis({ z, m, leser = null, echt = null }) {
  const L0 = m.useLeser();
  const L = leser || L0;
  const e = echt == null ? (() => { try { return m.v2EchteDatenAn() === true; } catch { return false; } })() : echt;
  const plan = !!(L && L.darf && L.darf.plan === true);
  const zeilen = [];
  if (z["6.3"] === "an" && !(e && plan)) zeilen.push({ teil: "6.3", text: e ? TEXT.gewinnOhnePlan : TEXT.nurEcht("Gewinn je Maßnahme") });
  if (z["6.7"] === "an" && !e) zeilen.push({ teil: "6.7", text: TEXT.nurEcht("Bedrohte Stunden") });
  if (z["6.2"] === "an" && !e) zeilen.push({ teil: "6.2", text: TEXT.nurEcht("Art jedes Werts") });
  return zeilen.length ? <>{zeilen.map((x) => <p key={x.teil} data-v2tafel-hinweis={x.teil}>{x.text}</p>)}</> : null;
}

/** La section sous l'intérieur de la gare `nr` (2…7). `an` : le lecteur de la carte (bancs) ; `historie` : leitstand.historie.zeilen. */
export function TafelBahnhof({ nr, historie = null, an }) {
  const v2an = nr !== NUR_SICHTBAR && (an ? ecransV2An(an) : ecransV2An());
  const m = useEcransV2(v2an);
  const g = GLIEDER[nr - 1] || null;
  const kopf = `Bahnhof ${nr}${g ? ` · ${g.label}` : ""}`;
  if (nr === NUR_SICHTBAR) {
    return (
      <section className="pli-v2tafel" aria-label={TEXT.titel} data-v2tafel-bahnhof={nr} data-v2tafel="nur-sichtbar">
        <style>{TAFEL_BAHNHOF_CSS}</style>
        <h2>{TEXT.titel} · {kopf}</h2>
        <p>{TEXT.nurSichtbar}</p>
      </section>
    );
  }
  const z = Object.fromEntries(TEILE.map((t) => [t.teil, an ? teilZustand(t, an) : teilZustand(t)]));
  const nachweis = v2an && (an ? teilZustand({ schalter: [NACHWEIS_SCHALTER] }, an) : teilZustand({ schalter: [NACHWEIS_SCHALTER] })) === "an";
  return (
    <section className="pli-v2tafel" aria-label={TEXT.titel} data-v2tafel-bahnhof={nr} data-v2tafel="an">
      <style>{TAFEL_BAHNHOF_CSS}</style>
      <h2>{TEXT.titel} · {kopf}</h2>
      <p>{TEXT.intro}</p>
      {(an ? planKonzeptAn(an) : planKonzeptAn()) ? <Suspense fallback={<p role="status">{TEXT.laedt}</p>}><Prognose nr={nr} historie={historie} /></Suspense> : null}
      <h3>{TEXT.teile}</h3>
      <ul className="pli-v2teile">{TEILE.map((t) => (
        <li key={t.teil} data-teil={t.teil} data-zustand={z[t.teil]}><b>{t.wort}</b> · {z[t.teil] === "an" ? TEXT.an : TEXT.aus}</li>))}</ul>

      {!v2an ? <Gesperrt teil="6.2 6.3 6.4 6.7" was={TEXT.kennzahlen} />
        : !m ? <Laedt teil="6.2 6.3 6.4 6.7" was={TEXT.kennzahlen} />
        : <div className="pli-v2block" data-teil-block="6.2 6.3 6.4 6.7"><DatumTT><m.V2Tafel /></DatumTT><ZusatzHinweis z={z} m={m} /></div>}

      <h3 data-teil-titel="6.6">{TEXT.abgleich}</h3>
      {z["6.6"] === "an" ? <div className="pli-v2block" data-teil-block="6.6"><AbgleichTeil nr={nr} historie={historie} /></div> : <p data-teil-block="6.6">{TEXT.aus}</p>}

      <h3 data-teil-titel="4.2">{TEXT.belege}</h3>
      {z["4.2"] !== "an" ? <p data-teil-block="4.2">{TEXT.aus}</p>
        : !v2an ? <Gesperrt teil="4.2" was={TEXT.belegeNachweis} />
        : !m ? <Laedt teil="4.2" was={TEXT.belegeNachweis} />
        : <div className="pli-v2block" data-teil-block="4.2"><m.V2BelegStand />{nachweis ? <m.V2Nachweis /> : <p data-v2tafel-nachweis="aus">{TEXT.nachweisAus}</p>}</div>}
    </section>
  );
}
export default TafelBahnhof;
