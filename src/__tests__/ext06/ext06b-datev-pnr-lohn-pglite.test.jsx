// ============================================================
//  EXT-06 · 28.10.2026 — Nachzug 3.5 (Koordinator #20 09:42Z) : LA
//  DATEV-PERSONALNUMMER EST UNE DONNÉE DE PAIE (migration
//  20261030060000_ext06_datev_personalnr_lohn.sql).
//
//  Befund EXT-15 : `mitarbeiter[].datevPersonalnr` tombait dans la feldgruppe
//  « mitarbeiter » d'app:stammdaten — la Lohnbuchhaltung, à qui l'écran
//  offrait la colonne « DATEV-PNr. », était refusée (42501), la Verwaltung et
//  le Teamleiter passaient. Ce banc, seize profils (quinze Dispo + un
//  Mitarbeiter), PGlite :
//   ① avec la migration : seuls les porteurs de `lohn.write` (master, chefin,
//      lohn) changent le numéro, et il est ÉCRIT ; les treize autres → 42501,
//      la valeur reste ;
//   ② la Lohnbuchhaltung ne gagne RIEN d'autre sur la fiche (tel, nom → 42501) ;
//   ③ ROUGE sans la migration : lohn refusé, verwaltung/teamleiter/einsatzleiter passent ;
//   ④ l'écran pose la MÊME question à la MÊME table (`datevPnrSperre` →
//      hatRecht("lohn.write") sur role_permissions) : profil par profil, il
//      offre la saisie exactement à ceux que le serveur laisse passer, et
//      montre aux autres le champ en lecture avec la raison.
//  Une valeur entièrement NOUVELLE (clé absente) est le cas `still_ergaenzt`
//  de la projection : elle « passe » sans rien écrire — on juge donc sur la
//  valeur RELUE, à partir d'un numéro déjà posé.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { setzen, lesen, aendern, STAMMDATEN } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { datevPnrSperre, DATEV_PNR_RECHT, LOHN_WRITE_SERVER } from "../../lib/datevPersonalnr.js";
import DatevPnrFeld from "../../modules/lohn/components/DatevPnrFeld.jsx";

const MIGRATION = "20261030060000_ext06_datev_personalnr_lohn.sql";
const KEY = "app:stammdaten";
const SECHZEHN = [...PROFILE, "anna"];
const LOHN = ["master", "chefin", "lohn"];
const BASIS = { ...STAMMDATEN, mitarbeiter: STAMMDATEN.mitarbeiter.map((m) => (m.id === "bert-b" ? { ...m, datevPersonalnr: "100" } : m)) };
const bert = async (db) => (await lesen(db, KEY)).value.mitarbeiter.find((m) => m.id === "bert-b");
const mitBert = (patch) => (v) => ({ ...v, mitarbeiter: v.mitarbeiter.map((m) => (m.id === "bert-b" ? { ...m, ...patch } : m)) });

let neu, alt, rechteZeilen;
const urteil = { neu: {}, alt: {} };
const erste = { neu: {}, alt: {} };   // erste Eingabe : la fiche n'a pas encore de clé datevPersonalnr
beforeAll(async () => {
  neu = await r32Base();
  alt = await r32Base({ ohne: [MIGRATION] });
  for (const [tag, db] of [["neu", neu], ["alt", alt]]) {
    for (const p of SECHZEHN) {
      await setzen(db, KEY, BASIS);
      const r = await aendern(db, p, KEY, mitBert({ datevPersonalnr: "4711" }));
      urteil[tag][p] = { ok: r.ok, code: r.code || null, wert: (await bert(db)).datevPersonalnr };
      await setzen(db, KEY, STAMMDATEN);
      const e = await aendern(db, p, KEY, mitBert({ datevPersonalnr: "12345" }));
      erste[tag][p] = { ok: e.ok, code: e.code || null, wert: (await bert(db)).datevPersonalnr ?? null };
    }
  }
  rechteZeilen = (await neu.query("select rolle::text as rolle, permission from public.role_permissions")).rows;
}, 600000);
afterAll(async () => { setRechteZeilen([]); if (neu) await neu.close(); if (alt) await alt.close(); });

describe("① app:stammdaten · datevPersonalnr → feldgruppe lohn", () => {
  it("seuls master, chefin, lohn changent le numéro — et il est écrit", () => {
    expect(SECHZEHN.filter((p) => urteil.neu[p].ok)).toEqual(LOHN);
    for (const p of LOHN) expect(urteil.neu[p].wert, p).toBe("4711");
  });
  it("les treize autres (verwaltung, teamleiter, Mitarbeiter compris) → 42501, la valeur reste", () => {
    for (const p of SECHZEHN.filter((x) => !LOHN.includes(x)))
      expect(urteil.neu[p], p).toEqual({ ok: false, code: "42501", wert: "100" });
  });
  it("la règle est posée là où la steuerklasse l'est, et le serveur la nomme lohn.write", async () => {
    const f = (await neu.query("select form from public.app_state_feldprojektion where grundschluessel = $1", [KEY])).rows[0].form;
    const form = typeof f === "string" ? JSON.parse(f) : f;
    // 28.10.2026 (angepasst, EXT-15 / Koordinator #25 11:12Z) : nach 20261030150000 ist das Element eine
    // « falls »-Form (Büro / Baustelle) — die Regel muss in BEIDEN Zweigen stehen, sonst in `element.teile`.
    const el = form.teile.mitarbeiter.element;
    for (const z of el.p === "falls" ? [el.dann, el.andernfalls] : [el]) expect(z.teile.datevPersonalnr).toEqual({ g: "lohn" });
    expect(form.teile.mitarbeiter.neu_streng.datevPersonalnr).toBe("lohn");
    expect((await neu.query("select rechte from public.app_state_feldgruppe where grundschluessel = $1 and gruppe = 'lohn'", [KEY])).rows[0].rechte)
      .toEqual([DATEV_PNR_RECHT]);
  });
});

// 28.10.2026 · Koordinator #23 10:27Z — « erste Eingabe wird gespeichert ». En Prod AUCUNE fiche n'a
// encore de clé `datevPersonalnr` : chaque première saisie AJOUTE la clé. Mesuré : ajoutée par un
// porteur de lohn.write, elle est ÉCRITE (la part `element.teile.datevPersonalnr` la juge — pas
// `still_ergaenzt`). Sans la migration, c'est la saisie de lohn qui « passait » sans rien écrire.
describe("①b erste Eingabe : la clé n'existe pas encore", () => {
  it("lohn, master, chefin : 12345 est ÉCRIT et se relit", () => {
    for (const p of LOHN) expect(erste.neu[p], p).toEqual({ ok: true, code: null, wert: "12345" });
  });
  it("ROUGE sans la migration : la première saisie de lohn passait sans rien écrire", () => {
    expect(erste.alt.lohn).toEqual({ ok: true, code: null, wert: null });
  });
  it("aucun autre profil ne pose la clé (refus 42501, ou ajout ignoré par la projection) — et l'écran ne leur offre pas la saisie", () => {
    for (const p of SECHZEHN.filter((x) => !LOHN.includes(x))) {
      expect(erste.neu[p].wert, p).toBeNull();
      if (p !== "anna") expect(datevPnrSperre(p), p).toMatch(/lohn\.write/);
    }
  });
});

describe("② la Lohnbuchhaltung ne gagne rien d'autre sur la fiche", () => {
  it("tel, nom d'un Mitarbeiter : refusés à lohn", async () => {
    for (const patch of [{ tel: "999" }, { name: "Bert Anders" }]) {
      await setzen(neu, KEY, BASIS);
      const r = await aendern(neu, "lohn", KEY, mitBert(patch));
      expect(r, JSON.stringify(patch)).toMatchObject({ ok: false, code: "42501" });
      expect(await bert(neu)).toEqual(BASIS.mitarbeiter.find((m) => m.id === "bert-b"));
    }
  });
});

describe("③ ROUGE sans la migration", () => {
  it("lohn est refusé ; verwaltung, teamleiter, einsatzleiter changent le numéro", () => {
    expect(urteil.alt.lohn).toEqual({ ok: false, code: "42501", wert: "100" });
    for (const p of ["verwaltung", "teamleiter", "einsatzleiter"]) expect(urteil.alt[p], p).toMatchObject({ ok: true, wert: "4711" });
  });
});

describe("④ l'écran : la même question, la même table", () => {
  it("table du serveur chargée : la saisie est offerte exactement à qui le serveur laisse passer", () => {
    setRechteZeilen(rechteZeilen);
    try {
      for (const p of PROFILE) expect(datevPnrSperre(p) === null, p).toBe(urteil.neu[p].ok);
    } finally { setRechteZeilen([]); }
  });
  it("table pas encore lue : le repli est le semis du serveur", () => {
    expect([...LOHN_WRITE_SERVER].sort()).toEqual([...LOHN].sort());
    for (const p of PROFILE) expect(datevPnrSperre(p) === null, p).toBe(urteil.neu[p].ok);
    expect(datevPnrSperre("")).toBeNull();   // hors session : le serveur juge
  });
  it("sans le droit : le champ se lit, ne se saisit pas, et dit pourquoi", () => {
    const grund = datevPnrSperre("verwaltung");
    expect(grund).toMatch(/lohn\.write/);
    const html = renderToStaticMarkup(<DatevPnrFeld ma={{ id: "bert-b", datevPersonalnr: "100" }} sd={BASIS} sperrGrund={grund} />);
    expect(html).toContain('value="100"');
    expect(html).toMatch(/readOnly=""|readonly=""/);
    expect(html).toContain("disabled");
    expect(html).toContain("lohn.write");
    const frei = renderToStaticMarkup(<DatevPnrFeld ma={{ id: "bert-b", datevPersonalnr: "100" }} sd={BASIS} sperrGrund={datevPnrSperre("lohn")} />);
    expect(frei).not.toContain("disabled");
  });
  it("App.jsx : la colonne passe la raison au champ (Stundenlöhne)", () => {
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toMatch(/<DatevPnrFeld className="inp cell stkl" ma=\{m\} sd=\{sd\} disabled=\{!!lohnSperre\} sperrGrund=\{datevPnrSperre\(\)\}/);
  });
});

describe("rejouable", () => {
  it("rejouer la migration ne change pas la projection", async () => {
    const q = "select form::text f from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'";
    const vor = (await neu.query(q)).rows;
    await neu.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await neu.query(q)).rows).toEqual(vor);
  });
});
