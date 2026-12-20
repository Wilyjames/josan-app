// V2 · K-R48 (compte 3, 19.12.2026) — banc du stock commun à tous les chantiers (concept 7.8 l. 554-555, recette R48-R49).
// ① R48 : deux lignes distinctes de 2 radios, stock 2 → demande 4, manque 2, doublon signalé ; retransmission (même id de
//    ligne) → besoin 2, aucun manque ; cumul sur DEUX Baustellen ; ② R49 : réemploi selon restitution, contrôle, transfert ;
// ③ cas limites : stock non lu, article inconnu, quantité absente, id technique, réservations d'autres plans, aucun besoin ;
// ④ clé AUS : null partout, l'écran réel identique à l'octet (contre-épreuve AN : la carte apparaît) ; ⑤ règles d'écran.
// Données INVENTÉES. À lancer sous TZ=UTC ET TZ=Europe/Berlin, sous le surveillant de paie.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { bestandGemeinsam, wiederverwendung, zeitDe, bedarfeAusWelt, BESTAND_TEXT } from "../bestandGemeinsam.js";
import { bestand, wiederverwenden, bestandGemeinsamAn, V2_BESTAND_GEMEINSAM_1219 } from "../bestandTor.js";
import { bestandDazu, bestandSichtbar } from "../../../anschluss/bestandHost.jsx";
import { BestandGemeinsam, BestandKarte, bestandAusLauf } from "../../../anschluss/BestandGemeinsam.jsx";
import { schichtSegment } from "../../../kern/index.js";
import { vorher, essaiDiff, diffFremd, ESSAI_REF } from "../../../ansicht/ueberwachung/__tests__/_komplemente.js";   // outil K-R8 (copie à l'octet)
import { ECHT_DATEI, ECHT_KOMPLEMENTE, LOS_KOMPLEMENTE, essaiBasisText, basisLage, diffListe } from "../../../anschluss/__tests__/_echtKomplemente.js";
import { pathToFileURL } from "node:url";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ECHT = "concept:v2_echte_daten_1217";

const NACHT = schichtSegment("2026-12-15", "22:00", "06:00");
const NACHT2 = schichtSegment("2026-12-16", "22:00", "06:00");
const FUNK = { id: "a-funk", name: "Funkgerät", imLager: 2, jeBaustelle: {} };
const zeile = (zeilenId, menge, name = "Funkgerät") => ({ zeilenId, artikelId: "a-funk", name, menge });
const bedarf = (engagementId, baustelle, segment, posten) => ({ engagementId, baustelle, segment, posten });

describe("① R48 — demande cumulée, doublon, retransmission", () => {
  it("deux lignes DISTINCTES de 2 radios, même nuit, stock 2 → demande 4, manque 2, doublon signalé", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("t|0|0", 2), zeile("t|0|1", 2)])], artikel: [FUNK] });
    expect(d.gelesen).toBe(true);
    expect(d.zustand).toBe("nicht_moeglich");
    expect(d.artikel[0]).toMatchObject({ name: "Funkgerät", bestand: 2, bedarfMax: 4, fehltMax: 2 });
    expect(d.artikel[0].satz).toBe("Funkgerät: Bedarf aller Baustellen 4, Bestand 2 — 2 fehlen");
    expect(d.doppelt).toHaveLength(1);
    expect(d.doppelt[0].text).toContain("Absicht bitte bestätigen");
    expect(d.doppelt[0].text).toContain("(2 + 2)");
    expect(d.doppelt[0].text).toContain("Nord · 15.12.2026, 22:00");
  });
  it("RETRANSMISSION de la même ligne (même identifiant) → besoin 2, aucun manque, aucun doublon", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("t|0|0", 2), zeile("t|0|0", 2)])], artikel: [FUNK] });
    expect(d.artikel[0]).toMatchObject({ bedarfMax: 2, fehltMax: 0 });
    expect(d.doppelt).toEqual([]);
    expect(d.zustand).toBe("bereit");
    expect(d.saetze[0]).toBe(BESTAND_TEXT.REICHT);
  });
  it("retransmission arrivée par DEUX engagements (même id de ligne) : une fois, dernière valeur", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("t|0|0", 1)]), bedarf("e1b", "Nord", NACHT, [zeile("t|0|0", 2)])], artikel: [FUNK] });
    expect(d.artikel[0].bedarfMax).toBe(2);
    expect(d.doppelt).toEqual([]);
  });
  it("COMMUN À TOUS LES CHANTIERS : Nord 2 + Süd 2 la même nuit, stock 2 → demande 4, manque 2 ; pas de doublon (deux Baustellen)", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("n", 2)]), bedarf("e2", "Süd", NACHT, [zeile("s", 2)])], artikel: [FUNK] });
    expect(d.artikel[0]).toMatchObject({ bedarfMax: 4, fehltMax: 2 });
    expect(d.artikel[0].stuecke[0].baustellen).toEqual([{ name: "Nord", menge: 2 }, { name: "Süd", menge: 2 }]);
    expect(d.doppelt).toEqual([]);
  });
  it("nuits différentes : le stock sert deux fois (pas de cumul hors du même moment)", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("n", 2)]), bedarf("e2", "Süd", NACHT2, [zeile("s", 2)])], artikel: [FUNK] });
    expect(d.artikel[0]).toMatchObject({ bedarfMax: 2, fehltMax: 0 });
    expect(d.zustand).toBe("bereit");
  });
  it("deux engagements à la MÊME Baustelle qui se recouvrent, deux lignes → doublon possible", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("a", 1)]), bedarf("e2", " nord ", NACHT, [zeile("b", 1)])], artikel: [FUNK] });
    expect(d.doppelt).toHaveLength(1);
    expect(d.zustand).toBe("zu_bestaetigen");
  });
});

describe("② R49 — réemploi après restitution, contrôle et transfert", () => {
  const beginn = NACHT2.von;   // 16.12. 22:00
  const rueck = NACHT.bis;     // 16.12. 06:00
  it("à temps : 06:00 + contrôle 60 + transfert 120 → frei ab 09:00 ≤ 22:00", () => {
    const w = wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 60, transportMin: 120, beginn, zustand: "ok" });
    expect(w.zustand).toBe("bereit");
    expect(w.text).toContain("frei ab 16.12.2026, 09:00");
  });
  it("transfert trop long (20 Std.) → non", () => {
    expect(wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 60, transportMin: 1200, beginn, zustand: "ok" }).zustand).toBe("nicht_moeglich");
  });
  it("contrôle trop long → non ; borne exacte (frei ab = Beginn) → oui", () => {
    expect(wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 16 * 60 + 1, transportMin: 0, beginn, zustand: "ok" }).zustand).toBe("nicht_moeglich");
    expect(wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 16 * 60, transportMin: 0, beginn, zustand: "ok" }).zustand).toBe("bereit");
  });
  it("restitution tardive → non ; même site : le transfert n'est pas demandé", () => {
    expect(wiederverwendung({ rueckgabeEnde: beginn + 1, pruefungMin: 0, transportMin: 0, beginn, zustand: "ok" }).zustand).toBe("nicht_moeglich");
    const w = wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 30, beginn, zustand: "ok", gleicherOrt: true });
    expect(w.zustand).toBe("bereit");
  });
  it("défectueux → non ; donnée non lue → « nicht gelesen », à confirmer (jamais 0 inventé)", () => {
    expect(wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 0, transportMin: 0, beginn, zustand: "defekt" }).zustand).toBe("nicht_moeglich");
    const w = wiederverwendung({ rueckgabeEnde: rueck, pruefungMin: 30, beginn, zustand: "ok" });
    expect(w.zustand).toBe("zu_bestaetigen");
    expect(w.text).toBe("Transport: nicht gelesen");
    expect(wiederverwendung({}).fehlt).toEqual(["Rückgabe", "Prüfung", "Transport", "Zustand", "Beginn"]);
  });
});

describe("③ cas limites", () => {
  it("stock NON LU → « nicht gelesen », jamais 0, à confirmer", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("a", 2)])], artikel: null });
    expect(d).toMatchObject({ gelesen: false, quelle: "nicht gelesen", zustand: "zu_bestaetigen", artikel: [] });
    expect(d.saetze).toEqual(["Lagerbestand nicht gelesen"]);
  });
  it("article inconnu, quantité absente → à confirmer, rien d'inventé", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [{ zeilenId: "x", name: "Leiter", menge: 1 }, { zeilenId: "y", artikelId: "a-funk", name: "Funkgerät", menge: "" }])], artikel: [FUNK] });
    expect(d.zustand).toBe("zu_bestaetigen");
    expect(d.unbekannt.map((u) => u.grund)).toEqual(["Artikel nicht im Lagerbestand", "Menge nicht angegeben"]);
    expect(d.artikel).toEqual([]);
  });
  it("aucun id technique : Baustelle sans nom ou clé technique → « eine Baustelle » ; ids absents du résultat", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("v2-abc123", "", NACHT, [zeile("a", 1), zeile("b", 1)]), bedarf("e9", "3f2b1c4d-1111-2222-3333-444455556666", NACHT, [zeile("c", 1)])], artikel: [FUNK] });
    const s = JSON.stringify(d);
    expect(s).not.toMatch(/v2-abc123|a-funk|3f2b1c4d|e9/);
    expect(d.artikel[0].stuecke[0].baustellen.map((b) => b.name)).toEqual(["eine Baustelle"]);
    expect(d.doppelt[0].baustelle).toBe("eine Baustelle");
  });
  it("réservations d'AUTRES plans réduisent le stock ; celles des mêmes engagements non ; pièces dehors comptées et signalées", () => {
    const art = { ...FUNK, imLager: 3, jeBaustelle: { Ost: 1 } };
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("a", 4)])], artikel: [art],
      reservierungen: [{ artikelId: "a-funk", menge: 2, segment: NACHT, engagementId: "plan:1" }, { artikelId: "a-funk", menge: 9, segment: NACHT, engagementId: "e1" }] });
    expect(d.artikel[0]).toMatchObject({ bestand: 2, fehltMax: 2, draussen: 1 });
    expect(d.artikel[0].hinweis).toContain("Wiederverwendung nur nach Rückgabe, Prüfung und Transport");
  });
  it("aucun besoin → « Kein Materialbedarf » ; entrées vides ou invalides ne cassent rien", () => {
    expect(bestandGemeinsam({ bedarfe: [], artikel: [FUNK] }).saetze).toEqual([BESTAND_TEXT.KEIN_BEDARF]);
    expect(bestandGemeinsam().gelesen).toBe(false);
    expect(bestandGemeinsam({ bedarfe: [null, { segment: null, posten: [zeile("a", 1)] }], artikel: [FUNK] }).bedarfZeilen).toBe(0);
    expect(zeitDe(null)).toBe("—");
  });
  it("le monde réel (`l.welt`) : engagements avec matériel → besoins ; material null → non lu", () => {
    const welt = { engagements: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, material: [zeile("t|0|0", 2), zeile("t|0|1", 2)] }, { engagementId: "e2", baustelle: "Süd", segment: NACHT, material: [] }],
      material: { artikel: [FUNK], reservierungen: [] } };
    expect(bedarfeAusWelt(welt)).toHaveLength(1);
    expect(bestandAusLauf({ welt }).artikel[0].fehltMax).toBe(2);
    expect(bestandAusLauf({ welt: { ...welt, material: null } }).quelle).toBe("nicht gelesen");
    expect(bestandAusLauf(null).gelesen).toBe(false);
  });
  it("fuseau : les heures sont dites en Europe/Berlin, quel que soit TZ", () => {
    expect(zeitDe(NACHT.von)).toBe("15.12.2026, 22:00");
    expect(zeitDe(NACHT.bis)).toBe("16.12.2026, 06:00");
  });
});

describe("④ clé AUS : rien ; contre-épreuve AN", () => {
  it("AUS (absente, « ja », illisible) : porte et hôte rendent null", () => {
    for (const k of [undefined, { [V2_BESTAND_GEMEINSAM_1219]: "ja" }, { [V2_BESTAND_GEMEINSAM_1219]: "an" }]) {
      if (k) karte(k);
      // sans echte_daten, l'hôte reste fermé même clé AN
      expect(bestandDazu()).toBe(null);
      expect(bestandSichtbar()).toBe(false);
    }
    karte({ [V2_BESTAND_GEMEINSAM_1219]: "aus", [ECHT]: "an" });
    expect(bestandGemeinsamAn()).toBe(false);
    expect(bestand({ bedarfe: [], artikel: [] })).toBe(null);
    expect(wiederverwenden({})).toBe(null);
    expect(bestandDazu()).toBe(null);
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(bestandGemeinsamAn()).toBe(false);
    expect(bestandDazu()).toBe(null);
  });
  it("AUS : le Wochenplan réel rend EXACTEMENT le même HTML qu'en retirant l'appel (octet identique)", async () => {
    const { EchtWochenplan } = await import("../../../anschluss/EchtAnsicht.jsx");
    karte({ [ECHT]: "an" });
    const aus = r(h(EchtWochenplan));
    // contre-épreuve : l'hôte AN monte un élément (le HTML change dès que la clé est AN)
    karte({ [ECHT]: "an", [V2_BESTAND_GEMEINSAM_1219]: "an" });
    expect(bestandSichtbar()).toBe(true);
    expect(bestandDazu()).not.toBe(null);
    karte({ [ECHT]: "an", [V2_BESTAND_GEMEINSAM_1219]: "aus" });
    expect(r(h(EchtWochenplan))).toBe(aus);
    expect(aus).not.toContain("v2.bestand.gemeinsam");
  });
  // Les compléments de ligne CONNUS d'EchtAnsicht.jsx (lignes complétées, aucune ajoutée). C3 (19.12, remarque K-VERIF) : AUCUN sha.
  // Outil K-R8 (_komplemente.js, copie à l'octet) et liste fermée partagée (anschluss/__tests__/_echtKomplemente.js).
  // K-TRAIN5-ROUGES (19.12) : la présence des compléments de K-R48 (CE lot), mz01/X1 et K-DOSSIER-WARUM dans la base de l'essai est
  // CALCULÉE (basisLage : le fichier au point de départ commun avec l'essai, réf par son NOM), jamais supposée. Le contrôle du diff
  // porte sur diffListe (liste partagée + lots absents de la base) ; le code d'avant de CE lot retire TOUJOURS ses compléments
  // (LOS_KOMPLEMENTE.r48), qu'ils soient dans la base ou dans le diff. Réf absente ou présence partielle → NON PROUVÉ (rouge).
  const LOSE = ["mz01", "r48", "dossierWarum"];
  it("AUS octet : EchtAnsicht = le code d'avant + les compléments connus, rien d'autre ; un enfant null n'écrit rien", () => {
    const neu = lies(ECHT_DATEI);
    expect(neu).toContain("{bestandDazu()}");   // le complément de CE lot est bien là
    const basis = essaiBasisText(WURZEL, ECHT_DATEI);
    expect(basis, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
    const voll = [...ECHT_KOMPLEMENTE, ...LOSE.flatMap((l) => LOS_KOMPLEMENTE[l])];
    const alt = vorher(neu, voll, "EchtAnsicht.jsx");   // chaque complément EXACTEMENT une fois (base ou diff)
    expect(alt.split("\n")).toHaveLength(neu.split("\n").length);   // lignes complétées, aucune ajoutée
    expect(alt).not.toContain("bestandDazu");
    const d = essaiDiff(WURZEL, ECHT_DATEI);
    expect(d, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
    expect(diffFremd(d, diffListe(basis, LOSE))).toEqual([]);
    expect(r(h("div", null, h("p", null, "x"), null))).toBe(r(h("div", null, h("p", null, "x"))));
  });
  it("AUS octet (rendu) : le Wochenplan réel d'aujourd'hui = le code d'avant de CE lot (sans ses compléments), 4 profils, clé absente/aus/illisible", async () => {
    const neu = lies(ECHT_DATEI);
    const dossier = path.join(WURZEL, path.dirname(ECHT_DATEI));
    for (const f of fs.readdirSync(dossier)) if (/^EchtAnsicht\.vorher-[a-z]+-\d+\.jsx$/.test(f)) fs.rmSync(path.join(dossier, f), { force: true });
    const datei = path.join(dossier, `EchtAnsicht.vorher-bestand-${process.pid}.jsx`);
    const alt = vorher(neu, LOS_KOMPLEMENTE.r48, "EchtAnsicht.jsx");
    expect(alt).not.toContain("bestandDazu");
    fs.writeFileSync(datei, alt);
    let Vorher;
    try { Vorher = (await import(/* @vite-ignore */ pathToFileURL(datei).href)).EchtWochenplan; } finally { fs.rmSync(datei, { force: true }); }
    const { EchtWochenplan } = await import("../../../anschluss/EchtAnsicht.jsx");
    const releve = (k, W) => ["einsatzleiter", "geschaeftsfuehrung", "disponent", "mitarbeiter"].map((profil) => {
      karte(k); alsProfil(profil); _appStandLeeren(); appStandMelden(echtStand()); return r(h(W));
    });
    try {
      const ref = releve({ [ECHT]: "an" }, Vorher);
      expect(ref.join("").length).toBeGreaterThan(1000);
      for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [V2_BESTAND_GEMEINSAM_1219]: "aus" }, { [ECHT]: "an", [V2_BESTAND_GEMEINSAM_1219]: "ja" }]) {
        expect(releve(k, EchtWochenplan)).toEqual(releve(k, Vorher));
      }
      // contre-épreuve : un écart injecté dans le code d'avant → ROUGE
      const satz = (alt.match(/tt\("(Tippe ein Verdikt an[^"]*)"\)/) || [])[1];
      expect(satz, "phrase « Tippe ein Verdikt an » absente du code d'avant").toBeTruthy();
      expect(alt.split(satz).length - 1).toBe(1);
      const falsch = path.join(dossier, `EchtAnsicht.vorher-bestandfalsch-${process.pid}.jsx`);
      fs.writeFileSync(falsch, alt.replace(satz, `${satz} X`));
      let Falsch;
      try { Falsch = (await import(/* @vite-ignore */ pathToFileURL(falsch).href)).EchtWochenplan; } finally { fs.rmSync(falsch, { force: true }); }
      expect(releve({ [ECHT]: "an" }, Falsch)).not.toEqual(releve({ [ECHT]: "an" }, EchtWochenplan));
    } finally { _appStandLeeren(); rechteLeeren(); }
  });
  it("contre-épreuve : un ajout inconnu (dans une ligne ou en ligne neuve), une ligne retirée ou un complément en double rend ROUGE", () => {
    const neu = lies(ECHT_DATEI);
    const basis = essaiBasisText(WURZEL, ECHT_DATEI);
    expect(basis, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
    const liste = diffListe(basis, LOSE);   // CALCULÉE : les lots déjà dans la base n'y sont pas
    const voll = [...ECHT_KOMPLEMENTE, ...LOSE.flatMap((l) => LOS_KOMPLEMENTE[l])];
    // la ligne telle qu'elle est dans la BASE de l'essai : aujourd'hui moins les compléments de la liste du diff (calculée)
    const inBasis = (z) => { let v = z; for (const [n, a] of liste) if (v.includes(n)) v = v.replace(n, () => a); return v; };
    const diff = (plus, minus) => `--- a/x\n+++ b/x\n${minus.map((m) => `-${m}`).join("\n")}\n${plus.map((p) => `+${p}`).join("\n")}\n`;
    const basisZeilen = basis.split("\n");
    // témoin : la ligne d'aujourd'hui contre la sienne dans la base. Si elle a changé depuis la base → le diff synthétique passe ;
    // si elle n'a pas changé → elle est telle quelle dans la base (aucun diff).
    const temoin = (z) => { const v = inBasis(z); if (v === z) expect(basisZeilen).toContain(z); else expect(diffFremd(diff([z], [v]), liste)).toEqual([]); return v; };
    const zeile = neu.split("\n").find((l) => l.includes("{bestandDazu()}"));
    const vor = temoin(zeile);
    expect(vor.includes("{bestandDazu()}")).toBe(basisLage(basis, LOS_KOMPLEMENTE.r48, "r48") === "basis");   // la base est LUE
    expect(diffFremd(diff([zeile.replace("{bestandDazu()}", "{bestandDazu()}{fremd()}")], [vor]), liste)).not.toEqual([]);
    expect(diffFremd(diff([zeile, "// neu"], [vor]), liste)).toEqual(["+ // neu"]);
    expect(diffFremd(diff([], ["import { fremd } from \"./x.js\";"]), liste)).not.toEqual([]);
    expect(diffFremd(diff([zeile], []), liste)).not.toEqual([]);   // ligne d'avant absente
    expect(() => vorher(neu.replace("{bestandDazu()}", "{bestandDazu()}{bestandDazu()}"), voll, "x")).toThrow(/2 fois/);
    expect(() => vorher(neu.replace("{bestandDazu()}", ""), voll, "x")).toThrow(/0 fois/);
    // une base où les compléments de K-R48 ne sont qu'en partie → NON PROUVÉ (jamais deviné)
    expect(() => basisLage(basis.replace("{bestandDazu()}", ""), LOS_KOMPLEMENTE.r48, "r48")).toThrow(/NON PROUVÉ/);
    expect(() => basisLage(null, LOS_KOMPLEMENTE.r48, "r48")).toThrow(/NON PROUVÉ/);
    // la base sans K-R48 (calculée : la base moins ses compléments) → ses compléments reviennent dans la liste du diff
    expect(basisLage(vorher(basis, LOS_KOMPLEMENTE.r48, "basis"), LOS_KOMPLEMENTE.r48, "r48")).toBe("diff");
    expect(diffListe(vorher(basis, LOS_KOMPLEMENTE.r48, "basis"), ["r48"])).toEqual([...ECHT_KOMPLEMENTE, ...LOS_KOMPLEMENTE.r48]);
    // X1 (c3/croisement-r48-mz01-1219) : la paire de REMPLACEMENT de mz01 (ligne d'avant « voll ? w2 : w2.daten ») — un écart autour
    // de l'appel (ex. l'objet passé à mitRechten changé, invisible au double rendu mz01 qui ne remplace que mitRechten/mitKopf) → ROUGE
    const mz = neu.split("\n").find((l) => l.includes("mitRechten(w2, L)"));
    const mzVor = temoin(mz);
    expect(diffFremd(diff([mz.replace("mitRechten(w2, L)", "mitRechten({ ...w2, grund: w2.grund || \"x\" }, L)")], [mzVor]), liste)).not.toEqual([]);
    // K-TEAM-ECRAN : la carte connue passe, un voisin inconnu à côté d'elle reste ROUGE
    expect(zeile).toContain("<NeueBaustelleKarte stand={stand} L={L} />");
    expect(diffFremd(diff([zeile.replace("<NeueBaustelleKarte stand={stand} L={L} />", "<NeueBaustelleKarte stand={stand} L={L} /><TeamFremd />")], [vor]), liste)).not.toEqual([]);
  });
  it("AN sans droit « plan » lu : rien (jamais une carte vide inventée)", () => {
    karte({ [ECHT]: "an", [V2_BESTAND_GEMEINSAM_1219]: "an" });
    expect(r(h(BestandGemeinsam))).toBe("");
  });
  it("AN : la carte dit le manque, le doublon, les temps en Berlin, sans aucun id", () => {
    const d = bestandGemeinsam({ bedarfe: [bedarf("e1", "Nord", NACHT, [zeile("t|0|0", 2), zeile("t|0|1", 2)]), bedarf("e2", "", NACHT2, [zeile("s", 1)])], artikel: [FUNK] });
    const html = r(h(BestandKarte, { d }));
    expect(html).toContain('data-anker="v2.bestand.gemeinsam"');
    expect(html).toContain('data-zustand="nicht_moeglich"');
    expect(html).toContain("Funkgerät: Bedarf aller Baustellen 4, Bestand 2 — 2 fehlen");
    expect(html).toContain("Absicht bitte bestätigen");
    expect(html).toContain("15.12.2026, 22:00 – 16.12.2026, 06:00");
    expect(html).toContain("eine Baustelle 1");
    expect(html).not.toMatch(/a-funk|e1|e2|t\|0/);
    expect(html).not.toMatch(/<select|\dpx/);
    const nl = r(h(BestandKarte, { d: bestandGemeinsam({ bedarfe: [], artikel: null }) }));
    expect(nl).toContain("nicht gelesen");
    expect(nl).not.toMatch(/Bestand 0/);
  });
});

describe("⑤ règles d'écran et de code", () => {
  const dateien = ["src/modules/v2/ressourcen/bestand1219/bestandGemeinsam.js", "src/modules/v2/ressourcen/bestand1219/bestandTor.js",
    "src/modules/v2/anschluss/bestandHost.jsx", "src/modules/v2/anschluss/BestandGemeinsam.jsx"];
  it("pas de <select>, pas de px (hors 1px), pas de lookbehind, pas de « h » pour les heures, aucune importation de paie", () => {
    for (const f of dateien) {
      const s = lies(f);
      expect(s, f).not.toMatch(/<select/);
      expect(s, f).not.toMatch(/(?:^|[^0-9])(?:[02-9]|\d{2,})px/);
      expect(s, f).not.toMatch(/\(\?<[!=]/);
      expect(s, f).not.toMatch(/from\s+"[^"]*lohn/i);
      expect(s, f).not.toMatch(/\d\s?h\b(?!\w)/);
    }
  });
  it("la fiche existe : Profil, Empfehlung: an, Rückweg, Standardwerte, Lohn/Projekte", () => {
    const f = lies("docs/schalter/concept-v2-bestand-gemeinsam-1219.md");
    for (const m of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs", `read_from["${V2_BESTAND_GEMEINSAM_1219}"]`]) expect(f).toContain(m);
  });
});
