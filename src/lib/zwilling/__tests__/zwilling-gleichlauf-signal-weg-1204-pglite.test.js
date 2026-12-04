// ============================================================
//  M10 (04.12) — LOT G3 « JUMEAU ALIGNÉ SUR LE MOTEUR (signal_weg) » (clé client zwilling:gleichlauf_signal_weg_1204 ; aucune
//  migration : le moteur fait foi et ne change pas).
//  L'ÉCART (trouvé par le lot S-2, antérieur à lui, vrai aussi sous AUS) : une proposition DÉMARRÉE reste « offen » au serveur
//  (netz_motor_ausfuehren 20261202000400 ouvre l'étape 1, ne touche pas le stand) ; son signal parti, netz_motor_ticken ⓓ
//  propose encore de la fermer (« schliessen:vorschlag:<id> », grund signal_weg). Le jumeau d'hier la tenait pour close au
//  départ (vorschlagZu) : aucune fermeture.
//  Le MÊME scénario joué par le moteur réel (PGlite, toutes les migrations ; un passage par heure, trois jours ; horloge du passage
//  = l'heure jouée, comme le banc S-2) et par les DEUX jumeaux depuis netz_zwilling_verlauf :
//   ① l'écart, prouvé : le moteur ferme les propositions démarrées dont la Glocke est partie (a1, a4 niveau 1 ; a3 niveau 3,
//      exécutée ; a6) ; le jumeau d'hier (le code de 3ae450df14, lu par git) et le jumeau d'aujourd'hui SANS la marque ne ferment
//      que a5 (Glocke partie AVANT tout départ — chemin d'hier, inchangé) ;
//   ② AUS = hier : md5 des sorties (rejoue ancien et rapide, takt 60 et 15, testmodus einstellung / aus, simuliereEinstellung,
//      simuliereEchtbetrieb) = md5 des sorties du code de 3ae450df14 sur le même verlauf ;
//   ③ AN (verlauf marqué) : moteur = ancien = rapide, geste par geste (clé, état, heure) ; la différence AN − AUS = les seules
//      fermetures signal_weg des propositions démarrées ; ancien = rapide À L'OCTET (takt 60 et 15, testmodus einstellung / aus,
//      simuliereEinstellung, simuliereEchtbetrieb keine / alle) ; en mode test la marque ne change rien (aucun départ exécuté).
//  Deux mondes : clé de la Schwelle (S-2) absente (tout AUS, l'app d'hier) et AN (a6 attend sa Schwelle de 3 h, puis part).
//  DONNÉES INVENTÉES, aucune personne. Le jumeau n'écrit jamais.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, simuliereEinstellung, simuliereEchtbetrieb, berlinTag, signalWegNachStart } from "../reglerSimulation.js";
import { rejoueSchnell, simuliereEinstellungSchnell, simuliereEchtbetriebSchnell } from "../reglerSimulationSchnell.js";

const J = (x) => JSON.stringify(x);
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const HIER = "3ae450df14";   // la prod d'hier (m3/train5-1204) : le jumeau AUS doit en rendre les octets
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const EL = KONTEN.einsatzleiter.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04"];
const TAKT = 60;
const SCHWELLE_CLE = "zwilling:signal_schwelle_1204";

/** les propositions : [nom, Ablauf, type de Glocke, objet, jour, naissance (Berlin), passage où elle est écrite] */
const VORSCHLAEGE = [
  ["a1", "meldung_start", "meldung", "o1", 0, "02:00:00", 2],   // démarrée 02:00, Glocke partie 05:30 → fermeture proposée (niveau 1)
  ["a2", "meldung_start", "meldung", "o2", 0, "03:00:00", 3],   // démarrée, Glocke jamais partie → rien
  ["a3", "meldung_zu", "meldung", "o3", 0, "08:00:00", 8],      // démarrée, Glocke partie 09:15 → fermeture niveau 3, exécutée
  ["a4", "meldung_start", "meldung", "o4", 1, "08:00:00", 8],   // démarrée le 2e jour, Glocke partie 12:30 → fermeture proposée
  ["a5", "meldung_start", "meldung", "o5", 1, "15:00:00", 15],  // Glocke retirée avant le passage qui l'aurait démarrée : chemin d'hier (fermée, jamais démarrée)
  ["a6", "meldung_start", "termin", "o6", 2, "01:00:00", 1],    // Schwelle 3 h (clé S-2 AN : départ 04:00) ; Glocke partie 06:30
];
const WEG = [["meldung", "o1", 0, "05:30:00", 6], ["meldung", "o3", 0, "09:15:00", 10], ["meldung", "o4", 1, "12:30:00", 13],
  ["meldung", "o5", 1, "15:00:00", 15], ["termin", "o6", 2, "06:30:00", 7]];

/** le jumeau d'hier : le code de 3ae450df14, lu par git, importé à part (le modèle et le rapide, qui l'importe) */
async function hierLaden() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "g3-hier-"));
  for (const f of ["reglerSimulation.js", "reglerSimulationSchnell.js"]) {
    const src = execFileSync("git", ["show", `${HIER}:src/lib/zwilling/${f}`], { cwd: process.cwd(), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    fs.writeFileSync(path.join(d, f), src);
  }
  const modell = await import(pathToFileURL(path.join(d, "reglerSimulation.js")).href);
  const schnell = await import(pathToFileURL(path.join(d, "reglerSimulationSchnell.js")).href);
  expect(typeof modell.rejoue).toBe("function");
  expect(modell.signalWegNachStart).toBeUndefined();   // c'est bien le code d'avant le lot
  return { modell, schnell, d };
}

async function szenario({ schwelleAn }) {
  const db = await weltAufbauen();
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await Q(`create or replace function public.netz_perf_jetzt() returns timestamptz language sql stable security definer set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.jetzt', true), '')::timestamptz, (select l.lauf_jetzt from public.netz_perf_lauf l
                    where l.id = 1 and l.xid is not null and l.xid = txid_current_if_assigned()::text), now()) $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", ...(schwelleAn ? { [SCHWELLE_CLE]: "an" } : {}) })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  for (const [id, name] of [["meldung_start", "Meldung"], ["meldung_zu", "Meldung zu"]]) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing",
      [id, name, J([{ nr: 1, funktion_id: "verwaltung", titel: "Meldung prüfen", frist_werktage: 10 }])]);
  }
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  // niveaux 3 seulement : l'horloge du passage (tb.jetzt) et celle de ⓖ (now()) ne sont pas la même dans un banc — un départ de
  // niveau 2 y partirait au passage même ; le chemin « en attente » n'est pas celui du lot (inchangé, vorschlagZu n'y joue pas)
  for (const [element, aktion, st] of [["meldung_start", "starten", 3], ["meldung_zu", "starten", 3], ["meldung_zu", "schliessen", 3]]) {
    expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, $3, 'banc') r", [element, aktion, st])).toMatchObject({ stufe: st });
  }
  await Q("insert into public.netz_signal_schwellen (signal, stunden, version) values ('glocke:termin', 3, 1)");   // posée dans les deux mondes (AUS : sans effet)
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  const berlin = (tag, hms) => E1("select (($1::date + $2::time)::timestamp at time zone 'Europe/Berlin')::text t", [tag, hms]).then((x) => x.t);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const ids = {};
  for (const [d, tag] of TAGE.entries()) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * TAKT < 1440; k += 1) {
      const P = iso(m + k * TAKT * 60_000);
      for (const [name, ablauf, typ, obj, vd, hms, vk] of VORSCHLAEGE) {
        if (vd !== d || vk !== k) continue;
        await Q("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id) values ($1, $2, 'info', 'Hinweis', $3)", [VW, typ, obj]);
        ids[name] = (await E1(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am)
          values ('starten', $1, null, $2, $3, 1, 'offen', $4::timestamptz) returning id::text`, [ablauf, `${typ}:${obj}`, `glocke:${typ}`, await berlin(tag, hms)])).id;
      }
      for (const [typ, obj, wd, hms, wk] of WEG) {
        if (wd === d && wk === k) await Q("update public.notifications set zurueckgezogen_am = $3::timestamptz where quelle_id = $1 and typ = $2", [obj, typ, await berlin(tag, hms)]);
      }
      await Q("select set_config('tb.jetzt', $1, false)", [P]);
      const t0 = await jetzt();
      await Q("select public.netz_motor_ticken()");
      await Q("select set_config('tb.jetzt', '', false)");
      await umstellen(t0, P);
    }
  }
  const echt = await Q(`select a.schluessel, a.aktion, a.zustand, a.grund, to_char(a.erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD HH24:MI') t
    from public.netz_motor_aktionen a where not a.simuliert order by a.erstellt_am, a.schluessel`);
  const staende = await Q("select id::text id, stand from public.tagesbericht_netz_vorschlaege");
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  const ein = { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen };
  const opts = { stichtag: TAGE.at(-1), takt: TAKT, stufenSchalter: verlauf.schalter.stufen_an };
  const an = { ...verlauf, gleichlauf_signal_weg: true };   // la marque que pose le client sous la clé AN (zwillingGleichlaufSignalWeg.js)
  return { db, echt, staende, verlauf, an, ids, ein, opts };
}

const nameVon = (S, vid) => Object.entries(S.ids).find(([, id]) => id === vid)?.[0] || `?${vid}`;
const ohneId = (S, k) => k.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/, (id) => nameVon(S, id));
const hm = (iso) => { const t = Date.parse(iso); const b = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(t)); return `${berlinTag(t)} ${b}`; };
/** les gestes : « clé (id de proposition → nom ; étape → <id>) | état | heure de création » */
const etape = (k) => k.replace(/^(schliessen:vorgang:)[^|]+/, "$1<etape>");
const alleEcht = (S) => S.echt.map((a) => etape(`${ohneId(S, a.schluessel)}|${a.zustand}|${a.t}`)).sort();
const alleZw = (S, r) => r.aktionen.map((a) => etape(`${ohneId(S, a.schluessel)}|${a.zustand}|${hm(a.erstellt_am)}`)).sort();
const zuVorschlag = (zeilen) => zeilen.filter((z) => z.startsWith("schliessen:vorschlag:"));
const minus = (a, b) => { const r = [...a]; for (const x of b) { const i = r.indexOf(x); if (i >= 0) r.splice(i, 1); } return r; };

const ERWARTET_ZU = {   // les fermetures de propositions du moteur (les deux mondes ; a6 seule change d'heure de départ)
  aus: ["a1|vorgeschlagen|2026-11-02 06:00", "a3|ausgefuehrt|2026-11-02 10:00", "a4|vorgeschlagen|2026-11-03 13:00", "a5|vorgeschlagen|2026-11-03 15:00",
    "a6|vorgeschlagen|2026-11-04 07:00"],
};
const LUECKE = ["a1", "a3", "a4", "a6"];   // démarrées puis Glocke partie : fermées par le moteur, pas par le jumeau d'hier

let HIER_CODE;
beforeAll(async () => { HIER_CODE = await hierLaden(); }, 120_000);
afterAll(() => { if (HIER_CODE) fs.rmSync(HIER_CODE.d, { recursive: true, force: true }); });

for (const schwelleAn of [false, true]) {
  describe(`G3 · signal_weg après départ — clé de la Schwelle (S-2) ${schwelleAn ? "AN" : "absente"}`, () => {
    let S;
    beforeAll(async () => { S = await szenario({ schwelleAn }); }, 900_000);
    afterAll(async () => { await S?.db.close(); });

    it("le moteur : départs, et fermeture signal_weg des propositions démarrées dont la Glocke est partie (le stand reste « offen »)", () => {
      const starts = S.echt.filter((a) => a.aktion === "starten").map((a) => `${ohneId(S, a.schluessel).replace("starten:vorschlag:", "")}|${a.zustand}|${a.t}`).sort();
      expect(starts).toEqual(["a1|ausgefuehrt|2026-11-02 02:00", "a2|ausgefuehrt|2026-11-02 03:00", "a3|ausgefuehrt|2026-11-02 08:00",
        "a4|ausgefuehrt|2026-11-03 08:00", `a6|ausgefuehrt|2026-11-04 ${schwelleAn ? "04" : "01"}:00`]);
      const zu = S.echt.filter((a) => a.schluessel.startsWith("schliessen:vorschlag:"));
      expect(zu.map((a) => `${ohneId(S, a.schluessel).replace("schliessen:vorschlag:", "")}|${a.zustand}|${a.t}`).sort()).toEqual(ERWARTET_ZU.aus);
      expect(zu.every((a) => a.grund === "signal_weg")).toBe(true);
      expect(S.staende.every((p) => p.stand === "offen")).toBe(true);   // netz_motor_ausfuehren ne touche pas le stand (« starten » comme « schliessen »)
    });

    it("① l'écart : le jumeau d'hier (3ae450df14) et le jumeau SANS la marque ne ferment pas a1, a3, a4, a6 ; tout le reste est égal au moteur", () => {
      const e = alleEcht(S);
      const luecke = zuVorschlag(e).filter((z) => LUECKE.some((n) => z.startsWith(`schliessen:vorschlag:${n}|`)));
      expect(luecke).toHaveLength(4);
      for (const r of [HIER_CODE.modell.rejoue(S.verlauf, S.ein, S.opts), HIER_CODE.schnell.rejoueSchnell(S.verlauf, S.ein, S.opts),
        rejoue(S.verlauf, S.ein, S.opts), rejoueSchnell(S.verlauf, S.ein, S.opts)]) {
        const z = alleZw(S, r);
        expect(minus(e, z)).toEqual(luecke);   // ce que le moteur fait et le jumeau AUS non : exactement les 4 fermetures
        expect(minus(z, e)).toEqual([]);       // rien de plus
        expect(zuVorschlag(z)).toEqual(["schliessen:vorschlag:a5|vorgeschlagen|2026-11-03 15:00"]);
      }
    });

    it("② AUS = hier : md5 des sorties (ancien, rapide ; takt 60 / 15 ; testmodus einstellung / aus ; Einstellung ; Echtbetrieb) = celles de 3ae450df14", () => {
      expect(signalWegNachStart(S.verlauf)).toBe(false);
      const neu = { werte: { ...S.ein.werte, einspruch_stunden: 2 }, stufen: S.ein.stufen };
      const faelle = [];
      for (const takt of [60, 15]) {
        for (const testmodus of ["einstellung", "aus"]) {
          const o = { ...S.opts, takt, testmodus };
          faelle.push([`rejoue ${takt}/${testmodus}`, () => rejoue(S.verlauf, S.ein, o), () => HIER_CODE.modell.rejoue(S.verlauf, S.ein, o)]);
          faelle.push([`rejoueSchnell ${takt}/${testmodus}`, () => rejoueSchnell(S.verlauf, S.ein, o), () => HIER_CODE.schnell.rejoueSchnell(S.verlauf, S.ein, o)]);
        }
      }
      const o = { stichtag: S.opts.stichtag, takt: TAKT };
      faelle.push(["simuliereEinstellung", () => simuliereEinstellung(S.verlauf, S.ein, neu, o), () => HIER_CODE.modell.simuliereEinstellung(S.verlauf, S.ein, neu, o)]);
      faelle.push(["simuliereEinstellungSchnell", () => simuliereEinstellungSchnell(S.verlauf, S.ein, neu, o), () => HIER_CODE.schnell.simuliereEinstellungSchnell(S.verlauf, S.ein, neu, o)]);
      faelle.push(["simuliereEchtbetrieb", () => simuliereEchtbetrieb(S.verlauf, S.ein, neu, o), () => HIER_CODE.modell.simuliereEchtbetrieb(S.verlauf, S.ein, neu, o)]);
      faelle.push(["simuliereEchtbetriebSchnell", () => simuliereEchtbetriebSchnell(S.verlauf, S.ein, neu, o), () => HIER_CODE.schnell.simuliereEchtbetriebSchnell(S.verlauf, S.ein, neu, o)]);
      for (const [name, heute, hier] of faelle) {
        const a = J(heute()); const b = J(hier());
        expect(md5(a), name).toBe(md5(b));
        expect(a.length, name).toBeGreaterThan(100);
      }
    });

    it("③ AN (verlauf marqué) : moteur = ancien = rapide, geste par geste (clé, état, heure) ; AN − AUS = les seules fermetures signal_weg après départ", () => {
      expect(signalWegNachStart(S.an)).toBe(true);
      const e = alleEcht(S);
      const alt = alleZw(S, rejoue(S.an, S.ein, S.opts));
      const schnell = alleZw(S, rejoueSchnell(S.an, S.ein, S.opts));
      expect(alt).toEqual(e);
      expect(schnell).toEqual(e);
      expect(zuVorschlag(alt).map((z) => z.replace("schliessen:vorschlag:", "")).sort()).toEqual(ERWARTET_ZU.aus);
      const aus = alleZw(S, rejoue(S.verlauf, S.ein, S.opts));
      expect(minus(alt, aus).map((z) => z.split("|")[0].replace("schliessen:vorschlag:", "")).sort()).toEqual(LUECKE);
      expect(minus(aus, alt)).toEqual([]);
      // a3 : niveau 3, exécutée au passage même — le jumeau AN l'exécute comme le moteur (la proposition démarrée reste ouverte)
      expect(alt).toContain("schliessen:vorschlag:a3|ausgefuehrt|2026-11-02 10:00");
    });

    it("③ AN : ancien = rapide À L'OCTET (takt 60 et 15, testmodus einstellung / aus, Einstellung, Echtbetrieb keine / alle) ; mode test : la marque ne change rien", () => {
      const neu = { werte: { ...S.ein.werte, einspruch_stunden: 2 }, stufen: S.ein.stufen };
      for (const takt of [60, 15]) {
        for (const testmodus of ["einstellung", "aus"]) {
          const o = { ...S.opts, takt, testmodus };
          expect(J(rejoueSchnell(S.an, S.ein, o)), `${takt}/${testmodus}`).toBe(J(rejoue(S.an, S.ein, o)));
        }
      }
      const o = { stichtag: S.opts.stichtag, takt: TAKT };
      expect(J(simuliereEinstellungSchnell(S.an, S.ein, neu, o))).toBe(J(simuliereEinstellung(S.an, S.ein, neu, o)));
      const echtAn = simuliereEchtbetrieb(S.an, S.ein, neu, o);
      expect(J(simuliereEchtbetriebSchnell(S.an, S.ein, neu, o))).toBe(J(echtAn));
      expect(J(echtAn)).not.toBe(J(simuliereEchtbetrieb(S.verlauf, S.ein, neu, o)));   // en réel, la marque joue
      // mode test (le réglage dit testmodus) : aucun départ n'est exécuté, la proposition n'est jamais tenue pour close — AN = AUS
      const test = { werte: { ...S.ein.werte, testmodus: true }, stufen: S.ein.stufen };
      const ot = { ...S.opts, testmodus: "einstellung" };
      expect(J(rejoue(S.an, test, ot))).toBe(J(rejoue(S.verlauf, test, ot)));
      expect(J(rejoueSchnell(S.an, test, ot))).toBe(J(rejoue(S.verlauf, test, ot)));
    });

    it("le jumeau n'écrit pas : le verlauf relu après les rejeux est le même (stand)", async () => {
      const v2 = await (async () => {
        await S.db.exec("begin");
        try {
          await S.db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
          await S.db.exec("set local role authenticated");
          return (await S.db.query("select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1])).rows[0].r;
        } finally { await S.db.exec("commit"); }
      })();
      expect(v2.stand).toBe(S.verlauf.stand);
      expect(S.verlauf.gleichlauf_signal_weg).toBeUndefined();   // la marque n'a été posée que sur la copie
    });
  });
}
