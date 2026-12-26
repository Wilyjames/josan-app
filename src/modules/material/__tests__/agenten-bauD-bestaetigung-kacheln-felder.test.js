// ============================================================
//  BANC — LES RÈGLES DE PROPRIETAIRE DU 04.09.2026 DANS LE MATÉRIEL
//
//  (1) 13 h 30 — demander « es-tu sûr ? » avant d'effacer ; DIRE que c'est
//      irréversible quand rien ne répare.
//  (2) 13 h 30 — toute tuile qui résume un objet s'ouvre.
//  (3) 14 h 10 — les champs disproportionnés se corrigent.
//  (4) 14 h 15 — les textes tiennent dans leur cadre.
//
//  CE QUE CE BANC GARDE (relevés du 04.09) :
//    A2-31  la ligne du Journal s'effaçait avec un motif obligatoire, mais
//           sans un mot sur ce qui est perdu.
//    A2-32  « Material-Dashboard zurücksetzen » ne disait que ce qui RESTE
//           (Inventar, QR) — jamais que TOUT l'historique des mouvements part.
//    A2-33  le Storno d'une position entière n'exigeait aucun geste
//           volontaire, alors qu'il ferme plusieurs remises d'un coup.
//    A2-34  « Grund des Stornos? » ne posait pas de question de confirmation.
//    C-6/C-7 les tuiles « Verluste & Schäden » et « Liegt draußen » nommaient
//           un euro perdu et ne s'ouvraient sur rien.
//    Champs la barre de transfert et sa copie (Sammel-Rückgabe) : six
//           largeurs en px, aucune étiquette.
//
//  HONNÊTETÉ DE LA GRAVITÉ. Le Storno n'est PAS irréversible : « ↺ Storno
//  aufheben » vit dans le même fichier depuis la ronde 7. Ce banc vérifie
//  donc que ces deux boîtes-là posent la question SANS emprunter le mot
//  « unwiderruflich » — la règle (1) demande la vérité, pas la peur.
//
//  POURQUOI PAR LECTURE DU CODE : `MaterialVerfolgung` monte le dépôt
//  matériel et une trentaine d'états ; ce qui se prouve ici est textuel —
//  la question posée AVANT la porte, le `onClick` sur la tuile, la classe du
//  champ. Même instrument que n°145, n°261 et n°317.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = path.resolve(process.cwd(), "src/modules/material/components");
const lire = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const VERFOLGUNG = lire("MaterialVerfolgung.jsx");
const LAGE = lire("MaterialLage.jsx");
const MA = lire("MaterialMaBereich.jsx");
const SHEET = lire("MaterialAktionSheet.jsx");
const VORSCHLAEGE = lire("MaterialVorschlaege.jsx");

function entre(src, debut, fin) {
  const i = src.indexOf(debut);
  const j = src.indexOf(fin, i);
  expect(i, `introuvable : ${debut}`).toBeGreaterThan(-1);
  expect(j, `introuvable après : ${fin}`).toBeGreaterThan(i);
  return src.slice(i, j);
}

const IRREVERSIBLE = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

describe("règle 1 · le magasin nomme ce qui ne revient pas", () => {
  it("① A2-31 — effacer une ligne du Journal dit ce qui disparaît", () => {
    const bloc = entre(VERFOLGUNG, "const journalLoeschen = async (b) => {", "await mat.bewegungLoeschen(");
    expect(bloc).toContain("await frage({");
    expect(bloc, "l'article, la quantité, le chantier").toContain("b.baustelle");
    expect(bloc).toMatch(IRREVERSIBLE);
    expect(bloc, "gefahr explicite").toContain("gefahr: true");
    expect(bloc, "n°145").toContain('okLabel: tt("Ja, Verlaufszeile löschen")');
    expect(bloc, "le motif reste obligatoire").toContain("pflicht: true");
    // Avec `eingabe`, la réponse est un objet : c'est `a.ok` qui décide.
    expect(VERFOLGUNG).toMatch(/const journalLoeschen[\s\S]{0,1100}if \(!a\.ok\) return;/);
  });

  it("② A2-32 — la remise à zéro dit enfin ce qu'elle EMPORTE, pas ce qui reste", () => {
    const bloc = entre(VERFOLGUNG, "const journalLeeren = async () => {", "await mat.bewegungenLeeren(");
    expect(bloc, "ce qui part est nommé")
      .toContain("Der gesamte Bewegungsverlauf (Ausgaben, Rückgaben, Verluste) wird gelöscht.");
    expect(bloc, "ce qui reste reste dit").toContain("Inventar und QR-Einstellungen bleiben erhalten.");
    expect(bloc).toMatch(IRREVERSIBLE);
    expect(bloc, "un tableau de bord entier : le mot se tape").toContain('wort: tt("ZURÜCKSETZEN")');
    expect(bloc).toContain("gefahr: true");
  });

  it("③ A2-33 — storner TOUTE la position demande un geste volontaire", () => {
    const bloc = entre(VERFOLGUNG, "const ausgabeStornieren = async (o) => {", "if (!a.ok) return;");
    expect(bloc, "la portée était déjà écrite, elle le reste")
      .toContain("Betrifft die GANZE Position — nicht nur eine Übergabe");
    expect(bloc, "le mot à taper est le geste volontaire").toContain('wort: tt("STORNIEREN")');
    expect(bloc).toContain("gefahr: true");
    expect(bloc, "le Storno se relève (ronde 7) : pas de faux irréversible")
      .not.toMatch(IRREVERSIBLE);
  });

  it("④ A2-34 — le Storno d'une ligne POSE la question au lieu de réclamer un motif", () => {
    expect(VERFOLGUNG, "l'ancien titre ne posait pas de question")
      .not.toContain('titel:tt("Grund des Stornos?")');
    expect(VERFOLGUNG).toContain('titel:tt("Diese Ausgabe wirklich stornieren?")');
    const bloc = entre(VERFOLGUNG, 'titel:tt("Diese Ausgabe wirklich stornieren?")', "okLabel:tt(\"Stornieren\")");
    expect(bloc, "l'article, la menge, le chantier").toContain("b.baustelle");
    expect(bloc).toContain("gefahr:true");
    expect(bloc, "ce qui se passe est dit")
      .toContain("Die Menge wird sofort ins Lager zurückgebucht. Beide Schritte bleiben im Verlauf.");
    expect(bloc, "révisable : aucun mot d'irréversible").not.toMatch(IRREVERSIBLE);
    expect(bloc, "le motif reste obligatoire").toContain("pflicht:true");
  });

  it("⑤ décision de la session — refuser un Vorschlag demande aussi confirmation", () => {
    // Non destructeur, mais tranché d'un clic avec son motif : la question se
    // pose, sans emprunter le mot « irréversible » (le radar reproposera).
    const bloc = entre(VORSCHLAEGE, 'if (status === "abgelehnt") {', "setBusy(true);");
    expect(bloc).toContain("await frage({");
    expect(bloc).toContain('titel: tt("Vorschlag wirklich ablehnen?")');
    expect(bloc, "le motif tapé est relu dans la boîte").toContain("clean(notiz)");
    expect(bloc).toContain("gefahr: true");
    expect(bloc).toContain('okLabel: tt("Ja, Vorschlag ablehnen")');
    expect(bloc).not.toMatch(IRREVERSIBLE);
  });

  it("⑥ le refus « rien à storner » vient toujours AVANT la question (n°317)", () => {
    const i = VERFOLGUNG.indexOf("if(!(rueck>0))return");
    const j = VERFOLGUNG.indexOf('titel:tt("Diese Ausgabe wirklich stornieren?")');
    expect(i).toBeGreaterThan(-1);
    expect(j, "on ne fait pas taper un motif pour un geste qui n'aura pas lieu").toBeGreaterThan(i);
  });
});

describe("règle 2 · les tuiles de ce que le matériel coûte pour rien s'ouvrent", () => {
  it("⑥ C-6 — « Verluste & Schäden je Baustelle » est cliquable et lisible au clavier", () => {
    const bloc = entre(LAGE, "analyse.verlusteJeBaustelle.map((v) => (", "</div>\n                ))");
    expect(bloc).toContain('className="kf-item rot klickbar"');
    expect(bloc).toContain('role="button"');
    expect(bloc).toContain("tabIndex={0}");
    expect(bloc).toContain("onClick={() => verlustLesen(v)}");
    expect(bloc).toContain("onKeyDown={tasteOeffnen(");
  });

  it("⑦ C-7 — « Liegt draußen und wird nicht gebraucht » aussi", () => {
    const bloc = entre(LAGE, "analyse.immobil.slice(0, 8).map((x, i) => (", "</div>\n                ))");
    expect(bloc).toContain('className="kf-item orange klickbar"');
    expect(bloc).toContain('role="button"');
    expect(bloc).toContain("onClick={() => immobilLesen(x)}");
    expect(bloc).toContain("onKeyDown={tasteOeffnen(");
  });

  it("⑧ les deux boîtes sont des LECTURES : pas de rouge, un « Schließen », un chemin", () => {
    for (const nom of ["const verlustLesen = (v) => frage({", "const immobilLesen = (x) => frage({"]) {
      const bloc = entre(LAGE, nom, "});");
      expect(bloc, "§0.1 : gefahr absent vaut TRUE").toContain("gefahr: false");
      expect(bloc).toContain('okLabel: tt("Schließen")');
      expect(bloc, "elle nomme l'écran où l'objet vit").toMatch(/Material-Journals/);
    }
    expect(LAGE, "la boîte de la maison, pas une fenêtre système")
      .toContain('import { frage } from "../../../lib/frage.js";');
  });
});

describe("règle 3 · les champs du matériel sont à la mesure de ce qu'on y écrit", () => {
  it("⑨ la barre de transfert : une étiquette par champ, aucune largeur en px", () => {
    const bloc = entre(VERFOLGUNG, "const transferFormular = (baustelle", "<input type=\"file\"");
    for (const l of ["Ziel-Baustelle", "Menge", "Empfänger", "Zustand", "Grund (Pflicht)"]) {
      expect(bloc, `étiquette manquante : ${l}`).toContain(`<label className="lbl">{tt("${l}")}`);
    }
    for (const c of ["inp w-kurz", "inp w-menge", "inp w-text"]) {
      expect(bloc, `largeur nommée manquante : ${c}`).toContain(c);
    }
    expect(bloc, "plus de px réinventés").not.toMatch(/minWidth: 160|width: 80|minWidth: 180|width: 130|minWidth: 200/);
  });

  it("⑩ la Sammel-Rückgabe, deuxième copie du même formulaire, est corrigée avec lui", () => {
    const bloc = entre(VERFOLGUNG, "sammelErgebnis.zeilen.map((z) => {", "</div>\n                  );");
    for (const l of ["Menge", "Ziel-Baustelle (Pflicht)", "Empfänger", "Grund des Transfers"]) {
      expect(bloc, `étiquette manquante : ${l}`).toContain(`<label className="lbl">{tt("${l}")}`);
    }
    expect(bloc).toContain("inp sm w-menge");
    expect(bloc).toContain("inp sm w-kurz");
    expect(bloc).toContain("inp sm w-text");
    expect(bloc, "plus de px réinventés").not.toMatch(/maxWidth: 80|minWidth: 150|minWidth: 170|minWidth: 180|minWidth: 160/);
  });

  it("⑪ le champ de recherche des articles prend la classe de la maison (R7)", () => {
    expect(LAGE).toContain('<input className="inp search"');
    expect(LAGE, "320 px réinventaient une largeur que `.inp.search` plafonne à 280")
      .not.toContain("maxWidth: 320");
    expect(LAGE).toContain('<label className="lbl" style={{ marginTop: 8 }}>{tt("Artikel suchen")}');
  });

  it("⑫ la réception d'un transfert : étiquettes, défaut en textarea, quantité alignée", () => {
    expect(MA).toContain('<label className="lbl">{tt("Zustand / Besonderheiten")}');
    expect(MA, "on décrit un défaut, pas un mot")
      .toMatch(/Mängel beschreiben \(Pflicht\)[\s\S]{0,120}<textarea className="inp ta" rows=\{3\}/);
    expect(MA, "`.r` aligne à droite en tabulaires, `w-menge` donne la largeur")
      .toContain('className="inp cell r w-menge"');
    expect(MA).not.toContain('style={{width:70,display:"inline-block"}}');
  });

  it("⑬ les deux motifs de refus portent leur étiquette", () => {
    expect(VERFOLGUNG).toContain('<label className="lbl" style={{ flex: "1 1 220px" }}>{tt("Warum wird die Rückgabe abgelehnt?")}');
    expect(VORSCHLAEGE).toContain('<label className="lbl">{tt("Warum? Was korrigierst du? (Pflicht)")}');
  });
});

describe("règle 4 · les textes tiennent dans leur cadre", () => {
  it("⑭ le nom de chantier du tiroir d'action peut se casser au lieu d'être coupé", () => {
    // 04.09.2026, ronde RESPONSIVE — le fait jugé est le même (un nom de
    // chantier en un seul mot se CASSE, il n'est pas coupé sans un signe) ;
    // il ne s'écrit plus à la main dans le JSX. La ligne passe par `.drow`,
    // le nom par `.grow` — et `.drow .grow` porte déjà `min-width:0` ET
    // `overflow-wrap:anywhere` dans styles.js (l. 327 et 4065).
    expect(SHEET).toMatch(/<div key=\{b\} className="drow"( data-anker="material\.draussen" data-baustelle=\{b\})?>/);   // 05.11.2026 : l'ancre de relecture du gabarit rz-mat-ausgabe
    expect(SHEET).toContain('<span className="grow">{zeichen("🚧")} {b}</span>');
    expect(SHEET, "plus une seule largeur en px dans ce tiroir")
      .not.toMatch(/style=\{\{[^}]*(?:min|max)?[Ww]idth:\s*\d/);
  });

  it("⑮ le select d'état du transfert n'a plus de largeur fixe qui rogne le mot traduit", () => {
    const bloc = entre(VERFOLGUNG, '<label className="lbl">{tt("Zustand")}', "</JosanWahl></label>");
    expect(bloc, "un select natif ne fait pas d'ellipse : 20ch tient « gata de utilizare »")
      .toContain('<JosanWahl className="inp w-kurz"');
    expect(bloc).not.toMatch(/width: 130/);
  });
});
