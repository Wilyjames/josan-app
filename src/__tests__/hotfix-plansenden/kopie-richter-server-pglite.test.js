// ============================================================
//  07.11.2026 · HOTFIX « PLAN SENDEN » · SERVEUR — le juge
//  `schicht_sicht_fuer_ma` lit la COPIE ENVOYÉE (index 17 du jour), par
//  personne (migration 20261107138000).
//
//  Le cas de prod (KW46, noms inventés) : envoi à MA-1, puis retrait d'un
//  collègue du Kasten → le Kasten-jour re-daté APRÈS l'envoi. Sans le
//  fichier, le serveur dit « nach_versand » et refuse de confirmer des cases
//  que MA-1 voit (le client les montre par sa copie) — ROUGE ; avec, « ok ».
//  Témoins : une case AJOUTÉE après l'envoi (pas de copie) reste refusée ;
//  un envoi sans aucune copie (avant le hotfix) suit la règle ② d'hier.
//  Parité : le même monde jugé par le client (zelleSichtbar).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { zelleSichtbar, zelleBestaetigbar } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const K = await import("../../lib/planKopie.js").catch(() => ({}));
const kopieStempeln = K.kopieStempeln || ((w) => w);

const DATEI = "20261107138000_hotfix_plansenden_kopie_richter.sql";
const P89 = "20261113433810_p89_schicht_sicht_pro_zelle.sql";
const MA = "00000000-0000-4000-8000-00000000c001";
const NAME = "MA-1 Test";
const KOLL = "Kollege Test";
const BAU = "00000000-0000-4000-8000-00000000c0b1";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const ENVOI = "2026-11-06T16:30:00.000Z";
const NACH = "2026-11-06T16:36:09.000Z";
const HEUTE = "2026-11-07";
const T = 120000;

//  Lun–jeu : MA-1 et le collègue ; vendredi : MA-1 AJOUTÉ après l'envoi.
function woche({ mitKopie = true } = {}) {
  const zelle = (name, tage) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const w0 = unpackWeek(packWeek({ tag: TAG, monday: MONTAG, blocks: [{
    addr: "Musterweg 1", rechnr: "", titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 5 ? "07:00-15:00" : "" })),
    pers: [zelle(KOLL, [0, 1, 2, 3]), zelle(NAME, [0, 1, 2, 3])], mat: [] }] }));
  const gesendet = mitKopie ? kopieStempeln(w0, [NAME, KOLL], ENVOI) : w0;
  //  Après l'envoi : le collègue part, MA-1 gagne le vendredi ; le planificateur
  //  re-date tout le Kasten (stand par Kasten-jour).
  const w = JSON.parse(JSON.stringify(gesendet));
  w.blocks[0].pers.splice(0, 1);
  w.blocks[0].pers[0].perDay[4] = { funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" };
  w.blocks[0].days = w.blocks[0].days.map((D) => ({ ...D, stand: { am: NACH, von: "EL" } }));
  return unpackWeek(packWeek(w));
}

async function welt({ mitFix = true, mitKopie = true } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  //  ACTE A.mig 15.11 (P89) : 20261113433810 recrée schicht_sicht_fuer_ma avec le corps de 138000 À L'OCTET
  //  (plus un bloc sous read_from["plan:sicht_pro_zelle"] AUS). Le monde SANS 138000 l'écarte donc aussi,
  //  sinon il porterait le juge de 138000 par 433810. Aucune assertion changée.
  for (const f of migrationsListe()) if (mitFix || (f !== DATEI && f !== P89)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, NAME]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  const w = woche({ mitKopie });
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(w))]);
  await db.query("insert into public.app_state (key, value) values ('state:wa', $1)",
    [JSON.stringify({ [wKey(TAG, NAME)]: ENVOI, [wKey(TAG, KOLL)]: ENVOI })]);
  return { db, w };
}
const sicht = async (db, d, heute = HEUTE) => (await db.query("select public.schicht_sicht_fuer_ma($1, $2, $3::date) s",
  [`plan:${TAG}:b0:t${d}`, MA, heute])).rows[0].s;
const client = (w, d) => zelleSichtbar({ week: w, block: w.blocks[0], d, zellName: NAME,
  waState: { [wKey(TAG, NAME)]: ENVOI }, heute: HEUTE });

describe("le juge serveur lit la copie envoyée, par personne", () => {
  it("SANS le fichier : les cases de MA-1 re-datées par le retrait du collègue sont refusées — le défaut", async () => {
    const { db } = await welt({ mitFix: false });
    expect(await sicht(db, 1)).toBe("nach_versand");
  }, T);
  it("AVEC : lun–jeu « ok » (sa copie, même sid) ; le vendredi ajouté après l'envoi « nach_versand » ; parité client", async () => {
    const { db, w } = await welt();
    for (const d of [0, 1, 2, 3]) {
      expect(await sicht(db, d), `jour ${d}`).toBe("ok");
      expect(client(w, d), `client jour ${d}`).toBe(true);
      expect(zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: NAME,
        waState: { [wKey(TAG, NAME)]: ENVOI }, heute: HEUTE }), `client confirmable ${d}`).toBe(true);
    }
    expect(await sicht(db, 4)).toBe("nach_versand");
    expect(client(w, 4)).toBe(false);
  }, T);
  it("jour passé : « ok » même sans copie (une correction après coup n'efface pas un jour travaillé)", async () => {
    const { db } = await welt();
    expect(await sicht(db, 4, "2026-11-20")).toBe("ok");
  }, T);
  it("témoin transition : un envoi sans aucune copie suit la règle ② d'hier (client : visible, non confirmable — 822355e74)", async () => {
    const { db, w } = await welt({ mitKopie: false });
    expect(await sicht(db, 1)).toBe("nach_versand");
    expect(client(w, 1)).toBe(true);
    expect(zelleBestaetigbar({ week: w, block: w.blocks[0], d: 1, zellName: NAME,
      waState: { [wKey(TAG, NAME)]: ENVOI }, heute: HEUTE })).toBe(false);
  }, T);
  it("une copie d'un AUTRE sid (jour recopié) ne vaut rien", async () => {
    const { db } = await welt();
    const r = await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG]);
    const p = typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value;
    p.blocks[0].d[2][13] = "autre-sid";
    await db.query("update public.app_state set value = $2 where key = $1", ["plan:week:" + TAG, JSON.stringify(p)]);
    expect(await sicht(db, 2)).toBe("nach_versand");
  }, T);
});
