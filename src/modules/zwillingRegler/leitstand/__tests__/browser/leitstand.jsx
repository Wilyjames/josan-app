// ============================================================
//  Z1 · corrections après l'audit (13.12.2026) — SCÈNE du Leitstand complet, de « Mein Regelkreis » complet et du Regler
//  complet (captures). DONNÉES INVENTÉES, aucun réseau. ?s=leitstand | regelkreis | glieder | fristen | vergleich
//  · ?glied=N un maillon ouvert · ?z=vorwoche|woche|naechste · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { setDurchfuehrung } from "../../../../../lib/woche.js";
import { namensSchluessel } from "../../../../../lib/format.js";
import { LeitstandAnsicht } from "../../Leitstand.jsx";
import { ProfilZieleVollAnsicht } from "../../ProfilZieleVoll.jsx";
import { LeitstandPremiumAnsicht } from "../../../leitstandPremium/LeitstandPremium.jsx";
import { profilZieleVoll } from "../../ziele.js";
import { leitstandLeserSetzen } from "../../laden.js";
import { ReglerPanel } from "../../../etape7/ReglerSeite.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const Q5T7 = q.get("q5t7") === "1";   // t7 · Q5 (13.12) : ?q5t7=1 — zwilling:q5_t7_1213 allumée et douze semaines d'historique de plus (carte Monat · Soll-Kaskade · Monatsschleife)
const karte = { ...(Q5T7 ? { "zwilling:q5_t7_1213": "an" } : {}), "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an", "zwilling:regler_1213": "an", "zwilling:stundenkette_1213": "an", ...(q.get("premium") === "1" ? { "zwilling:leitstand_premium_1213": "an" } : {}), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}), ...(q.get("q6") === "1" ? { "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" } : {}), ...(q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {}), ...(q.get("mess") === "1" ? { "zwilling:messung_alles_1213": "an" } : {}) };   // ?q2=1 : Q2 ligne 80 (une semaine quelconque rejouée) ; ?mess=1 : MESURE ligne 53
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const block = (tag, titel, tage, n, sid0, fn = "150") => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: Array.from({ length: n }, (_, i) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: i === 0 ? "150" : fn }])) })),
});
const woche = (tag, monday) => ({ tag, monday, blocks: [block(tag, "Baustelle Nord · Gleis 3", [0, 1, 2, 3], 4, `n${tag}`, "100"), block(tag, "Baustelle Süd · Weiche 12", [0, 1, 2], 3, `s${tag}`, "100")] });
const VOR = woche("KW49-erfunden", "2026-11-30"), DIESE = woche("KW50-erfunden", "2026-12-07"), NAECHSTE = woche("KW51-erfunden", "2026-12-14");
const D = {};
const konstat = (wt, sid0, bi, n, tage) => { for (let i = 0; i < n; i++) { const k = `${wt}_${namensSchluessel(`Person ${sid0}${i} (erfunden)`)}`; D[k] ||= { schichten: {} }; for (const t of tage) D[k].schichten[`b${bi}:t${t}:p${i}`] = { st: "durchgefuehrt" }; } };
konstat("KW50-erfunden", "nKW50-erfunden", 0, 4, [0, 1, 2]); konstat("KW50-erfunden", "sKW50-erfunden", 1, 3, [0]);
konstat("KW49-erfunden", "nKW49-erfunden", 0, 4, [0, 1, 2, 3]); konstat("KW49-erfunden", "sKW49-erfunden", 1, 3, [0, 1, 2]);
setDurchfuehrung(D);
const LN = {}; for (const wt of ["KW49-erfunden", "KW50-erfunden"]) { LN[`${wt}|0|0`] = { st: "akzeptiert" }; LN[`${wt}|0|1`] = { st: "unterschrieben" }; LN[`${wt}|1|0`] = { st: "akzeptiert" }; }
const IST = {}; for (const wt of ["KW49-erfunden", "KW50-erfunden"]) for (let p = 0; p < 4; p++) IST[`${wt}_0_0_${p}`] = { st: "ok" };
const PROJEKT = { id: "p-nord", titel: "Projekt Nord (erfunden)", baustellen: ["Baustelle Nord · Gleis 3"], nachtragModell: true, zeitraum: { von: "2026-11-30", bis: "2027-01-29" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 1700 }, { nr: "01.02.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungspersonal", mengeLV: 2000 }],
    abrufe: [{ datum: "2026-12-04", mengen: { "01.01.0010": 30, "01.02.0010": 60 } }, { datum: "2026-12-09", mengen: { "01.01.0010": 18, "01.02.0010": 30 } }] }] };
const HIST = []; for (let w = 0; w < 6; w++) { const d = new Date(Date.UTC(2026, 9, 26 + w * 7)).toISOString().slice(0, 10); HIST.push({ montag: d, glied: 1, stunden: 300 }, { montag: d, glied: 2, stunden: 296 }, { montag: d, glied: 3, stunden: 290 - w }, { montag: d, glied: 4, stunden: 282 }, { montag: d, glied: 5, stunden: 240 }, { montag: d, glied: 6, stunden: 230 }); }
if (Q5T7) for (let w = 12; w >= 1; w--) { const d = new Date(Date.UTC(2026, 9, 26 - w * 7)).toISOString().slice(0, 10); const b = 280 + (w % 3) * 10; HIST.unshift({ montag: d, glied: 1, stunden: b }, { montag: d, glied: 2, stunden: b - 4 }, { montag: d, glied: 3, stunden: b - 12 - (w % 4) }, { montag: d, glied: 4, stunden: b - 20 }, { montag: d, glied: 5, stunden: Math.round(b * (0.74 + (w % 5) * 0.01)) }, { montag: d, glied: 6, stunden: Math.round(b * 0.72) }); }
if (Q5T7) HIST.sort((a, b) => (a.montag < b.montag ? -1 : a.montag > b.montag ? 1 : a.glied - b.glied));
if (q.get("nie") === "1") for (const d of ["2026-10-12", "2026-10-19"]) HIST.unshift({ montag: d, glied: 1, stunden: 300 }, { montag: d, glied: 2, stunden: 296 }, { montag: d, glied: 3, stunden: 290 }, { montag: d, glied: 4, stunden: 282 }, { montag: d, glied: 5, stunden: 240 }, { montag: d, glied: 6, stunden: 230 });   // ?nie=1 : Q2 ligne 63, huit semaines « nie erreicht » (maillon 5 : 80 % pour un Soll de 90 %)
if (q.get("wer") === "1") HIST.forEach((z) => Object.assign(z, { geschrieben_am: "2026-11-30T07:14:00Z", durch_profil: "chefin", in_vertretung: [] }));   // ?wer=1 : Q2 ligne 80, « par qui, quand » (20261213730200)
const FRISTEN = [{ art: "objektiv", element: "entscheidung_2t", portee: "firma", portee_ref: "", wert: 3, einheit: "werktage", herkunft: "leitung" }, { art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: 96, einheit: "stunden", herkunft: "leitung" }];
const DATEN = { weeks: [...(q.get("q2") === "1" ? [woche("KW48-erfunden", "2026-11-23")] : []), VOR, DIESE, NAECHSTE], lnState: LN, istState: IST, projekte: [PROJEKT], soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-11-27T09:12:00Z" }], darf_regeln: true }, historie: { zeilen: HIST }, fristen: FRISTEN,
  quellen: { vorschuss: [{ id: "v1", typ: "vorschuss", status: "offen", createdAt: "2026-12-08T09:00:00Z" }, { id: "v2", typ: "vorschuss", status: "offen", createdAt: "2026-12-10T09:00:00Z" }] }, stand: new Date(Date.now() - 12 * 60000).toISOString() };
// ?mess=1 (MESURE ligne 53) : ni LN ni Ist-Zeit lus — les maillons 5 et 6 reçoivent l'estimation de l'observateur
// (historique), marquée « geschätzt » ; le maillon 4 reste mesuré (Durchführung constatée).
if (q.get("mess") === "1") { DATEN.lnState = null; DATEN.istState = null; }
// ?einheit=1 (MESURE ligne 49, + points de la ligne 44 repris de HF1) : clés messung + fix:stundenkette_wahrheit_1213 et les
// magasins du constat (comme la Kette der Stunde) — offen n'est pas une perte ; le héros ne dit pas « 100 % » tant que c'est offen.
if (q.get("einheit") === "1") { Object.assign(karte, { "zwilling:messung_alles_1213": "an", "fix:stundenkette_wahrheit_1213": "an" }); _readFromFuerBank(karte); DATEN.wahr = { durch: D, ist: null, anwesen: null }; }
leitstandLeserSetzen(async () => DATEN);
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "s-nKW50-erfunden-1", aktion: { view: "durchfuehrung" }, verantwortlich: "qm", stand: "2026-12-06" },
  { id: "f2", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", baustelle: "Baustelle Süd · Weiche 12", tag: "2026-12-09", aktion: { view: "unbest" }, verantwortlich: "einsatzleiter", stand: "2026-12-09" },
  { id: "f3", regel: "unterkunft_fehlt", text: "Unterkunft fehlt", aktion: { view: "unterkunft" } },
  { id: "f4", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 3 },
  { id: "f5", regel: "lv_alarm", text: "LV-Hülle fast erschöpft", aktion: { view: "projekte" } },
];
const REGLER = { ziele: [], matrix: [], fristen: FRISTEN.map((f, i) => ({ ...f, id: `f${i}`, aktiv: true })), szenarien: [{ id: "sz1", titel: "Abwesend: Lohnbuchhaltung", art: "vertretung", modus: "training", ergebnis: { abwesend: ["lohn"], heute: { ohne_empfaenger: 0, je_profil: { lohn: 190, verwaltung: 148 } }, simuliert: { ohne_empfaenger: 12, je_profil: { lohn: 0, verwaltung: 326 } } }, erstellt_am: "2026-12-12T09:00:00Z", meins: true }], verlauf: [], darf_regeln: true, darf_autonomie: true };
const porten = { lesen: async () => REGLER, fristSetzen: async () => ({}), vorschau: async () => ({ abwesend: ["lnb"], heute: { ohne_empfaenger: 0, je_profil: { lnb: 111 } }, simuliert: { ohne_empfaenger: 4, je_profil: { lnb: 0 } } }) };

function Szene() {
  const s = q.get("s") || "leitstand";
  if (s === "regelkreis") {
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [
      { id: "a1", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", baustelle: "Baustelle Süd · Weiche 12", tag: "2026-12-09", aktion: { view: "unbest" } },
      { id: "a2", regel: "abwesenheit_offen", text: "Abwesenheit ungeklärt", stand: "2026-12-13", aktion: { view: "abwesenheiten" } },
      { id: "a3", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "s-nKW50-erfunden-1", aktion: { view: "durchfuehrung" } }], stumm: [] },
    { heute: "2026-12-13", fristen: FRISTEN, gewicht: { gewicht: 0.42, soll_h: 512, verlust_h: 21 } });
    return <ProfilZieleVollAnsicht drole="einsatzleiter" r={r} onGehZu={() => {}} />;
  }
  if (s === "glieder" || s === "fristen" || s === "vergleich") return <ReglerPanel seite start={REGLER} tabStart={s} porten={porten} />;
  if (q.get("montiert") === "1") return <LeitstandMontiert faelle={FAELLE} heute="2026-12-10" darf onGehZu={() => {}} />;   // ?montiert=1 : l'export par défaut, comme dans Lage (le choix des clés y est fait)
  const Ansicht = q.get("premium") === "1" ? LeitstandPremiumAnsicht : LeitstandAnsicht;   // ?premium=1 : zwilling:leitstand_premium_1213
  return <Ansicht daten={DATEN} faelle={FAELLE} heute="2026-12-10" darf zeitraumStart={q.get("z") || "woche"} offenStart={q.get("glied") ? Number(q.get("glied")) : null} onGehZu={() => {}} porten={{ autonomieMelden: async () => ({}), sollSetzen: async () => ({}) }} />;
}
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
import LeitstandMontiert from "../../Leitstand.jsx";   // Z1 HF3 : ?montiert=1
