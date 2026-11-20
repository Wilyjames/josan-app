// ============================================================
//  HF 20.11 · la scène Chromium des bancs (et des captures) : les VRAIS composants
//  (KontingentMarke + KontingentPanel, PlanungNachVertrag) assemblés par rolldown
//  (outil mod-gemeinsam-1111/_chromium.js), posés dans Chromium avec la VRAIE
//  feuille. Monde inventé, DATES RELATIVES (la semaine d'aujourd'hui). Aucun réseau
//  (toute requête http est coupée) : la Freigabe et les réglages passent par des
//  serveurs en mémoire posés par la scène.
//  `window.__param` : { modus: "marke"|"schirm"|"sperre", drole, karte, toleranzStand, sperreStand }.
// ============================================================
export const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import KontingentMarke from "src/modules/einsatzsteuerung/components/KontingentMarke.jsx";
import PlanungNachVertrag from "src/modules/stammdaten/PlanungNachVertrag.jsx";
import { kontingentFuerName, kontingentZelle } from "src/lib/planung/vertragsKontingent.js";
import { _durchgehendFuerBank } from "src/lib/planung/kontingentDurchgehend.js";
import { emptyBlock, weekAuslastung } from "src/lib/woche.js";
import { weekTagFor } from "src/lib/dates.js";

const P = window.__param || {};
schalterLeserSetzen(() => P.karte || {});
const heute = new Date();
const MONTAG = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const TAG = weekTagFor(MONTAG);
const ab = new Date(MONTAG.getFullYear() - 1, 0, 1);
const AB = ab.getFullYear() + "-01-01";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(stunden, namen) {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  b.pers = [0, 1].map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: (z === 0 && namen[d]) || "" } : leer())) }));
  return b;
}
const ANNA = "Anna Beispiel", BEN = "Ben Muster", CARLA = "Carla Probe", DORA = "Dora Vorlage", EMIL = "Emil Platzhalter";
const SD = { mitarbeiter: [
    { id: "ma-1", name: ANNA, aktiv: true, vertrag: "geringfuegig_40" }, { id: "ma-2", name: BEN, aktiv: true },
    { id: "ma-3", name: CARLA, aktiv: true }, { id: "ma-4", name: DORA, aktiv: true, planKontingentH: 12 }, { id: "ma-5", name: EMIL, aktiv: true }],
  vertragsWochenstunden: { "ma-2": [{ ab: AB, stunden: 10 }], "ma-3": [{ ab: AB, stunden: 20 }] } };
const WEEK = { tag: TAG, monday: MONTAG.toISOString(), blocks: [
  kasten({ 0: "07:00-13:00", 1: "07:00-13:00" }, { 0: BEN, 1: BEN }),          // Ben : 12 h / 10 h = +20 % (über)
  kasten({ 0: "07:00-12:00", 1: "07:00-12:00", 2: "07:00-13:00", 3: "07:00-12:00" }, { 0: CARLA, 1: CARLA, 2: CARLA, 3: CARLA }),   // Carla : 21 h / 20 h (Toleranz)
  kasten({ 2: "07:00-11:00" }, { 2: EMIL }),                                   // Emil : sans contrat
  kasten({ 3: "07:00-11:00", 4: "07:00-11:00" }, { 3: DORA, 4: DORA }),        // Dora : 8 h / 12 h (Plan)
] };
const zeilen = [];
let n = 0;
_durchgehendFuerBank({ sd: SD,
  lesen: async (w) => zeilen.filter((z) => w.includes(z.woche) && !z.weg),
  setzen: async (f) => { n += 1; const z = { id: n, woche: f.woche, ma_ref: f.maRef, name: f.name, von_name: f.von, angelegt_am: new Date().toISOString() }; zeilen.push(z); return z; },
  zuruecknehmen: async (f) => { const z = zeilen.find((x) => x.woche === f.woche && x.ma_ref === f.maRef && !x.weg); if (z) z.weg = true; return { zurueckgenommen: !!z }; } });
if (P.freigabeVorab) zeilen.push({ id: 99, woche: TAG, ma_ref: "ma-2", name: BEN, von_name: "Einsatzleitung Muster", angelegt_am: new Date(MONTAG.getTime() + 9 * 3600000).toISOString() });
window.__zeilen = zeilen;
const toasts = [];
function Buehne() {
  const [t, setT] = useState([]);
  const toast = (msg, type) => { toasts.push({ msg, type }); window.__toasts = toasts; setT([...toasts]); };
  const ausl = weekAuslastung(WEEK);
  if (P.modus === "marke") {
    const namen = [BEN, CARLA, EMIL];
    return <div className="dispo-plan" style={{ padding: 16 }}><table className="tbl"><tbody>{namen.map((nm) => {
      const u = kontingentFuerName({ week: WEEK, sd: SD, name: nm, auslastung: ausl });
      return <tr key={nm}><td>{nm} <KontingentMarke urteil={u} voll={false} kontext={P.ohneKontext ? null : { name: nm, week: WEEK, sd: SD, drole: P.drole, toast, vonName: "Einsatzleitung Muster", oeffnen: () => { window.__geoeffnet = (window.__geoeffnet || 0) + 1; } }} /></td></tr>; })}</tbody></table>
      <div className="toasts" role="status">{t.map((x, i) => <div key={i} className={"toast " + x.type}>{x.msg}</div>)}</div></div>;
  }
  if (P.modus === "sperre") {
    const z = kontingentZelle({ week: WEEK, bi: 2, pi: 1, d: 2, feld: "gemeldet", wert: BEN, sd: SD, drole: P.drole, recht: () => false });
    return <div style={{ padding: 16 }}><p className="hint">Wochenplan · {TAG}</p><div className="toasts" role="status"><div className="toast err" data-testid="sperre-toast">{z.text}</div></div></div>;
  }
  return <section className="sec" data-anker="stammdaten.planung_nach_vertrag"><div className="sec-h"><span className="sec-n">⚖</span><span className="sec-t">Planung nach Vertrag</span></div>
    <div className="sec-sub">Wochenkontingent nach Vertrag: Sperre, Toleranz, Freigaben je Woche und das Wochenkontingent ohne Vertrag. Nur Planung, nie Lohn.</div>
    <div className="sec-b"><PlanungNachVertrag sd={SD} weeks={[WEEK]} drole={P.drole} toast={toast} vonName="Geschäftsführung Muster" offen={P.offen !== false}
      mutiere={async (mu) => { const n = mu(SD); window.__mutiert = (window.__mutiert || []).concat([n]); return n; }} anfang={{ sperre: !!P.sperreStand, toleranz: P.toleranzStand == null ? 15 : P.toleranzStand }}
      lesen={async () => { window.__frisch = (window.__frisch || 0) + 1; return P.frischAnders ? { sperre: !P.sperreStand, toleranz: 15 } : { sperre: !!P.sperreStand, toleranz: P.toleranzStand == null ? 15 : P.toleranzStand }; }}
      setzen={async (feld, wert) => { window.__gesetzt = (window.__gesetzt || []).concat([[feld, wert]]); return { ok: true }; }}
      freigabenLesen={async (w) => { window.__lesen = (window.__lesen || 0) + 1; return zeilen.filter((z) => w.includes(z.woche) && !z.weg); }} /></div></section>;
}
createRoot(document.getElementById("wurzel")).render(<Buehne />);
`;
export const mitParam = (skript, p) => `window.__param = ${JSON.stringify(p)};\n${skript}`;
