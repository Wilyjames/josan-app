// essais ciblés : de VRAIES données d'une autre personne, puis les portes les plus larges, jouées par un Mitarbeiter (données inventées, tout annulé)
import fs from "node:fs"; import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const db = await weltHolen(); const q = async (s, p) => (await db.query(s, p)).rows;
const karte = {}; for (const z of fs.readFileSync(process.argv[2], "utf8").split("\n").slice(1)) { const [k, v] = z.split("\t"); if (k && v && v !== "autre" && !/^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_)/.test(k)) karte[k.trim()] = v.trim(); }
await db.query("update public.app_config set value = value || $1::jsonb where key='read_from'", [JSON.stringify(karte)]);
await db.exec("update public.app_state_c15_schalter set scharf = true"); await db.query("select public.konto_gueltig_sperre_nachziehen()");
const pro = await q("select id,email,drole,mitarbeiter_id,name from public.profiles"); const ma = pro.find((p) => p.drole == null && p.mitarbeiter_id), chef = pro.find((p) => p.drole === "chefin");
const als = async (p, fn) => { await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: p.id, role: "authenticated", email: p.email })]); await db.exec("set local role authenticated"); const r = await fn(); await db.exec("reset role"); return r; };
const lauf = async (name, fn) => { await db.exec("begin"); try { console.log("##", name); await fn(); } catch (e) { console.log("   refus/erreur:", e.code, e.message.slice(0, 200)); } finally { await db.exec("rollback"); } };
const zeig = (t, r) => console.log("  ", t, JSON.stringify(r).slice(0, 400));
const andere = JSON.parse((await q("select value from public.app_state where key='app:stammdaten'"))[0].value).mitarbeiter.find((m) => m.id !== ma.mitarbeiter_id);
await lauf("historique : signer au nom d'un autre", async () => {
  await als(ma, () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([{ id: "s1-faux-1", ts: new Date().toISOString(), domaene: "lohn", aktion: "lohn.geaendert", akteur: "Chefin Falsch", akteur_name: "Chefin Falsch", rolle: "chefin", ref: "ma:" + andere.id, vorher: 1, nachher: 999 }])]));
  zeig("écrit :", await q("select domaene, aktion, akteur_name, rolle, ref_text, akteur = $1 as mon_compte from public.event_log where payload->>'id'='s1-faux-1'", [ma.id]));
});
await lauf("cloche : envoyer à la Chefin et à un autre Mitarbeiter un texte libre", async () => {
  const anderesProfil = pro.find((p) => p.mitarbeiter_id && p.id !== ma.id);
  const r = await als(ma, () => q("select public.glocke_senden($1::jsonb) r", [JSON.stringify([{ an: "ma:" + andere.id, quelle: "s1:a", titel: "Texte libre", text: "x", typ: "info" }, { an: "profil:" + chef.id, quelle: "s1:b", titel: "Texte libre", text: "x", typ: "info" }, { an: "ma:" + andere.id, quelle: "chat:zz", titel: "t", text: "x", typ: "lohn" }])]));
  zeig("réponse :", r); zeig("posées :", await q("select an, typ, titel, absender_id = $1 as de_moi from public.notifications where quelle_id in ('s1:a','s1:b','chat:zz')", [ma.id]));
});
await lauf("cloche : retirer les messages adressés à d'autres", async () => {
  const n = await q("select quelle_id from public.notifications where empfaenger_id <> $1 and zurueckgezogen_am is null limit 20", [ma.id]);
  const r = await als(ma, () => q("select public.glocke_zurueckziehen($1) n", [n.map((x) => x.quelle_id)])); zeig("visées " + n.length + ", retirées :", r);
});
// un historique et une cloche qui ne sont PAS à moi
const sp = (await q("select column_name c from information_schema.columns where table_schema='public' and table_name='event_log' and is_nullable='NO' and column_default is null")).map((r) => r.c); console.log("colonnes obligatoires", sp.join(","));
await db.query("insert into public.event_log (am, typ, quelle_key, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload) values (now(), 'lohn.geaendert', 'verlauf', 'lohn', 'lohn.geaendert', $1::uuid, 'Leitung S1', 'chefin', 'ma:' || $2::text, jsonb_build_object('id', 's1-fremd', 'nachher', 999, 'details', 'S1GEHEIM'))", [chef.id, andere.id]).catch((e) => console.log("pose historique:", e.message.slice(0, 200)));
await db.query("insert into public.notifications (empfaenger_id, an, typ, titel, quelle_id, absender_id) values ($1::uuid, $3::text, 'info', 'S1 pour la Chefin', 's1:chef', $2::uuid)", [chef.id, chef.id, "profil:" + chef.id]).catch((e) => console.log("pose cloche:", e.message.slice(0, 200)));
console.log("posé", (await q("select (select count(*) from public.event_log where payload->>'id'='s1-fremd')::int h, (select count(*) from public.notifications where quelle_id='s1:chef')::int c"))[0]);
for (const [name, sql, arg] of [
  ["historique d'une autre personne (par référence)", "select * from public.verlauf_zu_refs(array[$1::text, 'ma:' || $1::text], 200)", [andere.id]],
  ["historique entier", "select * from public.verlauf_seite_brut(null, now() - interval '400 days', now() + interval '1 day', null, null, null, 500)", []],
  ["corrections", "select * from public.verlauf_richtigstellungen('lohn.geaendert', 200, array['s1-fremd'])", []],
]) await lauf(name, async () => { const r = await als(ma, () => q(sql, arg)); zeig("lignes " + r.length + ", la ligne d'un autre visible :", JSON.stringify(r).includes("S1GEHEIM") || r.some((x) => x.id === "s1-fremd")); });
await lauf("cloche d'un autre : la retirer", async () => zeig("retirées :", await als(ma, () => q("select public.glocke_zurueckziehen(array['s1:chef']) n"))));
await lauf("documents d'une autre personne (par numéro)", async () => {
  const d = JSON.parse((await q("select value from public.app_state where key='state:dokumente'"))[0]?.value || "[]"); const L = Array.isArray(d) ? d : Object.values(d).flat();
  const fremd = L.filter((x) => x && x.id && String(x.maId || x.ma_id || x.mitarbeiterId || "") && String(x.maId || x.ma_id || x.mitarbeiterId) !== ma.mitarbeiter_id).slice(0, 10).map((x) => String(x.id));
  zeig("documents d'autres visés", fremd.length); zeig("=", await als(ma, () => q("select left(public.dokumente_ketten_der_ids($1)::text, 300) r", [fremd])));
});
await lauf("paie et santé par le blob : ma part seulement ?", async () => {
  for (const k of ["app:stammdaten", "state:ma_vertrag", "state:lohn", "state:dokumente", "state:antraege", "state:conf2", "state:notifv2", "state:unterkunft_zahlungen", "state:fuelreq"]) {
    const r = await als(ma, () => q("select key, da, quelle, length(value) l, position($2 in coalesce(value,'')) > 0 as autre from public.kv_tabellen_lesen($1)", [[k], andere.id])).catch((e) => [{ key: k, err: e.message.slice(0, 80) }]);
    zeig("", r);
  }
});
await lauf("ma part des stammdaten : qu'est-ce qui parle d'une autre personne ?", async () => {
  const r = await als(ma, () => q("select v from public.app_state_eigen_lesen('app:stammdaten') v")); const x = r[0].v; const j = JSON.parse(typeof x === "string" && x.startsWith("{") ? x : (x.value ?? x));
  const a = (j.mitarbeiter || []).find((m) => m.id === andere.id) || {}; zeig("champs d'un collègue", a);
  for (const [k, v] of Object.entries(j)) if (JSON.stringify(v).includes(andere.id)) zeig("partie qui le cite", k + " : " + JSON.stringify(v).slice(0, 200));
});
await db.close(); process.exit(0);
