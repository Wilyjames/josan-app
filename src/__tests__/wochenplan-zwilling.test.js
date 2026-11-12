// ============================================================
//  16.10.2026 · ORDRE DE LE PROPRIÉTAIRE — LE ZWILLING DU KASTEN.
//  « le einsatzleiter veut pouvoir avoir un bouton de reprogrammation, un
//  zwilling, mais juste pour un baustelle precis soit pour un
//  baustellenkasten d'un jour ».
//
//  Ce banc garde la CHAÎNE, par propriétés (jamais un numéro de ligne) :
//  le bouton de la ligne et celui du jour existent et appellent la porte ;
//  l'hôte enregistre la porte que le panneau expose ; et le panneau joue le
//  MÊME brouillon (« Woche vorschlagen ») sur le périmètre demandé —
//  une Baustelle (sa ligne, Spuren comprises) ou un seul jour d'un Kasten.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende, koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const PANEL = readFileSync(new URL("../modules/einsatzsteuerung/components/PlanungsPanel.jsx", import.meta.url), "utf8");

describe("le Zwilling du Kasten (ordre de le propriétaire, 16.10.2026)", () => {
  it("① la ligne de la Baustelle porte son bouton, et il appelle la porte sans jour", () => {
    const i = APP.indexOf('data-anker="wochenplan.zwilling"');
    expect(i, "le bouton de la ligne a disparu").toBeGreaterThan(0);
    expect(bisElementende(APP, i)).toMatch(/onZwilling\(L\.kopf\.bi,null\)/);
  });

  it("② la carte du jour porte son bouton, et il appelle la porte avec SON jour", () => {
    const i = APP.indexOf('data-anker="wochenplan.zwilling-tag"');
    expect(i, "le bouton du jour a disparu").toBeGreaterThan(0);
    expect(bisElementende(APP, i)).toMatch(/onZwilling\(c\.bi,d\)/);
  });

  it("③ l'hôte relie le clic à la porte que le panneau enregistre", () => {
    expect(APP).toMatch(/const zwillingRef=useRef\(null\)/);
    expect(APP).toMatch(/onZwillingBereit=\{\(tor\)=>\{zwillingRef\.current=tor;\}\}/);
    expect(APP, "la grille recoit LA porte de l'hote").toContain("onZwilling={nurLesen?null:zwillingAuftrag}");
    const i = APP.indexOf("const zwillingAuftrag=(bi,d,aktion)=>");
    expect(i, "la porte unique du Zwilling a disparu").toBeGreaterThan(0);
    expect(koerperAb(APP, i)).toMatch(/zwillingRef\.current/);
    // 16.10 : « je ne vois pas mon bouton » — le Kasten ouvert porte le mot,
    // sur son en-tete et sur chaque jour, par la MEME porte.
    expect(APP).toContain('data-anker="kasten.zwilling"');
    expect(APP).toContain('data-anker="kasten.tag-zwilling"');
  });

  it("④ le panneau joue le MÊME brouillon sur le périmètre demandé : le jour seul, ou la ligne entière", () => {
    const i = PANEL.indexOf("onZwillingBereit((o) =>");
    expect(i, "la porte du panneau a disparu").toBeGreaterThan(0);
    const corps = koerperAb(PANEL, i);
    expect(corps).toMatch(/art: "schicht", tage: \[o\.d\], kaesten: \[o\.bi\]/);
    expect(corps).toMatch(/art: "baustelle", kaesten: linieVon\(o\.bi\)/);
  });

  it("⑥ LA BULLE : pendant le Zwilling, un avis né pour une case de la bulle ne part pas", () => {
    const i = APP.indexOf("const bl=zwillingBlase;const z=n&&n.ziel;");
    expect(i, "la porte des avis a perdu sa bulle").toBeGreaterThan(0);
    const corps = APP.slice(i, APP.indexOf("Promise.resolve(false)", i) + 22);
    expect(corps).toMatch(/bl\.kaesten\.includes\(z\.block\)/);
    expect(corps).toMatch(/return Promise\.resolve\(false\)/);
  });

  it("⑦ « Zwilling fertig » : le DIFF décide — seuls ceux dont une case a changé sont prévenus", () => {
    const i = APP.indexOf("const zwillingFertig=()=>");
    expect(i, "la clôture de la bulle a disparu").toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    // 27.10.2026 R3.3 (Befund Koordinator/Agent D) : le diff vit dans
    // `zwillingNeuBestaetigen` (einsatzsteuerung/personen.js) ; il ne prévient
    // plus la personne RETIRÉE de la case (elle n'a plus rien à reconfirmer).
    expect(corps, "le diff compare la photo d'armement à l'état présent").toMatch(/zwillingNeuBestaetigen\(bl\.seit,jetzt\)/);
    expect(readFileSync(new URL("../modules/einsatzsteuerung/personen.js", import.meta.url), "utf8")).toMatch(/JSON\.stringify\(av\) === JSON\.stringify\(ap\)/);
    expect(corps, "l'avis part par personne CHANGÉE, jamais à tous").toMatch(/betroffen\.forEach/);
    expect(corps).toMatch(/schichtAenderungNotif/);
    expect(corps, "rien de changé : personne n'est prévenu").toMatch(/nichts geändert, niemand benachrichtigt/);
  });

  it("⑧ la bande dit la bulle et offre sa clôture", () => {
    expect(APP).toContain('data-anker="wochenplan.zwilling-aktiv"');
    const i = APP.indexOf('data-anker="wochenplan.zwilling-fertig"');
    expect(i).toBeGreaterThan(0);
    expect(bisElementende(APP, i)).toMatch(/onZwilling\(L\.kopf\.bi,null,"fertig"\)/);
  });

  it("⑤ rien ne s'écrit sans le oui : la porte ne fait que proposer (vorschlagen), jamais poser", () => {
    const i = PANEL.indexOf("onZwillingBereit((o) =>");
    const corps = koerperAb(PANEL, i);
    expect(corps).not.toMatch(/onUebernehmen|setP\(|mut\(/);
  });
});
