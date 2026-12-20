// ============================================================
//  N3 · reste Q2, point 2 (13.12.2026) — SCÈNE « Tausch vérifié » (captures). DONNÉES INVENTÉES, magasin de démo, aucun réseau.
//  La section Schichttausch de la Disposition (quatre cartes réelles : gesperrt, Einweisung offen, nicht prüfbar,
//  geprüft) et, à côté, la rangée « Tausch-Anfragen an mich » du collègue (écran réel du Mitarbeiter).
//  Clé n3:q2_reste_1213 = an. ?dark=1 · ?aus=1 (clé éteinte : la carte d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo, sSet } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { planungRepository } from "../../../../data/repositories/planung.js";
import { AntragKarte } from "../../components/SonstigeAntraegeBereich.jsx";
import MaSonstigeAntraege from "../../components/MaSonstigeAntraege.jsx";
import { SONSTIGE_KEY } from "../../repository.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css + "\n[data-szene] .kf-liste{max-height:none;overflow:visible}"; document.head.appendChild(s);   // capture : la liste entière (l'app la fait défiler)

const TAG = "KW51";
const zelle = (funktion) => ({ gemeldet: "Lio Fenn", maId: "t-lio", funktion });
const WOCHE = { tag: TAG, monday: "2026-12-14", blocks: [{
  titles: ["", "", "Bf Talheim", "Bf Talheim", "Weinsberg West", "", ""],
  days: [{}, {}, { uhrzeit: "07:00-15:00", kunde: "Kunde Nord" }, { uhrzeit: "07:00-15:00", kunde: "Kunde Nord", z: { einweisung: { pflicht: true } } },
    { uhrzeit: "22:00-06:00", kunde: "Kunde Süd" }, {}, {}],
  pers: [{ name: "Lio Fenn", perDay: [{}, {}, zelle("300 SAS"), zelle("300 SAS"), zelle("300 SAS"), {}, {}] }],
}] };
const MA = [
  { id: "t-lio", name: "Lio Fenn", funktionen: ["300 SAS", "200 HELFER"] },
  { id: "t-ole", name: "Ole Brandt", funktionen: ["200 HELFER"] },
  { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS", "250 BAE"] },
  { id: "t-mira", name: "Mira Sandvoss", funktionen: ["300 SAS"] },
];
const ref = (tag, label) => ({ weekTag: TAG, block: 0, tag, pi: 0, label, datum: `2026-12-${14 + tag}` });
const basis = { typ: "tausch", name: "Lio Fenn", mitarbeiterId: "t-lio", kollegeAntwort: "ja", createdAt: "2026-12-12T09:00:00Z" };
const ANTRAEGE = [
  { ...basis, id: "a-gesperrt", status: "beantragt", zielMitarbeiterId: "t-ole", grund: "Familienfeier am Mittwoch", schichtRef: ref(2, "Mi 16.12. · Bf Talheim") },
  { ...basis, id: "a-einweisung", status: "pruefung", zielMitarbeiterId: "t-ina", grund: "Arzttermin", schichtRef: ref(3, "Do 17.12. · Bf Talheim") },
  { ...basis, id: "a-nicht", status: "beantragt", zielMitarbeiterId: "t-gast", zielName: "Aushilfe Gast", grund: "Umzug", schichtRef: ref(4, "Fr 18.12. · Weinsberg West") },
  { ...basis, id: "a-ok", status: "beantragt", zielMitarbeiterId: "t-mira", grund: "Kind krank", schichtRef: ref(4, "Fr 18.12. · Weinsberg West") },
  { ...basis, id: "a-anmich", status: "kollege", kollegeAntwort: null, zielMitarbeiterId: "t-ole", grund: "Hochzeit eines Freundes", schichtRef: ref(2, "Mi 16.12. · Bf Talheim") },
];
await planungRepository.writeWeek(TAG, WOCHE);
await sSet("app:stammdaten", { mitarbeiter: MA });
await sSet("state:verwaltung", { maFunktionen: {} });
await sSet("state:qualis", [{ maId: "t-ina", name: "Ersthelfer", ablauf: "2027-03-01" }, { maId: "t-mira", name: "SAS-Prüfschein", ablauf: "2027-05-31" }]);
await sSet(SONSTIGE_KEY, { antraege: ANTRAEGE, checkins: [] });

const DISPO = ANTRAEGE.filter((a) => a.status !== "kollege");
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}>
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div className="kf-lt" data-szene="tausch-pruefung">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔄</span><span className="sec-t">SCHICHTTAUSCH ({DISPO.length})</span></div>
        <div className="sec-b"><div className="kf-liste">
          {DISPO.map((a) => <AntragKarte key={a.id} a={a} sa={{}} drole="einsatzleiter" toast={() => {}} mitarbeiter={MA} />)}
        </div></div>
      </section>
      <MaSonstigeAntraege me={MA[1]} mitarbeiter={MA} week={WOCHE} weeks={[WOCHE]} toast={() => {}} ansicht="tausch" />
    </div>
  </div></main></div></QueryClientProvider>,
);
