// ============================================================
//  HOTFIX 30.11.2026 · B6bis — « PLAN SENDEN » DE BOUT EN BOUT SOUS LES INTERRUPTEURS DE PROD : AUCUNE ALARME.
//  Prod : app_config.kv_spiegel.wa = "an", read_from["kv.spiegel_fehler_alarm"] = "ein",
//  read_from["kvs:wa"] = "tables". Avant 20261129960200/960300, chaque clé « <tag>#<maId> » écrite par
//  « Plan senden » levait une erreur du miroir kvs_wa (kv_spiegel_fehler), et l'alarme horaire
//  kv_spiegel_fehler_alarm() (20261113433230, pg_cron minute 17) sonnait une cloche « wichtig » à la Chefin et à
//  l'Administrator (glocke_empfaenger('dispo:chefin')) toutes les heures où un envoi avait eu lieu.
//  LE CHEMIN RÉEL :
//   · la Dispo lit state:wa par la porte kv_tabellen_lesen (src/supabase.js get → ueberTabellenLesen), sous RLS ;
//   · « Plan senden » par la VRAIE fonction planAnAlleSenden (planSenden.js), mae:client = an comme en prod :
//     setWaState reçoit la vue lue et y ajoute les clés par nom ET « <tag>#<maId> » (waMaIdEintraege) ;
//   · l'écriture : le CAS de src/supabase.js set (update app_state set value, version = v + 1, updated_at
//     where key and version = v), sous la session REST du compte Dispo — les déclencheurs d'app_state
//     (kv_spiegel → kvs_wa, kv_lese_form) tournent comme en prod ;
//   · l'alarme : public.kv_spiegel_fehler_alarm() telle que pg_cron l'appelle.
//  (a) aucune ligne dans kv_spiegel_fehler ; (b) l'alarme ne sonne pas (« still », aucune cloche) ;
//  (c) la lecture Dispo (kv_tabellen_lesen) rend les clés « # », depuis les tables, sans repli.
//  ROUGE sur 6d83ec88a4 (sans 960200/960300/20261130180000) : (a), (b) — et (c′) (la lecture retombe sur le KV,
//  « spiegel_fehler »). Monde de la matrice RLS (m2-s-droits/_welt.js : toutes les migrations de l'arbre).
//  DONNÉES INVENTÉES (« Probe Eins », « Probe Zwei », pk-1, pk-2).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
const MAE = vi.hoisted(() => ({ an: true }));
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => MAE.an }));   // mae:client = an comme en prod
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";

const KW50 = { kw: 50, tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z" };
const KW51 = { kw: 51, tag: "14.12-20.12.26", monday: "2026-12-13T23:00:00.000Z" };
const EINS = { name: "Probe Eins", maId: "pk-1" };
const ZWEI = { name: "Probe Zwei", maId: "pk-2" };
const RAUTE = /^[^_#]+#/;   // le filtre de 960200
const rauten = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => RAUTE.test(k)));
const DISPO = KONTEN.einsatzleiter;

let db;
const als = async (konto, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
/** src/supabase.js get : la porte, sous la session de la Dispo. */
const lies = () => als(DISPO, async () => (await db.query("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen(array['state:wa'])")).rows[0]);
/** src/supabase.js set (kannCas) : le CAS sur la version lue, sous la session de la Dispo. */
const schreiben = (value, v) => als(DISPO, async () => (await db.query(
  "update public.app_state set value = $1, version = $2 + 1, updated_at = now() where key = 'state:wa' and version = $2 returning version",
  [JSON.stringify(value), v])).rows);
const kv = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:wa'")).rows[0].value);
const fehlerZeilen = async () => (await db.query("select domaene, schluessel, sqlstate from public.kv_spiegel_fehler order by id")).rows;
const alarm = async () => (await db.query("select public.kv_spiegel_fehler_alarm() r")).rows[0].r;
const glocken = async () => Number((await db.query("select count(*) n from public.notifications where typ = 'kv_spiegel_fehler'")).rows[0].n);

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Une semaine à un Kasten : chaque personne aux jours `tage`, ligne `pi`. */
function woche(k, wer) {
  return { tag: k.tag, monday: k.monday, blocks: [{
    addr: "Probeweg 1", rechnr: "", titles: Array(7).fill("Baustelle Nord"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${k.kw}-0-${d}`, uhrzeit: wer.some((x) => x.tage.includes(d)) ? "07:00-15:00" : "", kunde: wer.some((x) => x.tage.includes(d)) ? "Kunde X" : "" })),
    pers: wer.map((x) => ({ perDay: Array(7).fill(null).map((_, d) => (x.tage.includes(d) ? { funktion: "SAS", gemeldet: x.name, abgerechnet: "", auto: "", maId: x.maId } : leer())) })),
    mat: [],
  }] };
}
/** « Plan senden » par la vraie fonction, sur la vue que la Dispo vient de lire ; rend state:wa à écrire. */
async function senden(w, wer, waGelesen) {
  const stammdaten = { mitarbeiter: wer.map((x) => ({ id: x.maId, name: x.name })) };
  let wa = waGelesen, msgs = [], ohne = {};
  const r = await planAnAlleSenden({ week: w, wi: 0, hinweise: {}, stammdaten, wochen: [], eins: null,
    setMsgs: (f) => { msgs = typeof f === "function" ? f(msgs) : f; return true; },
    setWaState: (f) => { wa = typeof f === "function" ? f(wa) : f; return true; },
    setWaOhne: async (f) => { ohne = f(ohne); return true; },
    kopieSchreiben: async () => {}, toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {},
    antraege: [], freigaben: null, statusMap: new Map() });
  expect(r, "l'envoi part").toBe(true);
  expect(msgs.map((m) => m.name).sort()).toEqual(wer.map((x) => x.name).sort());
  return wa;
}
/** Un « Plan senden » complet : lire (porte), envoyer, écrire (CAS). Rend ce qui a été écrit. */
async function planSenden(w, wer) {
  const z = await lies();
  const wa = await senden(w, wer, z && z.da ? JSON.parse(z.value) : {});
  expect(Object.keys(rauten(wa)).length, "l'envoi écrit des clés « <tag>#<maId> »").toBeGreaterThan(0);
  expect(Object.keys(wa).some((k) => k.startsWith(`${w.tag}_`)), "et des clés par nom").toBe(true);
  const r = await schreiben(wa, z.version);
  expect(r.length, "le CAS passe (la Dispo écrit state:wa)").toBe(1);
  return wa;
}

let erst, zweit, alarmNach;
beforeAll(async () => {
  db = await weltAufbauen();
  // les interrupteurs de prod
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"kvs:wa": "tables", "kv.spiegel_fehler_alarm": "ein"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:wa', '{}', 1, now()) on conflict (key) do update set value = excluded.value, version = 1");
  // l'horloge de l'alarme part de zéro : rien d'avant le scénario
  await db.exec("delete from public.wochenplan_versand; delete from public.kv_spiegel_fehler");
  expect((await alarm()).ergebnis).toBe("still");
  await db.exec("delete from public.notifications where typ = 'kv_spiegel_fehler'");
  // deux « Plan senden » (deux semaines), le second construit sur la vue Dispo relue après le premier
  erst = await planSenden(woche(KW50, [{ ...EINS, tage: [0, 2, 4] }, { ...ZWEI, tage: [1, 3] }]), [EINS, ZWEI]);
  zweit = await planSenden(woche(KW51, [{ ...EINS, tage: [1] }]), [EINS]);
  alarmNach = await alarm();   // le passage horaire de pg_cron
}, 900000);
afterAll(async () => { await db?.close(); });

describe("« Plan senden » sous kv_spiegel.wa = an, kv.spiegel_fehler_alarm = ein, kvs:wa = tables", () => {
  it("le décor : les interrupteurs de prod ; les clés « # » des deux envois sont dans le KV", async () => {
    const c = (await db.query("select (select value from public.app_config where key = 'kv_spiegel') s, (select value from public.app_config where key = 'read_from') r")).rows[0];
    expect(c.s.wa).toBe("an");
    expect(c.r).toMatchObject({ "kvs:wa": "tables", "kv.spiegel_fehler_alarm": "ein" });
    const k = await kv();
    expect(k).toEqual(zweit);
    expect(Object.keys(rauten(k)).sort()).toEqual([`${KW50.tag}#pk-1`, `${KW50.tag}#pk-2`, `${KW51.tag}#pk-1`]);
    expect(k[`${KW50.tag}#pk-1`].s.sort()).toEqual(["s50-0-0", "s50-0-2", "s50-0-4"]);
    expect(rauten(erst)).toEqual(Object.fromEntries(Object.entries(rauten(k)).filter(([x]) => x.startsWith(KW50.tag))));
  });

  it("(a) aucune ligne dans kv_spiegel_fehler (aucun domaine) ; le miroir a posé les lignes par nom, aucune ligne « # » ; la parité ne compte rien", async () => {
    expect(await fehlerZeilen()).toEqual([]);
    const t = (await db.query("select woche_tag || '_' || name_schluessel k from public.wochenplan_versand order by 1")).rows.map((x) => x.k);
    expect(t).toEqual(Object.keys(zweit).filter((x) => !RAUTE.test(x)).sort());
    const p = (await db.query("select public.kvs_wa_paritaet() p")).rows[0].p;
    expect(p).toMatchObject({ unlesbar: 0, fehlt: 0, ueberzaehlig: 0, abweichend: 0, fehler_24h: 0 });
    expect(p.kv, "parité kv = tabelle").toBe(p.tabelle);
  });

  it("(b) l'alarme horaire kv_spiegel_fehler_alarm() ne sonne pas : « still », aucune cloche à la Chefin ni à l'Administrator", async () => {
    expect(alarmNach).toMatchObject({ ergebnis: "still", neu: 0 });
    expect(await glocken()).toBe(0);
    expect(Number((await db.query("select count(*) n from public.glocke_empfaenger('dispo:chefin') e")).rows[0].n), "il y a bien des destinataires : le silence n'est pas un défaut d'adresse").toBeGreaterThan(0);
  });

  it("(c) la lecture Dispo par kv_tabellen_lesen rend les clés « # », valeur du KV telle quelle", async () => {
    const z = await lies();
    const v = JSON.parse(z.value);
    expect(rauten(v)).toEqual(rauten(zweit));
    expect(v).toEqual(zweit);
  });

  it("(c′) … depuis les tables, sans repli sur le KV (quelle « tabellen », aucune abweichung)", async () => {
    const z = await lies();
    expect({ quelle: z.quelle, abweichung: z.abweichung }).toEqual({ quelle: "tabellen", abweichung: null });
  });
});
