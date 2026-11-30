// ============================================================
//  VAGUE 3 · F3 (C19-PRJG, 30.11.2026) — LA CLOCHE « WARTET AUF DIE PLANPRÜFUNG » À LA PERSONNE NOMMÉE.
//  ① la cloche : clé AN + compte nommé → `konto:<id>` seul ; clé AUS ou sans nom → les profils, comme avant ;
//  ② le dossier : la remise avec un compte le porte ({ konto }, jamais un nom), une remise sans nom l'efface,
//     sans nom ni ancien champ le dossier est le MÊME objet (AUS : octet pour octet) ;
//  ③ les comptes proposés : actifs, d'un profil qui écrit le Wochenplan, jamais le sien ;
//  ④ la ligne d'index porte l'adresse (repository.js) ; ⑤ le câblage (SchichtProjektierung, DossierAblauf).
//  Rouge sur la base (264be35ca3) : aucune de ces fonctions n'existe, la cloche va toujours aux profils.
//  Comptes, plans et personnes INVENTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { projektierungMeldungen, pruefPersonAdresse } from "../../modules/projektierung/meldungen.js";
import { pruefKandidaten, pruefPersonSetzen, zurPruefungGeben } from "../../modules/projektierung/dossier.js";
import { SCHALTER_PRUEFER_PERSON } from "../../modules/projektierung/schalter.js";

const K1 = "00000000-0000-4000-8000-0000113019a1";
const K2 = "00000000-0000-4000-8000-0000113019a2";
const ICH = "00000000-0000-4000-8000-0000113019a3";
const AN = ["dispo:chefin", "dispo:einsatzleiter"];
const zeile = (extra = {}) => ({ id: "d-1", nummer: "XX9-26-00001", zustand: "zur_pruefung", version: 1, geaendert: "2026-03-06T09:00:00.000Z", planer: { id: "u-1", name: "A. Planer" }, ...extra });
const pruefung = (r) => r.meldungen.filter((m) => m.id.startsWith("projektierung:pruefung:"));

describe("C19 · ① la cloche « pruefung »", () => {
  it("clé AN et compte nommé : le compte seul, une id par compte, le soll suit", () => {
    const r = projektierungMeldungen({ weeks: [], eintraege: [zeile({ pruefPerson: { konto: K1 } })], heute: "2026-03-09", empfaenger: AN, pruefPerson: true });
    expect(pruefung(r).map((m) => [m.id, m.an])).toEqual([[`projektierung:pruefung:d-1:${K1}`, `konto:${K1}`]]);
    expect(r.soll).toEqual([`projektierung:pruefung:d-1:${K1}`]);
  });
  it("clé AUS, ou aucun compte nommé : les profils, comme avant", () => {
    const aus = projektierungMeldungen({ weeks: [], eintraege: [zeile({ pruefPerson: { konto: K1 } })], heute: "2026-03-09", empfaenger: AN });
    expect(pruefung(aus).map((m) => m.an)).toEqual(AN);
    const ohne = projektierungMeldungen({ weeks: [], eintraege: [zeile()], heute: "2026-03-09", empfaenger: AN, pruefPerson: true });
    expect(pruefung(ohne).map((m) => m.an)).toEqual(AN);
    expect(pruefPersonAdresse({ pruefPerson: { konto: "Anna" } })).toBeNull();
  });
  it("la clé porte son nom", () => { expect(SCHALTER_PRUEFER_PERSON).toBe("projektierung:pruefer_person_glocke_1130"); });
});

describe("C19 · ② le dossier", () => {
  it("nommé → { konto } ; remise sans nom → effacé ; rien à faire → le même objet", () => {
    const d = { id: "d-1", zustand: "zur_pruefung" };
    const mit = pruefPersonSetzen(d, K1.toUpperCase());
    expect(mit.pruefPerson).toEqual({ konto: K1 });
    expect(pruefPersonSetzen(mit, K1)).toBe(mit);
    expect("pruefPerson" in pruefPersonSetzen(mit, "")).toBe(false);
    expect(pruefPersonSetzen(d, "")).toBe(d);
    expect(pruefPersonSetzen(d, "pas-un-compte")).toBe(d);
  });
  it("la remise elle-même ne change pas (le nom passe après, par l'écran)", () => {
    expect(zurPruefungGeben.length).toBe(3);
  });
});

describe("C19 · ③ les comptes proposés", () => {
  it("actifs, profil qui écrit le Wochenplan, jamais le sien", () => {
    const konten = [
      { id: K1, email: "a@x.test", drole: "einsatzleiter", aktiv: true },
      { id: K2, email: "b@x.test", drole: "lohn", aktiv: true },
      { id: ICH, email: "c@x.test", drole: "einsatzleiter", aktiv: true },
      { id: "00000000-0000-4000-8000-0000113019a4", email: "d@x.test", drole: "chefin", aktiv: false },
    ];
    expect(pruefKandidaten(konten, (r) => r !== "lohn", ICH).map((k) => k.konto)).toEqual([K1]);
    expect(pruefKandidaten(null, () => true, ICH)).toEqual([]);
  });
});

describe("C19 · ④ ⑤ l'index et le câblage", () => {
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
  it("la ligne d'index porte l'adresse, jamais un nom", () => {
    expect(lies("src/modules/projektierung/repository.js")).toMatch(/pruefPerson: \{ konto: d\.pruefPerson\.konto \}/);
  });
  it("la sentinelle passe la clé ; la remise pose ou efface le compte nommé", () => {
    const sp = lies("src/modules/projektierung/components/SchichtProjektierung.jsx");   // G2 (vague 4) : la clé passe par `person`, avec les comptes actifs (réserve 2)
    expect(sp).toMatch(/const person = prueferPersonAn\(\);/);
    expect(sp).toMatch(/projektierungMeldungen\(\{ weeks, eintraege: q\.data\.eintraege, heute, empfaenger, pruefPerson: person, aktiveKonten \}\)/);
    const a = lies("src/modules/projektierung/components/DossierAblauf.jsx");
    expect(a).toMatch(/pruefPersonSetzen\(r\.dossier, personAn \? pruefKonto : ""\)/);
    expect(a).toMatch(/pruefKandidatenLesen\(dossierId\)\.then/);   // G2 (vague 4) : le dossier, pour écarter ses planKonten (réserve 1)
    expect(lies("src/modules/projektierung/pruefKonten.js")).toMatch(/supabase\.rpc\("dispo_team_konten"\)/);
  });
});
