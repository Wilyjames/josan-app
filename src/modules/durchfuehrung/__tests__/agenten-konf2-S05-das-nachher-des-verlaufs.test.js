// ============================================================
//  S05 · KONF2, 2ᵉ PASSE DE CORRECTION (05.09.2026, ~23 h) —
//  « Praesenz-Kontrolle : der Mann, der nicht kam ».
//
//  CE QUI PRÉCÈDE. La confirmation de la voie 2 (docs/AUTOPILOT/
//  SZENARIEN-100-LAUF/2026-09-05-KONF2/S05.confirm.json) a rendu ROUGE :
//   · ligne 3 (cloche `au_eingegangen`) VRAIE à l'écran, au mot près ;
//   · ligne 1 (motif Pflicht + trace) NON LUE — porte documentaire
//     `auch_fehlend`, décision 13 : aucun témoin P-KETTE n'est planifiable,
//     donc aucune ligne P-KETTE n'existe en Präsenz-Kontrolle. Blocage
//     d'INSTRUMENT, pas de code. Rien touché là non plus ici ;
//   · ligne 2 (`korrekturFreigabe` rend `grund || true`) : « kein
//     Bildschirm » — chemin du mois clos.
//
//  La passe de 20 h 34 a rouvert ce chemin : la garde du motif encadre
//  désormais la porte du §5.2 au lieu de la précéder, et la phrase exigée
//  par le §5.2 DEVIENT le motif du dossier (`grund = frei`). Le banc
//  `agenten-konf2-S05-die-tuer-des-abgeschlossenen-monats` le mesure, il
//  reste vert, et rien de ce qu'il tient n'est desserré ici.
//
//  ------------------------------------------------------------------
//  LE DÉFAUT DE CETTE PASSE-CI, NÉ DE CELLE-LÀ.
//
//      LE JOURNAL DISAIT « abwesend » TOUT NU, À LA MINUTE OÙ L'ÉCRAN
//      DISAIT « abwesend · Nachtrag: Krank (AU) ».
//
//  L'appelant compose `vorher`/`nachher` AVANT d'appeler la porte :
//
//      const frei = await korrekturFreigabe(g, { …,
//        vorher : praesenzWortlaut(vorherStatus, vorherGrund),
//        nachher: praesenzWortlaut(s, grund) });   ← `grund` vaut ENCORE ""
//      if (zuMon && typeof frei === "string") grund = frei;   ← trop tard
//
//  Sur un mois clos, `grund` est vide à cette ligne (la boîte du dessus est
//  sautée exprès, §5.2) : `praesenzWortlaut("abwesend", "")` rend
//  « abwesend », et c'est CELA qui partait dans la colonne « nachher » de
//  l'entrée `korrektur_*`. Le champ `grund` de l'entrée, lui, portait bien
//  la phrase — mais un auditeur lit l'AVANT → APRÈS, et l'après mentait par
//  omission. S05 l'interdit en toutes lettres : « le Verlauf doit garder
//  les DEUX états (append-only, garde n158 : avant `unentschuldigt`, après
//  `krank`) ». Le motif est très exactement ce qui distingue l'homme qu'on
//  sanctionne de l'homme qu'on plaint ; l'ôter de l'APRÈS, c'est effacer le
//  fait du scénario dans le seul écran qui a mission de le garder.
//
//  Deux lecteurs du même fait, un seul servi — `state:anwesen` et la ligne
//  de l'écran portaient le motif, le journal non.
//
//  RÉPARÉ À LA PORTE. `praesenzWortlaut`, `praesenzGrundFehler`,
//  `praesenzAktion` ne bougent pas d'un caractère ; la porte accepte que le
//  libellé d'APRÈS soit une FONCTION de la phrase qu'elle vient d'exiger.
//  Le contrat des appelants ne change pas : une chaîne reste une chaîne —
//  c'est le cas des Ist-Zeiten, l'autre appelant, intact.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { praesenzWortlaut, praesenzGrundFehler, praesenzAktion } from "../logic.js";

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const PKX = lies("../components/PraesenzKontrolle.jsx");

/** Le corps de `korrekturFreigabe` seul. */
const PORTE = PKX.slice(PKX.indexOf("const korrekturFreigabe"),
  PKX.indexOf("const personKey"));
/** Le bloc `anwesenSetzen` seul. */
const BLOC = PKX.slice(PKX.indexOf("const anwesenSetzen"),
  PKX.indexOf("const abw = p.real"));

// ------------------------------------------------------------------
//  On rejoue la porte §5.2 ET son appelant, avec les VRAIES fonctions de
//  logic.js. Ce qu'on mesure n'est pas la règle — elle ne change pas —
//  mais le MOMENT où le libellé du journal se compose.
// ------------------------------------------------------------------

/** La porte §5.2, ordre D'AVANT : le libellé arrive tout fait. */
function porteAlt({ zuMon, was, phrase }) {
  if (!zuMon) return { frei: true, journal: null };
  const grund = String(phrase || "").trim();
  if (!grund) return { frei: false, journal: null };          // `pflicht`
  return { frei: grund,
    journal: { vorher: was.vorher, nachher: was.nachher, grund } };
}

/** La porte §5.2, ordre NEUF : le libellé peut être une fonction. */
function porteNeu({ zuMon, was, phrase }) {
  if (!zuMon) return { frei: true, journal: null };
  const grund = String(phrase || "").trim();
  if (!grund) return { frei: false, journal: null };
  const nachher = typeof was.nachher === "function" ? was.nachher(grund) : was.nachher;
  return { frei: grund,
    journal: { vorher: was.vorher, nachher, grund } };
}

/** `anwesenSetzen` complet — l'ordre d'aujourd'hui, la porte au choix. */
function geste(porte, { zuMon, vorherStatus = "", vorherGrund = "", s, phrase = "", altLibelle }) {
  let grund = vorherStatus === s ? vorherGrund : "";
  if (s === "abwesend" && !zuMon) grund = String(phrase || "").trim();
  if (!zuMon) {
    const fehler = praesenzGrundFehler(s, grund);
    if (fehler) return { ecrit: false, refus: fehler, journal: null };
  }
  const aktion = praesenzAktion({ vorherStatus, vorherGrund, status: s, grund });
  if (!aktion) return { ecrit: false, refus: "", journal: null };
  const was = { feld: "anwesenheit",
    vorher: praesenzWortlaut(vorherStatus, vorherGrund),
    // altLibelle = la chaîne figée d'avant ; sinon la fonction de ce soir.
    nachher: altLibelle
      ? praesenzWortlaut(s, grund)
      : (p) => praesenzWortlaut(s, grund || p) };
  const { frei, journal } = porte({ zuMon, was, phrase });
  if (!frei) return { ecrit: false, refus: "abgebrochen", journal: null };
  if (zuMon && typeof frei === "string") grund = frei;
  if (zuMon) {
    const fehler = praesenzGrundFehler(s, grund);
    if (fehler) return { ecrit: false, refus: fehler, journal: null };
  }
  return { ecrit: true, aktion, grund, journal,
    // ce que la ligne de l'écran montre après coup (`anwGrund`)
    zeile: praesenzWortlaut(s, grund) };
}

const PHRASE = "Nachtrag: Krank (AU) — Bescheinigung vom 11.09. nachgereicht";

describe("S05 KONF2·2 ① — l'APRÈS du journal, sur un mois clos", () => {
  it("ORDRE D'AVANT : le dossier disait « abwesend · Krank (AU) », le journal « abwesend »", () => {
    const r = geste(porteAlt, { zuMon: true, vorherStatus: "", s: "abwesend",
      phrase: PHRASE, altLibelle: true });
    // Le geste PASSE (c'est l'acquis de 20 h 34, non desserré) …
    expect(r.ecrit).toBe(true);
    expect(r.grund).toBe(PHRASE);
    // … et la ligne de l'écran porte bien le motif …
    expect(r.zeile).toBe(`abwesend · ${PHRASE}`);
    // … mais l'APRÈS du journal est nu. C'est le défaut, mesuré.
    expect(r.journal.nachher).toBe("abwesend");
    expect(r.journal.nachher).not.toContain("Krank");
    // Le champ `grund` de l'entrée, lui, portait la phrase : d'où l'illusion
    // que la trace était complète. Elle ne l'était pas là où on la lit.
    expect(r.journal.grund).toBe(PHRASE);
  });

  it("ORDRE NEUF : l'APRÈS du journal dit le statut ET son motif, comme la ligne", () => {
    const r = geste(porteNeu, { zuMon: true, vorherStatus: "", s: "abwesend",
      phrase: PHRASE });
    expect(r.ecrit).toBe(true);
    expect(r.journal.nachher).toBe(`abwesend · ${PHRASE}`);
    // Le journal et l'écran disent désormais LA MÊME chose, au caractère.
    expect(r.journal.nachher).toBe(r.zeile);
  });

  it("l'AVANT n'a pas bougé : il garde l'état précédent AVEC son motif", () => {
    // 09:34 du scénario, mais dans un mois clos : « unentschuldigt » → « Krank ».
    const r = geste(porteNeu, { zuMon: true, vorherStatus: "abwesend",
      vorherGrund: "unentschuldigt · nicht erschienen", s: "anwesend",
      phrase: "Nachtrag: war doch da, Meldung des Sakra korrigiert" });
    expect(r.ecrit).toBe(true);
    expect(r.journal.vorher).toBe("abwesend · unentschuldigt · nicht erschienen");
    // append-only : les DEUX états se lisent dans la même ligne.
    expect(r.journal.vorher).not.toBe(r.journal.nachher);
  });

  it("« anwesend » sur un mois clos : le motif §5.2 reste au champ `grund`, pas au statut", () => {
    // `praesenzGrundFehler` n'exige rien de « anwesend » : le libellé d'après
    // reste « anwesend », et la phrase du §5.2 se lit au champ `grund`.
    const r = geste(porteNeu, { zuMon: true, vorherStatus: "abwesend",
      vorherGrund: "unentschuldigt", s: "anwesend", phrase: "Nachtrag: Irrtum" });
    expect(r.ecrit).toBe(true);
    expect(r.journal.nachher).toBe("anwesend · Nachtrag: Irrtum");
    expect(r.zeile).toBe("anwesend · Nachtrag: Irrtum");
    // ET la ligne du dossier ne montre le motif QUE s'il est là — jamais un
    // « anwesend · » orphelin.
    expect(praesenzWortlaut("anwesend", "")).toBe("anwesend");
  });

  it("une correction annulée à la boîte §5.2 n'écrit RIEN — ni journal, ni dossier", () => {
    const r = geste(porteNeu, { zuMon: true, vorherStatus: "", s: "abwesend",
      phrase: "   " });   // `pflicht` refuse le blanc (Bestaetigen.jsx l.46)
    expect(r.ecrit).toBe(false);
    expect(r.journal).toBe(null);
  });
});

describe("S05 KONF2·2 ② — le mois OUVERT n'a pas bougé d'un pouce", () => {
  it("06:02 du scénario : la phrase vient de la boîte du dessus, la porte ne s'allume pas", () => {
    const r = geste(porteNeu, { zuMon: false, vorherStatus: "", s: "abwesend",
      phrase: "unentschuldigt · nicht erschienen" });
    expect(r.ecrit).toBe(true);
    expect(r.grund).toBe("unentschuldigt · nicht erschienen");
    expect(r.aktion).toBe("praesenz_gesetzt");
    // La porte §5.2 rend `true` sans rien demander : AUCUNE ligne
    // `korrektur_*`, et donc la fonction `nachher` n'est jamais appelée.
    expect(r.journal).toBe(null);
    expect(r.zeile).toBe("abwesend · unentschuldigt · nicht erschienen");
  });

  it("09:34 du scénario : la correction reste `praesenz_korrigiert`, avant/après", () => {
    const r = geste(porteNeu, { zuMon: false, vorherStatus: "abwesend",
      vorherGrund: "unentschuldigt · nicht erschienen", s: "abwesend",
      phrase: "Krank (AU)" });
    expect(r.ecrit).toBe(true);
    expect(r.aktion).toBe("praesenz_korrigiert");
    expect(r.grund).toBe("Krank (AU)");
  });

  it("mois ouvert, motif vide : refusé, comme avant — la garde n'est pas desserrée", () => {
    for (const vide of ["", "   ", "\t", "\n \n"]) {
      const r = geste(porteNeu, { zuMon: false, vorherStatus: "", s: "abwesend",
        phrase: vide });
      expect(r.ecrit).toBe(false);
      expect(r.refus).toMatch(/Pflicht/);
    }
  });

  it("un clic sans effet n'écrit rien, mois ouvert comme mois clos", () => {
    const ouvert = geste(porteNeu, { zuMon: false, vorherStatus: "anwesend",
      s: "anwesend" });
    expect(ouvert.ecrit).toBe(false);
    expect(ouvert.journal).toBe(null);
    const clos = geste(porteNeu, { zuMon: true, vorherStatus: "abwesend",
      vorherGrund: "Krank (AU)", s: "abwesend", phrase: "Nachtrag" });
    expect(clos.ecrit).toBe(false);
    expect(clos.journal).toBe(null);   // la porte n'est même pas atteinte
  });
});

describe("S05 KONF2·2 ③ — l'autre appelant de la porte, intact", () => {
  it("les Ist-Zeiten passent encore une CHAÎNE, et la porte la rend telle quelle", () => {
    const was = { feld: "ist_von", vorher: "07:00", nachher: "08:10" };
    const r = porteNeu({ zuMon: true, was, phrase: "Nachtrag: Ist-Zeit korrigiert" });
    expect(r.journal.nachher).toBe("08:10");
    expect(typeof r.journal.nachher).toBe("string");
  });

  it("la porte rend toujours le motif qu'elle exige (ligne 2 du fix du matin)", () => {
    const r = porteNeu({ zuMon: true, was: { nachher: "x" }, phrase: "  Nachtrag  " });
    expect(r.frei).toBe("Nachtrag");          // chaîne non vide = vraie
    expect(Boolean(r.frei)).toBe(true);
    const ouvert = porteNeu({ zuMon: false, was: { nachher: "x" }, phrase: "" });
    expect(ouvert.frei).toBe(true);           // mois ouvert : `true` sec
  });
});

describe("S05 KONF2·2 ④ — l'ordre se lit DANS la source, pas seulement au banc", () => {
  it("la porte résout le libellé d'APRÈS après avoir obtenu le motif", () => {
    const iGrund = PORTE.indexOf("const grund = a.text.trim();");
    const iNach = PORTE.indexOf('const nachher = typeof was.nachher === "function"');
    expect(iGrund).toBeGreaterThan(-1);
    expect(iNach).toBeGreaterThan(-1);
    expect(iNach).toBeGreaterThan(iGrund);
  });

  it("et c'est CE libellé-là qui part au Verlauf, plus `was.nachher`", () => {
    expect(PORTE).toMatch(/akteur: akteur \|\| null, vorher: was\.vorher, nachher,/);
    expect(PORTE).not.toMatch(/nachher: was\.nachher/);
  });

  it("l'appelant `anwesenheit` compose son APRÈS avec la phrase du §5.2", () => {
    expect(BLOC).toMatch(/nachher: \(phrase\) => praesenzWortlaut\(s, grund \|\| phrase\)/);
    // `vorher` reste une chaîne : l'état d'avant est connu, lui.
    expect(BLOC).toMatch(/vorher: praesenzWortlaut\(vorherStatus, vorherGrund\)/);
  });

  it("l'appelant `ist_` n'a pas été touché : chaînes des deux côtés", () => {
    expect(PKX).toMatch(/&& !\(frei = await korrekturFreigabe\(g, \{ feld: "ist_" \+ feld/);   // 27.10.2026 : toujours lu en booléen — la phrase est gardée pour la porte (ist-eine-regel-drei-schirme)
    expect(PKX).toMatch(/vorher: alt \|\| "—", nachher: wert \|\| "—"/);
  });

  it("les acquis de 20 h 34 tiennent : la garde encadre la porte, le motif devient le motif", () => {
    expect(BLOC).toMatch(/if \(!zuMon\) \{\n\s*const fehler = praesenzGrundFehler\(s, grund\);/);
    expect(BLOC).toMatch(/if \(zuMon && typeof frei === "string"\) grund = frei;/);
    expect(BLOC).toMatch(/if \(zuMon\) \{\n\s*const fehler = praesenzGrundFehler\(s, grund\);/);
    expect(PORTE).toMatch(/return grund \|\| true;/);
    expect(PORTE).toMatch(/if \(!imAbschluss\(g\)\) return true;/);
  });

  it("la RÈGLE n'a pas bougé — les trois fonctions pures sont celles du matin", () => {
    expect(praesenzWortlaut("abwesend", "Krank (AU)")).toBe("abwesend · Krank (AU)");
    expect(praesenzWortlaut("abwesend", "")).toBe("abwesend");
    expect(praesenzWortlaut("", "Krank")).toBe("—");
    expect(praesenzGrundFehler("abwesend", "")).toMatch(/Pflicht/);
    expect(praesenzGrundFehler("anwesend", "")).toBe("");
    expect(praesenzAktion({ vorherStatus: "", status: "abwesend", grund: "x" }))
      .toBe("praesenz_gesetzt");
    expect(praesenzAktion({ vorherStatus: "abwesend", vorherGrund: "a",
      status: "abwesend", grund: "b" })).toBe("praesenz_korrigiert");
    expect(praesenzAktion({ vorherStatus: "abwesend", vorherGrund: "a",
      status: "abwesend", grund: "a" })).toBe("");
  });

  it("une seule ligne de Verlauf sur un mois clos — pas deux pour un fait", () => {
    // La ligne `praesenz_gesetzt`/`praesenz_korrigiert` d'`anwesenSetzen`
    // reste sous `if (!zuMon)` : sur un mois clos, `korrektur_*` est seule.
    expect(BLOC).toMatch(/if \(!zuMon\) \{\n\s*logEreignis\(\{ domaene: "durchfuehrung", aktion,/);
    // …et une seule émission dans tout le bloc.
    expect(BLOC.split("logEreignis(").length - 1).toBe(1);
  });
});
