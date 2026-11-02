// ============================================================
//  R3.4 · 28.10.2026 (perf boot, coordination : priorité 1) — LE MITARBEITER
//  NE LIT QUE SES CHAÎNES (maKatalog.js, 20261029160620), ET SES TROIS
//  LECTEURS DISENT LA MÊME CHOSE QUE SUR LE CATALOGUE ENTIER.
//  Sur le catalogue que le plan de démonstration fait naître, pour CHAQUE
//  personne du plan et chaque jour où elle a une Schicht (plus un jour sans) :
//   ① `sakraMappe` (Mappe du jour + « zur Unterschrift ») égale ;
//   ② pour chaque fiche que la Mappe montre : `MaDokument` trouve la même
//     fiche et la même chaîne de versions ;
//   ③ la lecture est réellement plus petite (somme sur les personnes) et
//     une fiche ouverte par un lien (`auch`) arrive avec sa chaîne ;
//   ④ par la porte (rpc doublé par la règle SQL) : la même liste qu'en démo,
//     deux appels, aucun `liste()` du catalogue ;
//   ⑤ la coque lit par `maDokumenteLesen`, plus par `dokumentAblage.liste()`
//     (ROUGE SANS LE CORRECTIF).
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const { MEM, setDemo } = await import("../../storage.js");
const storage = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { planFolgen } = await import("../planFolger.js");
const { normDokument, versionsKette } = await import("../objekt.js");
const { sakraMappe } = await import("../../sakra-mappe.js");
const { weekEinsaetze } = await import("../../woche.js");
const { dayDate } = await import("../../dates.js");
const { maDokumenteLesen, maRelevanteWurzeln, dokumentWahlkopf, _maKatalogVergessen } = await import("../maKatalog.js");
const { maPlanSignatur } = await import("../maPlanSig.js");
const { demoData } = await import("../../demoData.js");

const data = demoData();
let voll;
const personen = [];

beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
  const roh = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
  // des versions, une chaîne archivée, une fiche hors plan : la chaîne et la version qui fait foi comptent
  const v2 = { ...JSON.parse(JSON.stringify(roh[0])), id: roh[0].id + "-v2", vorgaenger: roh[0].id, wurzel: roh[0].wurzel || roh[0].id, version: 2 };
  const arch = { ...JSON.parse(JSON.stringify(roh[1])), id: roh[1].id + "-v2", vorgaenger: roh[1].id, wurzel: roh[1].wurzel || roh[1].id, version: 2, zustand: "archiviert" };
  const fremd = { id: "dok-fremd", wurzel: "dok-fremd", version: 1, vorlage: roh[0].vorlage, zustand: "Entwurf", baustelle: "99.99-99.99.99|0", tabellen: { blatt1: [{ x: 1 }] } };
  MEM[DOKUMENTE_KEY] = [...roh, v2, arch, fremd];
  voll = await dokumentAblage.liste();
  const tage = new Map();
  for (const w of data.weeks) for (const e of weekEinsaetze(w)) {
    if (!e || !e.name) continue;
    if (!tage.has(e.name)) tage.set(e.name, new Set());
    const d = dayDate(w.tag, e.tag); if (d) tage.get(e.name).add(d.toISOString().slice(0, 10));
  }
  for (const [name, t] of tage) personen.push({ name, tage: [...t].slice(0, 4) });
  expect(personen.length).toBeGreaterThan(3);
}, 120000);

const lesen = async (person, auch) => { _maKatalogVergessen(); return maDokumenteLesen({ data, person, auch }); };
const ohneZeit = (x) => JSON.parse(JSON.stringify(x));

describe("R3.4 · le Mitarbeiter ne lit que ses chaînes", () => {
  it("① + ② les trois lecteurs, catalogue entier ou chaînes retenues", async () => {
    let gezeigt = 0;
    for (const p of personen) {
      const person = { name: p.name, maId: null, drole: "mitarbeiter" };
      const teil = await lesen(person);
      for (const tag of [...p.tage, "2031-01-01"]) {
        const jetzt = new Date(tag + "T10:00:00");
        const a = sakraMappe(data, p.name, { jetzt, dokumente: voll, person });
        const b = sakraMappe(data, p.name, { jetzt, dokumente: teil, person });
        expect(ohneZeit(b), p.name + " " + tag).toEqual(ohneZeit(a));
        const ids = new Set();
        for (const s of a.schichten || []) for (const d of (s.dokumente && s.dokumente.liste) || []) ids.add(d.id);
        for (const d of (a.zurUnterschrift && a.zurUnterschrift.liste) || []) ids.add(d.id);
        for (const id of ids) {
          gezeigt++;
          const da = voll.find((d) => d.id === id), db = teil.find((d) => d.id === id);
          expect(db, id).toEqual(da);
          expect(versionsKette(teil, db.wurzel || db.id)).toEqual(versionsKette(voll, da.wurzel || da.id));
        }
      }
    }
    expect(gezeigt, "le banc compare des fiches réellement montrées").toBeGreaterThan(0);
  });

  it("③ plus petit, et la fiche ouverte par un lien arrive avec sa chaîne", async () => {
    const groesse = (l) => JSON.stringify(l).length;
    let summe = 0;
    for (const p of personen) summe += groesse(await lesen({ name: p.name }));
    expect(summe).toBeLessThan(groesse(voll) * personen.length / 2);
    const nichts = await lesen({ name: "Niemand Unbekannt" });
    expect(nichts).toEqual([]);
    const mit = await lesen({ name: "Niemand Unbekannt" }, ["dok-fremd"]);
    expect(mit.map((d) => d.id)).toEqual(["dok-fremd"]);
    const v1 = voll[0];
    const kette = await lesen({ name: "Niemand Unbekannt" }, [v1.id]);
    expect(kette.map((d) => d.id).sort()).toEqual(versionsKette(voll, v1.wurzel || v1.id).map((d) => d.id).sort());
  });

  it("④ par la porte : deux appels, même liste, le catalogue n'est pas lu", async () => {
    const p = personen.find((x) => maRelevanteWurzeln(data, voll, { name: x.name }).size > 0);
    const erwartet = await lesen({ name: p.name });
    const roh = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
    const aufrufe = [];
    const rpc = async (name, args) => {
      aufrufe.push(name);
      if (name === "dokumente_wahlkoepfe_lesen") return { data: { liste: roh.map(dokumentWahlkopf), version: 1 }, error: null };
      if (name === "dokumente_ketten_lesen") return { data: { liste: roh.filter((d) => args.p_wurzeln.includes(d.wurzel || d.id)), version: 1 }, error: null };
      throw new Error(name);
    };
    setDemo(false);
    const team = vi.spyOn(storage, "istTeamModus").mockReturnValue(true);
    const liste = vi.spyOn(dokumentAblage, "liste");
    try {
      _maKatalogVergessen();
      const r = await maDokumenteLesen({ data, person: { name: p.name }, rpc });
      expect(aufrufe).toEqual(["dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen"]);
      expect(liste).not.toHaveBeenCalled();
      expect(r).toEqual(erwartet.map(normDokument));
      expect(JSON.stringify(roh.map(dokumentWahlkopf)).length).toBeLessThan(JSON.stringify(roh).length / 3);
    } finally { team.mockRestore(); liste.mockRestore(); setDemo(true); }
  });

  it("⑤ la coque lit par maDokumenteLesen, la clé suit les Schichten de la personne", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).not.toContain("const maDokQ=useQuery({queryKey:DOKUMENTE_QK,queryFn:()=>dokumentAblage.liste()});");
    expect(APP).toContain("const maDokQ=useQuery({queryKey:[...DOKUMENTE_QK,\"ma\",name,maPlanSig],queryFn:()=>import(\"../lib/dokument/maKatalog.js\")");
    expect(APP).toContain("live:maDokDaten?maDokDaten.liste:undefined");
    const p = personen[0];
    const s1 = maPlanSignatur(data, { name: p.name });
    expect(s1).not.toBe("");
    const anders = JSON.parse(JSON.stringify(data));
    expect(maPlanSignatur(anders, { name: p.name })).toBe(s1);
    expect(maPlanSignatur(data, { name: "Niemand Unbekannt" })).toBe("");
  });
});
