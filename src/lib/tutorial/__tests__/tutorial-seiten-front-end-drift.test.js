// ============================================================
//  TUTORIAL INTÉGRÉ · LA VISITE FACE AUX REFONTES DE L'ÉCRAN ET AUX
//  NOUVELLES VERSIONS. (05.11.2026 ; demande du propriétaire : « le tutoriel
//  doit faire attention aux updates de front end en cours ».)
//
//  L'écran est refait en continu (têtes de module, Wochenplan, balayages CSS)
//  et chaque version se recharge seule. CE BANC TIENT :
//   ① LA DÉRIVE : chaque `data-anker` qu'une visite écrite cite existe encore
//     quelque part dans src (lu comme du texte, comme code-anker-register) ;
//     une refonte qui en retire un est SIGNALÉE (liste), sans bloquer ;
//   ② LES TEXTES : chaque étape écrite a sa phrase, en allemand ;
//   ③ À L'EXÉCUTION : une étape dont la zone manque se saute ; une visite
//     écrite qui a moins de trois zones visibles se complète par le relevé ;
//   ④ LA MISE À JOUR ATTEND : la visite ouverte s'inscrit comme une saisie en
//     cours, et la Versionswache comme le worker passent par cette garde ;
//   ⑤ LA REPRISE : après un rechargement, une offre, une seule fois.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { SEITEN, seitenTour, gueltigerSchritt, GENERIERT_ANFANG, artSatz, ARTEN } from "../seiten.js";
import { besuchMerken, besuchVergessen, fortsetzenAngebot, fortsetzenVormerken, fortsetzenNehmen,
  FORTSETZEN_KEY, FORTSETZEN_FRIST_MS } from "../fortsetzen.js";
import { eingabeBeginnt, saisieLaeuftIrgendwo, eingabenVergessen, aktivitaetVergessen } from "../../../modules/pwa/neue-version.js";
import { ERLAUBTE_PREFIXE } from "../../../modules/diagnose/sammler.js";

const WURZEL = process.cwd();
const lesen = (rel) => fs.readFileSync(path.resolve(WURZEL, rel), "utf8");

function quellen(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : quellen(f);
    return /\.jsx?$/.test(e.name) ? [f] : [];
  });
}

function speicher(inhalt = {}) {
  const m = new Map(Object.entries(inhalt));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, m };
}

/** Une ancre est « dans le code » écrite en clair, ou par son préfixe fixe
 *  (`data-anker={"kraftstoff." + id}`), ou posée par ModulKopf/ModulBereiche
 *  (`anker="ln"` → `ln.kopf`, `ln.bereiche`). Les visites écrites ne lisent
 *  PAS le tutoriel lui-même : ses propres fichiers sont écartés. */
function ankerImCode() {
  const dateien = quellen(path.resolve(WURZEL, "src"))
    .filter((f) => !/[\\/]lib[\\/]tutorial[\\/]seiten\.js$/.test(f));
  const quelle = dateien.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const praefixe = [...quelle.matchAll(/data-anker=\{\s*[`"']([a-zA-Z0-9._-]{4,})/g)].map((m) => m[1]);
  return (a) => {
    if (quelle.includes('data-anker="' + a + '"')) return true;
    if (praefixe.some((p) => a.startsWith(p))) return true;
    const g = /^(.+)\.(kopf|bereiche)$/.exec(a);
    return !!g && new RegExp('anker[=:]\\s*\\{?\\s*"' + g[1].replace(/[.]/g, "\\.") + '"').test(quelle);
  };
}

describe("① la dérive : les ancres des visites écrites existent encore dans src", () => {
  it("les ancres disparues sont listées, sans bloquer la refonte", () => {
    const da = ankerImCode();
    const fehlend = [];
    for (const [schirm, seite] of Object.entries(SEITEN)) {
      seite.schritte.forEach((x, i) => {
        if (x.anker && !da(x.anker)) fehlend.push(schirm + " · Schritt " + (i + 1) + " · data-anker=\"" + x.anker + "\" (" + (x.wo || "") + ")");
      });
    }
    const meldung = fehlend.length
      ? "Eine Refonte hat diese Anker entfernt oder umbenannt. Den Schritt in src/lib/tutorial/seiten.js anpassen oder streichen:\n  " + fehlend.join("\n  ")
      : "";
    // NON BLOQUANT (décision du propriétaire, 05.11.2026) : la refonte du
    // front-end ne se cale pas sur les ancres du tutoriel. Une ancre disparue
    // est seulement signalée ; à l'exécution son étape se saute (③), et le
    // tutoriel est recâblé après la refonte.
    if (meldung) console.warn(meldung);
    expect(Array.isArray(fehlend)).toBe(true);
  });
  it("le banc n'est pas muet : il lit des dizaines d'ancres, et une ancre inventée échoue", () => {
    const da = ankerImCode();
    const alle = Object.values(SEITEN).flatMap((s) => s.schritte.map((x) => x.anker).filter(Boolean));
    expect(alle.length).toBeGreaterThan(30);
    expect(da("gibt-es-nicht.zone-0511")).toBe(false);
    expect(da("ln.kopf")).toBe(true);
  });
});

describe("② les textes des étapes écrites existent, en allemand", () => {
  // Des mots-outils très fréquents : au moins un allemand, aucun français ni anglais.
  const DEUTSCH = /\b(der|die|das|den|dem|des|und|oder|du|dich|dir|dein\w*|deine\w*|hier|ist|sind|mit|für|von|vom|zu|zur|zum|bis|ein\w*|oben|unten|zeigt|steht|siehst|wer|was|wie|je)\b/i;
  const FREMD = /\b(the|and|you|your|with|this|le|la|les|vous|une|pour|avec|est|et|sur)\b/i;
  it("chaque visite a un titre, chaque étape une phrase, chaque zone un nom", () => {
    const fehler = [];
    for (const [k, seite] of Object.entries(SEITEN)) {
      if (!String(seite.titel || "").trim()) fehler.push(k + " · titel");
      seite.schritte.forEach((x, i) => {
        if (String(x.satz || "").trim().length < 12) fehler.push(k + " · Schritt " + (i + 1) + " · satz");
        if (x.anker && !String(x.wo || "").trim()) fehler.push(k + " · Schritt " + (i + 1) + " · wo");
      });
      expect(seite.schritte[0].anker, k + " : la première étape dit à quoi sert l'écran").toBeNull();
    }
    expect(fehler).toEqual([]);
  });
  it("les phrases sont en allemand (et les phrases générées aussi)", () => {
    const fremd = [];
    const saetze = [...Object.entries(SEITEN).flatMap(([k, s]) => s.schritte.map((x, i) => [k + " · " + (i + 1), x.satz])),
      ["generiert · Anfang", GENERIERT_ANFANG], ...ARTEN.map((a) => ["generiert · " + a, artSatz(a)])];
    for (const [wo, satz] of saetze) {
      if (!DEUTSCH.test(satz) || FREMD.test(satz)) fremd.push(wo + " : " + satz);
    }
    expect(fremd).toEqual([]);
    // Témoin négatif : la règle sait dire non.
    expect(DEUTSCH.test("Le plan de la semaine") && !FREMD.test("Le plan de la semaine")).toBe(false);
  });
});

describe("③ à l'exécution : une zone absente se saute, une visite maigre se complète", () => {
  const schritte = [{ anker: null }, { anker: "a" }, { anker: "weg" }, { anker: "b" }, { anker: "weg2" }];
  const da = (x) => x === "a" || x === "b";
  it("gueltigerSchritt saute les zones absentes, dans les deux sens", () => {
    expect(gueltigerSchritt(schritte, 2, 1, da)).toBe(3);
    expect(gueltigerSchritt(schritte, 4, 1, da)).toBe(-1);
    expect(gueltigerSchritt(schritte, 2, -1, da)).toBe(1);
    expect(gueltigerSchritt(schritte, 1, -1, () => false)).toBe(0); // l'introduction vaut toujours
    expect(gueltigerSchritt(schritte, 3, 1, () => { throw new Error("DOM"); })).toBe(-1);
  });
  it("une visite écrite avec moins de trois zones visibles se complète par le relevé", () => {
    const funde = [{ anker: "neu.kopf", label: "Neuer Kopf", art: "kopf" }, { anker: "neu.liste", label: "Liste", art: "liste" },
      { anker: "planung.panel", label: "doppelt", art: "bereich" }];
    const t = seitenTour("master", "plan", { sichtbar: (a) => a === "planung.panel" || a === "wochenplan.raster", funde });
    expect(t.art).toBe("ergaenzt");
    expect(t.schritte.map((x) => x.anker)).toEqual([null, "planung.panel", "wochenplan.raster", "neu.kopf", "neu.liste"]);
    // Trois zones visibles ou plus : la visite écrite reste telle quelle.
    const t3 = seitenTour("master", "plan", { sichtbar: (a) => ["planung.panel", "wochenplan.raster", "wochenplan.karte"].includes(a), funde });
    expect(t3.art).toBe("geschrieben");
  });
  it("la surcouche relit le DOM à chaque mesure, observe la mise en page et respecte le mouvement réduit", () => {
    const q = lesen("src/modules/tutorial-integriert/SeitenFuehrung.jsx");
    expect(q).toMatch(/new ResizeObserver/);
    expect(q).toMatch(/new MutationObserver/);
    expect(q).toMatch(/requestAnimationFrame/);
    expect(q).toMatch(/addEventListener\("resize"/);
    expect(q).toMatch(/addEventListener\("scroll"/);
    expect(q).toMatch(/details:not\(\[open\]\)/);
    expect(q).toMatch(/visibility === "hidden"/);
    expect(q).toMatch(/gueltigerSchritt\(tour\.schritte, index \+ 1, 1, ankerSichtbar\);\s*if \(j > index\)/); // zone disparue → étape suivante
    expect(q).toMatch(/behavior: "instant"/);
    const css = lesen("src/styles/tutorialSeite.js");
    expect(css).toMatch(/prefers-reduced-motion:reduce\)\{[^\n]*\.tut-seite-halo\{transition:none\}/);
  });
});

describe("④ une mise à jour attend que la visite soit fermée", () => {
  afterEach(() => { eingabenVergessen(); aktivitaetVergessen(); });
  it("la visite s'inscrit comme une saisie en cours, et se désinscrit en fermant", () => {
    const q = lesen("src/modules/tutorial-integriert/SeitenFuehrung.jsx");
    expect(q).toMatch(/eingabeBeginnt\("tutorial\.seite"\)/);
    expect(q).toMatch(/data-tutorial-offen/);
    const frei = eingabeBeginnt("tutorial.seite");
    expect(saisieLaeuftIrgendwo(null)).toBe(true);
    frei();
    expect(saisieLaeuftIrgendwo(null)).toBe(false);
  });
  it("la Versionswache et le message « neue-version » du worker passent par cette garde", () => {
    expect(lesen("src/lib/versionsWache.js")).toMatch(/nachDerEingabe\(\(\) => saisieLaeuftIrgendwo\(\)/);
    expect(lesen("src/main.jsx")).toMatch(/nachDerEingabe\(\(\) => saisieLaeuftIrgendwo\(\), \(\) => window\.location\.reload\(\)\)/);
  });
});

describe("⑤ la reprise après un rechargement : une offre, une seule fois", () => {
  const T = 1_000_000;
  it("visite ouverte au rechargement → proposée, puis oubliée", () => {
    const l = speicher();
    expect(besuchMerken(l, { profil: "master", sicht: "plan", index: 3, offen: true, buendel: "/assets/index-A.js" }, T)).toBe(true);
    expect(fortsetzenAngebot(l, { buendel: "/assets/index-A.js" }, T + 1000)).toEqual({ profil: "master", sicht: "plan", index: 3 });
    expect(l.m.has(FORTSETZEN_KEY)).toBe(false);
    expect(fortsetzenAngebot(l, { buendel: "/assets/index-A.js" }, T + 2000)).toBeNull(); // pas de boucle
  });
  it("fermée en route : proposée seulement si une NOUVELLE version s'est chargée", () => {
    const l = speicher();
    besuchMerken(l, { profil: "lohn", sicht: "ln", index: 2, offen: false, buendel: "/assets/index-A.js" }, T);
    expect(fortsetzenAngebot(l, { buendel: "/assets/index-A.js" }, T + 1)).toBeNull();
    besuchMerken(l, { profil: "lohn", sicht: "ln", index: 2, offen: false, buendel: "/assets/index-A.js" }, T);
    expect(fortsetzenAngebot(l, { buendel: "/assets/index-B.js" }, T + 1)).toEqual({ profil: "lohn", sicht: "ln", index: 2 });
  });
  it("finie, vieille, illisible ou sans stockage → rien", () => {
    const l = speicher();
    besuchMerken(l, { profil: "master", sicht: "plan", index: 1 }, T);
    besuchVergessen(l);
    expect(fortsetzenAngebot(l, {}, T)).toBeNull();
    besuchMerken(l, { profil: "master", sicht: "plan", index: 1 }, T);
    expect(fortsetzenAngebot(l, {}, T + FORTSETZEN_FRIST_MS + 1)).toBeNull();
    expect(fortsetzenAngebot(speicher({ [FORTSETZEN_KEY]: "{kaputt" }), {}, T)).toBeNull();
    expect(fortsetzenAngebot(null, {}, T)).toBeNull();
    const zu = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("Quota"); }, removeItem: () => { throw new Error("x"); } };
    expect(besuchMerken(zu, { profil: "a", sicht: "b" })).toBe(false);
    expect(fortsetzenAngebot(zu, {}, T)).toBeNull();
  });
  it("la main passée du bouton à la surcouche ne vaut que pour CET écran, une fois", () => {
    fortsetzenVormerken("master", "plan", 4);
    expect(fortsetzenNehmen("master", "msgs")).toBeNull();
    fortsetzenVormerken("master", "plan", 4);
    expect(fortsetzenNehmen("master", "plan")).toBe(4);
    expect(fortsetzenNehmen("master", "plan")).toBeNull();
  });
  it("la clé vit sous un préfixe autorisé du diagnostic, et le bouton d'aide propose sans modal", () => {
    expect(ERLAUBTE_PREFIXE.some((p) => FORTSETZEN_KEY.startsWith(p))).toBe(true);
    const a = lesen("src/modules/tutorial-integriert/TutorialAnstoss.jsx");
    expect(a).toContain('data-anker="tutorial.anstoss-fortsetzen"');
    // rev-tutorial 3 : l'offre vit dans reprise.js ; le bouton la lit par angebotHolen().
    expect(lesen("src/modules/tutorial-integriert/reprise.js")).toMatch(/fortsetzenAngebot\(/); expect(a).toMatch(/angebotHolen\(\)/);
    expect(a).not.toMatch(/role="dialog"|onOeffnen\(sicht\);\s*\}\s*,\s*\[/);
  });
});
