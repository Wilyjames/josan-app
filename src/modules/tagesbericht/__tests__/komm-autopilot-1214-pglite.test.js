// ============================================================
//  AUTO-KOMM (14.12.2026) — 20261214190000_komm_autopilot_1214, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, RLS, classe, aucun DELETE, aucune paie, inverse sans effacement
//   ② clés AUS (l'une ou l'autre) : le tic ne touche à rien, la lecture rend {an:false} ; anon, Mitarbeiter → refus
//   ③ A3 Weitergabe (72 Std.) : absent → refusée tout de suite ; 23/47/71 Std. et jour même → restent ; 72 Std. → acceptée ;
//      cloches à +24 et +48 (dernière), réponse = chaîne arrêtée, plafond 3 cloches de rappel par destinataire et par jour ;
//      déjà la tâche → refusée ; cloches à l'offrant et à la personne ; trace « automatisch »
//   ④ A2 Glocke erlischt : cloche netz:motor d'une étape close / d'un geste hinfällig retirée ; étape ouverte : gardée ;
//      cloche d'une offre décidée retirée ; jamais une ligne effacée
//   ⑤ A1 Vertretung : le tic appelle tagesbericht_uebergabe_glocken (sous les clés du module), sans erreur
//   ⑤b A4 / A5 par la cloche « Übergabe offen » (komm:uebergabe-erinnerung ; tagesbericht_auto_glocke_1128 intacte) : ce
//      qui reste de l'Übergabe y est nommé, clés AN seulement ; fait → la ligne disparaît, la cloche se retire
//   ⑥ rejeu : un second tic ne refait rien ; écran : automatisch_heute, wartet
//   ⑦ inverse : tic neutre, trace gardée
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214190000_komm_autopilot_1214.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const sub = (k) => KONTEN[k].sub;
let W;
let H;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  const tick = () => als("service", "select public.komm_autopilot_1214_ticken() r");
  const heute = (k) => als(k, "select public.komm_autopilot_1214_heute() r");
  const status = async (id) => (await q("select status from public.tagesbericht_weitergaben where id = $1", [id]))[0].status;
  const spur = async () => Number((await q("select count(*) n from public.komm_autopilot_1214_spur"))[0].n);
  const glocke = async (empf, quelle) => (await q("select zurueckgezogen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2", [empf, quelle]))[0];
  return { q, als, schalter, ohne, tick, heute, status, spur, glocke };
};

const VON = "teamleiter";
const AN = "einsatzleiter";
const ABWESEND = "unterkunft";
const T = "00000000-0000-4000-8000-00000000c0";   // + 2 chiffres
const tagBerlin = async (plus) => (await H.q("select (((now() at time zone 'Europe/Berlin')::date) + $1::int)::text d", [plus]))[0].d;

async function angebot(nr, an, datumPlus, alterStunden) {
  const id = `${T}${String(nr).padStart(2, "0")}`;
  const thema = `${T}${String(50 + nr).padStart(2, "0")}`;
  await H.q(`insert into public.tagesbericht_themen (id, funktion_id, titel, gueltig_ab) values ($1, 'banc_komm', $2, date '2026-01-01')`, [thema, `Banc Aufgabe ${nr}`]);
  await H.q(`insert into public.tagesbericht_weitergaben (id, thema_id, datum, von, an, client_id, erstellt_am)
             values ($1, $2, ((now() at time zone 'Europe/Berlin')::date) + $3::int, $4, $5, $6, now() - make_interval(hours => $7::int))`,
    [id, thema, datumPlus, sub(VON), sub(an), `banc-komm-${nr}-xx`, alterStunden]);
  await H.q(`select public.notification_upsert($1, 'tagesbericht_weitergabe', 'wichtig'::public.notification_prioritaet, 'Banc', 'Banc',
             '{"view":"tagesbericht"}'::jsonb, $2, null, true)`, [sub(an), `tb:wg:${id}:konto:${sub(an)}`]);
  return id;
}

async function netzGlocke(nr, geschlossen, zustand = "ausgefuehrt") {
  const v = (await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, stand, geschlossen_am, geschlossen_von, grund)
    values ('banc_komm', 1, $1, 'motor', $2, $3, $4, $5) returning id`,
    [`banc:komm:${nr}`, geschlossen ? "geschlossen" : "offen", geschlossen ? new Date().toISOString() : null, geschlossen ? "motor" : null, geschlossen ? "erledigt" : null]))[0].id;
  const a = (await H.q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, zustand)
    values ($1, 'erinnern', $2, 'banc_komm', 1, $3, 3, $4) returning id`, [`banc:komm:akt:${nr}`, v, `banc:komm:${nr}`, zustand]))[0].id;
  await H.q(`select public.notification_upsert($1, 'netz_motor', 'wichtig'::public.notification_prioritaet, 'Banc', 'Banc',
             '{"view":"tagesbericht"}'::jsonb, $2, null, true)`, [sub(AN), `netz:motor:${a}`]);
  return `netz:motor:${a}`;
}

let O = {};
beforeAll(async () => {
  W = await weltAufbauen();
  H = helfer(W.db || W);
  await H.q("insert into public.tagesbericht_funktionen (id, name) values ('banc_komm', 'Banc Kommunikation') on conflict do nothing");
  await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ('${T}99', $1, ((now() at time zone 'Europe/Berlin')::date) - 1, ((now() at time zone 'Europe/Berlin')::date) + 5, 'leitung')`, [sub(ABWESEND)]);
  O.abwesend = await angebot(1, ABWESEND, 1, 1);
  O.jung = await angebot(2, AN, 2, 23);   // A3 (propriétaire, 14.12) : 72 Std., cloches à +24 et +48
  O.h47 = await angebot(5, AN, 4, 47);
  O.h71 = await angebot(6, AN, 5, 71);
  O.alt = await angebot(3, AN, 6, 72);
  O.heute = await angebot(4, AN, 0, 1);   // le jour même : plus d'acceptation, seul le délai décide
  O.antwort = await angebot(7, AN, 6, 50);   // répondue à 50 Std. : la chaîne s'arrête
  await H.q("update public.tagesbericht_weitergaben set status = 'abgelehnt', entschieden_am = now() where id = $1", [O.antwort]);
  O.plafond = [];
  for (const nr of [8, 9, 10, 11]) O.plafond.push(await angebot(nr, "qm", 1, 30));
  O.netzZu = await netzGlocke(1, true);
  O.netzOffen = await netzGlocke(2, false);
  O.netzHin = await netzGlocke(3, false, "hinfaellig");
  // A4 : banc_komm2, titulaire VON absent (fenêtre), Vertretung AN ; une Übergabe-Notiz non quittiert
  // A5 : banc_komm3, titulaire qm, fenêtre finie avant-hier, Vertretung material ; aucune Rückgabe
  // 26.12.2026 : une Vertretung ne porte la fonction qu'un jour OUVRÉ. L'essai regarde donc le prochain (aujourd'hui, si c'en est un) : il ne rougit plus le week-end ni aux fêtes.
  O.wt = (await H.q("select d::date::text d from generate_series(public.tagesbericht_heute(), public.tagesbericht_heute() + 14, interval '1 day') d where (public.tagesbericht_traeger_am('banc_komm', d::date) ->> 'werktag')::boolean order by 1 limit 1"))[0].d;
  await H.q("insert into public.tagesbericht_funktionen (id, name) values ('banc_komm2', 'Banc Zwei'), ('banc_komm3', 'Banc Drei') on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    ('${T}81', $1, 'banc_komm2', 'haupt', date '2026-01-01', null), ('${T}82', $2, 'banc_komm2', 'vertretung', date '2026-01-01', 1),
    ('${T}83', $3, 'banc_komm3', 'haupt', date '2026-01-01', null), ('${T}84', $4, 'banc_komm3', 'vertretung', date '2026-01-01', 1)`,
    [sub(VON), sub(AN), sub("qm"), sub("material")]);
  await H.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values
    ('${T}85', $1, ((now() at time zone 'Europe/Berlin')::date) - 1, $3::date + 3, 'leitung'),
    ('${T}86', $2, $3::date - 6, $3::date - 2, 'leitung')`, [sub(VON), sub("qm"), O.wt]);
  O.notiz = (await H.q(`insert into public.tagesbericht_uebergaben (fenster_id, funktion_id, profil_id, text) values ('${T}85', 'banc_komm2', $1, 'Banc Notiz') returning id`, [sub(VON)]))[0].id;
  const a4 = (await H.q(`select public.tagesbericht_traeger_am('banc_komm2', $3::date) ->> 'art' = 'vertretung'
    and $3::date = any (public.tagesbericht_uebergabe_tage($1, $2)) r`, [O.notiz, sub(AN), O.wt]))[0].r;
  O.a4Erwartet = !!a4;
}, 600000);
afterAll(async () => { if (W && W.close) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, classe, aucun DELETE, aucune paie, inverse sans effacement", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)/i);
    expect(code).toContain("alter table public.komm_autopilot_1214_spur enable row level security");
    expect(code).not.toMatch(/public\.lohn|lohnsaetze|kvs:|abwesenheiten\b/i);
    for (const k of ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "planung:arbzg_streng", "gf:profil_v2"]) expect(code).not.toContain(k);
    expect([...code.matchAll(/security definer\s+set search_path = ''/g)].length).toBe([...code.matchAll(/create or replace function/g)].length);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    const kl = await H.q("select klasse from public.tabellen_klassen where tabelle = 'komm_autopilot_1214_spur'");
    expect(kl.map((r) => r.klasse)).toEqual(["system"]);
    expect(await H.als("teamleiter", "select count(*) r from public.komm_autopilot_1214_spur")).toBe("42501");
    expect(await H.als("teamleiter", "select public.komm_autopilot_1214_ticken() r")).toBe("42501");
  });
});

describe("② clés AUS : l'app d'aujourd'hui", () => {
  it("aucune clé, ou la maîtresse seule, ou la clé du domaine seule : rien ne bouge", async () => {
    await H.schalter({ "tagesbericht:modul": "an", "tagesbericht:dialog": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an",
      "tagesbericht:uebergabe_quittung": "an", "tagesbericht:rueckgabe": "an" });
    for (const o of [{}, { "zwilling:autopilot_1214": "an" }, { "autopilot:komm_1214": "an", "zwilling:autopilot_1214": "aus" }]) {
      await H.ohne("zwilling:autopilot_1214"); await H.ohne("autopilot:komm_1214");
      if (Object.keys(o).length) await H.schalter(o);
      expect(await H.tick()).toEqual({ an: false });
      expect(await H.heute(AN)).toEqual({ an: false });
    }
    expect(await H.spur()).toBe(0);
    expect(await H.als("service", `select public.komm_autopilot_1214_tb_zusatz('${sub("material")}', public.tagesbericht_heute()) r`)).toEqual([]);
    for (const id of [O.abwesend, O.jung, O.h47, O.h71, O.alt, O.heute, ...O.plafond]) expect(await H.status(id)).toBe("angeboten");
    expect((await H.glocke(sub(AN), O.netzZu)).zurueckgezogen_am).toBeNull();
  });
  it("refus : anon, Mitarbeiter, sans profil", async () => {
    expect(await H.heute("anon")).toMatch(/^(42501|28000)$/);
    expect(await H.heute("ma")).toBe("42501");
    expect(await H.heute("ohne")).toBe("42501");
  });
});

describe("③ ④ ⑤ clés AN", () => {
  let r;
  it("le tic passe", async () => {
    await H.schalter({ "autopilot:komm_1214": "an", "zwilling:autopilot_1214": "an" });
    r = await H.tick();
    expect(r.an).toBe(true);
    expect(r.weitergaben).toMatchObject({ gelaufen: true, angenommen: 1, abgelehnt: 1, erinnert: 5 });
    expect(r.vertretung.gelaufen).toBe(true);
  });
  it("A3 : absent refusée ; 23 / 47 / 71 Std. et jour même gardées ; 72 Std. acceptée", async () => {
    expect(await H.status(O.abwesend)).toBe("abgelehnt");
    for (const id of [O.jung, O.h47, O.h71, O.heute]) expect(await H.status(id)).toBe("angeboten");
    expect(await H.status(O.alt)).toBe("angenommen");
    expect(await H.status(O.antwort)).toBe("abgelehnt");
    expect(await H.glocke(sub(VON), `tb:wgd:${O.alt}:konto:${sub(VON)}`)).toBeTruthy();
    expect(await H.glocke(sub(AN), `tb:wga:${O.alt}:konto:${sub(AN)}`)).toBeTruthy();
    expect(await H.glocke(sub(VON), `tb:wgd:${O.abwesend}:konto:${sub(VON)}`)).toBeTruthy();
    expect(await H.glocke(sub(ABWESEND), `tb:wga:${O.abwesend}:konto:${sub(ABWESEND)}`)).toBeUndefined();
  });
  it("A3 : la chaîne de cloches — +24 Erinnerung, +48 dernière, réponse = arrêt, plafond 3 par jour", async () => {
    const e = async (id, k) => H.glocke(sub(AN), `tb:wg:${id}:konto:${sub(AN)}:e${k}`);
    expect(await e(O.jung, 1)).toBeUndefined();
    expect(await e(O.h47, 1)).toBeTruthy();
    expect(await e(O.h71, 2)).toBeTruthy();
    expect(await e(O.h71, 1)).toBeUndefined();   // un palier manqué n'est pas rattrapé
    const t71 = (await H.q("select titel, text from public.notifications where quelle_id = $1", [`tb:wg:${O.h71}:konto:${sub(AN)}:e2`]))[0];
    expect(t71.titel).toMatch(/^Letzte Erinnerung/);
    expect(t71.text).toMatch(/in 1 Std\. automatisch übernommen/);
    expect(await e(O.antwort, 2)).toBeUndefined();
    expect(Number((await H.q("select count(*) n from public.notifications where quelle_id like 'tb:wg:%:e%' and quelle_id like $1", [`tb:wg:${O.antwort}:%`]))[0].n)).toBe(0);
    const qm = await H.q("select count(*)::int n from public.notifications where empfaenger_id = $1 and quelle_id ~ '^tb:wg:.+:e[0-9]+$'", [sub("qm")]);
    expect(qm[0].n).toBe(3);
    expect(await H.glocke(sub(AN), `tb:wga:${O.h71}:konto:${sub(AN)}`)).toBeUndefined();
  });
  it("A2 : cloches d'une offre décidée éteintes, jamais effacées ; netz:motor laissé au moteur du Netz (AUTO)", async () => {
    expect((await H.glocke(sub(AN), O.netzZu)).zurueckgezogen_am).toBeNull();   // une seule main : le retrait est chez AUTO
    expect((await H.glocke(sub(AN), O.netzHin)).zurueckgezogen_am).toBeNull();
    expect((await H.glocke(sub(AN), O.netzOffen)).zurueckgezogen_am).toBeNull();
    expect((await H.glocke(sub(AN), `tb:wg:${O.alt}:konto:${sub(AN)}`)).zurueckgezogen_am).not.toBeNull();
    expect((await H.glocke(sub(AN), `tb:wg:${O.jung}:konto:${sub(AN)}`)).zurueckgezogen_am).toBeNull();
  });
  it("A4 / A5 : la cloche « Übergabe offen » (komm:uebergabe-erinnerung) ; le rappel du Tagesbericht intact ; l'accusé et le texte restent humains", async () => {
    const glocke = (k, senden = true) => H.als("service", `select public.komm_autopilot_1214_uebergabe_glocke('${sub(k)}', '${O.wt}', ${senden}) r`);
    const text = async (k, q = "komm:uebergabe-erinnerung") => ((await H.q("select text from public.notifications where empfaenger_id = $1 and quelle_id = $2 and zurueckgezogen_am is null", [sub(k), q]))[0] || {}).text || "";
    expect(O.a4Erwartet).toBe(true);   // la fonction est portée aujourd'hui par la Vertretung et la note lui est lisible
    expect(["gesendet", "unveraendert"]).toContain(await glocke(AN));   // le tic de ③ a pu la poser déjà (jour ouvré, 07–19 h)
    expect(await text(AN)).toMatch(/^Übergabe: .*Übergabe von Banc Zwei lesen und „Gelesen und übernommen“ bestätigen/);
    expect(await glocke(AN)).toBe("unveraendert");   // une seule cloche vivante, pas de relance tant qu'elle n'est pas lue
    expect(["gesendet", "unveraendert"]).toContain(await glocke("material"));
    expect(await text("material")).toMatch(/Rückgabe-Notiz für Banc Drei schreiben \(bis \d\d\.\d\d\.\)/);
    expect(Number((await H.q("select count(*) n from public.notifications where quelle_id = 'komm:uebergabe-erinnerung' and zurueckgezogen_am is null"))[0].n)).toBe(2);
    await H.als("service", `select public.tagesbericht_auto_glocke_1128('${sub(AN)}', public.tagesbericht_heute(), false, true) r`);
    expect(await text(AN, "tagesbericht:auto-erinnerung")).not.toMatch(/Übergabe/);   // tagesbericht_auto_glocke_1128 : le corps d'hier, rien ajouté
    expect(MIG).not.toMatch(/function public\.tagesbericht_auto_glocke_1128/);
    expect(Number((await H.q("select count(*) n from public.tagesbericht_uebergabe_quittungen"))[0].n)).toBe(0);
    expect(Number((await H.q("select count(*) n from public.tagesbericht_rueckgaben"))[0].n)).toBe(0);
  });
  it("A5 : Rückgabe écrite → la ligne disparaît et la cloche se retire (plus rien d'ouvert) ; hors heures d'envoi : rien de posé", async () => {
    await H.q(`insert into public.tagesbericht_rueckgaben (fenster_id, funktion_id, profil_id, text) values ('${T}86', 'banc_komm3', $1, 'Banc')`, [sub("material")]);
    expect(await H.als("service", `select public.komm_autopilot_1214_tb_zusatz('${sub("material")}', '${O.wt}') r`)).toEqual([]);
    expect(await H.als("service", `select public.komm_autopilot_1214_uebergabe_glocke('${sub("material")}', '${O.wt}', false) r`)).toBe("zurueckgezogen");
    expect(await H.q("select 1 from public.notifications where empfaenger_id = $1 and quelle_id = 'komm:uebergabe-erinnerung' and zurueckgezogen_am is null", [sub("material")])).toEqual([]);
    await H.q("update public.notifications set zurueckgezogen_am = now() where empfaenger_id = $1 and quelle_id = 'komm:uebergabe-erinnerung'", [sub(AN)]);
    expect(await H.als("service", `select public.komm_autopilot_1214_uebergabe_glocke('${sub(AN)}', '${O.wt}', false) r`)).toBe("nichts");   // la nuit : ni posée ni rallumée
    expect(await H.als("service", `select public.komm_autopilot_1214_uebergabe_glocke('${sub(AN)}', '${O.wt}', true) r`)).toBe("gesendet");
  });
  it("trace « automatisch » : raison, jamais un nom", async () => {
    const s = await H.q("select art, grund, anzahl, bezug from public.komm_autopilot_1214_spur order by id");
    expect(s.map((x) => x.art)).toEqual(expect.arrayContaining(["weitergabe_angenommen", "weitergabe_abgelehnt", "weitergabe_glocke_erloschen", "weitergabe_erinnerung"]));
    const txt = J(s);
    for (const k of Object.values(KONTEN)) if (k.name) expect(txt).not.toContain(k.name);
    expect(txt).not.toMatch(/0000111100/);
  });
  it("⑥ rejeu : rien de plus ; écran", async () => {
    const n = await H.spur();
    const r2 = await H.tick();
    expect(r2.weitergaben).toMatchObject({ angenommen: 0, abgelehnt: 0, erinnert: 0 });
    expect(await H.spur()).toBe(n);
    const h = await H.heute(AN);
    expect(h.an).toBe(true);
    expect(h.automatisch_heute).toBeGreaterThanOrEqual(5);
    expect(h.wartet).toEqual({ weitergaben: 4 });
    expect(h.einspruch_stunden).toBe(72);
  });
});

describe("⑥b le lecteur unique d'AUTO (autopilot_darf('komm', niveau requis))", () => {
  it("règles : identifiant, niveau requis, délai ; inconnu → jamais", async () => {
    const r = await H.als("service", `select jsonb_build_object('u', public.komm_autopilot_1214_regel('komm:weitergabe_uebernehmen'),
      'e', public.komm_autopilot_1214_regel('komm:weitergabe_erinnern'), 'x', public.komm_autopilot_1214_regel_an('komm:unbekannt')) r`);
    expect(r.u).toMatchObject({ id: "komm:weitergabe_uebernehmen", klasse: "plan", noetig: 4, stunden: 72 });
    expect(r.e).toMatchObject({ noetig: 3, takt_stunden: 24, glocken_pro_tag: 3 });
    expect(r.x).toBe(false);
  });
  it("niveau réglé 2 : rien ne part ; 3 : rappels, pas d'acceptation ; 4 : acceptée à 72 Std.", async () => {
    // le lecteur d'AUTO, simulé (sa migration n'est pas sur cette branche) : niveau réglé lu dans read_from.banc_stufe
    await H.q(`create or replace function public.autopilot_darf(p_domaene text, p_noetig int) returns boolean language sql stable
      set search_path = '' as $f$ select p_domaene = 'komm' and coalesce((select (value ->> 'banc_stufe')::int from public.app_config where key = 'read_from'), 0) >= p_noetig $f$`);
    const alt = await angebot(12, AN, 6, 73);
    const mitte = await angebot(13, "material", 2, 30);
    const e1 = async () => H.q("select 1 from public.notifications where quelle_id like $1", [`tb:wg:${mitte}:%:e1`]);
    await H.schalter({ banc_stufe: 2 });
    await H.tick();
    expect(await H.status(alt)).toBe("angeboten");
    expect((await e1()).length).toBe(0);
    await H.schalter({ banc_stufe: 3 });
    await H.tick();
    expect(await H.status(alt)).toBe("angeboten");   // le « Ja » reste à la personne
    expect((await e1()).length).toBe(1);
    const t = (await H.q("select text from public.notifications where quelle_id like $1", [`tb:wg:${mitte}:%:e1`]))[0].text;
    expect(t).toBe("Bitte annehmen oder ablehnen.");   // jamais « automatisch übernommen » sous le niveau 4
    await H.schalter({ banc_stufe: 4 });
    await H.tick();
    expect(await H.status(alt)).toBe("angenommen");
    await H.q("drop function public.autopilot_darf(text, integer)");
    await H.ohne("banc_stufe");
  });
});

describe("⑦ inverse", () => {
  it("tic neutre, trace gardée", async () => {
    const n = await H.spur();
    await (W.db || W).exec(INV);
    expect(await H.tick()).toEqual({ an: false });
    expect(await H.heute(AN)).toEqual({ an: false });
    expect(await H.spur()).toBe(n);
  });
});
