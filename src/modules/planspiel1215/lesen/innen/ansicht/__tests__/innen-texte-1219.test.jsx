// ============================================================
//  PLANSPIEL-2 · 19.12 — TEXTE DES INTÉRIEURS (relevé PLANSPIEL-3 LIVRAISON §B ; ordre COORD) sous fix:planspiel_texte_1219 :
//  « läuft im Code » / « noch nicht programmiert » (zwilling.js) → « in Betrieb » / « geplant » ; un lien vers un intérieur
//  « Kraftstoff (Innen) » → le nom du domaine « Kraftstoff », domaine inconnu → pas de lien. AUS = l'octet d'hier.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht, { zielName } from "../InnenAnsicht.jsx";
import { lesenInnenZwilling, FAMILIEN } from "../../zwilling.js";
import { FIX_PLANSPIEL_TEXTE_SCHALTER, innenTexteAn, zustandKlar, ZUSTAND_KLAR, nichtGelesenKlar, NICHT_GELESEN_OHNE_WORT } from "../../../../../../lib/fixPlanspielInnenTexte1219.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const an = () => schalterLeserSetzen(() => ({ [FIX_PLANSPIEL_TEXTE_SCHALTER]: "an" }));
const zw = (f) => lesenInnenZwilling({ profilNamen: {} }, { profil: "chefin", heute: "2026-12-18", rechte: ["lage"], ziel: f });
const html = (innen) => renderToStaticMarkup(h(InnenAnsicht, { innen, onZiel: () => {} }));
// l'ÉTIQUETTE d'état (span.pi-zustand) et les liens ; « noch nicht programmiert » peut aussi être une phrase de la fiche (contenu lu) : seule l'étiquette compte
const CHANTIER = /läuft im Code|\(Innen\)|class="pi-zustand"[^>]*><span aria-hidden="true">[^<]*<\/span>noch nicht programmiert</;

describe("fix:planspiel_texte_1219 · textes des intérieurs", () => {
  it("la clé : « an » ou « ein » (comme la ville) ; absente, autre valeur ou carte illisible → AUS", () => {
    expect(FIX_PLANSPIEL_TEXTE_SCHALTER).toBe("fix:planspiel_texte_1219");
    expect(innenTexteAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FIX_PLANSPIEL_TEXTE_SCHALTER]: "ja" })); expect(innenTexteAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(innenTexteAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FIX_PLANSPIEL_TEXTE_SCHALTER]: "ein" })); expect(innenTexteAn()).toBe(true);   // comme la partie ville (p1b-app.js#TEXT_FIX)
    an(); expect(innenTexteAn()).toBe(true);
  });

  it("AUS = hier : les textes de chantier sont rendus tels quels (aucun texte changé)", () => {
    expect(zustandKlar("läuft im Code")).toBe("läuft im Code");
    expect(zielName({ objekte: [] }, "innen:kraftstoff")).toBe("Kraftstoff (Innen)");
    let gesehen = false;
    for (const f of Object.keys(FAMILIEN)) { const s = html(zw(f)); if (CHANTIER.test(s)) gesehen = true; }
    expect(gesehen).toBe(true);   // le relevé de PLANSPIEL-3 : ces textes étaient bien à l'écran
  });

  it("AN : aucun texte de chantier dans les intérieurs du Zwilling ; le vrai nom, sinon rien", () => {
    an();
    expect(zustandKlar("läuft im Code")).toBe(ZUSTAND_KLAR["läuft im Code"]);
    expect(zustandKlar("noch nicht programmiert")).toBe("geplant");
    expect(zustandKlar("offen")).toBe("offen");
    expect(zielName({ objekte: [] }, "innen:kraftstoff")).toBe("Kraftstoff");
    expect(zielName({ objekte: [] }, "innen:gibtesnicht")).toBe("");
    let n = 0;
    for (const f of Object.keys(FAMILIEN)) { const r = zw(f); if (r.verweigert) continue; n += 1; const s = html(r); expect(s, f).not.toMatch(CHANTIER); }
    expect(n).toBeGreaterThan(0);
    // un lien vers un intérieur inconnu n'est pas rendu (ni bouton, ni texte)
    const I = { domaene: "zwilling", titel: "T", objekte: [{ id: "element:x", art: "element", titel: "X", innen: "gibtesnicht" }], links: [{ von: "element:x", nach: "innen:gibtesnicht", art: "innen" }], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] };
    expect(html(I)).not.toContain("gibtesnicht");
  });
  it("AN : aucun lien vide (span ni button .pi-link sans texte) ; AUS = hier (SELBST 10:33Z : garde restée dans le commentaire)", () => {
    const VIDE = /<(span|button)\b[^>]*class="pi-link"[^>]*>\s*<\/\1>/;
    const I = { domaene: "zwilling", titel: "T", objekte: [{ id: "element:x", art: "element", titel: "X", innen: "gibtesnicht" }],
      links: [{ von: "element:x", nach: "innen:gibtesnicht", art: "innen" }, { von: "element:x", nach: "innen:kraftstoff", art: "innen" }], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] };
    const aus = html(I);
    expect(aus).toContain("gibtesnicht (Innen)");   // AUS = l'octet d'hier
    expect(aus).not.toMatch(VIDE);
    an();
    const s = html(I);
    expect(s, "lien vide").not.toMatch(VIDE);
    expect(s).toContain("Kraftstoff");   // le lien qui a un nom reste
    for (const f of Object.keys(FAMILIEN)) { const r = zw(f); if (r.verweigert) continue; expect(html(r), f).not.toMatch(VIDE); }
  });
  it("sources non lues : un mot allemand connu reste ; une clé sans mot → AN « Eine weitere Quelle », AUS tel quel (VERDICTS-CLES 09:05)", () => {
    const I = { domaene: "zwilling", titel: "T", objekte: [], links: [], ablaeufe: [], signale: [], gesten: [],
      nichtGelesen: [{ id: "uebersicht" }, { id: "zzz" }, { id: "woche", text: "KW 51: keine Woche im Plan angelegt." }] };
    const aus = html(I);
    expect(aus).toContain("Übersicht: nicht gelesen.");   // QUELLE-WORT (rendu, sans clé)
    expect(aus).toContain("zzz: nicht gelesen.");         // AUS = hier, à l'octet
    expect(nichtGelesenKlar("zzz: nicht gelesen.", "zzz")).toBe("zzz: nicht gelesen.");
    an();
    const s = html(I);
    expect(s).toContain("Übersicht: nicht gelesen.");
    expect(s).toContain("KW 51: keine Woche im Plan angelegt.");
    expect(s).not.toContain("zzz");
    expect(s).toContain(NICHT_GELESEN_OHNE_WORT);
    expect(nichtGelesenKlar("Übersicht: nicht gelesen.", "uebersicht")).toBe("Übersicht: nicht gelesen.");
    expect(nichtGelesenKlar("", "")).toBe("");
  });
});
