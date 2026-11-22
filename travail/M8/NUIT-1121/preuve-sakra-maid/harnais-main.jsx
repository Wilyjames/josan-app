// PREUVE LOCALE ma:sakra_maid_1121 (22.11) — NON VERSÉE. Le vrai portail <MA> d'App.jsx (exporté l.6933), qui monte
// MaPlan → <Plan> (MQ2.plan) et, sur Heute, MaGrosseWarnung + LageMitarbeiter. Monde INVENTÉ, clés posées EN MÉMOIRE
// (_readFromFuerBank), aucune requête réseau. Paramètres : ?fall=homo|umben&an=1|0&sess=A|B|R&viewas=0|1
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../src/styles.js";
import { _readFromFuerBank } from "../src/data/backendFlag.js";
import { wKey, sKey } from "../src/modules/bestaetigung/logic.js";
import { weekEinsaetze, schnappschuss, setBestaetigungsTor } from "../src/lib/woche.js";
import { setDemo, MEM } from "../src/lib/storage.js";
import { CONF2_KEY } from "../src/modules/bestaetigung/repository.js";
import { MA } from "../src/legacy/App.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("an") === "1", FALL = q.get("fall") || "homo", SESS = q.get("sess") || "B", VIEWAS = q.get("viewas") === "1";
// prod (docs/schalter/stammdaten-umbenennen-plan-nachziehen.md : « mae:client = an comme au staging et en prod »)
// ?rest=1 : en plus ma:homonym_rest_maid_1121 = an (mesure complémentaire « deux clés »)
_readFromFuerBank({ "mae:client": "an", ...(AN ? { "ma:sakra_maid_1121": "an" } : {}), ...(q.get("rest") === "1" ? { "ma:homonym_rest_maid_1121": "an" } : {}), ...(q.get("mh") === "1" ? { "maheute:homonym_maid_1121": "an" } : {}) });   // ?mh=1 : troisième clé (Heute), mesure témoin
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
document.body.style.margin = "0";

const TAG = "23.11-29.11.26", MONTAG = new Date(2026, 10, 23).toISOString(), AM = "2026-11-20T08:00:00.000Z";
const GLEICH = "Testa Gleich", ALT = "Testa Altname", NEU = "Testa Neuname", KOLL = "Kollege Erfunden";
const leer = () => ({});
function kasten(titel, d, pers) {
  const days = Array.from({ length: 7 }, (_, i) => ({ sid: `sid-sakra-${i}`, uhrzeit: i === d ? "07:00-12:00" : "", kunde: i === d ? "Kunde Erfunden" : "" }));
  const titles = Array.from({ length: 7 }, (_, i) => (i === d ? titel : ""));
  return { titles, days, pers: pers.map((pd) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? pd : leer())) })) };
}
// Lundi 23.11, 07:00–12:00 ; la sonde fixe l'horloge à 14:00 (Schicht finie, même jour).
const HOMO = { block: kasten("Baustelle Erfunden-Süd", 0, [
    { gemeldet: GLEICH, abgerechnet: "", maId: "ma-a", funktion: "150 SA", auto: "" },
    { gemeldet: GLEICH, abgerechnet: "", maId: "ma-b", funktion: "100 SI", auto: "" },
    { gemeldet: KOLL, abgerechnet: "", maId: "ma-k", funktion: "100 SI", auto: "" }]),
  ma: [{ id: "ma-a", name: GLEICH }, { id: "ma-b", name: GLEICH }, { id: "ma-k", name: KOLL }], namen: [GLEICH, KOLL] };
const UMBEN = { block: kasten("Baustelle Erfunden-Süd", 0, [
    { gemeldet: ALT, abgerechnet: "", maId: "ma-r", funktion: "150 SA", auto: "" },
    { gemeldet: KOLL, abgerechnet: "", maId: "ma-k", funktion: "100 SI", auto: "" }]),
  ma: [{ id: "ma-r", name: NEU }, { id: "ma-k", name: KOLL }], namen: [ALT, NEU, KOLL] };
// Renommée SANS maId : la case Sakra à l'ancien nom n'a pas de maId (case posée hors namensPatch), la fiche ma-r est renommée.
const UMBEN_OHNE = { block: kasten("Baustelle Erfunden-Süd", 0, [
    { gemeldet: ALT, abgerechnet: "", maId: "", funktion: "150 SA", auto: "" },
    { gemeldet: KOLL, abgerechnet: "", maId: "ma-k", funktion: "100 SI", auto: "" }]),
  ma: [{ id: "ma-r", name: NEU }, { id: "ma-k", name: KOLL }], namen: [ALT, NEU, KOLL] };
const W = FALL === "umben" ? UMBEN : FALL === "umbenohne" ? UMBEN_OHNE : HOMO;
// setupOk : la fiche a déjà passé le premier login (FirstLogin, App.jsx l.21869, ne recouvre pas l écran)
const weltRoh = { weeks: [{ tag: TAG, monday: MONTAG, blocks: [W.block] }], stammdaten: { mitarbeiter: W.ma.map((m) => ({ ...m, setupOk: true })) } };
const waState = Object.fromEntries(W.namen.map((n) => [wKey(TAG, n), AM]));
// Le magasin en MÉMOIRE (mode DEMO d'App : « tout se passe en mémoire — aucune lecture/écriture vers Supabase ») ;
// toutes les Schichten de la semaine sont CONFIRMÉES (state:conf2), sinon la porte (woche.js TOR) les rend
// « nicht_bestaetigt » et aucun LN n'est demandé.
setDemo(true);
const conf2 = {};
for (const e of weekEinsaetze(weltRoh.weeks[0])) { const k = wKey(TAG, e.name); conf2[k] = conf2[k] || { ts: AM, schichten: {} }; conf2[k].schichten[sKey(e)] = { st: "bestaetigt", ts: AM, snap: schnappschuss(e, MONTAG) }; }
MEM[CONF2_KEY] = conf2; setBestaetigungsTor({ conf: {}, conf2 });
const SESSION = { A: { name: GLEICH, maId: "ma-a" }, B: { name: GLEICH, maId: "ma-b" }, R: { name: NEU, maId: "ma-r" } }[SESS];
window.__fall = { FALL, AN, SESS, VIEWAS, session: SESSION }; window.__welt = { ...weltRoh, __name: SESSION.name };

const noop = () => {}, anoop = async () => {};
function Wurzel() {
  const [wi, setWi] = useState(0);
  const [lnState, setLnState] = useState({}); const [ist, setIst] = useState({}); const [psaq, setPsaq] = useState({});
  const [anwesen, setAnwesen] = useState({}); const [msgs, setMsgs] = useState([]); const [conf, setConf] = useState({});
  const [ui, setUi] = useState({}); const [verf, setVerf] = useState({}); const [antraege, setAntraege] = useState([]); const [qualis, setQualis] = useState({});
  const p = { data: weltRoh, name: SESSION.name, wi, setWi, updateWeek: noop, antraege, setAntraege, hinweise: {}, setHinweise: noop, conf, setConf,
    waState, setWaState: noop, msgs, setMsgs, lohn: {}, setLohn: noop, toast: noop, onHome: noop, onTutorial: noop, qualis, setQualis,
    lnState, setLnState, ist, setIst, psaq, setPsaq, anwesen, setAnwesen, mutiereAnwesen: anoop, verf, setVerf, ui, setUi, setUiWieImHaus: noop,
    setStammdaten: noop, mutiereStammdaten: null, durchfuehrung: {}, conf2, befund: null, onProfilwahl: null };
  if (VIEWAS) Object.assign(p, { viewAs: true });
  else Object.assign(p, { kontoId: "konto-" + SESSION.maId, konto: { id: "konto-" + SESSION.maId, mitarbeiter_id: SESSION.maId }, maId: SESSION.maId });
  return h(MA, p);
}
createRoot(document.getElementById("root")).render(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, h("div", { className: "maapp" }, h(Wurzel))));
