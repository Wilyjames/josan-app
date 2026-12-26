// ============================================================
//  24.12.2026 — « Start » de Wily est la page d'accueil (clé josan:wily_startseite_1224, avec josan:wily_plattform_1224).
//  Ordre du Chef : « cette page de start sera l ecran d acceuil de l app ».
//  ① les deux clés : chaque profil du bureau qui a la vue arrive sur « assistent » ; ② une seule des deux, ou aucune : la Lage, comme hier ;
//  ③ une vue retirée au profil n'est jamais son accueil ; ④ sans profil, et l'app du Mitarbeiter : rien ne change ;
//  ⑤ le choix personnel « direkt auf den Plan » passe avant ;
//  ⑥ le code de « Start » part avant l'écran, une fois, et seulement si cette ouverture mène à « Start » ;
//  ⑦ tant que le code n'est pas là : la nuit et ses places vides, sans un nombre ni un bouton ; une question apportée ouvre la conversation.
//  ⑧ l'app ouverte sur un lien (« Link kopieren », la ville, un code QR) : sa page, sans un éclair de nuit ni un téléchargement pour « Start » ;
//    un chemin seul n'est pas un lien, il redevient l'accueil au démarrage (ordre du propriétaire du 05.11, lib/startAnsicht.js).
// ============================================================
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ALLE_PROFILE, KEIN_PROFIL, LAGE_ANSICHT, ansichtenVon, setRollenSchalter, startAnsicht } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { linkAdresse } from "../../../lib/navigation/adresse.js";
import { startAnsichtMitWahl, startWahlAnsicht, PLAN_ANSICHT } from "../../schale/startWahl.js";
import { qcmP1SchirmSetzen } from "../../schale/qcmP1Schirm.js";
import { WILY_PLATTFORM_SCHALTER, WILY_STARTSEITE_SCHALTER, wilyStartseiteAn } from "../schalter.js";
import { WilyTor, wilyStartVorab } from "../index.js";

const KARTE = (k) => { setRollenSchalter(() => k); schalterLeserSetzen(() => k); };
const BEIDE = { [WILY_PLATTFORM_SCHALTER]: "an", [WILY_STARTSEITE_SCHALTER]: "an" };
afterEach(() => { setRollenSchalter(null); schalterLeserSetzen(null); qcmP1SchirmSetzen(null); vi.unstubAllGlobals(); });

describe("« Start » de Wily, page d'accueil du bureau", () => {
  it("① les deux clés : les quinze profils arrivent sur « Start », une vue qu'ils ont", () => {
    KARTE(BEIDE);
    expect(wilyStartseiteAn()).toBe(true);
    expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(15);
    for (const p of ALLE_PROFILE) { expect(ansichtenVon(p), p).toContain("assistent"); expect(startAnsicht(p), p).toBe("assistent"); }
  });

  it("② une seule des deux clés, une autre valeur, ou aucune : la Lage, comme hier", () => {
    for (const k of [{}, { [WILY_PLATTFORM_SCHALTER]: "an" }, { [WILY_STARTSEITE_SCHALTER]: "an" }, { ...BEIDE, [WILY_STARTSEITE_SCHALTER]: "aus" }, { ...BEIDE, [WILY_PLATTFORM_SCHALTER]: "ein" }]) {
      KARTE(k);
      expect(wilyStartseiteAn(), JSON.stringify(k)).toBe(false);
      for (const p of ALLE_PROFILE) expect(startAnsicht(p), `${p} ${JSON.stringify(k)}`).toBe(LAGE_ANSICHT);
    }
  });

  it("③ aucune carte lisible : la Lage, jamais une erreur", () => {
    setRollenSchalter(() => { throw new Error("illisible"); });
    for (const p of ALLE_PROFILE) expect(startAnsicht(p), p).toBe(LAGE_ANSICHT);
  });

  it("④ sans profil, inconnu, Mitarbeiter : leur propre compte, comme hier", () => {
    KARTE(BEIDE);
    for (const d of [KEIN_PROFIL, "inconnu", "mitarbeiter", "constructor", undefined]) expect(startAnsicht(d), String(d)).toBe("konto");
  });

  it("⑤ « direkt auf den Plan », coché par la personne, passe avant", () => {
    KARTE(BEIDE); qcmP1SchirmSetzen(true);
    const wahl = startWahlAnsicht({ "x@beispiel.invalid": { startPlan: true } }, "x@beispiel.invalid", "einsatzleiter");
    expect(wahl).toBe(PLAN_ANSICHT);
    expect(startAnsichtMitWahl("einsatzleiter", wahl)).toBe(PLAN_ANSICHT);
    expect(startAnsichtMitWahl("einsatzleiter", null)).toBe("assistent");
  });

  const ORT = (adresse) => { const u = new URL(adresse, "https://app.beispiel.invalid"); return { origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash }; };
  const VORAB = (o = {}) => { const hoerer = []; const los = vi.fn(async () => {}); const karte = vi.fn(async () => {});
    return { hoerer, los, karte, opt: { karte, los, akteur: (f) => { hoerer.push(f); return () => {}; }, poste: () => "chefin", ort: () => ORT("/"), ...o } }; };
  const ruhe = () => new Promise((r) => { setTimeout(r, 0); });

  it("⑥ le code part dès que la personne et les clés sont lues, une seule fois", async () => {
    KARTE(BEIDE);
    const v = VORAB(); expect(await wilyStartVorab(null, v.opt)).toBe(true); expect(v.los).toHaveBeenCalledTimes(1);
    v.hoerer[0]({ drole: "chefin" }); await ruhe(); expect(v.los).toHaveBeenCalledTimes(1);
    const spaet = VORAB({ poste: () => "" }); expect(await wilyStartVorab(null, spaet.opt)).toBe(false); expect(spaet.karte).not.toHaveBeenCalled();
    spaet.hoerer[0]({ drole: "einsatzleiter" }); await ruhe(); expect(spaet.los).toHaveBeenCalledTimes(1);   // la personne est connue plus tard : même chose
  });

  it("⑥ une clé éteinte, le téléphone d'un Mitarbeiter, une autre adresse, une carte illisible : rien n'est téléchargé", async () => {
    KARTE({ [WILY_PLATTFORM_SCHALTER]: "an" }); let v = VORAB(); expect(await wilyStartVorab(null, v.opt)).toBe(false); expect(v.los).not.toHaveBeenCalled();
    KARTE(BEIDE);
    for (const o of [{ poste: () => "" }, { ort: () => ORT(linkAdresse("/plan/kw52-2026")) }, { ort: () => ORT("/plan/kw52-2026") }, { ort: () => ORT("/?mat=x") }, { karte: async () => { throw new Error("hors ligne"); } }]) {
      v = VORAB(o); expect(await wilyStartVorab(null, v.opt)).toBe(false); expect(v.los).not.toHaveBeenCalled();
    }
    { let ort = ORT(linkAdresse("/plan")); v = VORAB({ ort: () => ort, karte: vi.fn(async () => { ort = ORT("/"); }) }); expect(await wilyStartVorab(null, v.opt)).toBe(false); expect(v.los).not.toHaveBeenCalled(); }   // l'app a déjà retiré le lien quand les clés arrivent
    for (const a of ["/assistent", linkAdresse("/assistent"), "/?notif=n1"]) { v = VORAB({ ort: () => ORT(a) }); expect(await wilyStartVorab(null, v.opt), a).toBe(true); }
  });

  it("⑦ l'attente : la nuit, un champ qu'on remplit déjà et trois places, aucun nombre, un seul bouton (« Fragen », éteint tant que rien n'est écrit) ; une question apportée n'attend pas la scène", () => {
    KARTE(BEIDE);
    const Feld = () => createElement("p", null, "Feld"), warten = renderToStaticMarkup(createElement(WilyTor, { Feld }));
    expect(warten).toContain('data-anker="wily.warten"'); expect(warten).toContain("wpl-warten-nacht"); expect(warten).toContain('id="wily-vorfeld"'); expect(warten.match(/<button[^>]*>/g)).toEqual([expect.stringMatching(/wily\.vorfeld-fragen"[^>]*disabled=""/)]); expect(warten).not.toContain("skel");
    expect(warten.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<[^>]*>/g, " ")).not.toMatch(/\d/);
    expect(renderToStaticMarkup(createElement(WilyTor, { Feld, startText: "Wer fehlt morgen?" }))).not.toContain("wily.warten");
  });

  it("⑧ un lien ouvre sa page : « Start », monté un instant avant elle, ne montre rien ; un simple rechargement, la cloche, son propre lien, ou la clé d'accueil éteinte : la nuit est là tout de suite", async () => {
    const Feld = () => createElement("p", null, "Feld");
    const auf = async (adresse, k, vorher = adresse) => { vi.resetModules(); vi.stubGlobal("location", ORT(vorher)); const { WilyTor: T } = await import("../index.js"); vi.stubGlobal("location", ORT(adresse));
      (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => k); return renderToStaticMarkup(createElement(T, { Feld })); };
    for (const a of [linkAdresse("/plan/kw52-2026"), linkAdresse("/mein_zwilling"), "/?mat=x&unit=2", "/?fz=y", "/mein_zwilling"]) expect(await auf(a, BEIDE), a).toBe("");   // la dernière : l'app s'est mise à jour seule, le Planspiel ouvert
    for (const a of ["/", "/assistent", "/assistent/", linkAdresse("/assistent"), "/?notif=n1", "/?ort=//fremd.invalid"]) expect(await auf(a, BEIDE), a).toContain("wily.warten");
    expect(await auf("/", BEIDE, "/plan/kw52-2026")).toContain("wily.warten");   // rechargé sur le plan : le chemin est redevenu l'accueil avant le premier dessin
    expect(await auf(linkAdresse("/plan"), { [WILY_PLATTFORM_SCHALTER]: "an" })).toContain("wily.warten");
    expect(await auf(linkAdresse("/plan"), {})).toContain("Feld");
  });
});

describe("les images de la scène", () => {
  it("ne partent qu'à l'appel de « Start », une seule fois, dans les deux ordres d'arrivée", async () => {
    for (const zuerst of ["ruf", "da"]) {
      vi.resetModules(); const { lichtRufen, beiRuf } = await import("../teile/lichtRuf.js"), los = vi.fn();
      if (zuerst === "ruf") { lichtRufen(); beiRuf(los); } else { beiRuf(los); expect(los).not.toHaveBeenCalled(); lichtRufen(); }
      lichtRufen(); expect(los).toHaveBeenCalledTimes(1);
    }
  });
});
