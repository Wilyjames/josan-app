// ============================================================
//  BANCS AUS §7 · lot 3 (DOSSIER, 19.12.2026) — trois clés « an » en prod 0602 sans banc AUS :
//   A · team:entwurf_je_person (maTeamB1/entwurfPerson.js, TeamFil.jsx) : AUS → suffixe "" → la clé de brouillon
//       d'avant (2ee5b0d59a^ : `"konv:" + aktiv.konvId`).
//   B · unterweisung:nur_eigene (lib/unterweisungSchalter.js, lib/eigene-unterweisungen.js) : AUS → la requête d'avant
//       (60d95475f2^ : mêmes colonnes, aucun filtre) et la fusion d'avant (tabellenZeilenErgaenzen de 60d95475f2^,
//       rejouée sur les mêmes lignes : sortie identique).
//   C · zwilling:material_warum_1213 (material/vorschlagWarum.js, MaterialVorschlaege.jsx) : AUS → rien n'est monté.
//  Pour chaque clé : absente, « aus », « AN », « true », « » (vide), « ein » → éteinte ; seul « an » allume.
//  Données inventées. Aucun fichier de paie ouvert ni importé. Aucun réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { entwurfPerson, ENTWURF_PERSON_SCHALTER } from "../../modules/maTeamB1/entwurfPerson.js";
import { nurEigeneAn, UW_NUR_EIGENE_SCHALTER } from "../../lib/unterweisungSchalter.js";
import { tabellenZeilenErgaenzen } from "../../lib/unterweisung-zeilen.js";
import { materialWarumAn, MATERIAL_WARUM_SCHALTER } from "../../modules/material/vorschlagWarum.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const amStand = (sha, p) => execFileSync("git", ["show", `${sha}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const karte = (k, w) => _readFromFuerBank(w === undefined ? {} : { [k]: w });
afterEach(() => _readFromFuerBank(null));

const KLAR = { A: "team:entwurf_je_person", B: "unterweisung:nur_eigene", C: "zwilling:material_warum_1213" };

describe("§7 lot 3 · les lecteurs : seul « an » allume", () => {
  for (const [k, lesen] of [[KLAR.A, () => entwurfPerson("ma-1") !== ""], [KLAR.B, nurEigeneAn], [KLAR.C, materialWarumAn]]) {
    it(k, () => {
      for (const w of AUS_WERTE) { karte(k, w); expect(lesen(), `${k} = ${String(w)}`).toBe(false); }
      karte(k, "an"); expect(lesen()).toBe(true);
    });
  }
  it("les constantes sont les clés en toutes lettres", () => {
    expect([ENTWURF_PERSON_SCHALTER, UW_NUR_EIGENE_SCHALTER, MATERIAL_WARUM_SCHALTER]).toEqual([KLAR.A, KLAR.B, KLAR.C]);
  });
});

describe("A · team:entwurf_je_person AUS = la clé de brouillon d'avant", () => {
  it("suffixe vide pour toute personne ; TeamFil = l'expression de 2ee5b0d59a^ + ce suffixe", () => {
    karte(KLAR.A, undefined);
    for (const m of ["ma-1", "", null, undefined, 42]) expect(entwurfPerson(m), String(m)).toBe("");
    const alt = amStand("2ee5b0d59a^", "src/modules/maTeamB1/TeamFil.jsx").match(/useTeamEntwurf\(nurLesen \? null : ([^,]+),/)[1];
    expect(alt).toBe('"konv:" + aktiv.konvId');
    expect(lies("src/modules/maTeamB1/TeamFil.jsx")).toContain(`useTeamEntwurf(nurLesen ? null : ${alt} + entwurfPerson(michId),`);
    karte(KLAR.A, "an"); expect(entwurfPerson("ma-1")).toBe(":ma-1");   // contre-épreuve
  });
});

describe("B · unterweisung:nur_eigene AUS = la requête et la fusion d'avant", () => {
  it("la requête : colonnes d'avant, aucun filtre sous AUS", () => {
    const neu = lies("src/lib/eigene-unterweisungen.js");
    const alt = amStand("60d95475f2^", "src/lib/eigene-unterweisungen.js");
    expect(alt).toContain('.select("id,source_key,thema,datum,ablauf_am,notiz")');
    expect(neu).toContain('.select("id,source_key,thema,datum,ablauf_am,notiz" + (nurEigene ? ",mitarbeiter_id,deleted_at" : ""))');
    expect(neu).toContain('await (nurEigene ? q.eq("mitarbeiter_id", maId).is("deleted_at", null) : q)');
    expect(neu).toContain("const nurEigene = nurEigeneAn(); if (nurEigene && !UUID_FORM.test(");
    expect(neu).toContain("return tabellenZeilenErgaenzen(r, data || [], new Date(), { maId, nurEigene });");
  });
  it("la fusion : sous nurEigene=false, la sortie = tabellenZeilenErgaenzen de 60d95475f2^ (mêmes lignes, même jour)", async () => {
    const tmp = path.join(WURZEL, "src/lib/.unterweisung-zeilen-alt-1219.tmp.js");
    fs.writeFileSync(tmp, amStand("60d95475f2^", "src/lib/unterweisung-zeilen.js"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      const heute = new Date("2026-12-19T09:00:00Z");
      const ablage = { ok: true, zeilen: [{ id: "s1", thema: "Gleisbau", datum: "2026-01-10", bis: null, ablaufAm: "2027-01-10", notiz: null, gruppe: false }] };
      const zeilen = [
        { id: "t1", source_key: "s1", thema: "doppelt", datum: "2026-01-10", ablauf_am: null, notiz: "" },
        { id: "t2", source_key: "", thema: "Erste Hilfe", datum: "2026-03-02", ablauf_am: "2026-12-01", notiz: "x", mitarbeiter_id: "u-anders" },
        { id: "t3", source_key: null, thema: "Sicherungsposten", datum: "2025-11-20", ablauf_am: "2027-11-20", notiz: null, deleted_at: "2026-02-01" },
        null,
      ];
      for (const maId of ["u-1", "", "u-anders"]) {
        expect(tabellenZeilenErgaenzen(ablage, zeilen, heute, { maId, nurEigene: false }), maId).toEqual(alt.tabellenZeilenErgaenzen(ablage, zeilen, heute));
      }
      expect(tabellenZeilenErgaenzen(ablage, zeilen, heute, { maId: "u-1", nurEigene: true })).not.toEqual(alt.tabellenZeilenErgaenzen(ablage, zeilen, heute));   // contre-épreuve
    } finally { fs.rmSync(tmp, { force: true }); }
  });
});

describe("C · zwilling:material_warum_1213 AUS = rien n'est monté", () => {
  it("le seul usage de l'écran est gardé par le lecteur", () => {
    const s = lies("src/modules/material/components/MaterialVorschlaege.jsx");
    expect(s.match(/<WarumKette\b/g).length).toBe(1);
    expect(s).toContain("{materialWarumAn() && <WarumKette ");
  });
});
