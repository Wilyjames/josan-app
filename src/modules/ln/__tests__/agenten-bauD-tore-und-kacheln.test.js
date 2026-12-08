// ============================================================
//  BAU-D · 04.09.2026 — LA GARDE DANS LA PORTE, ET LA TUILE QUI S'OUVRE.
//
//  ① RÈGLE (1) + audit § E, point 1 : `tankbelegAufheben` et `rechnungAufheben`
//     de `ln/hooks.js` sont exposées par CINQ écrans (LnManagementView:1234 et
//     :1273, LeitstandZuordnung:151, BaustellenPostfach:673 et :663,
//     RechnungAbgleich:361 et :392) — relevés A1-31, A1-32, A1-33, A2-12,
//     A2-13. Poser la question dans chaque composant, c'est cinq occasions de
//     l'oublier ; la poser dans la porte les couvre tous, y compris le
//     prochain écran qui appellera ces hooks.
//
//     Ce banc TIENT ce choix : il exige la boîte DANS le hook, et il exige
//     que les composants continuent d'appeler le hook (et non le dépôt
//     directement, ce qui contournerait la garde).
//
//  ② RÈGLE (2) : « si c'est cliquable, ouvrable ». Les cartes de LN déposés du
//     LnPruefPanel (audit C-3) résumaient un objet sans aucune porte, alors
//     que le geste d'ouverture existait vingt lignes plus haut dans le MÊME
//     fichier. Recopie, pas conception.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisNaechsteFunktion } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Le chemin part du FICHIER : `process` n'existe pas dans le lint du dépôt.
const MODULES = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(MODULES, p), "utf8");
const HOOKS = lies("ln/hooks.js");
const PANEL = lies("ln/components/LnPruefPanel.jsx");
const MGMT = lies("ln/components/LnManagementView.jsx");
const ABGLEICH = lies("ln/components/RechnungAbgleich.jsx");

describe("§E-1 · tankbelegAufheben — la question vit dans la porte", () => {
  it("`frage` est importé dans le hook", () => {
    expect(HOOKS).toContain('import { frage } from "../../lib/frage.js";');
  });

  it("la boîte précède `lnManagementRepository.tankbelegAufheben`", () => {
    const i = HOOKS.indexOf("const tankbelegAufheben = async (b) => {");
    expect(i).toBeGreaterThan(0);
    const boite = HOOKS.indexOf("await frage({", i);
    const porte = HOOKS.indexOf("lnManagementRepository.tankbelegAufheben({", i);
    expect(boite).toBeGreaterThan(0);
    expect(boite).toBeLessThan(porte);
    expect(HOOKS.slice(boite, porte)).toContain("if (!ja || !ja.ok) return;");
  });

  it("elle nomme la Baustelle et dit ce qui sort de son décompte", () => {
    const i = HOOKS.indexOf("const tankbelegAufheben = async (b) => {");
    const bloc = HOOKS.slice(i, HOOKS.indexOf("if (!ja || !ja.ok) return;", i));
    expect(bloc).toContain("b.baustelle");
    expect(bloc).toContain("verschwinden aus ihrer Auswertung");
    expect(bloc).toContain("gefahr: true");
  });

  it("PAS de mot d'irréversibilité : le Beleg survit et se réattribue", () => {
    const i = HOOKS.indexOf("const tankbelegAufheben = async (b) => {");
    const bloc = HOOKS.slice(i, HOOKS.indexOf("if (!ja || !ja.ok) return;", i));
    expect(bloc).not.toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
    expect(bloc, "et la boîte doit DIRE que le Beleg reste").toContain("bleibt erhalten");
  });
});

describe("§E-1 · rechnungAufheben — même porte, même garde", () => {
  it("la boîte précède l'effacement des coches RE et l'appel au dépôt", () => {
    const i = HOOKS.indexOf("const rechnungAufheben = async (e) => {");
    expect(i).toBeGreaterThan(0);
    const boite = HOOKS.indexOf("await frage({", i);
    // M3 AUDIT C11 (08.12.2026) — motif : l'effacement des coches RE passe par l'écriture ATTENDUE rechnungImPlanSetzen ;
    // la règle (la boîte avant les coches et avant le dépôt) reste entière.
    const setz = HOOKS.indexOf('rechnungImPlanSetzen(e, "", false)', i);
    const porte = HOOKS.indexOf("rechnungRepository.aufheben({", i);
    expect(boite).toBeGreaterThan(0);
    expect(boite, "les coches RE partent AVANT le dépôt : la garde passe avant les deux")
      .toBeLessThan(setz);
    expect(boite).toBeLessThan(porte);
    expect(HOOKS.slice(boite, setz)).toContain("if (!ja || !ja.ok) return;");
  });

  it("elle nomme la Baustelle, la Rechnung, et l'effet sur l'Erlös", () => {
    const i = HOOKS.indexOf("const rechnungAufheben = async (e) => {");
    const bloc = HOOKS.slice(i, HOOKS.indexOf("if (!ja || !ja.ok) return;", i));
    expect(bloc).toContain("e.title");
    expect(bloc).toContain("e.rechnr");
    expect(bloc).toContain("RE-Häkchen");
    expect(bloc).toContain("gefahr: true");
  });
});

describe("§E-1 · les écrans passent toujours PAR le hook — la garde n'est pas contournée", () => {
  it("LnManagementView appelle `mgmt.tankbelegAufheben`, pas le dépôt", () => {
    expect(MGMT).toContain("tankbelegAufheben");
    expect(MGMT, "un appel direct au dépôt sauterait par-dessus la boîte")
      .not.toContain("lnManagementRepository.tankbelegAufheben(");
  });

  it("RechnungAbgleich passe par `rechnungAufheben` du hook", () => {
    expect(ABGLEICH).toContain("rechnungAufheben");
    expect(ABGLEICH).not.toContain("rechnungRepository.aufheben(");
  });
});

describe("C-3 · RÈGLE (2) — la carte d'un LN déposé s'ouvre", () => {
  it("elle utilise la forme unique de la maison (`klickbar`), pas un onClick nu", () => {
    expect(PANEL).toContain('import { klickbar } from "../../koordination/logic.js";');
    expect(PANEL).toContain("klickbar(() => onOeffnen(e))");
  });

  it("la classe `klickbar` accompagne le geste — le curseur et le focus se voient", () => {
    expect(PANEL).toContain('(onOeffnen ? " klickbar" : "")');
  });

  it("`klickbar` donne bien role=button, tabIndex et Enter/Espace", () => {
    const LOGIC = lies("koordination/logic.js");
    const i = LOGIC.indexOf("export function klickbar(");
    const bloc = bisNaechsteFunktion(LOGIC, i);
    expect(bloc).toContain('role: "button"');
    expect(bloc).toContain("tabIndex: 0");
    expect(bloc).toContain('e.key === "Enter"');
    expect(bloc).toContain('e.key === " "');
  });

  it("la tuile prioritaire s'ouvre aussi, et son bouton interne coupe la propagation", () => {
    expect(PANEL).toContain("klickbar(() => onOeffnen(f.e))");
    expect(PANEL, "sans stopPropagation, un clic sur « öffnen » ouvrirait deux fois")
      .toContain("onClick={(ev) => { ev.stopPropagation(); onOeffnen(f.e); }}");
  });

  it("sans `onOeffnen`, rien ne prétend s'ouvrir — pas de tuile-bouton morte", () => {
    expect(PANEL).toContain("...(onOeffnen ? klickbar(() => onOeffnen(e)) : {})");
  });
});
