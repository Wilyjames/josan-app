// ============================================================
//  ZWILLING · « ABLAUF UND KETTE: EINE ZEILE » DANS LE COCKPIT (M10, 04.12, lot T12 ; clé client zwilling:kette_fusion_1204).
//  Monté par NetzCockpit (UNE ligne) pour la Leitung seulement (zwillingKetteFusion.ketteFusionHier : clé, droit de la Steuerung,
//  rôle). Repliée : un titre, une phrase, « Zeilen zeigen » — rien n'est calculé ni lu au rendu.
//  Au clic SEULEMENT : les lignes fusionnées du catalogue (katalogFusion.js, en mémoire) et UNE lecture du magasin des chaînes
//  (le même que l'écran Abläufe ; illisible → « nicht gelesen », jamais « en ordre »). La carte dit, par ligne : ce que le modèle
//  décrit, la chaîne qui exécute, le départ unique, les étapes où seule la chaîne sonne ; et, pour ce qui tourne : ce que la
//  chaîne a déjà exécuté et que l'Ablauf attend encore, les doubles cloches, les doubles départs.
//  Ce composant n'écrit RIEN, n'appelle aucune écriture et ne montre ni l'id d'une chaîne ni l'Anlass d'un dossier, ni aucun
//  identifiant technique (code de chaîne, id d'Ablauf, id de lien, « Stufe ») : des noms lisibles seulement (règle du Cockpit).
//  Styles : jetons du thème et classes existantes du Cockpit (tb-knopf, tb-knopf-prim, tb-hinweis) ; cibles ≥ 44 px.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ketteName } from "../zwillingKetteFusion.js";   // M40-V16 (04.12, décision M10 95) : le titre lisible de la chaîne
import { fusionKatalog, fusionPruefen, fusionLage, FUSION_TEXT as FT, FUSION_BEFUND } from "../../../lib/zwilling/katalogFusion.js";
import { lesbarerName } from "../netzCockpit.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle 6 : l'icône au trait

// M10-V5 (04.12) porte visuelle 6 : la coque des cartes du Cockpit, DEUX graisses (400 / --fw-text), l'échelle --t-*, les jetons
// --sp-* / --bd / --r-* / --tap (jamais de px en dur), en-tête icône au trait, lignes sur la surface --flaeche-hoch.
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.4 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  was: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tx-body)", lineHeight: 1.5 },
  raster: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 18rem), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-2)", alignContent: "start", minWidth: 0, padding: "var(--sp-3) var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderInlineStart: "var(--sp-1) solid var(--akzent-tx)", borderRadius: "var(--r-m)" },
  feld: { margin: 0, display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  dt: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)" },
  dd: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  befund: { margin: 0, paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)", fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  prim: { minHeight: "var(--tap)", justifySelf: "start", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)", fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" },
  zu: { minHeight: "var(--tap)", paddingInline: "var(--sp-3)", borderRadius: "var(--r-s)", fontWeight: "var(--fw-text)", background: "transparent", borderColor: "transparent", boxShadow: "none" },
  muted: { color: "var(--tx-muted)", fontWeight: 400 },
});

/** Le magasin des chaînes, par la même porte paresseuse que l'écran Abläufe (aucun paquet neuf). */
async function kettenLesenStandard() {
  const { kettenRepository } = await import("../../../lib/ketten/repository.js");
  return kettenRepository.liste();
}
const BEFUND_TEXT = Object.freeze({ [FUSION_BEFUND.kette_fertig]: FT.kette_fertig, [FUSION_BEFUND.beide_offen]: FT.beide_offen,
  [FUSION_BEFUND.modell_voraus]: FT.modell_voraus });

/** @param {{ modelle?, laufend?: Array | null, kettenLesen?: Function }} props
 *  `laufend` : les dossiers du Cockpit (null = non lus) ; `kettenLesen` : bancs (sinon le magasin de la maison). */
export default function KetteFusionKarte({ modelle = [], laufend = null, kettenLesen = kettenLesenStandard } = {}) {
  const [sicht, setSicht] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  // le nom de l'Ablauf (celui du modèle), sinon un nom lisible — jamais l'id brut ni un code technique à l'écran (règle du Cockpit)
  const name = (id) => { const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === id); return (m && typeof m.name === "string" && m.name.trim()) || lesbarerName(id); };

  const zeigen = async () => {
    setLaeuft(true);
    const zeilen = fusionKatalog() || [];
    const ketten = await Promise.resolve().then(() => kettenLesen()).then((k) => (Array.isArray(k) ? k : null), () => null);
    setSicht({ zeilen, pruefen: fusionPruefen(zeilen), lage: fusionLage({ zeilen, laufend, ketten }) });
    setLaeuft(false);
  };

  const mit = sicht ? sicht.zeilen.filter((z) => z.art === "kette") : [];
  const fluss = sicht ? sicht.zeilen.filter((z) => z.art === "fluss") : [];
  const lohn = sicht ? sicht.zeilen.filter((z) => z.art === "blackbox") : [];
  const lage = sicht ? sicht.lage : null;
  const auffaellig = lage && lage.gelesen ? lage.paare.flatMap((p) => p.schritte.filter((s) => BEFUND_TEXT[s.befund]).map((s) => ({ ...s, modell: p.modell }))) : [];
  return (
    <div style={S.karte} data-cockpit="kette-fusion">
      <div style={S.kopf}>
        <h3 style={S.h}><span style={S.ic} aria-hidden="true"><LinienIcon name="link" size={20} /></span>{tt(FT.titel)}</h3>
        {sicht ? <button type="button" className="tb-knopf" style={S.zu} data-fusion-geste="zu" onClick={() => setSicht(null)}>{tt(FT.zu)}</button> : null}
      </div>
      <p style={S.was}>{tt(FT.was)}</p>
      {!sicht ? (
        <button type="button" className="tb-knopf-prim" style={S.prim} disabled={laeuft}
          data-fusion-geste="zeigen" onClick={zeigen}>{tt(FT.zeigen)}</button>
      ) : (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-fusion="ergebnis" data-fusion-ok={sicht.pruefen.ok ? "ja" : "nein"}>
          <ul style={S.raster} data-fusion="zeilen">
            {mit.map((z) => (
              <li key={z.id} style={S.zeile} data-fusion-zeile={z.id}>
                <p style={S.satz}>{name(z.id)}</p>
                <dl style={{ margin: 0, display: "grid", gap: "var(--sp-2)", minWidth: 0 }}>
                  <div style={S.feld}><dt style={S.dt}>{tt(FT.beschreibt)}</dt><dd style={S.dd}>{tt(FT.einmal)}: {z.einmal}</dd></div>
                  <div style={S.feld}><dt style={S.dt}>{tt(FT.fuehrtAus)}</dt><dd style={S.dd}>{z.fuehrtAus.ketten.map((k) => tt(ketteName(k))).join(", ")}</dd></div>
                  <div style={S.feld}><dt style={S.dt}>{tt(FT.ein_start)}</dt>
                    <dd style={S.dd} data-fusion-doppelstart={z.doppelStart.length ? "ja" : "nein"}>{tt(FT.start_kette)}{z.doppelStart.length ? ` ${tt(FT.doppelstart)}` : ""}</dd></div>
                  {z.doppelGlocke.length ? <div style={S.feld}><dt style={S.dt}>{tt(FT.schritt)} {z.doppelGlocke.join(", ")}</dt><dd style={S.dd}>{tt(FT.doppelglocke)}</dd></div> : null}
                </dl>
              </li>
            ))}
          </ul>
          <p className="tb-hinweis" style={S.muted} data-fusion="fluss">{tt(FT.fluss)}: {fluss.length} — {fluss.map((z) => name(z.id)).join(", ")}</p>
          <p className="tb-hinweis" style={S.muted} data-fusion="lohn">{tt(FT.blackbox)} {lohn.map((z) => name(z.id)).join(", ")}</p>
          <h4 style={S.h4}>{tt(FT.laufend)}</h4>
          {!lage.gelesen ? <p className="tb-hinweis" style={S.muted} data-fusion-nicht-gelesen="">{tt(FT.laufend)}: {tt(FT.nicht_gelesen)}</p> : (
            <div style={{ display: "grid", gap: 0, minWidth: 0, borderTop: "var(--bd-soft)" }} data-fusion="laufend" data-fusion-paare={lage.zahlen.paare}>
              {auffaellig.map((s, i) => (
                <p key={`${s.modell}#${s.nr}#${i}`} style={S.befund} data-fusion-befund={s.befund}>{name(s.modell)} · {tt(FT.schritt)} {s.nr}: {tt(BEFUND_TEXT[s.befund])}</p>
              ))}
              {lage.doppelStart.map((d, i) => <p key={`d${i}`} style={S.befund} data-fusion-befund="doppelstart">{name(d.modell)}: {tt(FT.doppelstart_laeuft)}</p>)}
              {lage.ohneKette.map((id) => <p key={`o${id}`} className="tb-hinweis" style={S.muted} data-fusion-befund="ohne_kette">{name(id)}: {tt(FT.ohne_kette)}</p>)}
              {!auffaellig.length && !lage.doppelStart.length ? <p className="tb-hinweis" style={S.muted} data-fusion-befund="ruhig">{tt(lage.zahlen.paare ? FT.alles_gleich : FT.nichts_laeuft)}</p> : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
