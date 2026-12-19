// ============================================================
//  V2 · AUDIT 10.4 · HeuteZuerst.jsx — « Heute zuerst » : ce qui MANQUE au bloc V2-MZ pour le premier écran du concept 10.4 :
//  l'objectif du jour (E-1) et au plus trois actions en tête sur tout ce qui revient au profil, l'urgente toujours (E-2).
//  Clé concept:v2_audit_10_4_1219. Fichier VOISIN : mz/** (V2-MZ) et MeinZwilling.jsx (épinglé) ne sont pas touchés.
//  Suite (I28, remarques de la COORDINATION 1 du 18.12 23:00, rapport V2-MZ AUDIT-10-4-MZ.md) :
//   1. plus de doublon : le rôle, la Vertretung et la ligne §10.2 (phrase, liste commune, bouton) sont ceux de V2-MZ, seuls ;
//   2. une source non lue (Dossiers, Schritte, Aufträge) → « nicht gelesen », jamais un compte (concept 10.2 l. 768) ;
//   3. Lot C·E : les verdicts sont demandés avec `heuteWoche: warumAn()`, comme V2MeinZwilling l.113 — jamais la semaine
//      affichée au Wochenplan sous « heute » (l'hôte injecte aussi `(f, o) => useV2Verdikte(f, { ...o, heuteWoche: warumAn() })`).
//  `mitAudit104(Schirm, { lesen, zieleLesen, useVerdikte })` (gemeinsamQuelle de l’hôte : ignoré, V2-MZ l’affiche) : AUS (ou clé V2-MZ éteinte, ou écran `eingebettet`)
//  → exactement l'élément d'hier (même type, mêmes props), rien n'est lu. Monté par tagesbericht/index.js (pose n, #104).
//  Lecture seule : rien n'est écrit ni envoyé ; la paie n'est pas lue.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2Audit104An } from "./schalter.js";
import { v2MzAn } from "../ansicht/mz/schalter.js";
import { warumAn } from "../ansicht/warum/schalter.js";   // Lot C·E (E1-396) : même option que V2MeinZwilling l.113
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../ansicht/mz/modell.js";
import { tagVon } from "../kern/index.js";
import { tagesziel, ersterSchirm } from "./erster.js";
import { meineProfileOhneLohn } from "./akteur.js";   // RACCORD (19.12) sans paie : l'acteur sans fixProfileSicht1216 (→ roles → paie, cliquet keine-paie)

export const HZ_CSS = `
.v2hz{display:flex;flex-direction:column;gap:.5rem;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2hz-satz{margin:0;font-size:var(--fs-lg);font-weight:750}
.v2hz-zeile{display:flex;flex-wrap:wrap;gap:.375rem .625rem;align-items:center;font-size:var(--fs-sm)}
.v2hz-leise{color:var(--tx-muted);font-size:var(--fs-xs)}
.v2hz-liste{display:flex;flex-direction:column;gap:.375rem;margin:0;padding:0;list-style:none}
.v2hz-punkt{display:flex;flex-wrap:wrap;gap:.25rem .625rem;align-items:baseline;padding:.375rem 0;border-top:1px solid var(--linie-weich)}
.v2hz-punkt[data-dringend]{font-weight:700}
`;

/** Le rendu, pur : `ziel` (tagesziel, E-1), `schirm` (ersterSchirm, E-2). Ni rôle, ni Vertretung, ni ligne §10.2 :
 *  ce sont ceux de V2-MZ, montés juste en dessous (remarque 1). Source non lue → « nicht gelesen », aucun compte (remarque 2). */
export function HeuteZuerstBlock({ ziel, schirm }) {
  const s = schirm;
  const ganz = !!s.vollstaendig;
  return (
    <section className="v2hz" aria-label={tt("Heute zuerst")} data-anker="v2.hz">
      <style>{HZ_CSS}</style>
      <h4 className="v2hz-satz">{tt("Heute zuerst")}</h4>
      <p className="v2hz-zeile" data-v2hz="ziel"><b>{tt(ziel.text)}</b>{ziel.ziele.length ? <span className="v2hz-leise">· {tt("Stand")}: {tt(ziel.ziele[0].stand)}{ziel.ziele.length > 1 ? ` · +${ziel.ziele.length - 1}` : ""}</span> : null}</p>
      {ganz ? null : <p className="v2hz-leise" data-v2hz="nicht-gelesen">{tt("Eigene Aufgaben")}: {tt("nicht gelesen")} ({s.fehlt.map((x) => tt(x)).join(", ")})</p>}
      {s.prioritaer.length ? (
        <ol className="v2hz-liste" data-v2hz="prio">
          {s.prioritaer.map((a) => (
            <li key={a.key} className="v2hz-punkt" data-art={a.art} {...(a.dringend ? { "data-dringend": "" } : {})}>
              {a.dringend ? <span>{tt(a.ueberfaellig ? "überfällig" : "dringend")} ·</span> : null}
              <span>{tt(a.titel)}</span>
              <span className="v2hz-leise">{tt(a.fristText)} · {tt("Ergebnis")}: {tt(a.ergebnis)}{a.funktion ? ` · ${a.funktion}` : ""}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {s.weitere ? <p className="v2hz-leise" data-v2hz="weitere">{ganz ? `${tt("Weitere")}: ${s.weitere}` : `${tt("Weitere")}: ${tt("nicht gelesen")}`} · {tt("vollständige Liste unten")}</p> : null}
    </section>
  );
}

const jetztMin = () => Math.floor(Date.now() / 60000);

/** Sans hook réel injecté : la copie (mêmes verdicts que la Lage fictive). Le hook réel (`useV2Verdikte`, porte filtrée
 *  d'anschluss) est passé par l'hôte au montage : ce fichier n'importe pas anschluss (chaîne de paie, banc graphe c2-paie). */
function useKopie(fiktiv) { return useMemo(() => ({ daten: fiktiv(), echt: false, grund: null }), [fiktiv]); }

/** I24 C2-RELECTURE-C2-ECRANS (B-A1) : mzModell donne l'échéance d'une action en `frist` (minute epoch) ; erster.js (pur,
 *  à l'octet de f66f78b5fa par règle V2-MZ) la lit dans `datum` (jour ISO). Le relais pose `datum` = jour de Berlin de
 *  `frist`, sans rien changer d'autre : sinon toute action V2 non urgente est triée « sans échéance ». */
export function mitFristTag(mz) {
  if (!mz) return mz;
  const tag = (a) => (a && !a.datum && Number.isInteger(a.frist) ? { ...a, datum: tagVon(a.frist) } : a);
  return { ...mz, prioritaer: Array.isArray(mz.prioritaer) ? mz.prioritaer.map(tag) : mz.prioritaer, weitere: Array.isArray(mz.weitere) ? mz.weitere.map(tag) : mz.weitere };
}

function MitDaten({ ich = null, start = null, lesen = null, zieleLesen = null, useVerdikte = useKopie }) {
  const [daten, setDaten] = useState(start);
  const [ziele, setZiele] = useState(null);
  const profile = meineProfileOhneLohn(ich);
  const profilSchluessel = profile.join(",");
  const drole = profile[0] || "";
  useEffect(() => {
    let lebt = true;
    if (!start && typeof lesen === "function") Promise.resolve().then(lesen).then((r) => { if (lebt) setDaten(r || { fehler: "nicht gelesen" }); }, () => { if (lebt) setDaten({ fehler: "nicht gelesen" }); });
    if (typeof zieleLesen === "function") Promise.resolve().then(() => zieleLesen(drole)).then((r) => { if (lebt) setZiele(r || { leseFehler: true }); }, () => { if (lebt) setZiele({ leseFehler: true }); });
    return () => { lebt = false; };
  }, [start, lesen, zieleLesen, drole]);
  const heute = (daten && typeof daten.heute === "string" && daten.heute) || tagVon(jetztMin());
  const gw = useVerdikte(kopieVerdikte, { heute, voll: true, heuteWoche: warumAn() });   // remarque 3 (Lot C·E)
  const mz = useMemo(() => mzModell({ profile, verdikte: gw.daten || [], jetzt: gw.echt ? jetztMin() : KOPIE_JETZT,
    vertretung: daten && daten.vertretung, heute, echt: gw.echt, grund: gw.grund, gelesen: true }), [profilSchluessel, gw, daten, heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  const ziel = tagesziel({ ziele: ziele && Array.isArray(ziele.ziele) ? ziele.ziele : null, leseFehler: !!(ziele && ziele.leseFehler), drole, heute });
  const schirm = ersterSchirm({ mz: mitFristTag(mz), daten, heute, gemeinsam: null });   // la liste commune : affichée par V2-MZ seul
  return <HeuteZuerstBlock ziel={ziel} schirm={schirm} />;
}

/** Enveloppe l'écran (même voie que mz/host.jsx). AUS → l'élément d'hier, tel quel. */
export function mitAudit104(Schirm, { lesen = null, zieleLesen = null, useVerdikte = useKopie } = {}) {
  function MeinZwillingAudit104(props) {
    if (!v2Audit104An() || !v2MzAn() || (props && props.eingebettet)) return <Schirm {...props} />;
    const p = props || {};
    return <><MitDaten ich={p.ich || null} start={p.start || null} lesen={p.lesen || lesen} zieleLesen={zieleLesen} useVerdikte={useVerdikte} /><Schirm {...props} /></>;
  }
  return MeinZwillingAudit104;
}
