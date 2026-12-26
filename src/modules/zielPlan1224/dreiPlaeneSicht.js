// ============================================================
//  ZIEL → PLAN · zielPlan1224/dreiPlaeneSicht.js (ZWILLING-SMART-4, 24.12.2026) — la feuille et les petites lectures de la page
//  « Ein Ziel, drei Pläne » (DreiPlaene1224.jsx). PUR. Tailles en rem (1px pour les traits seulement).
// ============================================================
import { planUnterschiede } from "../../lib/planUnterschied1224.js";
const txt = (v) => (v == null ? "" : String(v)).trim();

export const ZP_CSS = ".zp .zp-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:.25rem .75rem}.zp .zp-kopf h3{margin:0}"
  + ".zp .zp-drei{display:grid;gap:.75rem;grid-template-columns:minmax(0,1fr);margin:.25rem 0 0}"
  + "@container v2e (min-width:46rem){.zp .zp-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}"
  + ".zp .zp-plan{display:flex;flex-direction:column;gap:.625rem;min-width:0;padding:1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--flaeche);transition:border-color .18s}"
  + ".zp .zp-plan[data-gewaehlt]{border-color:var(--akzent-tx);box-shadow:inset 0 0 0 1px var(--akzent-tx)}"
  + ".zp .zp-plan>header{display:flex;align-items:center;gap:.625rem;min-width:0}"
  + ".zp .zp-buchstabe{flex:none;display:inline-grid;place-items:center;width:2rem;height:2rem;border-radius:50%;background:color-mix(in oklab,var(--akzent) 18%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-md);font-weight:800}"
  + ".zp .zp-plan[data-gewaehlt] .zp-buchstabe{background:var(--akzent-tx);color:var(--flaeche)}"
  + ".zp .zp-titel{display:flex;flex-direction:column;min-width:0}.zp .zp-titel b{font-size:var(--fs-md);line-height:1.25}.zp .zp-titel small{font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.35;overflow-wrap:anywhere}"
  + ".zp .zp-zahl{margin:0;font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}.zp .zp-zahl b{display:block;font-size:var(--fs-xl,1.5rem);line-height:1.15;font-weight:750;color:var(--tinte);letter-spacing:-.01em}"
  + ".zp .zp-anders{margin:0;font-size:var(--fs-sm);line-height:1.4;overflow-wrap:anywhere}.zp .zp-zeilen{display:grid;gap:0;margin:0}.zp .zp-zeilen>div{display:flex;justify-content:space-between;gap:.75rem;padding:.4375rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}"
  + ".zp .zp-zeilen dt{color:var(--tx-muted);flex:none}.zp .zp-zeilen dd{margin:0;text-align:right;min-width:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}"
  + ".zp .zp-zeilen dd[data-zustand=zu_bestaetigen]{color:var(--st-warn)}.zp .zp-zeilen dd[data-zustand=nicht_moeglich]{color:var(--st-gefahr)}.zp .zp-zeilen dd[data-zustand=bereit]{color:var(--st-ok)}"
  + ".zp .zp-plan details{border-top:1px solid var(--linie-weich);padding-top:0}.zp .zp-plan summary{font-size:var(--fs-sm);font-weight:600}"
  + ".zp .zp-tag{display:grid;grid-template-columns:4.25rem minmax(0,1fr);gap:.125rem .5rem;padding:.375rem 0;font-size:var(--fs-sm);border-top:1px solid var(--linie-weich)}.zp .zp-tag>span:first-child{color:var(--tx-muted);font-variant-numeric:tabular-nums}"
  + ".zp .zp-leute{display:flex;flex-direction:column;gap:.125rem;min-width:0}.zp .zp-leute small{color:var(--tx-muted);font-size:var(--fs-xs)}.zp .zp-leute [data-offen]{color:var(--st-warn)}.zp .zp-leute small [data-offen]{display:block;white-space:nowrap}.zp .zp-leute>span{overflow-wrap:anywhere}.zp .zp-leute>span:has(>small){display:flex;align-items:baseline;gap:0 .5rem}.zp .zp-leute>span:has(>small)>span{flex:1 1 0;min-width:0}.zp .zp-leute>span>small{flex:0 0 auto;max-width:7.5rem;text-align:right;font-variant-numeric:tabular-nums}.zp .zp-leute [data-extern]{font-style:italic}"
  + ".zp .zp-plan .v2e-knopf{align-self:stretch;margin-top:auto}"
  + ".zp .zp-wartet{display:flex;align-items:center;justify-content:center;min-height:9rem;border:1px dashed var(--linie-weich);border-radius:.875rem;color:var(--tx-muted);font-size:var(--fs-sm);text-align:center;padding:1rem}"
  + ".zp .zp-fuss{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.625rem 1rem;padding-top:.75rem;border-top:1px solid var(--linie-weich)}.zp .zp-fuss p{margin:0;font-size:var(--fs-sm);min-width:0;flex:1 1 16rem}"
  + ".zp .zp-ziel{display:flex;flex-direction:column;gap:.625rem;padding:.25rem 0 .5rem}.zp .zp-ziel label{display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-xs);color:var(--tx-muted)}"
  + ".zp .zp-ziel input{min-height:2.75rem;padding:0 .75rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);max-width:22rem}"
  + ".zp .zp-gruppe{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .75rem;font-size:var(--fs-sm)}.zp .zp-gruppe>span:first-child{min-width:6.5rem;color:var(--tx-muted)}"
  + ".zp .zp-ziel .v2e-wahl button{min-height:2.75rem;min-width:2.75rem}"
  + ".zp .zp-kopf h3{font-size:var(--fs-lg,1.25rem);line-height:1.25}.zp :is(.v2e-karte,.zp-mitte,.zp-getan)>.v2e-satz{font-size:var(--fs-md);font-weight:500;line-height:1.5;letter-spacing:0;margin:0}"
  + ".zp .v2e-karte>details>summary{font-size:var(--fs-sm);font-weight:600}"
  + ".zp .zp-vor,.zp .zp-getan{display:flex;flex-direction:column;gap:.5rem;padding:1rem;border:1px solid var(--akzent-tx);border-radius:.875rem;background:var(--flaeche)}.zp .zp-vor>p,.zp .zp-getan>p{margin:0}"
  + ".zp .zp-vor .zp-zeilen,.zp .zp-getan .zp-zeilen{max-width:34rem}.zp .zp-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}.zp .zp-fehler{color:var(--st-gefahr);font-size:var(--fs-sm);font-weight:600}"
  + ".zp .zp-gelernt{display:flex;flex-direction:column;gap:.25rem;padding:.625rem .875rem;border-left:.1875rem solid var(--akzent-tx);border-radius:.375rem;background:color-mix(in oklab,var(--akzent) 10%,var(--flaeche))}.zp .zp-gelernt p{margin:0;font-size:var(--fs-sm);line-height:1.45}"
  + ".zp .zp-offen{display:flex;flex-direction:column;gap:.5rem}.zp .zp-offen>p{margin:0}.zp .zp-offen-liste{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr))}"
  + ".zp .zp-offen-liste>button{display:flex;flex-direction:column;align-items:flex-start;gap:.125rem;min-height:2.75rem;padding:.625rem .875rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0;overflow-wrap:anywhere}"
  + ".zp .zp-offen-liste>button[aria-pressed=true]{border-color:var(--akzent-tx);box-shadow:inset 0 0 0 1px var(--akzent-tx)}.zp .zp-offen-liste>button:disabled{opacity:.5;cursor:default}.zp .zp-offen-liste>button:focus-visible{outline:.125rem solid var(--akzent-tx);outline-offset:.125rem}.zp .zp-offen-liste b{font-size:var(--fs-sm);line-height:1.3}.zp .zp-offen-liste small{font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.35;font-variant-numeric:tabular-nums}.zp .zp-offen>.v2e-link{align-self:flex-start;min-height:2.75rem}"
  + "@media(prefers-reduced-motion:reduce){.zp .zp-plan{transition:none}}";

/** Les noms de la liste déjà chargée : identifiant → nom. Absent : la fonction seule (« eine Person »). */
export function namenAus(sd) {
  const m = new Map();
  for (const p of (sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [])) if (p && txt(p.id)) m.set(txt(p.id), txt(p.name) || txt(p.kuerzel));
  return m;
}

/** La ligne « Nachweise » d'un plan. */
export const nachweisText = (p, t = (x) => x) => (p.nachweisOffen ? `${p.nachweisOffen} ${t("zu bestätigen")}` : t("alle gültig"));
const EXTERN = "extern:";
/** Un plan du bureau dans la forme de la comparaison commune (lib/planUnterschied1224.js) : rien n'est recalculé. */
export function planFuerVergleich(p, namen) {
  const a = p.anfahrt, ganz = !!(a && a.gelesen && a.km != null && !a.ohne);
  return { minuten: p.minuten, eur: null, km: ganz ? a.km : null, wegMin: null, geschaetzt: false,
    schichten: p.tage.filter((t) => t.besetzt).map((t) => ({ id: t.tag, wo: `${txt(t.name).slice(0, 2)} ${txt(t.datum).slice(0, 6)}`, fahrzeug: null, sonst: "",
      personen: t.personen.map((x) => (x.extern ? { id: EXTERN, name: "Verstärkung von außen", rolle: x.rolle } : { id: x.id, name: namen.get(x.id) || "eine Person", rolle: x.rolle })) })) };
}
/** Une ligne par plan : SA différence. Avant que deux plans soient là, il n'y a rien à comparer. */
export const unterschiedZeilen = (plaene, namen) => planUnterschiede(plaene.map((p) => planFuerVergleich(p, namen)), { namen: plaene.map((p) => `Plan ${p.buchstabe}`) });
