// ============================================================
//  Z1 · fix 5 (13.12.2026) — SCÈNE « les comportements du chapitre 6 » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Les VRAIES pièces (bande, risque Bestätigung, Plan/Ist Durchführung, Zeitbefund) sous la VRAIE feuille de l'app.
//  ?an=0 (clé zwilling:modul_verhalten_1213 éteinte : la bande dit « geplant », rien d'autre)   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ZwillingModulBand from "../../etape5/ZwillingModulBand.jsx";
import BestaetigungRisikoPanel, { RisikoChip } from "../../verhalten/BestaetigungRisiko.jsx";
import { risikoBild, risikoReihe } from "../../verhalten/bestaetigungRisiko.js";
import { DurchfuehrungAbgleichPanel, ZeitbefundAbgleichPanel } from "../../verhalten/PlanIstAbgleich.jsx";

const q = new URLSearchParams(location.search);
const an = q.get("an") !== "0";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:modul_band_1213": "an", ...(an ? { "zwilling:modul_verhalten_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14" };
const JETZT = new Date("2026-12-13T08:00:00Z");
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord", ...x });
const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ueberfaellig: false, wartend: 1, ...x });
const nk = "anna beispiel";
const conf2 = {
  [`30.11-06.12.26_${nk}`]: { schichten: { a: { st: "abgelehnt", ts: "2026-11-29T10:00:00Z" }, b: { st: "bestaetigt", ts: "2026-11-29T10:00:00Z" } } },
  [`23.11-29.11.26_${nk}`]: { schichten: { a: { st: "abgelehnt", ts: "2026-11-23T09:00:00Z" }, b: { st: "pendeln", ts: "2026-11-23T09:00:00Z" } } },
};
const waState = { [`30.11-06.12.26_${nk}`]: "2026-11-27T08:00:00Z", [`23.11-29.11.26_${nk}`]: "2026-11-21T08:00:00Z" };
const zeilen = [
  z("Carl Muster", { offen: [e("c1", 4, { baustelle: "Baustelle West mit einem sehr langen Namen an der Autobahnausfahrt" })] }),
  z("Anna Beispiel", { offen: [e("a1", 0, { von: "06:00", uhrzeit: "06:00-14:00" })], pendeln: [e("a2", 3, { baustelle: "Baustelle Süd" })] }),
  z("Bero Probe", { abgelehnt: [e("b1", 2)], wartend: 0, ueberfaellig: true }),
];
const bild = an ? risikoBild({ zeilen, conf2, waState, monday: WOCHE.monday, jetzt: JETZT }) : null;

const dz = (pi, name, x = {}) => ({ id: `T_0_1_${pi}`, weekTag: "T", block: 0, tag: 1, pi, name, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord", status: "offen", datum: new Date(2026, 11, 15), ...x });
const dfl = [dz(0, "Anna Beispiel"), dz(1, "Bero Probe"), dz(2, "Carl Muster"), dz(3, "Dora Test"), dz(4, "Emil Versuch")];
const anwesen = { T_0_1_0: { st: "anwesend" }, T_0_1_1: { st: "abwesend" }, T_0_1_3: { st: "anwesend" }, T_0_1_4: { st: "anwesend" } };
const ist = { T_0_1_0: { von: "07:00", bis: "15:05", st: "offen" }, T_0_1_3: { von: "07:00", bis: "17:30", st: "offen" } };
const zl = (name, x) => ({ tag: "2026-12-15", person: { name }, baustelle: "Baustelle Nord", plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: null, abwesenheit: null, ...x });
const zeit = [zl("Anna Beispiel", { ist: { von: "07:00", bis: "15:00", abgleich: "offen" } }), zl("Emil Versuch", { ist: { von: "07:05", bis: "15:00", abgleich: "offen" } }),
  zl("Dora Test", { ist: { von: "05:30", bis: "15:00", abgleich: "offen" } }), zl("Bero Probe", { ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: { typ: "urlaub" } })];

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient()}>
    <div className="shell">
      <aside className="side no-print" aria-label="Menü (Attrappe)" />
      <main className="main"><div className="content">
        <ZwillingModulBand view="unbest" drole="chefin" welt={{}} ansichten={["unbest", "plan"]} go={() => {}} faelle={[]} jetzt="2026-12-13T08:00:00Z" />
        <BestaetigungRisikoPanel bild={bild} week={WOCHE} />
        <section className="sec"><div className="sec-h"><span className="sec-t">WER HAT NICHT BESTÄTIGT (Attrappe)</span></div><div className="sec-b">
          {risikoReihe(bild, zeilen).map((x) => (<div key={x.name} className="ub-row"><div className="ub-main"><div className="ub-name"><b>{x.name}</b><RisikoChip bild={bild} zeile={x} /></div></div></div>))}
        </div></section>
        <ZwillingModulBand view="durchfuehrung" drole="chefin" welt={{}} ansichten={["durchfuehrung"]} go={() => {}} faelle={[]} jetzt="2026-12-13T08:00:00Z" />
        <DurchfuehrungAbgleichPanel zeilen={dfl} machbar={dfl} ist={ist} anwesen={anwesen} darf week={WOCHE} df={{ busy: false, alleDurchgefuehrt: async () => ({ anzahl: 2 }) }} akteur="Dispo" toast={() => {}} />
        <ZeitbefundAbgleichPanel zeilen={zeit} darf onFreigeben={async () => {}} />
        <ZwillingModulBand view="material" drole="chefin" welt={{}} ansichten={["material"]} go={() => {}} faelle={[]} jetzt="2026-12-13T08:00:00Z" />
      </div></main>
    </div>
  </QueryClientProvider>,
);
