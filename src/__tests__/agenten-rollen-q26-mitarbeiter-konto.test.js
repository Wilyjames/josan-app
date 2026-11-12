// ============================================================
//  ROLLEN · q26 — LE COMPTE MITARBEITER QUI EXISTE SANS EXISTER.
//
//  CE QUI L'A FAIT NAÎTRE. K-1334 (décision de le propriétaire, 02.09) : « OUI, créer
//  un compte Mitarbeiter de test connectable », pour rejouer enfin l.238 (le
//  Stepper Kraftstoff-Anfrage sur un véhicule au TÜV expiré), écran resté
//  injouable depuis K-0110 faute d'une session Mitarbeiter propre.
//  Le compte a bien été câblé (`MITARBEITER_KONTEN`, commit deef1878) et le
//  script a bien tourné le 02.09 à 15:55:29 UTC. Il n'a pourtant rien produit
//  d'utilisable.
//
//  CE QUI EST MESURÉ, en production, le 03.09 (management API, sql-lesen.ps1) :
//
//    auth.users        p-rolle-mitarbeiter@josan-test.invalid  → PRÉSENT
//                      (créé 2026-09-02 15:55:29+00, email confirmé)
//    public.profiles   id = e2256e0a-65b2-41c6-a58f-3cd2d3ec032c → 0 LIGNE
//
//  Le compte est donc une IDENTITÉ SANS PROFIL : il peut s'authentifier, et
//  il n'est ni `mitarbeiter`, ni rattaché à personne. Les écrans que q26
//  devait ouvrir (`<MaAntraege>`, le Stepper de KraftstoffAnfrage.jsx) ne se
//  montent pas davantage qu'avant.
//
//  LA CAUSE, nommée. `public.profiles.droles` est NOT NULL, défaut `'{}'`
//  (schéma lu en production le 03.09). Le script pose, pour ce seul compte :
//
//      { ..., drole: null, droles: null, mitarbeiter_id: m.mitarbeiterId }
//
//  `droles: null` viole la contrainte : le POST échoue, le PATCH de secours
//  renvoie le MÊME `droles: null` et échoue pareillement, et l'utilisateur
//  auth reste créé, orphelin. Le différentiel est net : les sept comptes de
//  RÔLE passent `droles: [r.drole]` — non nul — et les sept ont leur ligne de
//  profil ; le seul compte qui passe `null` est le seul sans profil.
//
//  LE SECOND DÉFAUT, celui qui l'a caché quatre mois d'écrans durant.
//  `--pruefen` ne regardait QUE `auth.users` (`bekannt(r.mail)`). Il imprimait
//  donc « present » puis « VERT · 8/8 » sur un compte incapable d'ouvrir quoi
//  que ce soit. Un garde-fou qui atteste l'identité et jamais le profil ne
//  mesure pas ce qu'il promet : c'est lui qui a laissé K-1334 pour acquis.
//
//  RÈGLE MÉTIER : NON — aucun droit n'est accordé ici. Ces fonctions posent
//  ce que l'écran Stammdaten pose déjà (action « invite », App.jsx l.8544) ;
//  c'est la base qui juge. On répare une donnée malformée, pas une règle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ROLLEN, MITARBEITER_KONTEN, profilFuerRolle, profilFuerMitarbeiter, kontoLuecke }
  from "../../scripts/v10/oeil/rollen-konten.mjs";

// Le CODE seul : l'en-tête raconte la panne (« posait `droles: null` »), et
// une prose qui nomme le défaut ne doit pas se faire prendre pour le défaut.
const QUELLE = readFileSync(new URL("../../scripts/v10/oeil/rollen-konten.mjs", import.meta.url), "utf8")
  .split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

// Le schéma tel qu'il est en production le 03.09 — relevé, pas supposé.
const NOT_NULL = ["id", "email", "role", "aktiv", "droles", "einstellungen"];
const ROLE_ERLAUBT = ["disposition", "mitarbeiter"]; // profiles_role_check

describe("q26 · garde-fou du banc — la cible est bien celle-là", () => {
  it("le compte Mitarbeiter de test est toujours déclaré, et pointe un témoin", () => {
    expect(MITARBEITER_KONTEN).toHaveLength(1);
    expect(MITARBEITER_KONTEN[0].mail).toBe("p-rolle-mitarbeiter@josan-test.invalid");
    // w3a8s42 = P-R01-VOLLZEIT, lu dans app:stammdaten en production le 03.09.
    expect(MITARBEITER_KONTEN[0].mitarbeiterId).toBe("w3a8s42");
  });

  it("les sept comptes de rôle sont toujours là, et aucun n'est un Mitarbeiter", () => {
    expect(ROLLEN).toHaveLength(7);
    expect(ROLLEN.map((r) => r.drole)).toContain("kraftstoff");
    expect(ROLLEN.every((r) => r.mail.endsWith("@josan-test.invalid"))).toBe(true);
  });
});

describe("q26 · le profil posé respecte le schéma qui l'attend", () => {
  it("① `droles` n'est JAMAIS null — la colonne est NOT NULL en production", () => {
    const p = profilFuerMitarbeiter("uid-test", MITARBEITER_KONTEN[0]);
    expect(p.droles).not.toBeNull();
    expect(Array.isArray(p.droles)).toBe(true);
  });

  it("② aucune colonne NOT NULL ne reçoit null, ni pour un rôle ni pour un Mitarbeiter", () => {
    const profile = [
      profilFuerMitarbeiter("uid-ma", MITARBEITER_KONTEN[0]),
      ...ROLLEN.map((r) => profilFuerRolle("uid-r", r)),
    ];
    for (const p of profile) {
      for (const spalte of NOT_NULL) {
        if (p[spalte] === undefined) continue; // absent = le défaut de la colonne joue
        expect(p[spalte], `${p.email} · ${spalte}`).not.toBeNull();
      }
    }
  });

  it("③ le compte Mitarbeiter porte bien son rattachement, et un rôle que le CHECK accepte", () => {
    const p = profilFuerMitarbeiter("uid-ma", MITARBEITER_KONTEN[0]);
    expect(p.role).toBe("mitarbeiter");
    expect(ROLE_ERLAUBT).toContain(p.role);
    expect(p.mitarbeiter_id).toBe("w3a8s42");
    // `drole` est nullable : un Mitarbeiter n'est PAS un profil Dispo.
    expect(p.drole).toBeNull();
  });

  it("④ le compte de rôle, lui, reste un Dispo aligné sur drole/droles", () => {
    const p = profilFuerRolle("uid-r", ROLLEN[0]);
    expect(p.role).toBe("disposition");
    expect(p.drole).toBe("master");
    expect(p.droles).toEqual(["master"]);
  });

  it("⑤ la source ne contient plus de `droles: null` — la ligne qui a tout cassé", () => {
    expect(QUELLE).not.toMatch(/droles:\s*null/);
  });
});

describe("q26 · le garde-fou nomme le manque au lieu de le couvrir", () => {
  it("⑥ une identité SANS ligne de profil est un manque, pas un compte présent", () => {
    const l = kontoLuecke({ mail: "p-rolle-mitarbeiter@josan-test.invalid", role: "mitarbeiter",
      mitarbeiterId: "w3a8s42" }, undefined);
    expect(l).toBeTruthy();
    expect(l).toMatch(/profil/i);
  });

  it("⑦ un profil au mauvais rôle, ou détaché de son témoin, est un manque aussi", () => {
    const soll = { mail: "p-rolle-mitarbeiter@josan-test.invalid", role: "mitarbeiter", mitarbeiterId: "w3a8s42" };
    expect(kontoLuecke(soll, { role: "disposition", mitarbeiter_id: "w3a8s42", aktiv: true })).toBeTruthy();
    expect(kontoLuecke(soll, { role: "mitarbeiter", mitarbeiter_id: null, aktiv: true })).toBeTruthy();
    expect(kontoLuecke(soll, { role: "mitarbeiter", mitarbeiter_id: "w3a8s42", aktiv: false })).toBeTruthy();
  });

  it("⑧ et il se tait quand le compte est réellement utilisable", () => {
    const soll = { mail: "p-rolle-mitarbeiter@josan-test.invalid", role: "mitarbeiter", mitarbeiterId: "w3a8s42" };
    expect(kontoLuecke(soll, { role: "mitarbeiter", mitarbeiter_id: "w3a8s42", aktiv: true })).toBe(null);
  });

  it("⑨ le compte de rôle se juge sur son drole, pas sur un rattachement", () => {
    const soll = { mail: "p-rolle-lohn@josan-test.invalid", role: "disposition", drole: "lohn" };
    expect(kontoLuecke(soll, { role: "disposition", drole: "lohn", droles: ["lohn"], aktiv: true })).toBe(null);
    expect(kontoLuecke(soll, { role: "disposition", drole: "verwaltung", droles: ["verwaltung"], aktiv: true })).toBeTruthy();
  });
});
