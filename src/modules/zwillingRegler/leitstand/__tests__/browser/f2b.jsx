// ============================================================
//  Z1 · lot F2B (13.12.2026) — SCÈNE des onglets Glieder et Vergleich du Regler et de « Mein Regelkreis » (objectifs
//  mesurés par les sources F2B). DONNÉES INVENTÉES, aucun réseau.
//  ?s=glieder | vergleich | vergleich-erg | regelkreis-fuhrpark | regelkreis-master | glieder-leer | vergleich-fehler · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { ProfilZieleVollAnsicht } from "../../ProfilZieleVoll.jsx";
import { profilZieleVoll } from "../../ziele.js";
import { leitstandLeserSetzen } from "../../laden.js";
import { f2bSzeneSetzen } from "../../szeneF2b.js";
import { ReglerPanel } from "../../../etape7/ReglerSeite.jsx";

const q = new URLSearchParams(location.search);
const s = q.get("s") || "glieder";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_1213": "an", "zwilling:stundenkette_1213": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const block = (titel, tage, n, sid0, fn) => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: Array.from({ length: n }, (_, i) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: i === 0 ? "150" : fn }])) })),
});
const woche = (tag, monday) => ({ tag, monday, blocks: [block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], 5, `n${tag}`, "100"), block("Baustelle Süd · Weiche 12", [0, 1, 2], 3, `s${tag}`, "350"), block("Baustelle Ost · Brücke", [1, 2, 3, 4], 4, `o${tag}`, "150")] });
const heute = new Date().toISOString().slice(0, 10);
const mo = (() => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d; })();
const iso = (n) => { const d = new Date(mo); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const WEEKS = [woche("KW-a", iso(-7)), woche("KW-b", iso(0)), woche("KW-c", iso(7))];
const HIST = [];
const IST1 = [300, 320, 310, 330, 305, 315];
for (let w = 0; w < 6; w++) {
  const m = iso(-7 * (6 - w)); const b = IST1[w];
  HIST.push({ montag: m, glied: 1, stunden: b }, { montag: m, glied: 2, stunden: b * (0.9 + w * 0.01) }, { montag: m, glied: 3, stunden: b * (0.84 + w * 0.01) },
    { montag: m, glied: 4, stunden: b * 0.8 }, { montag: m, glied: 5, stunden: b * 0.74 }, { montag: m, glied: 6, stunden: b * 0.7 }, { montag: m, glied: 7, stunden: b * (0.62 + w * 0.01) });
}
const PROG = [];
for (let w = 2; w < 6; w++) { const m = iso(-7 * (6 - w)); PROG.push({ montag: m, glied: 1, stunden: 310 }, { montag: m, glied: 2, stunden: 300 }, { montag: m, glied: 3, stunden: 285 }); }
const DATEN = { weeks: WEEKS, lnState: {}, istState: {}, projekte: [], soll: { soll: [{ ziel: "glied:5", wert: 0.8, einheit: "anteil", art: "ersetzt" }], darf_regeln: true },
  historie: { zeilen: HIST, montag_heute: iso(0) }, fristen: [], quellen: {}, stand: new Date().toISOString() };
leitstandLeserSetzen(async () => (s === "glieder-leer" ? { ...DATEN, historie: { zeilen: [] } } : DATEN));
f2bSzeneSetzen({
  lernen: async () => (s === "glieder-leer" ? { prognose: [], ist: [], montag_heute: iso(0) } : { prognose: PROG, ist: HIST, montag_heute: iso(0) }),
  zusatz: s === "vergleich-fehler" ? { sd: null, verlauf: null, netz: null } : { sd: { mitarbeiter: [] }, verlauf: null, netz: { modelle: [{ id: "aufnahme", name: "Aufnahme", schritte: [{ nr: 1, titel: "Unterlagen", funktion_id: "verwaltung" }, { nr: 2, titel: "Einweisung", funktion_id: "qm" }] }], funktionen: [{ id: "verwaltung", name: "verwaltung" }, { id: "qm", name: "qm" }] } },
});
const FRISTEN = [{ art: "objektiv", element: "plan_bestaetigt", portee: "firma", portee_ref: "", wert: 3, einheit: "tage", herkunft: "leitung" }, { art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: 48, einheit: "stunden", herkunft: "leitung" }];
const REGLER = { ziele: [], matrix: [], fristen: FRISTEN.map((f, i) => ({ ...f, id: `f${i}`, aktiv: true })), szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true };
const porten = {
  lesen: async () => REGLER, fristSetzen: async () => ({}), speichern: async () => ({ id: "x" }),
  vorschau: async (art, e) => (s === "vergleich-fehler" ? { fehler: true, code: "" } : art === "vertretung"
    ? { abwesend: ["lnb"], heute: { ohne_empfaenger: 0, je_profil: { lnb: 111 } }, simuliert: { ohne_empfaenger: 4, je_profil: { lnb: 0 } } }
    : { art, zeilen: e.zeilen || [{ key: "schritte", heute: 0, simuliert: 7 }, { key: "ablaeufe", heute: 0, simuliert: 2 }], profile: { je_profil: { einsatzleiter: 34, fahrgemeinschaft: 18, unterkunft: 12, lnb: 9 }, zeilen: 61 } }),
};

function Szene() {
  if (s === "regelkreis-fuhrpark" || s === "regelkreis-master") {
    const fuhr = s === "regelkreis-fuhrpark";
    const r = profilZieleVoll(fuhr ? "fuhrpark" : "master", { gelesen: true, aufgaben: [], stumm: [] }, {
      heute, quellen: fuhr
        ? { schaden: { ereignisse: [{ id: "e1", typ: "panne", panneStatus: "gemeldet", schadenArt: "schaden", meldungAm: iso(-3) }, { id: "e2", typ: "panne", panneStatus: "erledigt" }] } }
        : { diagnose: [{ tag: iso(-1), ziel: "rpc:plan_lesen", sqlstate: "42501", n: 3 }, { tag: iso(-2), ziel: "rpc:plan_lesen", sqlstate: "42501", n: 2 }],
          schalter_fiche: { readFrom: { "zwilling:leitstand_voll_1213": "an", "banc:ohne_fiche_1213": "an" }, index: { keys: { "zwilling:leitstand_voll_1213": true } } } },
      gewicht: { gewicht: 0.08, soll_h: 40, verlust_h: 3 } });
    return <ProfilZieleVollAnsicht drole={fuhr ? "fuhrpark" : "master"} r={r} onGehZu={() => {}} />;
  }
  const tab = s.startsWith("vergleich") ? "vergleich" : "glieder";
  return <ReglerPanel seite start={REGLER} tabStart={tab} porten={porten} />;
}
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
