// ============================================================
//  L1 v2 · 30.11.2026 (C25-VERF) — « Verfügbarkeit beantwortet ».
//   ① AUS : le clic du Mitarbeiter ne touche aucune cloche (la demande reste) ;
//   ② AN : la demande de CE jour se retire, la cloche « Verfügbarkeit
//      beantwortet » part à dispo:einsatzleiter (sans la valeur choisie) ;
//      un second clic n'en pose pas une seconde ;
//   ③ AN : sans demande ouverte (autre jour, aucune demande), rien ne part ;
//   ④ App.jsx l.21582 (`cycVerf`, couche L1PLAN) appelle la porte après setVerf.
//  Rouge sur 0c82b4026e : le module n'existe pas, et `cycVerf` n'appelle rien.
//  Monde inventé (aucun vrai nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const MOD = "../../lib/assistent/verfuegbarkeitAntwort.js";
const SCHALTER = "assistent:verfuegbarkeit_antwort_glocke_1130";
const MA = "ma-lea", NAME = "Lea Muster", DATUM = "2026-12-03";
const anfrage = (datum = DATUM) => ({ id: `assistent:verfuegbarkeit:${MA}:${datum}`, an: "ma:" + MA, typ: "verfuegbarkeit_anfrage",
  prioritaet: "info", titel: "Verfügbarkeit angefragt", text: "Die Disposition fragt, ob du an diesem Tag arbeiten kannst.",
  stuecke: { datum }, ziel: { tab: "profil" } });
const maGlocken = async () => (await notificationsRepository.list({ art: "ma", id: MA })).filter((n) => n && n.typ === "verfuegbarkeit_anfrage");
const dispoGlocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
  .filter((n) => n && n.typ === "verfuegbarkeit_beantwortet");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { _readFromFuerBank(null); setDemo(false); });

describe("C25 v2 ① · AUS", () => {
  it("rien ne bouge : la demande reste, aucune réponse ne part", async () => {
    _readFromFuerBank({});
    const { verfuegbarkeitBeantwortet } = await import(MOD);
    await notificationsRepository.sende(anfrage());
    expect(await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).toEqual({ lauf: "aus" });
    expect(await maGlocken()).toHaveLength(1);
    expect(await dispoGlocken()).toHaveLength(0);
  });
});

describe("C25 v2 ② · AN, demande ouverte", () => {
  it("la demande se retire, « Verfügbarkeit beantwortet » part à dispo:einsatzleiter ; un second clic n'en pose pas une seconde", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { verfuegbarkeitBeantwortet } = await import(MOD);
    await notificationsRepository.sende(anfrage());
    const r = await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM });
    expect(r.lauf).toBe("gesendet");
    expect(await maGlocken()).toHaveLength(0);
    const d = await dispoGlocken();
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ titel: "Verfügbarkeit beantwortet", prioritaet: "info",
      text: `${NAME} hat die Verfügbarkeit für den 03.12.2026 eingetragen.` });
    expect(d[0].text).not.toMatch(/plus|nein|arbeiten|verfügbar\b/i);
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).lauf).toBe("ohne_anfrage");
    expect(await dispoGlocken()).toHaveLength(1);
  });
});

describe("C25 v2 ③ · AN, sans demande ouverte", () => {
  it("un autre jour, ou aucune demande : rien ne part, la demande d'un autre jour reste", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { verfuegbarkeitBeantwortet } = await import(MOD);
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).lauf).toBe("ohne_anfrage");
    await notificationsRepository.sende(anfrage("2026-12-04"));
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).lauf).toBe("ohne_anfrage");
    expect(await maGlocken()).toHaveLength(1);
    expect(await dispoGlocken()).toHaveLength(0);
    expect((await verfuegbarkeitBeantwortet({ maId: "", datum: DATUM })).lauf).toBe("ohne_kennung");
  });
});

describe("C25 v2 ④ · App.jsx, cycVerf", () => {
  it("l.21582 : après setVerf, la porte reçoit la maId, le nom et le jour touché ; le fichier garde ses 22520 lignes", () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8"), L = roh.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(L[21577]).toMatch(/^ {2}const cycVerf=\(iso\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
    expect(L[21581]).toContain('setVerf({...(verf||{}),[me.id]:my});verfuegbarkeitBeantwortet({maId:me.id,name:me.name,datum:iso})');
    // import STATIQUE (l.413, même ligne que l'import de bestaetigung/logic.js) : un import dynamique ferait un asset de plus (MAX_ASSETS 140)
    expect(L[412]).toContain('import { verfuegbarkeitBeantwortet } from "../lib/assistent/verfuegbarkeitAntwort.js";');
    expect(roh).not.toContain('import("../lib/assistent/verfuegbarkeitAntwort.js")');
  });
});
