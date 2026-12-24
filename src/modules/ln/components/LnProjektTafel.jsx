// ============================================================
//  M3 · 12.12.2026 — L'ONGLET « PROJEKTE » DU LN-POSTFACH (clé ln:postfach_design_1212 ; AUS : jamais monté).
//  Les LN des projets Büro, À PART : projet (titre, Projekt-Nr, sites, comptes par zustand), puis semaine,
//  puis une ligne par LN (numéro, site, période, zustand, action). La lecture vient de lnProjektPostfach.js ;
//  les gestes restent ceux du Postfach (« Öffnen » ouvre la ligne complète du Postfach au-dessus).
//  Rien n'est calculé ni écrit ici.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel, revDate } from "../../../lib/dates.js";
import LnIkon from "./LnIkon.jsx";
import { projektGruppen, projektZustand, PROJEKT_ZUSTAND, PROJEKT_ZUSTAND_REIHE, istVorbereitetLn } from "../lnProjektPostfach.js";
import { lnNummerVon } from "../lnPostfachDesign1212.js";
import { NICHT_GEMESSEN } from "../postfach.js";

const kwText = (s) => {
  const m = /^(\d{4})-W(\d{2})$/.exec(String(s || ""));
  return m ? `${tt("KW")} ${Number(m[2])} / ${m[1]}` : tt("Ohne Zeitraum");
};
const kurz = (iso) => { const d = revDate(iso); return d ? dateLabel(d) : String(iso || ""); };
const zeitVon = (d) => (d.zeitraum ? (d.zeitraum.von === d.zeitraum.bis ? kurz(d.zeitraum.von) : `${kurz(d.zeitraum.von)} – ${kurz(d.zeitraum.bis)}`) : tt("Leistungszeitraum ungeklärt"));

function ZustandMarke({ z, n = null }) {
  const m = PROJEKT_ZUSTAND[z] || PROJEKT_ZUSTAND.vorbereitet;
  return <span className="p12-zustand" data-ton={m.ton} data-pz={z}>{tt(m.label)}{n != null ? <b>{n}</b> : null}</span>;
}

/** Signé par le client, pas encore décidé. */
const istZuPruefen = (d) => projektZustand(d) === "unterschrieben";

export default function LnProjektTafel({ dossiers = [], kaesten = null, bueroProjekte = null, gemessen = true, gewaehlt = "", onOeffnen = null, detail = null, vorbereitetZuerst = false }) {
  const gruppen = useMemo(() => projektGruppen(dossiers, { bueroProjekte, kaesten }), [dossiers, bueroProjekte, kaesten]);
  const summe = useMemo(() => {
    const z = Object.fromEntries(PROJEKT_ZUSTAND_REIHE.map((k) => [k, 0]));
    for (const d of dossiers) z[projektZustand(d)] += 1;
    return z;
  }, [dossiers]);
  return (
    <div className="p12-projekte" data-testid="ln-projekte">
      <div className="p12-pkopf">
        <div className="p12-pkopf-t">
          <b>{tt("Leistungsnachweise der Büro-Projekte")}</b>
          <span>{tt("Getrennt von den übrigen Nachweisen — je Projekt, dann je Kalenderwoche.")}</span>
        </div>
        <div className="p12-kpis" data-testid="ln-projekte-kpis">
          <span className="p12-kpi"><b>{gruppen.length}</b>{tt(gruppen.length === 1 ? "Projekt" : "Projekte")}</span>
          <span className="p12-kpi"><b>{dossiers.length}</b>{tt("Leistungsnachweise")}</span>
          {PROJEKT_ZUSTAND_REIHE.filter((k) => summe[k] > 0).map((k) => (
            <span className="p12-kpi" key={k} data-ton={PROJEKT_ZUSTAND[k].ton}><b>{summe[k]}</b>{tt(PROJEKT_ZUSTAND[k].label)}</span>))}
        </div>
      </div>
      {!gemessen ? <p className="lnp-warn" role="status">{tt("Diese Lesung ist unvollständig")} — {tt(NICHT_GEMESSEN)}.</p> : null}
      {!gruppen.length
        ? (
          <div className="p12-leer" data-testid="ln-projekte-leer">
            <span className="p12-leer-ic"><LnIkon name="baustelle" /></span>
            <b>{tt("Kein Leistungsnachweis eines Büro-Projekts")}</b>
            <span>{tt("Sobald ein Projekt im Büro-Modus einen LN vorbereitet, erscheint er hier mit seiner Nummer.")}</span>
          </div>)
        : gruppen.map((g) => (
          <section className="p12-projekt" key={g.id} data-testid="ln-projekt" data-projekt={g.id}>
            <header className="p12-pk">
              <span className="p12-pk-ic"><LnIkon name="baustelle" /></span>
              <div className="p12-pk-t">
                <h3>{g.titel}</h3>
                <div className="p12-pk-meta">
                  {g.pnr ? <span className="p12-mono" data-testid="ln-projekt-pnr">{tt("Projekt-Nr.")} {g.pnr}</span> : null}
                  {g.buchstabe ? <span className="p12-mono">{tt("LN-Serie")} {g.buchstabe}</span> : null}
                  {g.kunde ? <span>{g.kunde}</span> : null}
                  {g.sites.length ? <span className="p12-sites">{g.sites.join(" · ")}</span> : null}
                </div>
              </div>
              <div className="p12-pk-n"><b>{g.anzahl}</b><span>{tt(g.anzahl === 1 ? "Nachweis" : "Nachweise")}</span></div>
            </header>
            <div className="p12-pk-stand">
              {PROJEKT_ZUSTAND_REIHE.filter((k) => g.zaehler[k] > 0).map((k) => <ZustandMarke key={k} z={k} n={g.zaehler[k]} />)}
            </div>
            {vorbereitetZuerst ? (() => {   // 24.12.2026 (Chef) : d'abord les LN préparés du projet, la semaine la plus récente en tête ; le reste suit, par semaine, comme toujours
              const vor = g.wochen.flatMap((w) => w.dossiers).filter(istVorbereitetLn);
              return (
                <div className="p12-woche" data-testid="ln-projekt-vorbereitet">
                  <div className="p12-wk"><b>{tt("Vorbereitet")}</b><span>{vor.length} {tt(vor.length === 1 ? "Nachweis" : "Nachweise")}</span></div>
                  {vor.length ? <Reihen dossiers={vor} gewaehlt={gewaehlt} onOeffnen={onOeffnen} detail={detail} /> : <p className="p12-wk"><span>{tt("Zurzeit ist für dieses Projekt kein Leistungsnachweis vorbereitet.")}</span></p>}
                </div>);
            })() : null}
            {vorbereitetZuerst ? (() => {   // 24.12.2026 : signé par le client, à accepter — le travail du bureau, sous les LN préparés, jamais replié
              const pruefen = g.wochen.flatMap((w) => w.dossiers).filter(istZuPruefen);
              return pruefen.length ? (
                <div className="p12-woche" data-testid="ln-projekt-zu-pruefen">
                  <div className="p12-wk"><b>{tt("Unterschrieben · zu prüfen")}</b><span>{pruefen.length} {tt(pruefen.length === 1 ? "Nachweis" : "Nachweise")}</span></div>
                  <Reihen dossiers={pruefen} gewaehlt={gewaehlt} onOeffnen={onOeffnen} detail={detail} />
                </div>) : null;
            })() : null}
            {(() => {
              const wochen = g.wochen.map((w) => ({ ...w, dossiers: w.dossiers.filter((d) => projektZustand(d) !== "archiviert" && !(vorbereitetZuerst && (istVorbereitetLn(d) || istZuPruefen(d)))) })).filter((w) => w.dossiers.length).map((w) => (
              <div className="p12-woche" key={w.schluessel || "ohne"} data-testid="ln-projekt-woche" data-kw={w.schluessel || ""}>
                <div className="p12-wk"><b>{kwText(w.schluessel)}</b><span>{w.dossiers.length} {tt(w.dossiers.length === 1 ? "Nachweis" : "Nachweise")}</span></div>
                <Reihen dossiers={w.dossiers} gewaehlt={gewaehlt} onOeffnen={onOeffnen} detail={detail} />
              </div>));
              if (!vorbereitetZuerst || !wochen.length) return wochen;
              // les LN préparés des quatre projets se lisent d'un coup d'œil ; les autres suivent dans leur projet, repliés
              const uebrige = g.dossiers.filter((d) => projektZustand(d) !== "archiviert" && !istVorbereitetLn(d) && !istZuPruefen(d));
              return (
                <details className="p12-archiv" data-testid="ln-projekt-uebrige" open={uebrige.some((d) => d.id === gewaehlt) || undefined}>
                  <summary><span>{tt("Versendet, entschieden")}</span><b>{uebrige.length}</b></summary>
                  {wochen}
                </details>);
            })()}
            {(() => {
              // Les LN archivés : repliés par défaut, en bas du projet (ils ne sont plus du travail).
              const archiv = g.wochen.flatMap((w) => w.dossiers).filter((d) => projektZustand(d) === "archiviert");
              return archiv.length ? (
                <details className="p12-archiv" data-testid="ln-projekt-archiv" open={archiv.some((d) => d.id === gewaehlt) || undefined}>
                  <summary><span>{tt("Archiviert")}</span><b>{archiv.length}</b></summary>
                  <Reihen dossiers={archiv} gewaehlt={gewaehlt} onOeffnen={onOeffnen} detail={detail} />
                </details>) : null;
            })()}
          </section>))}
    </div>);
}

/** Les lignes d'une liste de LN de projet (numéro, site, période, zustand, action) ; la ligne ouverte porte
 *  sa carte complète du Postfach juste dessous. */
function Reihen({ dossiers, gewaehlt = "", onOeffnen = null, detail = null }) {
  const out = [];
  for (const d of dossiers) {
    const nr = lnNummerVon(d);
    const z = projektZustand(d);
    const auf = gewaehlt === d.id;
    out.push(
      <li className={"p12-prow" + (auf ? " p12-auf" : "")} key={d.id} data-such-key={d.id} data-testid="ln-projekt-zeile" data-dossier={d.id} data-pz={z}>
        <span className={"p12-lnnr" + (nr ? "" : " p12-ohne")} data-testid="ln-projekt-lnnummer">{nr || tt("ohne Nummer")}</span>
        <span className="p12-site" title={d.baustelle || undefined}>{d.baustelle || tt("Ohne Baustelle")}</span>
        <span className="p12-zeit"><LnIkon name="kalender" /><span>{zeitVon(d)}</span></span>
        <ZustandMarke z={z} />
        {typeof onOeffnen === "function"
          ? <button type="button" className="btn-mini p12-akt" aria-expanded={auf} data-testid="ln-projekt-oeffnen" onClick={() => onOeffnen(d.id)}>{tt(auf ? "Schließen" : "Öffnen")}</button>
          : null}
      </li>);
    if (auf && typeof detail === "function") out.push(<li className="p12-detail" key={d.id + "-detail"} data-testid="ln-projekt-detail">{detail(d)}</li>);
  }
  return <ul className="p12-pliste">{out}</ul>;
}
