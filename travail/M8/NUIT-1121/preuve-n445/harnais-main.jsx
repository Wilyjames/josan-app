// PREUVE LOCALE n°445 (M8, 22.11) — NON VERSÉE. Le vrai <Plan> de la tête, monde INVENTÉ (celui des bancs du lot), clé posée
// en mémoire (schichtSchutzSetzen), aucune requête réseau. Paramètres : ?an=1|0&ziel=mo|di|none&ist=0|1
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../src/styles.js";
import { Plan } from "../src/modules/maDesign2/plan/Plan.jsx";
import { weltFuerMa } from "../src/modules/einsatzsteuerung/planSenden.js";
import { kopieStempeln } from "../src/lib/planKopie.js";
import { weekEinsaetze, schnappschuss } from "../src/lib/woche.js";
import { geplanteSchicht } from "../src/lib/woche.js";
import { gleicherName } from "../src/lib/format.js";
import { wKey, sKey, wochenStatus, neueSeitBestaetigung } from "../src/modules/bestaetigung/logic.js";
import { wochenplanListe } from "../src/modules/bestaetigung/wochenplanBestaetigen.js";
import { schichtSchutzSetzen } from "../src/lib/planung/bestaetigteSchichtSchutz.js";

const q = new URLSearchParams(location.search);
schichtSchutzSetzen(q.get("an") === "1");
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
document.body.style.margin = "0";

const ICH = "Testa Eins", ANDERER = "Testo Zwei", TAG = "23.11-29.11.26", MONTAG = new Date(2026, 10, 23).toISOString();
const AM = "2026-11-20T08:00:00.000Z";
const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
// Mo 23.11 08:00–12:00 et Di 24.11 08:00–12:00 ; p0 l'autre, p1 lui (les deux jours).
function gesendet() {
  const week = { tag: TAG, monday: MONTAG, blocks: [{ titles: ["BST-TEST-KONTINGENT", "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ sid: `sid-test-${d}`, uhrzeit: d <= 1 ? "08:00-12:00" : "" })),
    pers: [{ perDay: [zelle(ANDERER), zelle(ANDERER), leer(), leer(), leer(), leer(), leer()] },
           { perDay: [zelle(ICH), q.get("welt") === "eins" ? leer() : zelle(ICH), leer(), leer(), leer(), leer(), leer()] }] }] };
  return kopieStempeln(week, [ICH, ANDERER], AM);
}
// Retiré du LUNDI seulement, sans renvoi ; le mardi reste (Schicht confirmée normale, cas iii).
function ohneIhnMontag(w) { const b = w.blocks[0]; return { ...w, blocks: [{ ...b, pers: b.pers.map((p, pi) => (pi === 1 ? { perDay: p.perDay.map((c, d) => (d === 0 ? leer() : c)) } : p)) }] }; }
const wa = { [wKey(TAG, ICH)]: AM, [wKey(TAG, ANDERER)]: AM };
const schichten = {}; for (const e of weekEinsaetze(gesendet()).filter((x) => gleicherName(x.name, ICH))) schichten[sKey(e)] = { st: "bestaetigt", ts: AM, snap: schnappschuss(e, MONTAG) };
const conf2 = { [wKey(TAG, ICH)]: { ts: AM, schichten } };
// ?heute= : le monde calculé ce jour-là, l'app restée ouverte après minuit (comme le banc amFolgetag).
const heute = q.get("heute") || new Date().toISOString().slice(0, 10);
const week = weltFuerMa({ weeks: [ohneIhnMontag(gesendet())] }, ICH, wa, heute).weeks[0];
const all = weekEinsaetze(week), eins = all.filter((e) => gleicherName(e.name, ICH));
const map = wochenStatus(week, {}, conf2);
const best = { conf2, statusVon: (e) => map.get(e.id) || { st: "offen" }, neueSeit: () => neueSeitBestaetigung(week, ICH, conf2, map), faellige: wochenplanListe(week, ICH, map, { conf2 }).faellige };
const mo = eins.find((e) => e.tag === 0), di = eins.find((e) => e.tag === 1);
const ist = q.get("ist") === "1" && mo ? { [mo.id]: { von: "08:00", bis: "12:00", st: "offen" } } : {};
const total = eins.filter((e) => geplanteSchicht(e)).reduce((s, e) => s + (e.net || 0), 0);
const z = q.get("ziel") === "mo" ? mo : q.get("ziel") === "di" ? di : null;
window.__fall = { eins: eins.map((e) => ({ tag: e.tag, sKey: sKey(e), nurLesen: (week.nurLesenIds || []).includes(e.id) })) };
const k = { data: { weeks: [week], stammdaten: {} }, name: ICH, me: { id: "t-ma-1", name: ICH }, week, wi: 0, abs: new Map(), toast: () => {},
  nurLesen: false, wocheFreigegeben: true, eins, all, best, bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {},
  antworte: () => {}, wocheOk: () => {}, total, notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {},
  schichtZiel: z ? { block: z.block, tag: z.tag, t: 1 } : null, ist, lnState: {}, setLnState: () => {}, setLnForm: () => {},
  anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
createRoot(document.getElementById("root")).render(createElement(QueryClientProvider, { client: new QueryClient() }, createElement("div", { className: "maapp" }, createElement(Plan, { k }))));
