// ============================================================
//  TAGESBERICHT · E4 — le Rückblick du protocole ne propose QUE les objectifs que le serveur accepte pour la personne
//  (audit du module, 28.11.2026, lot D). Avant : PersonGespraeche (ZielgespraecheTeam.jsx) proposait TOUS les
//  Funktionsziele du trimestre ; choisir celui d'une fonction que la personne ne tient pas faisait refuser tout le
//  brouillon par le serveur (« Protokoll ungültig — Rückblick: ein Ziel dieser Person »).
//   ① zieleDerPerson : la règle de tagesbericht_zielgespraech_ziel_sichtbar (son Entwicklungsziel ; un Funktionsziel
//     d'une fonction tenue ou remplacée, affectation non archivée, pendant la période de l'objectif)
//   ② même verdict que le serveur, objectif par objectif (monde pglite aux droits de production, toutes les migrations)
//   ③ l'écran de la GF passe par zieleDerPerson (avec les affectations du Stamm)
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { zieleDerPerson } from "../zielgespraech.js";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const ICH = KONTEN.verwaltung.sub, ANDERE = KONTEN.qm.sub;
const Z = Object.freeze({
  tankQ4: { id: "00000000-0000-4000-8000-0000000000d1", art: "funktion", funktion_id: "tank", von: "2026-10-01", bis: "2026-12-31", titel: "Tank Q4" },
  postQ4: { id: "00000000-0000-4000-8000-0000000000d2", art: "funktion", funktion_id: "post", von: "2026-10-01", bis: "2026-12-31", titel: "Post Q4" },
  lnQ4: { id: "00000000-0000-4000-8000-0000000000d3", art: "funktion", funktion_id: "ln", von: "2026-10-01", bis: "2026-12-31", titel: "LN Q4" },
  steuerQ4: { id: "00000000-0000-4000-8000-0000000000d4", art: "funktion", funktion_id: "steuer", von: "2026-10-01", bis: "2026-12-31", titel: "Steuer Q4" },
  eigenesEz: { id: "00000000-0000-4000-8000-0000000000d5", art: "person", profil_id: ICH, von: "2026-11-01", bis: "2027-03-31", titel: "Excel" },
  fremdesEz: { id: "00000000-0000-4000-8000-0000000000d6", art: "person", profil_id: ANDERE, von: "2026-11-01", bis: "2027-03-31", titel: "Fremd" },
});
const ZU = Object.freeze([
  { id: "00000000-0000-4000-8000-0000000000c1", profil_id: ICH, funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  { id: "00000000-0000-4000-8000-0000000000c2", profil_id: ICH, funktion_id: "ln", art: "vertretung", gueltig_ab: "2026-12-15", gueltig_bis: "2027-01-31", archiviert: false },
  { id: "00000000-0000-4000-8000-0000000000c3", profil_id: ICH, funktion_id: "post", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: true },
  { id: "00000000-0000-4000-8000-0000000000c4", profil_id: ICH, funktion_id: "steuer", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-09-30", archiviert: false },
  { id: "00000000-0000-4000-8000-0000000000c5", profil_id: ANDERE, funktion_id: "post", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
]);
const ALLE = Object.values(Z);
const ids = (l) => l.map((z) => z.titel).sort();

describe("E4 · Rückblick : les objectifs de la personne seulement", () => {
  it("① zieleDerPerson suit la règle du serveur", () => {
    // tank (tenue), ln (remplacée en décembre), son Entwicklungsziel ; jamais post (affectation archivée, ou celle d'une
    // autre), steuer (affectation finie avant le trimestre), l'Entwicklungsziel d'une autre
    expect(ids(zieleDerPerson(ALLE, ZU, ICH))).toEqual(["Excel", "LN Q4", "Tank Q4"]);
    expect(ids(zieleDerPerson(ALLE, ZU, ANDERE))).toEqual(["Fremd", "Post Q4"]);
    expect(ids(zieleDerPerson(ALLE, null, ICH))).toEqual(["Excel"]);   // Stamm pas (encore) lu : aucun Funktionsziel
    expect(zieleDerPerson(null, ZU, ICH)).toEqual([]);
  });

  it("② même verdict que tagesbericht_zielgespraech_ziel_sichtbar, objectif par objectif", async () => {
    const db = await weltAufbauen();
    await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('tank','Tank',1),('post','Post',2),('ln','LN',3),('steuer','Steuer',4)`);
    for (const a of ZU) {
      await db.query(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, archiviert_am)
        values ($1, $2, $3, $4, $5, $6, case when $7 then now() end)`, [a.id, a.profil_id, a.funktion_id, a.art, a.gueltig_ab, a.gueltig_bis, a.archiviert]);
    }
    for (const z of ALLE) {
      await db.query(`insert into public.tagesbericht_ziele (id, art, funktion_id, profil_id, titel, von, bis, messart, stand)
        values ($1, $2, $3, $4, $5, $6, $7, 'janein', $8)`, [z.id, z.art, z.funktion_id || null, z.profil_id || null, z.titel, z.von, z.bis, z.art === "person" ? "offen" : null]);
    }
    for (const wer of [ICH, ANDERE]) {
      const server = [];
      for (const z of ALLE) {
        if ((await db.query("select public.tagesbericht_zielgespraech_ziel_sichtbar($1, $2) s", [wer, z.id])).rows[0].s) server.push(z.titel);
      }
      expect(ids(zieleDerPerson(ALLE, ZU, wer))).toEqual(server.sort());
    }
    await db.close();
  }, 600000);

  it("③ l'écran de la GF (PersonGespraeche) passe par zieleDerPerson et les affectations du Stamm", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src", "modules", "tagesbericht", "components", "ZielgespraecheTeam.jsx"), "utf8");
    expect(src).toMatch(/zieleDerPerson\(ziele, stamm && stamm\.zuordnungen, profil\)/);
    expect(src).not.toMatch(/ziele\.filter\(\(z\) => z\.art === "funktion" \|\|/);
  });
});
