// ============================================================
//  T24 · 12.11.2026 — notify : envoi groupé, sans doublon.
//  ① un avis SANS id rejoué (interrupteur notify:id_stabil = ein) : 0 doublon,
//     même après lecture, même rejoué en même temps ;
//  ② un envoi à ma:* : UN appel (notification_upsert_gruppe), pas N ;
//  ③ porte groupée absente : les vagues d'avant, mêmes lignes ;
//  ④ interrupteur AUS : rien ne change (pas de clé inventée) ;
//  ⑤ un avis AVEC id garde sa clé ; la clé inventée ne recoupe pas T44 ;
//  ⑥ fenêtre : un rejeu juste après la frontière retrouve la ligne d'avant.
//  Le banc JOUE la fonction (TS → JS, faux Supabase). Données inventées.
//  Sans le correctif : ①, ② et ⑥ sont rouges.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/notify/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (w) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(w.createClient, w.Deno).behandeln;
}
const DISPO = "11111111-1111-4111-8111-111111111111";
const MA = ["33333333-3333-4333-8333-333333333331", "33333333-3333-4333-8333-333333333332", "33333333-3333-4333-8333-333333333333"];

// La base simulée applique la règle de notification_upsert (20261023000000) :
// avec clé → une ligne par (destinataire, clé) ; sans clé → absorbé seulement
// si une ligne identique est NON LUE, sinon une ligne de plus.
function welt({ schalter = false, gruppeDa = true } = {}) {
  const profiles = [
    { id: DISPO, role: "disposition", aktiv: true, mitarbeiter_id: null },
    ...MA.map((id, i) => ({ id, role: "mitarbeiter", aktiv: true, mitarbeiter_id: "ma-" + i })),
  ];
  const notifications = [];
  const rufe = [];
  const upsert = (a) => {
    if (a.p_quelle_id) {
      const z = notifications.find((x) => x.empfaenger_id === a.p_empfaenger && x.quelle_id === a.p_quelle_id);
      if (z) { if (z.titel !== a.p_titel || z.text !== a.p_text) Object.assign(z, { titel: a.p_titel, text: a.p_text, gelesen: false }); return; }
    } else {
      const z = notifications.find((x) => x.empfaenger_id === a.p_empfaenger && !x.quelle_id && !x.gelesen
        && x.titel === a.p_titel && x.text === a.p_text);
      if (z) return;
    }
    notifications.push({ empfaenger_id: a.p_empfaenger, quelle_id: a.p_quelle_id || null, titel: a.p_titel, text: a.p_text, gelesen: false });
  };
  const q = (tabelle) => {
    const st = { f: [], head: false };
    const passt = (r) => st.f.every(([k, op, v]) => (op === "in" ? v.includes(r[k]) : op === "eq" ? r[k] === v : true));
    const exec = async () => {
      if (tabelle === "profiles") return { data: profiles.filter(passt), error: null };
      if (tabelle === "app_config") return { data: [{ key: "read_from", value: schalter ? { "notify:id_stabil": "ein" } : {} }], error: null };
      if (tabelle === "notifications" && st.head) return { count: 0, error: null };
      if (tabelle === "notifications") return { data: notifications.filter(passt), error: null };
      return { data: [], error: null };
    };
    const o = {
      select(_c, opt) { if (opt?.head) st.head = true; return o; },
      eq(k, v) { st.f.push([k, "eq", v]); return o; }, gt() { return o; },
      in(k, v) { st.f.push([k, "in", v]); return o; }, is() { return o; }, or() { return o; }, limit() { return o; },
      async maybeSingle() { const r = await exec(); return { data: (r.data || [])[0] || null, error: null }; },
      then(a, b) { return exec().then(a, b); },
    };
    return o;
  };
  const jwts = { "JWT-D": DISPO };
  return {
    notifications, rufe,
    createClient: () => ({
      auth: { getUser: async (j) => (jwts[j] ? { data: { user: { id: jwts[j] } }, error: null } : { data: { user: null }, error: {} }) },
      from: (t) => q(t),
      rpc: async (n, a) => {
        rufe.push(n);
        if (n === "notification_upsert") { upsert(a); return { data: "x", error: null }; }
        if (n === "notification_upsert_gruppe" && gruppeDa) {
          a.p_empfaenger.forEach((e, i) => upsert({ ...a, p_empfaenger: e, p_quelle_id: a.p_quelle_ids[i] }));
          return { data: { geschrieben: a.p_empfaenger.length, fehlgeschlagen: 0, erster_fehler: null }, error: null };
        }
        return { data: null, error: { message: "Could not find the function" } };
      },
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "S" })[k] } },
  };
}
const poste = async (w, body) => {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/notify", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer JWT-D" }, body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
};
const AVIS = { an: "ma:*", typ: "nachricht", titel: "Morgen Baustelle Nord", text: "Treffpunkt 6:00" };
const lire = (w) => w.notifications.forEach((x) => { x.gelesen = true; });
const doublons = (w) => w.notifications.length - new Set(w.notifications.map((x) => x.empfaenger_id)).size;

afterEach(() => { vi.useRealTimers(); });

describe("T24 · notify — envoi groupé, sans doublon", () => {
  it("① rejeu d'un avis sans id (EIN) : 0 doublon — après lecture, et deux rejeux simultanés", async () => {
    const w = welt({ schalter: true });
    expect((await poste(w, AVIS)).status).toBe(200);
    lire(w);
    expect((await poste(w, AVIS)).status).toBe(200);
    await Promise.all([poste(w, AVIS), poste(w, AVIS)]);
    expect(w.notifications.length).toBe(3);
    expect(doublons(w)).toBe(0);
  });

  it("② ma:* à 3 salariés : UN appel groupé, aucun appel par destinataire", async () => {
    const w = welt();
    const r = await poste(w, { ...AVIS, id: "rundschreiben:1" });
    expect(r.body).toMatchObject({ ok: true, empfaenger: 3 });
    expect(w.rufe.filter((n) => n === "notification_upsert_gruppe").length).toBe(1);
    expect(w.rufe.filter((n) => n === "notification_upsert").length).toBe(0);
  });

  it("③ porte groupée absente : les vagues d'avant, les mêmes lignes", async () => {
    const w = welt({ gruppeDa: false });
    const r = await poste(w, { ...AVIS, id: "rundschreiben:2" });
    expect(r.body).toMatchObject({ ok: true, empfaenger: 3 });
    expect(w.rufe.filter((n) => n === "notification_upsert").length).toBe(3);
    expect(w.notifications.map((x) => x.quelle_id)).toEqual(["rundschreiben:2", "rundschreiben:2", "rundschreiben:2"]);
  });

  it("④ interrupteur AUS : pas de clé inventée (le comportement d'avant, doublon après lecture compris)", async () => {
    const w = welt();
    await poste(w, AVIS);
    lire(w);
    await poste(w, AVIS);
    expect(w.notifications.every((x) => x.quelle_id === null)).toBe(true);
    expect(w.notifications.length).toBe(6);
  });

  it("⑤ un avis AVEC id garde sa clé ; la clé inventée a son préfixe, hors auto-taeglich: (T44)", async () => {
    const w = welt({ schalter: true });
    await poste(w, { ...AVIS, id: "auto-taeglich:2026-11-12:x" });
    await poste(w, { ...AVIS, titel: "Anderes Avis" });
    const cles = [...new Set(w.notifications.map((x) => x.quelle_id))];
    expect(cles[0]).toBe("auto-taeglich:2026-11-12:x");
    expect(cles[1]).toMatch(/^notify-rejeu:[0-9a-f]{64}$/);
    expect(cles.length).toBe(2);
  });

  it("⑥ fenêtre : un rejeu juste après la frontière des 10 min retrouve la ligne d'avant", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T09:09:59.500Z"));
    const w = welt({ schalter: true });
    await poste(w, AVIS);
    lire(w);
    vi.setSystemTime(new Date("2026-11-12T09:10:00.500Z"));
    await poste(w, AVIS);
    expect(doublons(w)).toBe(0);
    vi.setSystemTime(new Date("2026-11-12T10:30:00.000Z"));
    await poste(w, AVIS);   // une heure plus tard : un rappel identique redevient un avis (pas de bâillon)
    expect(w.notifications.length).toBe(6);
  });
});
