// ============================================================
//  Z1 · HF2 · CONTRE-AUDIT Q1 (13.12.2026) — SCÈNE « Bilanz schließt den Kreis » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Le Leitstand (LeitstandAnsicht) sous la VRAIE feuille de l'app, clés zwilling:leitstand_voll_1213 + zwilling:q1_konzept_1213.
//  ?dark=1 · ?leer=1 (aucun projet mesurable) · ?aus=1 (clé Q1 éteinte : l'écran d'hier)
//  ?soll=1 (chantier ① : semaines de la welt hotfix-kette, Soll général 90 %, Versandtermin du projet A → Soll de chaque maillon avec sa source)
//  ?premium=1 (zwilling:premium_ueberall_1213 : légende du goulot du Soll) · ?ultra=1 (zwilling:leitstand_premium_1213 : héros du goulot du Soll)
//  ?profil=1 (chantier ① : « Mein Regelkreis » de l'Einsatzleitung, perte permise descendue du Soll général)
//  ?profilvoll=<profil> (HF2, Z1 16:22 : « Meine Ziele » monté, plan à venir lu) · ?wahr=1 (fix:stundenkette_wahrheit_1213 : conditions = source du Leitstand)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { LeitstandAnsicht } from "../../leitstand/Leitstand.jsx";
import { LeitstandPremiumAnsicht } from "../../leitstandPremium/LeitstandPremium.jsx";
import ProfilZieleVoll, { ProfilZieleVollAnsicht } from "../../leitstand/ProfilZieleVoll.jsx";
import { profilZieleVoll } from "../../leitstand/ziele.js";
import * as K from "../hotfix-kette-1213.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:design": "an", "zwilling:leitstand_voll_1213": "an", ...(q.get("aus") === "1" ? {} : { "zwilling:q1_konzept_1213": "an" }), ...(q.get("premium") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}), ...(q.get("ultra") === "1" ? { "zwilling:leitstand_premium_1213": "an" } : {}) , ...(q.get("wahr") === "1" ? { "fix:stundenkette_wahrheit_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const HEUTE = "2026-12-10";
const projekt = (id, titel, soll, abgerufen, von, bis) => ({ id, titel, name: titel, baustellen: [titel], sollStunden: { BAE: soll }, zeitraum: { von, bis },
  lose: [{ id: `l-${id}`, positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz", mengeLV: soll }], abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": abgerufen } }] }] });
const projekte = q.get("leer") === "1" ? [] : [
  projekt("p1", "Gleisumbau Nord (erfunden)", 1200, 1010, "2026-11-02", "2026-12-23"),
  projekt("p2", "Weichenerneuerung Süd (erfunden)", 800, 210, "2026-11-16", "2027-01-29"),
  projekt("p3", "Bahnsteig West (erfunden)", 300, 0, "2026-12-14", "2027-02-26"),
];
// ?wirkung=1 (HF2 Q1 #48) : des faits avec une porte d'action, pour voir l'effet de chaque option (inventés)
const FAELLE = q.get("wirkung") === "1" ? [
  { id: "w1", regel: "schicht_problem", text: "Schicht auf Problem-Status", sid: "KW51-zukunft-A-0", aktion: { view: "einsatzplan" } },
  { id: "w2", regel: "ln_fehlt", text: "LN fehlt", anzahl: 2, aktion: { view: "lnmanagement" } },
  { id: "w3", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", anzahl: 3, aktion: { view: "kraftstoff" } },
] : K.faelle();
const daten = { weeks: [], lnState: {}, istState: {}, projekte, soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: "2026-12-10T08:00:00.000Z", kontoFehltMa: [] };
const SOLL = { weeks: K.wochen(), lnState: K.lnState(), istState: {}, projekte: [{ id: "pA", titel: "Gleis 3 (erfunden)", baustellen: [K.BAUSTELLEN.A] }, { id: "pB", titel: "Weiche 12 (erfunden)", baustellen: [K.BAUSTELLEN.B] }],
  soll: { soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" }], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: K.JETZT,
  lnVersand: [{ projekt_key: "*", aktiv: true, plan: { rhythmus: "woechentlich", wochentag: 1 } }, { projekt_key: "pA", aktiv: true, plan: {} }], kontoFehltMa: [] };
if (q.get("wirkung") === "1") SOLL.soll.soll.push({ ziel: "glied:5", wert: 0.5, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" }, { ziel: q.get("glied6") === "1" ? "glied:6:aus" : "glied:6", wert: 0.05, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" });   // HF2 Q1 #3 : un Soll « Nachgewiesen » réglé, pour un goulot mesuré
const profilR = () => profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [] }, { heute: K.HEUTE, einsaetze: [],
  gewicht: { soll_h: 940, ist_h: 905, verlust_h: 95, gewicht: 0.48, glieder: [2, 3, 4], budget_h: 60, soll_quelle: "gesamt" } });

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    {q.get("profilvoll") ? <ProfilZieleVoll drole={q.get("profilvoll")} heute={K.HEUTE} kompass={{ gelesen: true, aufgaben: [{ id: "u15", regel: "unterkunft_fehlt", text: "Unterkunft fehlt — Mitarbeiter A01 (erfunden), 15.12.", baustelle: K.BAUSTELLEN.A, tag: "2026-12-15", person: "Mitarbeiter A01 (erfunden)" }, { id: "u16", regel: "unterkunft_fehlt", text: "Unterkunft fehlt — Mitarbeiter A01 (erfunden), 16.12.", baustelle: K.BAUSTELLEN.A, tag: "2026-12-16", person: "Mitarbeiter A01 (erfunden)" }] }} lesen={async () => ({ ...SOLL, weeks: [...K.wochen(), ...K.zukunft()] })} />
      : q.get("profil") === "1" ? <ProfilZieleVollAnsicht drole="einsatzleiter" r={profilR()} porten={{}} />
      : q.get("soll") === "1" && q.get("ultra") === "1" ? <LeitstandPremiumAnsicht daten={SOLL} faelle={FAELLE} heute={K.HEUTE} jetzt={new Date(K.JETZT)} darf porten={{}} />
      : q.get("soll") === "1" ? <LeitstandAnsicht daten={SOLL} faelle={FAELLE} heute={K.HEUTE} jetzt={new Date(K.JETZT)} darf porten={{}} />
      : <LeitstandAnsicht daten={daten} faelle={[]} heute={HEUTE} jetzt={new Date("2026-12-10T08:00:00.000Z")} darf porten={{}} />}
  </div></main></div>,
);
