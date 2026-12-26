// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12 ; clé netz:signal_einmal_1204, AUS) — 20261204200600 : UN FAIT SONNE UNE FOIS PAR PERSONNE.
//  Monde : toutes les migrations de l'arbre + seed + droits de prod (_welt.js). La BASE (hier) = l'inverse joué dans une
//  transaction annulée. DONNÉES INVENTÉES, aucune personne réelle.
//   ① objets : 4 fonctions (definer, search_path '', service_role seul), 1 déclencheur ; 0 DELETE dans la migration
//   ② AUS (clé absente, « aus », « AN », « true ») : les mêmes émissions donnent, colonne par colonne, les lignes de la base
//   ③ AN : un autre type du même fait, ou la même émission par une autre adresse → la ligne naît, NON LUE, sans push
//      (push_ergebnis « einmal ») ; sonnent : un autre palier du même type, une cloche plus urgente, une autre personne,
//      un autre objet, un objet illisible, tout autre type ; une première cloche lue, retirée, refusée ou pas encore
//      visible ne compte pas ; une cloche RÉARMÉE (push remis à null) suit la même règle
//   ④ jumelle : netz_signal_einmal_von(typ, id) = glockeSignal({ typ, id }).id (client), cas par cas
//   ⑤ inverse : 55000 sous la clé ; clé éteinte → retire les objets, aucune ligne touchée ; la migration se rejoue
//   ⑥ temps : 2 000 cloches insérées, AUS et AN (mesuré, < 1 s de plus)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { glockeSignal, EINMAL_GLOCKE_TYPEN } from "../signalEinmal.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:signal_einmal_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204200600_netz_signal_einmal.sql");
const INV = lies("supabase/rollback/20261204200600_netz_signal_einmal_inverse.sql");
const FUNKTIONEN = ["netz_signal_einmal_an()", "netz_signal_einmal_ausgabe(text)", "netz_signal_einmal_von(text,text)", "netz_signal_einmal_glocke()"];
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) await db.exec(INV);
    return await fn();
  } finally { await db.exec("rollback"); }
}
const U = () => KONTEN.fuhrpark.sub;
const U2 = () => KONTEN.chefin.sub;
/** une cloche, telle qu'un émetteur l'écrit (sans push : la file la prendra) */
const glocke = (an, typ, quelle, prio = "wichtig", mehr = {}) => q(
  `insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, gelesen_am, zurueckgezogen_am, abgelehnt_am, sichtbar_ab)
   values ($1, $2, $3, $4::public.notification_prioritaet, $5, 'T3', $6, $7, $8, $9, $10) returning id`,
  [an, mehr.adresse || "dispo:fuhrpark", typ, prio, "T3 " + typ, quelle, mehr.gelesen_am || null, mehr.zurueckgezogen_am || null, mehr.abgelehnt_am || null, mehr.sichtbar_ab || null]);
const zeile = (quelle, an = U()) => eins("select push_gesendet_am is not null as stumm, push_ergebnis, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1 and empfaenger_id = $2", [quelle, an]);

/** le décor des émissions (ordre d'émission), le même sous chaque carte */
async function dekor() {
  await glocke(U(), "fz_tuev", "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark");
  await glocke(U(), "fz_tuev", "fz-tuev:fz-t3-1:2027-01-31:30:dispo:chefin", "wichtig", { adresse: "dispo:chefin" });
  await glocke(U(), "fahrzeug_tuev", "fz-tuev-anfrage:fz-t3-1");
  await glocke(U(), "fz_tuev", "fz-tuev:fz-t3-1:2027-01-31:7:dispo:fuhrpark");
  await glocke(U(), "fahrzeug_tuev", "fz-tuev-anfrage:fz-t3-1-krit", "kritisch");
  await glocke(U(), "kraftstoff_anfrage", "ks-anfrage:anf-1");
  await glocke(U(), "tankbeleg_mahnung", "ks-beleg-mahnung:bel-1:7");
  await glocke(U(), "tankbeleg_mahnung", "ks-beleg-mahnung:bel-1:7:kf", "wichtig", { adresse: "dispo" });
  await glocke(U(), "tankbeleg_mahnung", "ks-beleg-mahnung:bel-1:14");
  await glocke(U2(), "fz_tuev", "fz-tuev:fz-t3-1:2027-01-31:30:dispo:chefin", "wichtig", { adresse: "dispo:chefin" });
  await glocke(U(), "nachricht", "t3-n-1");
  await glocke(U(), "nachricht", "t3-n-1b");
  return q(`select empfaenger_id, an, typ, prioritaet::text, titel, text, quelle_id, gelesen_am, bestaetigt_am, zurueckgezogen_am,
                   abgelehnt_am, sichtbar_ab, push_gesendet_am, push_ergebnis
              from public.notifications where text = 'T3' order by quelle_id, empfaenger_id`);
}

beforeAll(async () => { db = await weltAufbauen(); }, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("① objets", () => {
  it("4 fonctions definer, search_path '', exécutables par service_role seul ; le déclencheur et l'index sont posés ; 0 DELETE", async () => {
    for (const f of FUNKTIONEN) {
      const r = await eins(`select p.prosecdef d, p.proconfig c,
          has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
        from pg_proc p where p.oid = to_regprocedure('public.' || $1)`, [f]);
      expect(r, f).toBeTruthy();
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(['search_path=""']);
      // 23.12.2026 (R16, 20261223634000) : l'index calcule netz_signal_einmal_von avec les droits de la personne qui marque SA cloche ; sans ce droit, 403
      expect(r.a, f).toBe(f.startsWith("netz_signal_einmal_von("));
      expect(r.n, f).toBe(false);
    }
    expect((await eins("select count(*)::int n from pg_trigger where tgname = 'trg_06_netz_signal_einmal' and tgrelid = 'public.notifications'::regclass")).n).toBe(1);
    expect((await eins("select to_regclass('public.notifications_netz_signal_einmal_idx') is not null as da")).da).toBe(true);
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
    expect(INV).not.toMatch(/\bdelete\s+from\b/i);
  });
});

describe("② AUS : les lignes de la base, colonne par colonne", () => {
  it("clé absente, « aus », « AN », « true » : mêmes lignes qu'hier, aucun push retenu", async () => {
    const basis = await imTx(dekor, { basis: true });
    expect(basis.length).toBe(12);
    expect(basis.every((z) => z.push_gesendet_am === null && z.push_ergebnis === null)).toBe(true);
    for (const wert of [undefined, "aus", "AN", "true"]) {
      const r = await imTx(async () => { if (wert !== undefined) await schalter({ [CLE]: wert }); else await ohne(CLE); return dekor(); });
      expect(J(r), String(wert)).toBe(J(basis));
    }
  });
});

describe("③ AN : la cloche d'un fait déjà sonné chez cette personne naît sans push", () => {
  it("autre type / autre adresse → muette, NON LUE ; autre palier, plus urgente, autre personne, autre objet, autre type → sonnent", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await dekor();
      const st = async (quelle, an) => (await zeile(quelle, an)).stumm;
      expect(await st("fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark")).toBe(false);   // la première sonne
      expect(await st("fz-tuev:fz-t3-1:2027-01-31:30:dispo:chefin")).toBe(true);      // même émission, autre adresse
      expect(await st("fz-tuev-anfrage:fz-t3-1")).toBe(false);                         // décision 73 : le refus de Tankanfrage est un fait distinct
      expect(await st("fz-tuev:fz-t3-1:2027-01-31:7:dispo:fuhrpark")).toBe(false);     // autre palier : la relance de son émetteur, même avec l'autre type ouvert
      expect(await st("fz-tuev-anfrage:fz-t3-1-krit")).toBe(false);                    // autre objet (id différent)
      expect(await st("ks-anfrage:anf-1")).toBe(false);
      expect(await st("ks-beleg-mahnung:bel-1:7")).toBe(false);
      expect(await st("ks-beleg-mahnung:bel-1:7:kf")).toBe(true);                     // même émission, copie « :kf »
      expect(await st("ks-beleg-mahnung:bel-1:14")).toBe(false);                      // palier suivant : sonne
      expect(await st("fz-tuev:fz-t3-1:2027-01-31:30:dispo:chefin", U2())).toBe(false); // une autre personne : sonne
      expect(await st("t3-n-1")).toBe(false);
      const m = await zeile("fz-tuev:fz-t3-1:2027-01-31:30:dispo:chefin");
      expect(m.push_ergebnis).toBe("einmal");
      expect(m.gelesen_am).toBeNull();                                                 // rien n'est marqué lu
      expect(m.zurueckgezogen_am).toBeNull();                                          // rien n'est retiré
    });
  });
  it("une cloche plus urgente que toutes les ouvertes sonne ; une moins urgente se tait", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await glocke(U(), "fz_tuev", "fz-tuev:v9:2027-01-31:30:dispo:fuhrpark", "info");
      await glocke(U(), "fz_tuev", "fz-tuev:v9:2027-01-31:30:dispo:chefin", "kritisch", { adresse: "dispo:chefin" });
      expect((await zeile("fz-tuev:v9:2027-01-31:30:dispo:chefin")).stumm).toBe(false);  // plus urgente que l'ouverte : sonne
      await glocke(U(), "fz_tuev", "fz-tuev:v9:2027-01-31:30:dispo", "wichtig", { adresse: "dispo" });
      expect((await zeile("fz-tuev:v9:2027-01-31:30:dispo")).stumm).toBe(true);          // la kritisch ouverte couvre
    });
  });
  it("une première cloche lue, retirée, refusée ou pas encore visible ne compte pas", async () => {
    for (const [i, mehr] of [{ gelesen_am: "2026-12-01T00:00:00Z" }, { zurueckgezogen_am: "2026-12-01T00:00:00Z" },
      { abgelehnt_am: "2026-12-01T00:00:00Z" }, { sichtbar_ab: "2099-01-01T00:00:00Z" }].entries()) {
      await imTx(async () => {
        await schalter({ [CLE]: "an" });
        await glocke(U(), "fz_fuehrerschein", `fz-fs:ma-t3-${i}:2027-01-15:30:dispo:fuhrpark`, "wichtig", mehr);
        await glocke(U(), "fz_fuehrerschein", `fz-fs:ma-t3-${i}:2027-01-15:30:dispo:chefin`, "wichtig", { adresse: "dispo:chefin" });
        expect((await zeile(`fz-fs:ma-t3-${i}:2027-01-15:30:dispo:chefin`)).stumm, J(mehr)).toBe(false);
      });
    }
  });
  it("objet illisible ou forme inconnue : ça sonne ; une cloche RÉARMÉE suit la même règle", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      await glocke(U(), "material_bestand_niedrig", "material-bestand:art 1");
      await glocke(U(), "material_bestand_niedrig", "material-bestand:art 1:dispo", "wichtig", { adresse: "dispo" });
      expect((await q("select count(*)::int n from public.notifications where quelle_id like 'material-bestand:art 1%' and push_gesendet_am is not null"))[0].n).toBe(0);
      await glocke(U(), "fz_tuev", "anders:v1:dispo:fuhrpark");
      await glocke(U(), "fz_tuev", "anders:v1:dispo", "wichtig", { adresse: "dispo" });
      expect((await q("select count(*)::int n from public.notifications where quelle_id like 'anders:v1%' and push_gesendet_am is not null"))[0].n).toBe(0);
      // réarmement : la file a envoyé, l'émetteur remet push_gesendet_am à null
      await glocke(U(), "material_bestand_niedrig", "material-bestand:art-2");
      await glocke(U(), "material_bestand_niedrig", "material-bestand:art-2:dispo", "wichtig", { adresse: "dispo" });
      expect((await zeile("material-bestand:art-2:dispo")).stumm).toBe(true);
      await q("update public.notifications set push_gesendet_am = null, push_ergebnis = null where quelle_id = 'material-bestand:art-2:dispo'");
      expect((await zeile("material-bestand:art-2:dispo")).stumm).toBe(true);           // la première est toujours ouverte
      await q("update public.notifications set gelesen_am = now() where quelle_id = 'material-bestand:art-2'");
      await q("update public.notifications set push_gesendet_am = null, push_ergebnis = null where quelle_id = 'material-bestand:art-2:dispo'");
      expect((await zeile("material-bestand:art-2:dispo")).stumm).toBe(false);          // la première est lue : celle-ci sonne
    });
  });
});

describe("③-bis le pré-filtre ne perd ni n'invente rien", () => {
  it("objet avec « _ » (Bedarf) : même émission par deux adresses → muette ; un objet voisin (« _ » lu comme joker) → sonne", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      const k = "fz-bedarf:2026-12-07:ma-t3-1:2026-12-08_2026-12-10";
      await glocke(U(), "fz_bedarf", k + ":dispo:fuhrpark");
      await glocke(U(), "fz_bedarf", k + ":dispo:einsatzleiter", "wichtig", { adresse: "dispo:einsatzleiter" });
      expect((await zeile(k + ":dispo:einsatzleiter")).stumm).toBe(true);
      const nachbar = "fz-bedarf:2026-12-07:ma-t3-1:2026-12-08x2026-12-10";
      await glocke(U(), "fz_bedarf", nachbar + ":dispo:einsatzleiter", "wichtig", { adresse: "dispo:einsatzleiter" });
      expect((await zeile(nachbar + ":dispo:einsatzleiter")).stumm).toBe(false);
      // TÜV : l'objet « fz-t3-1 » n'est pas le préfixe de « fz-t3-10 »
      await glocke(U(), "fz_tuev", "fz-tuev:fz-t3-10:2027-01-31:30:dispo:fuhrpark");
      await glocke(U(), "fz_tuev", "fz-tuev:fz-t3-1:2027-01-31:30:dispo");
      expect((await zeile("fz-tuev:fz-t3-1:2027-01-31:30:dispo")).stumm).toBe(false);
    });
  });
});

describe("④ jumelle client ⇔ serveur", () => {
  it("netz_signal_einmal_von = glockeSignal().id, cas par cas", async () => {
    const faelle = [
      ["fz_tuev", "fz-tuev:fz-1:2027-01-31:30:dispo:fuhrpark"], ["fz_tuev", "fz-tuev:fz-1:2027-01-31:abgelaufen:konto:00000000-0000-4000-8000-000000000001"],
      ["fahrzeug_tuev", "fz-tuev-anfrage:fz-1"], ["fz_fuehrerschein", "fz-fs:ma-1:2027-01-15:7:ma:ma-1"],
      ["fz_bedarf", "fz-bedarf:2026-12-07:ma-1:2026-12-08_2026-12-10:dispo:einsatzleiter"],
      ["material_rueckgabe_faellig", "material-rg-faellig:art-1:baustelle-nord:2026-11-20:dispo"],
      ["material_rueckgabe_faellig", "material-rg-faellig:art-1:baustelle-nord:2026-11-20:ma:ma-1"],
      ["material_bestand_niedrig", "material-bestand:art-1"], ["material_nicht_erhalten", "mat-nicht-erhalten:k-1"],
      ["material_nicht_erhalten", "mat-nicht-erhalten-zurueck:k-1"], ["kraftstoff_anfrage", "ks-anfrage:anf-1"],
      ["tankbeleg_mahnung", "ks-beleg-mahnung:bel-1:3"], ["tankbeleg_mahnung", "ks-beleg-mahnung:bel-1:7:kf"],
      ["tankbeleg_fehlt", "nx-1"], ["fz_tuev", "fz-tuev:"], ["fz_tuev", "irgendwas"], ["material_bestand_niedrig", "material-bestand:a b"],
      ["material_bestand_niedrig", "material-bestand:" + "x".repeat(141)], ["nachricht", "fz-tuev:fz-1:x"], ["fz_tuev", ""],
    ];
    for (const t of EINMAL_GLOCKE_TYPEN) expect(faelle.some((f) => f[0] === t), t).toBe(true);
    for (const [typ, id] of faelle) {
      const srv = (await eins("select public.netz_signal_einmal_von($1, $2) s", [typ, id])).s;
      const cli = glockeSignal({ typ, id });
      expect(srv, `${typ} ${id}`).toBe(cli ? cli.id : null);
    }
  });
});

describe("⑤ inverse", () => {
  it("55000 sous la clé ; éteinte : retire les objets sans toucher une ligne ; la migration se rejoue", async () => {
    await db.exec("begin");
    try {
      await schalter({ [CLE]: "an" });
      await dekor();
      let code = null;
      await db.exec("savepoint s");
      try { await db.exec(INV); } catch (e) { code = e.code; }
      await db.exec("rollback to savepoint s");
      expect(code).toBe("55000");
      // 20261224021100 legt auf notifications einen Auslöser, der erst beim Abschluss der Transaktion läuft (trg_96_live_server).
      // In echt sind Glocken und Umbau zwei Transaktionen : hier wird der Abschluss der ersten nachgestellt.
      await db.exec("set constraints all immediate");
      const vorher = J(await q("select * from public.notifications where text = 'T3' order by id"));
      await ohne(CLE);
      await db.exec(INV);
      expect(J(await q("select * from public.notifications where text = 'T3' order by id"))).toBe(vorher);
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure('public.' || $1) r", [f])).r, f).toBeNull();
      expect((await eins("select count(*)::int n from pg_trigger where tgname = 'trg_06_netz_signal_einmal'")).n).toBe(0);
      expect((await eins("select to_regclass('public.notifications_netz_signal_einmal_idx') is null as weg")).weg).toBe(true);
      await db.exec(MIG);
      await db.exec(MIG);   // rejouable
      expect((await eins("select count(*)::int n from pg_trigger where tgname = 'trg_06_netz_signal_einmal'")).n).toBe(1);
    } finally { await db.exec("rollback"); }
  });
});

describe("⑥ temps", () => {
  it("2 000 cloches des types de la liste : base, AUS, AN (< 1 s de plus)", async () => {
    const lauf = async () => {
      const t = performance.now();
      await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id)
        select $1, 'dispo:fuhrpark', 'fz_tuev', 'wichtig', 'T3', 'T3-perf',
               'fz-tuev:v' || (i / 2) || ':2027-01-31:30:dispo' || case when i % 2 = 0 then ':fuhrpark' else ':chefin' end
          from generate_series(1, 2000) i`, [U()]);
      return performance.now() - t;
    };
    const basis = await imTx(lauf, { basis: true });
    const aus = await imTx(async () => { await ohne(CLE); return lauf(); });
    const an = await imTx(async () => {
      await schalter({ [CLE]: "an" });
      const ms = await lauf();
      const n = (await eins("select count(*)::int n from public.notifications where text = 'T3-perf' and push_ergebnis = 'einmal'")).n;
      expect(n).toBeGreaterThan(0);
      return ms;
    });
    notiere(`[netz-signal-einmal-1204] 2000 cloches : base ${basis.toFixed(0)} ms · AUS ${aus.toFixed(0)} ms · AN ${an.toFixed(0)} ms`);
    expect(aus - basis).toBeLessThan(1000);
    expect(an - basis).toBeLessThan(1000);
  });
});
