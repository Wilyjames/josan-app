// ============================================================
//  DEFAUT n°335 — LE COCKPIT DU PATRON ANNONCAIT « BALD AB » UN PAPIER
//  PERIME DEPUIS TROIS SEMAINES.
//
//  Mesure en production le 22.08.2026, build `index-f4r_ElUu.js`, profil
//  Geschaeftsfuehrung, apres depot d'UNE piece de campagne
//  `P-L205-DOK-ABGELAUFEN` (type `Prüfungsschein`, non Pflicht, expiree
//  le 01.08.26) sur le Mitarbeiter de campagne `T14-MA-C` :
//
//    Verwaltung  ⏳ LÄUFT DEMNÄCHST AB (1)
//                📄 Prüfungsschein · ABGELAUFEN · 21 TAGE ÜBERFÄLLIG
//    Diagnose    Dokumente/Scheine laufen ab : 0
//                Abgelaufene Dokumente       : 1      → « 1 kritisch »
//    GF-Cockpit  📄 1 Dokument(e) laufen bald ab      ← LE MENSONGE
//                🗂️ Verwaltung ⚠ Doku läuft ab: 1     ← LE MEME
//
//  Les trois ecrans lisent LA MEME liste, `verwaltung/logic.js#laeuftAbListe`,
//  dont l'en-tete dit lui-meme « documents laeuft_ab (+ abgelaufen) ».
//
//  FAMILLE (ii) — une valeur lue sous un nom qui n'est pas le sien. Meme
//  forme que le n°334 (un compte d'HOMMES annonce en PAPIERS), et sur le
//  MEME composant, la veille. Ici le compte est juste : c'est l'etiquette
//  qui retrecit le fait, et elle le retrecit dans le sens qui rassure —
//  un papier deja perime devient un papier qui « expire bientot », alors
//  que l'ecran Diagnose, sur la meme liste, le classe KRITISCH.
//
//  CE QUI N'EST PAS TOUCHE, ET POURQUOI. La cle `dokLaeuftAb` garde son
//  nom : elle est aussi la cle d'un `kennzahlen` de Bericht PERSISTE, que
//  `GfCockpit.jsx` affiche telle quelle (`Object.entries(b.kennzahlen)`).
//  La renommer orphelinerait les rapports deja enregistres en production
//  pour un gain cosmetique. Le defaut est ce que l'humain LIT.
//
//  BALAYAGE DE FAMILLE — les cinq lecteurs de `laeuftAbListe` :
//    · DiagnoseView         : separe les deux statuts        → honnete
//    · TodoEcke + todo/logic: « Dokument abgelaufen » vs « läuft ab » → honnete
//    · VerwaltungBereich (notifications) : priorite `hoch` vs `wichtig` → honnete
//    · VerwaltungBereich (liste)         : le TITRE est large, mais CHAQUE
//      ligne porte son propre statut une ligne plus bas — mesure a l'ecran
//    · GfCockpit            : compte NU, aucun detail            → LE DEFAUT
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { abteilungsKacheln } from "../logic.js";
// 29.09.2026 · D4 — les quatre lignes du digest que la file unique ne porte
// pas vivent desormais dans une table nommee, qui s'importe.
import { DIGEST_AUSSERHALB } from "../sichten.js";
import { laeuftAbListe, WARNUNG_STANDARD } from "../../verwaltung/logic.js";
import { STUFE, anomalienKarten } from "../../diagnose/logic.js";
import { ttFor } from "../../../i18n.js";

const NOW = new Date("2026-08-22T10:00:00Z");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

const TYP = { id: "T-PRUEF", name: "Prüfungsschein", kategorie: "schein", warnungTage: WARNUNG_STANDARD };
const MA = [{ id: "MA-C", name: "T14-MA-C" }, { id: "MA-B", name: "T14-MA-B" }];
// La piece reellement deposee en production : expiree le 01.08.26, donc
// 21 jours de retard au 22.08.26 — le chiffre lu a l'ecran.
const PERIME = { id: "D-PERIME", mitarbeiterId: "MA-C", typId: "T-PRUEF", ablaufAm: "2026-08-01" };
// Une piece qui, elle, expire VRAIMENT bientot (14 jours) : la fenetre J-30.
const BALD_AB = { id: "D-BALD", mitarbeiterId: "MA-B", typId: "T-PRUEF", ablaufAm: "2026-09-05" };

const verwaltungsKachel = (d) => abteilungsKacheln(d).find((k) => k.rolle === "verwaltung");
const dokMetrik = (d) => verwaltungsKachel(d).metriken[1];

const GF_SOURCE = fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx"), "utf8");

describe("n°335 · UNIT — la tuile Verwaltung nomme les deux etats", () => {
  it("① l'etiquette ne promet plus le seul « läuft ab »", () => {
    const m = dokMetrik({ verwaltung: { kosten: 3108, nichtPlanbar: 69, dokLaeuftAb: 1 } });
    expect(m.label).toBe("Doku läuft ab / abgelaufen");
    expect(m.label).toMatch(/abgelaufen/);
  });

  it("② le compte et l'alarme sont INCHANGES — seul le nom du fait bouge", () => {
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: 4 } }).wert).toBe(4);
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: 4 } }).alarm).toBe(true);
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: 0 } }).wert).toBe(0);
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: 0 } }).alarm).toBe(false);
    // la couleur de la tuile additionne toujours les deux compteurs
    expect(verwaltungsKachel({ verwaltung: { nichtPlanbar: 0, dokLaeuftAb: 0 } }).farbe).toBe("gruen");
    expect(verwaltungsKachel({ verwaltung: { nichtPlanbar: 0, dokLaeuftAb: 1 } }).farbe).toBe("rot");
  });

  it("③ l'etiquette est une chaine statique, donc lisible dans les cinq langues", () => {
    const label = dokMetrik({ verwaltung: { dokLaeuftAb: 1 } }).label;
    for (const l of LANGUES) expect(ttFor(l, label), l).not.toBe(label);
  });
});

describe("n°335 · KETTE — verwaltung → koordination, et verwaltung → diagnose", () => {
  it("④ la premisse : `laeuftAbListe` rend BIEN le papier deja perime", () => {
    const liste = laeuftAbListe([PERIME], [TYP], MA, NOW);
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("abgelaufen");
    expect(liste[0].tage).toBe(-21);
    expect(liste[0].maName).toBe("T14-MA-C");
  });

  it("⑤ le nombre que la tuile du GF affiche CONTIENT ce perime", () => {
    const liste = laeuftAbListe([PERIME], [TYP], MA, NOW);
    const m = dokMetrik({ verwaltung: { dokLaeuftAb: liste.length } });
    expect(m.wert).toBe(1);
    // et l'etiquette couvre desormais ce que le nombre transporte vraiment
    expect(m.label).toMatch(/abgelaufen/);
  });

  it("⑥ sur la MEME liste, la Diagnose le compte KRITISCH — deux modules, un fait", () => {
    const liste = laeuftAbListe([PERIME], [TYP], MA, NOW);
    const karten = anomalienKarten({
      dokAblauf: liste.filter((d) => d.status !== "abgelaufen").length,
      dokAbgelaufen: liste.filter((d) => d.status === "abgelaufen").length,
    });
    const abg = karten.find((k) => k.key === "dokAbgelaufen");
    const bald = karten.find((k) => k.key === "dokumente");
    expect(abg.anzahl).toBe(1);
    expect(abg.stufe).toBe(STUFE.KRITISCH);
    expect(bald.anzahl).toBe(0);
    // le GF, lui, n'a qu'UN nombre pour les deux : son etiquette doit donc
    // nommer les deux, sinon elle rend « bald ab » ce que la Diagnose crie.
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: liste.length } }).label).toMatch(/läuft ab \/ abgelaufen/);
  });

  it("⑦ retour : un papier qui expire VRAIMENT bientot n'est pas compte comme perime", () => {
    const liste = laeuftAbListe([BALD_AB], [TYP], MA, NOW);
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("laeuft_ab");
    const karten = anomalienKarten({
      dokAblauf: liste.filter((d) => d.status !== "abgelaufen").length,
      dokAbgelaufen: liste.filter((d) => d.status === "abgelaufen").length,
    });
    expect(karten.find((k) => k.key === "dokAbgelaufen").anzahl).toBe(0);
    expect(karten.find((k) => k.key === "dokumente").anzahl).toBe(1);
    // le GF compte 1 dans les DEUX cas : c'est bien l'etiquette, pas le
    // compte, qui devait dire la verite.
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: liste.length } }).wert).toBe(1);
  });

  it("⑧ les deux ensemble : le GF dit 2, la Diagnose dit 1 + 1", () => {
    const liste = laeuftAbListe([PERIME, BALD_AB], [TYP], MA, NOW);
    expect(liste).toHaveLength(2);
    expect(dokMetrik({ verwaltung: { dokLaeuftAb: liste.length } }).wert).toBe(2);
    const karten = anomalienKarten({
      dokAblauf: liste.filter((d) => d.status !== "abgelaufen").length,
      dokAbgelaufen: liste.filter((d) => d.status === "abgelaufen").length,
    });
    expect(karten.find((k) => k.key === "dokAbgelaufen").anzahl).toBe(1);
    expect(karten.find((k) => k.key === "dokumente").anzahl).toBe(1);
  });
});

describe("n°335 · la ligne du Morgen-Digest", () => {
  // 29.09.2026 · D4 — CE BANC SUIT LE CODE LA OU IL A BOUGE.
  // La ligne vivait dans un tableau ecrit au corps du composant, qu'on ne
  // pouvait lire qu'en texte source (`text: "…"`). Depuis que le Morgen-Digest
  // est une VUE de la file unique, les quatre lignes que la file ne porte pas
  // — dont celle-ci — vivent dans `DIGEST_AUSSERHALB` (koordination/sichten.js),
  // qui s'importe. Le banc lit donc la VALEUR au lieu d'une chaine de code :
  // c'est strictement plus fort, une valeur ne peut pas etre un commentaire.
  const dokZeile = DIGEST_AUSSERHALB.find((z) => z.schluessel === "dokAb");

  it("⑨ la ligne ne promet plus « bald ab » et nomme les deux etats", () => {
    expect(dokZeile, "la ligne des documents a disparu du digest").toBeTruthy();
    expect(dokZeile.text).toBe("Dokument(e) laufen ab oder sind abgelaufen");
    for (const z of DIGEST_AUSSERHALB)
      expect(z.text, z.schluessel).not.toMatch(/laufen bald ab/);
    expect(GF_SOURCE).not.toMatch(/text:\s*"Dokument\(e\) laufen bald ab"/);
  });

  it("⑩ et elle est lisible dans les cinq langues", () => {
    const cle = dokZeile.text;
    expect(cle).toBe("Dokument(e) laufen ab oder sind abgelaufen");
    for (const l of LANGUES) expect(ttFor(l, cle), l).not.toBe(cle);
  });

  it("⑪ le compte reste hors de la chaine traduite — la forme du n°334 tient", () => {
    // le composant rend `{p.n} {tt(p.text)}` : le nombre n'entre jamais dans
    // la cle, donc la traduction ne peut pas le perdre.
    expect(GF_SOURCE).toMatch(/\{p\.n\}\s*\{tt\(p\.text\)\}/);
  });
});
