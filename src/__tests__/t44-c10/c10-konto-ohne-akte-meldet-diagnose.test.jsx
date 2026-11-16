// ============================================================
//  T44 · 42 C10 — UN COMPTE SANS FICHE SE DIT À LA DIAGNOSE.
//
//  Aujourd'hui, un compte connecté dont aucune fiche Mitarbeiter ne porte
//  l'identité ne voit qu'un texte nu : « Profil nicht gefunden. » L'homme ne
//  peut rien faire, et PERSONNE ne l'apprend. Le défaut est muet, donc il dure.
//
//  Le point touche DEUX lieux, et les deux sont VIVANTS (fiche 42-C10) :
//  App.jsx l.21616 (dans MaAntraege, monté) et ProfilMaquette.jsx l.170 (monté
//  sous MQ_PROFIL). Rien à reporter côté écran.
//
//   ① AUS par défaut : la garde est fermée.
//   ② AUS : rien n'est dit — aucune entrée, nulle part. Le texte nu reste.
//   ③ AN : UNE entrée, de type « warnung » (donc locale : une warnung ne part
//     pas au serveur, B.t25) ; elle porte le lieu et l'identifiant technique,
//     et AUCUN nom.
//   ④ AN : une fois, pas à chaque rendu — les deux appelants sont des écrans.
//   ⑤ deux lieux, deux comptes : chacun le sien.
//   ⑥ les DEUX écrans appellent, et le texte nu n'a pas bougé.
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const spy = vi.hoisted(() => ({ eintraege: [] }));
vi.mock("../../modules/diagnose/errorLog.js", () => ({
  pushFehler: (e) => { spy.eintraege.push(e); return e; },
}));

const { kontoOhneAkteAn, kontoOhneAkteSetzen, kontoOhneAkteVergessen, kontoOhneAkteMelden,
  KONTO_OHNE_AKTE, KONTO_OHNE_AKTE_TEXT } = await import("../../modules/diagnose/kontoOhneAkte.js");

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const APP = lies("../../legacy/App.jsx");
const MAQ = lies("../../modules/ma-profil/ProfilMaquette.jsx");

beforeEach(() => { spy.eintraege = []; kontoOhneAkteVergessen(); kontoOhneAkteSetzen(null); });
afterEach(() => { kontoOhneAkteSetzen(null); kontoOhneAkteVergessen(); });

describe("T44 · 42 C10 · un compte sans fiche se dit, sous sa clé", () => {
  it("① AUS par défaut : sans clé posée, la garde est fermée", () => {
    expect(KONTO_OHNE_AKTE).toBe("auth:konto_ohne_akte_hinweis");
    expect(kontoOhneAkteAn()).toBe(false);
  });

  it("② AUS : rien n'est dit, nulle part", () => {
    kontoOhneAkteSetzen(false);
    expect(kontoOhneAkteMelden("ma-antraege", "konto-1")).toBe(null);
    expect(kontoOhneAkteMelden("ma-profil", "konto-1")).toBe(null);
    expect(spy.eintraege, "AUS : aucune entrée de diagnostic").toHaveLength(0);
  });

  it("③ AN : UNE warnung, avec le lieu et l'identifiant — et aucun nom", () => {
    kontoOhneAkteSetzen(true);
    const e = kontoOhneAkteMelden("ma-antraege", "konto-1");
    expect(e, "l'entrée est créée").toBeTruthy();
    expect(spy.eintraege).toHaveLength(1);
    expect(spy.eintraege[0].typ, "warnung : elle reste locale, elle ne part pas au serveur").toBe("warnung");
    expect(spy.eintraege[0].kategorie).toBe("konto_ohne_akte");
    expect(spy.eintraege[0].message).toBe(KONTO_OHNE_AKTE_TEXT);
    expect(spy.eintraege[0].quelle).toBe("ma-antraege|konto-1");
    //  Rien de personnel : ni nom, ni adresse.
    expect(JSON.stringify(spy.eintraege[0])).not.toMatch(/@|[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/);
  });

  it("④ AN : une fois, pas à chaque rendu", () => {
    kontoOhneAkteSetzen(true);
    for (let i = 0; i < 20; i++) kontoOhneAkteMelden("ma-profil", "konto-1");
    expect(spy.eintraege, "un écran ouvert une heure ne remplit pas le journal").toHaveLength(1);
  });

  it("⑤ deux lieux, deux comptes : chacun le sien", () => {
    kontoOhneAkteSetzen(true);
    kontoOhneAkteMelden("ma-antraege", "konto-1");
    kontoOhneAkteMelden("ma-profil", "konto-1");
    kontoOhneAkteMelden("ma-antraege", "konto-2");
    kontoOhneAkteMelden("ma-antraege", "konto-1");   // déjà dit
    expect(spy.eintraege.map((e) => e.quelle)).toEqual(["ma-antraege|konto-1", "ma-profil|konto-1", "ma-antraege|konto-2"]);
  });

  it("⑥ les DEUX écrans vivants appellent, et le texte nu n'a pas bougé", () => {
    expect(APP, "MaAntraege (App.jsx l.21616)").toContain("if(!me){kontoOhneAkteMelden(\"ma-antraege\",meId);return<Empty>{tt(\"Profil nicht gefunden.\")}</Empty>;}");
    expect(APP).toContain("import { kontoOhneAkteMelden } from \"../modules/diagnose/kontoOhneAkte.js\"");
    expect(MAQ, "ProfilMaquette l.170").toContain("if (!me) { kontoOhneAkteMelden(\"ma-profil\", meId); return <div className=\"mx-page mx-prof-page\"><div className=\"mx-none\">{tt(\"Profil nicht gefunden.\")}</div></div>; }");
    expect(MAQ).toContain("import { kontoOhneAkteMelden } from \"../diagnose/kontoOhneAkte.js\"");
  });
});
