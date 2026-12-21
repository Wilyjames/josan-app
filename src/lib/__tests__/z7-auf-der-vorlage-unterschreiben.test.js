// ============================================================
//  Z7 · 02.10.2026 — SIGNER SUR LE TEMPLATE, ET UNE VERSION LIBÉRÉE SE SIGNE.
//
//  Deux décisions de Proprietaire, dans la même journée :
//   · « le Bauüberwacher signe à l'endroit indiqué… sur le template », avec
//     le pad du Übergabeprotokoll ;
//   · « tout ne doit pas être complet pour aller faire signer… dès que le
//     LN-Manager freigeben, ça doit être considéré comme complet ».
//
//  CE BANC TIENT :
//   ① la case se convertit en pourcentages de la feuille, origine PDF en bas ;
//   ② TÉMOIN : la table porte EXACTEMENT les rectangles que le PDF peignait
//     avant d'être déplacée : le PDF ne bouge pas d'un point ;
//   ③ le PDF lit la table et ne porte plus aucun rectangle de trait en dur ;
//   ④ la table n'importe RIEN : l'écran du téléphone ne tire pas pdf-lib ;
//   ⑤ sans feuille ou sans case connue, aucun calque : le pad seul, comme avant ;
//   ⑥ le mode client montre la feuille et sa case, et non plus un pad seul ;
//   ⑦ TÉMOIN : le document du banc porte bien une obligation ouverte, sinon
//     ⑧ et ⑨ ne prouveraient rien ;
//   ⑧ sans libération, cette obligation bloque la signature ;
//   ⑨ libérée par le LN-Manager, la même version se signe ;
//   ⑩ une libération RETIRÉE fait revenir le blocage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { feldInProzent } from "../../components/vorlageFeld.js";
import {
  UNTERSCHRIFT_FELDER, unterschriftFeld, lnwArt, vorlageArt, feldSeitenIndex,
  CHECKLISTE_VORLAGE_ID, KONTROLLE_VORLAGE_ID,
} from "../dokument/original/unterschriftFelder.js";
import { CHECKLISTE_VORLAGE } from "../checkliste.js";
import { KONTROLLE_VORLAGE_ID as KONTROLLE_ECHT } from "../kontrolle.js";
import { darfZoneUnterschreiben } from "../dokument/unterschrift.js";
import { offenePflicht, D_FREIGABE, D_FREIGABE_ZURUECK, letzteFreigabe } from "../dokument/objekt.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Z7 · la case sur la feuille", () => {
  it("① la case se convertit en pourcentages, l'origine PDF en bas", () => {
    // Une feuille de 800 × 600 points, une case de 100 × 50 posée à x=200, y=100.
    const p = feldInProzent({ pdfBreite: 800, pdfHoehe: 600 }, { x: 200, y: 100, w: 100, h: 50 });
    expect(p.left).toBe(25);
    expect(p.width).toBe(12.5);
    // Le haut de la case est à 600 - 100 - 50 = 450 points du haut, soit 75 %.
    expect(p.top).toBe(75);
    expect(p.height).toBeCloseTo(8.333, 2);
  });

  it("② TÉMOIN — la table porte exactement les rectangles que le PDF peignait", () => {
    expect(UNTERSCHRIFT_FELDER.infrago.auftraggeber).toEqual({ x: 683, y: 479, w: 124, h: 23 });
    expect(UNTERSCHRIFT_FELDER.infrago.sakra).toEqual({ x: 546, y: 479, w: 126, h: 23 });
    expect(UNTERSCHRIFT_FELDER.fwd.auftraggeber).toEqual({ x: 690, y: 448.5, w: 41, h: 17 });
    expect(UNTERSCHRIFT_FELDER.fwd.vorgesetzter).toEqual({ x: 678, y: 51, w: 122, h: 26 });
  });

  it("③ le PDF lit la table et ne porte plus de rectangle de trait en dur", () => {
    const src = lies("../dokument/original/lnw.js");
    const traits = [...src.matchAll(/s\.bild\("unterschrift\.[a-z]+\.bild",[^)]*\)/g)].map((m) => m[0]);
    expect(traits.length, "les quatre traits sont toujours peints").toBe(4);
    for (const t of traits) expect(t, "lu dans la table").toMatch(/UNTERSCHRIFT_FELDER\./);
    expect(src).toMatch(/from "\.\/unterschriftFelder\.js"/);
  });

  it("④ la table n'importe rien : le téléphone ne tire pas pdf-lib", () => {
    const src = lies("../dokument/original/unterschriftFelder.js");
    expect(src.match(/^import /gm), "aucun import").toBeNull();
  });

  it("⑤ sans feuille ou sans case connue, aucun calque", () => {
    expect(feldInProzent(null, { x: 1, y: 1, w: 1, h: 1 })).toBeNull();
    expect(feldInProzent({ pdfBreite: 800, pdfHoehe: 600 }, null)).toBeNull();
    expect(feldInProzent({ bild: "x" }, { x: 1, y: 1, w: 1, h: 1 }), "une feuille sans taille en points").toBeNull();
    // La Checkliste a reçu ses cases le 06.10 (⑪) : l'exemple du modèle sans
    // emplacements relevés est désormais un modèle que la maison ne connaît pas.
    expect(unterschriftFeld("unbekanntes-modell", "sa"), "modèle sans emplacements relevés").toBeNull();
    expect(lnwArt("LNW-FSG"), "FSG partage la feuille de FWD").toBe("fwd");
    expect(unterschriftFeld("LNW-INFRAGO", "auftraggeber")).toEqual({ x: 683, y: 479, w: 124, h: 23 });
  });

  it("⑥ le mode client montre la feuille et sa case, plus un pad seul", () => {
    const src = lies("../../components/KundenModus.jsx");
    expect(src).toMatch(/<VorlageUnterschrift /);
    expect(src).toMatch(/unterschriftFeld\(dokument\.vorlage, zone\.id\)/);
    expect(src, "plus de pad posé à côté de la feuille").not.toMatch(/<SignaturPad /);
  });

  it("⑪ Checklisten et Baustellenkontrolle : les rectangles que les PDF peignaient", () => {
    // 06.10.2026 — « de même pour les Checklisten et la Baustellenkontrolle ».
    // TÉMOIN : ce sont EXACTEMENT les rectangles des appels `s.bild` d'avant.
    expect(UNTERSCHRIFT_FELDER.checkliste.einsatzleitung).toEqual({ x: 95, y: 106, w: 84, h: 11 });
    expect(UNTERSCHRIFT_FELDER.checkliste.sa).toEqual({ x: 265, y: 106, w: 84, h: 11 });
    expect(UNTERSCHRIFT_FELDER.checkliste.lagerist).toEqual({ x: 435, y: 106, w: 84, h: 11 });
    // La Kontrolle : `y - 8` sur SIGNATUR = { kontrolleur: 151, sa: 125 }.
    expect(UNTERSCHRIFT_FELDER.kontrolle.kontrolleur).toEqual({ x: 222, y: 143, w: 150, h: 21, seite: 2 });
    expect(UNTERSCHRIFT_FELDER.kontrolle.sa).toEqual({ x: 222, y: 117, w: 150, h: 21, seite: 2 });
  });

  it("⑫ les deux originaux lisent la table, plus aucun rectangle de trait en dur", () => {
    for (const p of ["../dokument/original/checkliste.js", "../dokument/original/kontrolle.js"]) {
      const src = lies(p);
      const traits = [...src.matchAll(/\.bild\(`unterschrift\.[^`]+\.bild`,[^)]*\)/g)].map((m) => m[0]);
      expect(traits.length, p + " ne peint plus de trait").toBeGreaterThan(0);
      for (const t of traits) expect(t, p).toMatch(/UNTERSCHRIFT_FELDER\./);
    }
  });

  it("⑬ les identifiants recopiés restent ceux de leurs modules", () => {
    expect(CHECKLISTE_VORLAGE_ID).toBe(CHECKLISTE_VORLAGE);
    expect(KONTROLLE_VORLAGE_ID).toBe(KONTROLLE_ECHT);
    expect(vorlageArt(CHECKLISTE_VORLAGE)).toBe("checkliste");
    expect(vorlageArt(KONTROLLE_ECHT)).toBe("kontrolle");
    expect(unterschriftFeld(CHECKLISTE_VORLAGE, "sa")).toEqual({ x: 265, y: 106, w: 84, h: 11 });
  });

  it("⑭ la Kontrolle signe sur sa page 2, les autres sur la page 1", () => {
    expect(feldSeitenIndex(unterschriftFeld(KONTROLLE_ECHT, "kontrolleur"))).toBe(1);
    expect(feldSeitenIndex(unterschriftFeld(CHECKLISTE_VORLAGE, "sa"))).toBe(0);
    expect(feldSeitenIndex(unterschriftFeld("LNW-INFRAGO", "auftraggeber"))).toBe(0);
    expect(feldSeitenIndex(null), "sans case, la page 1").toBe(0);
    for (const p of ["../../components/KundenModus.jsx", "../../modules/dateien/components/DokumentAnsicht.jsx"]) {
      expect(lies(p), p + " prend la page de la case").toMatch(/feldSeitenIndex\(/);
    }
  });

  it("⑮ la case se mesure sur la feuille seule, jamais sur la figure et sa légende", () => {
    // 07.10.2026 — mesuré à l'écran : posée dans la figure, la case lisait ses
    // pourcentages sur la figure ENTIÈRE, légende comprise, et glissait sous la
    // ligne « Unterschrift » (Checkliste : 88,3 % pour 86,1 %). Le style seul
    // était juste ; c'est le cadre qui était faux.
    const src = lies("../../components/VorlageUnterschrift.jsx");
    const flaeche = src.indexOf('className="vu-flaeche"');
    const feld = src.indexOf('"vu-feld"');
    const legende = src.indexOf('className="vu-legende"');
    expect(flaeche, "la feuille a son cadre").toBeGreaterThan(-1);
    expect(feld, "la case est DANS le cadre de la feuille").toBeGreaterThan(flaeche);
    // TÉMOIN : le cadre se ferme avant la légende, sinon elle y rentrerait.
    const fermeture = src.lastIndexOf("</div>", legende);
    expect(fermeture, "le cadre se ferme avant la légende").toBeGreaterThan(feld);
    const css = lies("../../styles.js");
    expect(css, "le cadre est le repère de la case").toMatch(/\.vu-flaeche\{position:relative/);
  });

  it("⑯ libérer, envoyer, corriger : aucune poubelle rouge sur une question qui ne détruit rien", () => {
    // 07.10.2026 — la boîte est « dangereuse » par défaut et affichait 🗑 sur
    // « Zur Unterschrift freigeben ». Seul l'archivage garde l'alerte.
    const src = lies("../../modules/dateien/components/DokumentAnsicht.jsx");
    for (const t of ['tt("Zur Unterschrift freigeben")', 'tt("Angaben stimmen nicht")',
      'tt("In der App senden")', "frageTitel", 'tt("Neue Version anlegen")']) {
      const i = src.indexOf("titel: " + t);
      expect(i, t).toBeGreaterThan(-1);
      expect(src.slice(src.lastIndexOf("await frage({", i), i), t).toMatch(/gefahr: false/);
    }
    const arch = src.indexOf('titel: istLnw ? tt("Leistungsnachweis archivieren?")');   // P80/G18 (21-F12) : le mot suit la Vorlage — le REPERE suit, l'exigence (gefahr: true) ne change pas
    expect(src.slice(src.lastIndexOf("await frage({", arch), arch), "l'archivage garde l'alerte").toMatch(/gefahr: true/);
    // Et le nombre décide du mot : « 1 Person », pas « 1 Personen ».
    expect(src).toMatch(/anzahl === 1 \? "Person" : "Personen"/);
  });

  it("⑥ bis — la Sakra aussi : l'écran de document signe sur la feuille", () => {
    // 06.10.2026 : seul le mode client du Bauüberwacher avait la feuille ; la
    // Sakra signait encore sa zone dans un pad sans feuille.
    const src = lies("../../modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toMatch(/<VorlageUnterschrift/);
    expect(src).toMatch(/unterschriftFeld\(d\.vorlage, z\.id\)/);
    // 08.10.2026 · 513 : le pad du Bauüberwacher (KundePad) est un SignaturPad
    // posé DANS le lecteur 475, sous la feuille en pleine taille, et son trait
    // se montre dans la case de la feuille (`feldBild`) : ce n'est pas un pad
    // sans feuille. Tout autre SignaturPad seul reste interdit ici.
    const pads = [...src.matchAll(/<SignaturPad /g)].length;
    const kundePad = src.indexOf("function KundePad(");
    expect(kundePad).toBeGreaterThan(0);
    expect(pads, "un pad seul est revenu dans l'écran de document").toBe(1);
    expect(src.indexOf("<SignaturPad ")).toBeGreaterThan(kundePad);
    expect(src).toMatch(/feldBild=\{kundePad\.bild\}/);
  });
});

// Un document de LN dont une obligation reste ouverte.
const JETZT = "2026-10-02T09:00:00.000Z";
const DOK = {
  id: "ln1", wurzel: "ln1", version: 1, vorlage: "LNW-INFRAGO", zustand: "zu ergänzen",
  baustelle: "KW40|0", felder: {}, tabellen: {}, unterschriften: [], entscheidungen: [],
  zuErgaenzen: [{ feld: "sakra_30_09", label: "Sakra — 30.09.2026", pflicht: true, grund: "keine Sakra benannt" }],
};
const ZONE = { id: "sakra", label: "Sachlich richtig durch SAKRA", recht: { art: "funktion", codes: ["150"] } };
const PERSON = { name: "Arvid Brachfeld", maId: "" };
const frei = (d, art = D_FREIGABE) => ({ ...d, entscheidungen: [...d.entscheidungen,
  { art, am: JETZT, von: "LN-Manager", version: d.version, grund: "geprueft" }] });

describe("Z7 · une version libérée se signe", () => {
  it("⑦ TÉMOIN — le document du banc porte bien une obligation ouverte", () => {
    expect(offenePflicht(DOK).length, "sans elle, ⑧ et ⑨ ne prouveraient rien").toBeGreaterThan(0);
    expect(letzteFreigabe(DOK)).toBeNull();
  });

  it("⑧ sans libération, l'obligation ouverte bloque la signature", () => {
    const r = darfZoneUnterschreiben(ZONE, PERSON, DOK, []);
    expect(r && r.code).toBe("pflicht_vor_unterschrift");
  });

  it("⑨ libérée par le LN-Manager, la même version se signe", () => {
    const d = frei(DOK);
    expect(letzteFreigabe(d), "la libération est bien lue").not.toBeNull();
    const r = darfZoneUnterschreiben(ZONE, PERSON, d, []);
    expect(r && r.code, "le blocage des obligations est levé").not.toBe("pflicht_vor_unterschrift");
  });

  it("⑩ une libération retirée fait revenir le blocage", () => {
    const d = frei(frei(DOK), D_FREIGABE_ZURUECK);
    expect(letzteFreigabe(d)).toBeNull();
    const r = darfZoneUnterschreiben(ZONE, PERSON, d, []);
    expect(r && r.code).toBe("pflicht_vor_unterschrift");
  });
});
