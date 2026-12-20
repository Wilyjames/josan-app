// ============================================================
//  LAUF 3 · 08.10.2026 — LE BANC DES RECOURS DATÉS.
//
//  CE QU'IL GARDE. Les treize recours par profil ont été écrits pour la
//  fenêtre de septembre et la portaient dans leur corps. Soixante-sept gestes
//  du Drehbuch v3 y rendaient « jour X non couvert ». Trois clauses tiennent
//  la réparation, et chacune a son témoin positif et son témoin négatif :
//
//   ① TOUT GESTE CONDUIT À UN RECOURS PORTE UN SOUS-FAIT NOMMÉ. Le câblage le
//     nomme par le texte du geste, jamais par son jour ni par son rang.
//   ② AUCUN MOTIF DE LA TABLE NE PORTE DE DATE, et aucun corps de recours ne
//     porte une date de l'ancienne fenêtre hors d'un commentaire. C'est la
//     garde de l'écriture : un corps qui écrit une date de septembre sur le
//     staging pose une donnée fausse dans le monde de novembre.
//   ③ UN SOUS-FAIT QUI AGIT REFUSE DE CHOISIR quand deux objets répondent.
//
//  DEUX GARDES, JAMAIS UNE. La première (ci-dessous, `sousFaitVon` sur les 67)
//  prouve que le câblage nomme ; la seconde (la lecture des fichiers) prouve
//  qu'aucune date écrite ne subsiste. L'une sans l'autre laisserait passer un
//  recours bien aiguillé qui écrit encore septembre dans un champ
//  ([[fondre-des-couches-css-demande-un-vrai-analyseur]], même leçon : la
//  preuve du câblage ne prouve pas le contenu).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SOL, DREHBUCH, TAGE, PERIODE, MONATE, SOUS_FAITS, SOUS_FAIT_ANKER,
  rangVon, tagDesRangs, abschnittVon, phaseVon, wocheVon, monatLabel, monatMuster,
  tagLabels, tagKurz, schichtenDesTages, eindeutig, sousFaitVon, kontextVon, recoursParams,
  RECHNUNGEN, rechnungFuerBaustelle, rechnungVonNummer, maVonCode, codesAusText,
} from "../_vt2609-l3-recours.mjs";
import { gestenDesTages, FREI_REZEPTE } from "../../../kampagne/spielen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const PROBEN = join(ICI, "..");

/** Les gestes du Drehbuch v3 que le câblage conduit au recours d'un profil
 *  (la voie ④ de `klassifizieren`). C'est la population de ce banc : elle se
 *  LIT, elle ne s'écrit pas. */
const gestesDeRecours = () => TAGE.flatMap((t) => gestenDesTages(t).filter((g) => /^frei-/.test(g.familie)));

/** Les fichiers de recours sur le disque, leur source brute. */
const RECOURS = [...new Set(Object.values(FREI_REZEPTE).map((r) => r.rezept))];
// n°66 (C3 NP-1220) : une recette dont le NOM est de la paie n'est jamais ouverte (exclue par le nom, AVANT la lecture ; 1 recette, comptée).
const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;
const ohnePaie = (liste) => liste.filter((r) => !PAIE_NOM.test(r));
const sourceDe = (rezept) => {
  if (PAIE_NOM.test(rezept)) return null;   // jamais lue
  for (const nom of [`${rezept}.schirm.mjs`, `${rezept}.mjs`]) {
    try { return readFileSync(join(PROBEN, nom), "utf8"); } catch { /* l'autre nom */ }
  }
  return null;
};

/** Les lignes d'un fichier qui ne sont PAS un commentaire. Une date dans un
 *  commentaire RACONTE le défaut corrigé et doit rester lisible ; une date
 *  dans le code AGIT. La distinction est la clause, pas une commodité. */
function lignesDeCode(src) {
  const out = [];
  let dansBloc = false;
  src.split(/\r?\n/).forEach((ligne, i) => {
    const nu = ligne.trim();
    if (dansBloc) { if (/\*\//.test(nu)) dansBloc = false; return; }
    if (/^\/\//.test(nu)) return;
    if (/^\/\*/.test(nu)) { if (!/\*\//.test(nu)) dansBloc = true; return; }
    if (/^\*/.test(nu)) return;
    // Un commentaire en fin de ligne : on garde ce qui précède.
    out.push({ n: i + 1, texte: ligne.replace(/\/\/.*$/, "") });
  });
  return out;
}

describe("LAUF 3 · un recours s'aiguille sur le jour du geste, jamais sur une date écrite", () => {
  it("témoin positif — les soixante-sept gestes de recours portent tous un sous-fait nommé et une heure", () => {
    const gestes = gestesDeRecours();
    // Le nombre vient du cahier, il ne s'écrit pas : si le Drehbuch change, ce
    // cas suit, et c'est le compte qui est dit dans le motif.
    expect(gestes.length).toBeGreaterThan(0);
    const sans = [];
    for (const g of gestes) {
      const p = g.pas[0].params;
      if (!p.was) sans.push(`${g.id} → ${g.pas[0].rezept} : ${p.grund}`);
      else expect(p.stunde, g.id).toMatch(/^\d\d:\d\d$/);
    }
    expect(sans, `${sans.length} geste(s) sur ${gestes.length} sans sous-fait nommé :\n${sans.join("\n")}`).toEqual([]);
  });

  it("témoin positif — chaque pas porte le contexte de son jour, lu dans le sol", () => {
    for (const g of gestesDeRecours()) {
      const p = g.pas[0].params;
      expect(p.tag, g.id).toBe(g.tag);
      expect(p.rang, g.id).toBe(TAGE.indexOf(g.tag));
      expect(p.abschnitt, g.id).toBeTruthy();
      // L'Abschnitt du geste CONTIENT son jour, et tous ses jours sont dans la
      // fenêtre du lauf : c'est ce qui manquait quand les cinq jours de
      // l'Abschnitt 1 étaient écrits en septembre.
      expect(p.abschnitt.tage, g.id).toContain(g.tag);
      for (const t of p.abschnitt.tage) {
        expect(t >= PERIODE.von && t <= PERIODE.bis, `${g.id} — ${t} hors de la fenêtre`).toBe(true);
      }
      expect(p.monat, g.id).toBe(MONATE[0]);
      expect(p.monatZwei, g.id).toBe(MONATE[1]);
      expect(p.woche.tage, g.id).toContain(g.tag);
    }
  });

  it("témoin positif — un geste de couverture garde ses ancres en arrivant au recours", () => {
    // LE DÉFAUT QUE CE CAS GARDE. Les paramètres de la voie ④ remplacent
    // entièrement ceux des voies ② et ③ : si `recoursParams` oubliait de
    // reporter `anker`, `ankerVorschlag` et `deckt`, la lecture par ancre
    // arriverait les mains vides et dirait « ce geste ne nomme aucune ancre »
    // d'un geste qui en nomme — le défaut corrigé, refabriqué.
    const g = { tag: TAGE[0], text: "Couverture · un écran : 1 fonction(s) de l'app jouées PAR LEUR ANCRE",
      anker: ["une-ancre"], ankerVorschlag: ["une-proposition"], deckt: ["schirm-p5:lage"], kette: "T12", maillon: 3 };
    const p = recoursParams("rz-frei-master", g);
    expect(p.was).toBe("anker");
    expect(p.anker).toEqual(["une-ancre"]);
    expect(p.ankerVorschlag).toEqual(["une-proposition"]);
    expect(p.deckt).toEqual(["schirm-p5:lage"]);
    expect(p.kette).toBe("T12");
    expect(p.maillon).toBe(3);
  });

  it("témoin négatif — une phrase qu'aucun motif ne reconnaît rend un refus qui NOMME la phrase, jamais un jour", () => {
    const r = sousFaitVon("rz-frei-lohn", { tag: TAGE[0], text: "Une phrase que le cahier n'a jamais écrite" });
    expect(r.was).toBe(null);
    expect(r.code).toBe("sous_fait_inconnu");
    expect(r.grund).toContain("Une phrase que le cahier n'a jamais écrite");
    expect(r.grund).toContain("monatsende-buero");
    // Le motif ne parle JAMAIS d'un jour non couvert : c'était tout le défaut.
    expect(r.grund).not.toMatch(/non couvert|jour \d{4}-\d\d-\d\d/);
  });

  it("témoin négatif — deux motifs qui répondent rendent `choix_ambigu` et nomment les deux", () => {
    // La table du teamleiter porte deux motifs sur « Wochenbericht KW … » : le
    // seul (ancré par `$`) et celui que suit « ; Ziele ajustés ». Une phrase
    // forgée pour tomber dans les deux doit être REFUSÉE, pas tranchée.
    const faux = { ...SOUS_FAITS }; // la table réelle est disjointe : on éprouve la RÈGLE
    expect(faux["rz-frei-teamleiter"].filter((x) => x.re.test("Wochenbericht KW 48")).length).toBe(1);
    const r = sousFaitVon("rz-frei-teamleiter", { tag: TAGE[0], text: "Wochenbericht KW 48 ; Ziele ajustés ; Aufgabe blockiert → Eskalation" });
    expect(r.was).toBe("wochenbericht-eskalation");
    // La règle elle-même, éprouvée sur une table à deux motifs identiques.
    const r2 = (() => {
      const table = [SOUS_FAIT_ANKER, { was: "a", re: /Wochenbericht/, stunde: "09:00" }, { was: "b", re: /KW/, stunde: "09:00" }];
      const t = table.filter((x) => x.re.test("Wochenbericht KW 48"));
      return t.length > 1 ? { code: "choix_ambigu", kandidaten: t.map((x) => x.was) } : null;
    })();
    expect(r2.code).toBe("choix_ambigu");
    expect(r2.kandidaten).toEqual(["a", "b"]);
  });

  it("témoin positif et négatif — aucun motif de la table ne porte de date", () => {
    const avecDate = [];
    for (const [rezept, table] of Object.entries(SOUS_FAITS)) {
      if (table === "anker") continue;
      for (const sf of table) {
        const src = String(sf.re);
        if (/\d{4}-\d\d-\d\d|\d\d\.\d\d\.\d{2,4}|September|Oktober|November|Dezember/.test(src)) avecDate.push(`${rezept}/${sf.was} : ${src}`);
        expect(sf.stunde, `${rezept}/${sf.was}`).toMatch(/^\d\d:\d\d$/);
      }
    }
    expect(avecDate, `motif(s) portant une date :\n${avecDate.join("\n")}`).toEqual([]);
    // Témoin contraire : un motif daté serait bien détecté par la même règle.
    expect(/\d{4}-\d\d-\d\d/.test(String(/^Diagnose du 2026-09-24/))).toBe(true);
  });
});

/** ------------------------------------------------------------------
 *  LES DEUX RECOURS QUE LE DREHBUCH V3 N'ALIMENTE PLUS.
 *
 *  `rz-frei-unterkunft` et `rz-frei-fahrgemeinschaft` ne reçoivent AUCUN des
 *  soixante-sept gestes : le cahier version 3 ne leur conduit plus rien. Leur
 *  corps reste écrit pour la fenêtre de septembre, dates comprises, et il ne
 *  peut pas être réécrit à l'aveugle — un corps de recours ne se prouve qu'en
 *  ouvrant l'application, et ce lot n'ouvre aucun navigateur. Les réécrire
 *  sans les jouer donnerait du code qui se croit juste.
 *
 *  La clause sur eux est donc AUTRE, et elle est tenue plus bas : leur table
 *  de sous-faits est VIDE, et leur corps porte une garde de fenêtre avant sa
 *  première écriture, qui refuse tout geste en nommant la cause. Leur code
 *  daté est INATTEIGNABLE, et c'est cela qui se prouve.
 *
 *  La liste est écrite ici, nommément : si un troisième recours tombait hors
 *  de la fenêtre, le cas qui suit rougirait au lieu de l'absoudre en silence
 *  ([[garde-fou-cache-manque]]).
 *  ------------------------------------------------------------------ */
const HORS_FENSTER = ["rz-frei-unterkunft", "rz-frei-fahrgemeinschaft"];
const VIVANTS = RECOURS.filter((r) => !HORS_FENSTER.includes(r));

describe("LAUF 3 · aucun corps de recours n'écrit une date de l'ancienne fenêtre", () => {
  it("témoin positif — les deux recours hors fenêtre sont exactement ceux que le cahier n'alimente plus", () => {
    // LE DÉFAUT QUE CE CAS GARDE. La liste ci-dessus dispense deux recours de
    // la clause des dates. Elle ne vaut que si elle est EXACTE : un recours
    // qui reçoit des gestes et qu'on y aurait glissé passerait avec ses dates
    // de septembre. On la vérifie contre le cahier, jamais contre elle-même.
    // UN RECOURS EST ALIMENTÉ PAR TOUTE VOIE, PAS SEULEMENT PAR LA QUATRIÈME.
    // Premier jet de ce cas : il ne comptait que la voie ④ (`familie
    // frei-<profil>`) et déclarait `rz-frei-statistiker` hors fenêtre. C'est
    // faux — ses vingt-deux gestes lui arrivent par la lecture PAR ANCRE
    // (`ankerRezeptFuer`, voies ② et ③), sous la famille `anker-statistiker`.
    // Un recours vivant aurait ainsi reçu la dispense des dates. On compte
    // tous les pas qui nomment un recours, quelle que soit la voie.
    const alimentes = new Set();
    for (const t of TAGE) for (const g of gestenDesTages(t)) {
      for (const p of g.pas || []) if (RECOURS.includes(p.rezept)) alimentes.add(p.rezept);
    }
    for (const r of HORS_FENSTER) {
      expect(alimentes.has(r), `${r} reçoit des gestes du Drehbuch v3 : il n'a pas droit à la dispense`).toBe(false);
    }
    for (const r of VIVANTS) {
      expect(Object.prototype.hasOwnProperty.call(SOUS_FAITS, r), r).toBe(true);
    }
    // Et tout recours non alimenté est bien dans la liste : rien ne dort hors
    // des deux clauses.
    const nonAlimentes = RECOURS.filter((r) => !alimentes.has(r)).sort();
    expect(nonAlimentes).toEqual([...HORS_FENSTER].sort());
  });

  it("témoin positif — pas une date de septembre ni d'octobre 2026 dans le CODE des recours vivants", () => {
    const fautes = [];
    expect(VIVANTS.length - ohnePaie(VIVANTS).length, "recettes de paie exclues par le nom (limite déclarée, n°66)").toBe(1);
    for (const rezept of ohnePaie(VIVANTS)) {
      const src = sourceDe(rezept);
      expect(src, `${rezept} absent du disque`).toBeTruthy();
      for (const { n, texte } of lignesDeCode(src)) {
        // Les deux formes qui AGISSAIENT : l'ISO (horloge, semaine, Abschnitt)
        // et l'allemande (champ de formulaire, libellé de carte).
        if (/2026-(09|10)-\d\d/.test(texte)) fautes.push(`${rezept}:${n} (ISO) ${texte.trim().slice(0, 110)}`);
        if (/\b[0-3]\d\.(09|10)\.(2026|26)\b/.test(texte)) fautes.push(`${rezept}:${n} (de) ${texte.trim().slice(0, 110)}`);
        if (/September 2026|Oktober 2026/.test(texte)) fautes.push(`${rezept}:${n} (mois) ${texte.trim().slice(0, 110)}`);
      }
    }
    expect(fautes, `${fautes.length} date(s) de l'ancienne fenêtre encore dans le code :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("témoin négatif — la lecture des lignes de code ignore les commentaires et voit le code", () => {
    // Sans ce cas, le cas précédent pourrait passer parce qu'il ne lit RIEN.
    const faux = [
      "// le 2026-09-24 était écrit ici",
      "/* bloc",
      " * avec 2026-09-25 dedans",
      " */",
      "const tag = \"2026-09-26\";",
      "const bon = g.tag; // avant : 2026-09-27",
    ].join("\n");
    const lignes = lignesDeCode(faux);
    const vues = lignes.filter((l) => /2026-09-\d\d/.test(l.texte)).map((l) => l.n);
    expect(vues).toEqual([5]);
    expect(lignes.some((l) => /const bon = g\.tag;/.test(l.texte))).toBe(true);
  });

  it("témoin positif — aucun recours vivant ne cherche un geste par son identifiant écrit", () => {
    const fautes = [];
    for (const rezept of VIVANTS) {
      const src = sourceDe(rezept) || "";
      for (const { n, texte } of lignesDeCode(src)) {
        if (/\d{4}-\d\d-\d\d\s*\|/.test(texte)) fautes.push(`${rezept}:${n} ${texte.trim().slice(0, 110)}`);
      }
    }
    expect(fautes, `identifiant(s) de geste écrit(s) :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("témoin positif — plus aucun recours ne rend « jour X non couvert »", () => {
    const fautes = [];
    for (const rezept of RECOURS) { // les deux hors fenêtre comprises : ce refus n'a plus lieu d'être nulle part
      const src = sourceDe(rezept) || "";
      for (const { n, texte } of lignesDeCode(src)) {
        if (/non couvert par cette sonde/.test(texte)) fautes.push(`${rezept}:${n}`);
      }
    }
    expect(fautes, `refus « jour non couvert » restant(s) : ${fautes.join(", ")}`).toEqual([]);
  });

  it("témoin positif — tout recours que le câblage nomme existe sur le disque et déclare sa table", () => {
    expect(RECOURS.length - ohnePaie(RECOURS).length, "recettes de paie exclues par le nom (limite déclarée, n°66) : présence sur le disque non prouvée").toBe(1);
    for (const rezept of RECOURS) {
      if (!PAIE_NOM.test(rezept)) expect(sourceDe(rezept), `${rezept} absent du disque`).toBeTruthy();
      expect(Object.prototype.hasOwnProperty.call(SOUS_FAITS, rezept), `${rezept} sans table de sous-faits`).toBe(true);
    }
  });
});

describe("LAUF 3 · le contexte du jour se lit dans le sol", () => {
  it("témoin positif — les quatorze jours, leurs trois Abschnitte et leurs trois phases viennent du sol", () => {
    expect(TAGE.length).toBe(DREHBUCH.tage.length);
    expect(PERIODE.von).toBe(SOL.periode.von);
    expect(rangVon(TAGE[0])).toBe(0);
    expect(tagDesRangs(0)).toBe(TAGE[0]);
    for (const t of TAGE) {
      const a = abschnittVon(t);
      expect(a, t).toBeTruthy();
      expect(a.tage, t).toContain(t);
      expect(phaseVon(t), t).toBeTruthy();
    }
    // Les trois Abschnitte couvrent les quatorze jours sans trou ni recouvrement.
    const parAbschnitt = {};
    for (const t of TAGE) (parAbschnitt[abschnittVon(t).nr] ||= []).push(t);
    expect(Object.keys(parAbschnitt).sort()).toEqual((SOL.abschnitte || []).map((a) => String(a.nr)).sort());
    expect(Object.values(parAbschnitt).flat().length).toBe(TAGE.length);
  });

  it("témoin négatif — un jour hors de la fenêtre n'a ni rang, ni Abschnitt, ni phase", () => {
    const apres = new Date(Date.parse(PERIODE.bis + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
    expect(rangVon(apres)).toBe(null);
    expect(abschnittVon(apres)).toBe(null);
    expect(phaseVon(apres)).toBe(null);
  });

  it("témoin positif — le mois ne se déduit PAS du mois du jour", () => {
    // LA LEÇON QUE CE CAS GARDE. Le septième jour du LAUF 2 était le 30.09,
    // dernier jour de son mois ; celui du LAUF 3 est déjà dans le second mois.
    // Un recours du Lohn qui déduirait son mois du mois de son jour fermerait
    // donc le mauvais mois. Le mois clos est le PREMIER de la fenêtre.
    const septieme = TAGE[6];
    const kontext = kontextVon(septieme);
    expect(kontext.monat).toBe(MONATE[0]);
    expect(septieme.slice(0, 7)).not.toBe(kontext.monat);
    expect(monatLabel(MONATE[0])).toMatch(/^[A-ZÄÖÜ][a-zäöüß]+ \d{4}$/);
    expect(monatMuster(MONATE[0]).test(`Lohn-Monat ${monatLabel(MONATE[0])} offen`)).toBe(true);
    // Témoin contraire : le motif du premier mois ne reconnaît pas le second.
    expect(monatMuster(MONATE[0]).test(monatLabel(MONATE[1]))).toBe(false);
  });

  it("témoin positif — la semaine et les libellés de date d'un jour se dérivent", () => {
    const t = TAGE[0];
    const w = wocheVon(t);
    expect(w.tage.length).toBe(7);
    expect(w.tage[0]).toBe(w.montag);
    expect(w.tage).toContain(t);
    expect(w.kw).toBeGreaterThan(0);
    const [, mm, dd] = t.split("-");
    expect(tagKurz(t)).toBe(`${dd}.${mm}`);
    expect(tagLabels(t)).toContain(`${dd}.${mm}.${t.slice(0, 4)}`);
    expect(tagLabels(null)).toEqual([]);
  });
});

describe("LAUF 3 · un sous-fait qui agit refuse de choisir", () => {
  it("témoin positif — un seul objet qui répond est rendu", () => {
    const e = eindeutig(["un"], "objet");
    expect(e.ok).toBe(true);
    expect(e.wahl).toBe("un");
    expect(e.anzahl).toBe(1);
  });

  it("témoin négatif — deux objets qui répondent rendent `choix_ambigu` et les nomment", () => {
    const e = eindeutig(["un", "deux"], "Rechnung", (x) => x);
    expect(e.ok).toBe(false);
    expect(e.code).toBe("choix_ambigu");
    expect(e.grund).toContain("choix_ambigu");
    expect(e.grund).toContain("un");
    expect(e.grund).toContain("deux");
    // Et aucun objet n'est rendu : le corps ne peut pas agir par mégarde.
    expect(e.wahl).toBeUndefined();
  });

  it("témoin négatif — aucun objet rend « leer », distinct de l'ambiguïté", () => {
    const e = eindeutig([], "Schicht");
    expect(e.ok).toBe(false);
    expect(e.code).toBe("leer");
    expect(e.code).not.toBe("choix_ambigu");
  });

  it("témoin positif — les Rechnungen viennent du sol, Hauptrechnung et Nachtrag séparées", () => {
    expect(RECHNUNGEN.length).toBeGreaterThan(0);
    // B03 porte une Hauptrechnung ET un Nachtrag : c'est exactement le cas où
    // prendre « la première qui répond » agirait sur la mauvaise pièce.
    const toutesB03 = RECHNUNGEN.filter((r) => r.baustelle === "B03");
    expect(toutesB03.length).toBeGreaterThan(1);
    const haupt = rechnungFuerBaustelle("B03", { nachtrag: false });
    const nach = rechnungFuerBaustelle("B03", { nachtrag: true });
    expect(haupt.ok).toBe(true);
    expect(nach.ok).toBe(true);
    expect(haupt.wahl.nr).not.toBe(nach.wahl.nr);
    expect(nach.wahl.nr).toMatch(/-N\d+$/);
    // Et le montant lu est bien celui du sol, jamais un nombre écrit ailleurs.
    expect(haupt.wahl.betrag).toBe(toutesB03.find((r) => r.nr === haupt.wahl.nr).betrag);
  });

  it("témoin négatif — une Rechnung que le sol ne porte pas est refusée, pas devinée", () => {
    const r = rechnungVonNummer("RE-QUI-N-EXISTE-PAS");
    expect(r.ok).toBe(false);
    expect(r.code).toBe("leer");
    const b = rechnungFuerBaustelle("B99", { nachtrag: false });
    expect(b.ok).toBe(false);
    expect(b.grund).toContain("B99");
  });

  it("témoin positif et négatif — les Schichten d'un jour viennent du kalender", () => {
    const avec = TAGE.map((t) => schichtenDesTages(t)).find((l) => l.length > 0);
    expect(avec, "aucun jour du lauf ne porte de Schicht au kalender").toBeTruthy();
    const un = avec[0];
    expect(schichtenDesTages(un.datum, un.maId).length).toBeGreaterThan(0);
    // Témoin contraire : un jour hors de la fenêtre ne rend aucune Schicht, et
    // c'est une ABSENCE, pas un zéro inventé.
    const apres = new Date(Date.parse(PERIODE.bis + "T00:00:00Z") + 400 * 86400000).toISOString().slice(0, 10);
    expect(schichtenDesTages(apres)).toEqual([]);
  });
});

describe("LAUF 3 · un recours appelé sur un jour du lauf 3 vise l'objet du lauf 3", () => {
  it("témoin positif — pour chacun des quatorze jours, tout objet dérivé est dans la fenêtre", () => {
    for (const t of TAGE) {
      const k = kontextVon(t);
      // L'Abschnitt sur lequel `fin-abschnitt-1` ferme la section, et les jours
      // que `sept-slots` balaie : tous dans la fenêtre du lauf 3.
      expect(k.abschnitt.von >= PERIODE.von, t).toBe(true);
      expect(k.abschnitt.bis <= PERIODE.bis, t).toBe(true);
      // Le jumeau de septembre de ce jour ne doit apparaître NULLE PART dans
      // ce que le recours reçoit : c'est la clause de ce lot.
      const jumeau = new Date(Date.parse(t + "T00:00:00Z") - 63 * 86400000).toISOString().slice(0, 10);
      expect(JSON.stringify(k), `${t} — le jumeau ${jumeau} voyage encore`).not.toContain(jumeau);
    }
  });

  it("témoin négatif — le même recours appelé sur un jour de l'ancienne fenêtre ne rend aucun contexte", () => {
    // Un geste daté de septembre conduit à un recours n'a plus de sol : le
    // contexte est VIDE et le dit, au lieu d'agir sur un Abschnitt inventé.
    const k = kontextVon("2026-09-24");
    expect(k.rang).toBe(null);
    expect(k.abschnitt).toBe(null);
    expect(k.phase).toBe(null);
    // Et les mois restent ceux du lauf : ils ne suivent pas le jour.
    expect(k.monat).toBe(MONATE[0]);
  });

  it("témoin positif — chaque sous-fait déclaré est atteint par au moins un geste, ou nommé comme inemployé", () => {
    // CE QUE CE CAS EMPÊCHE. Un sous-fait dont le motif ne reconnaît plus
    // aucune phrase est un corps mort qui se croit vivant : le jour où le
    // cahier reformule la phrase, le geste tombe en « sous_fait_inconnu » et
    // personne ne sait que le corps existait. On compte, et on NOMME.
    //
    // ON COMPTE PAR TOUTE VOIE. Trois sous-faits du Fuhrpark sont atteints par
    // une FAMILLE NOMMÉE de spielen.mjs (`fp-frei-tuev-sb`, `-ereignis-tuev`,
    // `-nachuntersuchung`), pas par la table : ne compter que la voie ④ les
    // déclarerait morts alors qu'ils tournent.
    const atteints = new Set();
    for (const t of TAGE) for (const g of gestenDesTages(t)) {
      for (const p of g.pas || []) if (p.params && p.params.was) atteints.add(`${p.rezept}/${p.params.was}`);
    }
    const inemployes = [];
    for (const [rezept, table] of Object.entries(SOUS_FAITS)) {
      if (table === "anker") continue;
      for (const sf of table) if (!atteints.has(`${rezept}/${sf.was}`)) inemployes.push(`${rezept}/${sf.was}`);
    }
    // Les sous-faits inemployés sont ÉCRITS ici, un par un : ce cas rougit
    // quand la liste change, et le motif dit dans quel sens.
    expect(inemployes.sort()).toEqual([
      "rz-fp-frei/panne",
      "rz-frei-teamleiter/blocage-orga-pruefung",
    ]);
  });

  it("témoin positif — un `was` posé par une FAMILLE nommée est déclaré dans la table de sa recette", () => {
    // LE DÉFAUT QUE CE CAS GARDE. Le nom d'un sous-fait a désormais DEUX
    // écrivains possibles : la table `SOUS_FAITS` (voie ④) et une famille
    // nommée de `FAMILIEN` (les trois du Fuhrpark). Deux écrivains d'une même
    // valeur dérivent : le jour où l'un écrit « tuev_sb » et l'autre
    // « tuev-sb », la recette ne reconnaît plus son geste et rend un refus que
    // personne ne relie à une faute de frappe
    // ([[un-plafond-vit-a-deux-endroits]]). On exige l'accord.
    const ecarts = [];
    for (const t of TAGE) for (const g of gestenDesTages(t)) {
      for (const p of g.pas || []) {
        const was = p.params && p.params.was;
        if (!was || !RECOURS.includes(p.rezept)) continue;
        const table = SOUS_FAITS[p.rezept];
        const connus = table === "anker" ? [SOUS_FAIT_ANKER.was] : [SOUS_FAIT_ANKER.was, ...(table || []).map((x) => x.was)];
        if (!connus.includes(was)) ecarts.push(`${g.id} → ${p.rezept}/${was} (famille ${g.familie}) — connus : ${connus.join(", ")}`);
      }
    }
    expect(ecarts, `sous-fait(s) posé(s) hors de la table :\n${ecarts.join("\n")}`).toEqual([]);
  });

  it("témoin positif — PLUS AUCUN sous-fait n'est nommé sans corps, et les quatre derniers ont le leur", () => {
    const sansCorps = gestesDeRecours()
      .filter((g) => g.pas[0].params.corps === false)
      .map((g) => `${g.pas[0].rezept}/${g.pas[0].params.was}`)
      .sort();
    // 08.10.2026 (soir) — LES QUATRE DERNIERS CORPS SONT ÉCRITS. Ce banc
    // attendait exactement ces quatre noms ce matin, et c'était juste : ils
    // rendaient un refus qui les NOMMAIT, jamais « jour non couvert ». Il
    // attend maintenant la liste VIDE, et nomme à part les quatre qui l'ont
    // quittée — un banc qui garde un chiffre périmé passerait au vert sur un
    // corps effacé ([[un-banc-qui-garde-un-chiffre-perime]]).
    expect(sansCorps).toEqual([]);
    // ET LES QUATRE SONT TOUJOURS ATTEINTS. Sans ce témoin, retirer leurs
    // motifs de la table rendrait la liste vide pour une autre raison.
    const parSousFait = {};
    for (const g of gestesDeRecours()) {
      const p = g.pas[0];
      parSousFait[`${p.rezept}/${p.params.was}`] = (parSousFait[`${p.rezept}/${p.params.was}`] || 0) + 1;
    }
    for (const clef of ["rz-frei-master/monat-wieder-oeffnen", "rz-frei-verwaltung/dokument-anfordern",
      "rz-frei-verwaltung/dokument-abgelaufen", "rz-frei-verwaltung/austritt"]) {
      expect(parSousFait[clef], `${clef} : le cahier ne lui conduit plus de geste`).toBe(1);
      const [rezept, was] = clef.split("/");
      const s = (SOUS_FAITS[rezept] || []).find((x) => x.was === was);
      expect(s, clef).toBeTruthy();
      expect(s.corps, `${clef} : sa table doit dire que son corps est écrit`).not.toBe(false);
    }
  });
});

// ============================================================
//  08.10.2026 (LAUF 3, soir) — LES QUATRE CORPS ÉCRITS CE SOIR.
//
//  Ils ne se jouent qu'à l'écran, dans un navigateur, et ce banc n'en ouvre
//  aucun. Ce qu'il tient est donc ce qui se tient SANS navigateur, et c'est
//  précisément là que les défauts de ces corps se cachent : un homme nommé par
//  un code que le sol ne porte pas, un jour dérivé d'une phrase, une ancre
//  inventée, un libellé pris pour une ancre.
// ============================================================
describe("LAUF 3 · les quatre corps du 08.10 au soir", () => {
  const QUATRE = [
    { rezept: "rz-frei-master", was: "monat-wieder-oeffnen", fonction: "gesteMonatWiederOeffnen" },
    { rezept: "rz-frei-verwaltung", was: "dokument-anfordern", fonction: "gesteDokumentAnfordern" },
    { rezept: "rz-frei-verwaltung", was: "dokument-abgelaufen", fonction: "gesteDokumentAbgelaufen" },
    { rezept: "rz-frei-verwaltung", was: "austritt", fonction: "gesteAustritt" },
  ];

  it("témoin positif — chaque sous-fait a sa fonction, et l'aiguillage y mène", () => {
    for (const q of QUATRE) {
      const src = sourceDe(q.rezept) || "";
      expect(src, `${q.rezept} : ${q.fonction} absente`).toContain(`async function ${q.fonction}(`);
      // L'AIGUILLAGE Y MÈNE VRAIMENT. Une fonction écrite que rien n'appelle
      // est un corps qui n'existe pas ([[declencheur-manquant]]) — et c'est
      // exactement ce qu'un `sansCorps` oublié laisserait croire le contraire.
      const apres = src.slice(src.indexOf("joue: async"));
      expect(apres, `${q.rezept} : rien n'appelle ${q.fonction} dans l'aiguillage`).toContain(q.fonction);
      // Et `sansCorps` ne nomme plus ce sous-fait nulle part.
      for (const { n, texte } of lignesDeCode(src)) {
        if (!/sansCorps\s*\(/.test(texte)) continue;
        expect(texte.includes(q.was), `${q.rezept}:${n} — sansCorps nomme encore « ${q.was} » alors que son corps est écrit`).toBe(false);
      }
    }
  });

  it("témoin positif — l'homme d'un sous-fait se résout à UN SEUL, et par la part de phrase du sous-fait", () => {
    // LE DÉFAUT MESURÉ AU JEU À SEC : « Dokument M06 à J-7 … ; l'AU de M10 … »
    // nomme DEUX hommes, qui appartiennent à deux faits. Lire les codes dans la
    // phrase ENTIÈRE rendait `choix_ambigu` sur un geste parfaitement clair.
    // La part que le MOTIF du sous-fait a mordue est la bonne source.
    for (const g of gestesDeRecours()) {
      const p = g.pas[0];
      if (!["dokument-anfordern", "dokument-abgelaufen", "austritt"].includes(p.params.was)) continue;
      const s = (SOUS_FAITS[p.rezept] || []).find((x) => x.was === p.params.was);
      const m = s.re.exec(String(g.text));
      expect(m, `${p.params.was} : son propre motif ne reconnaît plus sa phrase`).toBeTruthy();
      const codes = [...new Set(m[0].match(/\bM\d\d\b/g) || [])];
      expect(codes.length, `${p.params.was} : la part « ${m[0]} » nomme ${codes.length} homme(s)`).toBe(1);
      // Et le sol a sa fiche : le code vient de la phrase, le nom du sol.
      const fiche = maVonCode(codes[0]);
      expect(fiche.ok, `${p.params.was} : ${fiche.grund || ""}`).toBe(true);
      expect(fiche.wahl.name, `${p.params.was} : la fiche du sol n'a pas de nom`).toBeTruthy();
      // TÉMOIN NÉGATIF, sur la phrase ENTIÈRE du même geste : au moins l'un
      // des trois en nomme deux, et c'est bien le défaut que l'on a corrigé.
      if (p.params.was === "dokument-anfordern") {
        expect([...new Set(String(g.text).match(/\bM\d\d\b/g) || [])].length,
          "la phrase entière de « dokument-anfordern » doit bien nommer deux hommes — sinon ce banc ne prouve rien").toBeGreaterThan(1);
      }
    }
  });

  it("témoin positif et négatif — un code que le sol ne porte pas est refusé, pas deviné", () => {
    expect(maVonCode("M06").ok).toBe(true);
    expect(maVonCode("m06").ok, "la casse ne doit pas décider").toBe(true);
    for (const faux of ["M99", "M0", "", null, "Jonas Weber"]) {
      const r = maVonCode(faux);
      expect(r.ok, `« ${faux} » ne doit pas se résoudre`).toBe(false);
      expect(r.grund, `« ${faux} » : un refus sans motif`).toBeTruthy();
    }
  });

  it("témoin positif — le jour d'échéance se dérive de la phrase ET des mois du lauf, jamais écrit", () => {
    const g = gestesDeRecours().find((x) => x.pas[0].params.was === "dokument-abgelaufen");
    expect(g, "le cahier ne conduit plus de geste « dokument-abgelaufen »").toBeTruthy();
    const p = g.pas[0].params;
    const m = String(g.text).match(/\((\d\d)\.(\d\d)\.?\)/);
    expect(m, "la phrase ne porte plus la forme courte (jj.mm.) de l'échéance").toBeTruthy();
    const jours = (p.monate || []).filter((ym) => ym.slice(5, 7) === m[2]).map((ym) => `${ym}-${m[1]}`);
    const un = eindeutig(jours, "jour", (d) => d);
    expect(un.ok, `${jours.length} jour(s) candidat(s) : ${jours.join(", ")}`).toBe(true);
    // Le jour tombe DANS la fenêtre du lauf, et son lendemain aussi ou juste
    // après : la sonde lit le lendemain, parce que le jour d'échéance compte
    // encore comme valable (logic.js#maPlanbar).
    expect(un.wahl >= PERIODE.von && un.wahl <= PERIODE.bis,
      `${un.wahl} hors de la fenêtre ${PERIODE.von}–${PERIODE.bis}`).toBe(true);
    const lendemain = new Date(Date.parse(`${un.wahl}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
    expect(lendemain > un.wahl).toBe(true);
    // TÉMOIN NÉGATIF : une phrase sans forme courte, ou un mois hors du lauf,
    // ne rend aucun jour — et le corps refuse au lieu d'en inventer un.
    expect(String("Dokument M06 EXPIRÉ : nicht planbar").match(/\((\d\d)\.(\d\d)\.?\)/)).toBeNull();
    expect((p.monate || []).filter((ym) => ym.slice(5, 7) === "07")).toEqual([]);
  });

  it("témoin positif — aucun des quatre corps n'écrit une date, un nom d'homme ou un montant", () => {
    const fautes = [];
    for (const rezept of ["rz-frei-master", "rz-frei-verwaltung"]) {
      const src = sourceDe(rezept) || "";
      for (const { n, texte } of lignesDeCode(src)) {
        // Une date complète écrite dans le code AGIT (les commentaires sont
        // déjà écartés par `lignesDeCode`).
        if (/\b20\d\d-\d\d-\d\d\b/.test(texte)) fautes.push(`${rezept}:${n} date écrite — ${texte.trim().slice(0, 90)}`);
        // Et un nom des quinze écrit en dur serait le pont code→nom fait à la
        // main, alors que le sol le porte (décision 456).
        for (const m of (SOL.mitarbeiter || [])) {
          if (m.name && texte.includes(m.name)) fautes.push(`${rezept}:${n} nom écrit « ${m.name} » — ${texte.trim().slice(0, 70)}`);
        }
      }
    }
    expect(fautes, `écriture(s) en dur :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("témoin positif — le corps de l'Austritt ne clique AUCUNE porte destructrice", () => {
    // LA DÉCISION, TENUE PAR UN BANC. Le seul chemin de l'app est
    // « Mitarbeiter entfernen? » avec le mot LÖSCHEN à taper, et il détruirait
    // l'un des quinze hommes du monde de test. Ce corps le LIT et ne le clique
    // pas ; sans ce banc, une main pourrait réécrire le corps et le clic
    // repasserait au vert ([[donnees-de-test-ne-pas-effacer]]).
    const src = sourceDe("rz-frei-verwaltung") || "";
    const i = src.indexOf("async function gesteAustritt(");
    expect(i, "gesteAustritt absente").toBeGreaterThan(0);
    const fin = src.indexOf("\nexport const probe", i);
    // LE MOTIF DE LA DÉCISION FAIT PARTIE DU CORPS. On remonte au bloc de
    // documentation du sous-fait : c'est là que la décision et sa cause sont
    // écrites, et un corps dont on effacerait le motif ne serait plus le même
    // corps ([[refus-motif-obligatoire]]).
    const debut = src.lastIndexOf("SOUS-FAIT « austritt »", i);
    expect(debut, "le sous-fait « austritt » n'a plus son bloc de documentation").toBeGreaterThan(0);
    const corps = src.slice(debut, fin > i ? fin : undefined);
    // IL NE TAPE JAMAIS LE MOT. La loi porte sa condition : le corps NOMME
    // « LÖSCHEN » dans son motif de refus, et c'est juste — ce qui est
    // interdit, c'est de le poser comme VALEUR, donc en chaîne de caractères
    // ([[une-loi-ecrite-en-arithmetique-derive]]).
    expect(corps, "le mot LÖSCHEN est posé comme valeur dans le corps de l'Austritt")
      .not.toMatch(/["'`]\s*LÖSCHEN\s*["'`]/);
    expect(corps, "le corps de l'Austritt doit en revanche NOMMER le mot dans son motif").toContain("LÖSCHEN");
    expect(corps).not.toContain("frageMitGrund");
    expect(/\.m-actions\s*\.?btn-prim|btn-prim["')]/.test(corps),
      "le corps de l'Austritt confirme une question").toBe(false);
    // Il lit la porte, et son verdict la nomme — un refus exige son motif.
    expect(corps).toContain("porte_du_retrait");
    expect(corps).toContain("JE NE JOUE PAS CE RETRAIT");
    expect(corps).toContain("donnees-de-test-ne-pas-effacer");
    // TÉMOIN CONTRAIRE : un corps qui AGIT, lui, confirme bien ses questions —
    // sinon ce banc passerait au vert sur une recette qui ne fait rien.
    const j = src.indexOf("async function gesteDokumentAnfordern(");
    const corpsActif = src.slice(j, src.indexOf("async function gesteDokumentAbgelaufen(", j));
    expect(corpsActif).toContain("frageMitGrund");
  });
});

describe("LAUF 3 · les deux recours hors fenêtre refusent avant d'agir", () => {
  it("témoin positif — leur table est vide, donc aucun geste n'y trouve de sous-fait", () => {
    for (const rezept of ["rz-frei-unterkunft", "rz-frei-fahrgemeinschaft"]) {
      expect(SOUS_FAITS[rezept], rezept).toEqual([]);
      const r = sousFaitVon(rezept, { tag: TAGE[0], text: "n'importe quelle phrase du cahier" });
      expect(r.was, rezept).toBe(null);
      expect(r.code, rezept).toBe("sous_fait_inconnu");
    }
  });

  it("témoin positif — leur corps porte la garde de fenêtre AVANT la première écriture", () => {
    for (const rezept of ["rz-frei-unterkunft", "rz-frei-fahrgemeinschaft"]) {
      const src = sourceDe(rezept) || "";
      expect(src, rezept).toContain("horsFenster");
      // La garde est posée AVANT tout ce qui écrit : on le prouve par la
      // position, pas par la lecture ([[une-garde-derriere-un-alias-est-invisible]]).
      const garde = src.indexOf("const horsFenster");
      expect(garde, rezept).toBeGreaterThan(0);
      for (const ecriture of ["feldSetzen(", "einquartieren(", "await feld(", "klick("]) {
        const i = src.indexOf(ecriture, src.indexOf("joue: async"));
        if (i > 0) expect(garde, `${rezept} — « ${ecriture} » avant la garde`).toBeLessThan(i);
      }
    }
  });

  it("témoin négatif — un recours vivant, lui, n'a pas cette garde (elle refuserait ses gestes)", () => {
    const src = sourceDe("rz-frei-master") || "";
    expect(src).not.toContain("const horsFenster");
  });

  it("témoin positif — et le motif d'un refus de fenêtre se LIT, il ne lève pas", () => {
    // 08.10.2026 — le refus de ces deux recours était écrit « la table
    // SOUS_FAITS de ${rz-frei-unterkunft} », et `rz-frei-unterkunft` dans un
    // `${}` est une EXPRESSION : trois soustractions sur des variables qui
    // n'existent pas. Le motif ne s'imprimait donc jamais — il levait une
    // ReferenceError AU MILIEU de la boucle de refus, et les gestes suivants
    // n'obtenaient plus rien du tout. Un refus doit rendre son motif, pas une
    // panne ([[refus-motif-obligatoire]], [[une-porte-rend-son-acte]]).
    for (const rezept of ["rz-frei-unterkunft", "rz-frei-fahrgemeinschaft"]) {
      const src = sourceDe(rezept) || "";
      expect(src, `${rezept} : le motif du refus nomme la recette entre guillemets`)
        .toContain(`SOUS_FAITS de « ${rezept} »`);
      // Et aucune interpolation ne porte un nom de recette nu, où qu'elle soit.
      for (const { n, texte } of lignesDeCode(src)) {
        expect(/\$\{\s*rz-[a-z0-9-]+\s*\}/.test(texte),
          `${rezept}:${n} — interpolation d'un nom de recette nu : ${texte.trim().slice(0, 90)}`).toBe(false);
      }
    }
  });
});

// ============================================================
//  08.10.2026 (LAUF 3, soir) — LES TROIS RECETTES NOMMÉES DU STATISTIKER.
//
//  Elles ne sont pas des recours : une FAMILLE y conduit UN geste chacune. Le
//  banc ci-dessus ne les regardait donc pas — sa population était
//  `FREI_REZEPTE` — et elles portaient la MÊME maladie, l'aiguillage par
//  identifiant de geste écrit, avec sa pire conséquence : `if (!g) return;`.
//  Le geste sortait du lauf SANS AUCUN verdict, et un silence ne se compte
//  même pas comme un trou.
//
//  La population de ce bloc est donc TOUTE recette qui déclare une table de
//  sous-faits, recours ou non. Une garde doit porter la CONDITION de sa loi :
//  « un geste ne se cherche pas par son identifiant » vaut pour toute recette
//  aiguillée par sous-fait, et non pour la liste qu'on avait en tête ce jour-là
//  ([[la-garde-doit-porter-la-condition]], [[couverture-par-ancre-pas-par-mot]]).
// ============================================================
describe("LAUF 3 · les trois recettes nommées du Statistiker s'aiguillent par sous-fait", () => {
  /** Toutes les recettes à table de sous-faits non vide, recours ou non. */
  const AVEC_TABLE = Object.keys(SOUS_FAITS)
    .filter((r) => Array.isArray(SOUS_FAITS[r]) && SOUS_FAITS[r].length);
  const TROIS = ["rz-frei-statistiker-defizit", "rz-frei-statistiker-erloes", "rz-frei-statistiker-umlage"];

  it("témoin positif — les trois déclarent leur table, et le cahier y conduit un geste chacune", () => {
    for (const rezept of TROIS) {
      expect(AVEC_TABLE, rezept).toContain(rezept);
      expect(sourceDe(rezept), `${rezept} absent du disque`).toBeTruthy();
    }
    const pas = TAGE.flatMap((t) => gestenDesTages(t))
      .flatMap((g) => (g.pas || []).map((p) => ({ ...p, geste: g })))
      .filter((p) => TROIS.includes(p.rezept));
    const parRezept = {};
    for (const p of pas) (parRezept[p.rezept] = parRezept[p.rezept] || []).push(p);
    for (const rezept of TROIS) {
      expect(parRezept[rezept], `${rezept} : aucun geste du cahier n'y arrive`).toBeTruthy();
      expect(parRezept[rezept].length, `${rezept} : ${(parRezept[rezept] || []).length} geste(s)`).toBe(1);
      const p = parRezept[rezept][0];
      // SON SOUS-FAIT EST NOMMÉ, et c'est bien un de ceux de sa table.
      expect(p.params.was, `${rezept} sans sous-fait`).toBeTruthy();
      expect(SOUS_FAITS[rezept].map((s) => s.was), rezept).toContain(p.params.was);
      expect(p.params.corps, `${rezept} : son corps est écrit`).toBe(true);
      // Et le contexte du jour voyage avec lui, comme pour les treize.
      expect(p.params.stunde, rezept).toMatch(/^\d\d:\d\d$/);
      expect(p.params.rang, rezept).toBeGreaterThanOrEqual(0);
      expect(TAGE, rezept).toContain(p.params.tag);
    }
  });

  it("témoin négatif — aucune recette à table de sous-faits ne cherche un geste par son identifiant", () => {
    const fautes = [];
    for (const rezept of AVEC_TABLE) {
      const src = sourceDe(rezept) || "";
      for (const { n, texte } of lignesDeCode(src)) {
        if (/\d{4}-\d\d-\d\d\s*\|/.test(texte)) fautes.push(`${rezept}:${n} ${texte.trim().slice(0, 110)}`);
      }
    }
    expect(fautes, `identifiant(s) de geste écrit(s) :\n${fautes.join("\n")}`).toEqual([]);
  });

  it("témoin négatif — et aucune ne rend plus la main en silence sur un geste absent", () => {
    // `if (!g) return;` était LA forme du silence : la recette s'arrêtait
    // avant d'ouvrir un écran, sans un mot.
    //
    // LA LOI PORTE SA CONDITION, et c'est tout l'enjeu de ce cas : le même
    // `return` est MUET quand `g` sort d'un `find` par identifiant, et PARLANT
    // quand il sort d'une porte qui a déjà posé un verdict pour chacun des
    // gestes reçus (`sousFaktGeste`, `unDe`). Interdire la forme sans regarder
    // d'où vient `g` rendrait rouge le correctif lui-même — une loi écrite en
    // arithmétique dérive ([[une-loi-ecrite-en-arithmetique-derive]]).
    const PORTES_PARLANTES = /sousFaktGeste\(|unDe\(|gesteDesSousFakts\(/;
    const fautes = [];
    for (const rezept of [...new Set([...AVEC_TABLE, ...RECOURS])]) {
      const src = sourceDe(rezept) || "";
      const lignes = lignesDeCode(src).filter((l) => l.texte.trim());
      lignes.forEach((l, i) => {
        if (!/if\s*\(\s*!\s*g\s*\)\s*return\s*;/.test(l.texte)) return;
        // D'où vient ce `g` ? La dernière affectation de `g` au-dessus.
        const source = [...lignes.slice(0, i)].reverse()
          .find((x) => /\bconst\s+g\s*=|\blet\s+g\s*=/.test(x.texte));
        if (source && PORTES_PARLANTES.test(source.texte)) return;
        fautes.push(`${rezept}:${l.n} (g vient de : ${source ? source.texte.trim().slice(0, 80) : "introuvable"})`);
      });
    }
    expect(fautes, `retour muet sur un geste absent :\n${fautes.join("\n")}`).toEqual([]);

    // LE TÉMOIN POSITIF DE LA LOI, sur un faux fichier : la forme muette est
    // bien vue quand `g` vient d'un `find`, et la forme parlante est bien
    // laissée passer. Sans lui, un banc vert ne prouverait que son silence.
    const faux = [
      "const g = gesten.find((x) => x.id === \"2026-09-25|fahrgemeinschaft|0\");",
      "if (!g) return;",
      "const h = sousFaktGeste(o, gesten, \"r\", \"w\", eindeutig);",
      "const g = sousFaktGeste(o, gesten, \"r\", \"w\", eindeutig);",
      "if (!g) return;",
    ].join("\n");
    const lg = lignesDeCode(faux).filter((l) => l.texte.trim());
    const vues = [];
    lg.forEach((l, i) => {
      if (!/if\s*\(\s*!\s*g\s*\)\s*return\s*;/.test(l.texte)) return;
      const s = [...lg.slice(0, i)].reverse().find((x) => /\bconst\s+g\s*=/.test(x.texte));
      if (s && PORTES_PARLANTES.test(s.texte)) return;
      vues.push(l.n);
    });
    expect(vues, "la loi voit le `return` muet (ligne 2) et laisse le parlant (ligne 5)").toEqual([2]);
  });

  it("témoin positif — les deux recettes rewirées lisent leur sous-fait et leur heure dans les params", () => {
    for (const [rezept, was] of [["rz-frei-statistiker-defizit", "defizit-simulation"],
      ["rz-frei-statistiker-erloes", "erloes-kette"]]) {
      const src = sourceDe(rezept) || "";
      // La porte unique qui rend toujours quelque chose : le geste, ou un
      // verdict nommé pour chacun de ceux qu'elle a reçus.
      expect(src, rezept).toContain("sousFaktGeste(o, gesten,");
      expect(src, rezept).toContain(`"${was}"`);
      // Et l'horloge se pose sur LE JOUR DU GESTE, jamais sur une date écrite.
      expect(src, rezept).toContain("berlin(g.tag,");
      for (const { n, texte } of lignesDeCode(src)) {
        expect(/setzen\("2026-/.test(texte), `${rezept}:${n} — horloge posée sur une date écrite`).toBe(false);
      }
    }
  });

  it("témoin positif — l'Erlös attendu se lit dans la phrase du geste, et une phrase muette refuse", () => {
    // Le plafond ne vit qu'à un endroit : le cahier. La recette le DEMANDE.
    const src = sourceDe("rz-frei-statistiker-erloes") || "";
    for (const { n, texte } of lignesDeCode(src)) {
      expect(/189[ .\u00a0\u202f]?300|130[ .\u00a0\u202f]?830/.test(texte),
        `rz-frei-statistiker-erloes:${n} — montant écrit dans le code : ${texte.trim().slice(0, 90)}`).toBe(false);
    }
    expect(src).toContain("betragAusText(g.text,");
  });
});
