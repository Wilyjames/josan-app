// ============================================================
//  ZWILLING · « ENTLASTUNG EINSATZLEITUNG » DANS LE COCKPIT (M10, 03.12, lot QV-2 ; clé client zwilling:qv2_entlastung_1203).
//  Monté par NetzCockpit (UNE ligne) pour la Leitung seulement (zwillingQv2.entlastungHier : clé, droit de la Steuerung, rôle).
//  Repliée : un titre, une phrase, « Durchspielen ». Au clic SEULEMENT : la mesure (celle du Cockpit si déjà lue, sinon UNE
//  lecture netz_messung(30), Leitung ; illisible → « nicht gelesen ») puis entlastung.js en mémoire : les étapes de
//  l'Einsatzleitung qui pourraient passer à la Sicherung ou au Fuhrpark, l'effet simulé (charge, délais), la preuve mesurée.
//  Par étape, « Simulieren und entscheiden » TEND un brouillon au lot R (zwillingEntwurf.entwurfOeffnen) ; lot R éteint :
//  « Simulieren ist nicht verfügbar. » Ce composant n'écrit RIEN et n'appelle aucune écriture.
//  Styles : jetons du thème et classes existantes du Cockpit (tb-knopf, tb-knopf-prim, tb-hinweis) ; cibles ≥ 44 px.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { messungRepository } from "../netzVorschlaege.js";
import { entlastungSzenario, ENTLASTUNG_TEXT as ET, ENTLASTUNG_LISTE } from "../entlastung.js";
import { entwurfOeffnen } from "../zwillingEntwurf.js";
// M10 (04.12) lot T10 (clé zwilling:lernen_komplett_1204) : sous AN, le même juge que le serveur (Einstufung « frei », mots) (hier : sans)
import { einstufungRepository } from "../netzVorschlaege.js";
import { komplettSchalterAn, entlastungKomplett } from "../zwillingLernenKomplett.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (décision 65) : l'icône au trait sous T10 AN

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  raster: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-2)", alignContent: "start", minWidth: 0, padding: "var(--sp-3)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderInlineStart: "6px solid var(--akzent-tx)", borderRadius: "var(--r2)" },
  feld: { margin: 0, display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  dt: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 700, color: "var(--tinte)" },
  dd: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  knopf: { minHeight: "var(--tap)", width: "100%", marginTop: "auto" },
  muted: { color: "var(--tx-muted)" },
});

// M10-V5 (04.12) porte visuelle — la carte sous zwilling:lernen_komplett_1204 AN, repliée comprise (décision M10 65 : nouvelle empreinte AN
// explicite dans zwilling-lernen-komplett-1204-aus ; AUS à l'octet) : DEUX graisses (400 / --fw-text), jetons --sp-* / --bd / --r-*, jamais de px.
const SE = Object.freeze({
  ...S,
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.4 },
  raster: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 18rem), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-2)", alignContent: "start", minWidth: 0, padding: "var(--sp-3) var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderInlineStart: "var(--sp-1) solid var(--akzent-tx)", borderRadius: "var(--r-m)" },
  dt: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)" },
  dd: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  knopf: { minHeight: "var(--tap)", width: "100%", marginTop: "auto", borderRadius: "var(--r-s)", fontWeight: "var(--fw-text)" },
  h: { margin: 0, display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tx-body)", lineHeight: 1.5 },
  rechnen: { minHeight: "var(--tap)", justifySelf: "start", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)", fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" },
  zu: { minHeight: "var(--tap)", paddingInline: "var(--sp-3)", borderRadius: "var(--r-s)", fontWeight: "var(--fw-text)", background: "transparent", borderColor: "transparent", boxShadow: "none" },
});

/** @param {{ modelle?, funktionen?, laufend?: Array | null, messung?: object | null | undefined, messungRepo?: object, oeffnen?: Function }} props
 *  `messung` : celle du Cockpit (undefined = pas lue) ; `oeffnen` : bancs (sinon entwurfOeffnen). */
export default function EntlastungKarte({ modelle = [], funktionen = [], laufend = null, messung, messungRepo = messungRepository, oeffnen = entwurfOeffnen,
  einstufungRepo = einstufungRepository } = {}) {
  const [ergebnis, setErgebnis] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [antwort, setAntwort] = useState({});   // key → texte après le clic

  const rechnen = async () => {
    setLaeuft(true);
    let m = messung;
    if (m === undefined) {
      m = await Promise.resolve().then(() => messungRepo.lesen(30)).catch(() => ({ fehler: "x", code: null }));
      if (istFehler(m)) m = null;
    }
    const sz = entlastungSzenario({ modelle, funktionen, laufend, messung: m });
    if (komplettSchalterAn()) {   // T10 : l'Einstufung lue AU CLIC (lecture seule) ; illisible → « nicht gelesen », aucun candidat (hier : sans)
      let e = await Promise.resolve().then(() => einstufungRepo.lesen()).catch(() => null);
      if (!e || typeof e !== "object" || istFehler(e)) e = null;
      setErgebnis(entlastungKomplett(sz, { modelle, funktionen, einstufung: e }));
    } else setErgebnis(sz);
    setAntwort({});
    setLaeuft(false);
  };
  const entscheiden = (k) => {
    let ok = false;
    try { ok = oeffnen(k.entwurf) === true; } catch { ok = false; }
    setAntwort((a) => ({ ...a, [k.key]: ok ? ET.geoeffnet : ET.nicht_verfuegbar }));
  };

  const liste = ergebnis ? ergebnis.kandidaten.slice(0, ENTLASTUNG_LISTE) : [];
  const voll = komplettSchalterAn();
  const E = voll ? SE : S;   // M10-V5 (04.12, décision 65) : la carte entière sous T10 AN (repliée comprise) ; AUS : S, à l'octet
  return (
    <div style={E.karte} data-cockpit="entlastung">
      <div style={E.kopf}>
        {voll ? <h3 style={SE.h}><span style={SE.ic} aria-hidden="true"><LinienIcon name="users" size={20} /></span>{tt(ET.titel)}</h3> : <h3 style={S.h}>🪶 {tt(ET.titel)}</h3>}
        {ergebnis ? <button type="button" className="tb-knopf" style={voll ? SE.zu : { minHeight: "var(--tap)" }} data-entlastung-geste="zu" onClick={() => setErgebnis(null)}>{tt(ET.zu)}</button> : null}
      </div>
      <p style={E.text}>{tt(ET.was)}</p>
      {!ergebnis ? (
        <button type="button" className="tb-knopf-prim" style={voll ? SE.rechnen : { minHeight: "var(--tap)", justifySelf: "start" }} disabled={laeuft}
          data-entlastung-geste="rechnen" onClick={rechnen}>{tt(ET.rechnen)}</button>
      ) : (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-entlastung="ergebnis">
          <p style={E.satz} data-entlastung-satz="">{tt(ergebnis.satz)}</p>
          <p className="tb-hinweis" style={S.muted}>{tt(ET.schutz)}</p>
          {!ergebnis.lastGelesen ? <p className="tb-hinweis" style={S.muted} data-entlastung-nicht-gelesen="last">{tt("Laufende Abläufe")}: {tt(ET.nicht_gelesen)}</p> : null}
          {!ergebnis.messungGelesen ? <p className="tb-hinweis" style={S.muted} data-entlastung-nicht-gelesen="messung">{tt("Messung")}: {tt(ET.nicht_gelesen)}</p> : null}
          {ergebnis.einstufungGelesen === false ? <p className="tb-hinweis" style={S.muted} data-entlastung-nicht-gelesen="einstufung">{tt("Einstufung")}: {tt(ET.nicht_gelesen)}</p> : null}
          {liste.length ? (
            <ul style={E.raster} data-entlastung="liste">
              {liste.map((k) => (
                <li key={k.key} style={E.zeile} data-entlastung-zeile="" data-nach={k.nach}>
                  <p style={E.satz}>{k.ablaufName} · {tt("Schritt")} {k.nr}{k.titel ? `: ${k.titel}` : ""}</p>
                  <dl style={{ margin: 0, display: "grid", gap: "var(--sp-2)", minWidth: 0 }}>
                    <div style={E.feld}><dt style={E.dt}>{tt("Vorschlag")}</dt><dd style={E.dd}>{tt("an")} {k.nachName}</dd></div>
                    <div style={E.feld}><dt style={E.dt}>{tt("Wirkung (durchgespielt)")}</dt><dd style={E.dd}>{tt(k.wirkungText)}</dd></div>
                    <div style={E.feld}><dt style={E.dt}>{tt("Gemessen")}</dt><dd style={E.dd} data-entlastung-beleg={k.beleg ? "ja" : "nein"}>{tt(k.belegText)}</dd></div>
                  </dl>
                  <button type="button" className="tb-knopf" style={E.knopf} data-entlastung-geste="entscheiden" onClick={() => entscheiden(k)}>{tt(ET.entscheiden)}</button>
                  {antwort[k.key] ? <p className="tb-hinweis" role="status" data-entlastung-antwort="">{tt(antwort[k.key])}</p> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {ergebnis.kandidaten.length > liste.length ? <p className="tb-hinweis" style={S.muted}>{tt("und weitere")}: {ergebnis.kandidaten.length - liste.length}</p> : null}
          <p className="tb-hinweis" style={S.muted}>{tt(ET.annahme)}</p>
        </div>
      )}
    </div>
  );
}
