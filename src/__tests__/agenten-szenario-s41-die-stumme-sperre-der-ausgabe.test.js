// ============================================================
//  S41 — « ACHT ROTLICHTER AM SONNTAGABEND », ce que l'écran a montré.
//
//  LE FAIT, MESURÉ EN EXPLOITATION le 04.09.2026 (troupe AUTEUR 3 semée à
//  l'écran : 4 Mitarbeiter `P-MA-*`, Kasten `P-S41-BAHNHOF-NORD`, Artikel
//  `P-ART-ROTLICHT` à 8 unités QR). Le mesureur ouvre la carte de l'article,
//  « Ausgeben / Zurücknehmen » → « Materialausgabe starten », remplit TOUT
//  le formulaire (Baustelle, Menge 4, Übergabeart, Empfänger
//  `P-MA-KOWALSKI`, Zustand), relit chaque champ « ok », clique
//  « ✓ Ausgabe verbindlich buchen ». Puis, sur TROIS lectures indépendantes,
//  deux écrans différents, rechargement complet à chaque fois :
//
//      Material-QR › Artikel        « P-ART-ROTLICHT … 8 im Lager »
//      Material › Bestand & Radar   « P-ART-ROTLICHT … Verfügbar 8 »
//      Journal                      aucune ligne KOWALSKI / ROTLICHT
//
//  soit la PREMIÈRE signature d'échec que le scénario nomme mot pour mot :
//  « le Bestand reste à 8 après quatre sorties ». Et, dans le même rendu,
//  le diagnostic qui explique tout : « bouton relu `disabled: true` malgré
//  champs relus corrects ».
//
//  ─────────────────────────────────────────────────────────────
//  CE QUI EST UN DÉFAUT, ET CE QUI N'EN EST PAS.
//
//  La porte n'a rien perdu. Le Bestand ne pouvait pas bouger : le clic
//  n'est jamais parti, un bouton `disabled` n'a pas d'`onClick`. La
//  serrure avait RAISON de tenir — il manquait quelque chose au
//  formulaire — et le magasin, lui, écrit correctement (étage KETTE
//  ci-dessous : 8 − 4 = 4, la ligne de Verlauf porte son porteur).
//
//  LE DÉFAUT EST LE SILENCE. Six causes désarment ce bouton ; UNE SEULE
//  (`ausgabeWarnung`) portait son bandeau. Les cinq autres — pas de
//  Baustelle valide, pas de Menge, pas d'Empfänger, le Grund d'un
//  non-planifié, la photo du dépôt — grisaient sans un mot, et le `title`
//  du bouton était VIDE. C'est exactement la famille du n°310 (« la
//  serrure muette », douze contrôles inertes sans le mot qui dit
//  pourquoi), et le n°288 l'avait déjà écrit DANS ce fichier-ci : « le
//  bouton grisé ne suffit pas, l'écran NOMME l'état ».
//
//  Sur un chantier, ce silence ne coûte pas une mesure ratée : il coûte
//  la sortie. Nadja Ritter prépare quatre Rotlichter le dimanche soir à
//  20:41, le bouton ne s'allume pas, rien ne lui dit lequel des six
//  champs manque — et lundi 05:38 Kowalski n'a rien à scanner.
//
//  ─────────────────────────────────────────────────────────────
//  LE SECOND SILENCE, MESURÉ DANS LA MÊME SESSION.
//
//  Un bandeau PWA annonce « 1 wartet auf dein OK (die Sitzung war
//  abgelaufen …) ». Le mesureur clique « Prüfen & senden » : l'app le
//  renvoie à « Profil wählen », et le Bestand reste à 8 — sans un mot
//  d'échec. La cause est lisible dans `storage.js` : sur une session
//  morte, `ausstandSendenIntern` (l. 906) NE JETTE PAS. Il appelle
//  `sitzungTotMelden()`, s'arrête, et rend un résultat parfaitement
//  ordinaire `{gesendet: 0, offen: 1, zurueckgehalten: 1}`. Le `catch`
//  du bandeau n'était donc jamais atteint, et le chemin heureux se
//  contentait de `setOffen(r.offen)` : un chiffre qui ne bouge pas est
//  la manière la plus discrète de rater un envoi. `zurueckgehalten` — la
//  valeur qui dit précisément « retenu, ne repartira pas seul » — n'était
//  lue par personne. Famille (ii), comme le n°291 et le n°310.
//
//  ─────────────────────────────────────────────────────────────
//  LES VALEURS ATTENDUES ne sont tirées d'aucun code corrigé. Elles
//  viennent :
//   · du Wortlaut 162, cité verbatim dans `roles.js` l. 380-381 — « les
//     contrôles sont MASQUÉS OU INERTES, avec un mot qui dit pourquoi » ;
//   · de la loi du 09.08 (« un refus exige son motif »), portée par le
//     n°288 et le n°291 dans ce même module ;
//   · de la promesse P8 écrite en tête d'`OfflineLeiste` — « une file
//     d'attente invisible est presque aussi mauvaise qu'une perte » ;
//   · du mot déjà tranché par le n°410-suite pour CE FAIT EXACT, dans le
//     module voisin (`VerwaltungBereich` l. 465), traduit dans les six
//     langues depuis le 02.09 ;
//   · et du tableau d'impact de S41 lui-même, ligne Material : « 8 → 4 ».
//
//  TROIS ÉTAGES :
//   ÉCRAN  — le dépôt n'a NI jsdom NI testing-library : un silence
//            d'écran se prouve donc sur la SOURCE, comme aux n°288,
//            n°291 et n°310. Un banc qui ne testerait que la règle
//            laisserait le défaut revenir intact — la règle, elle, était
//            déjà juste, c'est bien tout le problème.
//   ORDRE  — le motif et la serrure sont tenus CÔTE À CÔTE, terme pour
//            terme : c'est la seule garantie qu'un écran qui parle ne se
//            mette pas à mentir le jour où la serrure change.
//   KETTE  — les vrais modules voisins : le magasin écrit ce que l'écran
//            laisse passer, et le Bestand tombe de 8 à 4.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { materialRepository } from "../modules/material/repository.js";
import { artikelStand } from "../modules/material/logic.js";

const SHEET = readFileSync(
  new URL("../modules/material/components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const LEISTE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8");
const VERW = readFileSync(
  new URL("../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../i18n.auto.js", import.meta.url), "utf8");

/** La ligne du bouton mesuré, telle qu'elle vit dans la source. */
const KNOPF = (SHEET.split("\n").find((l) => l.includes('tt("Ausgabe verbindlich buchen")')
  && l.includes("<button")) || "");

/** Le bloc du motif, de sa déclaration jusqu'à son `: null;` final. */
const MOTIV = (() => {
  const i = SHEET.indexOf("const ausgabeSperrgrund =");
  if (i < 0) return "";
  const j = SHEET.indexOf(": null;", i);
  return j < 0 ? "" : SHEET.slice(i, j + 7);
})();

const ohneLeer = (s) => s.replace(/\s+/g, "");

// ============================================================
//  ÉCRAN — le bouton dit désormais POURQUOI il ne s'allume pas
// ============================================================
describe("S41 ÉCRAN — la serrure de l'Ausgabe n'est plus muette", () => {
  it("① le bouton mesuré existe, et son `title` n'est plus vide", () => {
    expect(KNOPF, "la ligne du bouton « ✓ Ausgabe verbindlich buchen »").not.toBe("");
    expect(KNOPF, "mesuré le 04.09 : `title` VIDE sur un bouton disabled")
      .toMatch(/title=\{ausgabeSperrgrund \|\| ""\}/);
  });

  it("② l'écran MONTRE le motif, il ne le cache pas dans une infobulle", () => {
    expect(SHEET, "Wortlaut 162 : un mot qui dit pourquoi — visible, pas au survol")
      .toMatch(/\{ausgabeSperrgrund && <div className="warnrow"/);
    expect(SHEET, "le bandeau ne se limite plus au seul conflit de stock")
      .not.toMatch(/\{ausgabeWarnung && <div className="warnrow"/);
  });

  it("③ le motif nomme les SIX causes, pas une seule", () => {
    expect(MOTIV, "le bloc `ausgabeSperrgrund`").not.toBe("");
    const n = ohneLeer(MOTIV);
    for (const cause of ["!baustelleGueltig", "!(mengeNum>0)", "ausgabeWarnung",
      "!clean(empfaenger)", "grundFehlt", '(uebergabeArt==="depot"&&!foto)']) {
      expect(n, "cause désarmante non nommée : " + cause).toContain(cause);
    }
  });

  it("④ chaque motif nomme LE CHAMP à remplir — jamais une paraphrase", () => {
    // La phrase est « Fehlt: <libellé du champ> ». Le libellé est celui que
    // la personne a sous les yeux, pris au même `tt` que le formulaire.
    for (const feld of ["Baustelle (aus der Einsatzplanung)", "Menge",
      "Wer nimmt es mit? (für die Rückverfolgung)",
      "Warum NICHT ein Eingeplanter? (Pflicht)", "Foto des Ablageorts"]) {
      expect(MOTIV, "le motif ne nomme pas le champ : " + feld)
        .toContain('${tt("Fehlt")}: ${tt("' + feld + '")}');
      expect(SHEET, "le formulaire porte bien ce libellé au-dessus du champ")
        .toContain('tt("' + feld + '")');
    }
  });

  it("⑤ les six mots vivent dans les six langues — aucun mot neuf non traduit", () => {
    // Le motif n'invente RIEN : il ne se sert que de clés déjà traduites.
    // (`i18n.auto.js` porte les cinq langues ; l'allemand est la clé.)
    for (const k of ["Fehlt", "Baustelle (aus der Einsatzplanung)", "Menge",
      "Wer nimmt es mit? (für die Rückverfolgung)",
      "Warum NICHT ein Eingeplanter? (Pflicht)", "Foto des Ablageorts"]) {
      expect(I18N.split(JSON.stringify(k) + ": ").length - 1, k).toBe(5);
    }
  });
});

// ============================================================
//  ORDRE — un écran qui parle ne doit pas se mettre à mentir
// ============================================================
describe("S41 ORDRE — le motif et la serrure, terme pour terme", () => {
  it("⑥ la serrure du n°288 est INTACTE — on la dit, on ne la réécrit pas", () => {
    // Le n°288 lit cette expression à la source (son banc, l. 160). Le
    // correctif de S41 ne la touche pas : il n'ajoute qu'un `title`.
    expect(KNOPF).toMatch(/disabled=\{busy \|\| !baustelleGueltig[^}]*!!ausgabeWarnung/);
    expect(KNOPF, "et `busy` reste HORS motif : attendre n'est pas un refus")
      .toMatch(/disabled=\{busy \|\|/);
    expect(ohneLeer(MOTIV), "attendre n'a pas de motif à nommer").not.toContain("busy");
  });

  it("⑦ les six causes apparaissent dans le MÊME ORDRE des deux côtés", () => {
    // Deux expressions, un seul ordre : sinon l'écran nommerait un champ
    // pendant que la serrure en attend un autre — pire que le silence.
    const sperre = ohneLeer(
      (KNOPF.match(/disabled=\{busy \|\|([^}]*)\}/) || ["", ""])[1]);
    expect(sperre, "l'expression de la serrure").not.toBe("");
    const causes = sperre.split("||").map((c) => c.replace(/^!!/, "")).filter(Boolean);
    expect(causes.length, "six causes désarment ce bouton").toBe(6);

    const n = ohneLeer(MOTIV);
    let vorher = -1;
    for (const c of causes) {
      const i = n.indexOf(c);
      expect(i, "cause absente du motif : " + c).toBeGreaterThan(-1);
      expect(i, "cause dans le désordre : " + c).toBeGreaterThan(vorher);
      vorher = i;
    }
  });
});

// ============================================================
//  ÉCRAN — le bandeau dit l'échec du geste (second silence de S41)
// ============================================================
describe("S41 BANDEAU — « Prüfen & senden » ne repart plus en silence", () => {
  // 05.09 · CONFIRMATION KONF2 — CE BANC ÉPINGLAIT LA MAUVAISE VALEUR.
  // `zurueckgehalten` compte AUSSI ce que le rejeu a sauté sans le tenter, et
  // ne compte PAS (avant KONF2) la mort de session survenue pendant le rejeu :
  // le mot criait sur un fait absent et se taisait sur le sien. Ce que les
  // deux gestes doivent lire, c'est le motif de l'arrêt de CE rejeu-ci.
  // Détail et preuve d'exécution : `agenten-konf2-S41-…`.
  it("⑧ les DEUX gestes lisent le MOTIF de l'arrêt — le fait que la phrase nomme", () => {
    for (const nom of ["const automatischSenden = async () => {", "const bestaetigen = async () => {"]) {
      const i = LEISTE.indexOf(nom);
      expect(i, nom).toBeGreaterThan(0);
      const bloc = koerperAb(LEISTE, i);
      expect(bloc, "geste muet sur son propre échec : " + nom)
        .toContain("setNichtGesendet(sitzungTotBeimGeste(r))");
    }
    expect(LEISTE, "et le motif est celui d'une session morte, pas un compte")
      .toContain('const sitzungTotBeimGeste = (r) => r.abbruchGrund === "sitzung_tot"');
  });

  it("⑨ le mot est CELUI DU VOISIN — un fait, un seul mot dans la maison", () => {
    const MOT = "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus.";   // 14.10.2026 : la saisie repart seule après la connexion
    expect(VERW, "le n°410-suite l'avait déjà tranché pour ce fait").toContain(MOT);
    expect(LEISTE).toContain('tt("' + MOT + '")');
    expect(LEISTE, "et il s'affiche, sous la condition du geste raté")
      .toMatch(/\{nichtGesendet &&/);
    expect(I18N.split(JSON.stringify(MOT) + ": ").length - 1, MOT).toBe(5);
  });

  it("⑩ un tunnel qui DURE reste muet : ce n'est pas un échec, il repart seul", () => {
    // Garde étroit, comme S89 l'a posé pour la trace du rejeu coupé : un
    // `gesendet: 0` hors ligne n'est pas un refus. Seul `zurueckgehalten`
    // — session morte ou collision — retient une saisie pour de bon.
    const bloc = LEISTE.slice(LEISTE.indexOf("const automatischSenden = async () => {"));
    expect(bloc.slice(0, 900), "un simple hors-ligne ne doit pas lever le mot")
      .not.toContain("setNichtGesendet(r.gesendet");
    expect(LEISTE, "la promesse P8 tient toujours à côté (n°117)")
      .toMatch(/gespeichert und später gesendet/);
  });

  it("⑪ le mot ne survit pas au fait qu'il raconte", () => {
    const i = LEISTE.indexOf("const zaehlen = () => {");
    expect(i).toBeGreaterThan(0);
    expect(koerperAb(LEISTE, i))
      .toContain("if (!ausstehendeSchreibungen().length) setNichtGesendet(false)");
  });
});

// ============================================================
//  KETTE — les vrais modules voisins : la porte, elle, n'a rien perdu
// ============================================================
describe("S41 KETTE — 8 → 4 : le magasin écrit ce que l'écran laisse passer", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  it("⑫ AVAL · le geste du scénario, joué jusqu'au bout : Bestand 8 → 4", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-S41-ROTLICHT", kategorie: "sonstiges", bestand: 8, mindest: 2 });
    await materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 4, wer: "banc-s41", empfaenger: "P-MA-KOWALSKI" });

    const { inventar, bewegungen } = await materialRepository.uebersicht();
    const stand = artikelStand(inventar.find((x) => x.id === artikel.id), bewegungen);
    // La ligne « Material » du tableau d'impact de S41, mot pour mot : 8 → 4.
    expect(stand.imLager, "signature d'échec du scénario : « le Bestand reste à 8 »").toBe(4);
    expect(stand.draussen).toBe(4);
    expect(stand.jeBaustelle["P-S41-BAHNHOF-NORD"], "les quatre sont sur SA Baustelle").toBe(4);
  });

  it("⑬ AMONT · le porteur est nommé UNE fois, avec SA quantité", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-S41-ROTLICHT-2", kategorie: "sonstiges", bestand: 8, mindest: 2 });
    await materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 4, wer: "banc-s41", empfaenger: "P-MA-KOWALSKI" });

    const { bewegungen } = await materialRepository.uebersicht();
    const meine = bewegungen.filter((b) => b.artikelId === artikel.id);
    // « une ligne de matverfolgung nomme un porteur et compte pour deux » :
    // la signature d'échec du scénario, tenue à la source du magasin.
    expect(meine.length, "un geste, une ligne").toBe(1);
    expect(meine[0].empfaenger).toBe("P-MA-KOWALSKI");
    expect(Number(meine[0].menge)).toBe(4);
  });

  it("⑭ AVAL · le plafond tient : la porte refuse plus que ce qui est au Lager", async () => {
    // Le seul cas où la serrure DOIT parler — et où, seule des six causes,
    // elle parlait déjà (`ausgabeWarnung`). Le motif la reprend telle quelle.
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-S41-ROTLICHT-3", kategorie: "sonstiges", bestand: 8, mindest: 2 });
    await expect(materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 99, wer: "banc-s41", empfaenger: "P-MA-KOWALSKI" })).rejects.toThrow();
  });
});
