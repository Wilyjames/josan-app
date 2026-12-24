// Lexoffice SIMULÉ, en mémoire : le vrai index.ts + kern.js de l'app, la base PGlite du banc, un faux Lexware. Aucun appel réseau, aucune vraie clé.
import { pathToFileURL } from "node:url"; import path from "node:path"; import fs from "node:fs"; import { createRequire } from "node:module";
export async function lexsim(arbre, bank, PgRest) {
  const { rolldown } = await import(pathToFileURL(createRequire(path.join(arbre, "package.json")).resolve("rolldown")).href);
  const b = await rolldown({ input: path.join(arbre, "supabase/functions/lexoffice-tankbeleg/index.ts"), plugins: [{ name: "shim", resolveId: (i) => (i.startsWith("npm:@supabase") ? "\0sb" : null), load: (i) => (i === "\0sb" ? "export const createClient = (...a) => globalThis.__simClient(...a);" : null) }] });
  const { output } = await b.generate({ format: "esm" }); const datei = path.join(process.env.BANK_TMP, `edge-${process.pid}.mjs`);
  fs.writeFileSync(datei, "const fetch = (...a) => globalThis.__simFetch(...a); const Deno = globalThis.__simDeno;\n" + output[0].code);
  const DIENST = "dienst-sim", rest = new PgRest(bank.db, bank.nutzer), json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { "content-type": "application/json" } });
  const sim = { modus: "normal", belege: [], posts: 0, dateien: 0, rufe: [], log: [] };
  const alsDienst = (q, v) => rest.seriell(() => bank.db.transaction(async (tx) => { await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]); await tx.exec("set local role service_role"); return (await tx.query(q, v)).rows; }));
  const fehl = (e) => ({ data: null, error: { code: e.code || "XX000", message: e.message } });
  globalThis.__simClient = (_u, k, o) => { const auth = o && o.global && o.global.headers && o.global.headers.Authorization;
    const rpc = async (n, p = {}) => { try { if (auth) { const a = await rest.behandeln({ method: "POST", url: "http://x/rest/v1/rpc/" + n, headers: { authorization: auth, "content-type": "application/json" }, body: JSON.stringify(p) }); const d = a.body ? JSON.parse(a.body) : null; return a.status < 400 ? { data: d, error: null } : { data: null, error: d }; }
      const ks = Object.keys(p); const r = await alsDienst(`select public.${n}(${ks.map((x, i) => `${x} => $${i + 1}`).join(", ")}) w`, ks.map((x) => (p[x] && typeof p[x] === "object" && !(Array.isArray(p[x]) && x === "p_ids") ? JSON.stringify(p[x]) : p[x]))); return { data: r[0] ? r[0].w : null, error: null }; } catch (e) { sim.log.push(["rpc", n, e.message]); return fehl(e); } };
    const from = (t) => ({ select: (s) => ({ eq: (c, v) => ({ maybeSingle: async () => { try { const r = (await alsDienst(`select ${s} from public.${t} where ${c}=$1`, [v]))[0] || null; if (r && t === "app_state" && r.value && typeof r.value !== "string") r.value = JSON.stringify(r.value); return { data: r, error: null }; } catch (e) { return fehl(e); } } }) }) });
    return { rpc, from, auth: { getUser: async (t) => { try { const c = JSON.parse(Buffer.from(t.split(".")[1], "base64url")); return { data: { user: { id: c.sub } }, error: null }; } catch (e) { return fehl(e); } } }, storage: { from: () => ({ download: async () => ({ data: null, error: { message: "not found" } }) }) } }; };
  globalThis.__simDeno = { env: { get: (n) => ({ SUPABASE_URL: "http://sim", SUPABASE_SERVICE_ROLE_KEY: DIENST, SUPABASE_ANON_KEY: "anon", LEXOFFICE_API_KEY: "SIM-KEIN-ECHTER" }[n]) }, serve: (h) => { sim.h = h; } };
  const stumm = (init) => new Promise((_, nein) => { init.signal && init.signal.addEventListener("abort", () => nein(new Error("abbruch"))); });
  globalThis.__simFetch = async (url, init = {}) => { const u = new URL(url), m = init.method || "GET"; const M = sim.modus; sim.rufe.push(`${m} ${u.pathname} [${M}]`);
    if (M === "stumm") return stumm(init); if (M === "schluessel") return json({ message: "Unauthorized" }, 401); if (M === "500") return json({}, 500);
    if (u.pathname.endsWith("/posting-categories")) return json([{ id: "3620798f-ae06-4492-b775-1c87eb99247c", name: "Fahrtkosten MA", type: "outgo", groupName: "Fahrzeug" }]);
    if (u.pathname.endsWith("/voucherlist")) { const n = u.searchParams.get("voucherNumber"); return json({ content: sim.belege.filter((v) => !n || v.voucherNumber === n), last: true }); }
    if (/\/files$/.test(u.pathname)) { if (M === "datei_weg") { sim.modus = "normal"; sim.dateien++; throw new Error("verloren"); } sim.dateien++; return json({ id: crypto.randomUUID() }, 202); }
    if (m === "POST" && u.pathname.endsWith("/vouchers")) { sim.posts++; if (M === "ablehnen") return json({ IssueList: [{ i18nKey: "invalid_value", type: "validation_failure" }] }, 400);
      const d = JSON.parse(init.body); if (d.shippingDate && d.type === "purchaseinvoice") return json({ IssueList: [{ i18nKey: "invalid_content", source: "shippingDate" }] }, 406); const v = { id: crypto.randomUUID(), voucherNumber: d.voucherNumber, voucherType: d.type, voucherStatus: "open", voucherDate: d.voucherDate, totalAmount: d.totalGrossAmount, contactName: d.contactName, remark: d.remark }; sim.belege.push(v);
      if (M === "antwort_weg") { sim.modus = "normal"; throw new Error("verloren"); } return json({ id: v.id }, 201); }
    return json({}, 404); };
  await import(pathToFileURL(datei).href);
  const ruf = async (kopf, body, methode = "POST") => { const r = await sim.h(new Request("http://sim/functions/v1/lexoffice-tankbeleg", { method: methode, headers: kopf, ...(methode === "POST" ? { body } : {}) })); return { status: r.status, body: await r.text() }; };
  sim.lauf = async () => { const r = await ruf({ authorization: "Bearer " + DIENST, "content-type": "application/json" }, "{}"); return r.body; };   // un passage du serveur (en vrai : toutes les 5 minutes)
  sim.kante = async (req) => { if (!/\/functions\/v1\/lexoffice-tankbeleg/.test(req.pfad)) return null; if (sim.kanteTot) return new Promise(() => {}); const a = await ruf({ authorization: req.headers.authorization || "", "content-type": "application/json" }, req.body, req.method); return { ...a, headers: { "access-control-allow-headers": "*" } }; };
  sim.frei = () => { sim.modus = "normal"; sim.belege.length = 0; sim.posts = 0; sim.dateien = 0; sim.rufe.length = 0; sim.log.length = 0; };
  return sim;
}
