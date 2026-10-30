// ============================================================
//  AUDIT 18/02 · K3-FIX-ABWESENHEIT-REST (30.10.2026).
//
//  18-K1 · Dans le compte de congés, la colonne « Übertrag verfällt » devenait
//          en édition un champ ANNÉE (`entwurf.jahr`) sans le dire : qui
//          attendait une date changeait l'année du compte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const VERW = lies("../../verwaltung/components/VerwaltungBereich.jsx");

describe("18-K1 · le champ de l'année du compte dit son nom", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.jahr}")) || "";

  it("la cellule d'édition s'appelle « Kontojahr », pas « Übertrag verfällt »", () => {
    expect(zeile).toMatch(/data-lbl=\{tt\("Kontojahr"\)\}/);
    expect(zeile).toMatch(/aria-label=\{tt\("Kontojahr"\)\}/);
    expect(zeile).not.toMatch(/data-lbl=\{tt\("Übertrag verfällt"\)\}/);
  });

  it("à côté du champ, la date de déchéance qui découle de l'année saisie", () => {
    expect(zeile).toMatch(/uebertragVerfaelltAm\(entwurf\.jahr/);
  });
});

// ============================================================
//  02-M5 · L'Antrag « Gespräch » ne sonnait qu'à la Verwaltung (repli), alors
//          que décident Chefin, Teamleiter et Master (ENTSCHEID_RECHT.gespraech).
//  02-M6 · Le dépôt d'un Antrag appelait `sende` une fois PAR destinataire :
//          quatre lectures et quatre écritures de `state:notifv2` pour un
//          Urlaubsantrag. `sendeAlle` lit une fois et écrit une fois.
// ============================================================
const APP = lies("../../../legacy/App.jsx");

describe("02-M5 · le « Gespräch » sonne chez qui décide", () => {
  const ziele = (APP.match(/const ANTRAG_ZIELE=\{[\s\S]*?\};/) || [""])[0];
  it("ANTRAG_ZIELE a une entrée `gespraech` : Teamleiter et Chefin", () => {
    expect(ziele).toMatch(/gespraech:\["dispo:teamleiter","dispo:chefin"\]/);
  });
  it("ces destinataires décident bien du « Gespräch » par défaut", async () => {
    const { kannBearbeiten } = await import("../../antraege/logic.js");
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(true);
    expect(kannBearbeiten("chefin", "gespraech")).toBe(true);
  });
});

describe("02-M6 · un dépôt, une lecture, une écriture de la cloche", () => {
  const i = APP.indexOf("for(const[i,an]of(ANTRAG_ZIELE[typ]");
  const bloc = APP.slice(i - 40, i + 900);
  it("les cloches partent en UN lot par `sendeAlle`", () => {
    expect(bloc).toMatch(/notificationsRepository\.sendeAlle\(glocken\)/);
    expect(bloc).not.toMatch(/notificationsRepository\.sende\(\{/);
  });
  it("chaque cloche garde son id, son type et sa cible", () => {
    expect(bloc).toMatch(/glocken\.push\(\{/);
    expect(bloc).toMatch(/id:"antrag:"\+antragId\+\(i\?":"\+an\.split\(":"\)\[1\]:""\)/);
    expect(bloc).toMatch(/typ:"antrag_neu"/);
  });
});

// ============================================================
//  18-M5 · « Genommen » se réécrit à la main à côté du registre
//          `gebuchteAntraege`. Le remplacer par une écriture de correction
//          (± jours, motif) change le format du compte : FRAGE au Inhaber.
//          Ce qui se fait sans rien réécrire : en édition, le champ dit ce que
//          le REGISTRE compte pour l'année du compte, et l'écart se voit.
// ============================================================
describe("18-M5 · le champ « Genommen » montre le registre à côté", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.genommen}")) || "";
  it("le registre de l'année du compte est lu par `gebuchteUrlaubstage`", () => {
    expect(VERW).toMatch(/gebuchteUrlaubstage,/);
    expect(zeile).toMatch(/gebuchteUrlaubstage\(vw\.urlaubKonto\[m\.id\]\)\.filter\(\(t\) => t\.startsWith\(String\(entwurf\.jahr\)\)\)\.length/);
  });
  it("un écart entre saisie et registre est NOMMÉ, pas caché", () => {
    expect(zeile).toMatch(/laut Register/);
    expect(zeile).toMatch(/abw-quelle|hint/);
  });
});

// ============================================================
//  18-K4 · La déchéance du report (01.04) ne se bookait — marque et ligne de
//          Verlauf — qu'à l'ouverture de l'écran « Urlaub ». Une sentinelle de
//          la coquille Dispo la pose dès que le cache Verwaltung est lu
//          (même requête TanStack que les autres écrans : aucune lecture de
//          plus). Une année qu'un humain vient de démentir (marque vue puis
//          retirée) n'est pas rebookée dans la session.
// ============================================================
describe("18-K4 · la déchéance du report se booke sans écran ouvert", () => {
  it("la règle pure : après le 01.04, sans marque, jamais vue → booker", async () => {
    const { verfallJetztBuchen } = await import("../../verwaltung/uebertragVerfall.js");
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-03-31", marken: {}, gesehen: false })).toBe(false);
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-01", marken: {}, gesehen: false })).toBe(true);
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-02", marken: { 2027: "x" }, gesehen: true })).toBe(false);
    // démentie dans la session : vue, puis retirée → on ne rebooke pas
    expect(verfallJetztBuchen({ jahr: 2027, heuteIso: "2027-04-02", marken: {}, gesehen: true })).toBe(false);
  });

  it("les concernés : report > 0 et plus valable", async () => {
    const { verfallBetroffene } = await import("../../verwaltung/uebertragVerfall.js");
    const ma = [{ id: "a", name: "MA A" }, { id: "b", name: "MA B" }, { id: "c", name: "MA C" }];
    const konten = { a: { uebertrag: 3, jahr: 2027 }, b: { uebertrag: 0, jahr: 2027 }, c: { uebertrag: 2, jahr: 2028 } };
    expect(verfallBetroffene(ma, konten, new Date("2027-04-02T10:00:00"))).toEqual(["MA A (3)"]);
  });

  it("la sentinelle est montée dans la coquille, sur la ligne de celle des AU (lignes neutres)", () => {
    expect(APP).toMatch(/<AbwesenheitWaechter [^\n]*\/><UebertragVerfallWaechter mitarbeiter=\{data\.stammdaten\.mitarbeiter\}\/>/);
    expect(APP.split("\n")).toHaveLength(22521);
  });
});

// ============================================================
//  18-K5 · Le code dit « gilt bis 31.03. » (`uebertragVerfaelltAm` → 01.04),
//          des commentaires disaient encore « 30 MARS ».
// ============================================================
describe("18-K5 · les commentaires disent la date de la règle", () => {
  const LOGIC = lies("../../verwaltung/logic.js");
  const REPO = lies("../../verwaltung/repository.js");
  it("la doc de `uebertragVerfaelltAm` dit 01.04 / 31.03, plus « 30 MARS »", () => {
    const i = LOGIC.indexOf("export function uebertragVerfaelltAm");
    const doc = LOGIC.slice(LOGIC.lastIndexOf("/**", i), i);
    expect(doc).not.toMatch(/30 MARS|30 mars|jusqu'au 29/);
    expect(doc).toMatch(/01\.04/);
    expect(doc).toMatch(/31\.03/);
  });
  it("aucune phrase « mort au 30.03 » ne survit dans la logique", () => {
    expect(LOGIC).not.toMatch(/mort (du report )?au 30\.03/);
  });
  it("la porte `uebertragVerfallBuchen` documente le 01.04", () => {
    const i = REPO.indexOf("async uebertragVerfallBuchen(");
    expect(REPO.slice(i - 400, i)).toMatch(/remise à zéro du reliquat au 01\.04/);
  });
  it("le commentaire du n°132 dans App.jsx cite la règle actuelle", () => {
    expect(APP).toMatch(/uebertragGueltig → now < `\$\{jahr\}-04-01T00:00:00`/);
  });
});

// ============================================================
//  18-K4, AUSKUNFT ZUM EGRESS (Prüfer W1A, #36 6527606868) — la sentinelle
//  n'ajoute AUCUNE lecture : `Dispo` appelle déjà `useVerwaltung()` sans
//  condition, en tête de son corps (`vwAssistent`, puis `vwSchale`), sur la
//  même clé TanStack ["verwaltung","uebersicht"]. La sentinelle est montée
//  DANS `Dispo` : elle lit le cache que la coquille a déjà demandé.
// ============================================================
describe("18-K4 · la sentinelle lit le cache que Dispo charge déjà", () => {
  const debut = APP.indexOf("\nfunction Dispo(props){");
  const fin = APP.indexOf("\nfunction ", debut + 10);
  const dispo = APP.slice(debut, fin);
  const HOOKS = lies("../../verwaltung/hooks.js");
  const WAECHTER = lies("../../verwaltung/components/UebertragVerfallWaechter.jsx");

  it("Dispo appelle `useVerwaltung()` sans condition, au niveau de son corps", () => {
    expect(debut).toBeGreaterThan(0);
    expect(dispo).toMatch(/\n {2}const vwAssistent=useVerwaltung\(\);/);
    expect(dispo).toMatch(/\n {2}const vwSchale=useVerwaltung\(\);/);
  });
  it("la sentinelle est montée DANS Dispo", () => {
    expect(dispo).toMatch(/<UebertragVerfallWaechter mitarbeiter=\{data\.stammdaten\.mitarbeiter\}\/>/);
  });
  it("même hook, même clé : aucune requête de plus", () => {
    expect(WAECHTER).toMatch(/const vw = useVerwaltung\(\);/);
    expect(HOOKS).toMatch(/queryKey: \["verwaltung", "uebersicht"\]/);
    expect((WAECHTER.match(/useQuery|sGet\(|uebersicht\(/g) || [])).toHaveLength(0);
  });
});
