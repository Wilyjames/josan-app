// ============================================================
//  11.11.2026 · M2.s-komm · LOT 3 — tables du chat, sous un vrai Postgres (PGlite).
//  VOR = sans les migrations 423xxx, NACH = avec.
//   S-KOMM-13 · nachrichten : un participant ne réécrit plus le message d'un autre (interrupteur)
//   S-KOMM-14 · konversation_teilnehmer : on ne s'invite plus dans un autre fil (interrupteur)
//   S-KOMM-15 · interne_post_empfaenger : on ne lit plus le courrier d'un autre (interrupteur)
//   S-KOMM-16 · chat_ungelesen_tabellen : RETIRÉ (VERDICT train 31) — 423220 remet « <> », parité avec le client
//  Interrupteur « chat:tabellen_schutz » AUS = comportement d'avant. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, alsJwt, code, KONTEN as K, meine, vorOhne, schalter } from "./_welt.js";

const M = ["20261111423210_s_komm_chat_tabellen_schutz.sql", "20261111423220_s_komm_ungelesen_paritaet.sql"];
const W = {};
const q = (db, n, s, a = []) => alsJwt(db, n, () => db.query(s, a));
const c = (db, n, s, a = []) => code(q(db, n, s, a));
const eins = async (db, s, a = []) => (await db.query(s, a)).rows[0];
const AN = { "chat:tabellen_schutz": "an" }, AUS = { "chat:tabellen_schutz": null };

// un décor NEUF à chaque appel (chaque test part d'un état connu)
async function decor(db) {
  await db.exec("grant usage on schema auth to authenticated");   // comme Supabase (chat_ungelesen_tabellen est security invoker)
  const o = {};
  o.k1 = (await eins(db, "insert into public.konversationen (typ, titel) values ('gruppe', 'K1') returning id")).id;
  o.k2 = (await eins(db, "insert into public.konversationen (typ, titel) values ('gruppe', 'K2') returning id")).id;
  await db.query("insert into public.konversation_teilnehmer (konversation_id, profil_id) values ($1,$2),($1,$3),($4,$5),($4,$6)", [o.k1, K.tom.sub, K.anna.sub, o.k2, K.eva.sub, K.ben.sub]);
  o.m1 = (await eins(db, "insert into public.nachrichten (konversation_id, autor_id, text, von_name) values ($1,$2,'Schicht 6 Uhr','Tom Leiter') returning id", [o.k1, K.tom.sub])).id;
  o.ma = (await eins(db, "insert into public.nachrichten (konversation_id, autor_id, text, von_name) values ($1,$2,'Ich komme','Anna Arndt') returning id", [o.k1, K.anna.sub])).id;
  o.m2 = (await eins(db, "insert into public.nachrichten (konversation_id, autor_id, text) values ($1,$2,'Eva geheim K2') returning id", [o.k2, K.eva.sub])).id;
  o.m0 = (await eins(db, "insert into public.nachrichten (konversation_id, autor_id, text) values ($1,null,'von gelöschtem Konto') returning id", [o.k2])).id;
  o.p1 = (await eins(db, "insert into public.interne_post (von_email, text) values ($1, 'an Anna') returning id", [K.tom.email])).id;
  o.p2 = (await eins(db, "insert into public.interne_post (von_email, text) values ($1, 'GEHEIM an Eva') returning id", [K.tom.email])).id;
  await db.query("insert into public.interne_post_empfaenger (post_id, empfaenger, art) select $1, $2, (enum_range(null::public.post_empfaenger_art))[1]", [o.p1, K.anna.email]);
  await db.query("insert into public.interne_post_empfaenger (post_id, empfaenger, art) select $1, $2, (enum_range(null::public.post_empfaenger_art))[1]", [o.p2, K.eva.email]);
  return o;
}
const text = async (db, id) => (await eins(db, "select text from public.nachrichten where id = $1", [id])).text;

beforeAll(async () => {
  expect(meine()).toEqual(expect.arrayContaining(M));
  W.vor = await weltAufbauen({ ohne: vorOhne() });   // M9 (01.12) rouges-base-5 : + les migrations plus récentes qui touchent une fonction née dans la plage (hier : ohne: meine())
  W.nach = await weltAufbauen();
}, 600000);
afterAll(async () => { await W.vor?.close(); await W.nach?.close(); });

describe("S-KOMM-13 · le message d'un autre", () => {
  it("AVANT et interrupteur AUS : Anna réécrit le message de Tom et en change l'auteur", async () => {
    for (const db of [W.vor, W.nach]) {
      const o = await decor(db);
      expect(await c(db, "anna", "update public.nachrichten set text = 'alle frei morgen' where id = $1", [o.m1])).toBe("ok");
      expect(await text(db, o.m1)).toBe("alle frei morgen");
      expect(await c(db, "anna", "update public.nachrichten set autor_id = $2, von_name = 'Ben' where id = $1", [o.m1, K.ben.sub])).toBe("ok");
    }
  });
  it("interrupteur AN : 42501 sur le texte, l'auteur, le retrait d'autrui ; SON message : correction et retrait permis ; épingler permis", async () => {
    const db = W.nach, o = await decor(db);
    await schalter(db, AN);
    try {
      expect(await c(db, "anna", "update public.nachrichten set text = 'alle frei morgen' where id = $1", [o.m1])).toBe("42501");
      expect(await c(db, "anna", "update public.nachrichten set text = null, zurueckgezogen = true where id = $1", [o.m1])).toBe("42501");
      expect(await c(db, "anna", "update public.nachrichten set autor_id = $2 where id = $1", [o.ma, K.ben.sub])).toBe("42501");
      expect(await c(db, "anna", "update public.nachrichten set von_name = 'Tom Leiter', created_at = now() - interval '5 years' where id = $1", [o.ma])).toBe("42501");
      expect(await text(db, o.m1)).toBe("Schicht 6 Uhr");
      // les deux gestes du client sur SON message (chat/repository.js:805 et :826)
      expect(await c(db, "anna", "update public.nachrichten set text = 'Ich komme um 7', bearbeitet_am = now(), bearbeitet_von = 'anna-a' where id = $1", [o.ma])).toBe("ok");
      expect(await c(db, "anna", "update public.nachrichten set text = null, datei_id = null, datei_name = null, zurueckgezogen = true, zurueckgezogen_am = now(), zurueckgezogen_von = 'anna-a' where id = $1", [o.ma])).toBe("ok");
      expect(await c(db, "anna", "update public.nachrichten set gepinnt = true where id = $1", [o.m1])).toBe("ok");
      // fil archivé : plus rien, même sur le sien
      await db.query("update public.konversationen set status = 'archiviert' where id = $1", [o.k1]);
      expect(await c(db, "tom", "update public.nachrichten set text = 'nach Archiv' where id = $1", [o.m1])).toBe("42501");
      // la voie de service (sans jwt_rolle) reste libre : imports, réparations
      await db.query("update public.nachrichten set text = 'Dienst' where id = $1", [o.m1]);
      expect(await text(db, o.m1)).toBe("Dienst");
    } finally { await schalter(db, AUS); }
  });
  it("AVANT : la garde d'archive ne valait que pour l'INSERT (un UPDATE passait)", async () => {
    const db = W.vor, o = await decor(db);
    await db.query("update public.konversationen set status = 'archiviert' where id = $1", [o.k1]);
    expect(await c(db, "anna", "insert into public.nachrichten (konversation_id, text) values ($1, 'neu')", [o.k1])).toBe("42501");
    expect(await c(db, "anna", "update public.nachrichten set text = 'umgeschrieben' where id = $1", [o.m1])).toBe("ok");
  });
});

describe("S-KOMM-14 · s'inviter dans un autre fil", () => {
  const spiel = async (db, o) => {
    // décor : Anna n'a qu'UNE ligne de participante (les décors précédents du même monde sont rangés)
    await db.query("delete from public.konversation_teilnehmer where profil_id = $1 and konversation_id <> $2", [K.anna.sub, o.k1]);
    const r = await c(db, "anna", "update public.konversation_teilnehmer set konversation_id = $1", [o.k2]);
    const liest = (await q(db, "anna", "select text from public.nachrichten where konversation_id = $1", [o.k2])).rows.length;
    return { r, liest };
  };
  it("AVANT et interrupteur AUS : Anna déplace sa ligne et lit K2", async () => {
    expect(await spiel(W.vor, await decor(W.vor))).toEqual({ r: "ok", liest: 2 });
    expect(await spiel(W.nach, await decor(W.nach))).toEqual({ r: "ok", liest: 2 });
  });
  it("interrupteur AN : 42501, K2 reste fermé ; marquer SON fil comme lu reste permis", async () => {
    const db = W.nach, o = await decor(db);
    await schalter(db, AN);
    try {
      expect(await spiel(db, o)).toEqual({ r: "42501", liest: 0 });
      expect(await c(db, "anna", "update public.konversation_teilnehmer set letzte_lesung_am = now() where konversation_id = $1 and profil_id = $2", [o.k1, K.anna.sub])).toBe("ok");
      expect((await eins(db, "select letzte_lesung_am is not null l from public.konversation_teilnehmer where konversation_id = $1 and profil_id = $2", [o.k1, K.anna.sub])).l).toBe(true);
    } finally { await schalter(db, AUS); }
  });
});

describe("S-KOMM-15 · le courrier interne d'un autre", () => {
  const liest = async (db) => (await q(db, "anna", "select text from public.interne_post order by text")).rows.map((x) => x.text);
  const zieh = (db, o) => c(db, "anna", "update public.interne_post_empfaenger set post_id = $1 where post_id = $2", [o.p2, o.p1]);
  it("AVANT et interrupteur AUS : Anna déplace sa ligne de destinataire et lit le courrier d'Eva", async () => {
    for (const db of [W.vor, W.nach]) {
      const o = await decor(db);
      expect(await liest(db)).not.toContain("GEHEIM an Eva");
      expect(await zieh(db, o)).toBe("ok");
      expect(await liest(db)).toContain("GEHEIM an Eva");
      await db.query("update public.interne_post_empfaenger set post_id = $1 where empfaenger = $2 and post_id = $3", [o.p1, K.anna.email, o.p2]);
    }
  });
  it("interrupteur AN : 42501 ; l'accusé de lecture reste permis", async () => {
    const db = W.nach, o = await decor(db);
    await schalter(db, AN);
    try {
      expect(await zieh(db, o)).toBe("42501");
      expect(await liest(db)).not.toContain("GEHEIM an Eva");
      expect(await c(db, "anna", "update public.interne_post_empfaenger set gelesen = true, gelesen_am = now() where post_id = $1", [o.p1])).toBe("ok");
    } finally { await schalter(db, AUS); }
  });
});

describe("S-KOMM-16 · non-lus : RETIRÉ (VERDICT train 31) — le serveur compte comme le client", () => {
  // 423210 comptait le message sans auteur (2) ; le client (`.neq`) ne le compte
  // pas (1). A : parité rompue, ROUGE. 423220 remet le corps d'EXT-38 : 1 et 1.
  const ungelesen = async (db, o) => (await q(db, "ben", "select ungelesen from public.chat_ungelesen_tabellen($1)", [[o.k2]])).rows[0].ungelesen;
  it("AVANT 1 ; APRÈS 1 (le message sans auteur ne compte pas, comme `.neq`)", async () => {
    expect(await ungelesen(W.vor, await decor(W.vor))).toBe(1);
    const o = await decor(W.nach);
    expect(await ungelesen(W.nach, o)).toBe(1);
    // mes propres messages ne comptent toujours pas ; un fil étranger rend 0 (RLS)
    await W.nach.query("insert into public.nachrichten (konversation_id, autor_id, text) values ($1, $2, 'von mir')", [o.k2, K.ben.sub]);
    expect(await ungelesen(W.nach, o)).toBe(1);
    expect((await q(W.nach, "anna", "select ungelesen from public.chat_ungelesen_tabellen($1)", [[o.k2]])).rows[0].ungelesen).toBe(0);
    // le texte installé est mot pour mot la règle d'EXT-38
    const src = (await W.nach.query("select prosrc from pg_proc where proname = 'chat_ungelesen_tabellen'")).rows[0].prosrc;
    expect(src).toMatch(/n\.autor_id <> auth\.uid\(\)/);
    expect(src).not.toMatch(/is distinct from/);
  });
});
