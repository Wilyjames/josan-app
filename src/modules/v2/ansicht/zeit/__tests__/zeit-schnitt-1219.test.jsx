// ============================================================
//  V2 · ÉCRAN ZEIT · banc zeit-schnitt-1219 (compte 2, C2-SEUL-ZEITBAND, I122) — audit final 13-09 et 13-32 : les deux
//  fonctions de zeit/audit13.js (`zeitSchnitt`, `fehlerJeHorizont`) enfin appelées, dans V2ZeitBand, sous
//  concept:v2_ecran_zeit_schnitt_1219 ET le moteur concept:v2_zeit_audit13_1219 (en plus des deux clés de l'écran).
//  ① 13.1 le curseur coupe la LISTE : Rückblick = ce que Josan savait (correction reçue après : à part) ; Vorausschau =
//    veröffentlichter Plan, Planentwurf, Annahme, jamais confondus ; résultat absent → « nicht gemessen ».
//  ② 13.4 erreur PAR HORIZON contre la référence ; horizon sans cas → « nicht gemessen » ; « Std. », jamais « h ».
//  ③ clé AUS (absente, « aus », « AN », vide ; ou moteur audit13 AUS) : V2WochenplanBand rend EXACTEMENT le même HTML.
//  ④ données réelles : rien d'inventé (« Liste: nicht gelesen », chaque horizon « nicht gemessen »).
//  ⑤ fiche de la clé. Données INVENTÉES (copie 17.2), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_WOCHENPLAN } from "../../schalter.js";
import { V2WochenplanBand } from "../../V2WochenplanBand.jsx";
import { V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT, v2ZeitSchnittAn, schnittModell, ZeitAnsicht, SICHTEN } from "../V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT } from "../kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const GENAU = "concept:v2_zeit_genau_1219", A13 = "concept:v2_zeit_audit13_1219";
const ZEIT_AN = { [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_ZEIT]: "an", [GENAU]: "an" };
const ALLES = { ...ZEIT_AN, [V2_ZEIT_SCHNITT]: "an", [A13]: "an" };
const J = ZEIT_KOPIE_JETZT;
const bei = (key) => schnittModell({ jetzt: J, bezug: J + SICHTEN.find((s) => s.key === key).d });

describe("① 13.1 · le curseur coupe la liste", () => {
  it("Rückblick 7 Tage : ce que Josan savait le 07.12 ; la correction reçue le 10.12 est à part, jamais fondue", () => {
    const l = bei("rueck7").liste;
    expect(l.art).toBe("rueckblick");
    expect(l.zeilen.map((z) => [z.id, z.standText, z.ergebnis])).toEqual([["k-s-1", "veröffentlichter Plan", "durchgeführt"]]);
    expect(l.spaeter.map((x) => x.text)).toEqual(["Korrektur zu „Einsatz R-A, KW 50“ · eingegangen 10.12.2026 09:00"]);
    expect(l.text).toBe("1 Zeilen zur Bezugszeit · 1 spätere Korrekturen getrennt");
  });
  it("Jetzt / 24 Std. / 7 / 30 / 90 Tage : plan publié, Planentwurf, Annahme, jamais confondus ; sans résultat → « nicht gemessen »", () => {
    const z = Object.fromEntries(["jetzt", "24h", "7t", "30t", "90t"].map((k) => [k, bei(k).liste.zeilen.map((x) => `${x.titel} · ${x.standText} · ${x.ergebnis}`)]));
    expect(z).toEqual({
      jetzt: ["Einsatz R-A, KW 51 · veröffentlichter Plan · nicht gemessen"], "24h": ["Einsatz R-A, KW 51 · veröffentlichter Plan · nicht gemessen"],
      "7t": ["Einsatz R-B, KW 52 · Planentwurf · nicht gemessen"], "30t": ["Einsatz R-C, Januar · Annahme · nicht gemessen"], "90t": [],
    });
    expect(bei("90t").liste.text).toBe("0 Zeilen zur Bezugszeit");
  });
  it("le rendu suit le bouton de vue (Rückblick : correction à part ; 30 Tage : Annahme)", () => {
    const rueck = r(h(ZeitAnsicht, { jetzt: J, startSicht: "rueck7", schnitt: true }));
    expect(rueck).toMatch(/data-v2z-schnitt="" data-art="rueckblick"/);
    expect(rueck).toContain('data-spaeter-korrektur="k-s-1"');
    expect(r(h(ZeitAnsicht, { jetzt: J, startSicht: "30t", schnitt: true }))).toMatch(/data-zeile="k-s-5" data-stand="annahme"/);
  });
});

describe("② 13.4 · erreur des prévisions par horizon", () => {
  it("24 Std. et 7 Tage mesurés contre la référence ; 30 Tage : cas exclu dit ; 90 Tage et au-delà : « nicht gemessen »", () => {
    expect(bei("jetzt").fehler.map((f) => f.text)).toEqual([
      "24 Std.: 2 von 2 auswertbar · mittlerer Fehler 0,5 Std. · Verzerrung +0,5 Std. · Referenz 1,5 Std.",
      "7 Tage: 2 von 2 auswertbar · mittlerer Fehler 4,5 Std. · Verzerrung +1,5 Std. · Referenz 4,5 Std.",
      "30 Tage: 0 von 1 auswertbar · Fehler nicht gemessen",
      "90 Tage: nicht gemessen",
      "über 90 Tage: nicht gemessen",
    ]);
  });
});

describe("③ clé AUS = hôte identique, à l'octet", () => {
  it("V2WochenplanBand : clé du schnitt absente ou ≠ « an », ou moteur audit13 AUS → même HTML qu'avant", () => {
    karte(ZEIT_AN);
    const vorher = r(h(V2WochenplanBand));
    expect(vorher).toContain('data-anker="v2.zeit"');
    expect(vorher).not.toContain("data-v2z-schnitt");
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) {
      for (const k of [{ [V2_ZEIT_SCHNITT]: v, [A13]: "an" }, { [V2_ZEIT_SCHNITT]: "an", [A13]: v }]) {
        karte({ ...ZEIT_AN, ...k }); expect(v2ZeitSchnittAn()).toBe(false); expect(r(h(V2WochenplanBand))).toBe(vorher);
      }
    }
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); expect(v2ZeitSchnittAn()).toBe(false);
  });
  it("écran zeit AUS : la clé du schnitt seule n'ajoute rien", () => {
    karte({ [V2_ECRAN_WOCHENPLAN]: "an" });
    const wp = r(h(V2WochenplanBand));
    karte({ [V2_ECRAN_WOCHENPLAN]: "an", [V2_ZEIT_SCHNITT]: "an", [A13]: "an" });
    expect(r(h(V2WochenplanBand))).toBe(wp);
  });
  it("AN : les deux blocs sous la prévision, le reste de l'écran inchangé", () => {
    karte(ZEIT_AN);
    const vorher = r(h(V2WochenplanBand));
    karte(ALLES);
    const html = r(h(V2WochenplanBand));
    expect(v2ZeitSchnittAn()).toBe(true);
    expect(html).toContain('data-v2z-schnitt=""');
    expect(html).toContain('data-v2z-fehler=""');
    const ohne = html.replace(/<style>[^<]*\.v2z-tab[^<]*<\/style><div data-v2z-schnitt[\s\S]*?<div data-v2z-fehler="">[\s\S]*?<\/div><\/div>/, "");
    expect(ohne).toBe(vorher);
  });
});

describe("④ données réelles : rien d'inventé", () => {
  it("Liste « nicht gelesen », chaque horizon « nicht gemessen »", () => {
    const m = schnittModell({ jetzt: J, bezug: J, kopie: false });
    expect(m.liste).toBe(null);
    expect(m.fehler.every((f) => /nicht gemessen$/.test(f.text))).toBe(true);
    const html = r(h(ZeitAnsicht, { jetzt: J, kopie: false, schnitt: true }));
    expect(html).toContain("Liste: nicht gelesen");
    expect(html).not.toContain("Einsatz R-");
  });
});

describe("⑤ gardes et fiche", () => {
  it("pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun import paie", () => {
    const html = SICHTEN.map((s) => r(h(ZeitAnsicht, { jetzt: J, startSicht: s.key, schnitt: true }))).join("");
    const text = html.replace(/<style>[^<]*<\/style>/g, "").replace(/<[^>]*>/g, " ");
    expect(html).not.toMatch(/<select/i);
    expect(html.replace(/(^|[^\d.])1px/g, "")).not.toMatch(/\d(\.\d+)?px/);
    expect(text).not.toMatch(/\d\s?h\b/);
    expect(text).not.toMatch(/lohn|Abwesenheit|€/i);
  });
  it("fiche docs/schalter : Profil, Rückweg, Empfehlung: an, Lohn/Projekte manuell", () => {
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-ecran-zeit-schnitt-1219.md"), "utf8");
    for (const t of ["concept:v2_ecran_zeit_schnitt_1219", "**Profil**", "Rückweg", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(t);
  });
});
