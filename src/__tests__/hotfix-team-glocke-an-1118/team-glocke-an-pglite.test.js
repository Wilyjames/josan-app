// ============================================================
//  18.11.2026 · HF-GLOCKE-AN — 20261118120000 sous Postgres (PGlite).
//  La cloche d'un groupe Team et d'« Alle » (430100, puis 100000 / 110000) naissait
//  avec an = NULL : notification_upsert n'a pas de paramètre « an ». Le panneau
//  (notifications/logic.js, passtZuWho / wirdGeliefert) écarte une ligne sans
//  adresse → « Keine Benachrichtigungen » au MA (390) comme au bureau.
//  Le banc suit la ligne de bout en bout : écrite par le déclencheur, lue en table,
//  livrée (ou non) par la règle même du panneau, pour un MA et pour le bureau.
//  ① ROUGE sans 120000 (an NULL, panneau vide), VERT avec (an = konto:<profil>, livrée).
//  ② la reprise ne touche que les lignes tgn:/tan: sans adresse, et rien d'autre
//     qu'« an » (lu, date, expéditeur, nombre de lignes : inchangés), aucun DELETE.
//  ③ l'adresse est celle du destinataire SEUL : aucun autre compte ne la reçoit.
//  Tout est INVENTÉ.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { wirdGeliefert } from "../../modules/notifications/logic.js";

export const HOTFIX = "20261118120000_hotfix_team_glocke_an_konto.sql";
// ACTE DE REGISTRE 18.11 (HF-GLOCKE-ZIEL) : 20261118130000 reprend ces fonctions (avec « an ») — le constat « sans 120000 »
// la retire aussi. Même assertion (an NULL, panneau vide).
export const SUITEN = ["20261118130000_hotfix_team_glocke_ziel_tab.sql"];
// 30.11 (audit A3, HF-GLOCKE-AN-ZENTRAL) : 20261130010000 pose « an » dans notification_upsert lui-même — le monde « sans 120000 »
// la retire donc aussi (sinon la ligne naît déjà adressée).
const ZENTRAL = "20261130010000_hf_glocke_an_zentral.sql";
const id = (n) => KONTEN[n].sub;
const schalter = (db) => db.query(
  "insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  [JSON.stringify({ "glocke:team_gruppe": "an", "glocke:team_alle": "an" })]);
// le « who » des deux panneaux : MA (App.jsx, NotificationBell {art:"ma", id, kontoId}) et bureau (glockeWer {art:"dispo", drole, kontoId})
const wer = (n) => (KONTEN[n].role === "mitarbeiter" ? { art: "ma", id: KONTEN[n].maId, kontoId: id(n) } : { art: "dispo", drole: KONTEN[n].drole || "master", kontoId: id(n) });
const zeilen = async (db, n) => (await db.query(
  "select quelle_id, an, typ, ziel, gelesen_am, created_at, absender_id from public.notifications where empfaenger_id = $1 and typ = 'team_nachricht' order by quelle_id", [id(n)])).rows;
const panneau = async (db, n) => (await zeilen(db, n)).filter((z) => wirdGeliefert({ an: z.an || null, typ: z.typ, ziel: z.ziel }, wer(n))).map((z) => z.quelle_id.split(":")[0]);

async function welt(ohne = []) {
  const db = await weltAufbauen({ ohne });
  await schalter(db);
  const rpc = (n, sql, p = []) => als(db, n, () => db.query(sql, p));
  const g = (await rpc("tom", "select public.team_gruppe_anlegen('Halle Nord', 'allgemein', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
  await rpc("tom", "select public.team_gruppe_senden($1, 'grp-an-0001', 'Hallo', false)", [g]);
  await rpc("anna", "select public.team_alle_senden('alle-an-0001', 'Moin')");
  return { db, rpc, g };
}
const offen = [];
afterAll(async () => { for (const db of offen) await db.close(); });

describe("① la cloche de groupe / Alle arrive dans le panneau du destinataire", () => {
  it("constat sans 120000 : an NULL, le panneau du MA et du bureau l'écarte", async () => {
    expect(migrationsListe()).toContain(HOTFIX);
    const { db } = await welt([HOTFIX, ...[...SUITEN, ZENTRAL].filter((f) => migrationsListe().includes(f))]); offen.push(db);
    const z = await zeilen(db, "eva");
    expect(z.map((x) => x.quelle_id.split(":")[0]).sort()).toEqual(["tan", "tgn"]);   // la ligne existe bien en table
    expect(z.map((x) => x.an)).toEqual([null, null]);
    expect(await panneau(db, "eva")).toEqual([]);        // … et le panneau du bureau est vide
    expect(await panneau(db, "anna")).toEqual([]);       // … celui du MA aussi (groupe)
  }, 600_000);

  it("avec 120000 : an = konto:<destinataire>, livrée au MA (390) et au bureau ; 2e message : toujours livrée", async () => {
    const { db, rpc, g } = await welt(); offen.push(db);
    for (const n of ["eva", "tom"]) for (const z of await zeilen(db, n)) expect(z.an, `${n} ${z.quelle_id}`).toBe("konto:" + id(n));
    expect((await zeilen(db, "anna")).map((z) => z.an)).toEqual(["konto:" + id("anna")]);   // MA : le groupe (Alle : c'est elle l'autrice)
    expect((await panneau(db, "eva")).sort()).toEqual(["tan", "tgn"]);
    expect(await panneau(db, "anna")).toEqual(["tgn"]);
    expect(await panneau(db, "tom")).toEqual(["tan"]);
    // 2e message après lecture : la ligne se met à jour, redevient non lue, garde son adresse
    await db.query("update public.notifications set gelesen_am = now() where empfaenger_id = $1", [id("anna")]);
    await rpc("eva", "select public.team_gruppe_senden($1, 'grp-an-0002', 'Nochmal', false)", [g]);
    const a = (await zeilen(db, "anna"))[0];
    expect(a).toMatchObject({ an: "konto:" + id("anna"), gelesen_am: null });
    expect(a.ziel.nachricht).toBe("grp-an-0002");
    // ③ l'adresse d'eva n'est livrée à personne d'autre
    const evaZeile = (await zeilen(db, "eva"))[0];
    for (const n of ["tom", "anna", "ben"]) expect(wirdGeliefert({ an: evaZeile.an, typ: evaZeile.typ, ziel: evaZeile.ziel }, wer(n)), n).toBe(false);
  }, 600_000);
});

describe("② reprise des lignes déjà écrites sans adresse", () => {
  it("seules les lignes tgn:/tan: sans « an » reçoivent konto:<destinataire> ; rien d'autre ne bouge ; aucun DELETE", async () => {
    const { db } = await welt([HOTFIX, ...[...SUITEN, ZENTRAL].filter((f) => migrationsListe().includes(f))]); offen.push(db);
    // un avis voisin sans adresse, d'un autre typ : il ne doit pas bouger
    await db.query("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id) values ($1, 'anderes', 'info', 'X', 'tgn:fremd')", [id("eva")]);
    await db.query("update public.notifications set gelesen_am = '2026-11-18T08:00:00Z' where quelle_id like 'tan:%' and empfaenger_id = $1", [id("eva")]);
    const vor = (await db.query("select id, quelle_id, an, gelesen_am, created_at, absender_id, titel, text from public.notifications order by id")).rows;
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + HOTFIX, "utf8")));
    const nach = (await db.query("select id, quelle_id, an, gelesen_am, created_at, absender_id, titel, text from public.notifications order by id")).rows;
    expect(nach.map((z) => z.id)).toEqual(vor.map((z) => z.id));
    for (let i = 0; i < vor.length; i++) {
      const v = vor[i], n = nach[i];
      expect({ ...n, an: null }, v.quelle_id).toEqual({ ...v, an: null });   // seul « an » peut changer
      const team = /^(tgn:[^:]+|tan:alle):konto:/.test(v.quelle_id || "") && v.an === null;
      expect(n.an, v.quelle_id).toBe(team ? "konto:" + (v.quelle_id.split(":konto:")[1]) : v.an);
    }
    expect((await panneau(db, "eva")).sort()).toEqual(["tan", "tgn"]);
    // rejouable : la 2e pose ne change rien
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + HOTFIX, "utf8")));
    expect((await db.query("select id, quelle_id, an, gelesen_am, created_at, absender_id, titel, text from public.notifications order by id")).rows).toEqual(nach);
  }, 600_000);
});
