// ============================================================
//  Z1 · RACCORDEMENTS 3 ET 6 (13.12.2026) — SCÈNE (captures). DONNÉES INVENTÉES, aucun réseau.
//  Les VRAIS écrans de la maison sous la VRAIE feuille : le Planungs-Assistent du Kasten (onglet « Wirkung »), le
//  Planungsassistent de la semaine (onglet « Vorschlag », brouillon rouvert par la bulle du Zwilling), la carte
//  « Aus der Erfahrung » d'une Kette, la carte courte du Radar et la Bilanz en heures.
//  ?v=assistent|vorschlag|gedaechtnis   ?dark=1   ?an=0 (clé éteinte : les écrans d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import AssistentPanel from "../../../einsatzsteuerung/components/AssistentPanel.jsx";
import PlanungsPanel from "../../../einsatzsteuerung/components/PlanungsPanel.jsx";
import LehrenNebenan from "../../r36/LehrenNebenan.jsx";
import RadarKurzKarte from "../../r36/RadarKurzKarte.jsx";
import BilanzStunden from "../../r36/BilanzStunden.jsx";
import { zwillingMelden } from "../../etape5/zwillingStand.js";
import { ZWILLING_SPEICHER } from "../../../einsatzsteuerung/zwillingBlase.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LEHREN_QK } from "../../../../lib/erfahrung/repository.js";
import { abdeckungLeserSetzen } from "../../q3/AbdeckungSoll.jsx";
import { bilanzPlanLeserSetzen } from "../../q3/BilanzPlan.jsx";
import { alleVorschlaegeLeserSetzen } from "../../q3/AlleVorschlaege.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const AN = q.get("an") !== "0";
_readFromFuerBank({ ...(AN ? { "zwilling:raccord_36_1213": "an" } : {}), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}), ...(q.get("q3") === "1" ? { "zwilling:q3_konzept_1213": "an" } : {}), ...(q.get("nr") === "1" ? { "zwilling:notation_im_rang_1213": "an" } : {}) });   // 163 : ?nr=1   // Q3 : ?q3=1   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
// Q3 · A1 : le Soll de « Geplant » tel que la boucle le rend (Leitung, bestätigt) — aucun réseau ; ?soll=start : lecture tombée.
// Q3 · 138 (?q3=1) : les Schichten du plan (inventées) ; ?plan=0 : plan non lu.
const PLAN3 = [["e1", "s-1", "2026-12-08", 7.5, "Testperson A", "Baustelle Nord"], ["e2", "s-2", "2026-12-08", 7.5, "Testperson B", "Baustelle Nord"], ["e3", "s-3", "2026-12-09", 8, "Testperson A", "Baustelle Süd"]]
  .map(([id, sid, iso, stunden, name, baustelle]) => ({ id, sid, iso, stunden, name, baustelle, geplant: true }));
bilanzPlanLeserSetzen(async () => (q.get("plan") === "0" ? null : PLAN3));
// Q3 · 135/O3 (?q3=1, v=vorschlag) : un plan de deux semaines (inventé), deux Vorschläge Material, deux Fahrgemeinschaften ; ?quellen=0 : rien de lu.
const PLANW = (monday, titel, n) => ({ tag: `KW-${monday}`, monday, blocks: [{ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { uhrzeit: "07:00-15:30" } : {})),
  pers: Array.from({ length: n }, (_, k) => ({ perDay: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, { gemeldet: `Testperson ${k + 1}`, funktion: "100" }])) })) }] });
alleVorschlaegeLeserSetzen(async () => (q.get("quellen") === "0" ? { heute: "2026-12-14", weeks: null, material: null, fahrgemeinschaft: null, netz: null } : {
  netz: [{ id: "n1", tun: "starten", ablauf_name: "Ersatz stellen", gemessen: true, grund: null, schichten: 2, stunden: 17, baustelle: "Baustelle Nord", ab: "2026-12-16" },
    { id: "n2", tun: "melden", ablauf_name: "Arbeitsunfall", gemessen: false, grund: "ohne_schicht", schichten: 0, stunden: null, baustelle: null, ab: null }],
  heute: "2026-12-14", weeks: [PLANW("2026-12-14", "Baustelle Nord", 3), PLANW("2026-12-21", "Baustelle Ost", 2)],
  material: { inventar: [], bewegungen: [], vorschlaege: [{ key: "r|1", typ: "rueckgabe_faellig", titel: "Warnleuchten von „Baustelle Ost“ zurückholen", baustelle: "Baustelle Ost" },
    { key: "r|2", typ: "rueckgabe_faellig", titel: "Absperrgitter von „Baustelle West“ zurückholen", baustelle: "Baustelle West" }] },
  fahrgemeinschaft: [{ id: "fg1", datum: "2026-12-15", baustelle: "Baustelle Nord", status: "Vorschlag", fahrer: { name: "Testperson 2" } },
    { id: "fg2", datum: "2026-12-22", baustelle: "Baustelle Ost", status: "Vorschlag", fahrer: { name: "Testperson 5" } }] }));
const BILANZ3 = q.get("q3") === "1" ? { bilanz: { angenommen: { gelesen: true, liste: [{ id: "a", stunden: 3 }, { id: "b" }, { id: "c", baustelle: "Baustelle Nord", tag: "2026-12-08" }, { id: "d" }] } },
  vorher: [{ id: "b", sid: "s-3", person: "Testperson A" }] } : { bilanz: { angenommen: { gelesen: true, liste: [{ id: "a" }, { id: "b" }, { id: "c" }] } }, vorher: [{ id: "a" }] };
abdeckungLeserSetzen(async () => (q.get("soll") === "start" ? { fehler: true, code: "55000" } : { soll: [{ ziel: "glied:2", wert: 0.95, einheit: "anteil", art: "bestaetigt", stand: "2026-12-12T08:00:00Z" }] }));

const SD = { mitarbeiter: [
  { id: "m1", name: "Testperson A", start: "Am Ring 1, 60311 Frankfurt" },
  { id: "m2", name: "Testperson B", start: "Weg 2, 10115 Berlin" },
  { id: "m3", name: "Testperson C", start: "Allee 3, 60599 Frankfurt" },
  { id: "m4", name: "Testperson D", start: "" },
] };
const ADR = "Baustr. 5, 60311 Frankfurt";
const WELT = { unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }], fahrtNachPlanaenderung: [{ baustelle: "Baustelle Nord" }],
  materialNichtBereit: [], lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }] };
zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });

// Q3 (13.12) : les leçons d'Erfahrung, posées d'avance dans le cache (le Planungs-Assistent les lit maintenant aussi).
const LEHREN = [
  { id: "l1", bereich: "unterkunft", text: "Beim Kunden A das Hotel spätestens zehn Tage vorher buchen — kurzfristig ist in der Messewoche nichts frei.", geltung: { kunde: "Kunde A" }, stand: "offen", am: "2026-11-01", quelle: { verlaufIds: ["v1"] } },
  { id: "l2", bereich: "material", text: "Für 100 SI immer zwei Warnleuchten zusätzlich mitnehmen.", geltung: { funktion: "100 SI" }, stand: "offen", am: "2026-11-02", quelle: { verlaufIds: ["v2"] } },
  { id: "l3", bereich: "ln", text: "Beim Kunden A unterschreibt nur die Bauleitung den Nachweis.", geltung: { kunde: "Kunde A", art: "Gleisbau" }, stand: "offen", am: "2026-11-03", quelle: { verlaufIds: ["v3"] } },
  ];
const v = q.get("v") || "assistent";
let inhalt;
if (v === "assistent") {
  inhalt = <AssistentPanel tag={0} baustelle="Baustelle Nord" kunde="Kunde A" datumLabel="Mo 14.12.2026"
    kandidaten={["Testperson B", "Testperson D", "Testperson C", "Testperson A"]} ctx={{ sd: SD, ...(q.get("nr") === "1" ? { zuverlaessigkeit: { aktiv: true, werte: { m1: 94, m2: 85, m3: 70 }, median: 85 } } : {}) }}
    erklaerungOpt={{ adresse: ADR }} sektionStart={AN ? "wirkung" : "kandidaten"} funktionen={["100 SI"]} funktion="100 SI"
    onEinplanen={() => {}} onSchliessen={() => {}} pruefe={(n) => (n === "Testperson B" ? { erlaubt: false, grund: "Nachweis fehlt: Sakra-Schein" } : { erlaubt: true })} />;
} else if (v === "vorschlag") {
  const leer7 = () => Array.from({ length: 7 }, () => ({}));
  const days = leer7(); days[0] = { uhrzeit: "07:00-15:30", kunde: "Kunde A" };
  const perDay = (f) => { const p = leer7(); p[0] = { funktion: f }; return p; };
  const week = { tag: "KW-Szene", monday: new Date(2026, 11, 14), blocks: [{ addr: ADR, titles: Array(7).fill("Baustelle Nord"), days,
    pers: [{ perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }] }] };
  localStorage.setItem(ZWILLING_SPEICHER, JSON.stringify({ tag: "KW-Szene", kaesten: [0], d: 0 }));
  const ctxFuer = () => ({ sd: SD, stammdaten: SD, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });
  inhalt = <PlanungsPanel week={week} ctxFuer={ctxFuer} stammdaten={SD} />;
} else {
  inhalt = <>
    <div className="kf-host" style={{ marginBottom: 12 }}>
      <div className="kf-item-h"><b className="kf-item-t">Ersatz vorbereiten</b></div>
      <LehrenNebenan ort="kette" baustelle="Baustelle Nord" kunde="Kunde A" funktion="100 SI" lehren={LEHREN} />
      <div className="kf-item"><div className="kf-item-g">Schritt 1 · Ersatz in den Plan setzen</div></div>
    </div>
    <RadarKurzKarte recht r={{ gelesen: true, gemessen: true, score: 78, luecken: 4, baustellen: 6, schwaechste: [{ bezeichnung: "Baustelle Ost", score: 50 }] }} onGehZu={() => {}} />
    <div style={{ height: 12 }} />
    <BilanzStunden bilanz={BILANZ3.bilanz} vorher={BILANZ3.vorher} />
  </>;
}
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
qc.setQueryData([...LEHREN_QK, "lage"], LEHREN);
createRoot(document.getElementById("root")).render(<QueryClientProvider client={qc}>{inhalt}</QueryClientProvider>);
