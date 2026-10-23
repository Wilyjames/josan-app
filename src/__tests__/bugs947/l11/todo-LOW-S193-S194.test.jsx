// ============================================================
//  BUGS-947 / L11 · trois LOW du module todo.
//
//  S194-7 (todo/logic.js) — la clef de repli d un Vorschlag etait le RANG
//    dans le lot d anomalies. Le lot est recalcule a chaque radar : des que
//    l anomalie qui precede est resolue, les suivantes reculent d un cran, la
//    clef change, l idempotence de `vorschlagUebernehmen` ne reconnait plus la
//    tache deja reprise — et la meme tache est proposee une seconde fois.
//  S193-3 (todo/components/AufgabePanel.jsx) — `befehl` et `zuweisen`
//    attrapent l erreur et ne la rendent pas : les deux boutons vidaient le
//    formulaire meme quand l ecriture avait ete refusee. Le motif ecrit a la
//    main partait avec.
//  S193-4 (meme fichier) — le defaut `now = new Date()` est une valeur NEUVE
//    a chaque rendu, et `now` est dans les deps de deux `useMemo` : les deux
//    se recalculaient a chaque frappe, dont celui qui fait un
//    `aufgabenFiltern` par interrupteur sur tout le lot.
//
//  La maison n a ni jsdom ni testing-library (banc S42, 06.09) : les deux
//  promesses d ecran se mesurent par LECTURE DE LA SOURCE et par
//  `renderToStaticMarkup`, comme le reste du lot.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { autoTodos } from "../../../modules/todo/logic.js";

const PANEL = readFileSync(path.join(process.cwd(), "src", "modules", "todo",
  "components", "AufgabePanel.jsx"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "")
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "");

// ------------------------------------------------------------
//  S194-7
// ------------------------------------------------------------
/** Deux belege SANS aucune reference (ni `id`, ni `mitarbeiter`) : c est le
 *  seul cas ou la clef de repli sert. Leur CONTENU differe. */
const beleg = (o) => ({ datum: "2026-10-12", betrag: 42.5, art: "Tankbeleg", ...o });

describe("BUGS-947 L11 · S194-7 — une clef de repli ne depend pas de ses voisines", () => {
  const schluessel = (liste) =>
    autoTodos({ belegeFehlen: liste }).filter((v) => v.vorschlagKey.startsWith("auto:beleg:"))
      .map((v) => v.vorschlagKey);

  it("la clef d une anomalie ne bouge PAS quand celle qui la precede est resolue", () => {
    const a = beleg({ art: "Tankbeleg" });
    const b = beleg({ art: "Hotelrechnung", betrag: 180 });
    const c = beleg({ art: "Materialkauf", betrag: 7.9 });
    const avant = schluessel([a, b, c]);
    const apres = schluessel([b, c]);           // `a` a ete resolu
    expect(apres[0], "la clef de `b` a recule d un cran avec le lot").toBe(avant[1]);
    expect(apres[1], "…et celle de `c` aussi").toBe(avant[2]);
  });

  it("…et elle ne depend pas non plus de l ORDRE du lot", () => {
    const a = beleg({ art: "Tankbeleg" });
    const b = beleg({ art: "Hotelrechnung", betrag: 180 });
    expect(schluessel([a, b]).slice().sort()).toEqual(schluessel([b, a]).slice().sort());
  });

  it("trois anomalies DIFFERENTES gardent trois clefs differentes", () => {
    const k = schluessel([beleg({ art: "A" }), beleg({ art: "B" }), beleg({ art: "C" })]);
    expect(new Set(k).size).toBe(3);
  });

  it("l ordre d ECRITURE des champs ne change pas la clef", () => {
    const un = autoTodos({ belegeFehlen: [{ datum: "2026-10-12", betrag: 42.5 }] });
    const deux = autoTodos({ belegeFehlen: [{ betrag: 42.5, datum: "2026-10-12" }] });
    expect(un[0].vorschlagKey).toBe(deux[0].vorschlagKey);
  });

  it("une anomalie QUI PORTE une reference garde exactement sa clef d hier", () => {
    const v = autoTodos({ belegeFehlen: [{ id: "bl-77", betrag: 9 }] });
    expect(v[0].vorschlagKey).toBe("auto:beleg:bl-77");
  });

  it("la clef de repli reste MARQUEE par le « # » — jamais confondable avec un id", () => {
    const k = schluessel([beleg({})]);
    expect(k[0].startsWith("auto:beleg:#")).toBe(true);
  });

  it("un objet SANS aucun champ renseigne retombe sur le rang (cas declare ②)", () => {
    // Sans contenu, l empreinte serait commune a toutes ses soeurs : ce serait
    // le defaut du 02.09 (« une anomalie sans identifiant absorbe toutes ses
    // soeurs »). Pour celui-la, et pour lui seul, le rang reste le repli.
    const k = schluessel([{}, { id: null, betrag: "" }, { tags: [] }]);
    expect(new Set(k).size, "les trois vides se sont absorbees").toBe(3);
    expect(k).toEqual(["auto:beleg:#0", "auto:beleg:#1", "auto:beleg:#2"]);
  });

  it("les six familles d anomalies tiennent la meme regle", () => {
    const inhalt = { datum: "2026-10-12", betrag: 42.5 };
    const lots = {
      lnOffen: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
      belegeFehlen: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
      dokAblauf: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
      rechnungOffen: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
      anfrageOffen: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
      kostenAnomalie: [{ ...inhalt }, { ...inhalt, betrag: 1 }],
    };
    const alle = autoTodos(lots);
    const repli = alle.map((v) => v.vorschlagKey).filter((k) => k.includes("#"));
    expect(repli.length, "chaque famille doit produire ses deux replis").toBe(12);
    for (const k of repli) expect(k, "un rang s est glisse dans une clef").not.toMatch(/#\d+$/);
    // Et ces douze clefs ne bougent pas quand la premiere de chaque lot part.
    const sans = autoTodos(Object.fromEntries(
      Object.entries(lots).map(([k, v]) => [k, v.slice(1)])));
    for (const v of sans) {
      if (!v.vorschlagKey.includes("#")) continue;
      expect(repli, `${v.vorschlagKey} est une clef neuve`).toContain(v.vorschlagKey);
    }
  });
});

// ------------------------------------------------------------
//  S193-3
// ------------------------------------------------------------
/** Le corps d un `useCallback` nomme, commentaires retires. */
const geste = (name) => {
  const a = PANEL.indexOf(`const ${name} = useCallback(async (`);
  if (a < 0) return "";
  const b = PANEL.indexOf("}, [", a);
  return PANEL.slice(a, b > a ? b : PANEL.length);
};

describe("BUGS-947 L11 · S193-3 — le formulaire ne se vide pas sur un refus", () => {
  it("le decoupage de la source est valide (sinon ce qui suit ne mesure rien)", () => {
    expect(geste("befehl").length).toBeGreaterThan(200);
    expect(geste("zuweisen").length).toBeGreaterThan(200);
  });

  it("`befehl` rend VRAI sur le chemin ecrit et FAUX sur chacun des refus", () => {
    const corps = geste("befehl");
    expect(corps, "le succes ne se declare pas").toContain("return true;");
    expect((corps.match(/return false;/g) || []).length,
      "trois sorties doivent dire faux : pas de tache, porte absente, erreur").toBe(3);
    expect(corps, "une sortie muette subsiste").not.toMatch(/return;\s/);
  });

  it("`zuweisen` tient la meme regle", () => {
    const corps = geste("zuweisen");
    expect(corps).toContain("return true;");
    expect((corps.match(/return false;/g) || []).length).toBe(3);
    expect(corps).not.toMatch(/return;\s/);
  });

  it("aucun bouton ne vide le formulaire sans avoir lu le verdict", () => {
    // La forme fautive : `await onBefehl(...); setOffen("")` a la suite, sans
    // condition. On la cherche telle quelle, commentaires deja retires.
    expect(PANEL, "un bouton vide encore le formulaire sans condition")
      .not.toMatch(/await on(Befehl|Zuweisen)\([^)]*\);\s*set(Offen|Ziel|Eingabe)/);
  });

  it("…et les deux la lisent bien : `if (!await on…) return;`", () => {
    expect(PANEL).toMatch(/if \(!await onBefehl\(b, eingabe\)\) return;/);
    expect(PANEL).toMatch(/if \(!await onZuweisen\(ziel\)\) return;/);
  });
});

// ------------------------------------------------------------
//  S193-4
// ------------------------------------------------------------
describe("BUGS-947 L11 · S193-4 — l instant du panneau est STABLE sur un rendu", () => {
  it("le defaut `new Date()` n est plus dans la signature", () => {
    expect(PANEL, "la signature fabrique encore une date neuve par rendu")
      .not.toMatch(/now = new Date\(\),/);
    expect(PANEL).toMatch(/now = undefined,/);
  });

  it("il est pris UNE fois, dans un memo qui ne depend que de `now`", () => {
    expect(PANEL).toMatch(/const jetzt = useMemo\(\(\) => now \|\| new Date\(\), \[now\]\);/);
  });

  it("et c est `jetzt`, pas `now`, qui entre dans les deps des deux memos", () => {
    const memos = PANEL.slice(PANEL.indexOf("const sichtbar = useMemo"),
      PANEL.indexOf("const aktuell ="));
    expect(memos).toContain("[alle, wahl, suche, profil, kontoId, jetzt]");
    expect(memos).toContain("[alle, profil, kontoId, jetzt]");
    expect(memos, "`now` est reste dans une liste de deps").not.toMatch(/,\s*now\]/);
  });

  it("les deux enfants qui lisent l instant recoivent le meme", () => {
    expect(PANEL).toContain("now={jetzt}");
    expect(PANEL, "un enfant lit encore la valeur instable").not.toContain("now={now}");
  });
});
