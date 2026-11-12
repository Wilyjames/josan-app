// ============================================================
//  LN-ORDRE · PREUVE DU TROU « empfang » (12.11.2026, VERDICT M2 …jqxz ①).
//
//  QUESTION : un profil qui ne fait que LIRE les documents (droit
//  dateien.select, part `empfang` des Teilrechte EXT-03, 20261030030200)
//  peut-il, par l'API (app_state), AJOUTER une décision « angenommen » dans
//  `entscheidungen` d'un LN rendu (zurück erhalten) ?
//  Ce banc attend le REFUS. S'il est ROUGE, la fuite est prouvée ; s'il est
//  vert, il n'y a pas de trou. Droits de PROD : la table role_permissions est
//  remplacée par la lecture de prod du 12.11 (daten/rollenrechte-prod-1112.json,
//  copie de passation/A/prod/ sur coord/bus-1111 : paires rôle → permission,
//  aucune donnée de personne). Noms neutres.
//  Témoins : ln_manager (schreiben.ln) écrit — sinon le banc ne mesurerait rien.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import fs from "node:fs";
import { aendern, setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const PROD = JSON.parse(fs.readFileSync("src/__tests__/ln-ordre-1112/daten/rollenrechte-prod-1112.json", "utf8"));
const LN = (zustand) => ({ id: `dok-ln-${zustand.replace(/\W/g, "")}`, wurzel: `dok-ln-${zustand.replace(/\W/g, "")}`, version: 1,
  vorlage: "lnw:InfraGO", vorlageVersion: "1", zustand, baustelle: "KW46|0", zeitraum: { von: "2026-11-09", bis: "2026-11-13" },
  felder: {}, tabellen: {}, entscheidungen: [], umlauf: [], unterschriften: [], verlauf: [],
  erstelltAm: "2026-11-10T08:00:00.000Z", geaendertAm: "2026-11-10T08:00:00.000Z" });
const ANGENOMMEN = (wer) => ({ art: "angenommen", von: wer, am: "2026-11-12T20:00:00.000Z", version: 1, grund: "", beweise: [] });
const annehmen = (db, wer, id) => aendern(db, wer, "state:dokumente", (l) => l.map((d) => (d.id === id ? { ...d, entscheidungen: [...d.entscheidungen, ANGENOMMEN(wer)] } : d)));
const hatPerm = (rolle, perm) => PROD.zeilen.some(([r, p]) => r === rolle && p === perm);
// drole (code) → rolle (base), comme la base les relie
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lnb: "ln_manager", material: "materialwirtschaft", qm: "qualitaetsmanagement" };
const rolleVon = (d) => ROLLE[d] || d;

let db;
beforeAll(async () => {
  db = await r32Base();
  await db.exec("delete from public.role_permissions");
  for (const [r, p] of PROD.zeilen) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
  await setzen(db, "state:dokumente", [LN("zurück erhalten"), LN("unterschrieben"), LN("gesendet")]);
}, 240000);

// les profils Dispo qui LISENT les documents sans écrire « dateien » ni « ln » en prod
const NUR_LESER = ["statistiker", "projektmanager", "material", "unterkunft", "fahrgemeinschaft", "qm"]
  .filter((d) => hatPerm(rolleVon(d), "dateien.select") && !hatPerm(rolleVon(d), "schreiben.dateien") && !hatPerm(rolleVon(d), "schreiben.ln"));

describe("PREUVE empfang · un lecteur n'ajoute pas « angenommen » (droits de prod)", () => {
  it("le banc a ses lecteurs, et le témoin ln_manager écrit", async () => {
    expect(NUR_LESER.length).toBeGreaterThan(2);
    const r = await annehmen(db, "lnb", "dok-ln-zurckerhalten");
    expect(r, `lnb : ${r.message}`).toMatchObject({ ok: true });
    const d = (await lesen(db, "state:dokumente")).value.find((x) => x.id === "dok-ln-zurckerhalten");
    expect(d.entscheidungen.map((e) => e.art)).toContain("angenommen");
  });
  for (const z of ["zurück erhalten", "unterschrieben"]) {
    it(`LN « ${z} » : chaque lecteur est REFUSÉ`, async () => {
      const id = `dok-ln-${z.replace(/\W/g, "")}`;
      const durch = [];
      for (const p of NUR_LESER) {
        const r = await annehmen(db, p, id);
        if (r.ok) durch.push(p);
      }
      expect(durch, `lecteurs qui ont écrit « angenommen » sur un LN ${z}`).toEqual([]);
    });
  }
  it("les « angenommen » des lecteurs sont bien ÉCRITS en base (relecture)", async () => {
    const d = (await lesen(db, "state:dokumente")).value.find((x) => x.id === "dok-ln-unterschrieben");
    const von = d.entscheidungen.filter((e) => e.art === "angenommen").map((e) => e.von);
    expect(von, "auteurs « angenommen » relus sur le LN unterschrieben").toEqual([]);
  });
  it("contrôle : la garde est ACTIVE — un lecteur ne change pas les champs du LN", async () => {
    const r = await aendern(db, "statistiker", "state:dokumente", (l) => l.map((d) => (d.id === "dok-ln-unterschrieben" ? { ...d, felder: { x: "1" } } : d)));
    expect(r.ok, `statistiker felder : ${r.message}`).toBe(false);
  });
  // MA : sa ligne lui est cachée, il écrit par sa part (eigenAendern) ; la réponse peut être ok,
  // ce qui compte est la relecture du document partagé (constat du 12.11 : 0 → pas de fuite MA).
  it("le Mitarbeiter (compte MA) n'atteint pas le LN partagé", async () => {
    const r = await annehmen(db, "anna", "dok-ln-zurckerhalten");
    const d = (await lesen(db, "state:dokumente")).value.find((x) => x.id === "dok-ln-zurckerhalten");
    expect(d.entscheidungen.filter((e) => e.von === "anna").length, `anna relue en base (réponse ok=${r.ok})`).toBe(0);
  });
});

// Lecture de M2.chef-serveur-2 (…caxc) : la fuite passe par PLUSIEURS parts. On les isole une par une
// sur le statistiker (prod : dateien.select + schreiben.dokument-senden), en retirant l'autre droit.
const ohne = async (perm, fn) => {
  const zeilen = PROD.zeilen.filter(([r, p]) => r === "statistiker" && p === perm);
  await db.query("delete from public.role_permissions where rolle = 'statistiker' and permission = $1", [perm]);
  try { return await fn(); } finally {
    for (const [r, p] of zeilen) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
  }
};
const zahl = async (id) => (await lesen(db, "state:dokumente")).value.find((x) => x.id === id).entscheidungen.filter((e) => e.von === "statistiker").length;
describe("PREUVE · part par part (statistiker)", () => {
  it("le statistiker tient bien les deux droits en prod", () => {
    expect(hatPerm("statistiker", "dateien.select")).toBe(true);
    expect(hatPerm("statistiker", "schreiben.dokument-senden")).toBe(true);
  });
  it("empfang SEULE (sans schreiben.dokument-senden) : « angenommen » REFUSÉ", async () => {
    const r = await ohne("schreiben.dokument-senden", () => annehmen(db, "statistiker", "dok-ln-gesendet"));
    expect({ ok: r.ok, relu: await zahl("dok-ln-gesendet") }, "empfang seule laisse passer angenommen").toEqual({ ok: false, relu: 0 });
  });
  it("dokument-senden SEULE (sans dateien.select) : « angenommen » REFUSÉ", async () => {
    const vor = await zahl("dok-ln-unterschrieben");
    const r = await ohne("dateien.select", () => annehmen(db, "statistiker", "dok-ln-unterschrieben"));
    expect({ ok: r.ok, neu: (await zahl("dok-ln-unterschrieben")) - vor }, "dokument-senden seule laisse passer angenommen").toEqual({ ok: false, neu: 0 });
  });
  it("zustand → « unterschrieben » sans aucune signature : REFUSÉ", async () => {
    const r = await aendern(db, "statistiker", "state:dokumente", (l) => l.map((d) => (d.id === "dok-ln-gesendet" ? { ...d, zustand: "unterschrieben" } : d)));
    const d = (await lesen(db, "state:dokumente")).value.find((x) => x.id === "dok-ln-gesendet");
    expect({ ok: r.ok, zustand: d.zustand, unterschriften: d.unterschriften.length }, "gel sans signature").toMatchObject({ ok: false, zustand: "gesendet" });
  });
});
