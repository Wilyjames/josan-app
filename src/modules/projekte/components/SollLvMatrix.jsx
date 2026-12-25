// ============================================================
//  PROJEKTE · SOLL AUS DEN LV-GRUPPEN (12.12.2026, clé `projekte:soll_lv_gruppen_1212`) — la grille Soll / Preis / Ist
//  d'un projet du Nachtrag-Modell dont le LV chiffre des heures PAR GROUPE (Offenbach, « Sicherungsleistungen 2027 »).
//  Monté par ProjekteBereich SOUS AN seulement (AUS : la grille d'hier, à l'octet). Toutes les fonctions sont remplies :
//    · pool 01.01 / 01.02 : les heures de la position .0010, PARTAGÉES par les fonctions du groupe (bandeau + jauge Σ Ist) ;
//    · 250 BAE : la Zulage 03.02.0010 (ZSS), aucune heure ;
//    · les autres : « 0 h · nicht im LV » (une heure faite = un candidat Nachtrag).
//  Le Soll / Preis DÉRIVÉ s'affiche en valeur d'appel (placeholder lisible, fond teinté), JAMAIS écrit ; une saisie de la
//  Leitung l'emporte et s'écrit comme hier (sollSetzen), seulement si elle a changé (fokusMerken / feldGeaendert).
//  Calcul : ../sollLvGruppen1212.js (pur). Jetons de la maison seulement ; clair et sombre par les jetons.
// ============================================================
import TarifFeld from "../../../components/TarifFeld.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { kommaText } from "../../../lib/tarifZahl.js";
import { stunden, stundenStd } from "../../../lib/format.js";
import { tt } from "../../../i18n.js";
import { fokusMerken, feldGeaendert } from "../feldWert.js";
import { kuerzelVon, fnLabel, poolIst } from "../sollLvGruppen1212.js";

const DE = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const EUR = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const h = (x) => `${DE.format(+x || 0)} h`;
const gesetzt = (v) => v != null && v !== "";

export const SOLL_LV_CSS = `
.pj-sl{container-type:inline-size;margin-top:var(--sp-3)}
.pj-sl-raster{display:flex;flex-direction:column;gap:var(--sp-4)}
.pj-sl-zeile{display:flex;gap:var(--sp-3);align-items:stretch}
.pj-sl-legende{flex:0 0 auto;display:grid;grid-template-rows:62px 40px 34px repeat(3,44px);row-gap:var(--sp-2);min-width:max-content}
.pj-sl-legende>span{display:flex;align-items:center;padding-right:var(--sp-1);font-size:var(--fs-sm);font-weight:600;color:var(--tx-body);white-space:nowrap}
.pj-sl-legende>span>.linien-icon{margin-left:4px;color:var(--tx-muted)}
.pj-sl-gruppe{flex:var(--n) 1 0;min-width:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.pj-sl-luecke{flex:var(--n) 1 0}
.pj-sl-band{position:relative;height:62px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:3px;padding:var(--sp-2) var(--sp-3) 10px;border:1px solid var(--linie-weich,var(--linie));border-radius:var(--r-m,10px);background:var(--flaeche);overflow:hidden;min-width:0}
.pj-sl-band[data-art=pool]{background:color-mix(in srgb,var(--akzent) 5%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 22%,var(--linie))}
.pj-sl-band[data-art=zulage]{background:color-mix(in srgb,var(--st-info,var(--akzent)) 6%,var(--flaeche));border-color:color-mix(in srgb,var(--st-info,var(--akzent)) 20%,var(--linie))}
.pj-sl-titel{display:flex;align-items:baseline;gap:8px;min-width:0;font-size:var(--fs-sm);font-weight:600;color:var(--tx-body);white-space:nowrap}
.pj-sl-titel>span:nth-child(2){overflow:hidden;text-overflow:ellipsis}
.pj-sl-nr{flex:0 0 auto;font-size:var(--fs-xs);font-weight:600;letter-spacing:.04em;color:var(--akzent-tx,var(--akzent));font-variant-numeric:tabular-nums}
.pj-sl-band[data-art=zulage] .pj-sl-nr{color:var(--st-info,var(--akzent-tx))}
.pj-sl-band[data-art=ohne] .pj-sl-nr{color:var(--tx-muted)}
.pj-sl-quote{margin-left:auto;flex:0 0 auto;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.pj-sl-quote[data-stufe=warnung]{color:var(--st-warn)}
.pj-sl-quote[data-stufe=ueber]{color:var(--st-gefahr)}
.pj-sl-meta{display:flex;flex-wrap:wrap;column-gap:14px;height:1.4em;overflow:hidden;font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted);font-variant-numeric:tabular-nums}
.pj-sl-meta>span{position:relative;white-space:nowrap}
.pj-sl-meta>span+span::before{content:"·";position:absolute;left:-9px;color:var(--tx-muted)}   /* le point vit dans l'espace : en début de ligne repliée, il sort à gauche (coupé), jamais « · texte » */
.pj-sl-meta b{font-weight:600;color:var(--tx-body)}
.pj-sl-meter{position:absolute;left:0;right:0;bottom:0;height:3px;background:color-mix(in srgb,var(--akzent) 12%,transparent)}
.pj-sl-meter>i{display:block;height:100%;width:var(--q);background:var(--akzent);border-radius:0 2px 2px 0;transition:width .4s cubic-bezier(.2,.7,.2,1)}
.pj-sl-meter[data-stufe=warnung]>i{background:var(--st-warn)}
.pj-sl-meter[data-stufe=ueber]>i{background:var(--st-gefahr)}
.pj-sl-spalten{display:flex;gap:var(--sp-2);min-width:0}
.pj-sl-spalte{flex:1 1 0;min-width:0;display:grid;grid-template-rows:40px 34px repeat(3,44px);row-gap:var(--sp-2)}
.pj-sl-kopf{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;padding-bottom:var(--sp-1);border-bottom:2px solid var(--linie);min-width:0}
.pj-sl-kopf>b{font-size:var(--fs-sm);font-weight:600;color:var(--tx-body);font-variant-numeric:tabular-nums;line-height:1.15}
.pj-sl-kopf>small{font-size:var(--fs-xs);color:var(--tx-muted);letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.15}
.pj-sl-gruppe[data-art=pool] .pj-sl-kopf{border-bottom-color:color-mix(in srgb,var(--akzent) 45%,var(--linie))}
.pj-sl-gruppe[data-art=zulage] .pj-sl-kopf{border-bottom-color:color-mix(in srgb,var(--st-info,var(--akzent)) 45%,var(--linie))}
.pj-sl-tag{align-self:center;justify-self:center;max-width:100%;box-sizing:border-box;padding:2px 8px;border-radius:999px;font-size:var(--fs-xs);line-height:1.35;font-weight:600;letter-spacing:.01em;text-align:center;color:var(--tx-muted);background:color-mix(in srgb,var(--tx-muted) 10%,transparent);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pj-sl-tag[data-art=pool]{color:var(--akzent-tx,var(--akzent));background:color-mix(in srgb,var(--akzent) 11%,transparent)}
.pj-sl-tag[data-art=zulage]{color:var(--st-info,var(--akzent));background:color-mix(in srgb,var(--st-info,var(--akzent)) 11%,transparent)}
.pj-sl-tag[data-art=eigen]{color:var(--tx-body);background:color-mix(in srgb,var(--tx-body) 8%,transparent)}
.pj-sl-zelle{display:block;margin:0;min-width:0}
.pj-sl-mlbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.sec .pj-sl .pj-sl-zelle .inp.cell{display:block;width:100%;min-width:0;max-width:none;height:44px;min-height:44px;box-sizing:border-box;margin:0;padding:0 var(--sp-2);font-size:var(--fs-sm);text-align:right;font-variant-numeric:tabular-nums;transition:background-color .15s ease,border-color .15s ease,box-shadow .15s ease}
.sec .pj-sl .pj-sl-zelle .inp.cell::placeholder{color:var(--tx-muted)}
.sec .pj-sl .pj-sl-zelle .inp.cell.lv{background:color-mix(in srgb,var(--akzent) 6%,var(--flaeche))}
.sec .pj-sl .pj-sl-zelle .inp.cell.lv::placeholder{color:color-mix(in srgb,var(--tinte) 90%,var(--flaeche));opacity:1}
.sec .pj-sl .pj-sl-zelle .inp.cell.lv:focus{background:var(--flaeche)}
.sec .pj-sl .pj-sl-zelle .inp.cell.lv:focus::placeholder{color:var(--tx-muted)}
.sec .pj-sl .pj-sl-zelle .inp.cell.null::placeholder{color:var(--tx-muted);opacity:1}
.sec .pj-sl .pj-sl-zelle .inp.cell.wort{text-align:center;background:color-mix(in srgb,var(--st-info,var(--akzent)) 6%,var(--flaeche))}
.sec .pj-sl .pj-sl-zelle .inp.cell.wort::placeholder{font-size:var(--fs-xs);letter-spacing:.04em;color:color-mix(in srgb,var(--tinte) 90%,var(--flaeche))}
.sec .pj-sl .pj-sl-zelle .inp.cell.fremd{border-color:color-mix(in srgb,var(--st-warn) 55%,var(--linie));box-shadow:inset 3px 0 0 var(--st-warn)}
.sec .pj-sl .pj-sl-zelle .inp.cell.fremd::placeholder{color:var(--tinte)}
.pj-sl-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-4);margin-top:var(--sp-3);font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.4}
.pj-sl-fuss>span{display:inline-flex;align-items:center;gap:6px}
.pj-sl-fuss b{font-weight:600;color:var(--tx-body);font-variant-numeric:tabular-nums}
.pj-sl-muster{display:inline-block;flex:0 0 auto;width:14px;height:10px;border-radius:3px;border:1px solid var(--linie);background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche))}
.pj-sl-muster.fremd{background:var(--flaeche);box-shadow:inset 3px 0 0 var(--st-warn)}
@container (max-width:1040px){
 .pj-sl-raster{gap:var(--sp-5,24px)}
 .pj-sl-zeile{flex-direction:column;gap:var(--sp-4)}
 .pj-sl-legende,.pj-sl-luecke{display:none}
 .pj-sl-gruppe{flex:none}
 .pj-sl-band{height:auto;min-height:56px}
 .pj-sl-meta{height:auto}
 .pj-sl-spalten{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:var(--sp-2)}
 .pj-sl-spalte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:none;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3) var(--sp-3);border:1px solid var(--linie-weich,var(--linie));border-radius:var(--r-m,10px);background:var(--flaeche)}
 .pj-sl-kopf{grid-column:1/2;flex-direction:row;align-items:baseline;justify-content:flex-start;gap:6px;padding:0;border:0;align-self:center}
 .pj-sl-tag{grid-column:2/4;justify-self:end;align-self:center;text-align:right;-webkit-line-clamp:3}
 .pj-sl-zelle{display:flex;flex-direction:column;gap:4px}
 .pj-sl-mlbl{position:static;width:auto;height:auto;overflow:visible;clip:auto;display:inline-flex;align-items:center;gap:3px;font-size:var(--fs-xs);font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
}
@media (prefers-reduced-motion:reduce){.pj-sl-meter>i,.sec .pj-sl .pj-sl-zelle .inp.cell{transition:none}}
`;

/** Le petit mot d'une fonction (carte au téléphone, title au bureau). */
function tagText(f) {
  if (f.art === "pool") return f.geteiltMit && f.geteiltMit.length
    ? `${tt("Pool")} ${f.gruppe} · ${tt("geteilt mit")} ${f.geteiltMit.map((c) => kuerzelVon(c) || c).join(", ")}` : `${tt("Pool")} ${f.gruppe}`;
  if (f.art === "zulage") return `${tt("Zulage")} ${f.nr} · ${DE.format(f.zulage.menge)} ${f.zulage.einheit}${f.zulage.preis != null ? ` × ${EUR.format(f.zulage.preis)} €` : ""}`;
  if (f.art === "eigen") return f.gruppe ? `${tt("Eigenes Soll")} · ${tt("außerhalb Pool")} ${f.gruppe}` : tt("Eigenes Soll");
  return `0 h · ${tt("nicht im LV")}`;
}

function Band({ g, ist }) {
  if (g.art === "pool") {
    const i = poolIst(g, ist); const q = g.menge > 0 ? i / g.menge : 0;
    const stufe = q > 1 ? "ueber" : q >= 0.8 ? "warnung" : "ok";
    const namen = g.poolCodes.map((c) => kuerzelVon(c) || c).join(" · ");
    return (
      <div className="pj-sl-band" data-art="pool" title={`${tt("Pool")} ${g.nr} ${g.titel}: ${h(g.menge)} · ${tt("geteilt")}: ${g.poolCodes.map(fnLabel).join(", ")} · Ist ${h(i)}`}>
        <span className="pj-sl-titel"><span className="pj-sl-nr">{g.nr}</span><span>{g.titel}</span><span className="pj-sl-quote" data-stufe={stufe}>{Math.round(q * 100)} %</span></span>
        <span className="pj-sl-meta"><span><b>{tt("Pool")} {h(g.menge)}</b></span>{g.preis != null && <span>{EUR.format(g.preis)} €/Std.</span>}<span>Ist {h(i)}</span><span>{namen}</span></span>
        <span className="pj-sl-meter" data-stufe={stufe} role="meter" aria-valuemin={0} aria-valuemax={g.menge} aria-valuenow={i} aria-label={`${tt("Pool")} ${g.gruppe}: Ist ${h(i)} von ${h(g.menge)}`}><i style={{ "--q": `${Math.min(100, q * 100).toFixed(1)}%` }} /></span>
      </div>);
  }
  if (g.art === "zulage") return (
    <div className="pj-sl-band" data-art="zulage" title={`${g.nr} ${g.titel}: ${DE.format(g.menge)} ${g.einheit}${g.preis != null ? ` · ${EUR.format(g.preis)} €` : ""}`}>
      <span className="pj-sl-titel"><span className="pj-sl-nr">{g.nr}</span></span>
      <span className="pj-sl-meta"><span><b>{tt("Zulage")}</b></span><span>{DE.format(g.menge)} {g.einheit}</span>{g.preis != null && <span>{EUR.format(g.preis)} €/{g.einheit}</span>}</span>
    </div>);
  return (
    <div className="pj-sl-band" data-art="ohne" title={tt("Diese Funktionen haben keine Position im LV — geleistete Stunden werden zum Nachtrag-Kandidaten.")}>
      <span className="pj-sl-titel"><span className="pj-sl-nr">—</span><span>{tt("Ohne LV-Position")}</span></span>
      <span className="pj-sl-meta"><span><b>Soll 0 h</b></span><span>{tt("geleistete Stunden werden Nachtrag-Kandidaten")}</span></span>
    </div>);
}

export default function SollLvMatrix({ lv, projekt, katalog = {}, planIst, ist, darf, sollSetzen }) {
  // 13.12 : sans projet ni LV (appel nu, rendu hors ligne), rien à peindre — la grille n'existe que nourrie (projekte/__tests__/soll-lv-gruppen-1212).
  if (!projekt || !lv || !lv.funktionen) return null;
  const sollIn = projekt.sollStunden || {}, preisIn = projekt.preise || {}, korrIn = projekt.istKorrektur || {};
  const feld = (c, zeile, key, patch) => ({
    disabled: !darf, onFocus: fokusMerken(`soll.${zeile}.${c}`),
    onBlur: (e) => { if (!feldGeaendert(`soll.${zeile}.${c}`, e)) return; const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ [key]: { ...(p[key] || {}), [c]: v } })); },
  });
  const spalte = (c) => {
    const f = lv.funktionen[c]; if (!f) return null;
    const istH = (ist.stunden || {})[c] || 0;
    const korr = korrIn[c];
    const sollExpl = gesetzt(sollIn[c]), preisExpl = gesetzt(preisIn[c]);
    const sollPh = f.art === "pool" ? kommaText(f.soll) : f.art === "zulage" ? tt("Zulage") : f.art === "ohne" ? "0" : "";
    const sollKl = "inp cell w-menge" + (!sollExpl && f.art === "pool" ? " lv" : "") + (!sollExpl && f.art === "ohne" ? " null" : "") + (!sollExpl && f.art === "zulage" ? " lv wort" : "");
    const preisPh = !preisExpl && f.preisQuelle === "lv" ? kommaText(f.preis) : (katalog[c] != null ? kommaText(katalog[c]) : "");
    const ueber = f.art === "eigen" && istH > f.soll;
    const fremd = f.art === "ohne" && istH > 0;
    const tag = tagText(f);
    return (
      <div key={c} className="pj-sl-spalte" data-fn={c} data-art={f.art} title={tag}>
        <span className="pj-sl-kopf"><b>{c}</b><small>{kuerzelVon(c)}</small></span>
        <span className="pj-sl-tag" data-art={f.art} data-pj-sl-tag={c}>{tag}</span>
        <label className="pj-sl-zelle" data-zeile="soll"><span className="pj-sl-mlbl">{tt("Soll (Std.)")}</span><TarifFeld className={sollKl}
          aria-label={`${c} · ${tt("Soll (Std.)")} · ${tag}`} defaultValue={sollIn[c] ?? ""} placeholder={sollPh} {...feld(c, "h", "sollStunden")} /></label>
        <label className="pj-sl-zelle" data-zeile="preis"><span className="pj-sl-mlbl">{tt("Preis €/Std.")}</span><TarifFeld className={"inp cell w-betrag" + (!preisExpl && f.preisQuelle === "lv" ? " lv" : "")}
          aria-label={`${c} · ${tt("Preis €/Std.")}`} defaultValue={preisIn[c] ?? ""} placeholder={preisPh} {...feld(c, "p", "preise")} /></label>
        <label className="pj-sl-zelle" data-zeile="ist"><span className="pj-sl-mlbl">{tt("Ist (Std.)")} <LinienIcon name="stift" size={12} /></span><TarifFeld
          className={"inp cell w-menge" + (ueber ? " ueber" : "") + (fremd ? " fremd" : "") + (gesetzt(korr) ? " korr" : "")}
          aria-label={`${c} · ${tt("Ist (Std.)")}`} defaultValue={korr ?? ""} placeholder={planIst.stunden[c] ? stundenStd(planIst.stunden[c]).replace(/ Std\.$/, "") : ""}
          title={gesetzt(korr) ? tt("von Hand korrigiert — leeren = zurück zum Plan") : fremd ? tt("Keine Position im LV — diese Stunden sind ein Nachtrag-Kandidat") : tt("Plan-Wert — tippen zum Korrigieren")} {...feld(c, "i", "istKorrektur")} /></label>
      </div>);
  };
  // deux rangées au bureau : les positions du LV (pools, Zulage), puis les fonctions sans position — des colonnes larges
  // et lisibles plutôt que 13 colonnes serrées ; la même largeur de colonne dans les deux rangées (`breit`, la lacune).
  const gruppen = lv.gruppen.filter((g) => g.codes.length);
  const zeilen = [gruppen.filter((g) => g.art !== "ohne"), gruppen.filter((g) => g.art === "ohne")].filter((z) => z.length);
  const breit = Math.max(...zeilen.map((z) => z.reduce((x, g) => x + g.codes.length, 0)));
  return (
    <div className="pj-sl" data-pj-soll="matrix" data-soll-lv="an"><style>{SOLL_LV_CSS}</style>
      <div className="pj-sl-raster" role="group" aria-label={tt("Soll, Preis und Ist je Funktion, nach LV-Gruppen")}>
        {zeilen.map((zeile, zi) => { const n = zeile.reduce((x, g) => x + g.codes.length, 0); return (
          <div key={zi} className="pj-sl-zeile" data-zeile-nr={zi + 1}>
            <div className="pj-sl-legende" aria-hidden="true"><span /><span /><span /><span>{tt("Soll (Std.)")}</span><span>{tt("Preis €/Std.")}</span><span>{tt("Ist (Std.)")}<LinienIcon name="stift" size={12} /></span></div>
            {zeile.map((g) => (
              <div key={g.gruppe || "ohne"} className="pj-sl-gruppe" data-gruppe={g.gruppe || "ohne"} data-art={g.art} style={{ "--n": g.codes.length }}>
                <Band g={g} ist={ist} />
                <div className="pj-sl-spalten">{g.codes.map(spalte)}</div>
              </div>))}
            {breit > n && <span className="pj-sl-luecke" aria-hidden="true" style={{ "--n": breit - n }} />}
          </div>); })}
      </div>
      <div className="pj-sl-fuss">
        <span><i className="pj-sl-muster" aria-hidden="true" />{tt("Aus dem LV abgeleitet — eine Eingabe hat Vorrang")}</span>
        <span>{tt("Soll gesamt")} <b>{stunden(lv.sollGesamt)}</b> · {tt("jeder Pool einmal gezählt")}</span>
        {lv.gruppen.some((g) => g.art === "ohne" && g.codes.some((c) => ((ist.stunden || {})[c] || 0) > 0 && lv.funktionen[c].art === "ohne")) &&
          <span><i className="pj-sl-muster fremd" aria-hidden="true" />{tt("Stunden ohne LV-Position — Nachtrag-Kandidat")}</span>}
      </div>
    </div>);
}
