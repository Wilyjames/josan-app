// ============================================================
//  HF2 · Q1 chantier ③ #3 (13.12.2026) — « LE RÉGULATEUR AGIT JUSQU'À CE QUE L'ÉCART DISPARAISSE », au Leitstand
//  (clé zwilling:q1_konzept_1213 ; l'appelant ne le monte que si r.bilanz existe, donc clé AN).
//  L'écart du goulot, le levier qui l'aide le plus, « Hebel starten », puis la mesure suivante : wirkt / wirkt nicht /
//  Lücke geschlossen. Textes allemands ; jetons du thème avec repli (vue premium D1) ; aucun <select>.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { GLIEDER } from "../stundenKette.js"; import { chiffresLageAn } from "../../../lib/hotfixChiffresLage1215.js";   /* REPRISE 15.12 (L12) */
import { schleifeSchritt, schleifeStarten, schleifeLesen, schleifeSchreiben } from "./regelschleife.js"; import { hebelBelegAn, hebelTexte } from "../../../lib/hotfixHebelBeleg1215.js"; import { useHebelBeleg } from "./hebelBelegLesen1215.js";   /* HOTFIX 15.12 hotfix:hebel_beleg_1215 (R21) : AUS, rien */

export const SCHLEIFE_CSS = `
.zq1s{display:flex;flex-direction:column;gap:var(--tbd-s2,8px);margin:0;padding:var(--tbd-s4,16px);border:1px solid var(--tbd-line-weich,var(--linie-weich));border-left-width:4px;border-radius:var(--tbd-r-l,18px);background:var(--tbd-card,var(--flaeche));min-width:0}
.zq1s[data-stand="wirkt"],.zq1s[data-stand="geschlossen"]{border-left-color:var(--tbd-ok,var(--st-ok))}
.zq1s[data-stand="wirkt_nicht"],.zq1s[data-stand="ohne_hebel"]{border-left-color:var(--tbd-gefahr,var(--st-gefahr))}
.zq1s[data-stand="vorschlag"],.zq1s[data-stand="laeuft"]{border-left-color:var(--tbd-line,var(--linie))}
.zq1s-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2,8px)}
.zq1s-kopf h3{margin:0;font-size:var(--tbd-t-lg,var(--fs-lg));font-weight:700;color:var(--tbd-ink,var(--tinte))}
.zq1s-marke{padding:2px var(--tbd-s2,8px);border-radius:999px;font-size:var(--tbd-t-xs,var(--fs-xs));font-weight:700;background:var(--tbd-line-weich,var(--linie-weich));color:var(--tbd-ink,var(--tinte))}
.zq1s p{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));line-height:1.45;color:var(--tbd-body,var(--tx-body));overflow-wrap:anywhere}
.zq1s-leise{color:var(--tbd-muted,var(--tx-muted))!important}
.zq1s-zahlen{font-variant-numeric:tabular-nums}
.zq1s-knopf{align-self:flex-start;min-height:40px;padding:8px 16px;border-radius:999px;border:1px solid var(--tbd-ink,var(--tinte));background:var(--tbd-ink,var(--tinte));color:var(--tbd-card,var(--flaeche));font-size:var(--tbd-t-sm,var(--fs-sm));font-weight:700;cursor:pointer}
.zq1s-knopf:disabled{opacity:.5;cursor:not-allowed}
@media(pointer:coarse){.zq1s-knopf{min-height:44px}}
`;

const STAND = Object.freeze({
  vorschlag: "Vorschlag", laeuft: "Läuft — wird neu gemessen", wirkt: "Wirkt", wirkt_nicht: "Wirkt nicht — nächster Hebel",
  geschlossen: "Lücke geschlossen", ohne_hebel: "Kein Hebel",
});
const h = (x) => `${(Math.round(x * 10) / 10).toLocaleString("de-DE")} ${chiffresLageAn() ? "Std." : "h"}`;   /* L12 hotfix:chiffres_lage_1215 : « Std. », jamais « h » */
const tag = (iso) => { try { return new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }); } catch { return ""; } };

/** Le texte de la boucle (pur, pour les bancs). */
export function schleifeTexte(s) {
  if (!s || s.stand === "ruhig") return null; if (hebelBelegAn()) return hebelTexte(s, { art: "nicht_gelesen" }, { glied: (GLIEDER[(s.glied || 0) - 1] || {}).label || "" });   /* R21 (hotfix:hebel_beleg_1215) : lecture pure, sans Verlauf → jamais « Wirkt » */
  const glied = (GLIEDER[(s.glied || 0) - 1] || {}).label || "";
  const kopf = s.stand === "geschlossen" ? `„${glied}“ hat sein Soll wieder erreicht.` : `„${glied}“ liegt ${h(s.luecke)} unter seinem Soll.`;
  const zeilen = [];
  if (s.stand === "wirkt_nicht" && s.vorheriger) zeilen.push(`„${s.vorheriger.text}“ hat die Lücke nach zwei Messungen nicht verkleinert.`);
  if (s.hebel) zeilen.push(`Hebel: ${s.hebel.text}`);
  if (s.gestartet) zeilen.push(`Gestartet am ${tag(s.gestartet)} bei ${h(s.start_luecke)} · jetzt ${s.stand === "geschlossen" ? "0 h" : h(s.luecke)}`);
  if (s.stand === "ohne_hebel") zeilen.push("Keine offene Ausnahme hat einen Hebel auf dieses Glied.");
  return { titel: kopf, marke: STAND[s.stand] || "", zeilen };
}

export function RegelSchleife({ kette = null, aus = [], onGehZu = null, jetzt = new Date() }) {
  const [gen, setGen] = useState(0);
  const s = useMemo(() => schleifeSchritt(schleifeLesen(), { kette, aus, jetzt }), [kette, aus, gen]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { schleifeSchreiben(s); }, [s]); const hb = hebelBelegAn(); const beleg = useHebelBeleg(s, { jetzt });   /* R21 : la trace d'exécution au Verlauf (AUS : rien lu) */
  const t = hb ? hebelTexte(s, beleg, { glied: (GLIEDER[((s && s.glied) || 0) - 1] || {}).label || "" }) : schleifeTexte(s);
  if (!t) return null;
  const starten = () => {
    schleifeSchreiben(schleifeStarten(s, new Date()));
    setGen((g) => g + 1);
    if (onGehZu && s.hebel) onGehZu({ view: s.hebel.view, anker: s.hebel.anker || null });
  };
  return (
    <section className="zq1s" data-stand={hb ? t.stand : s.stand} {...(hb ? { "data-hebel": t.hebel } : {})} data-anker="zwilling.leitstand.regelschleife" aria-label={tt("Regelkreis schließt die Lücke")}>
      <style>{SCHLEIFE_CSS}</style>
      <div className="zq1s-kopf"><h3>{tt("Regelkreis schließt die Lücke")}</h3><span className="zq1s-marke" role="status">{tt(t.marke)}</span></div>
      <p className="zq1s-zahlen">{t.titel}</p>
      {t.zeilen.map((z) => <p key={z} className="zq1s-zahlen">{z}</p>)}
      {s.hebel && !s.gestartet ? (
        <button type="button" className="zq1s-knopf" data-geste="regelschleife-starten" disabled={!onGehZu}
          title={!onGehZu ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined} onClick={starten}>{tt("Hebel starten")}</button>
      ) : null}
      <p className="zq1s-leise">{tt(hb ? t.hinweis : "Der Zwilling öffnet den Hebel und misst danach neu — ausführen tut ihn die zuständige Person.")}</p>
    </section>
  );
}
