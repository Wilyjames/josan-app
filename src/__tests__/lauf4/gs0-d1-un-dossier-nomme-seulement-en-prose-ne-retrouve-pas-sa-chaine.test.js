// ============================================================
//  LAUF 4 · GS-0 · D1 ⑦ — UN DOSSIER NOMMÉ SEULEMENT EN PROSE NE RETROUVE
//  PAS SA CHAÎNE : `dokumentAblage.nachfuehren` IDEMPOTENCE.
//
//  CE QUE LA PREUVE DIT. `dokumentAblage.nachfuehren`
//  (BEWEIS-BANC-2026-12-11.jsonl:86, geste 52 du drehbuch
//  `2026-12-11.woche3.json`, `kontrollbogen-vorbereiten|B03`) :
//    GOOD ACTOR    PASS  « accepté pour einsatzleiter »
//    AUDIT         PASS  « ausgangsdokument_erzeugt au nom de … Marek Wolf »
//    IDEMPOTENCE   FAIL  « le geste rejoué change le monde : state:dokumente … »
//  Le résultat du geste principal le dit déjà, pour qui le lit :
//  `art: "angelegt"`, `version: 1`, `vorgaenger: null`, **`akte: null`,
//  `baustelle: null`**.
//
//  CE QUE LA PORTE FAIT, EXACTEMENT (`ablage.js:521`). Elle cherche d'abord LA
//  CHAÎNE DU DOSSIER, et elle la cherche par deux clefs et deux seulement :
//      .filter((d) => d.vorlage === vorlage
//        && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle)) && …)
//  Sans `akte` et sans `baustelle`/`baustellen`, `nummer` est la chaîne vide et
//  `kaesten` est l'ensemble vide : `letzte` est TOUJOURS `null`, et chaque appel
//  repart donc à la branche « aucune chaîne », qui frappe `"dok-" + uid()`. Deux
//  appels, deux dossiers. Le contrôle a raison : ce geste-là, rejoué, double
//  le monde.
//
//  ET LA PORTE, ELLE, EST IDEMPOTENTE — MESURÉ ICI, CLAUSE ②. Le MÊME geste,
//  la clef du dossier ajoutée, rend `angelegt` puis `unveraendert`, et le
//  magasin ne porte qu'un document. Par l'AKTE comme par le Kasten : la
//  doctrine de la porte prévoit les deux (« un brouillon posé avant que le
//  dossier n'ait son numéro porte la clé du Kasten »). Il n'y a donc RIEN à
//  réparer dans le produit : la clef manque à l'APPEL, pas à la porte.
//
//  POURQUOI LA CLEF MANQUE À L'APPEL. La recette est un clic d'écran
//  (`rezept.schritte: [{ klick: "kontrolle.vorbereiten" }]`,
//  `quelle: "KontrolleVorbereiten.jsx:451"`) et son `eingabe` est ce que
//  l'ÉCRAN AFFICHE, pas ce que la porte reçoit :
//      ansicht:  "Akte B03 › Kontrolle vorbereiten"
//      vorlage:  "JOS-QM-FB-IBK-001 Interne Baustellenkontrolle, Version 2.0"
//      umfang / tag / kontrolleDatum
//  Le numéro du dossier est là — dans la PROSE de `ansicht`. Et il ne peut pas
//  en sortir : `aufrufer.mjs` n'a AUCUN adaptateur pour cette porte (zéro
//  occurrence de `nachfuehren`), l'appel tombe donc au repli `modus: "objet"`
//  (c'est ce que la preuve enregistre), où seuls les noms qui existent déjà
//  dans la signature passent — `vorlage` passe, `akte` n'a pas de source. Et
//  `beschreibungenAufloesen` ne mord que sur une phrase ENTRE CHEVRONS
//  (`BESCHREIBUNG`, aufrufer.mjs:2797) : « Akte B03 › … » n'en est pas une.
//
//  CE QUE LA PRODUCTION FAIT, ELLE. L'écran ne touche pas la porte : il rend
//  son brouillon à l'hôte (`onVorbereiten`), et l'hôte nomme la chaîne
//  (`PhaseCSchirme.jsx:538` : `akte: entwurf.akte || kontrollAkte.nummer`,
//  `baustellen: kontrollKaesten`). Les HUIT appelants de cette porte le font,
//  sans exception. Et le même hôte pose une seconde garde que le banc ne peut
//  pas voir : `kontrollLaeuft`, un verrou en vol remis à `false` au `finally`
//  (:554), par quoi un second clic ne fait rien du tout.
//
//  PROPRIÉTAIRE DU REMÈDE : K2/K4, la recette — que le geste nomme `akte`
//  (ou le Kasten) comme l'hôte le fait, ou qu'un adaptateur
//  `"dokumentAblage.nachfuehren"` tire le numéro de `ansicht`. AUCUNE LIGNE DE
//  PRODUIT NE CHANGE ICI, et surtout pas la recherche de chaîne : elle est la
//  clause 235 elle-même (« une Baustelle a UNE Checkliste »).
//
//  ET UN SECOND CONSTAT, D'UN AUTRE ORDRE, QUI APPARTIENT AU BALAYAGE. La
//  maison écrit cette porte HORS DU CHAMP DU GATE SWEEP, et elle écrit
//  pourquoi (`ablage.js:637` et :1652) : « le balayage n'énumère que les
//  objets `…Repository`, et `dokumentAblage` n'en est pas un. » Le joueur l'a
//  pourtant jouée. L'un des deux a raison et je ne tranche pas : ou le
//  commentaire est périmé (le balayage a grandi), ou l'énumération est allée
//  plus loin que son périmètre écrit. La question vaut pour TOUTES les cases
//  de cet objet, les deux `korrekturAnfordern` comprises.
//
//  CE QUE CE BANC NE DIT PAS : si un écran peut appeler la porte sans AUCUNE
//  des deux clefs. Les huit appelants passent `akte` ET `baustellen` ; un
//  `akte` nul avec une liste de Kästen vide doublerait en production, mais je
//  ne l'ai pas rencontré et je ne le fabrique pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");

const ABLAGE = "src/lib/dokument/ablage.js";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const SCHIRME = "src/modules/phasec/PhaseCSchirme.jsx";
const DREHBUCH = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-11.woche3.json";

/** Le geste du jour, recopié de sa recette (drehbuch 2026-12-11, geste 52). */
const GESTE = {
  ansicht: "Akte B03 › Kontrolle vorbereiten",
  vorlage: "JOS-QM-FB-IBK-001 Interne Baustellenkontrolle, Version 2.0",
  umfang: "Schicht",
  tag: "Do 10.12 (dernier jour de chantier)",
  kontrolleDatum: "11.12.2026 (Abnahme)",
};

const docs = async () => (await S.sGet(DOKUMENTE_KEY, [])) || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 Einsatzleitung · Marek Wolf", drole: "einsatzleiter" });
});

describe("LAUF 4 · GS-0 · D1 ⑦ un dossier nommé seulement en prose ne retrouve pas sa chaîne", () => {
  it("① LE ROUGE, REPRODUIT : le geste du jour rejoué pose un SECOND dossier", async () => {
    const a = await dokumentAblage.nachfuehren({ ...GESTE });
    const b = await dokumentAblage.nachfuehren({ ...GESTE });
    expect(a.refus).toBe(undefined);
    expect(b.refus).toBe(undefined);
    // deux fois la branche « aucune chaîne » : deux versions 1, deux id tirés
    expect(a.art).toBe("angelegt");
    expect(b.art).toBe("angelegt");
    expect(a.dokument.version).toBe(1);
    expect(b.dokument.version).toBe(1);
    expect(b.dokument.id).not.toBe(a.dokument.id);
    expect((await docs()).length).toBe(2);           // le monde a changé
    // et le geste principal le disait déjà, comme dans la preuve
    expect(a.dokument.akte).toBe(null);
    expect(a.dokument.baustelle).toBe(null);         // jamais nommé par l'appel
    expect(a.dokument.vorgaenger).toBe(null);
  });

  it("② LA PORTE EST IDEMPOTENTE — la clef du dossier ajoutée, rien ne double (AKTE, puis Kasten)", async () => {
    const parAkte = { ...GESTE, akte: "B03" };
    const a1 = await dokumentAblage.nachfuehren(parAkte);
    const a2 = await dokumentAblage.nachfuehren(parAkte);
    expect(a1.art).toBe("angelegt");
    expect(a2.art).toBe("unveraendert");             // RIEN n'est écrit
    expect(a2.dokument.id).toBe(a1.dokument.id);
    expect((await docs()).length).toBe(1);

    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    const parKasten = { ...GESTE, baustelle: "VT2609-B03" };
    const b1 = await dokumentAblage.nachfuehren(parKasten);
    const b2 = await dokumentAblage.nachfuehren(parKasten);
    expect(b1.art).toBe("angelegt");
    expect(b2.art).toBe("unveraendert");
    expect(b2.dokument.id).toBe(b1.dokument.id);
    expect((await docs()).length).toBe(1);
  });

  // 05.11.2026 (banc, 0c639d356) — RÉPARÉ DANS L'ADAPTATEUR : la porte a
  // désormais son adaptateur, `dokumentAblage.nachfuehren`, qui tire l'Akte de
  // la Baustelle nommée en prose (« B03 » → « AKTE-2026-VT2609-B03 ») et le
  // code du modèle, et laisse tomber les clefs d'affichage. La phrase reste non
  // résoluble par le résolveur général : c'est l'adaptateur qui la lit.
  it("③ RÉPARÉ : la clef sort de la prose par un adaptateur dédié, pas par le résolveur de phrases", () => {
    const a = readFileSync(AUFRUFER, "utf8");
    // l'adaptateur de la porte, et ce qu'il lit
    expect(a).toContain('"dokumentAblage.nachfuehren": async (eingabe, ctx) => {');
    expect(a).toContain("akte = `AKTE-2026-VT2609-B${code}`;");
    expect(a).toContain('const prosa = ["ansicht", "umfang", "tag", "kontrolleDatum", "geste"];');
    // et la seule chose que le résolveur sait lire est une phrase entre chevrons
    expect(a).toContain("const BESCHREIBUNG = /^\\s*[<{][^>}]{3,}[>}]\\s*$/;");
    const BESCHREIBUNG = /^\s*[<{][^>}]{3,}[>}]\s*$/;
    expect(BESCHREIBUNG.test(GESTE.ansicht)).toBe(false);
    expect(BESCHREIBUNG.test("{id de la Fahrgemeinschaft B06}")).toBe(true);
    // la recette, telle qu'elle est : un clic d'écran, et pas une clef de dossier
    const d = JSON.parse(readFileSync(DREHBUCH, "utf8"));
    const miens = d.gesten.filter((x) => x.id === "2026-12-11|einsatzleiter|kontrollbogen-vorbereiten|B03#woche3");
    expect(miens.length).toBe(1);
    const g = miens[0];
    expect(g.rezept.schritte).toEqual([{ klick: "kontrolle.vorbereiten" }]);
    expect(Object.keys(g.eingabe)).toEqual(["ansicht", "vorlage", "umfang", "tag", "kontrolleDatum"]);
    expect(g.kontrollen).toContain("IDEMPOTENCE");
    // LE GESTE FRÈRE, MIROIR EXACT : la même porte, le MÊME jour, les clefs du
    // dossier présentes — et `vorlage`, elle, absente. La porte refuse donc
    // `kein_feldname` (BEWEIS:8), et ses trois contrôles tombent en
    // NICHT_SPIELBAR. Aucune des deux recettes ne compose l'appel de la porte :
    // chacune décrit son écran, et il leur manque chaque fois l'autre moitié.
    const frere = d.gesten.find((x) => x.id === "2026-12-11|lnb|lnw-nachfuehren|B03-dezember#woche3");
    expect(frere.tor).toBe("dokumentAblage.nachfuehren");
    expect(frere.eingabe.akte).toBe("A9001003");
    expect(frere.eingabe.baustelle).toBe("VT2609-B03 Karlsruhe");
    expect(frere.eingabe.vorlage).toBe(undefined);
  });

  it("④ LA PRODUCTION NOMME TOUJOURS LA CHAÎNE — et la maison écrit cette porte hors du balayage", () => {
    const s = readFileSync(SCHIRME, "utf8");
    // l'hôte du clic : la clef, et un verrou en vol que le banc ne voit pas
    expect(s).toContain("akte: entwurf.akte || (kontrollAkte && kontrollAkte.nummer) || null,");
    expect(s).toContain("baustellen: kontrollKaesten,");
    expect(s).toContain("} finally { kontrollLaeuft.current = false; }");
    const ab = readFileSync(ABLAGE, "utf8");
    // la recherche de chaîne, à sa ligne — ce qui ne change pas ici
    expect(ab).toContain("((nummer && d.akte === nummer) || kaesten.has(d.baustelle))");
    // et le périmètre que la maison s'est écrit
    expect(ab).toContain("HORS DU CHAMP DU GATE SWEEP, comme `nachfuehren` : le balayage n'énumère");
    expect(ab).toContain("que les objets `…Repository`, et `dokumentAblage` n'en est pas un.");
  });
});
