// ============================================================
//  LAUF 4 · K9 · LA LOI DES COMMANDES SANS QUESTION (Wortlaut 540, Wortlaut 541).
//
//  LA LISTE NOIRE PAR VERBE LAISSE PASSER `aufgabe-panel-pruefen`, et ce banc
//  commence par le montrer : « pruefen » n'est pas dans les dix-huit verbes
//  qui agissent, et ne devrait pas y être, parce que « prüfen » veut dire
//  constater dans la moitié de la maison. Ce qui décide est donc le
//  COMPORTEMENT, et c'est l'app qui le déclare : `braucht` nul veut dire
//  « j'écris au premier clic, sans champ ni confirmation »
//  (src/modules/todo/aufgabe.js:390-397, AufgabePanel.jsx:248-260).
//
//  CE BANC TIENT LES TROIS CHOSES QUI PEUVENT CASSER LA LOI :
//    1. que la liste se CALCULE depuis la table de l'app (une septième
//       commande à `braucht` nul y entrerait sans qu'on touche au code) ;
//    2. que le MÉCANISME de l'écran soit encore celui qui a été mesuré (si
//       l'app ouvrait désormais une confirmation, la loi serait à refaire,
//       et c'est ici que ça rougit, pas devant Chrome) ;
//    3. que les deux moitiés tiennent : rien n'est cliqué pour ouvrir ou
//       pour prouver, et un geste qui joue vraiment une telle commande doit
//       nommer sa porte.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BLINDE_BEFEHLE, BLINDE_ANKER, TABELLEN, blinderBefehl, istBlinderAnker, blindName, blindGrund,
  mechanismusMessen, tabellenMessen, MECHANISMUS_DATEI,
} from "../../../scripts/v10/lauf4/ecran/befehle.mjs";
import { blindeSchritte, blindeLast, schreibt } from "../../../scripts/v10/lauf4/ecran/schritte.mjs";
import { voletOeffnen, istAktAnker, ZUSTAND_WOERTER, ohnePruefen, lesenPruefen, ankerSelektor, klicken } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { pruefeGesteAmSchirm, pruefeFenster } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen, rezeptFuerGeste } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { liesDrehbuch, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { FakeBrowser, neueSzene, fakeState } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BANCS = dirname(fileURLToPath(import.meta.url));


const seite = async (anker) => {
  const browser = new FakeBrowser({ szenen: { "p-rolle-teamleiter": neueSzene({ anker }) } });
  const ctx = await browser.newContext({ storageState: fakeState("p-rolle-teamleiter") });
  return await ctx.newPage();
};

const geste = (extra = {}) => ({
  id: "2026-12-10|teamleiter|x|B01", tag: "2026-12-10", uhr: "2026-12-10T09:00", quelle: "v3",
  akteur: { profil: "teamleiter", konto: "p-rolle-teamleiter" }, tor: "koordinationRepository.todoStatus",
  erwartet: { ergebnis: "ok" }, deckt: [], text: "t", lesen: [],
  rezept: { schirm: "todosall", schritte: [{ klick: "aufgabe-panel-pruefen" }] }, ...extra,
});

describe("LAUF 4 · K9 · les commandes sans question (braucht nul)", () => {
  it("① le verbe ne suffit pas, et la liste se calcule depuis la table de l'app", () => {
    // LE TROU, mesuré : `starten` est dans les dix-huit verbes, `pruefen` non.
    expect(istAktAnker("aufgabe-panel-starten")).toBe(true);
    expect(istAktAnker("aufgabe-panel-pruefen")).toBe(false);
    // et pourtant les deux écrivent au premier clic, parce que l'app le dit
    expect([...BLINDE_ANKER].sort()).toEqual(["aufgabe-panel-pruefen", "aufgabe-panel-starten"]);
    expect(istBlinderAnker("aufgabe-panel-pruefen")).toBe(true);

    // LES QUATRE SŒURS NE SONT PAS DANS LA LISTE : elles ouvrent un champ, et
    // c'est « Bestätigen » qui écrit. Rien à l'écran ne les distingue.
    for (const a of ["aufgabe-panel-zuweisen", "aufgabe-panel-blockieren", "aufgabe-panel-erledigen", "aufgabe-panel-zurueckgeben"]) {
      expect(istBlinderAnker(a), a).toBe(false);
    }
    // CALCULÉE, PAS RECOPIÉE : la liste sort de la table que l'app exporte.
    const tab = TABELLEN.find((t) => t.name === "BEFEHLE");
    expect(tab.befehle.filter((b) => b.braucht === null).map((b) => b.anker).sort())
      .toEqual([...BLINDE_ANKER].sort());
    expect(BLINDE_BEFEHLE.map((b) => b.id).sort()).toEqual(["pruefen", "starten"]);
    expect(BLINDE_BEFEHLE.every((b) => b.datei === "src/modules/todo/aufgabe.js")).toBe(true);
  });

  it("② la ressemblance ne décide de rien : une ancre voisine n'y tombe pas", () => {
    expect(istBlinderAnker("aufgabe-panel-pruefen-form")).toBe(false);
    expect(istBlinderAnker("verwaltung-dokument-pruefen")).toBe(false);
    expect(istBlinderAnker("chefin-aufgabe-pruefen")).toBe(false);
    expect(istBlinderAnker("")).toBe(false);
    expect(istBlinderAnker(null)).toBe(false);
    expect(blinderBefehl("aufgabe-panel-starten").status).toBe("in_arbeit");
    // la forme sélecteur, telle qu'un pas l'écrit parfois
    expect(istBlinderAnker('[data-anker="aufgabe-panel-pruefen"]')).toBe(true);
    expect(blindName("aufgabe-panel-pruefen")).toMatch(/« pruefen », braucht nul, src\/modules\/todo\/aufgabe\.js:390-397/);
    expect(blindGrund("aufgabe-panel-pruefen")).toMatch(/écrit au premier clic, sans champ ni confirmation à annuler/);
    expect(blindGrund("aufgabe-panel-erledigen")).toBe(null);
  });

  it("③ le mécanisme est RELU dans l'app : si l'écran change, la loi est à remesurer", () => {
    const m = mechanismusMessen();
    expect(m.gilt).toBe(true);
    expect(m.zeilen).toEqual({ offenbar: true, gesperrt: true, direkt: true });
    expect(m.fehlt).toBe(null);
    // les trois lignes, à la lettre, dans la source de l'app
    const src = readFileSync(join(RACINE, MECHANISMUS_DATEI), "utf8");
    expect(src).toContain("const offenbar = !!b.braucht;");
    expect(src).toContain("const gesperrt = !offenbar && !!grund;");
    expect(src).toContain('onBefehl(b, "");');
    // et un écran qui aurait changé de mécanique le DIT, au lieu de laisser
    // la loi s'appliquer à une app qui ne la porte plus
    const faux = mechanismusMessen({ lesen: () => "const offenbar = !!b.braucht;" });
    expect(faux.gilt).toBe(false);
    expect(faux.fehlt).toMatch(/ne porte plus gesperrt, direkt : la loi des commandes sans question est à remesurer/);
  });

  it("④ l'app ne déclare qu'UNE table de cette forme, et le jour où il y en a deux, ce banc le dit", () => {
    const t = tabellenMessen();
    expect(t.dateien).toEqual(["src/modules/todo/aufgabe.js"]);
    // L'IDENTITÉ ENTRE DEUX LECTURES DE L'APP : le balayage de `src/` trouve
    // autant de lignes `{ anker, braucht }` que la table importée porte de
    // commandes. Six au train 15, et le nombre est à l'app.
    expect(t.treffer).toHaveLength(TABELLEN.flatMap((x) => x.befehle).length);
    expect(t.unbekannt).toEqual([]);                         // aucune table que ce module ignore
  });

  it("⑤ LA LOI NÉGATIVE : rien de tout cela ne se clique pour ouvrir un volet", async () => {
    const page = await seite({ "aufgabe-panel-pruefen": [{ tag: "button" }] });
    const r = await voletOeffnen(page, { anker: "jamais-la", voletAnker: "aufgabe-panel-pruefen" }, { timeoutMs: 300 });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/aufgabe-panel-pruefen non cliqué : commande sans question/);
    expect(r.grund).toMatch(/elle écrit au premier clic/);
    expect(page.journal.some((j) => j.tat === "click")).toBe(false);          // RIEN n'a été cliqué
  });

  it("⑥ un `nav` menteur ne fait pas écrire le jeu à blanc, et le juge le nomme", () => {
    // `schreibt` décide ce que le jeu à blanc a le droit de jouer : un clic
    // marqué `nav` passe pour une navigation. Sur une commande sans question,
    // ce serait une écriture pendant une répétition qui ne doit rien toucher.
    expect(schreibt({ klick: "aufgabe-panel-zeile", nav: true })).toBe(false);
    expect(schreibt({ klick: "aufgabe-panel-pruefen", nav: true })).toBe(true);
    expect(schreibt({ warte: "aufgabe-panel-pruefen" })).toBe(false);         // attendre n'est pas cliquer
    // et le Drehbuch se fait corriger plutôt que rattraper en silence
    const f = pruefeGesteAmSchirm(geste({ rezept: { schirm: "todosall", schritte: [{ klick: "aufgabe-panel-pruefen", nav: true }] } }), {});
    expect(f.join(" | ")).toMatch(/est marqué nav.*commande sans question.*retirer nav/s);
  });

  it("⑦ LA LOI POSITIVE : jouer une telle commande sans nommer sa porte est refusé", () => {
    // Avec sa porte : jouable. C'est le cas des sept gestes du Drehbuch.
    expect(pruefeGesteAmSchirm(geste(), {})).toEqual([]);
    // Sans porte, le geste se dit lecture et écrit : refus nommé.
    const f = pruefeGesteAmSchirm(geste({ tor: null, lesen: [{ profil: "teamleiter", schirm: "todosall", anker: "aufgabe-panel-status" }] }), {});
    expect(f.join(" | ")).toMatch(/joue une commande sans question.*ne nomme aucune porte \(tor nul/s);
    expect(f.join(" | ")).toMatch(/nommer la porte écrite, ou viser l'ancre dans lesen au lieu de la cliquer/);
    // LIRE une telle ancre reste libre : un lecteur ne clique pas.
    expect(pruefeGesteAmSchirm(geste({
      tor: null, rezept: { schirm: "todosall" },
      lesen: [{ profil: "teamleiter", schirm: "todosall", anker: "aufgabe-panel-pruefen" }],
    }), {}).filter((x) => /commande sans question/.test(x))).toEqual([]);
  });

  it("⑧ les deux comptes sont séparés, parce qu'ils ne se corrigent pas pareil", () => {
    expect(blindeSchritte([{ geh: "todosall" }, { klick: "aufgabe-panel-zeile", nav: true }, { klick: "aufgabe-panel-pruefen" }]))
      .toEqual([{ i: 2, art: "klick", anker: "aufgabe-panel-pruefen", nav: false, befehl: blinderBefehl("aufgabe-panel-pruefen") }]);
    // un essai interdit qui VISE la commande : légitime, et déclaré
    const v = blindeLast(geste({
      erwartet: { ergebnis: "refus", motif: "Nur wer die Aufgabe gegeben hat, kann sie prüfen" },
      rezept: { schirm: "todosall", anker: ["aufgabe-panel-pruefen"] },
    }), null, rezeptFuerGeste);
    expect(v.gespielt).toEqual([]);
    expect(v.versucht.anker).toBe("aufgabe-panel-pruefen");
    expect(v.versucht.befehl.id).toBe("pruefen");
  });

  it("⑨ MESURE SUR LE DREHBUCH DU 13.10 : sept gestes la jouent, aucun ne triche", () => {
    const kat = katalogLesen();
    const { gesten } = liesDrehbuch();
    let spielt = 0, nav = 0, ohneTor = 0, versucht = 0;
    for (const g of gesten) {
      const bl = blindeLast(g, kat.rezepte, rezeptFuerGeste);
      if (bl.gespielt.length) {
        spielt++;
        if (bl.gespielt.some((b) => b.nav)) nav++;
        if (g.tor === null || g.tor === undefined) ohneTor++;
      }
      if (bl.versucht) versucht++;
    }
    expect(gesten.length).toBeGreaterThan(7000);        // 7 279 aux trains 7 et 10
    // CES DEUX COMPTES NE SONT PAS DES LOIS : un huitième geste CONFORME qui
    // joue une commande sans question n'est pas une régression, et le faire
    // rougir serait rougir quand on avance. La loi est aux deux lignes
    // suivantes, qui sont des zéros. Mesure : 7 et 2 aux trains 7 à 15, tous
    // sur `aufgabe-panel-pruefen` et la porte `todoStatus`.
    expect(spielt).toBeGreaterThan(0);
    expect(versucht).toBeGreaterThan(0);
    // CE QUE LA LOI TROUVE AUJOURD'HUI : rien. Elle garde, elle ne corrige pas.
    expect(nav).toBe(0);
    expect(ohneTor).toBe(0);
    // et le juge le compte au lieu de le taire
    const r = pruefeFenster(undefined, { katalog: kat.rezepte });
    expect(r.blindeBefehle).toEqual({ spielt: 7, versucht: 2 });
  }, 120000);

  it("⑩ ce qui ne se tranche pas sans écran est COMPTÉ : les états écrits en phrase", () => {
    // Trouvé en mesurant la loi ci-dessus : les trois lecteurs de
    // `aufgabe-panel-pruefen` attendent l'état « erledigt, zu prüfen », qui
    // n'est ni du vocabulaire des états ni un mot que ce bouton porte (son
    // libellé est « Prüfen », sa classe « btn-ghost », son `title` vide quand
    // il n'est pas grisé). Hors du vocabulaire, `zustandPasst` exige que la
    // valeur attendue soit CONTENUE dans le status, une classe, le libellé ou
    // le `title` : un mot y arrive, une phrase presque jamais.
    //
    // CE LOT NE TRANCHE PAS : il ne peut pas savoir sans écran si la phrase
    // se trouve quelque part, et réécrire 1 143 lecteurs n'est pas sa
    // décision. Il COMPTE, et le compte est reproductible.
    // L'ENSEMBLE, PAS LE COMPTE : c'est le vocabulaire déclaré des états, et
    // le comparer entier dit AUSSI ce qu'il contient, ce qu'un 14 ne disait pas.
    expect([...ZUSTAND_WOERTER].sort()).toEqual([
      "aktiv", "checked", "deaktiviert", "disabled", "enabled", "expanded", "pressed",
      "selected", "sichtbar", "unchecked", "unexpanded", "unpressed", "unselected", "visible",
    ]);

    const phrase = (z) => z != null && !ZUSTAND_WOERTER.includes(String(z).trim().toLowerCase()) && /\s/.test(String(z).trim());
    const { gesten } = liesDrehbuch();
    const tous = gesten.flatMap((g) => (g.lesen || []).map((l) => l.zustand)).filter((z) => z !== undefined && z !== null);
    // LE FAIT, ET IL NE DÉPEND PAS DU TRAIN : personne n'emploie le
    // vocabulaire des états. C'est cela qu'il faut décider, pas un chiffre.
    expect(tous.filter((z) => ZUSTAND_WOERTER.includes(String(z).trim().toLowerCase()))).toHaveLength(0);
    expect(tous.length).toBeGreaterThan(2000);                 // 2 667 aux trains 7 et 10
    // 1 143 aux trains 7 et 10 ; 873 au train des rouges (24.10, deux lignées) :
    // la couverture des portes retire des gestes ohne-* — le compte baisse par
    // PROGRÈS. Le plancher protège contre le vide, pas contre la réparation.
    expect(tous.filter(phrase).length).toBeGreaterThan(500);  // mesuré 687 au train des rouges (24.10)

    // LES CHIFFRES SE MESURENT, ILS NE SE RECOPIENT PAS. Ce que ce banc tient
    // est l'IDENTITÉ : le compte du juge est celui du Drehbuch moins les
    // gestes déjà écartés avec leur motif, et rien n'est hors fenêtre. Les
    // trois nombres bougent à chaque train (955 et 188 au train 7, 934 et 209
    // au train 10, parce que des gestes ont été écartés entre les deux) ;
    // l'identité, elle, est ce qui doit tenir.
    const ecarte = gesten.filter((g) => g.ecran && g.ecran.spielbar === false)
      .flatMap((g) => (g.lesen || []).map((l) => l.zustand)).filter(phrase);
    // RÉSOLU EN FAVEUR DE L'IDENTITÉ (fusion du train 11). Le socle portait
    // ici deux littéraux recalibrés à la main (209 et 934) et une ligne
    // `expect(1143 - 188).toBe(955)` qui ne lit AUCUNE donnée : elle est vraie
    // quoi qu'il arrive au Drehbuch, donc elle ne garde rien. L'identité
    // ci-dessous lit les deux côtés et n'a jamais à être recalibrée.
    const r = pruefeFenster(undefined, { katalog: katalogLesen().rezepte });
    expect(r.zustandPhrasen).toBe(tous.filter(phrase).length - ecarte.length);
    expect(r.zustandPhrasen).toBeGreaterThan(500);  // mesuré au train des rouges (24.10)

    // le cas qui a lancé la mesure, dans le Drehbuch, tel quel
    const g = gesten.find((x) => x.id === "2026-12-10|verwaltung|aufgabe-erledigt|M16#woche3");
    expect(g.lesen[0]).toMatchObject({ anker: "aufgabe-panel-pruefen", zustand: "erledigt, zu prüfen" });
    // et le bouton que ce lecteur vise ne porte pas cette phrase : l'app
    // n'écrit « erledigt » que dans la pastille, sous une AUTRE ancre
    const src = readFileSync(join(RACINE, MECHANISMUS_DATEI), "utf8");
    expect(src).toContain('data-anker="aufgabe-panel-status"');
    expect(src).not.toContain("erledigt, zu prüfen");
  }, 120000);

  it("⑪ et une part des phrases ne demandaient pas un état du tout : elles demandaient une ABSENCE (362/955 au train 7, re-visé 24.10)", () => {
    // C'est la vraie cause, et elle était chez moi : `lesenPruefen` exige
    // qu'un élément COLLE, donc « aucun avis de ce geste » ne pouvait pas
    // passer, quoi qu'on fasse du vocabulaire. Il manquait une capacité.
    const phrase = (z) => z != null && !ZUSTAND_WOERTER.includes(String(z).trim().toLowerCase()) && /\s/.test(String(z).trim());
    const ABS = /^(aucun|aucune|kein|keine|pas de|rien|nichts|sans )/i;
    const { gesten } = liesDrehbuch();
    const duJuge = gesten.filter((g) => !(g.ecran && g.ecran.spielbar === false))
      .flatMap((g) => (g.lesen || []).map((l) => l.zustand)).filter(phrase);
    const absences = duJuge.filter((z) => ABS.test(String(z).trim()));
    // 362/955 au train 7, 345/934 au train 10, 87 au train des rouges (24.10) :
    // la couverture des portes a fait sortir la plupart des gestes ohne-* du
    // générateur — le chiffre absolu suit le progrès. Ce qui ne bouge pas :
    // il en RESTE (le vocabulaire d'absence est employé), et la cause est la
    // même. Plancher anti-vide, plus de proportion figée.
    expect(absences.length).toBeGreaterThan(60);
    expect(absences.length / duJuge.length).toBeGreaterThan(0.1);  // 0.38 au train 7, 0.127 au 24.10 : la couverture éteint surtout des lecteurs d absence
    // LA CLOCHE A QUITTÉ LE REGISTRE (re-visé 24.10) : « aucun avis de ce
    // geste » faisait plus des trois quarts (275 au train 7, 259 au train 10) ;
    // le lot gs-notifications a couvert ces lectures N0, leurs gestes ohne-*
    // sont sortis du générateur. Le compte est à zéro, et c'est honnête de le
    // dire — le jour où une telle phrase revient, c'est un trou de couverture.
    const cloche = absences.filter((z) => String(z) === "aucun avis de ce geste");
    expect(cloche).toEqual([]);
    // et personne n'utilise encore la clef `ohne` : le compte du juge est donc
    // à zéro, et c'est honnête de le dire
    expect(gesten.flatMap((g) => g.lesen || []).filter((l) => l.ohne !== undefined)).toEqual([]);
  }, 120000);

  it("⑫ les trois formes de l'absence, et le piège du sol manquant", async () => {
    const page = async (anker) => {
      const b = new FakeBrowser({ szenen: { "p-rolle-teamleiter": neueSzene({ anker }) } });
      const ctx = await b.newContext({ storageState: fakeState("p-rolle-teamleiter") });
      return await ctx.newPage();
    };
    const vite = { timeoutMs: 300, taktMs: 20 };

    // forme 1 : l'ancre ne montre AUCUN élément visible
    const vide = await page({ "verlauf.liste": [{ tag: "div", text: "rien" }] });
    const a = await ohnePruefen(vide, { anker: "verlauf-zeile", ohne: true, zeuge: "verlauf.liste" }, vite);
    expect(a.ok).toBe(true);
    expect(a.grund).toMatch(/aucun élément visible sous verlauf-zeile \(témoin : verlauf\.liste\)/);

    // ... et si elle en montre un, c'est rouge, avec le compte
    const plein = await page({ "verlauf.liste": [{ tag: "div" }], "verlauf-zeile": [{ tag: "div", text: "x" }] });
    const b = await ohnePruefen(plein, { anker: "verlauf-zeile", ohne: true, zeuge: "verlauf.liste" }, vite);
    expect(b.ok).toBe(false);
    expect(b.grund).toMatch(/1 élément\(s\) visible\(s\) sous verlauf-zeile, alors que le lecteur en attend aucun/);

    // forme 2 et 3 : l'ancre est là, et aucun des siens ne porte ce texte.
    // La cloche se nomme `glocke` dans le Drehbuch et `schale-glocke` dans
    // l'app : c'est la table du LAUF 3 qui fait le pont, et le lecteur garde
    // son nom (`ankerSelektor` résout, le geste n'a rien à réécrire).
    expect(ankerSelektor("glocke")).toContain('[data-anker="schale-glocke"]');
    const cloche = await page({ "schale-glocke": [{ tag: "div", text: "Vollbackup erstellt" }] });
    expect((await ohnePruefen(cloche, { anker: "glocke", ohne: { enthaelt: "M10" } }, vite)).ok).toBe(true);
    expect((await ohnePruefen(cloche, { anker: "glocke", ohne: { enthaelt: "Vollbackup" } }, vite)).ok).toBe(false);
    expect((await ohnePruefen(cloche, { anker: "glocke", ohne: "Vollbackup erstellt" }, vite)).ok).toBe(false);

    // LE PIÈGE, et c'est tout le sujet : une absence est vraie sur une page
    // vide. Sans sol, la lecture est NON CONCLUANTE, jamais verte.
    const nulle = await page({});
    const c = await ohnePruefen(nulle, { anker: "glocke", ohne: { enthaelt: "M10" } }, vite);
    expect(c.ok).toBe(null);
    expect(c.grund).toMatch(/glocke ne se voit pas : l'absence attendue ne se prouve pas sur un sol manquant/);
    const d = await ohnePruefen(nulle, { anker: "verlauf-zeile", ohne: true, zeuge: "verlauf.liste" }, vite);
    expect(d.ok).toBe(null);
    expect(d.grund).toMatch(/témoin absent : verlauf\.liste ne se voit pas, une absence sur un écran vide ne prouve rien/);

    // `lesenPruefen` y mène tout seul : les appelants n'ont rien à savoir
    expect((await lesenPruefen(cloche, { anker: "glocke", ohne: { enthaelt: "M10" } }, vite)).ok).toBe(true);

    // et `voletOeffnen` ne sonde pas l'ancre d'un lecteur d'absence : elle est
    // justement censée manquer, et on conclurait « le volet ne s'est pas
    // ouvert » pour une absence réussie
    const v = await voletOeffnen(vide, { anker: "verlauf-zeile", ohne: true, zeuge: "verlauf.liste", voletAnker: "df-volet-zeit" }, vite);
    expect(v.ok).toBe(true);
    expect(v.grund).toBe("le volet est déjà ouvert");
    expect(vide.journal.some((j) => j.tat === "click")).toBe(false);
  });

  it("⑭ ce qui fait un geste n'est pas la balise : le curseur, puis l'enfant qui prolonge le nom", async () => {
    // DEUX FAITS MESURÉS PAR LA COORDINATION LE 13.10 AU SOIR, et mon
    // exécuteur était du bon côté pour l'un et du mauvais pour l'autre.
    //
    // ① LA BALISE NE SUFFIT PAS : une case du raster est un `div` à curseur
    // pointeur qui ouvre le détail du Kasten, et la refuser au clic fermait
    // cinq écrans pour rien. Mon `klicken` ne refusait déjà RIEN sur la
    // balise (seuls `disabled` et `.modal-bg` l'arrêtent), donc ce fait ne me
    // coûtait pas d'écran. Ce banc le tient maintenant explicitement.
    const seite = async (anker) => {
      const b = new FakeBrowser({ szenen: { "p-rolle-teamleiter": neueSzene({ anker }) } });
      const ctx = await b.newContext({ storageState: fakeState("p-rolle-teamleiter") });
      return await ctx.newPage();
    };
    const raster = await seite({ "raster.kasten": [{ tag: "div", stil: { cursor: "pointer" } }] });
    const r = await klicken(raster, "raster.kasten", { timeoutMs: 300 });
    expect(r).toEqual({ ok: true, art: "klick" });
    expect(raster.journal.some((j) => j.tat === "click")).toBe(true);

    // ② UNE ANCRE DE PORTE EST SOUVENT UN CONTENEUR dont le geste est un
    // enfant. Le cas réel : `assistent.reiter` est le `nav`
    // (AssistentFrage.jsx:600) et ses onglets sont `assistent.reiter-<id>`
    // avec le `onClick` (l. 603). Cliquer le `nav` ne fait rien, et mon
    // exécuteur disait « cliqué » : c'était un faux vert, et il est fermé.
    const app = readFileSync(join(RACINE, "src", "modules", "assistent", "components", "AssistentFrage.jsx"), "utf8");
    expect(app).toContain('<nav className="ja-reiter" data-anker="assistent.reiter">');
    expect(app).toContain('data-anker={"assistent.reiter-" + id}');

    const nav = await seite({
      "assistent.reiter": [{ tag: "nav", kinder: [{ anker: "assistent.reiter-frage", text: "Frage" }] }],
    });
    const k = await klicken(nav, "assistent.reiter", { timeoutMs: 300 });
    expect(k.ok).toBe(true);
    expect(k.statt).toBe("assistent.reiter-frage");
    expect(k.grund).toMatch(/est un conteneur \(nav sans geste propre ni curseur\) : cliqué son enfant assistent\.reiter-frage, dont le nom le prolonge/);

    // ET LA RESSEMBLANCE NE DESCEND PAS : il faut un séparateur après le nom
    // du conteneur, sinon « assistent.reiterfrage » serait pris pour un
    // enfant de « assistent.reiter », ce qui est une devinette.
    const faux = await seite({
      "assistent.reiter": [{ tag: "nav", kinder: [{ anker: "assistent.reiterfrage", text: "x" }] }],
    });
    const f = await klicken(faux, "assistent.reiter", { timeoutMs: 300 });
    expect(f.ok).toBe(true);
    expect(f.statt).toBe(undefined);
    expect(f.hinweis).toMatch(/est un nav sans balise interactive, sans curseur pointeur et sans enfant qui prolonge son nom : cliqué quand même/);

    // un bouton reste un bouton : rien de tout cela ne s'applique
    const knopf = await seite({ "df-volet-zeit": [{ tag: "button" }] });
    expect(await klicken(knopf, "df-volet-zeit", { timeoutMs: 300 })).toEqual({ ok: true, art: "klick" });
  });

  it("⑮ LA GARDE DE LA FAMILLE : aucun de mes bancs ne chiffre un corpus en littéral", () => {
    // LOI ÉTABLIE PAR MON PROPRE ROUGE, le 13.10. La famille des compteurs en
    // dur a été déclarée close deux fois, et un compteur neuf est quand même
    // apparu : `ecran-probe` ③ exigeait « tout est vert » et a rougi par
    // « expected 111 to be 112 » quand un autre lot a écarté un geste. Les
    // trois étages avaient été appliqués comme des CONVERSIONS et jamais posés
    // comme une GARDE, donc rien n'empêchait le suivant.
    //
    // CETTE GARDE EST LA QUATRIÈME COLONNE, CALCULÉE : ce qui périme n'est pas
    // le nombre GRAND, c'est le nombre dont l'ENTRÉE est lue DEHORS. Une
    // épreuve qui lit le Drehbuch, l'inventaire de l'app ou le juge, et qui
    // compare le résultat à un littéral, se recalibrera à chaque train. Une
    // épreuve qui calcule sur un gabarit écrit dans sa propre ligne ne périme
    // jamais, quelle que soit la valeur. La garde ne couvre que MES fichiers ;
    // la famille entière est chez M7.
    // CE QUI COMPTE COMME « LU DEHORS » : un lecteur qui va chercher le dépôt
    // LUI-MÊME. `pruefeFenster(dir)` à qui l'on donne un dossier temporaire lit
    // un gabarit écrit par le banc, pas le corpus : il ne compte pas. La
    // différence est l'argument, et elle se voit sur la ligne.
    const LESER = /\b(liesDrehbuch|inventarLesen|katalogLesen|p5TuerenLesen|tabellenMessen|probeTag|probeFenster|leseplanBauen)\s*\(\s*(\)|\{|undefined)/;
    const LESER_FENSTER = /\bpruefeFenster\s*\(\s*(\)|undefined)/;
    // ZÉRO ET UN SONT DES LOIS, et la maison les laisse en place : « aucune
    // faute », « exactement un résultat ». Seuls deux et au-delà chiffrent.
    const ZAHL = /\b(toBe|toEqual|toHaveLength)\(\s*-?(\d{2,}|[2-9])\b/;
    const scan = (datei, inhalt) => {
      const fautes = [];
      const zeilen = inhalt.split("\n");
      let imBlock = false, draussen = [], blockZeile = 0;
      for (const [i, z] of zeilen.entries()) {
        const code = z.replace(/\/\/.*$/, "");
        if (/^\s*it\(/.test(code)) { imBlock = true; draussen = []; blockZeile = i + 1; }
        if (!imBlock) continue;
        // LE NOM que ce lecteur a nourri : sans lui on accuserait toute
        // l'épreuve, et une épreuve mélange un corpus et des gabarits.
        if (LESER.test(code) || LESER_FENSTER.test(code)) {
          const m = /(?:const|let|var)\s*(?:\{([^}]*)\}|([A-Za-z_$][\w$]*))\s*=/.exec(code);
          if (m) for (const nom of (m[1] || m[2]).split(",")) {
            const n2 = nom.split(":").pop().trim();
            if (n2) draussen.push(n2);
          }
        }
        // UNE ASSERTION COMMENCE SA LIGNE, dans la maison : cela écarte une
        // ligne de texte qui CITE une assertion (le gabarit de synthèse
        // ci-dessous en est une), sans rien exempter d'un vrai code.
        if (!/^\s*expect\(/.test(code)) continue;
        if (!draussen.length || !ZAHL.test(code)) continue;
        if (!draussen.some((nom) => new RegExp(`\\b${nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(code))) continue;
        fautes.push(`${datei}:${i + 1} (épreuve ouverte l. ${blockZeile}) : ${code.trim().slice(0, 110)}`);
      }
      return fautes;
    };

    // ① LA GARDE EST ELLE-MÊME VÉRIFIÉE : une garde qui ne garde rien est pire
    // qu'aucune garde, parce qu'elle rassure. Sur un texte de synthèse qui
    // porte exactement la faute, elle la NOMME ; et elle laisse passer les
    // deux formes qui ne périment pas.
    const faux = [
      'it("x", () => {',
      "  const { gesten } = liesDrehbuch();",
      "  expect(gesten.length).toBe(7281);",
      "});",
      'it("y", () => {',
      "  const dir = mkdtempSync(x);",
      "  const r = pruefeFenster(dir);",
      "  expect(r.anzahl).toBe(2);",
      "  expect(zahlLesen(\"1.234,56\")).toBe(1234.56);",
      "});",
      'it("z", () => {',
      "  const { gesten } = liesDrehbuch();",
      "  expect(gesten.filter((g) => g.faux)).toHaveLength(0);",
      "});",
    ].join("\n");
    const trouve = scan("synthese.test.js", faux);
    expect(trouve).toHaveLength(1);
    expect(trouve[0]).toMatch(/synthese\.test\.js:3 .*expect\(gesten\.length\)\.toBe\(7281\)/);

    // ② ET SUR MES PROPRES FICHIERS, elle doit être muette. Elle ne l'a pas été
    // la première fois : elle a trouvé que ma conversion de `ecran-schirmnamen`
    // avait été DÉFAITE PAR UNE FUSION, le socle ayant continué de recalibrer
    // ces mêmes lignes aux trains 3, 9, 11, 14 et 20. Git a préféré le côté
    // qui changeait. C'est la loi escaladée cette nuit, prise en flagrant
    // délit par la garde elle-même, quelques minutes après sa pose.
    const fautes = readdirSync(BANCS).filter((n) => /^ecran-.*\.test\.js$/.test(n)).sort()
      .flatMap((datei) => scan(datei, readFileSync(join(BANCS, datei), "utf8")));
    expect(fautes, `un corpus lu dehors et chiffré en littéral :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("⑬ le juge refuse une absence et une présence demandées ensemble", () => {
    const lecteur = (l) => ({ profil: "teamleiter", schirm: "todosall", ...l });
    const f = pruefeGesteAmSchirm(geste({
      tor: null, rezept: { schirm: "todosall" },
      lesen: [lecteur({ anker: "glocke", ohne: true, wert: "x" })],
    }), {});
    expect(f.join(" | ")).toMatch(/lecteur 0 : ohne et wert ensemble se contredisent/);
    // l'un ou l'autre passe
    expect(pruefeGesteAmSchirm(geste({
      tor: null, rezept: { schirm: "todosall" }, lesen: [lecteur({ anker: "glocke", ohne: true })],
    }), {})).toEqual([]);
    // et le juge compte les lectures d'absence sans témoin
    const r = pruefeFenster(undefined, { katalog: katalogLesen().rezepte });
    expect(r.ohneLesungen).toEqual({ lecteurs: 0, ohneZeuge: 0 });   // personne ne s'en sert encore
  }, 120000);
});
