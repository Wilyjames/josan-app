// MA-TELEFON (26.12.2026) — AUCUNE MIGRATION NOUVELLE NE LÈVE 40001. PostgREST 14 prend 40001 pour un conflit passager et rejoue la demande sans
// fin : la base de production en a été saturée en octobre (20261021225500), et la faute est revenue trois fois (18.12, 24.12, 25.12). « Inzwischen
// geändert » se dit par PT409 (HTTP 409). RELANCER un vrai conflit de la base (exception when serialization_failure … then raise) reste juste.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { levees } from "./_levees.js";

const ORT = "supabase/migrations/";
/** L'histoire, corrigée depuis par une migration plus récente (nommée à droite). Rien ne s'ajoute ici : une migration nouvelle dit PT409. */
const CORRIGEES = {
  "20261010130000_w532_stammdaten_fiche.sql": [1, "20261021225500"], "20261010150000_w532_lohnsaetze.sql": [2, "20261021225500"],
  "20261030250100_ext19_dokumente_loesch_geste.sql": [1, "20261103171100"], "20261112420100_smart_konto_ablage.sql": [1, "20261113432560"],
  "20261112431320_josan_gedaechtnis.sql": [1, "20261113432560"], "20261113433120_d6_ist_person_zuordnen.sql": [2, "20261113433850"],
  "20261124210000_tagesbericht_basis.sql": [3, "20261125120000"], "20261125100000_tagesbericht_datenschutz.sql": [1, "20261125120000"],
  "20261218580000_selbst_rueckgaengig_version.sql": [1, "20261219640000"], "20261218590000_v2_dossier_zwei_tabs.sql": [3, "20261219640000"],
  "20261224018400_geldwerte_historie_1225.sql": [1, "20261226010400"], "20261224023000_ln_zeitraum_ln_management_1225.sql": [1, "20261226010400"],
};
const dateien = fs.readdirSync(ORT).filter((f) => f.endsWith(".sql")).sort();

describe("aucune migration nouvelle ne lève 40001", () => {
  it("les fichiers qui le lèvent : seulement ceux d'avant, corrigés depuis", () => {
    const gefunden = Object.fromEntries(dateien.map((f) => [f, levees(fs.readFileSync(ORT + f, "utf8"))]).filter(([, n]) => n));
    expect(gefunden, "« inzwischen geändert » se lève par errcode = 'PT409' : 40001 fait rejouer PostgREST sans fin").toEqual(Object.fromEntries(Object.entries(CORRIGEES).map(([f, [n]]) => [f, n])));
    for (const [f, [, durch]] of Object.entries(CORRIGEES)) expect(dateien.some((x) => x.startsWith(durch) && x > f), `${f} : ${durch}`).toBe(true);
  });
  it("le motif voit chaque écriture, et laisse relancer un vrai conflit", () => {
    expect(levees("raise exception 'a; b' using errcode = '40001';")).toBe(1);
    expect(levees("raise exception 'x'\n using detail = v,\n errcode = 'serialization_failure';")).toBe(1);
    expect(levees("raise serialization_failure; raise exception sqlstate '40001';")).toBe(2);
    expect(levees("raise exception 'x' using errcode = 'PT409'; -- raise exception 'x' using errcode = '40001';")).toBe(0);
    expect(levees("exception when serialization_failure or deadlock_detected then raise; when others then v := 1;")).toBe(0);
  });
});
