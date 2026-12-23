// ============================================================
//  M10 · LOT T15-bis — S57 « Fahrzeug benötigt » LU AU SERVEUR (20261204202110, clé netz:signale_server_plan_1204).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (« ma-t15c-* », « fz-t15c-* », plaques « T-C … »,
//  noms « Testperson … »). Aucune donnée de paie. LE SERVEUR NE LIT PAS LE STAMM (décision M40 D19, décision M10 105) : le
//  navigateur, lui, le lit (planBedarf.js l.132) ; le banc le lui donne, et prouve où les deux se séparent (③b).
//   ⓪ netz_plan_server_fakten redéfinie : sans ses lignes « lot T15-bis » = le corps de 20261204202100 à l'octet
//   ① AUS : clé absente → le groupe ne lit rien (S57 non appelée : plan_wochen retirée → []) ; sources absentes → aucun fait S57
//   ② égalité serveur = navigateur par le CHEMIN RÉEL : semaines écrites par plan_woche_schreiben (lundi = packWeek dans
//      le fuseau du banc), relues par plan_woche_lesen → unpackWeek → fahrzeugBedarf → fahrzeugBedarfQuelle ; jour du
//      Tagesbericht aux bords (dimanche / lundi), heure d'hiver (25.10.2026), heure d'été (28.03.2027), KW 53 (2026-12-28)
//   ③ égalité sur 400 mondes tirés au sort (graine fixe) : netz_plan_fahrzeug_bedarf = fahrzeugBedarf, motif par motif,
//      sur le domaine où chaque maId d'une case est au Stamm (le navigateur n'y retrouve personne par le nom) ;
//   ③b les écarts SANS Stamm, montrés un par un : case sans maId retrouvée par le nom, maId absent du Stamm (« unbekannt »),
//      jours d'une même personne réunis par le nom, permis jugé pour une personne inconnue ; Stamm changé = mêmes faits ;
//      le seul écart d'horloge admis est ÉCRIT : en UTC, le navigateur lit la fin du besoin « bis T23:59:59 » à l'heure UTC (= le
//      lendemain à Berlin) et juge un permis qui expire le dernier jour ; le serveur juge à Berlin (le navigateur de la maison)
//   ④ lecture seule · ⑤ droits 42501 · ⑥ inverse (55000 sous AN ; aller-retour : mêmes définitions)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { unpackWeek } from "../../lib/woche.js";
import { fahrzeugBedarf } from "../../modules/fuhrpark/planBedarf.js";
import { fahrzeugeSortiert } from "../../modules/fuhrpark/logic.js";
import { norm } from "../../modules/fuhrpark/fuhrparkRein.js";
import { fuehrerscheineSicht } from "../../lib/befaehigungen.js";
import { fahrzeugBedarfQuelle } from "../../lib/c2Quellen.js";
import { T15BIS_LOT, koerperAus, rundgang } from "./_t15bis.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const S57 = T15BIS_LOT.find((x) => x.regel === "S57");
const SOCLE = T15BIS_LOT.find((x) => x.regel === "socle+S22");
const FAKT = "plan:fahrzeug_bedarf";
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const J = (x) => JSON.stringify(x);
const UTC = new Date(2026, 6, 1).getTimezoneOffset() === 0;
const plus = (tag, n) => new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10) + n)).toISOString().slice(0, 10);
const montagVon = (tag) => { const d = new Date(`${tag}T12:00:00Z`); return plus(tag, -((d.getUTCDay() + 6) % 7)); };
const wtag = (m) => { const s = plus(m, 6); return `${m.slice(8, 10)}.${m.slice(5, 7)}-${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(2, 4)}`; };

// ——— le monde inventé ———
const STAMM = [{ id: "ma-t15c-1", name: "Testperson Eins" }, { id: "ma-t15c-2", name: "Testperson Zwei" }, { id: "ma-t15c-3", name: "Testperson Drei" },
  { id: "ma-t15c-4", name: "Testperson Vier" }, { id: "ma-t15c-5", name: "Testperson Fünf" }];
const FP = {
  fahrzeuge: [
    { id: "fz-t15c-1", kennzeichen: "T-C 10", typ: "auto", sitze: 8, status: "verfuegbar", tuevBis: "2028-01-31", mitarbeiterId: null },
    { id: "fz-t15c-2", kennzeichen: "T-C 9", typ: "bus", status: "werkstatt", tuevBis: "2028-01-31", mitarbeiterId: "ma-t15c-2" },
    { id: "fz-t15c-3", kennzeichen: "T-C 2", typ: "auto", status: "verfuegbar", tuevBis: "2026-11-20", mitarbeiterId: "ma-t15c-3" },
    { id: "fz-t15c-4", kennzeichen: "T-C 3", typ: "auto", sitze: 1, status: "verfuegbar", tuevBis: "2028-01-31", mitarbeiterId: "ma-t15c-5" },
  ],
  zuordnungen: [{ fahrzeugId: "fz-t15c-1", mitarbeiterId: "ma-t15c-1", von: "2026-01-01", bis: null }],
  fuehrerscheine: { "ma-t15c-4": { nummer: "T15C-ALT", gueltigBis: "2026-12-02" } },
};
const VERW = { maDokumente: [
  { id: "dok-fs-ma-t15c-1", typId: "typ-fuehrerschein", mitarbeiterId: "ma-t15c-1", ablaufAm: "2030-01-01", fuehrerschein: { nummer: "T15C-1" } },
  { id: "dok-fs-ma-t15c-2", typId: "typ-fuehrerschein", mitarbeiterId: "ma-t15c-2", ablaufAm: "2030-01-01", fuehrerschein: { nummer: "T15C-2" } },
  { id: "dok-fs-ma-t15c-3", typId: "typ-fuehrerschein", mitarbeiterId: "ma-t15c-3", ablaufAm: "2030-01-01", fuehrerschein: { nummer: "T15C-3" } },
  { id: "dok-fs-ma-t15c-5", typId: "typ-fuehrerschein", mitarbeiterId: "ma-t15c-5", ablaufAm: "2030-01-01", fuehrerschein: { nummer: "T15C-5" } },
] };
// une case de personne : [funktion, gemeldet, abgerechnet, auto, maId, abMaId]
const pz = (name, maId, auto = "x") => ["Sakra", name, "", auto, maId, ""];
const tagZ = (uhr = "07:00-16:00") => [uhr, "Kunde T", "A-1", "", "", "", "", "", "", "", "", "", ""];
// la semaine d'un lundi : chaque jour planifié, une ligne par personne, l'Auto coché un jour sur deux (dimanche compris)
const woche = (m, i) => ({ tag: wtag(m), monday: new Date(`${m}T00:00:00`).toISOString(), blocks: [
  { a: `Teststraße ${i}`, rn: "", t: Array(7).fill(`Baustelle T15C ${i}`), d: Array.from({ length: 7 }, () => tagZ()), m: [],
    p: [Array.from({ length: 7 }, (_, d) => pz("Testperson Eins", "ma-t15c-1", d % 2 ? "" : "x")),
      Array.from({ length: 7 }, (_, d) => pz("Testperson Zwei", "ma-t15c-2", d === 6 ? "x" : "")),
      Array.from({ length: 7 }, (_, d) => pz("Testperson Drei", "ma-t15c-3", d === 0 ? "x" : "")),
      Array.from({ length: 7 }, (_, d) => pz("Testperson Vier", "ma-t15c-4", d === 3 ? "1" : "")),
      Array.from({ length: 7 }, (_, d) => pz("Gast Unbekannt", "", d === 2 ? "x" : "")),          // inconnue du Stamm, sans maId : pas d'objet
      Array.from({ length: 7 }, (_, d) => pz("Testperson Fünf", "ma-t15c-5", d === 1 ? "x" : ""))] },
] });
const TAGE = ["2026-12-04", "2026-11-29", "2026-11-30", "2026-10-25", "2026-10-26", "2027-03-28", "2027-03-29", "2026-12-31", "2027-01-03", "2027-01-04"];
const MONTAGE = [...new Set(TAGE.flatMap((t) => [montagVon(t), plus(montagVon(t), 7)]))].sort();

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const zustand = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);

/** Le navigateur : useC2Quellen (fuhrparkRepository.uebersicht + data) → fahrzeugBedarf. */
const browser = ({ wochen, montage, stamm, fp, v }) => {
  const S = norm(fp);
  return fahrzeugBedarf({ data: { weeks: wochen.map((w) => unpackWeek(w)), stammdaten: { mitarbeiter: stamm } }, montage, mitarbeiter: stamm || [],
    fahrzeuge: fahrzeugeSortiert(S.fahrzeuge), zuordnungen: S.zuordnungen || [], fuehrerscheine: fuehrerscheineSicht((S && S.fuehrerscheine) || {}, v) || {}, vorschlagMax: 0 });
};
const form = (l) => l.map((b) => ({ montag: b.montag, maId: b.maId, von: b.von, bis: b.bis, motive: b.motive })).map(J).sort();
const server = async (welt) => (await q("select public.netz_plan_fahrzeug_bedarf($1::jsonb, $2::text[], $3::jsonb, $4::jsonb) r",
  [J(welt.wochen.map((w, i) => ({ montag: welt.montage_der_wochen[i], woche: w }))), welt.montage, J(welt.fp ?? null), J(welt.v ?? null)]))[0].r;
/** Le domaine d'égalité sans Stamm : les besoins qui portent un maId (les autres n'ont pas d'objet). */
const mitId = (l) => l.filter((b) => b.maId);
const objekte = (bedarf) => [...new Set((fahrzeugBedarfQuelle(bedarf) || []).map((x) => bedarf.find((b) => b.schluessel === x.id))
  .filter((b) => b && b.maId).map((b) => `${b.maId}.${b.montag.replace(/-/g, "")}`).filter((o) => ID.test(o)))].sort();

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  for (const [i, m] of MONTAGE.entries()) {
    const w = woche(m, i);
    const r = await als(db, "chefin", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [w.tag, J(w)]))[0].r);
    expect(r && r.ok !== false, `${w.tag} ${J(r)}`).toBe(true);
  }
  await zustand("state:fuhrpark", FP); await zustand("state:verwaltung", VERW); await zustand("app:stammdaten", { mitarbeiter: STAMM });
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis S57 ⓪ la redéfinition part du corps en vigueur", () => {
  it("netz_plan_server_fakten sans ses lignes « lot T15-bis » = le corps de 20261204202100 à l'octet ; une ligne par règle posée après le socle", async () => {
    const hier = koerperAus(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", SOCLE.migration), "utf8"), "netz_plan_server_fakten");
    const jetzt = (await q("select prosrc s from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0].s;
    const zeilen = jetzt.split("\n");
    expect(zeilen.filter((l) => l.includes("lot T15-bis")).length).toBe(T15BIS_LOT.filter((x) => x.faktenZeile !== false).length - 1);   // M40-P8 : S80-objet n'ajoute pas de ligne
    expect(zeilen.filter((l) => l.includes("lot T15-bis (S57,")).length).toBe(1);
    expect(zeilen.filter((l) => !l.includes("lot T15-bis")).join("\n")).toBe(hier);
  });
});

describe("T15-bis S57 ① AUS : rien lu", () => {
  it("clé absente / « aus » / « AN » : le groupe rend [] avant toute lecture (plan_wochen retirée) ; Netz éteint : { aus }", async () => {
    await heute("2026-12-04");
    await schalter(SCHLUESSEL, "an");
    expect(await q("select public.tagesbericht_netz_ereignisse_plan() r").then((r) => r[0].r)).toEqual({ aus: true });
    await schalter("tagesbericht:netz", "an");
    for (const w of [null, "aus", "AN"]) {
      await schalter(SCHLUESSEL, w);
      await db.exec("begin"); try {
        await db.exec("alter table public.plan_wochen rename to plan_wochen_t15c_weg");
        expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r, String(w)).toEqual([]);
      } finally { await db.exec("rollback"); }
    }
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
  it("clé AN, sources absentes ou illisibles : aucun fait S57, jamais une erreur", async () => {
    await heute("2026-12-04"); await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      await db.exec("begin"); try {
        await q("delete from public.app_state where key in ('state:fuhrpark', 'state:verwaltung', 'app:stammdaten')");
        const r = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r;
        // sans Stamm ni Fuhrpark : chaque Auto du plan est un besoin ouvert (kein_fahrzeug, unbekannt), comme au navigateur
        const b = browser({ wochen: await wochenLesen(["2026-11-30", "2026-12-07"]), montage: ["2026-11-30", "2026-12-07"], stamm: [], fp: null, v: null });
        expect(r.filter((x) => x.typ === FAKT).map((x) => x.objekt)).toEqual(objekte(b));
        await q("insert into public.app_state (key, value) values ('state:fuhrpark', $1)", ["[1, 2"]).catch(() => null);
      } finally { await db.exec("rollback"); }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

const wochenLesen = async (montage) => {
  const out = [];
  for (const m of montage) {
    const r = await als(db, "chefin", async () => (await q("select public.plan_woche_lesen($1) r", [wtag(m)]))[0].r);
    if (r && r.woche) out.push(r.woche);
  }
  return out;
};

describe("T15-bis S57 ② égalité serveur = navigateur, chemin réel", () => {
  it("chaque jour du Tagesbericht : les faits du groupe = les besoins ouverts du navigateur (semaine du jour + suivante)", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      let n = 0;
      for (const t of TAGE) {
        await heute(t);
        const montage = [montagVon(t), plus(montagVon(t), 7)];
        const b = browser({ wochen: await wochenLesen(montage), montage, stamm: STAMM, fp: FP, v: VERW });
        const soll = objekte(b);
        const ist = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).map((x) => x.objekt);
        expect(ist, t).toEqual(soll);
        expect(form(await server({ wochen: await wochenLesen(montage), montage_der_wochen: montage, montage, fp: FP, v: VERW })), t).toEqual(form(mitId(b)));
        n += soll.length;
        // les motifs du monde : fahrzeug_gesperrt (2 : véhicule en Werkstatt), tuev (3 : TÜV 20.11.2026), kein_fahrzeug + fuehrerschein (4 : permis 02.12.2026),
        // plaetze (5 : une place), unbekannt (« Gast Unbekannt », sans objet) ; 1 : couvert
        if (t === "2026-12-04") {
          const m = Object.fromEntries(b.filter((x) => x.montag === "2026-11-30").map((x) => [x.maId || "?", x.motive.join(",")]));
          expect(m).toEqual({ "ma-t15c-1": "", "ma-t15c-2": "fahrzeug_gesperrt", "ma-t15c-3": "tuev", "ma-t15c-4": "kein_fahrzeug,fuehrerschein", "ma-t15c-5": "plaetze", "?": "kein_fahrzeug,unbekannt" });
        }
      }
      expect(n).toBeGreaterThan(20);
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S57 ③ égalité sur des mondes tirés au sort", () => {
  it("400 mondes (graine fixe) : netz_plan_fahrzeug_bedarf = fahrzeugBedarf ; seul écart : l'écrit, en UTC seulement", async () => {
    let s = 20261204 + 57;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pick = (l) => l[Math.floor(r() * l.length)];
    const MAS = ["ma-t15c-1", "ma-t15c-2", "ma-t15c-3", "ma-t15c-9", "", " ma-t15c-1 ", "ma t15c 4", null];
    const NAMEN = ["Testperson Eins", "testperson eins", " Testperson  Zwei ", "Testperson Drei", "Gast Unbekannt", "", null, 7];
    const AUTO = ["x", "X", "1", "ja", "JA", "Ja", "✓", "", null, "nein", true, 1, " x "];
    const TITEL = ["Baustelle A", "baustelle a", " Baustelle  A ", "Baustelle B", "", null, 0, 5];
    const DATEN = ["2026-11-25", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-12", "2026-12-14",
      "2027-01-01", "", null, "abc", "2026-12-02T10:00:00Z", "2026-12-01T23:30:00.000Z", "2026-12-03T12:00", 20261201, "2026-02-30"];
    const montage = ["2026-11-30", "2026-12-07"];
    let ecarts = 0, offen = 0;
    for (let i = 0; i < 400; i++) {
      const nW = 1 + Math.floor(r() * 3);
      const wm = Array.from({ length: nW }, () => pick(["2026-11-30", "2026-12-07", "2026-12-14", "2026-11-30"]));
      const wochen = wm.map((m) => ({ tag: pick(["W", "KW 49", ""]), monday: m, blocks: Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({
        a: "x", t: r() < 0.15 ? undefined : Array.from({ length: Math.floor(r() * 8) }, () => pick(TITEL)),
        d: Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.2 ? pick([null, 0, "", "abc"]) : [pick(["07:00", "", null]), pick(["K", "", 0]), pick(["", "A"]),
          "", "", "", "", "", "", "", "", "", "", "", "", ...(r() < 0.3 ? [pick([{ geplant: true }, { geplant: "x" }, { geplant: 2 }, null, "g"])] : [])])),
        p: Array.from({ length: Math.floor(r() * 5) }, () => (r() < 0.1 ? null : Array.from({ length: Math.floor(r() * 9) }, () => (r() < 0.15 ? null
          : [pick(["Sakra", ""]), pick(NAMEN), r() < 0.25 ? pick(NAMEN) : "", pick(AUTO), ...(r() < 0.7 ? [pick(MAS), r() < 0.3 ? pick(MAS) : ""] : [])])))),
      })) }));
      // le Stamm du domaine : chaque maId des cases (nettoyé), sous un nom qu'aucune case ne porte, plus des entrées sans id ou sans nom
      const ids = [...new Set(JSON.stringify(wochen).match(/ma[- ]t15c[- ][0-9]/g) || [])];
      const stamm = [...ids.map((id) => ({ id, name: `Stamm ${id}` })), ...Array.from({ length: Math.floor(r() * 3) }, () => pick([{ name: "Stamm ohne Id" }, { id: "" }, null, "Stamm"]))];
      const fz = (k) => ({ id: pick(["fz-1", "fz-2", "fz-3", "fz-1", "", undefined]), kennzeichen: pick(["B-JS 12", "B-JS 9", "b-js 1", "M AB 1", "M-AB 10", "", null, "B 1"]),
        status: pick(["verfuegbar", "werkstatt", "stillgelegt", undefined, "Werkstatt"]), tuevBis: pick(DATEN), sitze: pick([undefined, 2, "3", " 8 ", 0, null, "x", [5], 1.5, "0x2"]),
        typ: pick(["auto", "bus", "Bus", undefined, " bus "]), mitarbeiterId: pick(MAS), n: k });
      const fp = r() < 0.08 ? pick([null, [fz(0), fz(1)]]) : {
        fahrzeuge: r() < 0.05 ? null : Array.from({ length: Math.floor(r() * 6) }, (_, k) => fz(k)),
        zuordnungen: Array.from({ length: Math.floor(r() * 6) }, () => ({ fahrzeugId: pick(["fz-1", "fz-2", "fz-3", "", null]), mitarbeiterId: pick(MAS),
          von: pick(DATEN), bis: pick([null, "", "2026-12-03", "2026-12-31", "2026-12-01", undefined]) })),
        fuehrerscheine: r() < 0.2 ? undefined : Object.fromEntries(Array.from({ length: Math.floor(r() * 4) }, () => [pick(MAS) || "x",
          pick([{ nummer: "N1", gueltigBis: pick(DATEN) }, { nummer: "", gueltigBis: "2027-01-01" }, { nummer: " N2 ", gueltigBis: null }, null, "N3", { nummer: 5 }])])) };
      const v = r() < 0.15 ? pick([null, {}, { maDokumente: null }]) : { maDokumente: Array.from({ length: Math.floor(r() * 5) }, () => {
        const ma = pick(MAS);
        return { id: pick([`dok-fs-${ma}`, "dok-x", `dok-fs-${ma}`]), typId: pick(["typ-fuehrerschein", "typ-fuehrerschein", "typ-anderes"]), mitarbeiterId: ma,
          ablaufAm: pick([...DATEN, " 2026-12-04 ", "2026-12-04T08:00:00Z"]), deletedAt: pick([undefined, null, "", "2026-01-01"]),
          fuehrerschein: pick([{ nummer: "D1" }, { nummer: "" }, null, [], { nummer: 0 }]) };
      }) };
      const welt = { wochen, montage_der_wochen: wm, montage, stamm, fp, v };
      const b = browser({ ...welt, wochen: JSON.parse(J(wochen)) });
      expect(b.filter((x) => x.maId).every((x) => !x.motive.includes("unbekannt")), `#${i}`).toBe(true);
      offen += mitId(b).filter((x) => x.status === "offen").length;
      const ist = form(await server(welt)), soll = form(mitId(b));
      if (J(ist) === J(soll)) continue;
      // l'écart écrit (UTC seulement) : le permis expire le dernier jour du besoin ; le navigateur UTC ajoute « fuehrerschein »
      expect(UTC, `#${i} ${J(welt)}\nserveur ${J(ist)}\nnavigateur ${J(soll)}`).toBe(true);
      const S = norm(fp), fsk = fuehrerscheineSicht((S && S.fuehrerscheine) || {}, v) || {};
      const srv = new Map(ist.map((x) => JSON.parse(x)).map((x) => [`${x.montag}|${x.maId}|${x.von}`, x]));
      for (const x of soll.map((y) => JSON.parse(y))) {
        const y = srv.get(`${x.montag}|${x.maId}|${x.von}`);
        if (J(y) === J(x)) continue;
        expect(J({ ...y, motive: [] }), `#${i}`).toBe(J({ ...x, motive: [] }));
        expect(x.motive.filter((m) => !y.motive.includes(m)), `#${i}`).toEqual(["fuehrerschein"]);
        expect(String((fsk[x.maId] || {}).gueltigBis || "").slice(0, 10), `#${i}`).toBe(x.bis);
        ecarts += 1;
      }
    }
    expect(offen).toBeGreaterThan(250);
    if (!UTC) expect(ecarts).toBe(0);
  }, 900000);
  it("l'écart écrit, montré : permis qui expire le dernier jour du besoin — Berlin : égaux, sans motif ; UTC : le navigateur seul ajoute « fuehrerschein »", async () => {
    const w = { tag: "W", monday: "2026-11-30", blocks: [{ a: "x", t: Array(7).fill("Baustelle E"), d: Array.from({ length: 7 }, () => tagZ()),
      p: [Array.from({ length: 7 }, (_, d) => pz("Testperson Eins", "ma-t15c-1", d === 0 || d === 2 ? "x" : ""))] }] };
    const welt = { wochen: [w], montage_der_wochen: ["2026-11-30"], montage: ["2026-11-30", "2026-12-07"], stamm: STAMM,
      fp: { ...FP, fuehrerscheine: {} }, v: { maDokumente: [{ ...VERW.maDokumente[0], ablaufAm: "2026-12-02" }] } };   // stamm : pour le navigateur seul
    const b = browser({ ...welt, wochen: JSON.parse(J(welt.wochen)) });
    const ist = (await server(welt)).find((x) => x.maId === "ma-t15c-1");
    expect({ von: ist.von, bis: ist.bis, motive: ist.motive }).toEqual({ von: "2026-11-30", bis: "2026-12-02", motive: [] });
    expect(b.find((x) => x.maId === "ma-t15c-1").motive).toEqual(UTC ? ["fuehrerschein"] : []);
  });
  it("③b les écarts SANS Stamm (D19), un par un : le navigateur juge, le serveur non", async () => {
    const base = (zeilen) => ({ wochen: [{ tag: "W", monday: "2026-11-30", blocks: [{ a: "x", t: Array(7).fill("Baustelle E"), d: Array.from({ length: 7 }, () => tagZ()), p: zeilen }] }],
      montage_der_wochen: ["2026-11-30"], montage: ["2026-11-30", "2026-12-07"], stamm: STAMM, fp: FP, v: VERW });
    const zeile = (name, maId, tage) => Array.from({ length: 7 }, (_, d) => pz(name, maId, tage.includes(d) ? "x" : ""));
    const beide = async (welt) => ({ b: browser({ ...welt, wochen: JSON.parse(J(welt.wochen)) }), s: await server(welt) });
    // E1 : case SANS maId, nom au Stamm → le navigateur retrouve « ma-t15c-3 » (TÜV dépassé : ouvert) ; le serveur ne fait aucun besoin
    let x = await beide(base([zeile("Testperson Drei", "", [0])]));
    expect(x.b.map((e) => [e.maId, e.motive.join(",")])).toEqual([["ma-t15c-3", "tuev"]]);
    expect(x.s).toEqual([]);
    // E2 : maId ABSENT du Stamm, véhicule et permis en règle → le navigateur : ouvert (« unbekannt ») ; le serveur : couvert (aucun fait)
    const fp2 = { ...FP, zuordnungen: [...FP.zuordnungen, { fahrzeugId: "fz-t15c-1", mitarbeiterId: "ma-t15c-neu", von: "2026-01-01", bis: null }] };
    const v2 = { maDokumente: [...VERW.maDokumente, { id: "dok-fs-ma-t15c-neu", typId: "typ-fuehrerschein", mitarbeiterId: "ma-t15c-neu", ablaufAm: "2030-01-01", fuehrerschein: { nummer: "N" } }] };
    x = await beide({ ...base([zeile("Testperson Neu", "ma-t15c-neu", [3])]), fp: { ...fp2, zuordnungen: fp2.zuordnungen.filter((z) => z.mitarbeiterId !== "ma-t15c-1") }, v: v2 });
    expect(x.b.map((e) => [e.maId, e.motive.join(",")])).toEqual([["ma-t15c-neu", "unbekannt"]]);
    expect(x.s.map((e) => [e.maId, e.motive.join(",")])).toEqual([["ma-t15c-neu", ""]]);
    // E3 : la même personne, un jour avec maId, un jour sans → le navigateur réunit les deux jours par le nom ; le serveur ne voit que le jour au maId
    x = await beide(base([zeile("Testperson Drei", "ma-t15c-3", [4]), zeile("Testperson Drei", "", [0])]));
    expect(x.b.map((e) => [e.maId, e.von, e.bis])).toEqual([["ma-t15c-3", "2026-11-30", "2026-12-04"]]);
    expect(x.s.map((e) => [e.maId, e.von, e.bis])).toEqual([["ma-t15c-3", "2026-12-04", "2026-12-04"]]);
    // E4 : maId absent du Stamm, sans permis → le navigateur dit « unbekannt » (il ne juge pas le permis d'un inconnu) ; le serveur dit « fuehrerschein »
    x = await beide(base([zeile("Testperson Neu", "ma-t15c-neu", [3])]));
    expect(x.b.map((e) => e.motive.join(","))).toEqual(["kein_fahrzeug,unbekannt"]);
    expect(x.s.map((e) => e.motive.join(","))).toEqual(["kein_fahrzeug,fuehrerschein"]);
    // le Stamm du magasin n'est pas lu : le changer ne change aucun fait
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    try {
      const vor = (await q("select public.netz_plan_s57_fakten('2026-12-04') r"))[0].r;
      await db.exec("begin"); try {
        await zustand("app:stammdaten", { mitarbeiter: [] });
        expect((await q("select public.netz_plan_s57_fakten('2026-12-04') r"))[0].r).toEqual(vor);
        await q("delete from public.app_state where key = 'app:stammdaten'");
        expect((await q("select public.netz_plan_s57_fakten('2026-12-04') r"))[0].r).toEqual(vor);
      } finally { await db.exec("rollback"); }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
    for (const n of S57.neu) {
      const src = (await q("select prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [n]))[0].s;
      expect(src.includes("stammdaten"), n).toBe(false);
    }
  });
  it("le tri des véhicules (fahrzeugeSortiert, localeCompare « de » numeric) = netz_plan_kz_schluessel sur l'alphabet des plaques", async () => {
    let s = 4711;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const Z = "ABCMXZ019 -";
    for (let i = 0; i < 300; i++) {
      const kz = Array.from({ length: 2 + Math.floor(r() * 6) }, () => Array.from({ length: 1 + Math.floor(r() * 9) }, () => Z[Math.floor(r() * Z.length)]).join("")
        .replace(/(^|\D)0+(\d)/g, "$1$2"));
      const liste = kz.map((k, n) => ({ id: n, kennzeichen: k, status: r() < 0.2 ? "stillgelegt" : "verfuegbar" }));
      const ist = (await q(`select coalesce(jsonb_agg((x.v ->> 'id')::int order by (x.v -> 'status' = '"stillgelegt"'::jsonb) is true,
          public.netz_plan_kz_schluessel(upper(public.netz_plan_js_cleanj(x.v -> 'kennzeichen'))) collate "C", x.o), '[]') r
        from jsonb_array_elements($1::jsonb) with ordinality x(v, o)`, [J(liste)]))[0].r;
      expect(ist, J(liste)).toEqual(fahrzeugeSortiert(liste).map((f) => f.id));
    }
  });
});

describe("T15-bis S57 ④ lecture seule", () => {
  it("IMMUTABLE / STABLE ; un passage clé AN ne change ni app_state, ni app_config, ni le plan", async () => {
    const v = await q("select proname, provolatile from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [S57.neu]);
    expect(v.length).toBe(S57.neu.length);
    for (const x of v) expect(x.provolatile, x.proname).toBe(S57.stabil.includes(x.proname) ? "s" : "i");
    const stand = async () => J((await q(`select (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s,
      (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c,
      (select md5(string_agg(s.id::text || coalesce(s.roh::text, ''), '|' order by s.id)) from public.schichten s) p,
      (select md5(string_agg(z.schicht_id::text || z.zeilen_index || coalesce(z.roh::text, ''), '|' order by z.schicht_id, z.zeilen_index)) from public.schicht_zeilen z) z`))[0]);
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const vor = await stand();
    const a = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r;
    expect(a.filter((x) => x.typ === FAKT).length).toBeGreaterThan(0);
    await q("select public.tagesbericht_netz_ereignisse_plan()");
    const nach = await stand();
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
    expect(nach).toBe(vor);
    const src = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", S57.migration), "utf8").toLowerCase();
    expect(src).not.toMatch(/\b(insert into|update public\.|delete from|truncate)\b/);
    for (const w of ["lohn", "stundensatz", "steuerklasse", "personalnr", "brutto", "netto", "iban"]) expect(src.includes(w), w).toBe(false);
  });
});

describe("T15-bis S57 ⑤ droits", () => {
  it("chaque fonction neuve : 42501 pour tout compte connecté ; service_role seul ; search_path '' ; lectrices de tables SECURITY DEFINER", async () => {
    for (const n of S57.neu) {
      const d = (await q(`select p.oid::regprocedure::text s, has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr, p.proconfig c, p.prosecdef d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1`, [n]));
      expect(d.length, n).toBe(1);
      expect({ au: d[0].au, an: d[0].an, sr: d[0].sr, c: d[0].c, d: d[0].d }, n).toEqual({ au: false, an: false, sr: true, c: ['search_path=""'], d: S57.definer.includes(n) });
    }
    for (const k of ["chefin", "fuhrpark", "ma"]) {
      expect(await als(db, k, () => code(q("select public.netz_plan_s57_fakten('2026-12-04')"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_wochen_lesen(array['2026-11-30'::date])"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_fahrzeug_bedarf('[]', '{}', '{}', '{}')"))), k).toBe("42501");
    }
  });
});

describe("T15-bis S57 ⑥ inverse", () => {
  it("55000 sous clé AN ; éteinte (inverses à rebours jusqu'à S57) : netz_plan_server_fakten = le corps de 202100, objets neufs retirés ; rejouer : mêmes définitions", async () => {
    const rg = rundgang("S57", (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
    const inv = rg.inverse.join("\n"), mig = rg.migration.join("\n"), hier = rg.fakten_davor;
    expect(hier).toBe(koerperAus(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", SOCLE.migration), "utf8"), "netz_plan_server_fakten"));
    const def = async () => (await q(`select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) m
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1)`, [[...rg.neu, "netz_plan_server_fakten"]]))[0].m;
    const fakten = async () => (await q("select prosrc s, coalesce(proacl::text, '') a from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0];
    const vorher = await def(); const aclVorher = (await fakten()).a;
    await schalter(SCHLUESSEL, "an");
    expect(await code(db.exec(inv))).toBe("55000");
    expect(await def()).toBe(vorher);
    await schalter(SCHLUESSEL, null);
    await db.exec(inv);
    expect((await q("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [rg.neu]))[0].n).toBe(0);
    expect((await fakten()).s).toBe(hier);
    expect((await fakten()).a).toBe(aclVorher);
    await db.exec(inv);   // rejouable
    await db.exec(mig);
    expect(await def()).toBe(vorher);
  });
});
