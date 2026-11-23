// R9 n°1064 (M8.h2) — banc local : RechteMatrix + ModuleJeProfil servis par un FAUX Supabase (catalogue et
// role_permissions réels de staging, lus par M8 et posés au bus). Rien ne sort : le faux compte chaque appel.
import { createElement as h } from "react"; import { createRoot } from "react-dom/client"; import { flushSync } from "react-dom";
import { css } from "/src/styles.js"; import { tt } from "/src/i18n.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { rechteLaden } from "/src/lib/rechte.js"; import { rechteVonRolle, modusVon } from "/src/lib/rechteModule.js";
import RechteMatrix from "/src/modules/rechte/RechteMatrix.jsx"; import ModuleJeProfil from "/src/modules/rechte/ModuleJeProfil.jsx";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
function fakeSupabase({ katalog, perms, katalogVerzug = 0, rpcVerzug = 1200, name = "sb" }) {
  const log = []; const imFlug = new Map(); let maxGleichzeitig = {};
  const tabelle = (t) => (t === "rechte_katalog" ? katalog : t === "role_permissions" ? perms : []);
  const from = (t) => { const st = { t, cols: null, range: null, ins: null, orders: [] };
    const b = { select(c) { st.cols = c; return b; }, order(c) { st.orders.push(c); return b; }, range(a, z) { st.range = [a, z]; return b; }, in(c, v) { st.ins = [c, v]; return b; }, eq() { return b; },
      then(ok, ko) { log.push({ art: "from", t, range: st.range }); let d = tabelle(t).slice();
        if (st.ins) d = d.filter((z) => st.ins[1].includes(z[st.ins[0]]));
        if (st.orders.length) d.sort((x, y) => st.orders.map((o) => String(x[o]).localeCompare(String(y[o]))).find((v) => v) || 0);
        if (st.range) d = d.slice(st.range[0], st.range[1] + 1);
        const verzug = t === "rechte_katalog" ? katalogVerzug : 0;
        return warte(verzug).then(() => ({ data: d, error: null })).then(ok, ko); } };
    return b; };
  const rpc = async (fn, args) => {
    const e = { art: "rpc", fn, args, t0: performance.now() }; log.push(e);
    if (fn === "rechte_setzen") {
      for (const a of args.p_aenderungen || []) { const n = (imFlug.get(a.recht) || 0) + 1; imFlug.set(a.recht, n); maxGleichzeitig[a.recht] = Math.max(maxGleichzeitig[a.recht] || 0, n); }
      await warte(rpcVerzug);
      for (const a of args.p_aenderungen || []) { imFlug.set(a.recht, imFlug.get(a.recht) - 1);
        const i = perms.findIndex((z) => z.rolle === a.rolle && z.permission === a.recht);
        if (a.an && i < 0) perms.push({ rolle: a.rolle, permission: a.recht }); if (!a.an && i >= 0) perms.splice(i, 1); }
      return { data: null, error: null };
    }
    if (fn === "module_setzen") return { data: null, error: null };
    return { data: null, error: null };
  };
  return { name, from, rpc, log, maxGleichzeitig: () => maxGleichzeitig, auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } };
}

let root = null;
window.__R9 = {
  async start({ karte, katalog, perms, rolleStart = "teamleiter", modul = false, katalogVerzug = 0 }) {
    _readFromFuerBank(karte);
    const sb = fakeSupabase({ katalog, perms: perms.map((z) => ({ ...z })), katalogVerzug });
    await rechteLaden(sb);                         // la table des droits, comme après la connexion
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root = createRoot(document.getElementById("root"));
    const kind = modul ? h(ModuleJeProfil, { supabase: sb, tt, toast: () => {}, rolleStart }) : h(RechteMatrix, { supabase: sb, tt, toast: () => {}, rolleStart });
    flushSync(() => root.render(h("div", { className: "sec" }, h("div", { className: "sec-b" }, kind))));
    window.__SB = sb; return true;
  },
  // (e) : client ancien lent, puis client neuf (prop supabase changée, écran monté)
  async altNeu({ karte, katalog, perms }) {
    _readFromFuerBank(karte);
    const alt = fakeSupabase({ katalog: katalog.slice(0, 5).map((e) => ({ ...e, label: "ALT " + e.label })), perms: perms.map((z) => ({ ...z })), katalogVerzug: 2500, name: "alt" });
    const neu = fakeSupabase({ katalog, perms: perms.map((z) => ({ ...z })), name: "neu" });
    await rechteLaden(neu);
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root = createRoot(document.getElementById("root"));
    const zeig = (sb) => flushSync(() => root.render(h("div", { className: "sec" }, h("div", { className: "sec-b" }, h(RechteMatrix, { supabase: sb, tt, toast: () => {}, rolleStart: "teamleiter" })))));
    zeig(alt); await warte(300); zeig(neu); await warte(800);
    const vorher = document.querySelectorAll("input[type=checkbox][data-anker^='recht.']").length;
    await warte(2600);
    const nachher = document.querySelectorAll("input[type=checkbox][data-anker^='recht.']").length;
    return { zeilenMitNeuemKlient: vorher, zeilenNachSpaeterAntwortDesAlten: nachher, altLabelsSichtbar: [...document.querySelectorAll("b")].filter((b) => b.textContent.startsWith("ALT ")).length };
  },
  ist(rolle, ansicht) { return modusVon(ansicht, rechteVonRolle(rolle)); },
};
window.__R9_BEREIT = true;
