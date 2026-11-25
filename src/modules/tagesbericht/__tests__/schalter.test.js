// ============================================================
//  TAGESBERICHT · BANC DE L'INTERRUPTEUR ET DU MENU (lot A3, 24.11.2026).
//  ① AUS (clé absente, carte vide, autre valeur) : chaque fonction rend LE MÊME objet, rien d'ajouté ;
//  ② AN : les deux vues entrent une seule fois (rejeu), « Mein Tagesbericht » pour le profil
//     principal seulement, « Tagesberichte Team » pour la Leitung seulement ;
//  ③ le groupe se range avant « Mein Konto » ;
//  ④ istHauptprofil : profiles.drole, pas un profil secondaire ;
//  ⑤ la carte de l'app (backendFlag) allume la même clé ;
//  ⑥ useTagesberichtSchalter : abonnement (repeinte une fois à l'arrivée de la carte),
//     désabonnement (plus rien après le nettoyage), AUS inchangé.
//  ⑦ lot 5 (A12) : « Tagesbericht · Stand » seulement avec les DEUX clés et le droit (QM, leitung) ;
//     une clé absente = le menu et le nav d'hier, LE MÊME objet.
//  ⑧ lot 5 : useTagesberichtSchalter suit AUSSI tagesbericht:erinnerung (l'instantané change quand seule la clé
//     propre bascule : la coque repeint) ; sa valeur rendue reste « le module est-il allumé ».
//  ⑨ lot 5 : le droit neuf sonder.tagesbericht_stand est au catalogue du code SOUS la clé tagesbericht:erinnerung
//     (modèle de sonder.gf_abteilung_steuerung), hors du bloc W4 (NACH_W4), texte = celui de la migration.
//  ⑪ F1 (fiche TB.2 FICHE 3) : tagesberichtSchnellAn() = module ET tagesbericht:schnell ; faux sans module, sans carte,
//     carte illisible ; la clé n'ajoute ni vue, ni menu, ni repeinte de la coque (client seul).
//  ⑩ A+2 (fiche TB.2 FICHE 2) : tagesberichtDatenschutzAn() = module ET tagesbericht:datenschutz ; faux sans module,
//     sans clé, autre valeur, carte illisible ; la clé propre n'ouvre ni menu ni vue (le menu d'hier, LE MÊME objet).
//  ⑫ D2 (étape D) : tagesberichtVertretungAn() = module ET tagesbericht:vertretung ; mêmes refus ; la clé propre
//     n'ouvre ni menu ni vue ; elle compte dans l'instantané de repeinte (3, 4), AUS = 0, 1, 2 comme hier.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// La source d'événement de la coque : `konfigWarten` (backendFlag), simulée ici ; le reste du module est le vrai.
const warte = vi.hoisted(() => ({ wert: null, wirft: false }));
vi.mock("../../../data/backendFlag.js", async (original) => ({
  ...(await original()),
  konfigWarten: () => { if (warte.wirft) throw new Error("kaputt"); return warte.wert; },
}));
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ALLE_PROFILE, ansichtenVon, DISPO_ALLOW } from "../../../lib/roles.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import {
  tagesberichtAn, tagesberichtMenue, tagesberichtNav, istHauptprofil, useTagesberichtSchalter, tagesberichtKartenAnkunft,
  TAGESBERICHT_ANSICHT, TEAM_ANSICHT, MENUE_GRUPPE, MENUE_EINTRAG, MENUE_EINTRAG_TEAM,
  STAND_ANSICHT, ERINNERUNG_SCHALTER, MENUE_EINTRAG_STAND, tagesberichtErinnerungAn, darfTagesberichtStand,
  tagesberichtSchalterStand, STAND_RECHT, STAND_STANDARD, tagesberichtDatenschutzAn, DATENSCHUTZ_SCHALTER,
  tagesberichtSchnellAn, SCHNELL_SCHALTER, tagesberichtVertretungAn, VERTRETUNG_SCHALTER,
  tagesberichtVorratAn, VORRAT_SCHALTER, LERNEN_SCHALTER, LERNEN_RECHT,
  tagesberichtDatenschutzAngabenAn, DATENSCHUTZ_ANGABEN_SCHALTER,
} from "../schalter.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { rechteKatalog, SONDERRECHTE, SONDERRECHTE_HINTER_SCHALTER, RECHT_HINTER_SCHALTER } from "../../../lib/rechteKatalog.js";
import { NACH_W4, saatFehlt } from "../../../../scripts/w4/rechte-saat.mjs";

const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const AN = { planung: "tables", [TAGESBERICHT_SCHALTER]: "an" };
const NAV = [["PLANUNG", [["plan", "Wochenplan", "i"]]], ["TEAM", [["konto", "Mein Konto", "i"]]]];
const BEIDE = { istHauptprofil: true, istLeitung: true };
const PROFIL = "master";

afterEach(() => { karte(undefined); warte.wert = null; warte.wirft = false; });

describe("① AUS : rien ne bouge, le même objet", () => {
  it.each([["sans lecteur", undefined], ["carte vide", {}], ["autre valeur que « an »", { [TAGESBERICHT_SCHALTER]: "ein" }], ["lecteur en panne", "panne"]])(
    "%s : éteint, menu et nav rendus tels quels", (_n, k) => {
      if (k === "panne") schalterLeserSetzen(() => { throw new Error("kaputt"); });
      else karte(k);
      expect(tagesberichtAn()).toBe(false);
      for (const profil of ALLE_PROFILE) {
        const menu = ansichtenVon(profil);
        expect(tagesberichtMenue(menu, profil, BEIDE), profil).toBe(menu);
      }
      const allow = ["plan", "konto", TAGESBERICHT_ANSICHT, TEAM_ANSICHT];
      expect(tagesberichtNav(NAV, allow, "i")).toBe(NAV);
      expect(NAV).toEqual([["PLANUNG", [["plan", "Wochenplan", "i"]]], ["TEAM", [["konto", "Mein Konto", "i"]]]]);
    });

  it("la clé est celle du contrat, et aucune vue n'est dans la matrice", () => {
    expect(TAGESBERICHT_SCHALTER).toBe("tagesbericht:modul");
    for (const p of ALLE_PROFILE) {
      expect(DISPO_ALLOW[p], p).not.toContain(TAGESBERICHT_ANSICHT);
      expect(DISPO_ALLOW[p], p).not.toContain(TEAM_ANSICHT);
    }
  });

  it("ce qui n'est pas un tableau passe tel quel", () => {
    karte(AN);
    expect(tagesberichtMenue(undefined, PROFIL, BEIDE)).toBeUndefined();
    expect(tagesberichtNav(null, [TAGESBERICHT_ANSICHT], "i")).toBeNull();
    const nav = [["X", []]];
    expect(tagesberichtNav(nav, undefined, "i")).toBe(nav);
  });
});

describe("② AN : les bonnes vues, une seule fois", () => {
  it("profil principal + Leitung : les deux vues, ajoutées à la fin, une fois (rejeu)", () => {
    karte(AN);
    expect(tagesberichtAn()).toBe(true);
    const menu = ansichtenVon(PROFIL);
    const eins = tagesberichtMenue(menu, PROFIL, BEIDE);
    expect(eins).not.toBe(menu);
    expect(eins).toEqual([...menu, TAGESBERICHT_ANSICHT, TEAM_ANSICHT]);
    expect(menu).not.toContain(TAGESBERICHT_ANSICHT);   // le reçu n'est pas touché
    const zwei = tagesberichtMenue(eins, PROFIL, BEIDE);
    expect(zwei).toBe(eins);
    expect(zwei.filter((v) => v === TAGESBERICHT_ANSICHT)).toHaveLength(1);
    expect(zwei.filter((v) => v === TEAM_ANSICHT)).toHaveLength(1);
  });

  it("profil secondaire : pas de « Mein Tagesbericht » ; sans Leitung : pas de vue équipe", () => {
    karte(AN);
    const menu = ["plan", "konto"];
    expect(tagesberichtMenue(menu, PROFIL, { istHauptprofil: false, istLeitung: false })).toBe(menu);
    expect(tagesberichtMenue(menu, PROFIL)).toBe(menu);
    expect(tagesberichtMenue(menu, PROFIL, { istHauptprofil: true, istLeitung: false })).toEqual(["plan", "konto", TAGESBERICHT_ANSICHT]);
    expect(tagesberichtMenue(menu, PROFIL, { istHauptprofil: false, istLeitung: true })).toEqual(["plan", "konto", TEAM_ANSICHT]);
    // une valeur « vraie » qui n'est pas true n'ouvre rien
    expect(tagesberichtMenue(menu, PROFIL, { istHauptprofil: "ja", istLeitung: 1 })).toBe(menu);
  });

  it("ce qui n'est pas un profil ne voit rien", () => {
    karte(AN);
    const menu = [];
    expect(tagesberichtMenue(menu, "kein_profil", BEIDE)).toBe(menu);
    expect(tagesberichtMenue(menu, "toString", BEIDE)).toBe(menu);
  });
});

describe("③ le groupe peint", () => {
  it("avant « Mein Konto », avec les seules vues permises, une fois (rejeu)", () => {
    karte(AN);
    const allow = ["plan", "konto", TAGESBERICHT_ANSICHT, TEAM_ANSICHT];
    const eins = tagesberichtNav(NAV, allow, "ic");
    expect(eins.map((g) => g[0])).toEqual(["PLANUNG", MENUE_GRUPPE, "TEAM"]);
    expect(eins[1]).toEqual([MENUE_GRUPPE, [[TAGESBERICHT_ANSICHT, MENUE_EINTRAG, "ic"], [TEAM_ANSICHT, MENUE_EINTRAG_TEAM, "ic"]]]);
    expect(tagesberichtNav(eins, allow, "ic")).toBe(eins);
    const nurMein = tagesberichtNav(NAV, ["plan", "konto", TAGESBERICHT_ANSICHT], "ic");
    expect(nurMein[1]).toEqual([MENUE_GRUPPE, [[TAGESBERICHT_ANSICHT, MENUE_EINTRAG, "ic"]]]);
    // sans « Mein Konto » : en dernier ; sans vue du module : le même objet
    const ohne = [["PLANUNG", [["plan", "Wochenplan", "i"]]]];
    expect(tagesberichtNav(ohne, [TEAM_ANSICHT], "ic").map((g) => g[0])).toEqual(["PLANUNG", MENUE_GRUPPE]);
    expect(tagesberichtNav(NAV, ["plan", "konto"], "ic")).toBe(NAV);
  });
});

describe("④ istHauptprofil", () => {
  const konto = { role: "disposition", email: "anna.arndt@demo.invalid", drole: "chefin", droles: ["chefin", "master"] };
  it("vrai pour profiles.drole, faux pour un profil secondaire", () => {
    expect(istHauptprofil(konto, "chefin")).toBe(true);
    expect(istHauptprofil(konto, "master")).toBe(false);
  });
  it("sans drole connu : le premier de la liste ; rien pour un compte Mitarbeiter, sans compte, ou un faux profil", () => {
    expect(istHauptprofil({ role: "disposition", droles: ["einsatzleiter", "master"] }, "einsatzleiter")).toBe(true);
    expect(istHauptprofil({ role: "disposition", droles: ["einsatzleiter", "master"] }, "master")).toBe(false);
    expect(istHauptprofil({ role: "mitarbeiter", drole: "chefin" }, "chefin")).toBe(false);
    expect(istHauptprofil(null, "chefin")).toBe(false);
    expect(istHauptprofil(konto, "kein_profil")).toBe(false);
    expect(istHauptprofil(konto, "constructor")).toBe(false);
    expect(istHauptprofil({ role: "disposition" }, "kein_profil")).toBe(false);
  });
  it("joint au menu : le profil secondaire du même compte ne reçoit pas « Mein Tagesbericht »", () => {
    karte(AN);
    const fuer = (d) => tagesberichtMenue(["konto"], d, { istHauptprofil: istHauptprofil(konto, d), istLeitung: false });
    expect(fuer("chefin")).toEqual(["konto", TAGESBERICHT_ANSICHT]);
    expect(fuer("master")).toEqual(["konto"]);
  });
});

describe("⑤ la carte de l'app", () => {
  it("backendFlag pose son lecteur : la même clé allume le module", async () => {
    const { _readFromFuerBank, readFromKarte } = await import("../../../data/backendFlag.js");
    schalterLeserSetzen(readFromKarte);   // le lecteur que backendFlag pose à son chargement (les autres cas le retirent)
    _readFromFuerBank(AN);
    expect(tagesberichtAn()).toBe(true);
    _readFromFuerBank({ planung: "tables" });
    expect(tagesberichtAn()).toBe(false);
    _readFromFuerBank(null);
  });
});

describe("⑥ useTagesberichtSchalter : la coque repeinte à l'arrivée de la carte", () => {
  const verzoegert = () => { let ok; const p = new Promise((r) => { ok = r; }); return { p, ok }; };
  const tick = () => new Promise((r) => setTimeout(r, 0));

  it("abonnement : la première lecture répond → la coque est prévenue UNE fois", async () => {
    const w = verzoegert();
    warte.wert = w.p;
    let n = 0;
    tagesberichtKartenAnkunft(() => { n += 1; });
    await tick();
    expect(n).toBe(0);                 // pas avant la réponse
    karte(AN);
    w.ok();
    await tick();
    expect(n).toBe(1);
    expect(tagesberichtAn()).toBe(true);   // la repeinte relit la clé : allumée
    await tick();
    expect(n).toBe(1);
  });

  it("désabonnement : après le nettoyage, une réponse tardive ne prévient plus personne", async () => {
    const w = verzoegert();
    warte.wert = w.p;
    let n = 0;
    const weg = tagesberichtKartenAnkunft(() => { n += 1; });
    weg();
    w.ok();
    await tick();
    expect(n).toBe(0);
    expect(() => weg()).not.toThrow();   // nettoyer deux fois ne casse rien
  });

  it("rien à attendre (carte déjà lue, démo, banc) ou lecture tombée / lecteur en panne : aucune annonce, aucune erreur", async () => {
    let n = 0;
    const melden = () => { n += 1; };
    tagesberichtKartenAnkunft(melden)();
    warte.wert = Promise.reject(new Error("tombée"));
    tagesberichtKartenAnkunft(melden);
    warte.wert = null; warte.wirft = true;
    expect(() => tagesberichtKartenAnkunft(melden)).not.toThrow();
    await tick();
    expect(n).toBe(0);
  });

  it("AUS inchangé : le hook rend false et le menu reste le même objet ; AN : true", () => {
    let wert;
    function Kopf() { wert = useTagesberichtSchalter(); return null; }
    for (const k of [undefined, {}, { [TAGESBERICHT_SCHALTER]: "aus" }]) {
      karte(k);
      renderToStaticMarkup(React.createElement(Kopf));
      expect(wert).toBe(false);
      const menu = ["plan", "konto"];
      expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toBe(menu);
      expect(tagesberichtNav(NAV, menu, "i")).toBe(NAV);
    }
    karte(AN);
    renderToStaticMarkup(React.createElement(Kopf));
    expect(wert).toBe(true);
  });
});

describe("⑦ lot 5 : « Tagesbericht · Stand » — les deux clés, le droit, sinon le même objet", () => {
  const BEIDE_AN = { [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" };
  it("la clé propre est « tagesbericht:erinnerung », la vue « tagesbericht_stand », hors de la matrice", () => {
    expect(ERINNERUNG_SCHALTER).toBe("tagesbericht:erinnerung");
    expect(STAND_ANSICHT).toBe("tagesbericht_stand");
    for (const p of ALLE_PROFILE) expect(DISPO_ALLOW[p], p).not.toContain(STAND_ANSICHT);
  });
  it("le droit : QM et GF par le standard (sonder.tagesbericht_stand), Administrator par sonder.vollzugriff ; les autres non", () => {
    expect(darfTagesberichtStand("qm")).toBe(true);
    expect(darfTagesberichtStand("chefin")).toBe(true);
    expect(darfTagesberichtStand("master")).toBe(true);
    for (const p of ALLE_PROFILE.filter((x) => !["qm", "chefin", "master"].includes(x))) expect(darfTagesberichtStand(p), p).toBe(false);
    expect(darfTagesberichtStand("kein_profil")).toBe(false);
    expect(darfTagesberichtStand(undefined)).toBe(false);
  });
  it.each([
    ["aucune clé", {}],
    ["seulement le module", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["seulement la clé propre", { [ERINNERUNG_SCHALTER]: "an" }],
    ["clé propre « aus »", { [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "aus" }],
  ])("%s : le menu et le nav d'hier, le MÊME objet, pour tous", (_n, k) => {
    karte(k);
    for (const profil of ALLE_PROFILE) {
      const menu = ansichtenVon(profil);
      const opt = { darfStand: darfTagesberichtStand(profil) };
      expect(tagesberichtMenue(menu, profil, opt), profil).toBe(menu);
      // avec la clé du module seule, le lot 1 reste exactement celui d'hier
      const mitTeam = tagesberichtMenue(menu, profil, { istLeitung: true, ...opt });
      expect(mitTeam.includes(STAND_ANSICHT), profil).toBe(false);
    }
    const allow = ["plan", "konto", STAND_ANSICHT];
    expect(tagesberichtNav(NAV, allow, "i")).toBe(NAV);
  });
  it("les deux clés AN : la vue entre au menu du QM et de la leitung seulement, une fois ; le nav la range dans le groupe", () => {
    karte(BEIDE_AN);
    expect(tagesberichtErinnerungAn()).toBe(true);
    for (const profil of ALLE_PROFILE) {
      const menu = ansichtenVon(profil);
      const r = tagesberichtMenue(menu, profil, { darfStand: darfTagesberichtStand(profil) });
      const soll = ["qm", "chefin", "master"].includes(profil);
      expect(r.includes(STAND_ANSICHT), profil).toBe(soll);
      if (!soll) expect(r, profil).toBe(menu);
      expect(tagesberichtMenue(r, profil, { darfStand: true }).filter((v) => v === STAND_ANSICHT).length, "une seule fois, rejeu compris").toBe(1);
    }
    const nav = tagesberichtNav(NAV, ["plan", "konto", TEAM_ANSICHT, STAND_ANSICHT], "i");
    expect(nav).toEqual([["PLANUNG", [["plan", "Wochenplan", "i"]]],
      [MENUE_GRUPPE, [[TEAM_ANSICHT, MENUE_EINTRAG_TEAM, "i"], [STAND_ANSICHT, MENUE_EINTRAG_STAND, "i"]]],
      ["TEAM", [["konto", "Mein Konto", "i"]]]]);
    expect(tagesberichtNav(nav, ["plan", "konto", TEAM_ANSICHT, STAND_ANSICHT], "i"), "rejeu").toBe(nav);
    expect(MENUE_EINTRAG_STAND).toBe("Tagesbericht · Stand");
    void MENUE_EINTRAG;
  });
});

describe("⑧ lot 5 : useTagesberichtSchalter suit aussi la clé propre tagesbericht:erinnerung", () => {
  it("l'instantané du hook : 0 (module AUS), 1 (module seul), 2 (module ET clé propre) — il change quand SEULE la clé propre bascule", () => {
    const fall = [[undefined, 0], [{}, 0], [{ [ERINNERUNG_SCHALTER]: "an" }, 0], [{ [TAGESBERICHT_SCHALTER]: "an" }, 1],
      [{ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "aus" }, 1], [{ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" }, 2]];
    for (const [k, soll] of fall) { karte(k); expect(tagesberichtSchalterStand(), JSON.stringify(k)).toBe(soll); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(tagesberichtSchalterStand(), "lecteur en panne : éteint").toBe(0);
  });
  it("la valeur rendue reste « le module est-il allumé » (la coque d'A10 lit un booléen), clé propre AN ou non", () => {
    let wert;
    function Kopf() { wert = useTagesberichtSchalter(); return null; }
    for (const [k, soll] of [[{ [ERINNERUNG_SCHALTER]: "an" }, false], [{ [TAGESBERICHT_SCHALTER]: "an" }, true],
      [{ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" }, true]]) {
      karte(k);
      renderToStaticMarkup(React.createElement(Kopf));
      expect(wert, JSON.stringify(k)).toBe(soll);
    }
  });
  it("même modèle : l'abonnement est l'arrivée de la carte (tagesberichtKartenAnkunft), une seule annonce", async () => {
    let ok; warte.wert = new Promise((r) => { ok = r; });
    let n = 0;
    tagesberichtKartenAnkunft(() => { n += 1; });
    karte({ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" });
    ok();
    await new Promise((r) => setTimeout(r, 0));
    expect(n).toBe(1);
    expect(tagesberichtSchalterStand()).toBe(2);
  });
});

describe("⑨ lot 5 : le droit neuf au catalogue du code, sous la clé propre (modèle sonder.gf_abteilung_steuerung)", () => {
  it("AUS : hors du catalogue du code (l'écran des droits d'hier) ; AN : sonder, standard master + chefin + qm (décision 25.11 « gf qm admin »), inretirable au master", () => {
    expect(STAND_RECHT).toBe("sonder.tagesbericht_stand");
    karte({});
    expect(rechteKatalog().find((x) => x.recht === STAND_RECHT)).toBeUndefined();
    expect(SONDERRECHTE.some((x) => x.recht === STAND_RECHT)).toBe(false);
    expect(RECHT_HINTER_SCHALTER[STAND_RECHT]).toBe(ERINNERUNG_SCHALTER);
    expect(NACH_W4.has(STAND_RECHT)).toBe(true);
    karte({ [ERINNERUNG_SCHALTER]: "an" });
    const e = rechteKatalog().find((x) => x.recht === STAND_RECHT);
    expect(e).toMatchObject({ art: "sonder", gruppe: "Qualität", standard: ["master", "chefin", "qm"], unentziehbar: ["master"] });
    expect([...STAND_STANDARD]).toEqual(e.standard);
    expect(saatFehlt(), "la saat existe dans une migration").toEqual([]);
  });
  it("le texte du code = celui de la migration 20261124230000 (catalogue semé une fois : geschaeftsfuehrung, qualitaetsmanagement, administrator)", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261124230000_tagesbericht_erinnerung.sql"), "utf8");
    const [e] = SONDERRECHTE_HINTER_SCHALTER.filter((x) => x.recht === STAND_RECHT);
    const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
    for (const t of [e.label, e.erklaerung, e.gruppe]) expect(sql, t).toContain(lit(t));
    expect(sql).toContain("('" + STAND_RECHT + "', 'sonder', ");
    expect(sql).toContain("array['master', 'chefin', 'qm']::text[], array['master']::text[])");
    const rp = sql.slice(sql.indexOf("insert into public.role_permissions"));
    expect(rp).toContain("('geschaeftsfuehrung', '" + STAND_RECHT + "')");
    expect(rp).toContain("('qualitaetsmanagement', '" + STAND_RECHT + "')");
    expect(rp, "décision écrite du propriétaire 25.11 : l'administrator est semé, pas seulement tiré par le déclencheur").toContain("('administrator', '" + STAND_RECHT + "')");
    expect(sql).toMatch(/if v_erster and to_regclass\('public\.role_permissions'\)/);
  });
});

describe("⑨bis G3 : le droit de décider des propositions au catalogue du code, sous la clé propre tagesbericht:lernen (modèle ⑨)", () => {
  it("AUS (clé absente, « aus », autre valeur) : hors du catalogue du code — l'écran des droits d'hier, au bit près ; AN : sonder, standard master + chefin, inretirable au master", () => {
    expect(LERNEN_RECHT).toBe("sonder.tagesbericht_lernen_entscheiden");
    expect(RECHT_HINTER_SCHALTER[LERNEN_RECHT]).toBe(LERNEN_SCHALTER);
    expect(NACH_W4.has(LERNEN_RECHT)).toBe(true);
    expect(SONDERRECHTE.some((x) => x.recht === LERNEN_RECHT)).toBe(false);
    karte({});
    const hier = JSON.stringify(rechteKatalog());
    for (const k of [{ [TAGESBERICHT_SCHALTER]: "an" }, { [LERNEN_SCHALTER]: "aus" }, { [LERNEN_SCHALTER]: "ein" }]) {
      karte(k);
      expect(rechteKatalog().find((x) => x.recht === LERNEN_RECHT), JSON.stringify(k)).toBeUndefined();
      expect(JSON.stringify(rechteKatalog()), JSON.stringify(k)).toBe(hier);
    }
    karte({ [LERNEN_SCHALTER]: "an" });
    expect(rechteKatalog().find((x) => x.recht === LERNEN_RECHT)).toMatchObject({ art: "sonder", gruppe: "Qualität", standard: ["master", "chefin"], unentziehbar: ["master"] });
    expect(saatFehlt(), "la saat existe dans une migration").toEqual([]);
  });
  it("le texte du code = celui de la migration 20261125230000 (catalogue ; semé une fois : geschaeftsfuehrung, administrator)", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125230000_tagesbericht_lernen.sql"), "utf8");
    const [e] = SONDERRECHTE_HINTER_SCHALTER.filter((x) => x.recht === LERNEN_RECHT);
    const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
    for (const t of [e.label, e.erklaerung, e.gruppe]) expect(sql, t).toContain(lit(t));
    expect(sql).toContain("('" + LERNEN_RECHT + "', 'sonder', ");
    expect(sql).toContain("array['master', 'chefin']::text[], array['master']::text[])");
    const rp = sql.slice(sql.indexOf("insert into public.role_permissions"));
    expect(rp).toContain("('geschaeftsfuehrung', '" + LERNEN_RECHT + "')");
    expect(rp).toContain("('administrator', '" + LERNEN_RECHT + "')");
    expect(sql).toMatch(/if v_erster and to_regclass\('public\.role_permissions'\)/);
  });
});

describe("⑩ A+2 : tagesberichtDatenschutzAn — les DEUX clés, sinon faux", () => {
  it("la clé propre est « tagesbericht:datenschutz »", () => {
    expect(DATENSCHUTZ_SCHALTER).toBe("tagesbericht:datenschutz");
  });
  it.each([
    ["sans carte", undefined],
    ["carte vide", {}],
    ["clé seule, module absent", { [DATENSCHUTZ_SCHALTER]: "an" }],
    ["module seul, clé absente", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["module, clé à une autre valeur", { [TAGESBERICHT_SCHALTER]: "an", [DATENSCHUTZ_SCHALTER]: "ein" }],
    ["module « aus », clé « an »", { [TAGESBERICHT_SCHALTER]: "aus", [DATENSCHUTZ_SCHALTER]: "an" }],
  ])("refus · %s : faux", (_n, k) => {
    karte(k);
    expect(tagesberichtDatenschutzAn()).toBe(false);
  });
  it("refus · carte illisible (lecteur en panne) : faux, sans lever", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => tagesberichtDatenschutzAn()).not.toThrow();
    expect(tagesberichtDatenschutzAn()).toBe(false);
  });
  it("les deux clés « an » : vrai — et la clé propre n'ajoute ni vue ni entrée de menu (même objet qu'avec le module seul)", () => {
    karte({ ...AN, [DATENSCHUTZ_SCHALTER]: "an" });
    expect(tagesberichtDatenschutzAn()).toBe(true);
    const menu = ansichtenVon(PROFIL);
    const mit = tagesberichtMenue(menu, PROFIL, BEIDE);
    karte(AN);
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toEqual(mit);
    karte({ ...AN, [DATENSCHUTZ_SCHALTER]: "an" });
    const nav = tagesberichtNav(NAV, mit, "i");
    karte(AN);
    expect(tagesberichtNav(NAV, mit, "i")).toEqual(nav);
  });
});

describe("⑩ bis A+2b r5 : tagesberichtDatenschutzAngabenAn — module ET datenschutz_angaben, sinon faux ; client seul", () => {
  it("la clé propre est « tagesbericht:datenschutz_angaben »", () => {
    expect(DATENSCHUTZ_ANGABEN_SCHALTER).toBe("tagesbericht:datenschutz_angaben");
  });
  it.each([
    ["sans carte", undefined],
    ["carte vide", {}],
    ["clé seule, module absent", { [DATENSCHUTZ_ANGABEN_SCHALTER]: "an" }],
    ["module seul, clé absente", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["module et datenschutz, clé absente", { [TAGESBERICHT_SCHALTER]: "an", [DATENSCHUTZ_SCHALTER]: "an" }],
    ["module, clé « aus »", { [TAGESBERICHT_SCHALTER]: "an", [DATENSCHUTZ_ANGABEN_SCHALTER]: "aus" }],
    ["module « aus », clé « an »", { [TAGESBERICHT_SCHALTER]: "aus", [DATENSCHUTZ_ANGABEN_SCHALTER]: "an" }],
  ])("refus · %s : faux", (_n, k) => {
    karte(k);
    expect(tagesberichtDatenschutzAngabenAn()).toBe(false);
  });
  it("refus · carte illisible (lecteur en panne) : faux, sans lever", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => tagesberichtDatenschutzAngabenAn()).not.toThrow();
    expect(tagesberichtDatenschutzAngabenAn()).toBe(false);
  });
  it("les deux clés « an » : vrai ; datenschutz n'en dépend pas (et réciproquement) ; ni vue ni entrée de menu de plus", () => {
    karte({ ...AN, [DATENSCHUTZ_ANGABEN_SCHALTER]: "an" });
    expect(tagesberichtDatenschutzAngabenAn()).toBe(true);
    expect(tagesberichtDatenschutzAn()).toBe(false);
    const menu = ansichtenVon(PROFIL);
    const mit = tagesberichtMenue(menu, PROFIL, BEIDE);
    karte(AN);
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toEqual(mit);
  });
});

describe("⑪ F1 : tagesberichtSchnellAn — les DEUX clés, sinon faux ; client seul", () => {
  it("la clé propre est « tagesbericht:schnell »", () => {
    expect(SCHNELL_SCHALTER).toBe("tagesbericht:schnell");
  });
  it.each([
    ["sans carte", undefined],
    ["carte vide", {}],
    ["clé seule, module absent", { [SCHNELL_SCHALTER]: "an" }],
    ["module seul, clé absente", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["module, clé « aus »", { [TAGESBERICHT_SCHALTER]: "an", [SCHNELL_SCHALTER]: "aus" }],
    ["module « aus », clé « an »", { [TAGESBERICHT_SCHALTER]: "aus", [SCHNELL_SCHALTER]: "an" }],
  ])("refus · %s : faux", (_n, k) => {
    karte(k);
    expect(tagesberichtSchnellAn()).toBe(false);
  });
  it("refus · carte illisible (lecteur en panne) : faux, sans lever", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => tagesberichtSchnellAn()).not.toThrow();
    expect(tagesberichtSchnellAn()).toBe(false);
  });
  it("les deux clés « an » : vrai — ni vue, ni entrée de menu, ni changement de l'instantané de la coque", () => {
    karte({ ...AN, [SCHNELL_SCHALTER]: "an" });
    expect(tagesberichtSchnellAn()).toBe(true);
    const menu = ansichtenVon(PROFIL);
    const mit = tagesberichtMenue(menu, PROFIL, BEIDE);
    const nav = tagesberichtNav(NAV, mit, "i");
    const stand = tagesberichtSchalterStand();
    karte(AN);
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toEqual(mit);
    expect(tagesberichtNav(NAV, mit, "i")).toEqual(nav);
    expect(tagesberichtSchalterStand()).toBe(stand);
  });
});

describe("⑫ D2 : tagesberichtVertretungAn — les DEUX clés, sinon faux", () => {
  it("la clé propre est « tagesbericht:vertretung »", () => {
    expect(VERTRETUNG_SCHALTER).toBe("tagesbericht:vertretung");
  });
  it.each([
    ["sans carte", undefined],
    ["carte vide", {}],
    ["clé seule, module absent", { [VERTRETUNG_SCHALTER]: "an" }],
    ["module seul, clé absente", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["module, clé à une autre valeur", { [TAGESBERICHT_SCHALTER]: "an", [VERTRETUNG_SCHALTER]: "ein" }],
    ["module « aus », clé « an »", { [TAGESBERICHT_SCHALTER]: "aus", [VERTRETUNG_SCHALTER]: "an" }],
    ["module et la clé d'une AUTRE étape (datenschutz)", { [TAGESBERICHT_SCHALTER]: "an", [DATENSCHUTZ_SCHALTER]: "an" }],
  ])("refus · %s : faux", (_n, k) => {
    karte(k);
    expect(tagesberichtVertretungAn()).toBe(false);
  });
  it("refus · carte illisible (lecteur en panne) : faux, sans lever", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => tagesberichtVertretungAn()).not.toThrow();
    expect(tagesberichtVertretungAn()).toBe(false);
  });
  it("les deux clés « an » : vrai — la clé propre n'ajoute ni vue ni entrée de menu ; l'instantané de repeinte la compte", () => {
    karte({ ...AN, [VERTRETUNG_SCHALTER]: "an" });
    expect(tagesberichtVertretungAn()).toBe(true);
    const menu = ansichtenVon(PROFIL);
    const mit = tagesberichtMenue(menu, PROFIL, BEIDE);
    const nav = tagesberichtNav(NAV, mit, "i");
    const stand = tagesberichtSchalterStand();
    karte(AN);
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toEqual(mit);
    expect(tagesberichtNav(NAV, mit, "i")).toEqual(nav);
    // la coque repeint quand SEULE la clé vertretung bascule (sinon l'onglet « Vertretung » attendrait un autre rendu)
    expect(tagesberichtSchalterStand()).toBe(stand - 16);   // bit 16 (k97p n° 12 de TB.2 : 4 dialog, 8 ziele, 16 vertretung)
    const faelle = [[{ [TAGESBERICHT_SCHALTER]: "an" }, 1], [{ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an" }, 2],
      [{ [TAGESBERICHT_SCHALTER]: "an", [VERTRETUNG_SCHALTER]: "an" }, 17], [{ [TAGESBERICHT_SCHALTER]: "an", [ERINNERUNG_SCHALTER]: "an", [VERTRETUNG_SCHALTER]: "an" }, 18],
      [{ [TAGESBERICHT_SCHALTER]: "an", [VERTRETUNG_SCHALTER]: "aus" }, 1], [{ [VERTRETUNG_SCHALTER]: "an" }, 0]];
    for (const [k, soll] of faelle) { karte(k); expect(tagesberichtSchalterStand(), JSON.stringify(k)).toBe(soll); }
    // AUS : le menu d'hier, LE MÊME objet
    karte({});
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toBe(menu);
  });
});

describe("⑬ C1 : tagesberichtVorratAn — les DEUX clés, sinon faux ; la clé propre n'ouvre ni vue ni menu", () => {
  it("la clé propre est « tagesbericht:vorrat », et elle est dans ETAT-CIBLE.json (null = AUS) avec sa fiche", () => {
    expect(VORRAT_SCHALTER).toBe("tagesbericht:vorrat");
    const ziel = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs", "schalter", "ETAT-CIBLE.json"), "utf8"));
    const e = ziel.eintraege.filter((x) => x.cle === VORRAT_SCHALTER);
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an",
      fiche: "docs/schalter/tagesbericht-vorrat.md", migration: "20261125210000_tagesbericht_vorrat.sql" });
    expect(fs.existsSync(path.join(process.cwd(), e[0].fiche))).toBe(true);
  });
  it.each([
    ["sans carte", undefined],
    ["carte vide", {}],
    ["clé seule, module absent", { [VORRAT_SCHALTER]: "an" }],
    ["module seul, clé absente", { [TAGESBERICHT_SCHALTER]: "an" }],
    ["module, clé « aus »", { [TAGESBERICHT_SCHALTER]: "an", [VORRAT_SCHALTER]: "aus" }],
    ["module, clé à une autre valeur", { [TAGESBERICHT_SCHALTER]: "an", [VORRAT_SCHALTER]: "ein" }],
    ["module « aus », clé « an »", { [TAGESBERICHT_SCHALTER]: "aus", [VORRAT_SCHALTER]: "an" }],
  ])("refus · %s : faux", (_n, k) => {
    karte(k);
    expect(tagesberichtVorratAn()).toBe(false);
  });
  it("refus · carte illisible (lecteur en panne) : faux, sans lever", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => tagesberichtVorratAn()).not.toThrow();
    expect(tagesberichtVorratAn()).toBe(false);
  });
  it("les deux clés « an » : vrai — menu, nav et instantané de repeinte identiques à ceux du module seul (aucune vue, aucune pastille)", () => {
    karte(AN);
    const menu = ansichtenVon(PROFIL);
    const ohne = tagesberichtMenue(menu, PROFIL, BEIDE);
    const navOhne = tagesberichtNav(NAV, ohne, "i");
    const standOhne = tagesberichtSchalterStand();
    karte({ ...AN, [VORRAT_SCHALTER]: "an" });
    expect(tagesberichtVorratAn()).toBe(true);
    expect(tagesberichtMenue(menu, PROFIL, BEIDE)).toEqual(ohne);
    expect(tagesberichtNav(NAV, ohne, "i")).toEqual(navOhne);
    expect(tagesberichtSchalterStand()).toBe(standOhne);
  });
});

// ---- B / E / D3 (TB.2, remarque k97p n° 12) ----
describe("k97p n° 12 : basculer SEULEMENT dialog, ziele ou vertretung change l'instantané de la coque (bits au-dessus de 2)", () => {
  it("module seul = 1 comme hier ; + dialog / ziele / vertretung → 5 / 9 / 17 ; module AUS → 0 malgré les clés", () => {
    const M = { [TAGESBERICHT_SCHALTER]: "an" };
    const fall = [[M, 1], [{ ...M, "tagesbericht:dialog": "an" }, 5], [{ ...M, "tagesbericht:ziele": "an" }, 9],
      [{ ...M, "tagesbericht:vertretung": "an" }, 17], [{ ...M, "tagesbericht:dialog": "aus" }, 1],
      [{ "tagesbericht:dialog": "an", "tagesbericht:ziele": "an" }, 0]];
    for (const [k, soll] of fall) { karte(k); expect(tagesberichtSchalterStand(), JSON.stringify(k)).toBe(soll); }
    karte(undefined);
  });
});

// ---- intégration TB.2 (inventaire) : chaque clé d'étape a SA puissance de 2 dans l'instantané de la coque ----
describe("tagesberichtSchalterStand : bits disjoints — erinnerung 2, dialog 4, ziele 8, vertretung 16 ; aucune somme sur le bit d'une autre clé", () => {
  const BITS = { erinnerung: 2, dialog: 4, ziele: 8, vertretung: 16 };
  const NAMEN = Object.keys(BITS);
  it("les 16 combinaisons (module « an ») : le bit de chaque clé est levé SI ET SEULEMENT SI la clé est « an »", () => {
    const gesehen = new Map();
    for (let maske = 0; maske < 1 << NAMEN.length; maske++) {
      const an = NAMEN.filter((_, i) => maske & (1 << i));
      karte({ [TAGESBERICHT_SCHALTER]: "an", ...Object.fromEntries(an.map((k) => ["tagesbericht:" + k, "an"])) });
      const s = tagesberichtSchalterStand();
      for (const k of NAMEN) expect(Boolean(s & BITS[k]), `${k} dans ${JSON.stringify(an)} → ${s}`).toBe(an.includes(k));
      // aucun bit hors des leurs, hormis le 1 du module seul (l'instantané d'hier : 1 ou 2)
      expect(s & ~(1 | 2 | 4 | 8 | 16), `${JSON.stringify(an)} → ${s}`).toBe(0);
      expect(gesehen.has(s), `${JSON.stringify(an)} = ${JSON.stringify(gesehen.get(s))} → ${s}`).toBe(false);
      gesehen.set(s, an);
    }
    expect(gesehen.size).toBe(16);
    karte(undefined);
  });
  it("les bits des clés sont des puissances de 2 deux à deux disjointes", () => {
    const werte = Object.values(BITS);
    for (const b of werte) expect(b & (b - 1)).toBe(0);
    for (let i = 0; i < werte.length; i++) for (let j = i + 1; j < werte.length; j++) expect(werte[i] & werte[j]).toBe(0);
  });
});
