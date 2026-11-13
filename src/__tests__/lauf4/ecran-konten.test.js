// ============================================================
//  LAUF 4 · K9 · UN CONTEXTE PAR COMPTE (Wortlaut 540, Wortlaut 541).
//
//  Le joueur de l'écran ouvre chaque profil dans son propre contexte, avec
//  son état de session lu hors du dépôt. Ce banc garde, sur une doublure de
//  navigateur (aucun Chrome) :
//    ① chaque profil du Drehbuch a son compte (gf joue sous p-rolle-chefin) ;
//    ② le compte de chaque lecteur : le sien, celui de l'acteur, celui du profil ;
//    ③ un dossier d'états dans le dépôt est refusé (un état porte un jeton) ;
//    ④ un compte, un seul contexte ; trois au plus ; le plus ancien refermé et son état écrit ;
//    ⑤ un compte réservé à l'autre machine n'est jamais ouvert ; un état d'une
//      autre origine ou sans session est refusé avec sa cause ;
//    ⑥ un état sans session n'écrase jamais l'état d'un compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { join, resolve } from "node:path";
import process from "node:process";
import {
  PROFIL_KONTO, MITARBEITER_KONTEN, kontoFuerLeser, maAusGeste, stateDir, kontenFilter, stateBefund, stateSchreiben, KontextPool, kontoPruefen,
} from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { PROFILE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { FakeBrowser, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";
const ORIGIN = "http://lauf4.staging.localhost:4609";

describe("LAUF 4 · K9 · les comptes et leurs contextes", () => {
  it("① chaque profil de bureau du Drehbuch a son compte ; quinze Mitarbeiter", () => {
    for (const p of PROFILE.filter((x) => x !== "mitarbeiter")) expect(PROFIL_KONTO[p], p).toMatch(/^p-rolle-/);
    expect(PROFIL_KONTO.gf).toBe("p-rolle-chefin");
    // L'ENSEMBLE, PAS LE COMPTE : le parc est une liste DÉCLARÉE, donc la
    // comparer entière est plus strict qu'un nombre (un compte laisse passer
    // un renommage) et ne périme que si le parc change pour de bon.
    expect([...MITARBEITER_KONTEN]).toEqual(
      Array.from({ length: 15 }, (_, i) => `p-vt2609-m${String(i + 1).padStart(2, "0")}`));
    expect(MITARBEITER_KONTEN[2]).toBe("p-vt2609-m03");
    expect(kontoPruefen("P-VT2609-M03@josan-test.invalid")).toBe("p-vt2609-m03");
    expect(() => kontoPruefen("../etc/passwd")).toThrow(/invalide/);
  });

  it("② le compte du lecteur : le sien, sinon celui de l'acteur du même profil, sinon celui du profil", () => {
    const geste = { akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" } };
    expect(kontoFuerLeser({ profil: "lohn" }, geste)).toBe("p-rolle-lohn");
    expect(kontoFuerLeser({ profil: "mitarbeiter" }, geste)).toBe("p-vt2609-m03");
    expect(kontoFuerLeser({ profil: "mitarbeiter", konto: "p-vt2609-m07" }, geste)).toBe("p-vt2609-m07");
    expect(() => kontoFuerLeser({ profil: "mitarbeiter" }, { akteur: { profil: "lohn", konto: "p-rolle-lohn" } })).toThrow(/sans konto/);
  });

  it("② bis l'homme que le GESTE nomme, jamais un homme au hasard", () => {
    const lohn = { profil: "lohn", konto: "p-rolle-lohn" };
    const ma = { profil: "mitarbeiter", schirm: "ma/plan", anker: "bestaetigung.zeile" };
    // 1. eingabe.maId, mitarbeiterId, ou maIds à UN seul élément
    expect(maAusGeste({ eingabe: { maId: "m03" } })).toBe("p-vt2609-m03");
    expect(maAusGeste({ eingabe: { mitarbeiterId: "M07" } })).toBe("p-vt2609-m07");
    expect(maAusGeste({ eingabe: { maIds: ["m02"] } })).toBe("p-vt2609-m02");
    expect(maAusGeste({ eingabe: { maIds: ["m02", "m03"] } })).toBe(null);      // deux hommes : on ne choisit pas
    // 2. à défaut, le suffixe de l'id du geste (la convention du Drehbuch)
    expect(maAusGeste({ id: "2026-12-03|einsatzleiter|schicht-planen|M01#v3" })).toBe("p-vt2609-m01");
    expect(maAusGeste({ id: "2026-12-03|lohn|x|M07" })).toBe("p-vt2609-m07");
    expect(maAusGeste({ id: "2026-12-03|lohn|x|M99" })).toBe(null);             // hors des quinze hommes du monde
    expect(maAusGeste({ id: "2026-12-03|lohn|x" })).toBe(null);
    expect(maAusGeste({})).toBe(null);
    // le lecteur en hérite, et le refus garde son motif quand le geste ne dit rien
    expect(kontoFuerLeser(ma, { id: "x|M05", akteur: lohn, eingabe: {} })).toBe("p-vt2609-m05");
    expect(kontoFuerLeser(ma, { id: "x|M05", akteur: lohn, eingabe: { maId: "m09" } })).toBe("p-vt2609-m09");
    expect(kontoFuerLeser({ ...ma, konto: "p-vt2609-m12" }, { id: "x|M05", akteur: lohn })).toBe("p-vt2609-m12");
    expect(() => kontoFuerLeser(ma, { id: "x", akteur: lohn, eingabe: {} })).toThrow(/eingabe\.maId, ou l'id du geste/);
  });

  it("③ le dossier des états vit hors du dépôt, par défaut sous %USERPROFILE%\\JosanV10\\lauf4-state", () => {
    // stateDir résout (resolve) : la comparaison résout aussi, pour valoir
    // sur Windows (le lecteur ajoute « C: ») comme sur Linux.
    expect(stateDir({ env: { USERPROFILE: "/u/proprietaire" } })).toBe(resolve("/u/proprietaire", "JosanV10", "lauf4-state"));
    expect(stateDir({ env: { JOSAN_LAUF4_STATE: "/tmp/x" } })).toBe(resolve("/tmp/x"));
    expect(() => stateDir({ stateDir: join(process.cwd(), "docs") })).toThrow(/jamais dans le dépôt/);
  });

  it("④ un compte, un contexte ; trois au plus ; le plus ancien refermé, son état écrit", async () => {
    const browser = new FakeBrowser();
    const konten = ["p-rolle-lohn", "p-rolle-qm", "p-rolle-gf", "p-vt2609-m01"];
    const fs = fakeStateFs(Object.fromEntries(konten.map((k) => [k, fakeState(k)])));
    const eingerichtet = [];
    const pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/s", fs, einrichten: async (_c, k) => { eingerichtet.push(k); } });
    const a = await pool.fuer("p-rolle-lohn");
    expect(await pool.fuer("p-rolle-lohn")).toBe(a);
    await pool.fuer("p-rolle-qm");
    await pool.fuer("p-rolle-gf");
    await pool.fuer("p-rolle-lohn");                 // le plus récent désormais
    await pool.fuer("p-vt2609-m01");                 // un quatrième : qm, le plus ancien, sort
    expect(browser.offen().sort()).toEqual(["p-rolle-gf", "p-rolle-lohn", "p-vt2609-m01"]);
    expect(fs.geschrieben.some((p) => p.endsWith("p-rolle-qm.json"))).toBe(true);
    expect(eingerichtet).toEqual(["p-rolle-lohn", "p-rolle-qm", "p-rolle-gf", "p-vt2609-m01"]);
    await pool.alleSchliessen();
    expect(browser.offen()).toEqual([]);
  });

  it("⑤ l'autre machine, l'autre origine, l'état sans session : refusés avec leur cause", async () => {
    const browser = new FakeBrowser();
    const { erlaubt, liste } = kontenFilter("p-rolle-lohn, p-vt2609-m01\n# commentaire", () => "");
    expect(liste).toEqual(["p-rolle-lohn", "p-vt2609-m01"]);
    expect(kontenFilter("@liste.txt", () => "p-rolle-qm\np-rolle-lnb").liste).toEqual(["p-rolle-qm", "p-rolle-lnb"]);
    const fs = fakeStateFs({
      "p-rolle-lohn": fakeState("p-rolle-lohn", { origin: "https://josan-app-staging.josan-cockpit.workers.dev" }),
      "p-vt2609-m01": fakeState("p-vt2609-m01", { mitSitzung: false }),
      "p-rolle-qm": fakeState("p-rolle-qm"),
    });
    const pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/s", fs, kontenErlaubt: erlaubt });
    await expect(pool.fuer("p-rolle-qm")).rejects.toMatchObject({ ursache: "konto" });
    await expect(pool.fuer("p-rolle-lohn")).rejects.toThrow(/workers\.dev, pas pour http:\/\/lauf4\.staging\.localhost:4609/);
    await expect(pool.fuer("p-vt2609-m01")).rejects.toMatchObject({ ursache: "sitzung" });
    expect(browser.kontexte).toEqual([]);
  });

  it("⑥ un état sans session n'est jamais écrit par-dessus un état vivant", () => {
    const ecrits = [];
    const io = { schreiben: (p, d) => ecrits.push([p, d]), umbenennen: () => {}, mkdir: () => {} };
    expect(stateSchreiben("/s/p-rolle-lohn.json", fakeState("p-rolle-lohn", { mitSitzung: false }), ORIGIN, io)).toMatchObject({ geschrieben: false });
    expect(ecrits).toEqual([]);
    expect(stateSchreiben("/s/p-rolle-lohn.json", fakeState("p-rolle-lohn"), ORIGIN, io)).toMatchObject({ geschrieben: true });
    expect(ecrits).toHaveLength(1);
    expect(stateBefund(fakeState("x"), ORIGIN)).toMatchObject({ ok: true, befund: { perime: false, relevable: true } });
    expect(JSON.stringify(stateBefund(fakeState("x"), ORIGIN))).not.toMatch(/jeton-doublure/);
  });
});

// ============================================================
//  14.10.2026 · K9 · LE ROUGE DU §2, moitié « 18 lectures sans compte ».
//
//  Mesure sur les 86 fichiers du Drehbuch : `eingabe.mitarbeiter` nomme un
//  homme (« M03 ») dans 442 gestes, soit la deuxième convention de la maison
//  après `maId` (1 168) — et `maAusGeste` ne la lisait pas. Mesuré aussi :
//  AUCUN geste ne nomme deux hommes différents par ces clefs (0 sur 7 283),
//  donc exiger qu'elles s'accordent ne coûte rien aujourd'hui et interdit
//  demain de lire la mauvaise ligne.
// ============================================================
describe("LAUF 4 · K9 · l'homme que le geste nomme, par la convention du Drehbuch", () => {
  it("⑦ eingabe.mitarbeiter et eingabe.leserId nomment l'homme qui lit", () => {
    expect(maAusGeste({ eingabe: { mitarbeiter: "M03" } })).toBe("p-vt2609-m03");
    expect(maAusGeste({ eingabe: { leserId: "m08" } })).toBe("p-vt2609-m08");
    // un nom propre n'est pas un id, et n'en devient pas un
    expect(maAusGeste({ eingabe: { mitarbeiter: "Camille Perrin" } })).toBe(null);
    // le compte doit être l'un des quinze hommes du monde VT2609
    expect(maAusGeste({ eingabe: { mitarbeiter: "M99" } })).toBe(null);
  });

  it("⑧ deux clefs qui nomment DEUX hommes ne nomment personne", () => {
    expect(maAusGeste({ eingabe: { maId: "m03", mitarbeiter: "M07" } })).toBe(null);
    expect(maAusGeste({ eingabe: { maId: "m03", mitarbeiter: "M03" } })).toBe("p-vt2609-m03");
  });

  it("⑨ le lecteur mitarbeiter d'un geste qui nomme son homme reçoit son compte", () => {
    const geste = { id: "2026-11-27|master|passage|verwaltung.dokumentRegelSetzen#kontrolle",
      akteur: { profil: "master", konto: "p-rolle-master" }, eingabe: { mitarbeiter: "M03", name: "Camille Perrin" } };
    expect(kontoFuerLeser({ profil: "mitarbeiter", schirm: "glocke", anker: "glocke" }, geste)).toBe("p-vt2609-m03");
  });
});
