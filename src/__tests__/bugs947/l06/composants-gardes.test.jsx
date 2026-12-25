// BUGS-947 · L06 — LES GARDES DES ECRANS.
//
// S171-5  MaterialMaBereich : un homme sans id ne voit plus les lignes d'autrui
// S170-8  MaterialLageVerbrauch : un clic, une buchung
// S171-4  MaterialLageVerbrauch : l'heure affichee est celle de Berlin
// S171-6  MaterialMaBereich : le bouton du retour lit le juge du RETOUR
// S171-8  MaterialMaBereich : le formulaire s'ouvre la ou il reste quelque chose
// S172-1  MaterialScan : la camera s'eteint meme si le nettoyage a deja couru
// S172-3  MaterialVerfolgung : Freigeben et Ablehnen passent par le droit
// S172-8  MaterialVerfolgung : un clic, un transfert — et jamais sans la piece
// S174-5  MaterialVorschlaege : deux porteurs ne partagent pas une cle
// S174-6  MaterialWaechter : un refus ne rendort pas la sentinelle
// S174-7  MaterialWaechter : le temps qui passe reveille le radar
// S170-5  MaterialAktionSheet : le jour minimum est celui de Berlin
// S170-7  MaterialLage : deux homonymes ne partagent pas une cle
//
// Les comportements PURS se mesurent en appelant la fonction (S171-5 ci-dessous
// se rejoue a l'identique sur `meinMaterial`). Les gardes qui vivent dans le
// JSX — un `disabled`, un drapeau d'occupation, un `useEffect` — se mesurent
// sur la SOURCE, comme les autres bancs d'ecran de ce module le font deja
// (`agenten-material-verlauf-storniert-sichtbar.test.jsx` et ses voisins).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { meinMaterial } from "../../../modules/material/logic.js";

const ici = dirname(fileURLToPath(import.meta.url));
const lies = (nom) => readFileSync(join(ici, "..", "..", "..", "modules", "material", "components", nom), "utf8");
const MA_BEREICH = lies("MaterialMaBereich.jsx");
const LAGE_VERBRAUCH = lies("MaterialLageVerbrauch.jsx");
const SCAN = lies("MaterialScan.jsx");
const VERFOLGUNG = lies("MaterialVerfolgung.jsx");
const VORSCHLAEGE = lies("MaterialVorschlaege.jsx");
const WAECHTER = lies("MaterialWaechter.jsx");
const AKTION_SHEET = lies("MaterialAktionSheet.jsx");
const LAGE = lies("MaterialLage.jsx");

// ============================================================
describe("S171-5 · un homme sans id ne voit pas les lignes des autres", () => {
  const INV = [{ id: "a1", name: "Leitkegel", bestand: 20 }];
  /** Deux remises : une a Marek (avec id), une dont l'empfaengerId est VIDE. */
  const BEW = [
    { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona", menge: 4,
      empfaenger: "Marek", empfaengerId: "ma-marek", ts: "2026-10-05T06:00:00Z" },
    { id: "b2", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Harburg", menge: 3,
      empfaenger: "Jonas", empfaengerId: "", ts: "2026-10-05T07:00:00Z" },
  ];

  it("LA GARDE EST DANS L'ECRAN : chaque moitie du rapprochement se verifie", () => {
    // La fonction pure qui construit « mein » (`meinMaterial`) rapproche par
    // NOM : elle est deja sure. Ce qui manquait etait la garde des DEUX autres
    // rapprochements de l'ecran — les Pruefungen et les Uebergaben.
    expect(MA_BEREICH, "un rapprochement garde, nomme une fois")
      .toContain("mirZugeordnet");
    expect(MA_BEREICH).toMatch(/const id = clean\(maId\);/);
    expect(MA_BEREICH).toMatch(/!!id && clean\(zeileId\) === id/);
    expect(MA_BEREICH).toMatch(/!!name && clean\(zeileName\)\.toLowerCase\(\) === name/);
    // Et les deux listes la LISENT — plus de comparaison nue.
    expect(MA_BEREICH).toMatch(/pruefung = useMemo[\s\S]{0,160}mirZugeordnet\(r\.maId, r\.maName\)/);
    expect(MA_BEREICH).toMatch(/uebergaben = useMemo[\s\S]{0,200}mirZugeordnet\(b\.empfaengerId, b\.empfaenger\)/);
    expect(MA_BEREICH, "plus aucune comparaison d'id nue")
      .not.toMatch(/b\.empfaengerId===maId/);
  });

  it("LE COMPTE DES LIGNES : la vue d'un homme ne porte que SES pieces", () => {
    expect(meinMaterial(INV, BEW, "Marek").reduce((n, m) => n + m.menge, 0)).toBe(4);
    expect(meinMaterial(INV, BEW, "Jonas").reduce((n, m) => n + m.menge, 0)).toBe(3);
    // Un homme sans nom ne porte RIEN — il ne herite pas des lignes vides.
    expect(meinMaterial(INV, BEW, "")).toHaveLength(0);
  });
});

// ============================================================
describe("S170-8 · MaterialLageVerbrauch — un clic, une buchung", () => {
  it("le drapeau d'occupation existe, ferme la porte et se releve dans un finally", () => {
    expect(LAGE_VERBRAUCH).toMatch(/const \[busy, setBusy\] = useState\(false\)/);
    expect(LAGE_VERBRAUCH, "un second clic sort tout de suite").toMatch(/if \(busy\) return;/);
    expect(LAGE_VERBRAUCH).toMatch(/setBusy\(true\)/);
    expect(LAGE_VERBRAUCH, "et il se releve meme en cas d'echec")
      .toMatch(/finally \{ setBusy\(false\); \}/);
  });

  it("…et le bouton le lit", () => {
    expect(LAGE_VERBRAUCH).toMatch(/disabled=\{busy \|\| !gewaehlt \|\| !txt\(neu\.menge\)\}/);
  });
});

// ============================================================
describe("S171-4 · l'heure affichee vient de Berlin, pas d'un ISO coupe", () => {
  it("les deux endroits lisent `berlinZeit`", () => {
    expect(LAGE_VERBRAUCH).toMatch(/import \{ berlinZeit \} from "\.\.\/\.\.\/\.\.\/lib\/dates\.js"/);
    expect(LAGE_VERBRAUCH).toMatch(/berlinZeit\(h\.wann\)/);
    expect(LAGE_VERBRAUCH).toMatch(/<td>\{berlinZeit\(v\.ts\)\}<\/td>/);
    expect(LAGE_VERBRAUCH, "plus aucune coupe a la main")
      .not.toMatch(/slice\(0, 16\)/);
  });
});

// ============================================================
describe("S171-6 / S171-8 · MaterialMaBereich — le bon juge, la bonne Baustelle", () => {
  it("S171-6 · le bouton du retour lit `einheitZurueckFehler`, pas le juge de la sortie", () => {
    expect(MA_BEREICH).toMatch(/kannZurueck = einheitNr != null\s*\n?\s*\?\s*\(!einheitZurueckFehler && !!meineDavon\.length\)/);
    expect(MA_BEREICH, "le juge de la SORTIE ne decide plus du RETOUR")
      .not.toMatch(/kannZurueck = einheitNr != null \? \(einheitRaus/);
  });

  it("S171-8 · le formulaire s'ouvre sur une Baustelle qui a encore quelque chose", () => {
    expect(MA_BEREICH).toMatch(/const reste=\(m\)=>Math\.max\(0,/);
    expect(MA_BEREICH).toMatch(/meineDavon\.find\(\(m\)=>reste\(m\)>0\)\|\|meineDavon\[0\]/);
    expect(MA_BEREICH, "et la quantite proposee est ce qui RESTE")
      .toMatch(/setMenge\(String\(erste\?reste\(erste\):1\)\)/);
  });
});

// ============================================================
describe("S172-1 · MaterialScan — la camera s'eteint toujours", () => {
  it("le flux est relache si le nettoyage a deja couru", () => {
    expect(SCAN).toMatch(/if \(stop\) \{ stream\.getTracks\(\)\.forEach\(\(t\) => t\.stop\(\)\); return; \}/);
  });

  it("…et ce test vient AVANT que le flux soit range dans la ref", () => {
    const iStop = SCAN.indexOf("if (stop) { stream.getTracks()");
    const iRef = SCAN.indexOf("streamRef.current = stream;");
    expect(iStop).toBeGreaterThan(-1);
    expect(iRef).toBeGreaterThan(-1);
    expect(iStop, "sinon la ref porte un flux que personne n'eteindra").toBeLessThan(iRef);
  });
});

// ============================================================
describe("S172-3 / S172-8 · MaterialVerfolgung — le droit, et un clic", () => {
  it("S172-3 · Freigeben et Ablehnen passent par `darfIchSchreiben`", () => {
    expect(VERFOLGUNG).toMatch(/\{darfIchSchreiben && <div className="kf-lt-akt no-print">/);
    expect(VERFOLGUNG, "…et le volet du motif de refus avec eux")
      .toMatch(/\{darfIchSchreiben && ablOffen === r\.id &&/);
  });

  it("S172-8 · le bouton Transferieren porte son drapeau et attend la piece", () => {
    expect(VERFOLGUNG).toMatch(/const \[transferBusy, setTransferBusy\] = useState\(false\)/);
    expect(VERFOLGUNG).toMatch(/disabled=\{!!transferBusy \|\| !!transfer\._laedt\}/);
    expect(VERFOLGUNG).toMatch(/if \(transferBusy\) return;/);
    expect(VERFOLGUNG).toMatch(/finally \{ setTransferBusy\(false\); \}/);
  });

  it("S172-8 · `_laedt` ne reste plus arme apres un echec de preparation", () => {
    expect(VERFOLGUNG).toMatch(/catch \(err\) \{ setTransfer\(\(t\) => \(t \? \{ \.\.\.t, _laedt: false \} : t\)\);/);
  });

  it("S173-1 / S173-2 · le toast ne promet que ce qui a eu lieu", () => {
    expect(VERFOLGUNG).toMatch(/if \(!ziele\.length \|\| rest > 0\)/);
    expect(VERFOLGUNG, "et seulement sinon, le succes").toMatch(/else \{ toast && toast\("✓ " [^\n]*; folgeTun\(fo\); \}/);   // 25.12. : la suite (folgeTun) part avec le succès, jamais sans lui
  });

  it("S173-3 / S173-4 · les deux suppressions disent leur refus", () => {
    expect(VERFOLGUNG).toMatch(/await mat\.bewegungLoeschen\(b\.id, wer, a\.text\);[\s\S]{0,120}catch \(e\) \{ toast && toast\(tt\(e\.message\), "err"\); \}/);
    expect(VERFOLGUNG).toMatch(/await mat\.bewegungenLeeren\(wer, a\.text\);[\s\S]{0,140}catch \(e\) \{ toast && toast\(tt\(e\.message\), "err"\); \}/);
  });

  it("S172-6 · la cloture du Vorschlag a son propre essai, et se referme toujours", () => {
    expect(VERFOLGUNG).toMatch(/finally \{ setVorschlagAktion\(null\); \}/);
  });

  it("S172-7 · le journal ne promet plus le comptoir pour un transfert", () => {
    expect(VERFOLGUNG).toMatch(/automatisch als fehlgeschlagen verbucht/);
    expect(VERFOLGUNG).toMatch(/b\.vonBaustelle \|\| b\.quelle === "transfer"/);
  });
});

// ============================================================
describe("S174-5 · MaterialVorschlaege — deux porteurs, deux cles", () => {
  it("la cle porte l'id du receveur et le rang, jamais le nom seul", () => {
    expect(VORSCHLAEGE).toMatch(/key=\{`t-\$\{t\.empfaengerId \?\? t\.name\}\|\$\{i\}`\}/);
    expect(VORSCHLAEGE).toMatch(/key=\{`k-\$\{t\.empfaengerId \?\? t\.name\}\|\$\{i\}`\}/);
    expect(VORSCHLAEGE, "plus de cle sur le nom nu").not.toMatch(/key=\{"t-" \+ t\.name\}/);
    expect(VORSCHLAEGE).not.toMatch(/key=\{t\.name\}/);
  });

  it("S178-8 · et le plan du jour voyage avec la decision", () => {
    expect(VORSCHLAEGE).toMatch(/const gueltigeBaustellen = aktiveBaustellenNamen\(weeks\)/);
    expect(VORSCHLAEGE).toMatch(/geplanteNamenAuf\(weeks, v\.baustelle, mitarbeiter\)/);
    expect(VORSCHLAEGE).toMatch(/gueltigeBaustellen, empfaengerGeplant, abweichungGrund/);
  });
});

// ============================================================
describe("S174-6 / S174-7 · MaterialWaechter — elle ne se rendort plus", () => {
  it("S174-6 · un refus remet la signature a null, donc le tour suivant rejoue", () => {
    expect(WAECHTER).toMatch(/\.catch\(\(e\) => \{/);
    // L'oubli est CONDITIONNEL : il ne rend la signature a `null` que si
    // elle est encore celle de CE tour. Un tour plus recent a pu en poser une
    // autre entre-temps, et l'effacer a l'aveugle jetterait son ecriture —
    // au prix d'un rejeu redondant, inoffensif ici, mais la justesse de cette
    // ligne ne doit pas dependre de la garantie d'un module voisin.
    expect(WAECHTER).toMatch(/if \(zuletzt\.current === signatur( && !istVerweigerung\(e\))?\) zuletzt\.current = null;/);   // R3.4 : un refus de droit ne se rejoue pas
    expect(WAECHTER, "l'oubli n'est jamais inconditionnel")
      .not.toMatch(/\n\s*zuletzt\.current = null;/);
    expect(WAECHTER, "et le motif se voit encore").toMatch(/console\.warn\("\[material\] waechter", e\)/);
  });

  it("S174-7 · l'horloge est un etat, elle bat, et elle entre dans les dependances", () => {
    expect(WAECHTER).toMatch(/const \[jetzt, setJetzt\] = useState\(\(\) => new Date\(\)\)/);
    expect(WAECHTER).toMatch(/setInterval\(\(\) => setJetzt\(new Date\(\)\), 15 \* 60 \* 1000\)/);
    expect(WAECHTER, "l'intervalle se nettoie").toMatch(/clearInterval\(id\)/);
    expect(WAECHTER).toMatch(/offeneRueckgaben\(mat\.inventar, mat\.bewegungen, weeks, jetzt, mat\.rueckgaben\)/);
    expect(WAECHTER).toMatch(/\[mat\.inventar, mat\.bewegungen, weeks, mat\.rueckgaben, jetzt\]/);
  });
});

// ============================================================
describe("S170-5 / S170-7 · les deux derniers ecrans", () => {
  it("S170-5 et S170-6 · le jour minimum du selecteur nomme Europe/Berlin", () => {
    expect(AKTION_SHEET).toMatch(/min=\{new Date\(\)\.toLocaleDateString\("sv-SE", \{ timeZone: "Europe\/Berlin" \}\)\}/);
    expect(AKTION_SHEET, "plus de jour UTC").not.toMatch(/min=\{new Date\(\)\.toISOString\(\)\.slice\(0, 10\)\}/);
  });

  it("S170-7 · les deux listes du Lager ont des cles uniques", () => {
    expect(LAGE).toMatch(/key=\{k\.id \?\? `\$\{k\.name\}\|\$\{i\}`\}/);
    expect(LAGE).toMatch(/key=\{u\.id \?\? `\$\{u\.name\}\|\$\{i\}`\}/);
    expect(LAGE, "plus de cle sur le nom nu").not.toMatch(/key=\{k\.name\}/);
    expect(LAGE).not.toMatch(/key=\{u\.name\}/);
  });
});
