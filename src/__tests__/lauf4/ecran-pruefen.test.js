// ============================================================
//  LAUF 4 · K9 · UN GESTE QUE L'ÉCRAN NE SAURAIT PAS JOUER (Wortlaut 540, Wortlaut 541).
//
//  Le concept veut qu'un défaut de conversion se trouve en secondes (§3,
//  point 4). `pruefen.mjs` rend ce service aux lots qui écrivent des gestes,
//  sans navigateur, sans base, sans état de session. Ce banc garde ce qu'il
//  refuse et ce qu'il laisse passer, et surtout qu'il ne déclare JAMAIS vert
//  ce qu'aucun relevé statique ne peut juger : l'existence d'une ancre.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pruefeGesteAmSchirm, pruefeTag, pruefeFenster, inventarLesen, ansichtVon, nachbarn, schirmArt } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";

const BON = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03", tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" }, tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "ja" }, erwartet: { ergebnis: "ok" },
  rezept: { familie: "bestaetigung", schirm: "ma/plan", schritte: [{ klick: "bestaetigung.ja" }] },
  lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte" }],
  kontrollen: ["GOOD ACTOR"], deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"], text: "M03 confirme",
};
const fautes = (g, o) => pruefeGesteAmSchirm({ ...BON, ...g }, o).join(" | ");

describe("LAUF 4 · K9 · le juge des gestes, sans navigateur", () => {
  it("① un geste complet passe ; ce qui manque est nommé, geste par geste", () => {
    expect(pruefeGesteAmSchirm(BON)).toEqual([]);
    expect(fautes({ rezept: { schirm: "ma/plan" } })).toMatch(/aucune recette d'écran.*ne nomme pas une seule ancre/s);
    // une porte sans pas MAIS avec ses ancres : le jeu à blanc la traverse, le jeu réel non
    expect(fautes({ rezept: { familie: "rz-ma-schicht", schirm: "ma/plan", anker: ["bestaetigung.ja"] } }))
      .toMatch(/la famille « rz-ma-schicht » n'est pas au catalogue.*rezepte\/rz-ma-schicht\.json.*ancre\(s\) nommée\(s\) \(bestaetigung\.ja\) suffisent au jeu à blanc, pas au jeu réel/s);
    expect(pruefeTag([{ ...BON, rezept: { familie: "f", schirm: "ma/plan", anker: ["x"] } }], "2026-11-26"))
      .toMatchObject({ anzahl: 1, spielbar: 0, nurTrocken: 1 });
    expect(fautes({ tor: null, rezept: { schirm: "ma/plan" } })).toBe("");            // une lecture n'a pas besoin de pas
    // un nom que l'app ne sait pas adresser : le juge ne dit plus « écran
    // illisible », il dit ce que l'app connaît et ce que ce nom n'est pas.
    expect(fautes({ rezept: { schirm: "wochenplan-entier", schritte: [{ klick: "a" }] } }))
      .toMatch(/écran de départ : « wochenplan-entier » n'est ni un id de vue, ni un titre de vue/);
    expect(fautes({ rezept: { schirm: "ma/inconnu", schritte: [{ klick: "a" }] } })).toMatch(/onglet du Mitarbeiter sans adresse/);
    expect(fautes({ rezept: { schirm: "ma/plan", schritte: [{ fuelle: "a" }] } })).toMatch(/fuelle sans wert/);
    expect(fautes({ rezept: { schirm: "ma/plan", schritte: [{ geh: "Pas Une Adresse" }] } }))
      .toMatch(/pas « geh » : « Pas Une Adresse » n'est ni un id de vue, ni un titre de vue/);
    expect(fautes({ akteur: { profil: "mitarbeiter", konto: "" } })).toMatch(/acteur : compte invalide/);
    expect(fautes({ kontrollen: ["TRIPLE CLICK"] })).toMatch(/contrôle inconnu : TRIPLE CLICK/);
    expect(fautes({ eingabe: { kamera: {} } })).toMatch(/caméra : eingabe\.kamera sans qr ni folien/);
    expect(fautes({ eingabe: { kamera: { qr: "MAT-0042" } } })).toBe("");
  });

  it("② les lecteurs : un écran lisible, et un compte pour chacun", () => {
    expect(fautes({ lesen: [{ profil: "lohn", schirm: "loehne", anker: "lohn.zeile" }] })).toBe("");
    expect(fautes({ lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "x" }] })).toBe("");   // le compte de l'acteur, même profil
    // l'homme que le geste nomme (ici dans son id, « …|M03 ») sert au lecteur
    expect(fautes({ akteur: { profil: "lohn", konto: "p-rolle-lohn" }, lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "x" }] })).toBe("");
    expect(fautes({ id: "2026-11-26|lohn|sans-homme", akteur: { profil: "lohn", konto: "p-rolle-lohn" }, eingabe: {}, lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "x" }] }))
      .toMatch(/lecteur 0 : lecteur mitarbeiter sans konto/);
    expect(fautes({ lesen: [{ profil: "lohn", schirm: "Lohn Monat", anker: "x" }] }))
      .toMatch(/lecteur 0 \(lohn\) : « Lohn Monat » n'est ni un id de vue, ni un titre de vue/);
    // l'onglet nu d'un Mitarbeiter est un onglet ; le même mot est une vue pour un profil de bureau
    expect(fautes({ lesen: [{ profil: "mitarbeiter", konto: "p-vt2609-m03", schirm: "heute", anker: "x" }] })).toBe("");
    // « heute » est un onglet du Mitarbeiter : sous un autre profil, le juge
    // ne dit plus seulement que ce n'est pas une vue, il dit quoi écrire.
    expect(fautes({ lesen: [{ profil: "lohn", schirm: "heute", anker: "x" }] }))
      .toMatch(/« heute » est un onglet du Mitarbeiter.*« ma\/heute »/s);
  });

  it("③ un essai interdit : son ancre d'action, et la base pour le mauvais acteur", () => {
    const refus = { erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, kontrollen: ["WRONG ACTOR"], lesen: [] };
    expect(fautes({ ...refus, rezept: { schirm: "loehne" } })).toMatch(/sans ancre d'action/);
    expect(fautes({ ...refus, rezept: { schirm: "loehne", anker: ["lohn.speichern"] } })).toMatch(/WRONG ACTOR : la base doit être essayée aussi/);
    const basis = { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:lohn" }, body: {} };
    expect(fautes({ ...refus, rezept: { schirm: "loehne", anker: ["lohn.speichern"] }, eingabe: { basis } })).toBe("");
    expect(fautes({ ...refus, rezept: { schirm: "loehne", anker: ["lohn.speichern"] }, eingabe: { basis: { ...basis, filter: {} } } }))
      .toMatch(/essai par la base : un PATCH ou un DELETE sans filtre/);
    // un refus par le mois clos ou le motif manquant se prouve par l'interface seule
    expect(fautes({ ...refus, kontrollen: ["CLOSED MONTH"], rezept: { schirm: "loehne", anker: ["lohn.speichern"] } })).toBe("");
    // ET LE GABARIT DE LA PORTE FERME LA FAUTE (demande de la phase F du
    // 12.10) : un essai interdit engendré n'hérite pas de l'ancre du geste de
    // scénario, mais le gabarit qui DÉCLARE sa porte la porte.
    const kat = new Map([["rz-l", { familie: "rz-l", toren: ["lohnRepository.speichern"], schritte: [{ klick: "lohn.speichern" }] }]]);
    const essai = { ...refus, kontrollen: ["CLOSED MONTH"], tor: "lohnRepository.speichern", rezept: { schirm: "loehne" } };
    expect(fautes(essai)).toMatch(/sans ancre d'action/);
    expect(pruefeGesteAmSchirm({ ...BON, ...essai }, { katalog: kat })).toEqual([]);
    // la faute nomme désormais les trois sources, pour que le lot sache quoi écrire
    expect(fautes(essai)).toMatch(/ni rezept\.schritte, ni rezept\.anker, ni le gabarit d'une famille ou d'une porte/);
  });

  it("④ un geste écarté avec son motif ne porte aucune faute ; sans motif, le schéma le refuse", () => {
    expect(pruefeGesteAmSchirm({ ...BON, ecran: { spielbar: false, motif: "push : vrai Chrome" }, rezept: {} })).toEqual([]);
  });

  it("⑤ l'ancre ne se juge pas sans le balisage du banc, et cela se compte au lieu de se déclarer vert", () => {
    const banc = { "2026-11-26|mitarbeiter|ma/plan": ["bestaetigung.ja"] };
    expect(fautes({}, { bancAnker: banc })).toBe("");
    expect(fautes({ rezept: { ...BON.rezept, schritte: [{ klick: "bestaetigung.vielleicht" }] } }, { bancAnker: banc }))
      .toMatch(/ancres absentes du balisage du banc : bestaetigung\.vielleicht/);
    const ohne = pruefeTag([BON], "2026-11-26");
    expect(ohne).toMatchObject({ anzahl: 1, spielbar: 1, ohneAnkerPruefung: 1 });
    expect(pruefeTag([BON], "2026-11-26", { bancAnker: banc })).toMatchObject({ spielbar: 1, ohneAnkerPruefung: 0 });
  });

  it("⑥ un jour : le compte, les profils, les écrans, les contrôles, et l'ordre fautif remonté", () => {
    const zweiter = { ...BON, id: "2026-11-26|lohn|lesen|x", uhr: "2026-11-26T09:00", akteur: { profil: "lohn", konto: "p-rolle-lohn" }, tor: null, rezept: { schirm: "loehne" }, kontrollen: ["AUDIT"], lesen: [{ profil: "lohn", schirm: "loehne", anker: "lohn.zeile" }] };
    const r = pruefeTag([BON, zweiter], "2026-11-26");
    expect(r).toMatchObject({ anzahl: 2, spielbar: 2, uebersprungen: 0 });
    expect(r.fehler).toEqual([]);
    expect(r.profile).toEqual(["lohn", "mitarbeiter"]);
    expect(r.schirme).toEqual(["loehne", "ma/plan", "plan"]);
    expect(r.kontrollen).toEqual(["AUDIT", "GOOD ACTOR"]);
    const zyklus = pruefeTag([{ ...BON, nach: [zweiter.id] }, { ...zweiter, uhr: "2026-11-26T05:40", nach: [BON.id] }], "2026-11-26");
    expect(zyklus.fehler[0]).toMatchObject({ id: "(ordre du jour)", fehler: [expect.stringMatching(/cycle/)] });
  });

  it("⑥ bis l'écran nommé est une vue qui existe : « wochenplan » est un libellé, « plan » est la vue", () => {
    const inv = inventarLesen();
    // LES TAILLES DE L'INVENTAIRE SONT À L'APP, PAS À CE BANC. Elles étaient
    // en littéral (68 vues, 15 onglets, 52 écrans P5) et `ecran-p5` a rougi au
    // train 10 pour un écran P5 de PLUS, c'est-à-dire pour une bonne
    // nouvelle. Ce qui doit tenir est le CONTENU, qui est la raison de cette
    // épreuve : « plan » est une vue, « wochenplan » est son libellé et n'en
    // est pas une. Les tailles ne gardent qu'un recul, donc un plancher.
    // Train 11 : 68 vues, 15 onglets, 52 écrans P5 à l'inventaire, 53 au
    // registre de l'app (l'écart est nommé dans `ecran-p5` ①).
    expect(inv.ansichten.has("plan")).toBe(true);
    expect(inv.ansichten.has("wochenplan")).toBe(false);
    expect(inv.ansichten.size).toBeGreaterThan(60);
    expect(inv.tabs.size).toBeGreaterThan(10);
    expect(inv.p5.size).toBeGreaterThan(50);
    expect(ansichtVon("plan")).toBe("plan");
    expect(ansichtVon("ma/plan")).toBe(null);
    expect(ansichtVon("/plan/kw48-2026")).toBe(null);
    expect(ansichtVon({ view: "plan" })).toBe("plan");
    expect(nachbarn("wochenplan", inv.ansichten, 4, inv.tabs)).toContain("plan");
    expect(schirmArt("heute", inv)).toMatch(/onglet du Mitarbeiter : « ma\/heute »/);
    expect(schirmArt("plan", { ...inv, tabs: new Set(), p5: new Set(["plan"]) })).toMatch(/écran P5/);
    expect(schirmArt("inconnu", inv)).toBe(null);
    // le geste : la faute nomme la vue voisine, et un écran juste ne dit rien
    expect(fautes({ lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "x" }] }))
      .toMatch(/« wochenplan » n'est pas un id de vue de l'app \(l'inventaire en porte 68\) ; voisines : plan/);
    expect(fautes({ lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "x" }] })).toBe("");
    expect(fautes({ rezept: { schirm: "wochenplan", schritte: [{ klick: "a" }] } })).toMatch(/écran de départ : « wochenplan »/);
    expect(fautes({ rezept: { schirm: "ma/plan", schritte: [{ geh: "wochenplan" }, { klick: "a" }] } })).toMatch(/pas « geh » : « wochenplan »/);
    // un écran qui n'est pas une vue s'entend dire CE QU'IL EST
    // un écran P5 n'est plus une faute : le joueur arrive par sa vue hôte (ecran-p5.test.js)
    expect(fautes({ lesen: [{ profil: "lnb", schirm: "ln-unterwegs", anker: "x" }] })).toBe("");
    expect(fautes({ lesen: [{ profil: "mitarbeiter", konto: "p-vt2609-m03", schirm: "ma-tab:plan", anker: "x" }] })).toBe("");
    expect(fautes({ rezept: { schirm: "durchfuehrung › Zeiterfassung", schritte: [{ klick: "a" }] } })).toBe("");
    // sans inventaire, rien n'est déclaré faux : ce qu'on ne sait pas ne se juge pas
    const vide = { ansichten: new Set(), tabs: new Set(), p5: new Set() };
    expect(pruefeGesteAmSchirm({ ...BON, lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "x" }] }, { inventar: vide })).toEqual([]);
  });

  it("⑦ la fenêtre entière, lue du dossier des gestes : les fautes du schéma remontent aussi", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-pruefen-"));
    try {
      writeFileSync(join(dir, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [BON] }));
      writeFileSync(join(dir, "2026-12-16.woche3.json"), JSON.stringify({ tag: "2026-12-16", quelle: "woche3", gesten: [{ ...BON, id: "2026-12-16|lohn|x", tag: "2026-12-16", uhr: "2026-12-16T08:00", quelle: "woche3", rezept: { schirm: "loehne" }, tor: "x.y", lesen: [] }] }));
      let r = pruefeFenster(dir);
      expect(r.anzahl).toBe(2);
      expect(r.spielbar).toBe(1);
      expect(r.fehler).toBe(1);                               // le second n'a pas de pas pour sa porte
      expect(r.tage.map((t) => t.tag)).toEqual(["2026-11-26", "2026-12-16"]);
      expect(pruefeFenster(dir, { tag: "2026-11-26" })).toMatchObject({ anzahl: 1, spielbar: 1, fehler: 0 });
      writeFileSync(join(dir, "2026-11-27.v3.json"), JSON.stringify({ tag: "2026-11-27", quelle: "v3", gesten: [{ ...BON, id: "2026-11-27|x", tag: "2026-11-27", uhr: "2026-11-27T06:00", erwartet: { ergebnis: "refus" } }] }));
      r = pruefeFenster(dir);
      expect(r.schema.join()).toMatch(/motif/);               // un refus sans motif : le schéma le dit
      expect(pruefeFenster(join(dir, "vide"))).toMatchObject({ anzahl: 0 });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

// ============================================================
//  14.10.2026 · K9 · LA PORTE D, LE COMPTE QUE CE JUGE PEUT TENIR.
//
//  Un geste qui nomme une porte, attend « ok », et dont la recette ne fait
//  qu'ARRIVER à l'écran (geh, warte, un clic nav) n'est PAS une faute ici :
//  huit gabarits du catalogue sont dans ce cas et sont justes, leur porte
//  partant au montage du composant (`useEffect`, sans bouton), citation à
//  l'appui dans leur `anmerkung`. Mais leur preuve est alors sur le FIL et non
//  dans les pas, et c'est le joueur qui l'exige (`gesteBezeugt`). Ce juge les
//  COMPTE, pour que personne ne prenne une arrivée pour un geste.
//
//  Mesuré sur le socle : 34 gestes jouables à l'écran (et 8 déjà écartés).
// ============================================================
describe("LAUF 4 · K9 · la porte D vue du juge : les recettes qui ne font qu'arriver", () => {
  const g = (id, rezept, extra = {}) => ({
    id: `2026-11-26|${id}`, tag: "2026-11-26", uhr: "2026-11-26T06:00", quelle: "v3",
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" },
    tor: "planungRepository.praesenzVerlassen", eingabe: {}, erwartet: { ergebnis: "ok" },
    deckt: ["tor:planungRepository.praesenzVerlassen"], text: id, rezept, lesen: [], ...extra,
  });

  it("⑧ une recette qui n'agit pas est comptée, jamais déclarée verte en silence", () => {
    const arrive = g("a", { schirm: "plan", schritte: [{ geh: "plan" }, { warte: "wochenplan.karte" }] });
    const agit = g("b", { schirm: "plan", schritte: [{ geh: "plan" }, { klick: "wochenplan.karte" }] });
    const r = pruefeTag([arrive, agit], "2026-11-26", {});
    expect(r.ohneAktion).toBe(1);
    // un clic de NAVIGATION n'agit pas : il n'achète pas un PASS
    expect(pruefeTag([g("c", { schirm: "plan", schritte: [{ klick: "ma-tab-plan", nav: true }] })], "2026-11-26", {}).ohneAktion).toBe(1);
    // une lecture et un essai interdit ne sont pas concernés
    expect(pruefeTag([
      g("d", { schirm: "plan", schritte: [{ geh: "plan" }] }, { tor: null, lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte" }] }),
      g("e", { schirm: "plan", schritte: [{ geh: "plan" }] }, { erwartet: { ergebnis: "refus", motif: "pas le droit" } }),
    ], "2026-11-26", {}).ohneAktion).toBe(0);
  });
});

// ============================================================
//  15.10.2026 · K9 · LA DÉCISION DE LA COORDINATION, APPLIQUÉE À CE JUGE.
//
//  « Un rouge que seul un écran peut fermer se requalifie en DÉPENDANCE DE LA
//  PORTE D, nommée et datée dans le motif — il ne se tait pas et il ne passe
//  pas en vert. Le banc doit dire "ce geste attend la porte D", pas se taire. »
//
//  Chez moi, deux relevés disaient un TOTAL et laissaient le geste muet : les
//  34 gestes dont la recette ne fait qu'arriver (leur trace est sur le fil) et
//  les 935 lecteurs dont l'état attendu est une PHRASE (il se juge par le
//  status, une classe, le libellé ou le title, à l'écran). Un lot qui lisait le
//  jugement de SON geste n'y voyait rien. Chaque geste porte maintenant sa
//  dépendance, datée ; ce n'est pas une faute (la sortie ne change pas), et ce
//  n'est pas un vert.
// ============================================================
describe("LAUF 4 · K9 · un rouge que seul l'écran peut fermer se dit sur le geste", () => {
  const base = (id, extra = {}) => ({
    id: `2026-11-26|${id}`, tag: "2026-11-26", uhr: "2026-11-26T06:00", quelle: "v3",
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" },
    tor: "planungRepository.praesenzVerlassen", eingabe: {}, erwartet: { ergebnis: "ok" },
    deckt: ["tor:planungRepository.praesenzVerlassen"], text: id, lesen: [], ...extra,
  });

  it("⑨ le geste dont la recette ne fait qu'arriver porte sa dépendance, datée", () => {
    const r = pruefeTag([base("a", { rezept: { schirm: "plan", schritte: [{ geh: "plan" }, { warte: "wochenplan.karte" }] } })], "2026-11-26", {});
    expect(r.wartetAufD).toHaveLength(1);
    expect(r.wartetAufD[0].id).toBe("2026-11-26|a");
    expect(r.wartetAufD[0].warum.join(" ")).toMatch(/15\.10\.2026/);
    expect(r.wartetAufD[0].warum.join(" ")).toMatch(/porte D/);
    expect(r.wartetAufD[0].warum.join(" ")).toMatch(/sur le fil/i);
    // ce n'est pas une faute : le geste reste jouable, et la sortie ne bascule pas
    expect(r.fehler).toEqual([]);
    expect(r.spielbar).toBe(1);
  });

  it("⑩ le lecteur dont l'état attendu est une PHRASE se dit sur son geste, et nomme la phrase", () => {
    const g = base("b", {
      rezept: { schirm: "plan", schritte: [{ klick: "wochenplan.karte" }] },
      lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte", zustand: "Es ist noch nichts angehakt" }],
    });
    const r = pruefeTag([g], "2026-11-26", {});
    expect(r.wartetAufD).toHaveLength(1);
    const m = r.wartetAufD[0].warum.join(" ");
    expect(m).toMatch(/15\.10\.2026/);
    expect(m).toMatch(/porte D/);
    expect(m).toMatch(/Es ist noch nichts angehakt/);
    // un état du vocabulaire déclaré n'attend rien
    const propre = base("c", { rezept: { schirm: "plan", schritte: [{ klick: "wochenplan.karte" }] },
      lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte", zustand: "selected" }] });
    expect(pruefeTag([propre], "2026-11-26", {}).wartetAufD).toEqual([]);
  });

  it("⑪ la fenêtre compte les gestes qui attendent la porte D, sans les confondre avec les fautes", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-warteD-"));
    try {
      const g = base("d", { rezept: { schirm: "plan", schritte: [{ geh: "plan" }] } });
      writeFileSync(join(dir, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [g] }));
      const r = pruefeFenster(dir);
      expect(r.wartetAufD).toBe(1);
      expect(r.fehler).toBe(0);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
