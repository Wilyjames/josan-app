// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — SCÈNE « aperçu d'impact » et « la voix » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Le VRAI aperçu sous la VRAIE feuille de l'app, posé sous des boutons de décision de la maison ; le VRAI tiroir de Josan.
//  ?g=bestaetigung|tausch|plan|stimme|freigabe (prête, non posée : AbwesenheitenView est sous la garde de la paie)   ?auf=1 (le volet ouvert)   ?dark=1   ?an=0 (clé éteinte : rien)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ImpaktVorschau from "../../etape5/ImpaktVorschau.jsx";
import JosanTiroir from "../../../smart/components/JosanTiroir.jsx";
import { zwillingMelden } from "../../etape5/zwillingStand.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "entscheidungen:tausch_offen": "an", ...(q.get("an") === "0" ? {} : { "zwilling:modul_band_1213": "an" }), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const g = q.get("g") || "freigabe";
const JETZT = "2026-12-13T08:00:00.000Z";
const WELT = { jetzt: JETZT, tauschOffen: [{ id: "t1", tag: "2026-12-12" }], bestaetigungOffen: 0, problemSchichten: [{ block: 0, tag: 1, status: "Problem" }] };
const LEK = [{ id: "l1", stand: "treffen", baustelle: "Baustelle Nord", text: "Zufahrt nur über das Nordtor — die Südeinfahrt ist ab 7 Uhr gesperrt." },
  { id: "l2", stand: "unklar", baustelle: "Baustelle Nord", text: "Einweisung durch den Bauherrn dauert eine Stunde länger als geplant." }];
const F = { antragId: "a1", maName: "Testperson A", von: "2026-12-14", bis: "2026-12-16",
  schichten: [{ baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Ost", datum: "2026-12-16", von: "22:00", bis: "06:00" }] };
const T = { id: "t1", typ: "tausch", status: "beantragt", schichtRef: { weekTag: "2026-12-14", block: 0, tag: 2, baustelle: "Baustelle Süd", uhrzeit: "06:00-14:00" } };
const L = { zuSenden: ["Testperson A", "Testperson B", "Testperson C"], einsaetze: [
  { name: "Testperson A", von: "07:00", bis: "15:30", baustelle: "Baustelle Nord" }, { name: "Testperson B", von: "07:00", bis: "15:30", baustelle: "Baustelle Nord" },
  { name: "Testperson C", von: "22:00", bis: "06:00", baustelle: "Baustelle Ost" }, { name: "Testperson C", von: "22:00", bis: "06:00", baustelle: "Baustelle Ost" }] };

function Karte({ titel, zeile, knoepfe, children }) {
  return (
    <section className="sec"><div className="sec-b">
      <div className="kf-item orange" style={{ marginTop: 8 }}>
        <div><b>{titel}</b> · {zeile}</div>
        <div className="fakt" style={{ marginTop: 8 }}>{knoepfe}</div>
        {children}
      </div>
    </div></section>
  );
}

let inhalt;
const E = [{ id: "e1", von: "07:00", bis: "15:30", baustelle: "Baustelle Nord", sid: "s9" }, { id: "e2", von: "07:00", bis: "15:30", baustelle: "Baustelle Nord" }, { id: "e3", von: "07:00", bis: "15:30", baustelle: "Baustelle Nord" }];
if (g === "bestaetigung") inhalt = <section className="sec"><div className="sec-b"><div className="ub-erf">
  <div className="ub-erf-h">Antwort des Mitarbeiters übernehmen</div>
  <div className="ub-erf-row"><button className="bst-ok">✓ Ganze Woche bestätigt</button><button className="bst-nein solid">✕ Ganze Woche abgelehnt</button></div>
  <ImpaktVorschau geste="bestaetigung" einsaetze={E} welt={{ ...WELT, bestaetigungOffen: 3 }} profil="einsatzleiter" lektionen={LEK.slice(0, 1)} /></div></div></section>;
else if (g === "freigabe") inhalt = <Karte titel="🏖 Testperson A" zeile="Mo 14.12. – Mi 16.12. · 3 geplante Schicht(en) betroffen"
  knoepfe={<><button className="bst-ok">✓ Freigeben — er geht aus der Schicht</button><button className="bst-nein">✕ Ablehnen — Schicht bleibt</button></>}>
  <ImpaktVorschau geste="freigabe" f={F} welt={WELT} profil="einsatzleiter" lektionen={LEK} /></Karte>;
else if (g === "tausch") inhalt = <Karte titel="🔄 Schichttausch" zeile="Testperson B · mit Testperson C"
  knoepfe={<><button className="btn-ghost sm">👁 In Prüfung nehmen</button><button className="btn-prim sm">✓ Genehmigen</button><button className="btn-ghost sm">✕ Ablehnen</button></>}>
  <ImpaktVorschau geste="tausch" antrag={T} welt={WELT} profil="einsatzleiter" lektionen={[]} /></Karte>;
else if (g === "plan") inhalt = <section className="sec"><div className="sec-b">
  <div className="geld-banner no-print reihe"><b>📨 Plan senden</b><span className="fns">3 / 3 haben den Plan noch nicht erhalten</span><button className="linkbtn">Plan an alle senden (3)</button></div>
  <ImpaktVorschau geste="plan_senden" lage={L} welt={WELT} profil="einsatzleiter" lektionen={LEK.slice(0, 1)} /></div></section>;
else {
  zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: { anzahl: 3, stunden: 24, ungemessen: 0, modul: "Wochenplan", satz: "Wer wo arbeitet — Schichten, Besetzung, Bestätigung.", schutz: null,
    beste: { id: "e1", regel: "schicht_problem", text: "Schicht auf Problem-Status — Ursache klären", ursache: "Die Schicht ist als Problem markiert — die Ursache ist noch nicht geklärt.", anker: "plan.x", beleg: {} } } });
  inhalt = <JosanTiroir offen onZu={() => {}} beruf="Josan" kontext={[{ id: "schirm", wort: "Schirm", wert: "Wochenplan" }, { id: "woche", wort: "Woche", wert: "KW 51" }]}
    beifahrer={{ gelesen: true, saetze: [], weitere: 0, anderswo: 2 }} onGehZu={() => {}} onLage={() => {}} onGanz={() => {}} />;
}

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">{inhalt}</div></main>
  </div>,
);
if (q.get("auf") === "1") setTimeout(() => { for (const d of document.querySelectorAll(".ziv, .zp-impakt")) d.open = true; }, 80);
