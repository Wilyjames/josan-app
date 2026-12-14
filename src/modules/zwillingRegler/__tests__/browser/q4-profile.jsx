// ============================================================
//  Q4 (13.12.2026) — SCÈNE « Mein Regelkreis » complet (ch. 11) POUR UN PROFIL PRINCIPAL SEUL, catalogue RÉEL
//  (KATALOG-1213.json), file calculée par la vraie fonction (entscheidungenFuer, catalogue lu, retrait de l'ancien
//  allumé), mesure sur la file entière (regelkreisLesen). ?p=<profil> · ?dark=1. DONNÉES INVENTÉES, aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { entscheidungenFuer, regelkreisLesen } from "../../../../lib/entscheidungen.js";
import { verteilungStandSetzen, verteilungStand, katalogGibt, katalogProfileFuerRegel } from "../../stand.js";
import { ProfilZieleVollAnsicht } from "../../leitstand/ProfilZieleVoll.jsx";
import { profilZieleVoll, zieleDefinition } from "../../leitstand/ziele.js";
import KATALOG from "../../../../../docs/ZWILLING-1213/KATALOG-1213.json";

const q = new URLSearchParams(location.search);
const p = q.get("p") || "einsatzleiter";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:katalog_verteilung_1213": "an", "zwilling:alt_rueckbau_1213": "an",
  "zwilling:profil_regelkreis_1213": "an", "entscheidungen:lv_alarm": "an", "entscheidungen:tausch_offen": "an",
  "entscheidungen:anforderung_ueberfaellig": "an", "smart.kette_kompass": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
verteilungStandSetzen({ zeilen: KATALOG.map((z) => ({ id: z.id, v: z.v })), vertreten: [], gelesenAm: "2026-12-13T08:00:00Z" });

const S = (tag, extra = {}) => ({ sid: `s-${tag}-erfunden`, baustelle: "Baustelle Nord · Gleis 3 (erfunden)", titel: "X1", tag, beginn: `${tag}T06:00:00.000Z`,
  autor: "Dispo (erfunden)", zeit: "2026-12-10T17:30:00.000Z", person: "Person A (erfunden)", ...extra });
const WELT = {
  jetzt: "2026-12-13T08:00:00.000Z", problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [S("2026-12-15")],
  kraftstoffOffen: 3, belegeFehlen: 1, maNichtPlanbar: 1, todosUeberfaellig: 2, todosBlockiert: 1,
  einweisungFehlt: [S("2026-12-14")], kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [],
  fahrtNachPlanaenderung: [], lohnIstAbweichung: [], lvAlarm: [], tauschOffen: [], lohnAbrechnungUngesehen: [], ketteSchritteWartend: [],
  dokumentAuffaelligkeiten: [], anforderungUeberfaelligKraftstoff: [], monatNichtAbschliessbar: [], nachweisLaeuftAb: [], pflichtVorEinsatz: [],
  lnUnterschriftFehlt: [], lnScanOhneZuordnung: [], lnZuordnungAbweichung: [], lnRuecklaufZuPruefen: [], lnKorrekturAngefordert: [],
  lnFreigabeOhneEmpfaenger: [], nkBewertungOffen: [], nkFristUeberschritten: [], nkWirksamkeitOffen: [], fahrzeugTuevLaeuftAb: [],
  fuehrerscheinLaeuftAb: [], berichtKritisch: [], bestandNiedrig: [], materialRueckgabeUeberfaellig: [],
};
const stand = verteilungStand();
const regeln = [...new Set(zieleDefinition(p).ziele.flatMap((z) => z.regeln))];
const kompass = { gelesen: true, aufgaben: entscheidungenFuer(p, WELT), stumm: [] };
const gibt = (regel) => katalogProfileFuerRegel(regel, stand) == null || katalogGibt(p, regel, stand);
const r = profilZieleVoll(p, kompass, { heute: "2026-12-13", katalogGibt: gibt, gesamt: regelkreisLesen(p, regeln, WELT),
  quellen: { vorschuss: [], ziele: [], befunde: [], lv_erschoepft: [] }, gewicht: null });
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-q4-profil={p}>
    <ProfilZieleVollAnsicht drole={p} r={r} onGehZu={() => {}} />
  </div></main></div>,
);
