// ============================================================
//  11.11.2026 · M2.s-komm — BANCS ROUGES des fautes du CLIENT trouvées en lisant
//  les requêtes que l'app envoie au serveur (propriétaires : M1.t-chat,
//  M1.t-notif). Ne jouent que sous M2_ROUGE=1 ; rouges tant que le propriétaire
//  n'a pas corrigé. Lecture de source + preuve pglite quand la faute est une
//  requête. Tout est INVENTÉ.
//   S-KOMM-20 · chat/repository.js:701-707 — le fil « tables » charge les 300 plus
//               ANCIENS messages : au-delà de 300, les nouveaux n'apparaissent plus.
//   S-KOMM-21 · notifications/repository.js:1310-1312 — `_lesen` : `.eq("quelle_id")
//               .limit(1)` sans `empfaenger_id` ni tri : la RLS « canal » rend aussi
//               la ligne d'une collègue du même profil → état d'une AUTRE lu au hasard.
//   S-KOMM-22 · chat/repository.js:879 — `.neq("autor_id", uid)` écarte les messages
//               sans auteur (compte supprimé) : jamais comptés non lus.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, alsJwt, KONTEN as K, ROUGE } from "./_welt.js";

const quelle = (p) => fs.readFileSync(p, "utf8");
const stueck = (t, ab, n = 600) => { const i = t.indexOf(ab); return i < 0 ? "" : t.slice(i, i + n); };

describe.runIf(ROUGE)("S-KOMM-20 · le fil tables charge les plus récents", () => {
  it("la requête ne trie pas « ascending: true » avant de couper à CHAT_MAX", () => {
    const s = stueck(quelle("src/modules/chat/repository.js"), '+ "created_at,autor:profiles(id,email,mitarbeiter_id)")', 260);
    expect(s).toContain(".limit(CHAT_MAX)");
    expect(s).not.toMatch(/ascending:\s*true\s*\}\)\s*\.limit\(CHAT_MAX\)/);
  });
  it("preuve : 320 messages, la requête du client (asc limit 300) ne rend pas le dernier", async () => {
    const db = await weltAufbauen();
    try {
      const k = (await db.query("insert into public.konversationen (typ, titel) values ('gruppe', 'Lang') returning id")).rows[0].id;
      await db.query("insert into public.konversation_teilnehmer (konversation_id, profil_id) values ($1, $2)", [k, K.anna.sub]);
      await db.query("insert into public.nachrichten (konversation_id, autor_id, text, created_at) select $1, $2, 'msg ' || i, now() - ((400 - i) || ' minutes')::interval from generate_series(1, 320) i", [k, K.tom.sub]);
      const sens = /ascending:\s*true\s*\}\)\s*\.limit\(CHAT_MAX\)/.test(quelle("src/modules/chat/repository.js")) ? "asc" : "desc";
      const r = await alsJwt(db, "anna", () => db.query(`select text from public.nachrichten where konversation_id = $1 order by created_at ${sens} limit 300`, [k]));
      expect(r.rows.map((x) => x.text)).toContain("msg 320");
    } finally { await db.close(); }
  }, 600000);
});

describe.runIf(ROUGE)("S-KOMM-21 · _lesen lit MA ligne de cloche", () => {
  let db;
  beforeAll(async () => { db = await weltAufbauen(); }, 600000);
  afterAll(async () => { await db?.close(); });
  it("la requête de _lesen filtre sur empfaenger_id", () => {
    const s = stueck(quelle("src/modules/notifications/repository.js"), "async _lesen(id) {", 420);
    expect(s).toContain('.eq("quelle_id"');
    expect(s).toMatch(/\.eq\("empfaenger_id"/);
  });
  it("preuve : deux comptes du même profil, la requête sans empfaenger_id rend 2 lignes (dont celle de l'autre)", async () => {
    const u = "00000000-0000-4000-8000-000011114299";
    await db.query("insert into auth.users (id, email) values ($1, 'vera@skomm.test')", [u]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'vera@skomm.test', 'disposition', 'lohn', 'Vera', true)", [u]);
    await db.query("insert into public.notifications (empfaenger_id, an, typ, titel, quelle_id) values ($1, 'dispo:lohn', 'nachricht', 'Bitte bestätigen', 'vw-9'), ($2, 'dispo:lohn', 'nachricht', 'Bitte bestätigen', 'vw-9')", [K.lea.sub, u]);
    await db.query("update public.notifications set abgelehnt_am = now(), ablehnung_grund = 'Vera lehnt ab' where quelle_id = 'vw-9' and empfaenger_id = $1", [u]);
    const mit = /async _lesen\(id\) \{[\s\S]{0,420}\.eq\("empfaenger_id"/.test(quelle("src/modules/notifications/repository.js"));
    const r = await alsJwt(db, "lea", () => db.query(`select empfaenger_id, ablehnung_grund from public.notifications where quelle_id = 'vw-9' ${mit ? "and empfaenger_id = auth.uid()" : ""}`));
    expect(r.rows.length).toBe(1);
    expect(r.rows[0].ablehnung_grund).toBeNull();
  });
});

describe.runIf(ROUGE)("S-KOMM-22 · bilanz : un message sans auteur compte", () => {
  it("la requête n'utilise plus .neq(\"autor_id\", uid) seul (PostgREST neq écarte les NULL)", () => {
    const s = stueck(quelle("src/modules/chat/repository.js"), 'from("nachrichten").select("id", { count: "exact", head: true })', 200);
    expect(s.length).toBeGreaterThan(0);
    expect(s).not.toMatch(/\.neq\("autor_id", uid\)/);
  });
});
