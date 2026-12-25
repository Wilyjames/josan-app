// MA-3 (25.12.2026) — Der Sperrbildschirm sagt dasselbe klare Wort wie die Glocke (code LIVRÉ de push-dispatch). DATEN ERFUNDEN.
import { it, expect } from "vitest"; import { readFileSync } from "node:fs"; import path from "node:path";
import { ladeFunktion, anfrage, ENV } from "../m2-s-edge/_welt.js"; import { einsetzen } from "../../../scripts/ma3-1225/klare-worte-gen.mjs"; import { klareGlocke } from "../../modules/notifications/klareWorte1225.js";
const lies = (p) => readFileSync(path.resolve(p), "utf8").replace(/\r\n/gu, "\n");
const U1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1", U2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2", KOPF = { "x-push-zeit": "1762850000", "x-push-sig": "a".repeat(64) };
const Z = (id, empf, titel, inhalt) => ({ id, empfaenger_id: empf, typ: "au_fehlt", prioritaet: "wichtig", titel, inhalt, quelle_id: "q-" + id, stand: "2026-12-25T08:00:00Z", rest: null, nur_abo: null });
const ep = (n) => "https://fcm.googleapis.com/fcm/send/" + String(n).padEnd(40, "x");
async function lauf(faellig, profile) {
  const w = { env: { ...ENV, VAPID_PUBLIC_KEY: "BANC-PUB", VAPID_PRIVATE_KEY: "BANC-PRIV" }, weg: [] };
  w.webpush = { setVapidDetails() {}, sendNotification: async (sub, p) => { w.weg.push([sub.endpoint, JSON.parse(p)]); return {}; } };
  w.rpc = { push_dispatch_tor: async () => ({ data: true }), push_uhr_melden: async () => ({ data: null }), push_faellige_beanspruchen: async () => ({ data: faellig }), push_nicht_stoeren_lage: async () => ({ data: [] }), push_ergebnis_melden: async () => ({ data: null }), push_abos_archivieren: async () => ({ data: 0 }) };
  w.tabellen = { push_subscriptions: async () => ({ data: [{ id: "s1", profile_id: U1, endpoint: ep(1), keys: {} }, { id: "s2", profile_id: U2, endpoint: ep(2), keys: {} }] }), profiles: async () => profile };
  const r = await (await ladeFunktion("push-dispatch"))(w)(anfrage({}, { kopf: KOPF })); expect(r.status).toBe(200); return w.weg;
}
const AU = ["AU-Bescheinigung fehlt noch", "Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach."], KONTEN = { data: [{ id: U1, role: "mitarbeiter", drole: null }, { id: U2, role: "disposition", drole: "verwaltung" }] };
it("der Block in push-dispatch ist der aus klareWorte1225.js", () => { const ts = lies("supabase/functions/push-dispatch/index.ts"); expect(einsetzen(ts, lies("src/modules/notifications/klareWorte1225.js"))).toBe(ts); });
it("der Mitarbeiter liest auf dem Sperrbildschirm dieselben Worte wie in der Glocke, das Büro die alten ; Link und Kennung bleiben", async () => {
  const l = await lauf([Z("n1", U1, ...AU), Z("n2", U2, ...AU)], KONTEN), ma = l.find(([e]) => e === ep(1))[1], buero = l.find(([e]) => e === ep(2))[1], g = klareGlocke({ id: "x", titel: AU[0], text: AU[1] });
  expect([ma.titel, ma.text]).toEqual([g.titel, g.text]); expect(ma.titel).toBe("Dein Krankenschein (AU) fehlt noch"); expect([ma.id, ma.tag, ma.prioritaet]).toEqual(["q-n1", "josan-q-n1", "wichtig"]); expect([buero.titel, buero.text]).toEqual(AU);
});
it("drei auf einmal : die Zusammenfassung nennt die klaren Titel", async () => { const l = await lauf([Z("n1", U1, ...AU), Z("n2", U1, "Neue Schicht zugewiesen", "Musterstadt — bitte bestätigen."), Z("n3", U1, "Tankbeleg fehlt", "x")], KONTEN); expect(l).toHaveLength(1); expect(l[0][1].text).toContain("Neue Schicht für dich"); expect(l[0][1].text).not.toContain("AU-Bescheinigung"); });
it("die Konten sind nicht lesbar : der Push geht trotzdem raus, mit dem alten Text", async () => { const l = await lauf([Z("n1", U1, ...AU)], { data: null, error: { message: "weg" } }); expect(l).toHaveLength(1); expect(l[0][1].titel).toBe(AU[0]); });
