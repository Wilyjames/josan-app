// ============================================================
//  LAUF 4 · K9 · LES PAS D'UN GESTE, LES VALEURS LUES, LA CAMÉRA (Wortlaut 540, Wortlaut 541).
//
//  Le joueur de l'écran ne devine pas un geste : la recette dit ses pas en
//  données (`rezept.schritte`), et c'est le même geste que le banc lit. Ce
//  banc garde les modules purs qui portent cette loi :
//    ① la forme d'un pas, et la faute nommée quand elle manque ;
//    ② ce qui agit sur l'app (donc ce que le jeu à blanc ne joue jamais) ;
//    ③ les valeurs écrites une seule fois (« $eingabe.… ») ;
//    ④ les ancres qu'un jeu à blanc peut vérifier, et celles qui dépendent du clic ;
//    ⑤ la confrontation au balisage rendu par le banc, avant le premier clic ;
//    ⑥ les valeurs lues à l'écran : un nombre à l'allemande, un état par attribut ;
//    ⑦ l'assertion qui réessaie (« Wird geladen » n'est pas un sol vide) ;
//    ⑧ la fausse caméra : les folies, les drapeaux de Chrome, le décodeur réel ;
//    ⑨ le README ne nomme aucune option que le code n'a pas, et n'en oublie aucune.
//    ⑩ l'adresse d'un écran vient des fonctions de l'app, l'ancre de ses trois écritures.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCHRITT_ARTEN, schrittArt, schritteVon, pruefeSchritte, schreibt, wertAufloesen, schritteAufloesen, aktionsAnker, mitDoppelklick, trockenAnker, trockenSchritte, ankerGegenBanc, zitiertePfade,
} from "../../../scripts/v10/lauf4/ecran/schritte.mjs";
import { rezeptFuerGeste, fehlendeWerte } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";
import { pruefeGesteAmSchirm } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { FakeBrowser, neueSzene, fakeState } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";
import { ankerSelektor, schirmAdresse, schirmForm, montagVon, zahlLesen, wertPasst, zustandPasst, wiederholtPruefen, probeDatei, fensterSchliessen, klicken, voletOeffnen, istAktAnker, AKT_VERBEN, glockeWert } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { familienAufloesen, familienWaehler, letzterSchreibIndex } from "../../../scripts/v10/lauf4/ecran/schritte.mjs";
import { kameraArgs, kameraFolien, kameraVorbereiten, barcodeQuelle } from "../../../scripts/v10/lauf4/ecran/kamera.mjs";

const ECRAN = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "scripts", "v10", "lauf4", "ecran");
const el = (x = {}) => ({ text: "", wert: null, anzeige: null, sichtbar: true, zustand: {}, ...x });

describe("LAUF 4 · K9 · les pas d'un geste", () => {
  it("① la forme d'un pas, et la faute nommée quand elle manque", () => {
    expect(SCHRITT_ARTEN).toEqual(["geh", "klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "taste", "bestaetige", "warte", "lies", "miss"]);
    expect(schrittArt({ klick: "a" })).toBe("klick");
    expect(schrittArt({ inconnu: "a" })).toBe(null);
    expect(pruefeSchritte([{ geh: "plan" }, { klick: "a" }, { fuelle: "b", wert: "x" }, { waehle: "c", rang: 0 }, { taste: "Enter" }, { bestaetige: true }])).toEqual([]);
    expect(pruefeSchritte([{ fuelle: "b" }]).join()).toMatch(/fuelle sans wert/);
    expect(pruefeSchritte([{ waehle: "c" }]).join()).toMatch(/sans text, rang ni wert/);
    expect(pruefeSchritte([{ klick: "" }]).join()).toMatch(/klick sans ancre/);
    expect(pruefeSchritte([{ geh: "" }]).join()).toMatch(/sorte inconnue|geh sans écran/);
    expect(pruefeSchritte([{ tippen: "x" }]).join()).toMatch(/sorte inconnue \(tippen\)/);
    // le geste porte ses pas dans rezept, ou dans eingabe ; une liste vide vaut « aucune recette »
    expect(schritteVon({ rezept: { schritte: [{ klick: "a" }] } })).toHaveLength(1);
    expect(schritteVon({ eingabe: { schritte: [{ klick: "a" }] } })).toHaveLength(1);
    expect(schritteVon({ rezept: { schritte: [] } })).toBe(null);
    expect(schritteVon({})).toBe(null);
  });

  it("① bis un champ du métier nommé « schritte » dans la saisie de la porte n'est pas une recette", () => {
    // 12.10.2026, K7 — mesuré sur kettenRepository.freigeben : la porte prend
    // `schritte: ["bestaetigung_anfordern"]`, les étapes d'une chaîne. Le juge
    // y lisait des pas d'écran et reprochait « pas 0 : sorte inconnue (0,1,2…) ».
    expect(schritteVon({ eingabe: { schritte: ["bestaetigung_anfordern"] } })).toBe(null);
    expect(schritteVon({ eingabe: { schritte: [1, 2, 3] } })).toBe(null);
    expect(schritteVon({ eingabe: { schritte: [{ klick: "a" }, "mélange"] } })).toBe(null);
    // la saisie reste intacte, et les vrais pas d'une saisie passent toujours
    expect(schritteVon({ eingabe: { schritte: [{ klick: "a" }, { geh: "plan" }] } })).toHaveLength(2);
    // rezept.schritte l'emporte même quand la saisie porte le même mot
    expect(schritteVon({ rezept: { schritte: [{ klick: "b" }] }, eingabe: { schritte: ["etape"] } })).toEqual([{ klick: "b" }]);
  });

  it("② ce qui agit sur l'app : un clic de navigation n'agit pas, un clic d'action oui", () => {
    expect(schreibt({ klick: "a" })).toBe(true);
    expect(schreibt({ klick: "a", nav: true })).toBe(false);
    expect(schreibt({ geh: "plan" })).toBe(false);
    expect(schreibt({ warte: "a" })).toBe(false);
    expect(schreibt({ lies: "a" })).toBe(false);
    for (const a of ["doppelklick", "fuelle", "waehle", "taste", "bestaetige"]) expect(schreibt({ [a]: "x" }), a).toBe(true);
  });

  it("③ une valeur s'écrit une seule fois, dans le geste", () => {
    const eingabe = { antwort: "ja", schicht: { von: "06:00", tief: { x: 0 } } };
    expect(wertAufloesen("$eingabe.antwort", eingabe)).toBe("ja");
    expect(wertAufloesen("$eingabe.schicht.von", eingabe)).toBe("06:00");
    expect(wertAufloesen("$eingabe.schicht.tief.x", eingabe)).toBe(0);
    expect(wertAufloesen("06:00", eingabe)).toBe("06:00");
    expect(wertAufloesen(42, eingabe)).toBe(42);
    expect(() => wertAufloesen("$eingabe.fehlt", eingabe)).toThrow(/introuvable/);
    expect(() => wertAufloesen("$eingabe.antwort.zu.tief", eingabe)).toThrow(/introuvable/);
  });

  it("④ le jeu à blanc : les ancres d'avant l'action, l'action elle-même, et ce qui dépend du clic", () => {
    const s = [{ geh: "ma/plan" }, { warte: "bestaetigung.zeile" }, { klick: "ma-tab-plan", nav: true }, { klick: "bestaetigung.ja" }, { lies: "bestaetigung.zeile" }, { klick: "weiter" }];
    expect(trockenAnker(s)).toEqual({ geprueft: ["bestaetigung.zeile", "ma-tab-plan", "bestaetigung.ja"], ungeprueft: ["bestaetigung.zeile", "weiter"] });
    expect(trockenAnker([])).toEqual({ geprueft: [], ungeprueft: [] });
    // l'ancre de l'action d'un geste : le dernier pas qui agit, sinon la recette
    expect(aktionsAnker({ rezept: { schritte: s } })).toBe("weiter");
    expect(aktionsAnker({ rezept: { anker: ["lohn.speichern"] } })).toBe("lohn.speichern");
    expect(aktionsAnker({})).toBe(null);
    // ET LE GABARIT DE LA PORTE, en dernier recours (demande de la phase F du
    // 12.10) : un essai interdit engendré n'a pas l'ancre du geste de scénario
    // qui joue la même porte, mais le gabarit qui DÉCLARE cette porte l'a.
    const kat = new Map([
      ["rz-a", { familie: "rz-a", toren: ["dok.erstellen"], schritte: [{ warte: "x" }, { klick: "dok.senden" }] }],
      ["rz-b", { familie: "rz-b", toren: ["b.x"], anker: ["b-knopf"] }],
      ["rz-c", { familie: "rz-c", toren: ["doppelt"], schritte: [{ klick: "c" }] }],
      ["rz-d", { familie: "rz-d", toren: ["doppelt"], schritte: [{ klick: "d" }] }],
    ]);
    expect(aktionsAnker({ tor: "dok.erstellen" }, kat, rezeptFuerGeste)).toBe("dok.senden");
    expect(aktionsAnker({ tor: "b.x" }, kat, rezeptFuerGeste)).toBe("b-knopf");
    expect(aktionsAnker({ rezept: { familie: "rz-a" } }, kat, rezeptFuerGeste)).toBe("dok.senden");
    // l'ancre du geste PASSE AVANT celle du gabarit : le geste a le dernier mot
    expect(aktionsAnker({ tor: "dok.erstellen", rezept: { anker: ["mienne"] } }, kat, rezeptFuerGeste)).toBe("mienne");
    // deux gabarits pour une porte : on ne choisit pas, donc toujours null
    expect(aktionsAnker({ tor: "doppelt" }, kat, rezeptFuerGeste)).toBe(null);
    // une porte qu'aucun gabarit ne déclare : null, et la faute reste nommée
    expect(aktionsAnker({ tor: "personne.ne.la.declare" }, kat, rezeptFuerGeste)).toBe(null);
    // sans catalogue, elle se comporte comme avant
    expect(aktionsAnker({ tor: "dok.erstellen" })).toBe(null);
    // DOUBLE CLICK : le dernier clic qui agit devient un vrai double clic, les autres pas ne bougent pas
    const d = mitDoppelklick(s);
    expect(d.map(schrittArt)).toEqual(["geh", "warte", "klick", "klick", "lies", "doppelklick"]);
    expect(d[2]).toEqual({ klick: "ma-tab-plan", nav: true });
    expect(s[5]).toEqual({ klick: "weiter" });                    // l'original n'est pas touché
  });

  it("④ bis un geste qui ne nomme que ses ancres se traverse à blanc, et jamais par un clic", () => {
    const g = { tor: "planungRepository.writeWeek", rezept: { familie: "rz-el-schicht", anker: ["wochenplan.besetzung", "wochenplan.karte"] } };
    expect(trockenSchritte(g)).toEqual([{ warte: "wochenplan.besetzung" }, { warte: "wochenplan.karte" }]);
    expect(trockenSchritte(g).some(schreibt)).toBe(false);                 // aucun pas qui agit
    expect(pruefeSchritte(trockenSchritte(g))).toEqual([]);
    expect(trockenSchritte({ ...g, anker: ["wochenplan.besetzung", "autre"] }).map((x) => x.warte)).toEqual(["wochenplan.besetzung", "wochenplan.karte", "autre"]);
    expect(trockenSchritte({ tor: "x.y", rezept: { familie: "f", anker: [] } })).toBe(null);
    expect(trockenSchritte({ tor: "x.y", rezept: { schritte: [{ klick: "a" }], anker: ["b"] } })).toBe(null);
  });

  it("⑤ une ancre que le banc n'a pas rendue arrête la recette avant le premier clic", () => {
    const g = { tag: "2026-11-26", akteur: { profil: "mitarbeiter" } };
    const banc = { "2026-11-26|mitarbeiter|ma/plan": ["bestaetigung.zeile", "bestaetigung.ja"] };
    expect(ankerGegenBanc(g, "ma/plan", ["bestaetigung.ja"], banc)).toEqual({ geprueft: true, fehlend: [] });
    expect(ankerGegenBanc(g, "ma/plan", ["bestaetigung.ja", "bestaetigung.vielleicht"], banc)).toEqual({ geprueft: true, fehlend: ["bestaetigung.vielleicht"] });
    expect(ankerGegenBanc(g, "plan", ["x"], banc)).toMatchObject({ geprueft: false, grund: expect.stringMatching(/le banc n'a pas rendu 2026-11-26\|mitarbeiter\|plan/) });
    expect(ankerGegenBanc(g, "ma/plan", ["x"], null)).toEqual({ geprueft: false, fehlend: [] });
  });

  it("⑥ la valeur lue : un nombre à l'allemande, un texte normalisé, un état par attribut", () => {
    expect(zahlLesen("1.234,56 €")).toBe(1234.56);
    expect(zahlLesen("12,5 h")).toBe(12.5);
    expect(zahlLesen("1.000")).toBe(1000);
    expect(zahlLesen("−42,00 €")).toBe(-42);
    expect(zahlLesen("ohne Zahl")).toBe(null);
    expect(wertPasst(el({ text: "1.234,56 €" }), 1234.56)).toBe(true);
    expect(wertPasst(el({ text: "1.234,57 €" }), 1234.56)).toBe(false);
    expect(wertPasst(el({ anzeige: "VT2609-B05 Darmstadt" }), "vt2609-b05 darmstadt")).toBe(true);
    expect(wertPasst(el({ text: "M03 Emre Kaya" }), { enthaelt: "M03" })).toBe(true);
    expect(wertPasst(el({ text: "M01 Jonas" }), { enthaelt: "M03" })).toBe(false);
    expect(wertPasst(el({ wert: "b01" }), "b01")).toBe(true);
    expect(wertPasst(el(), undefined)).toBe(true);
    expect(zustandPasst(el({ zustand: { disabled: true } }), "disabled")).toBe(true);
    expect(zustandPasst(el({ zustand: { disabled: true } }), "aktiv")).toBe(false);
    expect(zustandPasst(el({ zustand: { selected: "true" } }), "selected")).toBe(true);
    expect(zustandPasst(el({ zustand: { status: "bestaetigt" } }), "bestaetigt")).toBe(true);
    expect(zustandPasst(el({ zustand: { klassen: "mcard bst-pill on" } }), "on")).toBe(true);
    expect(zustandPasst(el({ zustand: { titel: "Keine Berechtigung" } }), "keine berechtigung")).toBe(true);
    expect(zustandPasst(el({ zustand: {} }), "bestaetigt")).toBe(false);
    expect(zustandPasst(el(), undefined)).toBe(true);
  });

  it("⑦ l'assertion réessaie jusqu'à son délai, et rend le dernier relevé", async () => {
    let t = 1000;
    const horloge = { jetzt: () => t, warten: async (ms) => { t += ms; } };
    let n = 0;
    const spaet = await wiederholtPruefen(async () => ({ ok: ++n >= 3, n }), { timeoutMs: 5000, taktMs: 400, ...horloge });
    expect(spaet).toMatchObject({ ok: true, n: 3, versuche: 3 });
    n = 0;
    const nie = await wiederholtPruefen(async () => ({ ok: false, n: ++n }), { timeoutMs: 1000, taktMs: 400, ...horloge });
    expect(nie).toMatchObject({ ok: false, versuche: 4 });
    const kaputt = await wiederholtPruefen(async () => { throw new Error("contexte détruit"); }, { timeoutMs: 0, taktMs: 1, ...horloge });
    expect(kaputt).toMatchObject({ ok: false, fehler: "contexte détruit" });
  });

  it("⑧ la fausse caméra : les folies du geste, les drapeaux de Chrome, le décodage réel par jsQR", () => {
    expect(kameraFolien({})).toBe(null);
    expect(kameraFolien({ eingabe: { kamera: { qr: "MAT-0042" } } })).toEqual([{ text: "", sekunden: 2 }, { text: "MAT-0042", sekunden: 8 }]);
    expect(kameraFolien({ eingabe: { kamera: { folien: [{ text: "A" }, { text: "B", sekunden: 3 }] } } })).toEqual([{ text: "A", sekunden: 6 }, { text: "B", sekunden: 3 }]);
    expect(() => kameraFolien({ eingabe: { kamera: {} } })).toThrow(/sans qr ni folien/);
    const geschrieben = [], kopiert = [], gemacht = [];
    const r = kameraVorbereiten({
      wurzel: "/u/JosanV10/lauf4-kamera", konto: "p-vt2609-m03", folien: [{ text: "MAT-0042", sekunden: 8 }],
      schreiben: (p, f) => { geschrieben.push([p, f]); }, kopieren: (a, b) => kopiert.push([a, b]), mkdir: (d) => gemacht.push(d),
    });
    // Chrome ne lit fiablement la vidéo que SOUS le dossier du profil (mesure du 11.09)
    expect(r.profilDir).toBe(join("/u/JosanV10/lauf4-kamera", "kamera-p-vt2609-m03"));
    expect(r.y4m).toBe(join(r.profilDir, "josan-lauf4-kamera.y4m"));
    expect(gemacht).toEqual([r.profilDir]);
    expect(kopiert).toEqual([[join("/u/JosanV10/lauf4-kamera", "kamera-p-vt2609-m03.y4m"), r.y4m]]);
    expect(geschrieben[0][1]).toEqual([{ text: "MAT-0042", sekunden: 8 }]);
    expect(r.args).toEqual(kameraArgs(r.y4m));
    expect(r.args).toContain("--use-fake-device-for-media-stream");
    expect(r.args).toContain("--use-fake-ui-for-media-stream");
    expect(r.args[2]).toBe(`--use-file-for-fake-video-capture=${r.y4m}`);
    // le polyfill décode vraiment : jsQR, celle du banc de l'app, jamais un texte reposé d'avance
    const quelle = barcodeQuelle("self.jsQR = () => ({ data: 'MAT-0042' });");
    expect(quelle).toContain("window.BarcodeDetector = BarcodeDetector");
    expect(quelle).toContain("const module = undefined, exports = undefined, define = undefined;");
    expect(quelle).not.toMatch(/rawValue:\s*["'`]/);
    expect(barcodeQuelle()).toContain("jsQR");
  });

  it("⑩ l'adresse d'un écran vient de l'app elle-même ; l'ancre se cherche sous ses quatre écritures", () => {
    // le lundi de la semaine d'un jour (la fenêtre commence un jeudi)
    expect(montagVon("2026-11-26").toDateString()).toBe(new Date(2026, 10, 23).toDateString());
    expect(montagVon("2026-11-23").toDateString()).toBe(new Date(2026, 10, 23).toDateString());
    expect(montagVon("2026-11-29").toDateString()).toBe(new Date(2026, 10, 23).toDateString());
    // les adresses, construites par src/lib/navigation/adresse.js (clause 407)
    expect(schirmAdresse("plan", "2026-11-26")).toEqual({ pfad: "/plan/kw48-2026", view: "plan", volet: null });
    expect(schirmAdresse("plan", "2026-12-16")).toEqual({ pfad: "/plan/kw51-2026", view: "plan", volet: null });
    expect(schirmAdresse("datencenter", "2026-11-26")).toEqual({ pfad: "/datencenter", view: "datencenter", volet: null });
    expect(schirmAdresse("ma/stunden", "2026-11-26")).toEqual({ pfad: "/ma/stunden", view: "ma/stunden", volet: null });
    expect(schirmAdresse("/plan/kw48-2026/kasten-3", "2026-11-26")).toEqual({ pfad: "/plan/kw48-2026/kasten-3", view: null, volet: null });
    expect(schirmAdresse({ view: "plan", objekt: { art: "kasten", bi: 3 } }, "2026-11-26").pfad).toBe("/plan/kw48-2026/kasten-3");
    expect(() => schirmAdresse("ma/inconnu", "2026-11-26")).toThrow(/onglet du Mitarbeiter sans adresse/);
    // LA FORME DE LA MAISON, telle que les 877 gestes convertis l'écrivent :
    // la vue porte l'adresse, le volet et la précision sont gardés, nommés.
    expect(schirmForm("durchfuehrung › Zeiterfassung")).toMatchObject({ kopf: "durchfuehrung", volet: "Zeiterfassung" });
    expect(schirmForm("defizit (Wirtschaft)")).toMatchObject({ kopf: "defizit", volet: "Wirtschaft" });
    expect(schirmForm("antr (KOMMUNIKATION › Anträge)")).toMatchObject({ kopf: "antr", volet: "KOMMUNIKATION › Anträge" });
    for (const f of ["ma-tab:plan", "ma-tab-plan", "ma-plan", "ma/plan"]) expect(schirmForm(f), f).toMatchObject({ kopf: "ma/plan", volet: null });
    expect(schirmAdresse("durchfuehrung › Zeiterfassung", "2026-11-26")).toEqual({ pfad: "/durchfuehrung/kw48-2026", view: "durchfuehrung", volet: "Zeiterfassung" });
    expect(schirmAdresse("ma-tab:antr › Kraftstoff (étape ①)", "2026-11-26")).toEqual({ pfad: "/ma/antr", view: "ma/antr", volet: "Kraftstoff › étape ①" });
    expect(schirmAdresse("plan (Kasten)", "2026-11-26").volet).toBe("Kasten");
    // UN ONGLET NU EST UN ONGLET, POUR QUI N'A QUE DES ONGLETS (mesure du 12.10 :
    // 804 lectures de Mitarbeiter, contre 751 écrans de bureau qui portent les mêmes mots).
    expect(schirmAdresse("heute", "2026-11-26", { profil: "mitarbeiter" }).pfad).toBe("/ma/heute");
    expect(schirmAdresse("plan", "2026-11-26", { profil: "mitarbeiter" }).pfad).toBe("/ma/plan");
    expect(schirmAdresse("material", "2026-11-26", { profil: "mitarbeiter" }).pfad).toBe("/ma/material");
    expect(schirmAdresse("plan", "2026-11-26", { profil: "einsatzleiter" }).pfad).toBe("/plan/kw48-2026");
    expect(schirmAdresse("material", "2026-11-26", { profil: "lohn" }).pfad).toBe("/material/kw48-2026");
    expect(schirmAdresse("heute", "2026-11-26").pfad).toBe("/heute");          // sans profil, le mot reste une vue
    expect(schirmForm("heute", { profil: "mitarbeiter" })).toMatchObject({ kopf: "ma/heute", volet: null });
    expect(schirmForm("loehne", { profil: "mitarbeiter" })).toMatchObject({ kopf: "loehne", volet: null });
    // ce que l'app ne sait pas adresser jette, et le message dit pourquoi
    expect(() => schirmAdresse("Plan Entier", "2026-11-26")).toThrow(/n'est ni un id de vue, ni un titre de vue/);
    expect(() => schirmAdresse("", "2026-11-26")).toThrow(/non nommé/);
    // l'ancre : data-anker, data-testid, id, data-geste (épreuve ⑯) ; et la résolution du LAUF 3 quand elle en a une
    expect(ankerSelektor("bestaetigung.ja", {}))
      .toBe('[data-anker="bestaetigung.ja"],[data-testid="bestaetigung.ja"],#bestaetigung\\.ja,[data-geste="bestaetigung.ja"]');
    expect(ankerSelektor("nav-lupe", { "nav-lupe": ["schale-suche", "nav.favorit"] })).toMatch(/schale-suche.*nav\.favorit/);
    expect(ankerSelektor(".wp .jw-knopf", {})).toBe(".wp .jw-knopf");
    expect(() => ankerSelektor("", {})).toThrow(/ancre vide/);
  });

  it("⑨ le README ne nomme aucune option que le code n'a pas, et n'oublie aucune option du joueur", () => {
    const readme = readFileSync(join(ECRAN, "README.md"), "utf8");
    // TOUS LES OUTILS DONT LE README FAIT TAPER LA LIGNE DE COMMANDE, Y COMPRIS
    // CEUX D'UN AUTRE LOT. Le README documente aussi l'appel au comparateur
    // (`vergleich.mjs`, étape 3 bis), et ses options sont les siennes : exiger
    // qu'elles existent dans MES modules ferait rougir ce banc parce que le
    // README est devenu plus utile. La loi reste la même, la liste des outils
    // s'allonge, et le mauvais côté de la faute n'a pas changé : une option
    // nommée dans le README doit exister QUELQUE PART dans le code qu'on fait
    // taper.
    const code = ["spielen.mjs", "anmelden.mjs", "kopie.mjs", "pruefen.mjs", "leseplan.mjs", "couverture-minimale.mjs"]
      .map((f) => readFileSync(join(ECRAN, f), "utf8")).join("\n");
    const imCode = new Set([...code.matchAll(/"(--[a-z][a-z-]+)"/g)].map((m) => m[1]));
    // LE COMPARATEUR LIT SES OPTIONS AUTREMENT, et le banc doit le lire comme
    // il est : son analyseur est GÉNÉRIQUE (`a[argv[i].slice(2)] = …`,
    // vergleich.mjs:397), donc aucune option n'y apparaît entre guillemets.
    // On exige donc la preuve qu'il la LIT (`opt.<nom>`), ce qui est plus fort
    // que de la trouver citée dans son en-tête d'usage.
    const vergleich = readFileSync(join(ECRAN, "..", "vergleich.mjs"), "utf8");
    for (const m of vergleich.matchAll(/\bopt(?:ionen)?\.([a-z][a-z-]*)\b/g)) imCode.add(`--${m[1]}`);
    const imReadme = new Set([...readme.matchAll(/--[a-z][a-z-]+/g)].map((m) => m[0]));
    expect([...imReadme].filter((o) => !imCode.has(o))).toEqual([]);
    const spielen = readFileSync(join(ECRAN, "spielen.mjs"), "utf8");
    const spielenOptionen = [...spielen.matchAll(/(?:arg|flag)\("(--[a-z][a-z-]+)"/g)].map((m) => m[1]);
    expect([...new Set(spielenOptionen)].filter((o) => !imReadme.has(o))).toEqual([]);
    // et les trois commandes de kopie.mjs sont celles que le README fait taper
    for (const b of ["einfrieren", "pruefen", "servieren", "herunterladen"]) expect(readme, b).toContain(`kopie.mjs ${b}`);
  });

  it("⑪ une valeur s'interpole DANS l'ancre, et un chemin absent ne devient jamais du vide", () => {
    // Mesure de CET, 12.10 au soir : 15 portes sondées, 13 bloquées par la
    // STRUCTURE et non par les ancres. Les lignes d'une liste se visent par un
    // sélecteur composé — `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]`
    // (WoerterbuchSchirm.jsx:56-64), `mlv-storno-${eingabe.id}`
    // (MaterialLageVerbrauch.jsx:421-437) — et la forme « $eingabe.x » ne
    // valait que pour une chaîne ENTIÈRE.
    const e = { id: "K42", zelle: "mlv-zeile-7", vorher: "checked", n: 3, tief: { a: "x" } };
    expect(wertAufloesen('[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]', e))
      .toBe('[data-anker="woerterbuch-vorschlag"][data-id="K42"]');
    expect(wertAufloesen("mlv-storno-${eingabe.id}", e)).toBe("mlv-storno-K42");
    expect(wertAufloesen("a-${eingabe.id}-b-${eingabe.zelle}", e)).toBe("a-K42-b-mlv-zeile-7");
    expect(wertAufloesen("t-${eingabe.tief.a}", e)).toBe("t-x");
    // la forme entière garde le TYPE de la valeur ; l'interpolée rend une chaîne
    expect(wertAufloesen("$eingabe.n", e)).toBe(3);
    expect(wertAufloesen("${eingabe.n}", e)).toBe("3");
    // ce qui ne cite rien ne bouge pas, et ce qui n'est pas une chaîne non plus
    expect(wertAufloesen("df-knopf", e)).toBe("df-knopf");
    expect(wertAufloesen(7, e)).toBe(7);
    // UN CHEMIN ABSENT EST UNE FAUTE NOMMÉE, jamais du vide : une ancre à trou
    // cliquerait la mauvaise ligne, ou rien, et on appellerait ça un vert
    expect(() => wertAufloesen("x-${eingabe.absent}", e)).toThrow(/valeur introuvable : \$\{eingabe\.absent\}/);
    expect(() => wertAufloesen("x-${eingabe.id}", { id: null })).toThrow(/valeur introuvable/);
    expect(zitiertePfade("a-${eingabe.id}-b-${eingabe.tief.a}")).toEqual(["id", "tief.a"]);
    expect(zitiertePfade("rien")).toEqual([]);
    // deux appels de suite : aucun `lastIndex` ne traîne entre eux
    for (let i = 0; i < 3; i++) expect(wertAufloesen("mlv-storno-${eingabe.id}", e), `appel ${i}`).toBe("mlv-storno-K42");
    // et le juge le dit AVANT le premier clic
    expect(pruefeSchritte([{ klick: "a-${eingabe.absent}" }], {})).toEqual(["pas 0 : klick cite ${eingabe.absent}, que le geste ne porte pas"]);
    expect(pruefeSchritte([{ klick: "a-${eingabe.id}" }], e)).toEqual([]);
    expect(pruefeSchritte([{ klick: "a-${eingabe.absent}" }])).toEqual([]);     // sans eingabe, rien n'est cité

    // LES DEUX FORMES, et c'est un défaut mesuré par CET le 13.10 : seule la
    // forme accoladée était vérifiée, et la forme ENTIÈRE passait, donc un
    // geste sans la clef était compté JOUABLE par le juge puis levait
    // « valeur introuvable » AU JEU. Un faux vert est pire qu'un rouge :
    // personne ne va vérifier un vert, et le thermomètre comptait un jouable
    // qui ne l'était pas.
    expect(pruefeSchritte([{ klick: "$eingabe.absent" }], { x: 1 }))
      .toEqual(["pas 0 : klick cite $eingabe.absent, que le geste ne porte pas"]);
    expect(pruefeSchritte([{ klick: "$eingabe.x" }], { x: "a" })).toEqual([]);
    // le périmètre et non la ligne : les DEUX appelants de `zitiertePfade`
    // sont réparés par la même définition, celui-ci et `fehlendeWerte`
    expect(zitiertePfade("$eingabe.a.b")).toEqual(["a.b"]);
    expect(zitiertePfade("x-${eingabe.id}-${eingabe.n}")).toEqual(["id", "n"]);
    expect(zitiertePfade("plan")).toEqual([]);
    // `fehlendeWerte` prend le GESTE, pas son `eingabe` : c'est le second
    // appelant de `zitiertePfade`, et il est réparé par la même définition.
    expect(fehlendeWerte({ schritte: [{ klick: "$eingabe.zielOrt" }] }, { eingabe: {} })).toEqual(["zielOrt"]);
    expect(fehlendeWerte({ schritte: [{ klick: "$eingabe.zielOrt" }] }, { eingabe: { zielOrt: "x" } })).toEqual([]);

    // ET LA MOITIÉ INVISIBLE DU MÊME DÉFAUT, trouvée en lisant le périmètre :
    // le juge appelait `pruefeSchritte(schritte)` SANS `eingabe`, donc la
    // vérification des chemins cités ne tournait pas du tout de son côté,
    // pendant que le joueur la faisait. Le banc tient la ligne dans la source.
    const juge = readFileSync(join(ECRAN, "pruefen.mjs"), "utf8");
    expect(juge).toMatch(/pruefeSchritte\(schritte, g\.eingabe \|\| \{\}\)/);
    const g = {
      id: "2026-11-26|x", tag: "2026-11-26", uhr: "2026-11-26T06:00", quelle: "v3",
      akteur: { profil: "gf", konto: "p-rolle-chefin" }, tor: "x.y", erwartet: { ergebnis: "ok" },
      deckt: [], text: "t", eingabe: { autre: 1 },
      rezept: { schirm: "todos", schritte: [{ klick: "$eingabe.zielOrt" }] },
    };
    expect(pruefeGesteAmSchirm(g, {}).join(" | ")).toMatch(/klick cite \$eingabe\.zielOrt, que le geste ne porte pas/);
  });

  it("⑫ `zustand` se résout aussi : un seul gabarit pour le retrait et pour la rendue", () => {
    // `{ "lies": "$eingabe.zelle", "zustand": "$eingabe.vorher" }` : la même
    // recette sert au retrait (case cochée avant le clic) et à la rendue.
    const r = schritteAufloesen([{ lies: "$eingabe.zelle", zustand: "$eingabe.vorher" }], { zelle: "mlv-zeile-7", vorher: "checked" });
    expect(r).toEqual([{ lies: "mlv-zeile-7", zustand: "checked" }]);
    const r2 = schritteAufloesen([{ lies: "$eingabe.zelle", zustand: "$eingabe.vorher" }], { zelle: "mlv-zeile-7", vorher: "unchecked" });
    expect(r2[0].zustand).toBe("unchecked");
    // et l'état négatif se lit vraiment dans les attributs (seite.mjs)
    expect(zustandPasst({ zustand: { checked: "false" } }, "unchecked")).toBe(true);
    expect(zustandPasst({ zustand: { checked: "true" } }, "unchecked")).toBe(false);
    expect(zustandPasst({ zustand: { checked: "true" } }, "checked")).toBe(true);
    expect(zustandPasst({ zustand: { expanded: "false" } }, "unexpanded")).toBe(true);
    expect(zustandPasst({ zustand: { selected: "false" } }, "unselected")).toBe(true);
  });

  it("⑬ trois défauts mesurés par CET : braucht sur un refus, le double clic sur une boîte, et l'ancre non résolue", () => {
    const kat = new Map([["f", { familie: "f", toren: ["t.x"], braucht: ["grund", "betrag"], schritte: [{ fuelle: "f-grund", wert: "$eingabe.grund" }, { klick: "lohn.speichern" }] }]]);

    // (a) L'ANCRE DE LA RETOMBÉE EST RÉSOLUE. L'essai interdit la vise
    // directement (`verbotSpielen`), sans passer par `schritteAufloesen` :
    // rendue telle quelle, elle ferait chercher un `${eingabe.id}` littéral.
    const kat2 = new Map([["g", { familie: "g", toren: ["t.y"], schritte: [{ klick: "mlv-storno-${eingabe.id}" }] }]]);
    expect(aktionsAnker({ tor: "t.y", eingabe: { id: "K42" } }, kat2, rezeptFuerGeste)).toBe("mlv-storno-K42");
    expect(() => aktionsAnker({ tor: "t.y", eingabe: {} }, kat2, rezeptFuerGeste)).toThrow(/valeur introuvable/);
    // l'ancre propre du geste se résout aussi
    expect(aktionsAnker({ rezept: { anker: ["z-${eingabe.id}"] }, eingabe: { id: "K7" } })).toBe("z-K7");

    // (b) LE DOUBLE CLIC QUAND UNE CONFIRMATION SUIT. Le second clic d'un vrai
    // double clic tomberait sur le voile de la boîte, qui l'ANNULE
    // (Bestaetigen.jsx:76-77) : le geste finirait par une annulation et on
    // appellerait ça un double clic joué.
    expect(mitDoppelklick([{ klick: "loeschen" }, { bestaetige: true }]))
      .toEqual([{ klick: "loeschen" }, { bestaetige: true }, { klick: "loeschen" }, { bestaetige: true }]);
    // sans boîte, c'est bien un vrai double clic
    expect(mitDoppelklick([{ klick: "a", nav: true }, { klick: "lohn.speichern" }]))
      .toEqual([{ klick: "a", nav: true }, { doppelklick: "lohn.speichern" }]);
    // le dernier clic qui agit est DANS la boîte : rien à rejouer, il se double
    expect(mitDoppelklick([{ klick: "oeffnen", nav: true }, { klick: "fg.bestaetigen" }]))
      .toEqual([{ klick: "oeffnen", nav: true }, { doppelklick: "fg.bestaetigen" }]);
    expect(kat.size).toBe(1);
  });

  it("⑭ le DSL sait déposer un fichier et tracer une signature, et les deux ÉCRIVENT", () => {
    // 62 gestes en dépendaient : urlaubVorlageSetzen (8), belegEinreichen (35),
    // belegErgaenzen (6), dokumentAblage.unterschreiben (13).
    expect(schrittArt({ lade: "kf-beleg-datei", name: "beleg.png" })).toBe("lade");
    expect(schrittArt({ zeichne: "dok-signatur" })).toBe("zeichne");
    // ils agissent, donc ils ne se jouent JAMAIS à blanc
    expect(schreibt({ lade: "x", name: "a.pdf" })).toBe(true);
    expect(schreibt({ zeichne: "x" })).toBe(true);
    expect(trockenAnker([{ lade: "kf-beleg-datei", name: "a.pdf" }, { klick: "apres" }]))
      .toEqual({ geprueft: ["kf-beleg-datei"], ungeprueft: ["apres"] });
    // un dépôt sans nom de fichier est une faute nommée
    expect(pruefeSchritte([{ lade: "x" }])).toEqual(["pas 0 : lade sans name (le nom du fichier déposé)"]);
    expect(pruefeSchritte([{ lade: "", name: "a.pdf" }])).toEqual(["pas 0 : lade sans ancre"]);
    expect(pruefeSchritte([{ zeichne: "" }])).toEqual(["pas 0 : zeichne sans ancre"]);
    expect(pruefeSchritte([{ lade: "x", name: "a.pdf" }, { zeichne: "y" }])).toEqual([]);
    // le nom du fichier s'interpole comme le reste
    expect(schritteAufloesen([{ lade: "x", name: "${eingabe.fname}" }], { fname: "Urlaubsantrag-Vorlage-2026.pdf" })[0].name)
      .toBe("Urlaubsantrag-Vorlage-2026.pdf");
  });

  it("⑮ le fichier d'épreuve est fabriqué en mémoire : aucun fichier dans le dépôt, aucun du PC", () => {
    // Le geste nomme le nom et le type, l'exécuteur fabrique le plus petit
    // contenu VALIDE de ce type : rien à versionner, rien à trouver sur le PC.
    const pdf = probeDatei("Urlaubsantrag-Vorlage-2026.pdf");
    expect(pdf).toMatchObject({ name: "Urlaubsantrag-Vorlage-2026.pdf", mimeType: "application/pdf" });
    expect(pdf.buffer.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    const png = probeDatei("beleg.png");
    expect(png.mimeType).toBe("image/png");
    expect([...png.buffer.subarray(1, 4)]).toEqual([0x50, 0x4e, 0x47]);        // « PNG »
    expect(probeDatei("notiz.txt").mimeType).toBe("text/plain");
    expect(probeDatei("x", "image/png").mimeType).toBe("image/png");           // le type nommé gagne
    for (const n of ["a.pdf", "b.png", "c.txt"]) expect(probeDatei(n).buffer.length).toBeGreaterThan(0);
  });

  it("⑯ `data-geste` est la QUATRIÈME écriture d'une ancre : l'app la pose, l'exécuteur la lit", () => {
    // Découverte du lot K16V, décision de la coordination du 13.10 : des
    // boutons réels portent `data-geste` (le bouton générique `dossier.geste`
    // de DossierSchirm.jsx s'y désambigue, FgVorschlaege.jsx en pose aussi).
    // Ne reconnaître que `data-anker`, `data-testid` et `id` fabriquait des
    // « sans ancre » FAUX sur des ancres que l'APP pose elle-même.
    const s = ankerSelektor("dossier.geste", {});
    expect(s).toContain('[data-anker="dossier.geste"]');
    expect(s).toContain('[data-testid="dossier.geste"]');
    expect(s).toContain('[data-geste="dossier.geste"]');
    expect(s).toContain("#dossier\\.geste");
    expect(ankerSelektor("wieder-aktivieren", {})).toContain('[data-geste="wieder-aktivieren"]');
    // un sélecteur DÉJÀ ÉCRIT n'est pas une ancre : on ne lui colle rien
    expect(ankerSelektor(".btn-prim", {})).toBe(".btn-prim");
    expect(ankerSelektor('[data-geste="x"]', {})).toBe('[data-geste="x"]');
    // la résolution du LAUF 3 donne plusieurs ancres : chacune a ses quatre écritures
    const r = ankerSelektor("nav-lupe", { "nav-lupe": ["schale-suche", "nav.favorit"] });
    expect(r).toContain('[data-geste="schale-suche"]');
    expect(r).toContain('[data-geste="nav.favorit"]');
    // et l'interpolation reste la façon de viser UNE ligne précise
    expect(wertAufloesen('[data-anker="dossier.geste"][data-geste="${eingabe.geste}"]', { geste: "wieder" }))
      .toBe('[data-anker="dossier.geste"][data-geste="wieder"]');
  });

  it("⑰ ce qui est ouvert par-dessus l'écran se referme, SAUF une boîte de question", async () => {
    // Mesuré au navigateur par la fenêtre de la porte 3 le 13.10 : la fiche du
    // Datencenter s'ouvre en modal dont le fond `.modal-bg` intercepte TOUS
    // les clics, et c'est ce qui a arrêté sa première passe. Sans fermeture,
    // les pas suivants échouent sur un sol muet et on lit ça comme des ancres
    // absentes.
    const seite = async (modal) => {
      const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene({ modal }) } });
      const ctx = await browser.newContext({ storageState: fakeState("p-rolle-lohn") });
      return { page: await ctx.newPage(), ctx };
    };
    // rien d'ouvert : rien à faire
    const vide = await seite(null);
    expect(await fensterSchliessen(vide.page)).toMatchObject({ geschlossen: false, grund: "rien par-dessus l'écran" });

    // une fiche ouverte, avec son « × » : refermée, et le fait est dit
    const fiche = await seite({ titel: "Nachweis 2026-11", mitX: true });
    const r1 = await fensterSchliessen(fiche.page);
    expect(r1.geschlossen).toBe(true);
    expect(r1.grund).toMatch(/« Nachweis 2026-11 » refermée par son « × »/);

    // UNE BOÎTE DE QUESTION NE SE FERME PAS : son « × » annulerait la demande
    const frage = await seite({ titel: "Wirklich löschen?", frage: true, mitX: true });
    const r2 = await fensterSchliessen(frage.page);
    expect(r2.geschlossen).toBe(false);
    expect(r2.grund).toMatch(/se répond par « bestaetige », elle ne se ferme pas/);
    expect(frage.page.journal.some((j) => j.tat === "click")).toBe(false);   // RIEN n'a été cliqué

    // une fenêtre sans « × » : on le DIT, au lieu de cliquer au hasard pour sortir
    const sans = await seite({ titel: "Sans sortie" });
    expect((await fensterSchliessen(sans.page)).grund).toMatch(/ne porte pas de « × »/);

    // le « × » cliqué mais la fenêtre reste : on ne prétend pas l'avoir fermée
    const collante = await seite({ titel: "Collante", mitX: true, schliesst: false });
    const r4 = await fensterSchliessen(collante.page);
    expect(r4.geschlossen).toBe(false);
    expect(r4.grund).toMatch(/est toujours là/);
  });

  it("⑱ une preuve d'ancre n'écrit jamais dans le monde : seuls les pas qui agissent cliquent", () => {
    // Règle demandée par la porte 3 le 13.10, après avoir trouvé
    // `assistent.befehl.ja` NÉ ET ACTIF à l'écran : elle l'a compté et ne l'a
    // jamais cliqué, ce qui était la bonne conduite.
    const quelle = readFileSync(join(ECRAN, "seite.mjs"), "utf8");
    // les seules lignes qui cliquent appartiennent à klicken, waehlen, au choix
    // de profil et à la fermeture d'une fenêtre : jamais à une lecture
    const zeilen = quelle.split("\n");
    const klicks = zeilen.map((z, i) => [i + 1, z]).filter(([, z]) => /\.(click|dblclick)\(/.test(z));
    expect(klicks.length).toBeGreaterThan(0);
    for (const [nr] of klicks) {
      const kopf = zeilen.slice(0, nr).reverse().find((x) => /^export (async )?function |^async function |^function /.test(x)) || "";
      const name = (/function (\w+)/.exec(kopf) || [])[1] || "(inconnue)";
      expect(["klicken", "waehlen", "ankommen", "fensterSchliessen"], `ligne ${nr} dans ${name}`).toContain(name);
    }
    // et la lecture ne clique pas : ni befundLesen, ni lesenPruefen
    for (const f of ["befundLesen", "lesenPruefen", "zahlLesen", "wertPasst", "zustandPasst"]) {
      const i = quelle.indexOf(`function ${f}`);
      expect(i, f).toBeGreaterThan(0);
      const corps = quelle.slice(i, quelle.indexOf("\nexport ", i + 10));
      expect(corps, f).not.toMatch(/\.(click|dblclick)\(/);
    }
  });

  it("⑲ une ancre qui EST le panneau ne se clique pas, et un verbe qui agit n'ouvre rien", async () => {
    // Mesuré par M3 le 13.10 : `plan.import-vorschau` EST le `div.modal-bg`
    // (App.jsx:3185), et son onClick FERME quand on touche le fond. Cliquer
    // cette ancre referme le panneau qu'on voulait ouvrir. Pire pour ce lot :
    // cette ancre est LISTÉE comme ancre de volet dans le registre de l'app
    // (schirme-nach-abbildung.json:1441), donc dans la table que
    // `voletOeffnen` clique.
    const seite = async (anker) => {
      const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene({ anker }) } });
      const ctx = await browser.newContext({ storageState: fakeState("p-rolle-lohn") });
      return await ctx.newPage();
    };
    const fond = await seite({ "plan.import-vorschau": [{ tag: "div", klassen: ["modal-bg"] }] });
    const k = await klicken(fond, "plan.import-vorschau", { timeoutMs: 300 });
    expect(k.ok).toBe(false);
    expect(k.art).toBe("panneau");
    expect(k.grund).toMatch(/EST le panneau.*se referme en se faisant cliquer.*sa présence vaut constat/s);
    expect(fond.journal.some((j) => j.tat === "click")).toBe(false);          // RIEN n'a été cliqué
    // un vrai bouton se clique, lui
    const knopf = await seite({ "df-volet-zeit": [{ tag: "button" }] });
    expect((await klicken(knopf, "df-volet-zeit", { timeoutMs: 300 })).ok).toBe(true);

    // LES VERBES QUI AGISSENT, liste déclarée et jamais devinée
    // L'ENSEMBLE, PAS LE COMPTE : la liste est DÉCLARÉE (transmise par la
    // coordination le 13.10), donc la comparer entière est plus strict qu'un
    // nombre, qui laisserait passer un verbe échangé contre un autre.
    expect([...AKT_VERBEN].sort()).toEqual([
      "abrechnen", "abschliessen", "absenden", "anlegen", "ausfuehren", "bestaetigen", "buchen",
      "erfassen", "freigeben", "ja", "loeschen", "melden", "nein", "senden", "speichern",
      "starten", "uebertragen", "zuordnen",
    ]);
    expect(istAktAnker("bestaetigung.ja")).toBe(true);
    expect(istAktAnker("lohn.speichern")).toBe(true);
    expect(istAktAnker("mat-ausfuehren")).toBe(true);
    expect(istAktAnker("df-volet-zeit")).toBe(false);
    expect(istAktAnker("ze-abschluss")).toBe(false);                          // « abschluss » n'est pas « abschliessen »

    // et `voletOeffnen` ne paie pas une OUVERTURE avec un acte
    const volet = await seite({ "ze-abschluss": [{ tag: "button" }] });
    const r = await voletOeffnen(volet, { anker: "jamais-la", voletAnker: "lohn.speichern" }, { timeoutMs: 300 });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/lohn\.speichern non cliqué : verbe qui agit/);
    expect(volet.journal.some((j) => j.tat === "click")).toBe(false);
  });

  it("⑳ LA LOI DES TROIS FORMES, sur les deux cas réels qui l'ont motivée", () => {
    // Décision de la coordination du 13.10 : `data-anker`, `data-testid` et
    // `data-geste` sont tous les trois des ancres que l'APP pose. Une ancre
    // que l'app pose et que l'outil ignore fabrique des « sans ancre » FAUX.
    // Ce lot tient la moitié « juge et exécuteur » ; K12 tient les deux
    // sources déclarantes, et les deux moitiés vont au même train.
    //
    // CAS DE K16V : le bouton générique, désambigué par `data-geste`
    // (DossierSchirm.jsx), six gestes de `dossierRepository` y passent.
    const g = ankerSelektor("dossier.geste", {});
    expect(g).toContain('[data-geste="dossier.geste"]');
    // viser UNE ligne précise se fait par l'interpolation, pas par une devinette
    expect(wertAufloesen('[data-anker="dossier.geste"][data-geste="${eingabe.geste}"]', { geste: "wieder" }))
      .toBe('[data-anker="dossier.geste"][data-geste="wieder"]');

    // CAS DE K12 : une ancre CONSTRUITE, portée en `data-testid`. L'app écrit
    // `data-testid={"bericht-setz-" + s}` (BerichtEingang.jsx:112) pour la
    // porte `koordinationRepository.berichtStatusSetzen`. Il faut les DEUX
    // moitiés : résoudre la construction, et lire cet attribut là.
    const gebaut = wertAufloesen("bericht-setz-${eingabe.statut}", { statut: "freigegeben" });
    expect(gebaut).toBe("bericht-setz-freigegeben");
    const sel = ankerSelektor(gebaut, {});
    expect(sel).toContain('[data-testid="bericht-setz-freigegeben"]');
    expect(sel).toContain('[data-anker="bericht-setz-freigegeben"]');
    expect(sel).toContain('[data-geste="bericht-setz-freigegeben"]');
    // et l'attribut existe VRAIMENT dans l'app, sous cette forme construite :
    // si la source changeait d'attribut, ce banc le dirait
    const app = readFileSync(join(ECRAN, "..", "..", "..", "..", "src", "modules", "koordination", "components", "BerichtEingang.jsx"), "utf8");
    expect(app).toContain('data-testid={"bericht-setz-" + s}');
    // les trois attributs sont là, et dans cet ordre, pour toute ancre nommée
    const ordre = ankerSelektor("x-y", {}).split(",");
    expect(ordre.map((o) => o.replace(/[="].*/, ""))).toEqual(["[data-anker", "[data-testid", "#x-y", "[data-geste"]);
  });
});

// ⑪ 05.11.2026 — LA CONDITION D'UN PAS (`wenn` / `wennNicht`), pour
// « ouvre le Kasten du chantier s'il existe, sinon crée-le » (rz-el-schicht).
describe("⓫ la condition d'un pas", () => {
  it("se lit, se résout dans eingabe, et ses fautes se nomment", async () => {
    const { bedingungVon, BEDINGUNGEN } = await import("../../../scripts/v10/lauf4/ecran/schritte.mjs");
    expect(BEDINGUNGEN).toEqual(["wenn", "wennNicht"]);
    expect(bedingungVon({ klick: "a", wenn: "z" })).toEqual({ anker: "z", da: true });
    expect(bedingungVon({ klick: "a", wennNicht: "z" })).toEqual({ anker: "z", da: false });
    expect(bedingungVon({ klick: "a" })).toBe(null);
    const [s] = schritteAufloesen([{ klick: "x", wenn: '[title="${eingabe.n}"]' }], { n: "B05" });
    expect(s.wenn).toBe('[title="B05"]');
    expect(pruefeSchritte([{ klick: "a", wenn: "b", wennNicht: "c" }])).toEqual(["pas 0 : wenn et wennNicht à la fois"]);
    expect(pruefeSchritte([{ klick: "a", wennNicht: " " }])).toEqual(["pas 0 : wennNicht sans ancre"]);
    expect(pruefeSchritte([{ klick: "a", wenn: "${eingabe.fehlt}" }], {})[0]).toContain("wenn cite");
  });

  it("rz-el-schicht ne pose un Kasten neuf que si la ligne du chantier manque, et ne reclique jamais un jour actif", () => {
    const r = JSON.parse(readFileSync(join(ECRAN, "rezepte", "rz-el-schicht.json"), "utf8"));
    expect(pruefeSchritte(r.schritte)).toEqual([]);
    const poser = r.schritte.find((x) => x.klick === "einsatzleiter-plan-kasten-poser");
    const oeffnen = r.schritte.find((x) => x.nav && x.wenn);
    expect(poser.wennNicht).toBe(oeffnen.wenn);
    expect(oeffnen.klick).toContain('[data-anker="wochenplan.zeile"]');
    const tag = r.schritte.find((x) => typeof x.klick === "string" && x.klick.includes("kasten.tag"));
    expect(tag.klick).toContain(":not(.on)");
    expect(tag.wenn).toBe(tag.klick);
  });
});

// ⑫ 05.11.2026 — LA MESURE D'UN PAS (`miss`), pour lier rz-el-schicht à la
// ligne qu'il ajoute dans un Kasten réutilisé (relecture de 38810b96e).
describe("⓬ la mesure d'un pas", () => {
  it("se cite après avoir été prise, se remplace au jeu, et ses fautes se nomment", async () => {
    const { messEinsetzen, messSoll, messPfade, SCHRITT_ARTEN } = await import("../../../scripts/v10/lauf4/ecran/schritte.mjs");
    expect(SCHRITT_ARTEN).toContain("miss");
    expect(schreibt({ miss: "a", als: "n" })).toBe(false);          // lecture seule : jouée à blanc
    expect(messPfade('[data-zeile="${mess.neu}"]')).toEqual(["neu"]);
    expect(messPfade("$mess.n")).toEqual(["n"]);
    expect(messEinsetzen({ waehle: '[data-zeile="${mess.neu}"]', text: "x" }, { neu: 3 }).waehle).toBe('[data-zeile="3"]');
    expect(messEinsetzen({ miss: "a", soll: "$mess.n", plus: 1 }, { n: 2 }).soll).toBe(2);
    expect(messSoll({ miss: "a", soll: 2, plus: 1 })).toBe(3);
    expect(messSoll({ miss: "a", als: "n" })).toBe(null);
    expect(() => messEinsetzen({ warte: '[data-zeile="${mess.neu}"]' }, {})).toThrow(/mesure introuvable/);
    // une mesure citée AVANT d'être prise
    expect(pruefeSchritte([{ warte: '[x="${mess.n}"]' }, { miss: "a", als: "n" }])).toEqual(["pas 0 : warte cite ${mess.n}, qu'aucun pas miss antérieur ne mesure"]);
    expect(pruefeSchritte([{ miss: "a", als: "n" }, { warte: '[x="${mess.n}"]' }])).toEqual([]);
    expect(pruefeSchritte([{ miss: "a" }])).toEqual(["pas 0 : miss sans als ni soll (une mesure que personne ne lit)"]);
    expect(pruefeSchritte([{ miss: "a", als: "a.b" }])[0]).toMatch(/als n'est pas un nom simple/);
    expect(pruefeSchritte([{ miss: "a", als: "n", plus: 1 }])).toEqual(["pas 0 : miss, plus sans soll"]);
    expect(pruefeSchritte([{ miss: "a", als: "n" }, { miss: "a", soll: "$mess.n", plus: 1.5 }])).toEqual(["pas 1 : miss, plus n'est pas un entier"]);
    expect(pruefeSchritte([{ miss: " ", als: "n" }])).toEqual(["pas 0 : miss sans ancre"]);
  });

  it("rz-el-schicht vise la ligne AJOUTÉE : compte avant « + », exactement une de plus après, data-zeile la plus grande", () => {
    const r = JSON.parse(readFileSync(join(ECRAN, "rezepte", "rz-el-schicht.json"), "utf8"));
    expect(pruefeSchritte(r.schritte)).toEqual([]);
    const s = r.schritte;
    const plus = s.findIndex((x) => typeof x.klick === "string" && x.klick.includes("kasten.mitarbeiter-plus"));
    const vor = s.slice(0, plus), nach = s.slice(plus + 1);
    // avant « + » : le nombre de lignes de la carte, et celui des lignes de cet homme sur ce chantier
    expect(vor.find((x) => x.als === "zeilenVorher").miss).toMatch(/\.k2-day:has\(.*\) \[data-anker="k2-funktion"\]$/);
    expect(vor.find((x) => x.als === "maVorher").miss).toContain('[data-ma="${eingabe.maId}"][data-baustelle="${eingabe.baustelleName}"]');
    // après : exactement une ligne de plus, puis la ligne neuve = data-zeile la plus grande
    expect(nach[0]).toMatchObject({ soll: "$mess.zeilenVorher", plus: 1 });
    expect(nach[1]).toMatchObject({ attr: "data-zeile", als: "neueZeile" });
    // AUCUN pas après « + » ne vise une ligne par data-ma="" seul, ni ne relit sans la ligne neuve
    const zielen = nach.filter((x) => x.waehle || x.fuelle || x.warte);
    expect(zielen.map((x) => Object.keys(x)[0])).toEqual(["waehle", "fuelle", "warte"]);
    for (const x of zielen) expect(x.waehle || x.fuelle || x.warte).toContain('[data-zeile="${mess.neueZeile}"]');
    expect(nach.find((x) => x.warte).warte).toContain('[data-ma="${eingabe.maId}"][data-baustelle="${eingabe.baustelleName}"]');
    // et la relecture finale exige une ligne de cet homme DE PLUS qu'avant
    expect(s[s.length - 1]).toMatchObject({ soll: "$mess.maVorher", plus: 1 });
    expect(s[s.length - 1].miss).toBe(vor.find((x) => x.als === "maVorher").miss);
  });
});

describe("26.11 · la famille d'un sélecteur à trou (essais interdits k10 #deckung)", () => {
  it("réduit chaque sélecteur à ce qui ne désigne pas la ligne, et nomme les chemins manquants", () => {
    const f = familienAufloesen([
      { klick: '[data-testid="fnl-wahl-${eingabe.maId}-${eingabe.codes.0}"]' },
      { klick: '[data-anker="nk.dossier"][data-nk="${eingabe.id}"] [data-anker="nk.geste.schliessen"]', nav: true },
      { fuelle: '[data-anker="nk.panel.schliessen-text"] textarea', wert: "$eingabe.text" },
      { klick: '.rg-card.vorschlag:has-text("${eingabe.baustelle}"):has-text("${eingabe.nr}") button' },
      { klick: "mlv-storno-${eingabe.id}" },
      { klick: '[data-x="${eingabe.da}"]' },
    ], { da: 7 });
    expect(f.schritte.map((s) => s.klick || s.fuelle)).toEqual([
      '[data-testid^="fnl-wahl-"]',
      '[data-anker="nk.dossier"][data-nk] [data-anker="nk.geste.schliessen"]',
      '[data-anker="nk.panel.schliessen-text"] textarea',
      ".rg-card.vorschlag button",
      '[data-x="7"]',
    ]);
    expect(f.schritte[2]).toMatchObject({ luecke: true, wert: undefined });
    expect(f.luecken.sort()).toEqual(["baustelle", "codes.0", "id", "maId", "nr", "text"]);
    expect(familienWaehler("ohne-trou")).toBe("ohne-trou");
  });
  it("relecture E2 : un filtre de ligne sans préfixe littéral se réduit à sa famille d'attribut, jamais à l'ancre nue", () => {
    // `[data-fuhrpark-key="${eingabe.id}"] [data-anker="…"]` rendait l'ancre NUE :
    // son absence devenait « aktion-fehlt » (refus prouvé) sur une scène vide.
    const f = familienAufloesen([{ klick: '[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]' }], {});
    expect(f.schritte.map((s) => s.klick)).toEqual(['[data-fuhrpark-key] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]']);
    expect(familienAufloesen([{ klick: '[data-falte="${eingabe.bereich}"] summary' }], {}).schritte[0].klick).toBe("[data-falte] summary");
    expect(familienAufloesen([{ klick: '[data-anker="x"][data-id="${eingabe.id}"]' }], {}).schritte[0].klick).toBe('[data-anker="x"][data-id]');
    // une pseudo-classe à trou qui, retirée, laisserait l'ancre nue : le pas tombe
    expect(familienAufloesen([{ klick: '[data-anker="y"]:has-text("${eingabe.name}")' }], {}).schritte).toEqual([]);
  });
  it("le dernier pas qui écrit se compte sans les pas de navigation", () => {
    expect(letzterSchreibIndex([{ klick: "a" }, { klick: "b" }, { klick: "c", nav: true }])).toBe(1);
    expect(letzterSchreibIndex([{ klick: "c", nav: true }])).toBe(-1);
  });
});

describe("26.11 · la cloche est une liste d'avis", () => {
  it("une valeur en chaîne sur la cloche se lit « contenu dans » ; ailleurs, rien ne change", () => {
    expect(wertPasst({ text: "3", wert: null, anzeige: null }, "Schreibrecht entzogen")).toBe(false);
    expect(wertPasst({ text: "3 Schreibrecht entzogen Schwarzes Brett" }, glockeWert("glocke", "Schreibrecht entzogen"))).toBe(true);
    expect(glockeWert("lohn.zeile", "x")).toBe("x");
    expect(glockeWert("glocke", 3)).toBe(3);
  });
});

