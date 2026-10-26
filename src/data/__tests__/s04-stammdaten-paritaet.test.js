// ============================================================
//  26.10.2026 · Audit W2, S04 — BLOC ET LIGNES DU PERSONNEL, PAR CAS.
//
//   ① le bilan range chaque ligne sans fiche dans SON cas (active hors
//     registre = le chiffre du relevé, active au registre, inactive, supprimée)
//     et chaque fiche (sans ligne, ligne différente, statut différent) ;
//   ② les deux écarts de RÈGLE client ↔ SQL sont épinglés : un nom fait
//     d'espaces (le client l'écarte, le SQL le prend), un id qui n'est pas une
//     chaîne (le client le prend, le SQL refuse) ;
//   ③ `getragene_felder` d'un départ nomme `datum`, pas `austritt`, et
//     `ficheAusZeile` d'une telle ligne ne rend donc pas `austritt` ;
//   ④ sans `mitNamen`, aucun nom ne sort ;
//   ⑤ le script ne laisse partir qu'un `select`.
// ============================================================
import { describe, it, expect } from "vitest";
import { stammdatenParitaet, nameZeilenfaehig, idZeilenfaehig } from "../stammdatenParitaet.js";
import { austrittZeileBauen, maZeileBauen, ficheAusZeile, stammdatenTeilen } from "../repositories/stammdatenTabellen.js";
import { nurLesend } from "../../../scripts/audit-w2/zeilen-ohne-fiche.mjs";

const zeileAusFiche = (f, extra = {}) => {
  const z = stammdatenTeilen({ mitarbeiter: [f] }).satz.mitarbeiter[0];
  return { ...maZeileBauen(z), deleted_at: null, ...extra };
};

describe("S04 · bilan par cas, sans correction", () => {
  const ANNA = { id: "a1", name: "Anna Muster", tel: "1", aktiv: true };
  const BERND = { id: "b1", name: "Bernd Muster", tel: "2" };
  const sd = {
    mitarbeiter: [ANNA, BERND, { id: "c1", name: "Clara Muster" }, { id: 7, name: "Zahl-Id" }, { id: "w1", name: "   " }],
    austritte: { r1: { name: "Rita Weg", datum: "2026-01-31" }, r2: { name: "Rolf Weg", datum: "2026-02-28" } },
  };
  const zeilen = [
    zeileAusFiche(ANNA),
    zeileAusFiche({ ...BERND, tel: "ALT" }, { aktiv: false }),                // ligne différente ET éteinte
    { source_key: "x1", name: "Neuer Mitarbeiter", aktiv: true, deleted_at: null },   // active, ni fiche ni registre
    { source_key: "x2", name: "Xaver", aktiv: true, deleted_at: null },
    { source_key: "r1", name: "Rita Weg", aktiv: true, deleted_at: null },             // active MAIS au registre
    { ...austrittZeileBauen("r2", sd.austritte.r2), deleted_at: null },               // départ, comme la reprise le pose
    { source_key: "x3", name: "Alt", aktiv: false, deleted_at: null },
    { source_key: "x4", name: "Weg", aktiv: true, deleted_at: "2026-09-01T00:00:00Z" },
    { name: "ohne Schlüssel", aktiv: true },
  ];

  it("① chaque ligne et chaque fiche dans son cas", () => {
    const b = stammdatenParitaet({ sd, zeilen });
    expect(b.aktive_zeilen_ohne_fiche).toBe(2);
    expect(b.anzahl).toMatchObject({
      fiche_ohne_zeile: 2,                          // c1, et 7 (le client la prend)
      fiche_abweichend: 1, fiche_aktiv_zeile_inaktiv: 1,
      zeile_ohne_fiche_aktiv_ohne_register: 2, zeile_ohne_fiche_aktiv_im_register: 1,
      zeile_ohne_fiche_inaktiv_im_register: 1, zeile_ohne_fiche_inaktiv_ohne_register: 1,
      zeile_ohne_fiche_geloescht: 1, zeilen_ohne_source_key: 1, austritt_traegt_datum: 1,
    });
    expect(b.faelle.fiche_ohne_zeile.sort()).toEqual(["7", "c1"]);
    expect(b.faelle.zeile_ohne_fiche_aktiv_ohne_register.map((x) => [x.source_key, x.platzhalter]))
      .toEqual([["x1", true], ["x2", false]]);
    expect(b.faelle.zeile_ohne_fiche_inaktiv_im_register[0]).toMatchObject({ source_key: "r2", austritt: "2026-02-28" });
  });

  it("② les deux écarts de règle client ↔ SQL, épinglés", () => {
    expect(nameZeilenfaehig("   ")).toBe(false);
    expect(nameZeilenfaehig("   ", "sql")).toBe(true);           // `coalesce(sd_text(f,'name'),'') = ''` ne rogne pas
    expect(() => maZeileBauen({ ref: "w1", name: "   " })).toThrow(/name fehlt/);
    expect(() => austrittZeileBauen("w1", { name: "   " })).toThrow(/name fehlt/);
    expect(idZeilenfaehig(7)).toBe(true);
    expect(idZeilenfaehig(7, "sql")).toBe(false);                // `sd_text(f,'id')` : une chaîne seulement
    const b = stammdatenParitaet({ sd, zeilen });
    expect(b.faelle.regel_name_nur_leerzeichen).toEqual(["w1"]);
    expect(b.faelle.regel_id_kein_text).toEqual(["7"]);
  });

  it("③ un départ porte `datum` dans getragene_felder, pas `austritt` — des deux côtés, documenté", () => {
    const z = austrittZeileBauen("r9", { name: "Rita", datum: "2026-03-31", personalnr: "P9" });
    expect(z.getragene_felder).toEqual(["name", "datum", "personalnr"]);
    expect(z.austritt).toBe("2026-03-31");
    const f = ficheAusZeile(z);
    expect(f.austritt, "la fiche relue ne porte pas la date : lire la colonne").toBeUndefined();
    expect(f).toMatchObject({ id: "r9", name: "Rita", personalnr: "P9" });
  });

  it("④ sans `mitNamen`, aucun nom ne sort ; avec, oui", () => {
    const ohne = JSON.stringify(stammdatenParitaet({ sd, zeilen }));
    for (const n of ["Anna", "Bernd", "Xaver", "Rita", "Rolf", "Neuer"]) expect(ohne).not.toContain(n);
    expect(JSON.stringify(stammdatenParitaet({ sd, zeilen }, { mitNamen: true }))).toContain("Xaver");
  });

  it("⑤ le script ne laisse partir qu'un `select`", () => {
    expect(nurLesend("select * from public.mitarbeiter")).toBe("select * from public.mitarbeiter");
    expect(nurLesend("select to_jsonb(m) as z from public.mitarbeiter m")).toMatch(/to_jsonb/);
    for (const q of ["update public.mitarbeiter set aktiv = false", "delete from public.mitarbeiter",
      "select 1; delete from public.mitarbeiter", "select public.uebernahme_stammdaten() ; insert into x values (1)",
      "select * from public.uebernahme_stammdaten()", "select public.stammdaten_fiche_schreiben('[]'::jsonb)",
      "with x as (delete from public.mitarbeiter returning *) select * from x"])
      expect(() => nurLesend(q), q).toThrow(/nur lesende/);
  });
});
