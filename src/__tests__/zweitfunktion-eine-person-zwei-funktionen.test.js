// ============================================================
//  17.09.2026 — ZWEITFUNKTION : une personne, deux fonctions le même jour.
//
//  Décision de Wilfrid (17.09.2026), mot pour mot : « ein Feld „Zweitfunktion"
//  an der Planzeile. Wochenplan und Nachweis zeigen dann „300 SAS / 250 BAE".
//  Für den Lohn zählt nur die erste » ; et, du 16.09 : « c'est 1 personne
//  qui a 2 fonctions en même temps ». La Dispo écrivait « SAS/BAE ».
//
//  Ce que ce banc épingle, un point par étage :
//    ① l'écriture « 300 SAS / 250 BAE » et sa découpe ;
//    ② la cellule vide connaît le champ, le stockage le garde SANS gonfler
//       les semaines qui n'en ont pas (index 6, même doctrine que maId) ;
//    ③ les tables P1 (sidecar) font l'aller-retour sans perte ;
//    ④ l'Einsatz porte la seconde fonction, normalisée ;
//    ⑤ LA PORTE juge les papiers des DEUX fonctions ;
//    ⑥ la décision de cellule : la seconde suit la première, jamais la même,
//       et la fonction d'une cellule occupée passe la porte ;
//    ⑦ « Team vom Vortag » recopie la paire ;
//    ⑧ le classeur Baukasten lit « 300 SAS / 250 BAE » ;
//    ⑨ le Nachweis écrit les deux dans « als », compte les heures sous la
//       première seulement ;
//    ⑩ Sakra et PSA regardent les deux fonctions ;
//    ⑪ l'écran : le second menu, ses textes dans les cinq langues, son style.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as XLSX from "xlsx";
import { funktionAnzeige, funktionenTeilen, funktionKurz, DOPPELFUNKTIONEN_STANDARD,
  doppelfunktionenVon, doppelfunktionOptionen, normDoppelfunktionen } from "../lib/funktionen.js";
import { funktionAnzeige as funktionAnzeigeViaWoche, packWeek, unpackWeek, emptyBlock,
  weekEinsaetze, sakraOf } from "../lib/woche.js";
import { isSakraEinsatz, normSd, statusWirkung } from "../lib/lohn.js";
import { psaFor, psaFuer, safeFor, safeFuer } from "../lib/psa.js";
import { teamVomVortagAnwenden } from "../lib/vortag.js";
import { parseWorkbook } from "../lib/excel.js";
import { leereZelle, leereZeile, darfEingeplantWerden, planungsKontext, zellenEntscheidung,
  sperrText, SPERRE } from "../modules/einsatzsteuerung/logic.js";
import { weekToRows, rowsToWeek } from "../data/repositories/planung.js";
import { nachweisMonat } from "../modules/lohn/nachweis.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import auto from "../i18n.auto.js";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

const NAME = "Zwei Funktionen";
const MA = { id: "m1", name: NAME };
const MONTAG = "2026-09-07T00:00:00.000Z";           // lundi 07.09.2026
const WOCHE = "07.09-13.09.26";

/** Une semaine comme l'écran la produit : un Kasten, le lundi occupé, deux
 *  lignes — la première tient deux fonctions, la seconde une seule. */
function woche({ zweit = "250 BAE", erste = "300 SAS" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Baustelle Test";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "DB Netz", anr: "A1" };
  b.pers = [leereZeile(), leereZeile()];
  b.pers[0].perDay[0] = { ...leereZelle(), funktion: erste, zweitfunktion: zweit, gemeldet: NAME, maId: "m1" };
  b.pers[1].perDay[0] = { ...leereZelle(), funktion: "100 SI", gemeldet: "Eine Funktion" };
  return { tag: WOCHE, monday: MONTAG, blocks: [b] };
}

describe("① l'écriture « 300 SAS / 250 BAE »", () => {
  it("affiche les deux, ou la seule qu'il y a — jamais une barre orpheline", () => {
    expect(funktionAnzeige("300 SAS", "250 BAE")).toBe("300 SAS / 250 BAE");
    expect(funktionAnzeige("300 SAS", "")).toBe("300 SAS");
    expect(funktionAnzeige("300 SAS")).toBe("300 SAS");
    expect(funktionAnzeige("", "250 BAE")).toBe("250 BAE");
    expect(funktionAnzeige("", "")).toBe("");
    expect(funktionAnzeige(undefined, undefined)).toBe("");
  });
  it("se découpe en ses deux fonctions ; une écriture simple reste simple", () => {
    expect(funktionenTeilen("300 SAS / 250 BAE")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(funktionenTeilen("300 SAS/250 BAE")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(funktionenTeilen("100 SI")).toEqual({ funktion: "100 SI", zweitfunktion: "" });
    expect(funktionenTeilen("")).toEqual({ funktion: "", zweitfunktion: "" });
  });
  it("App.jsx reçoit l'affichage par woche.js, comme le reste du catalogue", () => {
    expect(funktionAnzeigeViaWoche).toBe(funktionAnzeige);
  });
});

describe("② la cellule et son stockage", () => {
  it("la cellule vide connaît le champ — vider une case vide aussi la seconde fonction", () => {
    expect(leereZelle()).toHaveProperty("zweitfunktion", "");
  });
  it("packWeek pose l'index 6 SEULEMENT quand il existe ; une ligne sans seconde fonction garde son volume", () => {
    const packed = packWeek(woche());
    expect(packed.blocks[0].p[0][0]).toEqual(["300 SAS", NAME, "", "", "m1", "", "250 BAE"]);
    expect(packed.blocks[0].p[1][0]).toEqual(["100 SI", "Eine Funktion", "", ""]);
  });
  it("sans identifiant, les index 4-5 sont complétés pour que la position reste stable", () => {
    const w = woche();
    w.blocks[0].pers[0].perDay[0].maId = "";
    expect(packWeek(w).blocks[0].p[0][0]).toEqual(["300 SAS", NAME, "", "", "", "", "250 BAE"]);
    const back = unpackWeek(packWeek(w));
    expect(back.blocks[0].pers[0].perDay[0].zweitfunktion).toBe("250 BAE");
  });
  it("unpackWeek rend la seconde fonction NORMALISÉE, et n'invente rien pour les autres", () => {
    const w = woche({ zweit: "BE" });
    const back = unpackWeek(packWeek(w));
    expect(back.blocks[0].pers[0].perDay[0].zweitfunktion).toBe("250 BAE");
    expect(back.blocks[0].pers[1].perDay[0]).not.toHaveProperty("zweitfunktion");
  });
});

describe("③ les tables P1 (sidecar) — aller-retour sans perte", () => {
  it("rowsToWeek ∘ weekToRows garde « 250 BAE » et ne gonfle pas la ligne voisine", () => {
    const w = unpackWeek(packWeek(woche()));
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(packWeek(back)).toEqual(packWeek(w));
    expect(back.blocks[0].pers[0].perDay[0].zweitfunktion).toBe("250 BAE");
    expect(back.blocks[0].pers[1].perDay[0].zweitfunktion).toBe("");
  });
});

describe("④ l'Einsatz porte la seconde fonction", () => {
  it("weekEinsaetze normalise « BE » en « 250 BAE » et laisse vide ce qui est vide", () => {
    const eins = weekEinsaetze(woche({ zweit: "BE" }));
    const zwei = eins.find((e) => e.name === NAME);
    const eine = eins.find((e) => e.name === "Eine Funktion");
    expect(zwei.funktion).toBe("300 SAS");
    expect(zwei.zweitfunktion).toBe("250 BAE");
    expect(eine.zweitfunktion).toBe("");
  });
});

// ---------- la porte ----------
const GEPRUEFT = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
const TYP_SAS = { id: "t-sas", name: "Prüfungsschein 300 SAS", kategorie: "pruefung",
  pflicht: false, voraussetzungFuerFunktionen: ["300"], warnungTage: [30, 7] };
const TYP_BE = { id: "t-be", name: "Prüfungsschein 250 BAE Bahnerder", kategorie: "pruefung",
  pflicht: false, voraussetzungFuerFunktionen: ["250"], warnungTage: [30, 7] };
const DOK_SAS = { id: "d-sas", mitarbeiterId: "m1", typId: "t-sas",
  ausgestelltAm: "2026-01-01", ablaufAm: "2027-12-31", deletedAt: null, pruefung: GEPRUEFT };
const DOK_BE_TOT = { id: "d-be", mitarbeiterId: "m1", typId: "t-be",
  ausgestelltAm: "2025-01-01", ablaufAm: "2026-08-31", deletedAt: null, pruefung: GEPRUEFT };
const KONTEXT = planungsKontext({ stammdaten: { mitarbeiter: [MA] },
  maDokumente: [DOK_SAS, DOK_BE_TOT], dokumentTypen: [TYP_SAS, TYP_BE] });
const DATUM = new Date("2026-09-17T00:00:00");   // fixe : le banc ne lit pas l'horloge

describe("⑤ la porte juge les papiers des DEUX fonctions", () => {
  it("comme SAS seul : la porte laisse passer (le Schein SAS tient)", () => {
    const u = darfEingeplantWerden(MA, { datum: DATUM, funktion: "300 SAS", name: NAME }, KONTEXT);
    expect(u.erlaubt).toBe(true);
    expect(u.gruende).toEqual([]);
  });
  it("comme SAS + Bahnerder : le Schein BE expiré ferme la porte, et le motif nomme BE", () => {
    const u = darfEingeplantWerden(MA, { datum: DATUM, funktion: "300 SAS", name: NAME, zweitfunktion: "250 BAE" }, KONTEXT);
    expect(u.erlaubt).toBe(false);
    expect(u.gruende.map((g) => g.code)).toEqual([SPERRE.DOKUMENT]);
    expect(u.gruende[0].text).toBe("Prüfungsschein 250 BAE Bahnerder");
    expect(sperrText(u.gruende)).toContain("nicht planbar als BAE");
  });
  it("la même fonction écrite deux fois ne compte qu'une fois", () => {
    const u = darfEingeplantWerden(MA, { datum: DATUM, funktion: "300 SAS", name: NAME, zweitfunktion: "300 SAS" }, KONTEXT);
    expect(u.erlaubt).toBe(true);
  });
  it("sans première fonction, la porte juge toutes les fonctions de l'homme — comme avant", () => {
    const k2 = planungsKontext({ stammdaten: { mitarbeiter: [MA] },
      maDokumente: [DOK_SAS, DOK_BE_TOT], dokumentTypen: [TYP_SAS, TYP_BE],
      maFunktionen: { m1: ["300 SAS", "250 BAE"] } });
    expect(darfEingeplantWerden(MA, { datum: DATUM, funktion: "", name: NAME }, k2).erlaubt).toBe(false);
  });
});

describe("⑥ la décision de cellule", () => {
  const SD = { mitarbeiter: [MA] };
  const besetzt = () => ({ ...leereZelle(), funktion: "300 SAS", gemeldet: NAME, maId: "m1" });

  it("poser la seconde fonction sur une cellule occupée passe la porte AVEC la paire", () => {
    const tuer = vi.fn(() => ({ erlaubt: true, gruende: [] }));
    const e = zellenEntscheidung({ zelle: besetzt(), feld: "zweitfunktion", wert: "250 BAE", stammdaten: SD, tuer });
    expect(e.erlaubt).toBe(true);
    expect(e.patch).toEqual({ zweitfunktion: "250 BAE" });
    expect(tuer).toHaveBeenCalledTimes(1);
    expect(tuer.mock.calls[0][0]).toMatchObject({ id: "m1" });
    expect(tuer.mock.calls[0].slice(1)).toEqual(["300 SAS", NAME, "250 BAE"]);
  });
  it("le refus de la porte arrête l'écriture et nomme la personne", () => {
    const tuer = () => ({ erlaubt: false, gruende: [{ code: SPERRE.DOKUMENT, text: "Prüfungsschein 250 BAE Bahnerder", funktionen: ["250"] }] });
    const e = zellenEntscheidung({ zelle: besetzt(), feld: "zweitfunktion", wert: "250 BAE", stammdaten: SD, tuer });
    expect(e.erlaubt).toBe(false);
    expect(e.grund).toBe("tuer");
    expect(e.patch).toBeNull();
    expect(e.name).toBe(NAME);
  });
  it("la seconde n'est jamais la même que la première", () => {
    const e = zellenEntscheidung({ zelle: besetzt(), feld: "zweitfunktion", wert: "300 SAS", stammdaten: SD, tuer: () => ({ erlaubt: true }) });
    expect(e.erlaubt).toBe(true);
    expect(e.patch).toEqual({ zweitfunktion: "" });
  });
  it("vider la première vide la seconde", () => {
    const zelle = { ...besetzt(), zweitfunktion: "250 BAE" };
    const tuer = vi.fn(() => ({ erlaubt: true }));
    const e = zellenEntscheidung({ zelle, feld: "funktion", wert: "", stammdaten: SD, tuer });
    expect(e.erlaubt).toBe(true);
    expect(e.patch).toEqual({ funktion: "", zweitfunktion: "" });
    expect(tuer).not.toHaveBeenCalled();
  });
  it("le menu est UNIQUE : une valeur « 375 HIB / 250 BAE » pose la paire et passe la porte avec elle", () => {
    const tuer = vi.fn(() => ({ erlaubt: false, gruende: [{ code: SPERRE.DOKUMENT, text: "Prüfungsschein 375 HIB" }] }));
    const e = zellenEntscheidung({ zelle: besetzt(), feld: "funktion", wert: "375 HIB / 250 BAE", stammdaten: SD, tuer });
    expect(tuer.mock.calls[0].slice(1)).toEqual(["375 HIB", NAME, "250 BAE"]);
    expect(e.erlaubt).toBe(false);
    expect(e.grund).toBe("tuer");
    const ok = zellenEntscheidung({ zelle: besetzt(), feld: "funktion", wert: "375 HIB / 250 BAE", stammdaten: SD, tuer: () => ({ erlaubt: true }) });
    expect(ok.patch).toEqual({ funktion: "375 HIB", zweitfunktion: "250 BAE" });
  });
  it("un choix SIMPLE dans le menu efface la seconde — c'est ce que l'œil a choisi", () => {
    const zelle = { ...besetzt(), zweitfunktion: "250 BAE" };
    const tuer = vi.fn(() => ({ erlaubt: true }));
    const e = zellenEntscheidung({ zelle, feld: "funktion", wert: "375 HIB", stammdaten: SD, tuer });
    expect(tuer.mock.calls[0].slice(1)).toEqual(["375 HIB", NAME, ""]);
    expect(e.patch).toEqual({ funktion: "375 HIB", zweitfunktion: "" });
  });
  it("une cellule SANS personne ne consulte pas la porte — le poste ouvert reste libre", () => {
    const tuer = vi.fn(() => ({ erlaubt: false }));
    const e = zellenEntscheidung({ zelle: leereZelle(), feld: "funktion", wert: "100 SI", stammdaten: SD, tuer });
    expect(e.erlaubt).toBe(true);
    expect(e.patch).toEqual({ funktion: "100 SI" });
    expect(tuer).not.toHaveBeenCalled();
  });
  it("poser un NOM sur une cellule à deux fonctions emmène la seconde à la porte", () => {
    const tuer = vi.fn(() => ({ erlaubt: true }));
    const zelle = { ...leereZelle(), funktion: "300 SAS", zweitfunktion: "250 BAE" };
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: NAME, stammdaten: SD, tuer,
      funktion: zelle.funktion, zweitfunktion: zelle.zweitfunktion });
    expect(e.erlaubt).toBe(true);
    expect(tuer.mock.calls[0].slice(1)).toEqual(["300 SAS", NAME, "250 BAE"]);
  });
  it("en lecture seule, rien ne passe par la porte", () => {
    const tuer = vi.fn(() => ({ erlaubt: false }));
    const e = zellenEntscheidung({ zelle: besetzt(), feld: "zweitfunktion", wert: "250 BAE", stammdaten: SD, tuer, nurLesen: true });
    expect(tuer).not.toHaveBeenCalled();
    expect(e.patch).toEqual({ zweitfunktion: "250 BAE" });
  });
});

describe("⑦ « Team vom Vortag » recopie la paire", () => {
  it("la seconde fonction suit la première, et la porte reçoit les deux", () => {
    const b = woche().blocks[0];
    b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:00", kunde: "DB Netz" };
    const darfName = vi.fn(() => ({ erlaubt: true, gruende: [] }));
    const r = teamVomVortagAnwenden(b, 0, 1, { darfName });
    const zu = b.pers[0].perDay[1];
    expect(zu.funktion).toBe("300 SAS");
    expect(zu.zweitfunktion).toBe("250 BAE");
    expect(zu.gemeldet).toBe(NAME);
    expect(r.namen).toContain(NAME);
    expect(darfName).toHaveBeenCalledWith(NAME, "300 SAS", "250 BAE");
    expect(b.pers[1].perDay[1].zweitfunktion, "la ligne à une fonction n'en reçoit pas").toBeFalsy();
  });
});

describe("⑧ le classeur Baukasten", () => {
  it("lit « 300 SAS / 250 BAE » dans la cellule fonction ; une écriture simple reste simple", () => {
    const ws = XLSX.utils.aoa_to_sheet([
      [], [], [], [],
      ["T", "Baustelle Test"],
      ["D", "", "", "", "", "06:00-14:00", "DB Netz", "A1"],
      ["P", "300 SAS / 250 BAE", "", "", "", NAME, "", "", ""],
      ["P", "100 SI", "", "", "", "Eine Funktion", "", "", ""],
      ["■"],
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, WOCHE);
    const { weeks } = parseWorkbook(wb);
    const zwei = weeks[0].blocks[0].pers[0].perDay[0];
    const eine = weeks[0].blocks[0].pers[1].perDay[0];
    expect(zwei).toMatchObject({ funktion: "300 SAS", zweitfunktion: "250 BAE", gemeldet: NAME });
    expect(eine).toMatchObject({ funktion: "100 SI", zweitfunktion: "" });
  });
});

describe("⑨ le Nachweis", () => {
  const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 16 } } });
  const schicht = (over = {}) => ({
    name: NAME, monday: MONTAG, tag: 0, funktion: "300 SAS", von: "07:00", bis: "15:00", net: 450,
    baustelle: "Baustelle Test", wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    date: new Date("2026-09-07T00:00:00.000Z"), ...over,
  });
  const nw = nachweisMonat({ monat: "2026-09", name: NAME, sd: SD, einsaetze: [
    schicht({ zweitfunktion: "250 BAE" }),
    schicht({ tag: 1, funktion: "100 SI", date: new Date("2026-09-08T00:00:00.000Z") }),
  ] });
  const zeilen = nw.zeilen.filter((z) => z.art === "einsatz");

  it("« als » écrit les deux fonctions : « 300 SAS / 250 BAE »", () => {
    expect(zeilen[0].als).toBe("300 SAS / 250 BAE");
    expect(zeilen[0].code).toBe("300");
    expect(zeilen[0].zweitCode).toBe("250");
    expect(zeilen[1].als).toBe("100 SI");
    expect(zeilen[1].zweitCode).toBeNull();
  });
  it("les heures se comptent sous la PREMIÈRE seulement — « pour le Lohn, la première »", () => {
    expect(nw.zaehler.funktionen["300"]).toBe(7.5);
    expect(nw.zaehler.funktionen["250"]).toBe(0);
    expect(nw.zaehler.funktionen["100"]).toBe(7.5);
  });
});

describe("⑩ Sakra et PSA regardent les deux fonctions", () => {
  it("un Bahnerder qui est aussi Sakra EST le Sakra du chantier", () => {
    expect(isSakraEinsatz({ funktion: "250 BAE", zweitfunktion: "150 SA" })).toBe(true);
    expect(isSakraEinsatz({ funktion: "250 BAE" })).toBe(false);
    expect(isSakraEinsatz(null)).toBe(false);
    const w = woche({ erste: "250 BAE", zweit: "150 SA" });
    const sak = sakraOf(w, 0, 0, { mitarbeiter: [{ ...MA, tel: "" }] }, null);
    expect(sak && sak.name).toBe(NAME);
  });
  it("l'équipement est l'union des deux listes, la première d'abord, sans doublon", () => {
    const a = psaFor(null, "100 SI"), b = psaFor(null, "250 BAE");
    const u = psaFuer(null, "100 SI", "250 BAE");
    expect(u.slice(0, a.length)).toEqual(a);
    for (const x of b) expect(u).toContain(x);
    expect(new Set(u).size).toBe(u.length);
    expect(psaFuer(null, "100 SI", "")).toEqual(psaFor(null, "100 SI"));
    expect(safeFuer(null, "100 SI", "")).toEqual(safeFor(null, "100 SI"));
  });
});

describe("⑪ l'écran — un seul menu, les paires en bas, court dans la carte", () => {
  const APP = lire("src/legacy/App.jsx");
  const STYLES = lire("src/styles.js");
  const AKTIONEN = lire("src/modules/verlauf/aktionen.js");
  it("le menu du Kasten porte la paire comme valeur et les paires réglées en optgroup ; plus de sous-menu", () => {
    // 13.10.2026 · K16 — CETTE LIGNE EST RÉÉCRITE, ET VOICI POURQUOI.
    //
    //  Elle recopiait la balise ENTIÈRE du menu, attribut par attribut, dans
    //  l'ordre. Le jour où ce menu a reçu sa prise (`data-anker="k2-funktion"`
    //  et l'identité de sa cellule, posées pour les trente gestes du Drehbuch
    //  qui ne pouvaient désigner aucune cellule), la recopie n'a plus rien
    //  trouvé : un attribut de plus entre `className` et `value`, et la chaîne
    //  entière tombe. Le banc rougissait pour un attribut ajouté, pas pour ce
    //  qu'il garde.
    //
    //  IL S'ANCRE DONC AU COMPOSANT, par son ancre, et vérifie les DEUX props
    //  qui font son sujet : la valeur montre la PAIRE (funktionAnzeige), et le
    //  choix écrit le champ `funktion` de CETTE cellule. L'ordre et le nombre
    //  des autres attributs ne le regardent pas.
    const iSel = APP.indexOf('data-anker="k2-funktion"');
    expect(iSel, "le menu de fonction du Kasten n'a plus son ancre").toBeGreaterThan(0);
    //  La FIN de la balise ne se cherche pas par le premier « > » : la flèche
    //  d'une fonction (`e=>`) en porte un. On lit donc une tranche depuis le
    //  début de la balise, et on vérifie qu'aucun AUTRE menu n'y entre.
    const debut = APP.lastIndexOf("<select", iSel);
    const balise = APP.slice(debut, APP.indexOf("</select>", debut) + 9);
    expect(balise.indexOf("<select", 1), "la tranche lue couvre un second menu").toBe(-1);
    expect(balise).toContain("value={funktionAnzeige(pd.funktion,pd.zweitfunktion)}");
    expect(balise).toContain('onChange={e=>setP(bi,pi,d,"funktion",e.target.value)}');
    expect(APP).toContain('<optgroup label={tt("Doppelfunktionen")}>');
    // ============================================================
    //  29.09.2026, MISSION B4 — CETTE LIGNE EST RÉÉCRITE, ET VOICI POURQUOI.
    //
    //  Elle exigeait `doppelfunktionOptionen(data.stammdaten)` dans le menu.
    //  L'update 1 (clause 219 du Wortlaut : « Dans le Wochenplan, 302 SAS/BAE
    //  se sélectionne en un geste ») demande que le menu montre le CODE quand
    //  la maison en a réglé un. `doppelfunktionOptionen` ne porte pas de code
    //  — quatre assertions du 17.09 la tiennent à `{erste, zweite, wert,
    //  kurz}` et elle ne bouge pas. `kombiOptionen` est la MÊME liste, avec
    //  `code` et `label` en plus, et la même valeur.
    //
    //  CE QUE LE BANC GARDE, MOT POUR MOT : la RÈGLE du 17.09 — un seul menu,
    //  les paires en optgroup, la VALEUR reste la paire que la cellule
    //  découpe. C'était cela le fait mesuré (« choisir la seconde en bas ne me
    //  plaît pas »), pas le nom de la fonction qui remplit la liste. On pince
    //  donc la valeur et le libellé séparément : un jour où quelqu'un ferait
    //  entrer le code combiné DANS la cellule, cette ligne-ci rougirait.
    // ============================================================
    expect(APP).toContain('kombiOptionen(data.stammdaten,dd)');
    expect(APP).toContain('<option key={p.wert} value={p.wert}>{p.label}</option>');
    // Et le repli, quand la cellule porte une paire absente des réglages :
    // elle garde son écriture, par la porte qui sait dire le code.
    expect(APP).toContain('kombiLabel(pd.funktion,pd.zweitfunktion,data.stammdaten,dd)');
    expect(APP).not.toContain('zf-details');
    expect(APP).not.toContain('setP(bi,pi,d,"zweitfunktion"');
    expect(STYLES).not.toContain('.k2-in.cell.zf');
    expect(APP).toContain('funktion:zelle.funktion,zweitfunktion:zelle.zweitfunktion,nurLesen');
  });
  it("la carte de la mosaïque écrit court (« SA/BAE »), le Nachweis garde la forme longue", () => {
    expect(APP).toContain('fn:funktionKurz(clean(pd.funktion),clean(pd.zweitfunktion))');
    expect(lire("src/modules/lohn/nachweis.js")).toContain('const als = funktionAnzeige(');
  });
  it("les Stammdaten règlent les paires, avec leur trace au Verlauf", () => {
    expect(APP).toContain('t="DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ"');
    expect(APP).toContain('setStammdaten({...sd,doppelfunktionen:nr})');
    expect(APP).toContain('aktion:"doppelfunktion_angelegt"');
    expect(APP).toContain('aktion:"doppelfunktion_entfernt"');
    expect(AKTIONEN).toContain('doppelfunktion_angelegt: "Doppelfunktion angelegt"');
    expect(AKTIONEN).toContain('doppelfunktion_entfernt: "Doppelfunktion entfernt"');
  });
  it("les textes existent dans les cinq langues", () => {
    const keys = ["Doppelfunktionen", "DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ",
      "Erste Funktion (zählt für den Lohn)", "Zweite Funktion", "Im Menü", "Paar hinzufügen", "Paar entfernen",
      "unvollständig — erscheint noch nicht im Menü", "Doppelfunktion angelegt", "Doppelfunktion entfernt",
      "Eine Person kann am selben Tag zwei Funktionen halten. Die Paare hier erscheinen im Funktionsmenü des Wochenplans als ein Eintrag, zum Beispiel SA/BAE. Die erste Funktion zählt für den Lohn; die Dokumente werden für beide geprüft."];
    for (const lang of ["fr", "en", "tr", "pl", "ro"])
      for (const k of keys) expect(auto[lang][k], `${lang} · ${k}`).toBeTruthy();
  });
});

describe("⑫ les paires (Doppelfunktionen)", () => {
  it("sans réglage : les six paires de la Dispo ; une liste vide réglée : aucune", () => {
    expect(DOPPELFUNKTIONEN_STANDARD).toHaveLength(6);
    expect(doppelfunktionenVon(null)).toEqual([["150", "250"], ["300", "250"], ["100", "250"], ["375", "100"], ["150", "400"], ["200", "250"]]);
    expect(doppelfunktionenVon({ doppelfunktionen: [] })).toEqual([]);
  });
  it("la liste stricte : codes connus, jamais la même deux fois, sans doublon, écritures acceptées", () => {
    expect(normDoppelfunktionen([{ erste: "150", zweite: "250" }, ["150 SA", "BE"], { erste: "150", zweite: "150" },
      { erste: "999", zweite: "250" }, { erste: "", zweite: "250" }, ["SI", "SA"]]))
      .toEqual([["150", "250"], ["100", "150"]]);
  });
  it("les entrées du menu : valeur longue (ce que la cellule découpe), libellé court", () => {
    const o = doppelfunktionOptionen({ doppelfunktionen: [{ erste: "150", zweite: "250" }] });
    expect(o).toEqual([{ erste: "150", zweite: "250", wert: "150 SA / 250 BAE", kurz: "SA/BAE" }]);
    expect(funktionenTeilen(o[0].wert)).toEqual({ funktion: "150 SA", zweitfunktion: "250 BAE" });
  });
  it("l'écriture courte : « SA/BAE » pour une paire, l'écriture officielle pour une seule", () => {
    expect(funktionKurz("150 SA", "250 BAE")).toBe("SA/BAE");
    expect(funktionKurz("300 SAS", "BE")).toBe("SAS/BAE");
    expect(funktionKurz("150 SA", "")).toBe("150 SA");
    expect(funktionKurz("150 SA", "150 SA")).toBe("150 SA");
    expect(funktionKurz("", "")).toBe("");
  });
  it("normSd garde une paire incomplète pendant la saisie, et n'invente rien quand rien n'est réglé", () => {
    const a = normSd({ mitarbeiter: [], doppelfunktionen: [{ erste: "150", zweite: "" }, { erste: "", zweite: "" }, { erste: "300", zweite: "250" }] });
    expect(a.doppelfunktionen).toEqual([{ erste: "150", zweite: "" }, { erste: "300", zweite: "250" }]);
    expect(doppelfunktionenVon(a)).toEqual([["300", "250"]]);
    const b = normSd({ mitarbeiter: [] });
    expect(b).not.toHaveProperty("doppelfunktionen");
    expect(doppelfunktionenVon(b)).toHaveLength(6);
  });
});

// ---------- le Lohn, chiffré ----------
describe("⑬ le Lohn d'une paire : la PREMIÈRE paie, la seconde ne vaut rien", () => {
  const KONFIG = { nurBestaetigt: false };
  const sdMit = (loehne, zusaetze) => normSd({
    mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: loehne }, funktionsZusaetze: zusaetze });
  const schicht = (funktion, zweitfunktion = "") => ({
    name: NAME, monday: MONTAG, tag: 0, funktion, zweitfunktion, von: "07:00", bis: "15:00", net: 450,
    baustelle: "Baustelle Test", wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    date: new Date("2026-09-07T00:00:00.000Z"),
  });
  const lohn = (sd, e) => berechneLohnMonat({ einsaetze: [e], sd, konfig: KONFIG, monat: "2026-09" }).rows[0];
  const zettel = (sd, e) => nachweisMonat({ monat: "2026-09", name: NAME, sd, einsaetze: [e] });

  it("« SA/BAE » paie exactement comme « SA » seul : 7,5 h × 16,80 € = 126 €, sans le Zusatz du BE", () => {
    const sd = sdMit({ std: 16.8 }, { "250": 2 });     // BE porte un Zusatz de 2 €/h, SA aucun
    const paar = lohn(sd, schicht("150 SA", "250 BAE"));
    const allein = lohn(sd, schicht("150 SA"));
    expect(paar.grund).toBe(126);
    expect(paar.brutto).toBe(126);
    expect(paar.brutto).toBe(allein.brutto);
    expect(paar.grund).toBe(allein.grund);
    const n = zettel(sd, schicht("150 SA", "250 BAE"));
    expect(n.lohnkosten.stdUndZulagen, "le Stundenzettel verse le même euro que la paie").toBe(paar.brutto);
    // Une fonction dont un Zusatz est réglé garde sa ligne (vide) sur le zettel,
    // c'est le comportement d'avant : zéro heure, zéro euro pour le BE.
    expect(n.lohnkosten.funktionen["250"], "la colonne BE ne porte ni heure ni euro").toMatchObject({ stunden: 0, summe: 0 });
    expect(n.zaehler.funktionen["150"]).toBe(7.5);
    expect(n.zaehler.funktionen["250"]).toBe(0);
  });
  it("l'ordre décide : « BE/SA » paie le BE, 7,5 × (16,80 + 2,00) = 141 €", () => {
    const sd = sdMit({ std: 16.8 }, { "250": 2 });
    const r = lohn(sd, schicht("250 BAE", "150 SA"));
    expect(r.brutto).toBe(141);
    const n = zettel(sd, schicht("250 BAE", "150 SA"));
    expect(n.lohnkosten.stdUndZulagen).toBe(141);
    expect(n.lohnkosten.funktionen["250"]).toMatchObject({ stunden: 7.5, zusatz: 2, summe: 15 });
    expect(n.zaehler.funktionen["150"]).toBe(0);
  });
  it("un taux explicite par fonction suit la même règle : 25 €/h pour BE ne s'applique qu'en première", () => {
    const sd = sdMit({ std: 16.8, "250 BAE": 25 }, {});
    expect(lohn(sd, schicht("150 SA", "250 BAE")).brutto, "SA d'abord : le Grundlohn").toBe(126);
    expect(lohn(sd, schicht("250 BAE", "150 SA")).brutto, "BE d'abord : 7,5 × 25").toBe(187.5);
  });
  it("les heures ne sont jamais comptées deux fois, quel que soit le paar", () => {
    const sd = sdMit({ std: 20 }, {});
    for (const e of [schicht("150 SA", "250 BAE"), schicht("250 BAE", "150 SA"), schicht("300 SAS", "100 SI")]) {
      const r = lohn(sd, e);
      expect(r.netMin, "450 minutes, une seule fois").toBe(450);
      expect(r.brutto).toBe(150);
    }
  });
});
