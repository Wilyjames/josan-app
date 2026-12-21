// ============================================================
//  M10 (04.12) LOT T10 « Apprendre complet » (clé client zwilling:lernen_komplett_1204) — LE JUGE DU CLIENT CONTRE CELUI DU SERVEUR.
//  Le monde des bancs (toutes les migrations, droits de production) + l'extrait prod du 28.11 (48 modèles : ids, noms, titres,
//  fonctions — _lernen-komplett-daten.js) + le classement « Einstufung » posé par 20261202000480 (empreintes : les vrais titres).
//  L'Einstufung est LUE comme l'app la lit (netz_schutz_einstufung, la Leitung). Sous trois états des clés du réseau
//  (schutz_erweitert / echt_alles AUS ; schutz_erweitert AN ; les deux AN) :
//   ① chaque proposition du client (Engpass, Frist, Escalade, Wandern ; plusieurs mesures) : un Träger ou une Frist est
//     ACCEPTÉ par netz_reglage_anwenden (transaction annulée) — 0 refus ; aucune ne touche un Ablauf que le serveur classe paie ;
//     une Vertretung ou une escalade au-delà de l'Erinnerung ne touche jamais une étape que le serveur dit Lohn ou Geld ;
//   ② balayage complet : pour CHAQUE étape × CHAQUE fonction, si le juge du client dit oui, le serveur dit oui (anwenden, annulé) ;
//   ③ l'Entlastung sous AN : chaque candidat est accepté ; celles d'hier que le serveur refuse ne sont plus proposées ;
//   ④ rien n'est écrit (versions, modèles, classement identiques) ; ⑤ temps de calcul du client sur l'extrait.
//  DONNÉES INVENTÉES (mesure, délais, noms de fonctions) ; aucun nom de personne, aucune donnée de paie lue.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { SCHALTER_ECHT } from "../../../lib/zwilling/__tests__/_netz-volumen.js";
import { PM, PF, PMESS, PLAUFEND, messungAlle } from "./_lernen-komplett-daten.js";
import { lernSichtKomplett, traegerUrteil, einstufungIndex, entlastungKomplett } from "../zwillingLernenKomplett.js";
import { verschiebbareSchritte } from "../zwillingLernen.js";
import { entlastungSzenario } from "../entlastung.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ERG = (art) => ({ von: "2026-11-06", stichtag: "2026-12-04", art, gesten_geaendert: 1, verspaetung_alt: 2, verspaetung_neu: 1 });
const ZUSTAENDE = Object.freeze({
  "Netz-Schlüssel AUS": { "netz:schutz_erweitert_1202": null, "netz:echt_alles_1202": null },
  "schutz_erweitert AN": { "netz:schutz_erweitert_1202": "an", "netz:echt_alles_1202": null },
  "schutz_erweitert + echt_alles AN": { "netz:schutz_erweitert_1202": "an", "netz:echt_alles_1202": "an" },
});
async function zustand(z) {
  for (const [k, v] of Object.entries(ZUSTAENDE[z])) { if (v === null) await ohne(k); else await schalter({ [k]: v }); }
}
/** Un appel de la Leitung, TOUJOURS annulé (rien n'est gardé) : → { ok, r } | { ok: false, code, msg } */
async function alsLeitungAnnuliert(sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return { ok: true, r: (await q(sql, p))[0].r };
  } catch (e) { return { ok: false, code: e.code, msg: e.message }; } finally { await db.exec("rollback"); }
}
const version = async (id) => (await eins("select version from public.tagesbericht_ablaeufe where id = $1", [id])).version;
async function anwenden(e) {
  const entwurf = { art: e.art, ablauf_id: e.ablaufId, nr: e.nr, wert: e.wert, quelle: e.quelle };
  return alsLeitungAnnuliert("select public.netz_reglage_anwenden($1::jsonb, 'Banc T10 Lernen', $2, $3::jsonb) r", [J(entwurf), await version(e.ablaufId), J(ERG(e.art))]);
}
const motor = async (a, nr) => (await eins("select public.netz_motor_schutz($1, $2, null) s", [a, nr])).s;
const klasseVon = async (a, nr) => (await eins("select public.netz_schutz_klasse_von($1, $2, null) s", [a, nr])).s;
/** L'Ablauf est-il paie pour le serveur (tout l'Ablauf, l'étape, le classement) ? */
const serverPaie = async (a, nr) => [await motor(a, null), await motor(a, nr), await klasseVon(a, null)].includes("paie");
const stand = async () => eins(`select (select count(*) from public.netz_reglage_versionen)::int v,
  (select md5(coalesce(string_agg(id || version || name || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) a,
  (select md5(coalesce(string_agg(art || element || kategorie || version, '|' order by art, element), '')) from public.netz_schutz_klassen) k,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) s`);
let EINSTUFUNG;
const ZEITEN = {};

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [i, f] of PF.entries()) {
    await q(`insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3)
      on conflict (id) do update set name = excluded.name, archiviert_am = null`, [f.id, f.name, 200 + i]);
  }
  for (const m of PM) {
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, $3, $4::jsonb)
      on conflict (id) do update set name = excluded.name, schritte = excluded.schritte, archiviert_am = null`, [m.id, m.name, m.version, J(m.schritte)]);
  }
  await schalter({ ...SCHALTER_ECHT, "zwilling:rejeu_reglage_1203": "an", "zwilling:messung_1203": "an" });
  const e = await alsLeitungAnnuliert("select public.netz_schutz_einstufung() r");
  expect(e.ok, J(e)).toBe(true);
  EINSTUFUNG = e.r;
}, 1_800_000);
afterAll(async () => { await db?.close(); console.log("T10-PGLITE", J(ZEITEN)); });

describe("T10 · l'Einstufung lue comme l'app la lit", () => {
  it("lisible ; « frei » au classement de la prod : problem_baustelle et prozess_verbesserung (Ablauf ET étapes 1, 2)", () => {
    const idx = einstufungIndex(EINSTUFUNG);
    expect(idx).not.toBeNull();
    for (const k of ["ablauf:problem_baustelle", "schritt:problem_baustelle#1", "schritt:problem_baustelle#2", "ablauf:prozess_verbesserung",
      "schritt:prozess_verbesserung#1", "schritt:prozess_verbesserung#2"]) expect(idx.frei.has(k), k).toBe(true);
    expect(idx.frei.has("schritt:problem_baustelle#3")).toBe(false);   // person
    expect(idx.frei.has("ablauf:baustellenende")).toBe(false);
  });
});

const MESSUNGEN = Object.freeze({
  szenen: PMESS,
  "EL, QM, Verwaltung": messungAlle(),
  "Sicherung, Fuhrpark, Material": messungAlle({ engpaesse: ["sicherung", "fuhrpark_uebergabe", "material_logistik"] }),
  "Frist zu kurz": messungAlle({ plus: 2 }),
});

describe("T10 ① chaque proposition du client : le serveur l'accepte (0 refus)", () => {
  for (const z of Object.keys(ZUSTAENDE)) {
    it(`${z}`, async () => {
      await zustand(z);
      const vor = await stand();
      let gezaehlt = { traeger: 0, frist: 0, eskalation: 0, vertretung: 0 };
      const refus = [];
      for (const [name, messung] of Object.entries(MESSUNGEN)) {
        const t0 = performance.now();
        const s = lernSichtKomplett({ messung, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
        ZEITEN[`lernSichtKomplett ${name}`] = Math.round((performance.now() - t0) * 10) / 10;
        expect(s.einstufungGelesen).toBe(true);
        const zeilen = [...s.engpaesse.liste.filter((x) => x.entwurf).map((x) => ({ ...x, quelle: `engpass:${x.art}` })),
          ...s.fristen.liste.map((x) => ({ ...x, quelle: "frist" })), ...s.eskalation.liste.map((x) => ({ ...x, quelle: "eskalation" })),
          ...s.wandern.liste.map((x) => ({ ...x, quelle: "wandern" }))];
        for (const x of zeilen) {
          const e = x.entwurf;
          expect(await serverPaie(e.ablaufId, e.nr), `${name} ${x.quelle} ${e.ablaufId}#${e.nr} : Ablauf paie au serveur`).toBe(false);
          if (e.art === "traeger" || e.art === "frist") {
            const r = await anwenden(e);
            if (!r.ok) refus.push(`${name} ${x.quelle} ${e.art} ${e.ablaufId}#${e.nr} → ${e.wert} : ${r.code} ${r.msg}`);
            gezaehlt[e.art] += 1;
          } else {
            const ms = await motor(e.ablaufId, e.nr);
            if (e.wert.length > 1) expect(["paie", "geld"].includes(ms), `${name} ${x.quelle} ${e.ablaufId}#${e.nr} (${ms}) : au-delà de l'Erinnerung`).toBe(false);
            gezaehlt[e.wert.includes("vertretung") && e.wert.length === 2 ? "vertretung" : "eskalation"] += 1;
          }
        }
      }
      ZEITEN[`propositions ${z}`] = gezaehlt;
      expect(refus, refus.join("\n")).toEqual([]);
      expect(gezaehlt.traeger, "au moins un Träger proposé et accepté").toBeGreaterThan(0);
      expect(gezaehlt.frist).toBeGreaterThan(0);
      expect(gezaehlt.vertretung).toBeGreaterThan(0);
      expect(await stand(), "rien n'est écrit").toEqual(vor);
    }, 600_000);
  }
});

describe("T10 ② balayage : chaque oui du juge du client est un oui du serveur", () => {
  for (const z of Object.keys(ZUSTAENDE)) {
    it(`${z} : toutes les étapes × toutes les fonctions`, async () => {
      await zustand(z);
      const vor = await stand();
      const idx = einstufungIndex(EINSTUFUNG);
      const t0 = performance.now();
      const ja = [];
      for (const m of PM) for (const s of m.schritte) for (const f of PF) {
        if (traegerUrteil({ modell: m, schritt: s, nach: f.id, funktionen: PF, einstufung: idx }).ok) ja.push({ m, s, f: f.id });
      }
      ZEITEN[`balayage client ${z} (ms)`] = Math.round(performance.now() - t0);
      ZEITEN[`balayage oui ${z}`] = ja.map((x) => `${x.m.id}#${x.s.nr}→${x.f}`);
      const refus = [];
      for (const x of ja) {
        const r = await anwenden({ art: "traeger", ablaufId: x.m.id, nr: x.s.nr, wert: x.f, quelle: "lernen" });
        if (!r.ok) refus.push(`${x.m.id}#${x.s.nr} → ${x.f} : ${r.code} ${r.msg}`);
      }
      expect(refus, refus.join("\n")).toEqual([]);
      expect(ja.length).toBeGreaterThan(0);
      // hier : verschiebbareSchritte proposait des déplacements que le serveur refuse (contre-épreuve du défaut corrigé)
      const hier = verschiebbareSchritte({ modelle: PM, funktionen: PF, messung: null, minFaelle: 0, max: 500 }).liste;
      let hierRefus = 0;
      for (const h of hier) if (!(await anwenden(h.entwurf)).ok) hierRefus += 1;
      ZEITEN[`hier refusés ${z}`] = `${hierRefus}/${hier.length}`;
      expect(hierRefus).toBeGreaterThan(0);
      expect(await stand()).toEqual(vor);
    }, 900_000);
  }
});

describe("T10 ③ l'Entlastung sous AN : chaque candidat accepté", () => {
  for (const z of Object.keys(ZUSTAENDE)) {
    it(`${z}`, async () => {
      await zustand(z);
      const vor = await stand();
      const sz = entlastungSzenario({ modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS });
      const an = entlastungKomplett(sz, { modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
      expect(an.einstufungGelesen).toBe(true);
      expect(an.kandidaten.length + an.nichtFrei).toBe(sz.kandidaten.length);
      const refus = [];
      for (const k of an.kandidaten) { const r = await anwenden(k.entwurf); if (!r.ok) refus.push(`${k.key} → ${k.nach} : ${r.code} ${r.msg}`); }
      expect(refus, refus.join("\n")).toEqual([]);
      let hierRefus = 0;
      for (const k of sz.kandidaten) if (!(await anwenden(k.entwurf)).ok) hierRefus += 1;
      ZEITEN[`entlastung ${z}`] = { an: an.kandidaten.map((k) => `${k.key}→${k.nach}`), hier: sz.kandidaten.length, hierRefus };
      expect(hierRefus).toBe(an.nichtFrei);   // exactement ceux que le juge retire, le serveur les refusait
      expect(await stand()).toEqual(vor);
    }, 600_000);
  }
});
