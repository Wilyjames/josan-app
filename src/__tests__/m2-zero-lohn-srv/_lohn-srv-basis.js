// ============================================================
//  M2 · ZÉRO LOHN SERVEUR — BANCS DE CONSTAT (12.11.2026), le décor commun.
//
//  Source : docs/AUDIT-1111/lohn.md:121 (origin/m2/synthese-audits-1111),
//  « Serveur : aucune garde de mois clos sur … Abzüge (sonstige_antraege) ;
//  module abschluss ; fichiers de paie (bucket, meine_lohnabrechnungen) ;
//  file hors ligne des clés de paie ; tables miroirs ».
//
//  Base : TOUTES les migrations, le seed, les droits de PRODUCTION
//  (droits-fuites/_basis.js : rollenrechte-produktion.json, interrupteurs de
//  prod, 15 profils Dispo + le Mitarbeiter), puis un petit monde de paie :
//  septembre 2026 CLOS (state:monatsabschluss ET table monatsabschluesse),
//  octobre ouvert ; deux salariés (Anna Arndt, liée au compte « ma », et Bert
//  Brandt, liée au compte « ma2 » ajouté ici) ; deux Vorschüsse ; une retenue
//  Kraftstoff ; deux Lohnabrechnungen (state:lohn + file:…).
//
//  CONVENTION DE CONSTAT (comme PSP_PROD=1 de zero-plansperre-1111, et
//  S_PAIE_ROT / DF_ROT) : chaque mesure d'un défaut s'écrit
//      expect(ist).toEqual(SOLL ? <attendu corrigé> : <constat de la prod>)
//  — par défaut le banc est VERT sur la prod et FIGE le constat (il rougit le
//  jour où le serveur change : on bascule alors l'attente, rien n'est sauté) ;
//  LOHN_SRV_SOLL=1 joue les attentes corrigées sur la prod : il ROUGIT, et
//  chaque rouge est une faute listée dans le rapport. Les témoins (gestes
//  légitimes, gardes qui tiennent) s'affirment dans les deux modes.
//  DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

export const SOLL = process.env.LOHN_SRV_SOLL === "1";
export const ZU = "2026-09";      // mois clos
export const OFFEN = "2026-10";   // mois ouvert
export const MA1 = "e0000000-0000-4000-8000-000000aa0001";
export const MA2 = "e0000000-0000-4000-8000-000000aa0002";
const MA2_KONTO = "00000000-0000-4000-8000-000006110641";

export const SONST = {
  antraege: [
    { id: "v1", typ: "vorschuss", mitarbeiterId: "anna-a", name: "Anna Arndt", betrag: 300, status: "genehmigt", abzuege: [] },
    { id: "v2", typ: "vorschuss", mitarbeiterId: "bert-b", name: "Bert Brandt", betrag: 100, status: "abgezogen",
      abzugMonat: ZU, abzugBetrag: 100, abzuege: [{ monat: ZU, betrag: 100 }] },
  ],
  checkins: [],
};
export const FUEL = { anfragen: [], lohnabzuege: [{ id: "k1", maId: "anna-a", monat: ZU, betrag: 50 }, { id: "k0", maId: "anna-a", monat: OFFEN, betrag: 20 }] };
export const LOHN = [
  { id: "l1", maId: "anna-a", monat: ZU, fname: "abrechnung-anna-2026-09.pdf", fileId: "lsbf1", ts: "2026-10-05T08:00:00.000Z" },
  { id: "l2", maId: "bert-b", monat: ZU, fname: "abrechnung-bert-2026-09.pdf", fileId: "lsbf2", ts: "2026-10-05T08:00:00.000Z" },
];
export const DATEI = (n) => ({ name: `abrechnung-${n}.pdf`, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" });
export const ABSCHLUSS = { [ZU]: { status: "geschlossen", geschlossenVon: "Lena Lohn", geschlossenAm: "2026-10-03T09:00:00.000Z" }, [OFFEN]: { status: "offen" } };

export const KONTEN_LSB = { ...KONTEN, ma2: { sub: MA2_KONTO, role: "mitarbeiter", maId: "bert-b", name: "Bert Brandt" } };

/** La base de prod + le monde de paie. */
export async function lohnWeltAufbauen() {
  const db = await basisAufbauen();
  const q = async (t, p) => (await db.query(t, p)).rows;
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Anna Arndt', 'anna-a'), ($2, 'Bert Brandt', 'bert-b')", [MA1, MA2]);
  await q("insert into auth.users (id, email) values ($1, 'ma2@df.test')", [MA2_KONTO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma2@df.test', 'mitarbeiter', 'bert-b', 'Bert Brandt')", [MA2_KONTO]);
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [MA1, KONTEN.ma.sub]);
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [MA2, MA2_KONTO]);
  await weltZuruecksetzen(db);
  return db;
}

/** Remet les clés du monde (postgres, hors RLS) : chaque mesure part du même état. */
export async function weltZuruecksetzen(db) {
  const set = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  await set("state:monatsabschluss", ABSCHLUSS);
  await db.query("insert into public.monatsabschluesse (kanal, monat, status) values ('baustelle', $1, 'geschlossen') on conflict (kanal, monat) do update set status = 'geschlossen'", [ZU]);
  await set("state:sonstige_antraege", SONST);
  await set("state:fuelreq", FUEL);
  await set("state:lohn", LOHN);
  await set("file:lsbf1", DATEI("anna"));
  await set("file:lsbf2", DATEI("bert"));
}

/** Session REST de `name` (comme droits-fuites/_basis.js#als, avec le second salarié). */
async function sitzung(db, name, fn) {
  const k = KONTEN_LSB[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le texte du dernier refus (pour nommer la garde qui a parlé). */
export const MELDUNG = { text: "" };

/** Un geste dans une transaction ANNULÉE : "ok:<n lignes>", "0" (aucune ligne,
 *  la RLS cache), ou le SQLSTATE. Le point de sauvegarde garde la transaction
 *  vivante pour rendre le rôle proprement après un refus. */
export async function versuch(db, name, sql, params = [], nachher = null) {
  await db.exec("begin");
  try {
    return await sitzung(db, name, async () => {
      await db.exec("savepoint lsb");
      try {
        const r = (await db.query(sql, params)).rows;
        const extra = nachher ? await nachher(r) : undefined;
        return extra === undefined ? (r.length ? `ok:${r.length}` : "0") : extra;
      } catch (e) { await db.exec("rollback to savepoint lsb"); MELDUNG.text = String(e.message || e); return e.code || MELDUNG.text; }
    });
  } finally { await db.exec("rollback"); }
}

/** Lecture sous un rôle (pas de transaction : lecture seule). */
export const lesen = (db, name, sql, params = []) => sitzung(db, name, async () => (await db.query(sql, params)).rows);

/** L'écriture d'une clé telle que le client l'envoie (supabase.js:399, set avec version lue). */
export const KV_UPDATE = "update public.app_state set value = $2, version = version + 1 where key = $1 returning key";
/** Le repli sans version (supabase.js:423, upsert). */
export const KV_UPSERT = "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value returning key";

export const geschlossen = async (db, monat) => (await db.query("select public.lohnmonat_geschlossen($1, '') g", [monat])).rows[0].g;
export const kopie = (x) => JSON.parse(JSON.stringify(x));
