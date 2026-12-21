// ============================================================
//  SMART · CH11 (PLAN-SMART-1112) — LE MATIN ET LE SOIR DANS LA LAGE DES
//  QUINZE PROFILS DE BUREAU.
//
//  Rouge avant le chantier : aucune Lage de bureau ne rend « Heute zuerst »
//  (`morgen.js` n'était lu que par l'onglet Heute de l'assistant). Vert après,
//  sous l'interrupteur `smart.morgen_abend` :
//   ① EIN : la Lage de CHACUN des quinze profils rend « Heute zuerst » —
//     une tâche et son geste, « rien d'abord », ou « nicht gelesen » ;
//   ② EIN, le soir : « Was heute erledigt ist, was offen bleibt » ;
//   ③ AUS : la Lage est celle d'aujourd'hui — la seule différence avec EIN
//     est la section neuve, et elle n'est pas là.
//  Monde inventé (src/__tests__/smart-mass/_welt.js). Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../components/Lage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js";
import { MORGEN_JE_PROFIL } from "../../../lib/assistent/morgen.js";
import { setSmartSchalterLeser } from "../schalter.js";
import { WELT, QUELLEN } from "../../../__tests__/smart-mass/_welt.js";

const PROFILE = Object.keys(DROLE_LABEL);
const MORGENS = new Date(2026, 8, 21, 8, 0).toISOString();
const ABENDS = new Date(2026, 8, 21, 18, 0).toISOString();
const lage = (p, welt = WELT, jetzt = MORGENS) => lageFuer(p, welt, { jetzt, erlaubt: ansichtenVon(p), quellen: QUELLEN });
const rendu = (p, l, jetzt = MORGENS) => renderToStaticMarkup(createElement(Lage, { lage: l, drole: p, name: "", jetzt, onGehZu: () => {} }));
const EIN = () => setSmartSchalterLeser(() => ({ "smart.morgen_abend": "ein" }));
const AUS = () => setSmartSchalterLeser(() => ({}));
const ohneZuerst = (html) => html.replace(/<section class="sx-karte sx-zuerst"[\s\S]*?<\/section>/, "");

afterEach(() => setSmartSchalterLeser(null));

describe("SMART · CH11 — « Heute zuerst » dans la Lage des quinze profils", () => {
  it("quinze profils de bureau, chacun a son matin", () => {
    expect(PROFILE).toHaveLength(15);
    for (const p of PROFILE) expect(MORGEN_JE_PROFIL[p], p).toBeTruthy();
  });

  it.each(PROFILE)("① EIN : la Lage de « %s » commence par « Heute zuerst »", (p) => {
    EIN();
    const html = rendu(p, lage(p));
    expect(html).toContain('data-anker="lage.heute-zuerst"');
    // Le monde de banc porte des tâches pour chaque profil : une ligne, avec son geste.
    expect(html, "une tâche et son geste").toContain('data-anker="lage.heute-zuerst.oeffnen"');
    // « Heute zuerst » vient avant tout le reste de la page, juste sous la salutation.
    expect(html.indexOf("lage.heute-zuerst")).toBeLessThan(html.indexOf("start.aufgaben"));
    // Le matin ne se dit pas le soir : à 8 h, pas de compte rendu.
    expect(html).not.toContain('data-anker="lage.abend"');
  });

  it.each(PROFILE)("① EIN : file non lue chez « %s » = « nicht gelesen », sans chiffre", (p) => {
    EIN();
    const html = rendu(p, lage(p, null));
    expect(html).toContain('data-anker="lage.heute-zuerst.nicht-gelesen"');
    expect(html).not.toContain('data-anker="lage.heute-zuerst.zeile"');
  });

  it("① EIN : la ligne d'abord est la première lecture du poste qui porte une tâche", () => {
    EIN();
    // Teamleiter : ses lectures du matin dans l'ordre de morgen.js ; la
    // première qui porte une tâche du Kompass gagne.
    const l = lage("teamleiter");
    const html = rendu("teamleiter", l);
    const regel = html.match(/data-anker="lage\.heute-zuerst\.zeile" data-regel="([a-z_]+)"/);
    expect(regel).not.toBeNull();
    const erste = MORGEN_JE_PROFIL.teamleiter.find((x) => x.liest.some((r) => l.kompass.aufgaben.some((a) => a.regel === r)));
    expect(erste.liest).toContain(regel[1]);
  });

  it("① EIN : sans tâche ouverte, « rien d'abord », jamais un zéro inventé", () => {
    EIN();
    const leer = Object.fromEntries(Object.entries(WELT).map(([k, v]) => [k, Array.isArray(v) ? [] : v]));
    const html = rendu("verwaltung", lage("verwaltung", leer));
    expect(html).toContain('data-anker="lage.heute-zuerst.nichts"');
  });

  it.each(PROFILE)("② EIN, le soir : « %s » lit ce qui est fait et ce qui reste", (p) => {
    EIN();
    const html = rendu(p, lage(p, WELT, ABENDS), ABENDS);
    expect(html).toContain('data-anker="lage.abend"');
    for (const id of ["getan", "bleibt", "morgen"]) expect(html, id).toContain(`data-id="${id}"`);
  });

  it.each(PROFILE)("③ AUS : la Lage de « %s » est celle d'aujourd'hui", (p) => {
    AUS();
    const aus = rendu(p, lage(p), ABENDS);
    expect(aus).not.toContain("lage.heute-zuerst");
    expect(aus).not.toContain("lage.abend");
    EIN();
    const ein = rendu(p, lage(p), ABENDS);
    expect(ohneZuerst(ein), "EIN n'ajoute que sa section").toBe(aus);
  });
});
