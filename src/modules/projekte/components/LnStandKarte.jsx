// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (11.12.2026) — la trace À L'ÉCRAN de ce qui fait foi (clé
//  `projekte:ln_stand_massgeblich_1211` ; monté seulement AN, pour un projet « Infrago Büro »). Lecture seule : rien n'est écrit.
//  Montre : les LN envoyés qui font foi (Nr · Version · comment · quand), par Los la quantité « verbraucht laut LN » de chaque
//  position face à son Soll (barre, dépassement signalé), le rapprochement avec un Abruf saisi / facturé de la même LN-Nr.
//  (écart), un LN sans Los déterminable et les lignes « ungeklärt ». Aucun nom de personne.
//  12.12 (règle de la propriétaire « ultra premium ») : carte à en-tête iconé, pastilles d'état, chiffres tabulaires, barres de
//  consommation, encadrés d'avis, état vide soigné ; 390 → 1440 sans débordement. CSS locale (n'existe que sous la clé AN),
//  jetons de la maison seulement (clair / sombre).
// ============================================================
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";

const zahl = (n) => (+n || 0).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const nk = (x) => String(x == null ? "" : x).trim().replace(/\.+$/, "");
const OHNE = [];
const QUELLE_KURZ = { mail: "per E-Mail", verlauf: "per E-Mail", versendet: "als versendet markiert" };

const CSS = `
.lnst{border:1px solid var(--linie);border-radius:var(--r2,16px);background:var(--flaeche);color:var(--tinte);padding:16px 18px;margin:12px 0;min-width:0;box-shadow:var(--sh-1,none)}
.lnst-kopf{display:flex;align-items:flex-start;gap:12px;min-width:0}
.lnst-ikon{flex:0 0 auto;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--akzent-weich);color:var(--akzent)}
.lnst-kopf-t{flex:1 1 auto;min-width:0}
.lnst-titel{margin:0;font-size:var(--fs-lg);font-weight:650;letter-spacing:-.005em;line-height:1.3}
.lnst-unter{margin:2px 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.lnst-pille{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:var(--fs-sm);font-weight:600;white-space:nowrap;background:var(--st-ok-fl);color:var(--st-ok)}
.lnst-pille::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.lnst-pille.neutral{background:var(--st-neutral-fl);color:var(--tx-muted)}
.lnst-lns{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.lnst-ln{display:inline-flex;align-items:center;gap:8px;min-height:32px;padding:4px 10px 4px 12px;border:1px solid var(--linie-weich,var(--linie));border-radius:10px;background:var(--flaeche-tief);font-size:var(--fs-sm);max-width:100%;min-width:0}
.lnst-nr{font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.lnst-ver{display:inline-grid;place-items:center;min-width:24px;height:20px;padding:0 6px;border-radius:6px;background:var(--akzent-weich);color:var(--akzent);font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums}
.lnst-wie{color:var(--tx-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.lnst-pos{list-style:none;margin:14px 0 0;padding:0;border-top:1px solid var(--linie-weich,var(--linie))}
.lnst-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 16px;padding:10px 0;border-bottom:1px solid var(--linie-weich,var(--linie));min-width:0}
.lnst-name{min-width:0;display:flex;align-items:baseline;gap:8px}
.lnst-oz{flex:0 0 auto;font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.lnst-text{min-width:0;font-size:var(--fs-md);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lnst-werte{text-align:right;font-size:var(--fs-md);white-space:nowrap;font-variant-numeric:tabular-nums}
.lnst-werte b{font-weight:650;color:var(--tinte)}
.lnst-werte span{color:var(--tx-muted)}
.lnst-balken{grid-column:1/-1;height:4px;border-radius:999px;background:var(--flaeche-tief);overflow:hidden}
.lnst-balken i{display:block;height:100%;border-radius:inherit;background:var(--akzent)}
.lnst-zeile.ueber .lnst-balken i{background:var(--st-warn)}
.lnst-mehr{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:999px;background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-xs);font-weight:650}
.lnst-fuss{margin:8px 0 0;font-size:var(--fs-sm);color:var(--tx-muted)}
.lnst-avis{display:flex;gap:10px;align-items:flex-start;margin:12px 0 0;padding:10px 12px;border-radius:12px;font-size:var(--fs-sm);line-height:1.45;background:var(--st-neutral-fl);color:var(--tinte);min-width:0;overflow-wrap:anywhere}
.lnst-avis>svg{flex:0 0 auto;margin-top:1px}
.lnst-avis.warn{background:var(--st-warn-fl)}
.lnst-avis.warn>svg{color:var(--st-warn)}
.lnst-avis.gefahr{background:var(--st-gefahr-fl)}
.lnst-avis.gefahr>svg{color:var(--st-gefahr)}
.lnst-avis b{font-weight:650}
.lnst-leer{display:flex;align-items:center;gap:10px;margin:14px 0 0;padding:14px;border:1px dashed var(--linie);border-radius:12px;color:var(--tx-muted);font-size:var(--fs-md)}
@media (max-width:520px){
  .lnst{padding:14px}
  .lnst-kopf{display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:12px;row-gap:8px}
  .lnst-pille{grid-column:2;justify-self:start}
  .lnst-text{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .lnst-zeile{grid-template-columns:minmax(0,1fr)}
  .lnst-werte{text-align:left}
  .lnst-ln{width:100%}
}
`;

/** `soll` : { [nr]: Soll (LV + NT) } — sinon lu des positions (mengeLV + mengeNT). */
export default function LnStandKarte({ lnStand = null, losId = null, positionen = OHNE, soll = null, versandGelesen = true }) {
  if (!lnStand) return null;
  const los = losId ? (lnStand.jeLos || {})[losId] || null : null;
  const lns = los ? los.lns : lnStand.lns || OHNE;
  const pos = (Array.isArray(positionen) ? positionen : OHNE).filter(Boolean);
  const lv = new Map(pos.map((p) => [nk(p.nr), p]));
  const sollVon = (nr) => (soll && soll[nr] != null ? +soll[nr] || 0 : lv.has(nr) ? (+lv.get(nr).mengeLV || 0) + (+lv.get(nr).mengeNT || 0) : 0);
  const rang = (nr) => { const i = pos.findIndex((p) => nk(p.nr) === nr); return i < 0 ? Number.MAX_SAFE_INTEGER : i; };
  const mengen = los ? Object.entries(los.mengen || {}).sort(([a], [b]) => rang(a) - rang(b) || (a < b ? -1 : 1)) : [];   // l'ordre du LV
  const abgleich = los ? (los.abgleich || []).filter((a) => a.abweichung.length) : [];
  const ungeklaert = los ? los.lns.flatMap((l) => l.ungeklaert.map((u) => ({ ...u, ln: l.ln }))) : [];
  const ohneLos = !losId ? lnStand.ohneLos || OHNE : OHNE;
  return (
    <section className="lnst" data-testid={losId ? `ln-stand-los-${losId}` : "ln-stand"} aria-label={tt("Stand laut gesendeten LN")}>
      <style>{CSS}</style>
      <div className="lnst-kopf">
        <span className="lnst-ikon" aria-hidden="true"><LinienIcon name="doc" size={18} /></span>
        <div className="lnst-kopf-t">
          <h4 className="lnst-titel">{losId ? tt("Verbrauch laut gesendeten LN") : tt("Stand laut gesendeten LN")}</h4>
          <p className="lnst-unter">{tt("Maßgeblich für Ist und LV-Verbrauch — ersetzt den Wochenplan für die gesendeten Schichten.")}</p>
        </div>
        <span className={"lnst-pille" + (lns.length ? "" : " neutral")}>{lns.length ? `${lns.length} LN ${tt("maßgeblich")}` : tt("Wochenplan gilt")}</span>
      </div>
      {!lns.length && <div className="lnst-leer" data-testid="ln-stand-leer"><LinienIcon name="info" size={16} />{tt("Noch kein gesendeter LN — es gilt der Wochenplan.")}</div>}
      {lns.length > 0 && !losId && <ul className="lnst-lns" data-testid="ln-stand-lns">
        {lns.map((l) => (
          <li key={l.schluessel} className="lnst-ln" data-testid="ln-stand-ln">
            <span className="lnst-nr">{l.ln || tt("ohne Nr.")}</span><span className="lnst-ver" title={tt("Fassung")}>v{l.version}</span>
            <span className="lnst-wie">{tt(QUELLE_KURZ[l.quelle] || l.quelle)}{l.am ? ` · ${tag(l.am)}` : ""}</span>
          </li>))}
      </ul>}
      {mengen.length > 0 && <>
        <ul className="lnst-pos" data-testid="ln-stand-mengen">
          {mengen.map(([nr, m]) => {
            const s = sollVon(nr), p = lv.get(nr), ueber = s > 0 && m > s + 1e-9;
            const anteil = s > 0 ? Math.min(1, m / s) : 1;
            const einheit = p && p.einheit ? ` ${p.einheit}` : "";
            return (
              <li key={nr} className={"lnst-zeile" + (ueber || !(s > 0) ? " ueber" : "")} data-testid="ln-stand-position">
                <span className="lnst-name"><span className="lnst-oz">{nr}</span><span className="lnst-text" title={p ? p.kurztext : ""}>{p ? String(p.kurztext || "").replace(/^\[[^\]]+\]\s*/, "") : tt("Position nicht im LV")}</span></span>
                <span className="lnst-werte"><b>{zahl(m)}</b><span>{s > 0 ? ` / ${zahl(s)}${einheit}` : einheit}</span>
                  {ueber && <span className="lnst-mehr">+{zahl(m - s)} {tt("über Soll")}</span>}</span>
                <span className="lnst-balken" aria-hidden="true"><i style={{ width: `${Math.round(anteil * 100)}%` }} /></span>
              </li>);
          })}
        </ul>
        <p className="lnst-fuss">{tt("verbraucht laut LN")} · {lns.map((l) => `${l.ln || tt("ohne Nr.")} v${l.version}`).join(", ")}</p>
      </>}
      {abgleich.map((a) => (
        <div key={a.ln} className="lnst-avis warn" role="status" data-testid="ln-stand-abgleich"><LinienIcon name="alert" size={16} />
          <span><b>{a.ln}</b>{a.rechnungNr ? ` · ${tt("Rechnung")} ${a.rechnungNr}` : ""} — {tt("Abruf weicht vom gesendeten LN ab — es zählt der LN")}: {a.abweichung.map((d) => `${d.nr} ${zahl(d.abruf)} → ${zahl(d.ln)}`).join(" · ")}</span></div>))}
      {ungeklaert.length > 0 && <div className="lnst-avis" data-testid="ln-stand-ungeklaert"><LinienIcon name="info" size={16} />
        <span><b>{tt("Ungeklärte LN-Zeilen (nicht gezählt)")}</b>: {ungeklaert.map((u) => `${u.ln} · ${tt(u.text)} (${zahl(u.menge)})`).join(" · ")}</span></div>}
      {ohneLos.length > 0 && <div className="lnst-avis gefahr" role="status" data-testid="ln-stand-ohne-los"><LinienIcon name="alert" size={16} />
        <span><b>{tt("LN ohne bestimmbares Los (nicht gezählt)")}</b>: {ohneLos.map((x) => x.ln || x.schluessel).join(", ")}</span></div>}
      {!versandGelesen && <div className="lnst-avis" data-testid="ln-stand-versand-ungelesen"><LinienIcon name="info" size={16} />
        <span>{tt("E-Mail-Versandjournal nicht gelesen — es zählen die Versand-Marken der Dokumente.")}</span></div>}
    </section>
  );
}
