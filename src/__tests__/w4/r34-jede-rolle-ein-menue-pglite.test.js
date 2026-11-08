// ============================================================
//  R34 · B1 (test d'écran Staging 03.11.2026) — « fuhrpark : après le login,
//  aucun menu » (attente vaine sur [data-anker^=menue-eintrag-]).
//
//  MESURÉ AVANT DE CORRIGER : avec TOUTES les migrations (PGlite, ce banc ①),
//  le menu de fuhrpark compte 26 vues ; la boot-bank (scripts/r33/boot-bank,
//  login réel, RLS) le montre en 805 ms ; la démo aussi. Le code et les semences
//  sont donc justes. Ce qui distingue Staging, c'est la TABLE VIVANTE : depuis
//  W4 (27.10), le menu suit `ansicht.<vue>` de role_permissions, réglable par
//  « Module je Profil » — et rien n'empêchait d'y retirer toutes les vues d'un
//  profil. Le compte se connectait alors sur une coquille sans une entrée, pas
//  même « Mein Konto », qui ne lit aucun droit (rechteModulKarte : liest []).
//
//  RÈGLE : un profil qui se connecte voit au moins une entrée. « Mein Konto »
//  ne se retire pas par la matrice ; il n'ouvre aucun refus (Menü = Recht tient).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { setRechteZeilen, ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { ansichtenVon, startAnsicht, droleListe, DROLE_ORDER, KEIN_PROFIL } from "../../lib/roles.js";

const PROFILE = ["master", ...DROLE_ORDER];
let db, zeilen;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  zeilen = (await db.query("select rolle::text as rolle, permission from public.role_permissions")).rows;
}, 600000);
afterAll(async () => { setRechteZeilen(null); if (db) await db.close(); });

describe("R34 · B1 — chaque profil qui se connecte voit au moins une entrée de menu", () => {
  it("① table semée par les migrations : chaque profil a un menu, et son accueil y est", () => {
    expect(setRechteZeilen(zeilen)).toBe(true);
    const leer = PROFILE.filter((r) => ansichtenVon(r).length === 0);
    expect(leer).toEqual([]);
    expect(ansichtenVon("fuhrpark")).toContain("fzliste");
    for (const r of PROFILE) expect(droleListe({ drole: r }), r).toEqual([r]);
    for (const r of PROFILE) expect(ansichtenVon(r), r).toContain(startAnsicht(r));
  });

  it("② la matrice retire toutes les vues d'un profil : « Mein Konto » reste", () => {
    for (const r of PROFILE) {
      setRechteZeilen(zeilen.filter((z) => !(z.permission.startsWith("ansicht.") && ROLLE_ZU_DROLE[z.rolle] === r)));
      expect(ansichtenVon(r), r).toContain("konto");
    }
  });

  it("③ sans profil reconnu, toujours aucune vue (n°155/156 tient)", () => {
    expect(ansichtenVon(KEIN_PROFIL)).toEqual([]);
  });
});
