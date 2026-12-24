// ============================================================
//  V2 · AUDIT 10.4 · heute1221.jsx — css:v2_mz_heute_1221 (compte 3, 21.12.2026, lot K-MZ-CSS, demande du Chef :
//  « tout ces info sont il nécessaires ? »). La carte « Heute zuerst » de « Mein Zwilling » : une hiérarchie au lieu de
//  13 lignes et plus qui répètent « überfällig · » en gras.
//   · UN en-tête par état : « Pflicht-Alarme (n) », « Überfällig (n) », « Dringend (n) », « Offen (n) » ;
//   · le titre à taille normale (var(--fs-md) au plus), l'échéance courte à droite (dessous en colonne étroite) ;
//   · « Ergebnis: … », l'échéance entière et la fonction : dans le détail, au clic (<details>, sans JS) ;
//   · au-delà de 5 lignes par groupe : « + n weitere », qu'on ouvre ;
//   · « Kein Tagesziel … » et « Pflicht-Alarme: keine » sur UNE ligne discrète ; une alarme réelle reste en haut, hors du
//     défilement, jamais repliée ;
//   · la liste défile dans sa zone (hauteur max en dvh/rem, barre fine aux couleurs de l'app) à partir de la largeur tablette ;
//     au téléphone, pas de zone défilable dans la page (aucun double défilement).
//  Rien du concept n'est retiré : chaque texte d'hier reste accessible en un clic.
//  AUS (clé absente, illisible, toute valeur ≠ « an ») : HeuteZuerst.jsx ne monte pas ce bloc → rendu à l'octet.
//  Monté par HeuteZuerst.jsx en tête du bloc SUITE (celui de la prod : sa ligne « Pflicht-Alarme ») ; le bloc d'hier (suite AUS)
//  n'est pas touché (garde audit-10-4-suite : au plus 2 lignes de base changées, déjà prises) ; erster.js, suite.js, pflichtAlarm.js intouchés.
//  PUR : aucune lecture, aucune écriture, aucune horloge, aucune paie. Jetons de l'app seulement ; aucune unité px hors 1px.
// ============================================================
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MZ_HEUTE_1221 = "css:v2_mz_heute_1221";
export const heute1221An = () => { try { return schalterAn(V2_MZ_HEUTE_1221) === true; } catch { return false; } };
export const GRUPPE_MAX = 5;

const S = ".v2hz[data-v2hz-1221]";
export const HEUTE1221_CSS = [
  // le cadre de la carte (mêmes valeurs que HZ_CSS de HeuteZuerst.jsx, que ce bloc ne pose pas)
  `${S}{display:flex;flex-direction:column;gap:.375rem;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund);min-width:0}`,
  `${S} .v2hz-zeile{display:flex;flex-wrap:wrap;gap:.375rem .625rem;align-items:center;margin:0;font-size:var(--fs-sm)}`,
  `${S} .v2hz-leise{color:var(--tx-muted);font-size:var(--fs-xs)}`,
  `${S} .v2hz-satz{margin:0;font-size:var(--fs-md);font-weight:750;line-height:1.3}`,
  `${S} .v2hz1221-leise{margin:0;color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.4}`,
  `${S} .v2hz1221-zone{display:flex;flex-direction:column;gap:.5rem;min-width:0}`,
  `@media (min-width:38.8125rem){${S} .v2hz1221-zone{max-height:min(55dvh,28rem);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--linie) var(--flaeche);padding-right:.25rem}}`,
  `${S} .v2hz1221-gruppe{display:flex;flex-direction:column;gap:0;min-width:0}`,
  `${S} .v2hz1221-kopf{margin:0 0 .125rem;font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:var(--tx-muted)}`,
  `${S} .v2hz1221-gruppe[data-zustand=alarm] .v2hz1221-kopf{color:var(--st-gefahr)}`,
  `${S} .v2hz1221-gruppe[data-zustand=ueberfaellig] .v2hz1221-kopf{color:var(--st-gefahr)}`,
  `${S} .v2hz1221-gruppe[data-zustand=dringend] .v2hz1221-kopf{color:var(--st-warn)}`,
  `${S} .v2hz1221-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);font-weight:500}`,
  `${S} .v2hz1221-punkt{border-top:1px solid var(--linie-weich);min-width:0}`,
  `${S} .v2hz1221-punkt>details>summary{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.125rem .75rem;padding:.3125rem 0;cursor:pointer;list-style:none}`,
  `${S} .v2hz1221-punkt>details>summary::-webkit-details-marker{display:none}`,
  `${S} .v2hz1221-titel{flex:1 1 14rem;min-width:0;color:var(--tinte);font-size:var(--fs-sm);font-weight:600;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow-wrap:break-word}`,
  `${S} .v2hz1221-punkt>details[open] .v2hz1221-titel{-webkit-line-clamp:unset;display:block}`,
  `${S} .v2hz1221-frist{flex:0 0 auto;color:var(--tx-muted);font-size:var(--fs-xs);font-variant-numeric:tabular-nums;white-space:nowrap}`,
  `${S} .v2hz1221-detail{margin:0 0 .375rem;color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.4;overflow-wrap:anywhere}`,
  `${S} .v2hz1221-mehr>summary{padding:.25rem 0;cursor:pointer;color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:600}`,
  `${S} .v2hz1221-mehr[open]>summary{color:var(--tx-muted)}`,
  `${S} .v2hz1221-punkt>details>summary:focus-visible,${S} .v2hz1221-mehr>summary:focus-visible{outline:.125rem solid var(--fokus);outline-offset:1px}`,
].join("");

/** L'échéance courte (la longue reste dans le détail) : « bis Mo 21.12., 7:45 Uhr » → « Mo 21.12., 7:45 » ; « Frist 13.12.2026 » → « 13.12.2026 ». */
export function kurzFrist(t) {
  const s = (t == null ? "" : String(t)).trim();
  if (/nicht (gemessen|gelesen)/.test(s)) return s;
  return s.replace(/^bis\s+/, "").replace(/^Frist\s+/, "").replace(/\s*Uhr$/, "");
}

/** Le groupe d'un élément : l'alarme obligatoire d'abord, puis l'état. */
export const zustandVon = (a) => (a && a.art === "alarm" ? "alarm" : a && a.ueberfaellig ? "ueberfaellig" : a && a.dringend ? "dringend" : "offen");
const KOPF = { alarm: "Pflicht-Alarme", ueberfaellig: "Überfällig", dringend: "Dringend", offen: "Offen" };
export const REIHE = Object.freeze(["alarm", "ueberfaellig", "dringend", "offen"]);

/** Les groupes, dans l'ordre de REIHE, chaque groupe dans l'ordre reçu (le tri de erster.js / pflichtAlarm.js). */
export function gruppen(liste) {
  const g = new Map(REIHE.map((z) => [z, []]));
  for (const a of Array.isArray(liste) ? liste : []) g.get(zustandVon(a)).push(a);
  return REIHE.map((z) => ({ zustand: z, punkte: g.get(z) })).filter((x) => x.punkte.length);
}

function Punkt({ a }) {
  return (
    <li className="v2hz1221-punkt" data-art={a.art} data-zustand={zustandVon(a)}>
      <details>
        <summary><span className="v2hz1221-titel">{tt(a.titel)}</span><span className="v2hz1221-frist">{tt(kurzFrist(a.fristText))}</span></summary>
        <p className="v2hz1221-detail" data-v2hz1221="detail">{tt(a.fristText)} · {tt("Ergebnis")}: {tt(a.ergebnis)}{a.funktion ? ` · ${a.funktion}` : ""}</p>
      </details>
    </li>
  );
}

function Gruppe({ zustand, punkte }) {
  const alle = zustand === "alarm";   // une alarme réelle n'est jamais repliée
  const kopf = alle ? punkte : punkte.slice(0, GRUPPE_MAX);
  const rest = alle ? [] : punkte.slice(GRUPPE_MAX);
  return (
    <section className="v2hz1221-gruppe" data-zustand={zustand} aria-label={`${tt(KOPF[zustand])} (${punkte.length})`}>
      <h5 className="v2hz1221-kopf">{tt(KOPF[zustand])} ({punkte.length})</h5>
      <ol className="v2hz1221-liste">{kopf.map((a) => <Punkt key={a.key} a={a} />)}</ol>
      {rest.length ? (
        <details className="v2hz1221-mehr" data-v2hz1221="mehr">
          <summary>+ {rest.length} {tt("weitere")}</summary>
          <ol className="v2hz1221-liste">{rest.map((a) => <Punkt key={a.key} a={a} />)}</ol>
        </details>
      ) : null}
    </section>
  );
}

/** Le bloc AN, à la place du bloc SUITE de HeuteZuerst.jsx (mêmes props : `ziel` = tagesziel, `schirm` = premier écran). */
export function HeuteZuerst1221({ ziel, schirm }) {
  const s = schirm || {};
  const gs = gruppen(Array.isArray(s.prioritaer) ? s.prioritaer : []);
  const alarm = gs.filter((g) => g.zustand === "alarm");
  const rest = gs.filter((g) => g.zustand !== "alarm");
  const ganz = !!s.vollstaendig;
  const mitZiel = !!(ziel && Array.isArray(ziel.ziele) && ziel.ziele.length);
  const alarmZahl = alarm.length ? alarm[0].punkte.length : 0;
  const leise = [ziel && !mitZiel ? tt(ziel.text) : "", s.pflichtText && !alarmZahl ? tt(s.pflichtText) : ""].filter(Boolean);
  return (
    <section className="v2hz" aria-label={tt("Heute zuerst")} data-anker="v2.hz" data-v2hz-suite="" data-v2hz-1221="">
      <style>{HEUTE1221_CSS}</style>
      <h4 className="v2hz-satz">{tt("Heute zuerst")}</h4>
      {mitZiel ? <p className="v2hz-zeile" data-v2hz="ziel"><b>{tt(ziel.text)}</b><span className="v2hz-leise">· {tt("Stand")}: {tt(ziel.ziele[0].stand)}{ziel.ziele.length > 1 ? ` · +${ziel.ziele.length - 1}` : ""}</span></p> : null}
      {leise.length ? <p className="v2hz1221-leise" data-v2hz="leise">{leise.join(" · ")}</p> : null}
      {alarm.map((g) => <Gruppe key={g.zustand} {...g} />)}
      {ganz ? null : <p className="v2hz1221-leise" data-v2hz="nicht-gelesen">{tt("Eigene Aufgaben")}: {tt("nicht gelesen")} ({(s.fehlt || []).map((x) => tt(x)).join(", ")})</p>}
      {rest.length ? <div className="v2hz1221-zone" data-v2hz="prio">{rest.map((g) => <Gruppe key={g.zustand} {...g} />)}</div> : null}
      {s.weitere ? <p className="v2hz1221-leise" data-v2hz="weitere">{ganz ? `${tt("Weitere")}: ${s.weitere}` : `${tt("Weitere")}: ${tt("nicht gelesen")}`} · {tt("vollständige Liste unten")}</p> : null}
    </section>
  );
}
