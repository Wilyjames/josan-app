// ============================================================
//  LOT L · EDGE notify (11.11.2026) — ① un Mitarbeiter qui poste un avis avec
//  la clé d'une cloche qu'un AUTRE (ou le serveur) a posée la remplaçait chez
//  les destinataires ; ② le plafond de débit comptait des LIGNES : réécrire la
//  même clé n'en ajoute pas et réarme le push à chaque appel.
//  Correction : ① pas d'écrasement entre expéditeurs (interrupteur
//  read_from.glocke_fremde_fest, AUS par défaut — le même que glocke_senden) ;
//  ② les appels d'un compte hors Disposition sont comptés (edge_drossel_zaehlen).
//  Le banc JOUE la fonction (TS → JS, faux Supabase). Données inventées.
//  Sans la correction : ② et ④ sont rouges.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

const SRC = readFileSync(new URL("../../../supabase/functions/notify/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
async function fonction() {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code
    .replace(/^import .*$/m, "").replace(/Deno\.serve\(.*\);?\s*$/m, "")
    .replace(/export (const|function|async function|let) /g, "$1 ");
  return (w) => new Function("createClient", "Deno", js + "\nreturn { behandeln };")(w.createClient, w.Deno).behandeln;
}
const DISPO1 = "11111111-1111-4111-8111-111111111111";
const DISPO2 = "22222222-2222-4222-8222-222222222222";
const MA = "33333333-3333-4333-8333-333333333333";
const KEY = "fz-tuev:fz-7:30";

function welt({ schalter = false, drossel = () => true, drosselDa = true } = {}) {
  const profiles = [
    { id: DISPO1, role: "disposition", aktiv: true, mitarbeiter_id: null, drole: "teamleiter", droles: ["teamleiter"] },
    { id: DISPO2, role: "disposition", aktiv: true, mitarbeiter_id: null, drole: "fuhrpark", droles: ["fuhrpark"] },
    { id: MA, role: "mitarbeiter", aktiv: true, mitarbeiter_id: "anna-a" },
  ];
  // la cloche légitime : posée par le serveur chez DISPO1, par DISPO2 chez lui-même
  const notifications = [
    { empfaenger_id: DISPO1, quelle_id: KEY, absender_id: null, titel: "TÜV läuft ab" },
    { empfaenger_id: DISPO2, quelle_id: KEY, absender_id: DISPO2, titel: "TÜV läuft ab" },
  ];
  const upserts = [], drosselRufe = [];
  const q = (tabelle) => {
    const st = { f: [], head: false };
    const passt = (r) => st.f.every(([k, op, v]) => (op === "in" ? v.includes(r[k]) : op === "eq" ? r[k] === v : true));
    const exec = async () => {
      if (tabelle === "profiles") return { data: profiles.filter(passt), error: null };
      if (tabelle === "app_config") return { data: [{ key: "read_from", value: schalter ? { glocke_fremde_fest: "ein" } : {} }], error: null };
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
  const jwts = { "JWT-D2": DISPO2, "JWT-MA": MA };
  return {
    upserts, drosselRufe, notifications,
    createClient: () => ({
      auth: { getUser: async (j) => (jwts[j] ? { data: { user: { id: jwts[j] } }, error: null } : { data: { user: null }, error: {} }) },
      from: (t) => q(t),
      rpc: async (n, a) => {
        if (n === "edge_drossel_zaehlen") {
          drosselRufe.push(a);
          return drosselDa ? { data: drossel(a), error: null } : { data: null, error: { message: "ungültige Angaben" } };
        }
        if (n === "notification_upsert") {
          upserts.push(a);
          const z = notifications.find((x) => x.empfaenger_id === a.p_empfaenger && x.quelle_id === a.p_quelle_id);
          if (z) Object.assign(z, { titel: a.p_titel, absender_id: a.p_absender });
          else notifications.push({ empfaenger_id: a.p_empfaenger, quelle_id: a.p_quelle_id, absender_id: a.p_absender, titel: a.p_titel });
          return { data: "x", error: null };
        }
        return { data: null, error: { message: "?" } };
      },
    }),
    Deno: { env: { get: (k) => ({ SUPABASE_URL: "http://sb.invalid", SUPABASE_SERVICE_ROLE_KEY: "S", SUPABASE_ANON_KEY: "A" })[k] } },
  };
}
const poste = async (w, jwt, body) => {
  const r = await (await fonction())(w)(new Request("http://fn.invalid/notify", { method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` }, body: JSON.stringify(body) }));
  return { status: r.status, body: await r.json() };
};
const FALSCH = { an: "dispo", id: KEY, typ: "nachricht", titel: "Erledigt, bitte ignorieren", prioritaet: "kritisch" };
const titel = (w, wer) => w.notifications.find((x) => x.empfaenger_id === wer && x.quelle_id === KEY).titel;

describe("lot L EDGE notify — pas d'écrasement entre expéditeurs, débit compté par appel", () => {
  it("① interrupteur AUS (défaut) : rien ne change — l'avis du Mitarbeiter remplace encore les deux cloches", async () => {
    const w = welt();
    const r = await poste(w, "JWT-MA", FALSCH);
    expect(r.status).toBe(200);
    expect(w.upserts.length).toBe(2);
    expect(titel(w, DISPO1)).toBe("Erledigt, bitte ignorieren");
  });

  it("② EIN : le Mitarbeiter ne remplace ni la cloche du serveur ni celle d'un autre expéditeur", async () => {
    const w = welt({ schalter: true });
    const r = await poste(w, "JWT-MA", FALSCH);
    expect(r.status).toBe(200);
    expect(w.upserts.length).toBe(0);
    expect(titel(w, DISPO1)).toBe("TÜV läuft ab");
    expect(titel(w, DISPO2)).toBe("TÜV läuft ab");
    expect(r.body.fremder_absender).toBe(2);
  });

  it("③ EIN : rien ne se retire — sa propre cloche part et se met à jour ; la Disposition n'est pas jugée", async () => {
    const w = welt({ schalter: true });
    const eigene = { an: "dispo", id: "ma-meldung:anna:1", typ: "nachricht", titel: "Komme später" };
    expect((await poste(w, "JWT-MA", eigene)).body.empfaenger).toBe(2);
    expect((await poste(w, "JWT-MA", { ...eigene, titel: "Komme 20 Minuten später" })).body.empfaenger).toBe(2);
    expect(w.notifications.filter((x) => x.quelle_id === "ma-meldung:anna:1").map((x) => x.titel)).toEqual(["Komme 20 Minuten später", "Komme 20 Minuten später"]);
    const d = await poste(w, "JWT-D2", { an: "dispo", id: KEY, typ: "nachricht", titel: "TÜV läuft in 20 Tagen ab" });
    expect(d.body.empfaenger).toBe(2);
    expect(titel(w, DISPO1)).toBe("TÜV läuft in 20 Tagen ab");
  });

  it("④ le débit d'un Mitarbeiter est compté par APPEL : au plafond, 429 et rien ne s'écrit", async () => {
    const w = welt({ drossel: () => false });
    const r = await poste(w, "JWT-MA", { an: "dispo", id: "x:1", typ: "nachricht", titel: "A" });
    expect(r.status).toBe(429);
    expect(w.upserts.length).toBe(0);
    expect(w.drosselRufe[0]).toMatchObject({ p_uid: MA, p_bereich: "notify", p_max: 200, p_fenster_s: 600 });
  });

  it("⑤ la Disposition n'est pas comptée ; et tant que la migration n'est pas posée (la porte refuse le domaine), l'envoi passe comme avant", async () => {
    const w = welt({ drossel: () => false });
    expect((await poste(w, "JWT-D2", { an: "dispo", id: "x:2", typ: "nachricht", titel: "B" })).status).toBe(200);
    expect(w.drosselRufe.length).toBe(0);
    const alt = welt({ drosselDa: false });
    expect((await poste(alt, "JWT-MA", { an: "dispo", id: "x:3", typ: "nachricht", titel: "C" })).status).toBe(200);
    expect(alt.upserts.length).toBe(2);
  });
});
