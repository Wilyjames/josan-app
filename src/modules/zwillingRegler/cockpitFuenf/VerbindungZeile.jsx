// ============================================================
//  HF-TEXTE premium (14.12.2026) — « Verbindungen (Stufe) » dans la section « Einstellungen des Netzes » du Cockpit
//  (clé zwilling:cockpit_fuenf_offen_1214 ; NetzVerbindungen reçoit `premium` de CockpitFuenf.jsx seulement).
//  Demande DOK (captures pose2b) : la carte disait « Sie » sur un écran en « du », et chaque groupe était une pastille brute
//  « Titel (78 · erlaubt 0 · offen 78 · aus 0) » qui cassait sur trois lignes à 390. Ici : UNE ligne par groupe, son
//  intitulé, puis l'état en badges lisibles — « 78 offen » ; « erlaubt » et « aus » seulement s'ils ne sont pas à 0.
//  Les styles : VB_CSS ci-dessous (.zcf-vb-*), posée dans la feuille de CockpitFuenf, jetons --tbd-* / --fs-* ; ni px sauf 1px.
// ============================================================
import { tt } from "../../../i18n.js";

export const VB_PREMIUM = Object.freeze({
  satz: "Hier entscheidest du, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein.",
  frage: "Diese Verbindung darf dann Vorschläge machen. Nichts startet von allein: jeder Vorschlag wartet auf dein „Annehmen“.",
});

/** La feuille des lignes, posée par CockpitFuenf.jsx dans son <style> (définie ici : le banc design.klassen-existieren lit le fichier qui écrit la classe). */
export const VB_CSS = `
.zcf .zcf-vb-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2,0.5rem) var(--tbd-s3,0.75rem);width:100%;min-height:var(--tap,2.75rem);padding:var(--tbd-s2,0.5rem) var(--tbd-s3,0.75rem);box-sizing:border-box;border:1px solid var(--tbd-line-weich,var(--linie));border-radius:var(--tbd-r-l,1rem);background:var(--tbd-card,var(--flaeche));color:var(--tbd-ink,var(--tinte));font:inherit;font-size:var(--fs-sm);text-align:start;cursor:pointer}
.zcf .zcf-vb-zeile:focus-visible{outline:0.125rem solid var(--tbd-ring,var(--fokus));outline-offset:0.125rem}
.zcf .zcf-vb-zeile[aria-expanded="true"]{border-color:var(--tbd-line,var(--linie))}
.zcf .zcf-vb-titel{flex:1 1 12rem;min-width:0;font-weight:600;overflow-wrap:anywhere;hyphens:auto}
.zcf .zcf-vb-stand{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1,0.25rem);margin-inline-start:auto}
.zcf .zcf-vb-badge{display:inline-flex;align-items:center;white-space:nowrap;padding:0.125rem var(--tbd-s2,0.5rem);border-radius:999rem;font-size:var(--fs-xs);font-weight:600;background:var(--st-neutral-fl,var(--flaeche));color:var(--tbd-body,var(--tinte));border:1px solid var(--tbd-line-weich,var(--linie))}
.zcf .zcf-vb-badge[data-art="offen"]{background:var(--tbd-warn-fl,var(--st-warn-fl));color:var(--tbd-warn,var(--st-warn,var(--tinte)));border-color:transparent}
.zcf .zcf-vb-badge[data-art="an"]{background:var(--tbd-ok-fl,var(--st-ok-fl));color:var(--tbd-ok,var(--st-ok,var(--tinte)));border-color:transparent}
.zcf .zcf-vb-pfeil{color:var(--tbd-muted,var(--tx-muted));padding-inline-start:var(--tbd-s1,0.25rem)}
.zcf [data-verbindung-gruppe]{margin-block:var(--tbd-s1,0.25rem)}
`;

const zahl = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Les badges d'un groupe : [{ art, n, wort }] — « offen » d'abord ; un compte à 0 n'est pas dit (sauf si tout est à 0). */
export function vbBadges(zahlen = {}) {
  const z = { an: zahl(zahlen.an), offen: zahl(zahlen.offen), aus: zahl(zahlen.aus), alle: zahl(zahlen.alle) };
  const b = [];
  if (z.offen) b.push({ art: "offen", n: z.offen, wort: "offen" });
  if (z.an) b.push({ art: "an", n: z.an, wort: "erlaubt" });
  if (z.aus) b.push({ art: "aus", n: z.aus, wort: "aus" });
  if (!b.length) b.push({ art: "leer", n: z.alle, wort: z.alle === 1 ? "Verbindung" : "Verbindungen" });
  return b;
}

/** Le contenu du bouton d'un groupe (le bouton, son aria-expanded et son geste restent ceux de NetzVerbindungen). */
export function VbZeile({ g, auf = false }) {
  const badges = vbBadges(g && g.zahlen);
  return (
    <>
      <span className="zcf-vb-titel">{tt(g.titel)}</span>
      <span className="zcf-vb-stand">
        {badges.map((x) => <span key={x.art} className="zcf-vb-badge" data-art={x.art}>{x.n} {tt(x.wort)}</span>)}
        <span className="zcf-vb-pfeil" aria-hidden="true">{auf ? "▴" : "▾"}</span>
      </span>
    </>
  );
}
