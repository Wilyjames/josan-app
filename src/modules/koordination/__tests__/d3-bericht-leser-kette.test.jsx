// ============================================================
//  D3 (update 6) — ÉTAGE CHAÎNE : LA RECETTE DU LECTEUR, LA VRAIE PORTE,
//  LE VRAI COMPOSANT, ET LA FEUILLE TELLE QU'ELLE EST CONSTRUITE.
//
//  LA RECETTE, MOT POUR MOT (concept update 6, clause 219) : « rapport long
//  avec deux pièces sur écran large et 375 px ; naviguer, lire, revenir à la
//  liste sans perdre les filtres ; pièce supplémentaire autorisée ; refus de
//  fichier visible ; même état pour les deux rôles selon droits ; aucune
//  boîte de confirmation transformée en lecteur permanent. »
//
//  CE QU'IL EXERCE VRAIMENT. Les portes `berichtAlsGelesen`,
//  `berichtAnlageNachreichen` et `berichtStatusSetzen` telles que la prod les
//  appelle, sur le magasin de démo, cloches et journal branchés ; et le
//  composant `BerichtLeser` rendu pour les DEUX rôles. Le monde est INVENTÉ
//  de bout en bout : aucun nom, aucun identifiant, aucune date de
//  l'entreprise.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT. Un banc n'est pas un navigateur. Il
//  ne rend aucun pixel et ne sait pas si l'écran est beau. Pour le rendu il
//  fait les deux seules choses qu'un navigateur ne fait pas mieux : il lit le
//  JSX RENDU (donc les ancres et les textes réellement présents) et il RÉSOUT
//  LA CASCADE de la feuille construite à 375 et à 1280 px, dans les deux
//  thèmes. La preuve d'écran reste due au sweep premium.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../repository.js";
import { berichtLeseHistorie, berichtBearbeitungsHistorie } from "../logic.js";
import BerichtLeser from "../components/BerichtLeser.jsx";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL } from "../../../__tests__/_kaskade.js";

const ABT = "kraftstoff";
const CHEF = { name: "C. Erfunden", rolle: "Geschäftsführung", drole: "chefin" };
const TL = { name: "T. Erfunden", rolle: "Teamleiter", drole: "teamleiter" };

const LANG = [
  "Die Lage der Woche ist ruhig geblieben, mit einer Ausnahme am Dienstag.",
  "An der Baustelle Erfunden-Süd fehlte der Schlüssel für den Schaltschrank; der Ersatz kam am Mittwoch früh, die Schicht konnte planmäßig beginnen.",
  "Für die kommende Woche sind zwei Nachtschichten angemeldet, beide mit derselben Besetzung und demselben Material.",
  "Offen bleibt die Frage nach dem zweiten Fahrzeug — dazu ist eine Entscheidung nötig.",
].join("\n\n");

const holen = async (id) =>
  (await koordinationRepository.uebersicht()).berichte.find((x) => x.id === id);

const anlegen = () => koordinationRepository.berichtSpeichern({
  abteilung: ABT, titel: "Wochenbericht Erfunden-Süd", text: LANG,
  periode: "woche", datum: "2026-09-28", autor: "K. Erfunden",
  kennzahlen: { anfragen: 34, betrag: 1280 },
  baustelle: "Baustelle Erfunden-Süd", sid: "2026-W40!ZZ99",
  anlagen: [
    { dateiId: "f-erfunden-1", dateiName: "lage.pdf", typ: "application/pdf", groesse: 2048 },
    { dateiId: "f-erfunden-2", dateiName: "foto.jpg", typ: "image/jpeg", groesse: 4096 },
  ],
});

const rendern = (b, mehr = {}) => renderToStaticMarkup(createElement(BerichtLeser, {
  bericht: b, akteur: CHEF.name, drole: "chefin", aufgaben: [],
  onSchliessen: () => {}, onStatus: () => {},
  onAnlageNachreichen: () => {}, onAnlageEntfernen: () => {},
  onAufgabeNeu: () => {}, onAufgabeVerweis: () => {},
  ...mehr,
}));

const LIRE = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const GF_GANZ = LIRE("src/modules/koordination/components/GfCockpit.jsx");
const TLB_GANZ = LIRE("src/modules/koordination/components/TeamleiterBereich.jsx");

/** LE MORCEAU DES BERICHTE, ET LUI SEUL. Les deux fichiers portent plusieurs
 *  composants ; un `frage()` d'un voisin (un objectif, une Anfrage) n'a rien
 *  à voir avec la lecture d'un rapport, et un banc qui compterait tout le
 *  fichier reprocherait à cet écran ce qu'un autre écrit. On découpe donc
 *  comme la maison le fait déjà (banc `agenten-gf-berichte-lesen`). */
const ZEILE = String.fromCharCode(10);
const morceau = (src, anfang) => {
  const i = src.indexOf(anfang);
  if (i < 0) return "";
  const j = src.indexOf(ZEILE + "function ", i + 10);
  const k = src.indexOf(ZEILE + "export function ", i + 10);
  const ende = [j, k].filter((n) => n > 0).sort((a, b) => a - b)[0];
  return src.slice(i, ende > 0 ? ende : undefined);
};
const GF = morceau(GF_GANZ, "function BerichteTab(");
const TLB = morceau(TLB_GANZ, "function BerichteBlock(");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(CHEF);
});
afterEach(() => { setVerlaufAkteur(null); });

// ============================================================
//  ① UN SEUL LECTEUR, MONTÉ DANS LES DEUX ÉCRANS
// ============================================================
describe("① Un seul lecteur, et les deux écrans le montent", () => {
  it("les deux écrans IMPORTENT le même composant et le RENDENT", () => {
    for (const [nom, src] of [["GfCockpit", GF], ["TeamleiterBereich", TLB]]) {
      expect(nom === "GfCockpit" ? GF_GANZ : TLB_GANZ, `${nom} n'importe pas le lecteur`)
        .toMatch(/import BerichtLeser from "\.\/BerichtLeser\.jsx";/);
      expect(src, `${nom} ne monte pas le lecteur`).toMatch(/<BerichtLeser\b/);
      // Et il le monte AVEC ses gestes : un lecteur sans porte n'est qu'une
      // page morte.
      // Lot H4 (bl-r1) : chez la Geschäftsführung, la fermeture passe par `schliessen`, qui ferme le
      // lecteur (setOffenId(null)) et rend la position de la liste dans l'effet de mise en page.
      if (nom === "GfCockpit") {
        expect(src).toMatch(/onSchliessen=\{schliessen\}/);
        expect(GF_GANZ).toMatch(/const schliessen = \(\) => setOffenId\(null\);/);
      } else expect(src).toMatch(/onSchliessen=\{\(\) => setOffenId\(null\)\}/);
      expect(src).toMatch(/onStatus=\{setzeStatus\}/);
      expect(src).toMatch(/onAnlageNachreichen=\{ko\.berichtAnlageNachreichen/);
      expect(src).toMatch(/onAufgabeNeu=\{ko\.todoSpeichern/);
    }
  });

  it("AUCUNE BOÎTE DE CONFIRMATION N'EST PLUS UN LECTEUR", () => {
    for (const [nom, src] of [["GfCockpit", GF], ["TeamleiterBereich", TLB]]) {
      // Le lecteur d'hier : `frage({ … details: lesenText(b) … })`. Les deux
      // moitiés tombent — la fonction qui fabriquait le corps, et l'appel.
      expect(src, `${nom} garde le corps de l'ancienne boîte de lecture`)
        .not.toMatch(/const lesenText = /);
      expect(src, `${nom} passe encore un rapport à frage()`)
        .not.toMatch(/details: lesenText\(b\)/);
      expect(src).not.toMatch(/okLabel: tt\("Schließen"\)/);
      // `lesen` ne fait plus qu'OUVRIR — et marquer, best-effort.
      // Lot H4 (bl-r1) : la position de la liste se note juste avant d'ouvrir, rien d'autre.
      expect(src).toMatch(/const lesen = async \(b\) => \{\s*\n\s*(setListenPos\(scrollMerken\(\)\);\s*\n\s*)?setOffenId\(b\.id\);/);
    }
    // `frage` RESTE — à sa place : les deux questions qui SONT des questions.
    expect(GF).toMatch(/const loeschenFragen = async \(b\) => \{/);
    expect(GF).toMatch(/await frage\(\{/);
    expect(GF).toMatch(/gefahr: true/);
    expect(GF).toMatch(/okLabel: tt\("Ja, löschen"\)/);
  });

  it("REVENIR À LA LISTE NE PERD AUCUN FILTRE", () => {
    for (const [nom, src] of [["GfCockpit", GF], ["TeamleiterBereich", TLB]]) {
      // Les filtres (`f`) et le panneau (`offenId`) vivent dans LE MÊME
      // composant : fermer le panneau ne peut pas les toucher, et la garde le
      // prouve — `setF` n'est appelé que par la barre de filtres.
      expect(src).toMatch(/const \[offenId, setOffenId\] = useState\(null\);/);
      const fermetures = src.match(/setOffenId\(null\)/g) || [];
      expect(fermetures.length, `${nom} : le retour n'a qu'un chemin`).toBe(1);
      // Et les filtres ne sont TOUCHÉS que par la barre : dans ce morceau,
      // `setF` n'apparaît qu'en déclaration et qu'en prop de la barre.
      const setFs = src.match(/setF\(/g) || [];
      expect(setFs.length, `${nom} : setF est appelé ailleurs que par la barre de filtres`)
        .toBe(0);
      expect(src).toMatch(/<BerichtFilterLeiste f=\{f\} setF=\{setF\}/);
    }
  });
});

// ============================================================
//  ② LE RAPPORT LONG, SES DEUX PIÈCES, ET CE QUE L'ÉCRAN MONTRE
// ============================================================
describe("② Le rapport long avec ses deux pièces", () => {
  it("le texte ENTIER sort, en paragraphes, sans un « … »", async () => {
    const b = await anlegen();
    const h = rendern(b);
    for (const stueck of ["Schaltschrank", "Nachtschichten", "zweiten Fahrzeug"]) {
      expect(h, `le paragraphe contenant « ${stueck} » est tombé`).toContain(stueck);
    }
    expect((h.match(/class="blr-p"/g) || []).length, "quatre paragraphes attendus").toBe(4);
    expect(h).not.toContain("…</p>");
  });

  it("les DEUX pièces sont là, chargées à la demande (DateiLink), avec leur poids", async () => {
    const b = await anlegen();
    const h = rendern(b);
    expect(h).toContain("lage.pdf");
    expect(h).toContain("foto.jpg");
    expect((h.match(/data-anker="bericht-leser-anlage"/g) || []).length).toBe(2);
    expect(h, "le binaire est rendu dans la page au lieu d'être chargé à la demande")
      .not.toContain("data:application/pdf");
    expect(h).toContain("kf-datei");
    expect(h).toContain("2 KB");
  });

  it("LES DEUX CHAMPS NEUFS s'affichent, et leur absence se DIT", async () => {
    const b = await anlegen();
    const h = rendern(b);
    expect(h).toContain("Baustelle Erfunden-Süd");
    expect(h).toContain("2026-W40!ZZ99");
    const ohne = rendern({ ...b, baustelle: null, sid: null });
    expect(ohne, "un chantier absent se taisait").toContain("nicht angegeben");
    expect(ohne).toContain('data-anker="bericht-leser-baustelle"');
  });

  it("chaque zone et chaque geste porte son ancre — le registre peut les citer", async () => {
    const b = await anlegen();
    const h = rendern(b);
    for (const anker of [
      "bericht-leser", "bericht-leser-kopf", "bericht-leser-fakten",
      "bericht-leser-text", "bericht-leser-kennzahlen", "bericht-leser-anlagen",
      "bericht-leser-anlage-neu", "bericht-leser-anlage-waehlen",
      "bericht-leser-anlage-senden", "bericht-leser-aufgabe",
      "bericht-leser-aufgabe-neu", "bericht-leser-aufgabe-wahl",
      "bericht-leser-aufgabe-verweis", "bericht-leser-lesehistorie",
      "bericht-leser-bearbeitung", "bericht-leser-befehle",
      "bericht-leser-schliessen", "bericht-leser-breite",
      "bericht-leser-gelesen", "bericht-leser-bearbeitet",
    ]) {
      expect(h, `ancre manquante : ${anker}`).toContain(`data-anker="${anker}"`);
    }
  });

  it("sans rapport, il le DIT — il ne rend pas une page vide", () => {
    const h = renderToStaticMarkup(createElement(BerichtLeser, { bericht: null }));
    expect(h).toContain("Kein Bericht gewählt.");
    expect(h).toContain('data-anker="bericht-leser-leer"');
  });
});

// ============================================================
//  ③ LU N'EST PAS TRAITÉ — À L'ÉCRAN AUSSI
// ============================================================
describe("③ Lu et traité sont deux pastilles", () => {
  it("un rapport neuf : ni lu, ni traité", async () => {
    const b = await anlegen();
    const h = rendern(b);
    expect(h).toContain("Noch nicht gelesen.");
    expect(h).toContain("Noch nicht bearbeitet.");
  });

  it("ouvert : LU, et toujours pas traité", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    const h = rendern(await holen(b.id));
    expect(h).toContain("Gelesen");
    expect(h, "un regard passait pour un travail").toContain("Noch nicht bearbeitet.");
  });

  it("L'HISTOIRE QU'ON N'A PAS se dit « nicht gemessen », jamais une liste vide", async () => {
    const b = await anlegen();
    const alt = { ...b, gelesenAm: "2026-09-01T08:00:00.000Z", gelesenVon: "A. Erfunden" };
    delete alt.leseHistorie;
    expect(berichtLeseHistorie(alt).vollstaendig).toBe(false);
    const h = rendern(alt);
    expect(h).toContain("Frühere Einträge wurden nicht aufgezeichnet.");
    expect(h).toContain("nicht gemessen");
    expect(h).toContain('data-anker="bericht-leser-lesehistorie-luecke"');
  });

  it("les deux histoires se remplissent par les VRAIES portes", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    setVerlaufAkteur(TL);
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "in_bearbeitung", akteur: TL.name, rolle: "teamleiter" });
    const nach = await holen(b.id);
    expect(berichtLeseHistorie(nach).eintraege).toHaveLength(2);
    expect(berichtBearbeitungsHistorie(nach).eintraege).toHaveLength(1);
    const h = rendern(nach);
    expect(h).toContain(CHEF.name);
    expect(h).toContain(TL.name);
    expect(h).toContain("Gelesen → In Bearbeitung");
  });
});

// ============================================================
//  ④ LA PIÈCE SUPPLÉMENTAIRE, ET LE REFUS QUI SE VOIT
// ============================================================
describe("④ Le complément daté, et son refus", () => {
  it("la pièce supplémentaire entre et s'affiche « nachgereicht »", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin",
      anlage: { dateiId: "f-erfunden-3", dateiName: "tabelle.csv", typ: "text/csv", groesse: 512 },
    });
    const h = rendern(await holen(b.id));
    expect(h).toContain("tabelle.csv");
    expect(h).toContain("nachgereicht");
    expect((h.match(/data-anker="bericht-leser-anlage"/g) || []).length).toBe(3);
  });

  it("LE REFUS EST VISIBLE ET IL DIT POURQUOI — jamais un bouton muet", async () => {
    const b = await anlegen();
    // Un profil qui n'a pas le droit : le champ est fermé, et son `title` porte
    // le motif exact (règle du 09.08).
    const fremd = rendern(b, { drole: "material", akteur: "M. Erfunden",
      onAnlageNachreichen: () => {} });
    expect(fremd).toContain("Diese Rolle darf hier keinen Anhang nachreichen.");
    expect(fremd).toMatch(/data-anker="bericht-leser-anlage-waehlen"[^>]*disabled/);
    // Un rapport archivé : un autre motif, aussi nommé.
    const archiv = rendern({ ...b, archiviert: true });
    expect(archiv).toContain("Archivierte Berichte nehmen keinen Anhang mehr an.");
    // Et le plafond se dit AVANT d'essayer.
    expect(rendern(b)).toContain("Höchstgröße je Datei");
  });

  it("AUCUN CONTRÔLE DÉSACTIVÉ SANS SON MOTIF dans le composant", () => {
    const SRC = LIRE("src/modules/koordination/components/BerichtLeser.jsx");
    // Chaque `disabled=` de ce fichier est accompagné d'un `title=` : la garde
    // qui empêche la prochaine dérive.
    const morceaux = SRC.split(/\bdisabled=\{/).slice(1);
    expect(morceaux.length, "aucun contrôle désactivé : la garde ne mesure rien")
      .toBeGreaterThan(2);
    for (const m of morceaux) {
      expect(m.slice(0, 400), "un refus sans motif").toContain("title=");
    }
  });
});

// ============================================================
//  ⑤ LA TÂCHE LIÉE — ET LE TEXTE QUI NE SE RECOPIE PAS
// ============================================================
describe("⑤ La tâche liée", () => {
  it("elle se crée depuis le rapport, et la tâche ne porte pas son texte", async () => {
    const b = await anlegen();
    const t = await koordinationRepository.todoSpeichern({
      titel: b.titel, refTabelle: "berichte", refId: b.id,
      besitzerRolle: "material", quelle: "zugewiesen",
      baustelle: b.baustelle, sid: b.sid, beschreibung: null,
    });
    expect(JSON.stringify(t), "le texte du rapport a été recopié dans la tâche")
      .not.toContain("Schaltschrank");
    const h = rendern(await holen(b.id), { aufgaben: [t] });
    expect(h).toContain("Verknüpfte Aufgaben");
    expect(h).toContain('data-anker="bericht-leser-aufgabe-zeile"');
    expect(h).toContain("Der Text bleibt beim Bericht");
  });

  it("`aufgaben === null` veut dire REFUSÉ, pas « aucune »", async () => {
    const b = await anlegen();
    const h = rendern(b, { aufgaben: null });
    expect(h).toContain("Die Aufgaben konnten nicht gelesen werden.");
    expect(h).toContain('data-anker="bericht-leser-aufgabe-unbekannt"');
    expect(h, "un refus de lecture s'affichait « aucune tâche »")
      .not.toContain("Noch keine verknüpfte Aufgabe.");
    // Et `[]` veut bien dire « aucune ».
    expect(rendern(b, { aufgaben: [] })).toContain("Noch keine verknüpfte Aufgabe.");
  });
});

// ============================================================
//  ⑥ LES DEUX RÔLES VOIENT LE MÊME ÉTAT, SELON LEURS DROITS
// ============================================================
describe("⑥ Les deux rôles", () => {
  it("le même rapport, le même état, et des gestes qui suivent le droit", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "in_bearbeitung", akteur: CHEF.name, rolle: "chefin" });
    const nach = await holen(b.id);
    const chez = (drole, akteur) => rendern(nach, { drole, akteur });
    const gf = chez("chefin", CHEF.name);
    const tl = chez("teamleiter", TL.name);
    for (const h of [gf, tl]) {
      expect(h, "les deux rôles ne lisent pas le même état").toContain("In Bearbeitung");
      expect(h).toContain("Baustelle Erfunden-Süd");
      expect(h).toContain("Schaltschrank");
    }
    // L'état COURANT n'est pas proposé comme commande (Q20 : un bouton qui ne
    // change rien est un piège à clic), et « neu » non plus.
    expect(gf).not.toContain('data-anker="bericht-leser-status-in_bearbeitung"');
    expect(gf).not.toContain('data-anker="bericht-leser-status-neu"');
    expect(gf).toContain('data-anker="bericht-leser-status-erledigt"');
    // Sans porte de traitement, les commandes sont fermées AVEC leur motif.
    const ohne = rendern(nach, { onStatus: null });
    expect(ohne).toMatch(/data-anker="bericht-leser-status-erledigt"[^>]*disabled/);
    expect(ohne).toContain("Keine Berechtigung");
  });
});

// ============================================================
//  ⑦ LA FEUILLE, RÉSOLUE À 375 ET 1280 px, DANS LES DEUX THÈMES
// ============================================================
describe("⑦ Le rendu — la cascade de la feuille construite", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, ...els];
  const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });
  const el = (cls) => ({ tag: "div", classes: cls, attrs: {} });

  /** Le bloc écrit par D3, isolé par ses deux ancres — ce banc ne reproche à
   *  « mon bloc » rien de ce que la feuille portait avant lui. */
  const BLOC = (() => {
    const a = css.indexOf("== ANKER-D3-BERICHTLESER ==");
    const b = css.indexOf("---- fin ANKER-D3-BERICHTLESER ----");
    if (!(a > -1 && b > a)) return "";
    const debut = css.lastIndexOf("/*", a);
    return css.slice(debut > -1 ? debut : a, b);
  })();

  it("le bloc existe et se ferme par ses deux ancres", () => {
    expect(BLOC.length, "le bloc D3 est introuvable dans la feuille construite")
      .toBeGreaterThan(1000);
  });

  it("AUCUNE COULEUR EN DUR — le thème sombre atteint donc chaque règle", () => {
    const nu = ohneKommentare(BLOC);
    const hex = nu.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs littérales dans le bloc D3 : ${hex.join(", ")}`).toEqual([]);
    // Témoin positif : la garde sait encore dire non.
    expect((ohneKommentare(".zz{color:#123456}").match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBe(1);
    expect(HEX_SEUL.test("#123456"), "le motif de la maison lit bien un hexadécimal").toBe(true);
  });

  it("AUCUN `!important` NEUF, aucune ombre au-delà de --sh-3, aucun dégradé", () => {
    const nu = ohneKommentare(BLOC);
    expect((nu.match(/!important/g) || []).length).toBe(0);
    expect((nu.match(/linear-gradient|radial-gradient/g) || []).length).toBe(0);
    expect((nu.match(/--sh-[4-9]/g) || []).length).toBe(0);
  });

  it("SUR ORDINATEUR : un panneau large, mais une colonne de texte à la mesure de lecture", () => {
    // La largeur du panneau vient de l'ÉCRAN (une variable posée en style
    // en ligne) : la cascade n'a rien à résoudre, elle porte le repli.
    const panneau = messen("hell", 1280, el(["blr"]));
    expect(String(R.wert(panneau, "max-width"))).toBe("var(--blr-breite,820px)");
    const texte = messen("hell", 1280, el(["blr"]), el(["blr-text"]));
    expect(String(R.wert(texte, "max-width")), "la colonne de texte n'est pas bornée")
      .toBe(R.jeton("--lese"));
    const fakten = messen("hell", 1280, el(["blr"]), el(["blr-fakten"]));
    expect(R.wert(fakten, "grid-template-columns")).toBe("repeat(2,minmax(0,1fr))");
  });

  it("SOUS 430 px : UNE COLONNE, la largeur utile, et la poignée disparaît", () => {
    const fakten = messen("hell", 375, el(["blr"]), el(["blr-fakten"]));
    expect(R.wert(fakten, "grid-template-columns")).toBe("minmax(0,1fr)");
    const texte = messen("hell", 375, el(["blr"]), el(["blr-text"]));
    expect(R.wert(texte, "max-width")).toBe("100%");
    const panneau = messen("hell", 375, el(["blr"]));
    expect(R.wert(panneau, "max-width"), "le panneau garde une largeur d'ordinateur au pouce")
      .toBe("100%");
    const griff = messen("hell", 375, el(["blr"]), el(["blr-griff"]));
    expect(R.wert(griff, "display"), "une poignée de largeur au pouce ne sert à rien")
      .toBe("none");
    // … et au bureau, elle est là.
    const griffBreit = messen("hell", 1280, el(["blr"]), el(["blr-griff"]));
    expect(R.wert(griffBreit, "display")).not.toBe("none");
  });

  it("SOUS 430 px : les commandes descendent en bas, collantes, zone sûre comprise", () => {
    const m = messen("hell", 375, el(["blr"]), el(["aktionen-unten", "blr-befehle"]));
    expect(R.wert(m, "position")).toBe("sticky");
    expect(R.wert(m, "bottom")).toBe("0");
    expect(String(R.wert(m, "padding-bottom"))).toContain("--sicher-unten");
  });

  it("LES CIBLES ATTEIGNENT 44 px à 375 px — pièces, commandes et retour", () => {
    const tap = R.jeton("--tap");
    expect(tap, "le jeton de la cible au pouce n'existe pas").toBeTruthy();
    const piece = messen("hell", 375, el(["blr"]), el(["blr-anl-l"]),
      { tag: "li", classes: [], attrs: {} });
    expect(R.wert(piece, "min-height")).toBe(tap);
    const befehl = messen("hell", 375, el(["blr"]), el(["blr-befehle"]),
      { tag: "button", classes: ["btn-ghost"], attrs: {} });
    expect(R.wert(befehl, "min-height")).toBe(tap);
    const zurueck = messen("hell", 375, el(["blr"]), el(["blr-kopf-akt"]),
      { tag: "button", classes: ["btn-ghost", "blr-zu"], attrs: {} });
    expect(R.wert(zurueck, "min-height")).toBe(tap);
  });

  it("LE FOCUS EST VISIBLE, et il n'est jamais retiré sans anneau", () => {
    const nu = ohneKommentare(BLOC);
    expect(nu, "un outline retiré sans anneau de remplacement").not.toMatch(/outline\s*:\s*none/);
    expect(nu).toMatch(/\.blr-griff:focus-visible\{[^}]*outline:2px solid var\(--fokus\)/);
  });

  it("LES DEUX THÈMES sont complets sans qu'une seule règle sombre soit écrite", () => {
    const nu = ohneKommentare(BLOC);
    expect(nu, "une règle sombre écrite à la main signifierait un jeton manqué")
      .not.toContain("[data-theme=dark]");
    for (const thema of ["hell", "dunkel"]) {
      const m = messen(thema, 1280, el(["blr"]), el(["blr-anl"]));
      const fond = R.wert(m, "background", thema);
      expect(fond, `la boîte des pièces n'a pas de surface en thème ${thema}`).toBeTruthy();
      expect(HEX_SEUL.test(String(fond)),
        `la surface n'est pas une couleur résolue en ${thema}`).toBe(true);
    }
  });

  it("LA POIGNÉE EXISTE AUSSI AU CLAVIER — sinon elle n'existe que pour la souris", async () => {
    const b = await anlegen();
    const h = rendern(b);
    expect(h).toMatch(/role="separator"/);
    expect(h).toMatch(/aria-orientation="vertical"/);
    expect(h).toMatch(/tabindex="0"/);
    expect(h).toMatch(/aria-valuenow="\d+"/);
    const SRC = LIRE("src/modules/koordination/components/BerichtLeser.jsx");
    expect(SRC, "les flèches ne déplacent pas la poignée").toMatch(/ArrowLeft/);
    expect(SRC).toMatch(/ArrowRight/);
  });
});
