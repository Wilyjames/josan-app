// ============================================================
//  N3 · reste Q2, 6.T2 (13.12.2026) — SCÈNE « Impact calculé au bureau » (captures). DONNÉES INVENTÉES, magasin de démo,
//  aucun réseau. La section Schichttausch de la Disposition, cartes RÉELLES (AntragKarte) : un Tausch sans collègue (la
//  Schicht tombe sous son Soll, remplaçants rangés par effet), un Tausch avec collègue (couverture tenue, lit au mauvais
//  chantier, matériel remis au partant) et un Vorschuss (aucune Schicht). Les lectures sont les vraies (magasin de démo).
//  Clé n3:q2_reste_1213 = an. ?dark=1 · ?aus=1 (clé éteinte : la carte d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo, sSet } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { planungRepository } from "../../../../data/repositories/planung.js";
import { AntragKarte } from "../../components/SonstigeAntraegeBereich.jsx";
import { SONSTIGE_KEY } from "../../repository.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css + "\n[data-szene] .kf-liste{max-height:none;overflow:visible}"; document.head.appendChild(s);

const TAG = "KW51";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const reihe = (tage, name, maId, funktion = "300 SAS") => ({ perDay: Array.from({ length: 7 }, (_, t) => (tage.includes(t) ? { funktion, gemeldet: name, abgerechnet: "", auto: "", maId, abMaId: "" } : leer())) });
const WOCHE = { tag: TAG, monday: "2026-12-14", blocks: [
  { titles: ["", "", "Bf Talheim", "", "", "", ""], addr: "Bahnhofstr. 1, 74388 Talheim", soll: [{ funktion: "300 SAS", anzahl: 2 }],
    days: [{}, {}, { uhrzeit: "06:00-14:00", kunde: "Kunde Nord", z: { einweisung: { pflicht: true } } }, {}, {}, {}, {}],
    pers: [reihe([2], "Lio Fenn", "t-lio"), reihe([2], "Ina Kessler", "t-ina")], mat: [] },
  { titles: ["", "", "", "", "Weinsberg West", "", ""], addr: "Industriestr. 4, 74189 Weinsberg", soll: [{ funktion: "300 SAS", anzahl: 1 }],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Kunde Süd" }, {}, {}],
    pers: [reihe([4], "Lio Fenn", "t-lio")], mat: [{ tag: 4, name: "Handfunkgerät", menge: "1", status: "", standort: "", artikelId: "", empfaengerId: "t-lio", empfaenger: "Lio Fenn", einheit: "Stk" }] },
] };
const MA = [
  { id: "t-lio", name: "Lio Fenn", funktionen: ["300 SAS"], start: "74388 Talheim" },
  { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS"], start: "74072 Heilbronn" },
  { id: "t-ole", name: "Ole Brandt", funktionen: ["300 SAS"], start: "74388 Talheim" },
  { id: "t-mira", name: "Mira Sandvoss", funktionen: ["300 SAS"], start: "74072 Heilbronn" },
  { id: "t-tom", name: "Tom Achterberg", funktionen: ["300 SAS"], start: "10115 Berlin" },
];
const UK = [{ id: "u1", name: "Pension Talblick", adresse: "Talstr. 2, 74388 Talheim", baustelle: "Bf Talheim", plaetze: 4,
  belegungen: [{ id: "b1", maId: "t-mira", name: "Mira Sandvoss", von: "2026-12-14", bis: "2026-12-19" }] }];
const ref = (block, tag, label) => ({ weekTag: TAG, block, tag, pi: 0, label, datum: `2026-12-${14 + tag}` });
const basis = { typ: "tausch", name: "Lio Fenn", mitarbeiterId: "t-lio", createdAt: "2026-12-12T09:00:00Z" };
const ANTRAEGE = [
  { ...basis, id: "a-frei", status: "beantragt", grund: "Familienfeier am Mittwoch", schichtRef: ref(0, 2, "Mi 16.12. · Bf Talheim") },
  { ...basis, id: "a-kollege", status: "pruefung", kollegeAntwort: "ja", zielMitarbeiterId: "t-mira", zielName: "Mira Sandvoss", grund: "Arzttermin", schichtRef: ref(1, 4, "Fr 18.12. · Weinsberg West") },
  { id: "a-vorschuss", typ: "vorschuss", status: "beantragt", name: "Ole Brandt", mitarbeiterId: "t-ole", grund: "Kaution Wohnung", betrag: 300, createdAt: "2026-12-11T10:00:00Z" },
];
await planungRepository.writeWeek(TAG, WOCHE);
await sSet("app:stammdaten", { mitarbeiter: MA });
await sSet("state:verwaltung", { maFunktionen: {}, maDokumente: [], dokumentTypen: [], schulungen: [] });
await sSet("state:qualis", []);
await sSet("state:antraege", []);
await sSet("state:verf", {});
await sSet("state:unterkunft", { unterkuenfte: UK });
await sSet("state:distanzmatrix", { eintraege: [] });
await sSet(SONSTIGE_KEY, { antraege: ANTRAEGE, checkins: [] });

const drole = q.get("rolle") || "chefin";
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}>
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div className="kf-lt" data-szene="einreichen-impakt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔄</span><span className="sec-t">ANTRÄGE ({ANTRAEGE.length})</span></div>
        <div className="sec-b"><div className="kf-liste">
          {ANTRAEGE.map((a) => <AntragKarte key={a.id} a={a} sa={{}} drole={drole} toast={() => {}} mitarbeiter={MA} />)}
        </div></div>
      </section>
    </div>
  </div></main></div></QueryClientProvider>,
);
