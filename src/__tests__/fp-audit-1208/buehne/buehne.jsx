/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie par l app */
// ============================================================
//  AUDIT 08.12.2026 — LA SCÈNE DES BANCS ET DES CAPTURES (fp-audit-1208).
//  Monte les VRAIS composants touchés, avec la vraie feuille de style de la
//  maison (`css` de src/styles.js), dans le même emboîtement que l'app.
//  Stockage démo (local), réseau coupé par la page de banc, monde inventé.
//  `?an=1` : clé fuhrpark:audit_fix_1208 allumée ; `?dunkel=1` : thème sombre.
//  Chaque scène pose [data-szene-bereit] quand elle est montée.
// ============================================================
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { frageHostSetzen } from "../../../lib/frage.js";
import "../../../modules/maB3/ma-b3.css";
import Blatt from "../../../modules/maB3/Blatt.jsx";
import TankBlattBeleg from "../../../modules/maB3/TankBlattBeleg.jsx";
import { TankBlattNotfall } from "../../../modules/maB3/TankNachtraeglich.jsx";
import { TeilUpload } from "../../../modules/kraftstoff/components/Teilbelege.jsx";
import { VerlustMaBlatt } from "../../../modules/material/components/VerlustMaMelden.jsx";
import { BussgeldZeileTeil } from "../../../modules/fuhrpark/components/BussgeldTeil.jsx";
import { SchadenAngabenZeile } from "../../../modules/fuhrpark/components/SchadenAngaben.jsx";
import SchadenMelden from "../../../modules/fuhrpark/components/SchadenMelden.jsx";
import FahrzeugProtokollSheet from "../../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx";
import MeineAbzuege from "../../../modules/fuhrpark/components/MeineAbzuege.jsx";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { PROFIL_STIL } from "../../../modules/ma-profil/profilStil.js";

const q = new URLSearchParams(location.search);
const AN = q.get("an") === "1";
if (q.get("dunkel") === "1") document.documentElement.dataset.theme = "dark";
setDemo(true);
_readFromFuerBank({ "fuhrpark:bussgeld_abzug": "an", "fuhrpark:schaden_jedes_fahrzeug": "an", "kraftstoff:mehrere_belege": "an",
  ...(AN ? { "fuhrpark:audit_fix_1208": "an" } : {}) });
frageHostSetzen(async () => { window.__fragen = (window.__fragen || 0) + 1; return window.__frageAntwort === undefined ? true : window.__frageAntwort; });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

window.__toasts = []; window.__eingereicht = [];
const toast = (t, art) => { window.__toasts.push({ t: String(t), art: art || null }); };
const me = { id: "ma-bank-1", name: "Bank Person" };
const bezahlt = { id: "a-bank-1", nummer: "KA-1", status: "angenommen", besonderheit: true, motiv: "materialabholung", besonderheitGrund: "Materialabholung",
  schichtId: null, betragFreigegeben: 25, transaktion: { id: "t-bank-1", betrag: 25, gesendetAm: "2026-11-10T23:14:49.742Z" }, beleg: { status: "fehlt" } };
const einreichen = async (args, opt) => { window.__eingereicht.push({ dateien: 1 + ((args.dateiIds || []).length), belegBetrag: args.belegBetrag ?? args.betrag });
  if (opt && typeof opt.geschrieben === "function") opt.geschrieben({}); return { differenz: 0 }; };

const MaRahmen = ({ children, tab = "tank" }) => (
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab={tab}><div>{children}</div></div></div></div>);
const Bereit = ({ children }) => { useEffect(() => { document.body.setAttribute("data-szene-bereit", "1"); }, []); return children; };

const FZ = { id: "fz-b1", kennzeichen: "SP-JO 42", name: "Transporter", typ: "auto", status: "verfuegbar", mitarbeiterId: me.id };
const fp = { fahrzeuge: [FZ], zuordnungen: [{ id: "z1", fahrzeugId: FZ.id, mitarbeiterId: me.id, mitarbeiterName: me.name, von: "2026-11-01" }], protokolle: [], fuehrerscheine: {}, ereignisse: [] };

async function vorbereiten(szene) {
  if (szene === "bussgeld") {
    await sSet("state:lohnabzug_fuhrpark", { entscheidungen: [
      { id: "fpa-2", status: "bestaetigt", betrag: 115, monat: "2026-12", maId: me.id },
      { id: "fpa-3", status: "abgelehnt", betrag: 60, abgelehntGrund: "Halterhaftung, Fahrer nicht ermittelbar", maId: me.id }] });
  }
  if (szene === "abzuege") {
    await notificationsRepository.sende({ an: "ma:" + me.id, typ: "fuhrpark_lohnabzug", id: "fp-lohnabzug-ma:fpa-2", titel: "Bußgeld: vom Lohn abgezogen", text: "115,00 € — Bußgeld SP-JO 42 01.12.2026, Lohn 2026-12." });
    await notificationsRepository.sende({ an: "ma:" + me.id, typ: "fuhrpark_lohnabzug", id: "fp-lohnabzug-ma:fpa-3", titel: "Kein Abzug vom Lohn", text: "60,00 € — Selbstbeteiligung Unfall: wird nicht abgezogen (Halterhaftung)." });
  }
}

function Szene({ szene }) {
  const zu = () => { window.__zu = true; };
  if (szene === "beleg") return <MaRahmen><Blatt onClose={zu}><TankBlattBeleg anfrage={bezahlt} onEinreichen={einreichen} onErgaenzen={einreichen} toast={toast} onClose={zu} /></Blatt></MaRahmen>;
  if (szene === "notfall") return <MaRahmen><Blatt onClose={zu}><TankBlattNotfall me={me} name={me.name} toast={toast} onClose={zu} einreichen={einreichen} /></Blatt></MaRahmen>;
  if (szene === "teil") return <MaRahmen><div style={{ padding: 16 }}><TeilUpload anfrage={bezahlt} onTeilHinzufuegen={einreichen} toast={toast} startOffen /></div></MaRahmen>;
  if (szene === "verlust") return <MaRahmen tab="material"><VerlustMaBlatt maName={me.name} maId={me.id} toast={null} onClose={zu}
    daten={{ inventar: [{ id: "art-1", name: "Leitkegel" }, { id: "art-2", name: "Absperrschranke" }], bewegungen: [], verlustMeldungenMa: [] }} weeks={[]} /></MaRahmen>;
  if (szene === "bussgeld") {
    const basis = { fahrzeugId: FZ.id, kennzeichen: FZ.kennzeichen, typ: "bussgeld", datum: "2026-12-01", uhrzeit: "10:00", kosten: 115, dateiId: "f1", fahrerMaId: me.id, fahrerName: me.name };
    const reihe = [
      { ...basis, id: "e1", abzug: { id: "fpa-1", status: "vorgeschlagen", betrag: 115, maId: me.id, maName: me.name } },
      { ...basis, id: "e2", abzug: { id: "fpa-2", status: "vorgeschlagen", betrag: 115, maId: me.id, maName: me.name } },
      { ...basis, id: "e3", typ: "panne", schadenArt: "unfall", kosten: 900, zeitpunkt: "2026-12-01T09:30:00.000Z", ort: "Parkplatz Lager Nord", spaetGrund: "erst nach dem Urlaub bemerkt",
        meldungMaId: me.id, meldungVon: me.name, abzug: { id: "fpa-3", status: "vorgeschlagen", betrag: 60, maId: me.id, maName: me.name } },
    ];
    const fpAkt = { abzugVorschlagen: async () => ({}), abzugZurueckziehen: async () => ({}) };
    return <div className="app-bg"><div className="content" style={{ padding: 16 }}><div className="kf-liste">{reihe.map((e) => (
      <div key={e.id} className="kf-item rot" data-id={e.id}><div className="kf-item-h"><b className="kf-item-t">{e.typ === "bussgeld" ? "Bußgeld" : "Panne"} · {e.kennzeichen}</b></div>
        <div className="kf-item-g">Testbeschreibung</div>{AN && <SchadenAngabenZeile e={e} />}<BussgeldZeileTeil e={e} fp={fpAkt} toast={toast} akteur="Büro" /></div>))}</div></div></div>;
  }
  if (szene === "schaden") return <MaRahmen tab="profil"><style>{PROFIL_STIL}</style><section className="mx-card mx-pfs" style={{ margin: 16 }}><div className="mx-pfs-b">
    <SchadenMelden fp={fp} me={me} toast={toast} an /></div></section></MaRahmen>;
  if (szene === "protokoll") return <MaRahmen tab="profil"><Blatt onClose={zu}><FahrzeugProtokollSheet fahrzeug={{ ...FZ, status: "stillgelegt", mitarbeiterId: null }} fp={fp} selbst maVorgabe={me} wer={me.name} toast={toast} onClose={zu} palette /></Blatt></MaRahmen>;
  if (szene === "abzuege") return <MaRahmen tab="profil"><style>{PROFIL_STIL}</style><section className="mx-card mx-pfs" style={{ margin: 16 }}><div className="mx-pfs-b"><MeineAbzuege maId={me.id} /></div></section></MaRahmen>;
  return <div>?</div>;
}

const szene = location.hash.slice(1);
vorbereiten(szene).then(() => {
  createRoot(document.getElementById("root")).render(
    <QueryClientProvider client={queryClient}><Bereit><Szene szene={szene} /></Bereit></QueryClientProvider>);
});
