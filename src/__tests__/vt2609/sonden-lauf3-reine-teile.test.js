// ============================================================
//  VT2609 · LAUF 3 — LES PARTIES PURES DES SONDES MANQUANTES, AU BANC.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7.)
//
//  CE QUE CE BANC JUGE, ET POURQUOI ICI. Trois sondes d'écran sont nées le
//  08.10 : `vt2609-zeiterfassung`, `vt2609-assistent` et la transversale
//  `vt2609-gleich-ueberall`. Une sonde d'écran ne se joue qu'avec un
//  navigateur, et son verdict est alors mêlé à l'état du staging ; mais tout
//  ce qui DÉCIDE en elles est pur et vit à part :
//    · `_vt2609-gleichheit.mjs` — la loi « même nombre partout » ;
//    · `_vt2609-schichten.mjs` — la mise en face d'une ligne d'écran et de
//      SA Schicht du cahier, et les deux verdicts Plan et Ist.
//  Ce sont ces deux modules que ce banc éprouve, chaque fois avec un TÉMOIN
//  POSITIF et un TÉMOIN NÉGATIF : un juge qui ne sait que dire oui ne juge
//  rien.
//
//  IL GARDE AUSSI DEUX CONSTATS DE CODE que les sondes tiennent pour vrais, et
//  qui, s'ils changeaient en silence, rendraient un vert faux :
//    ④ l'onglet Büro porte deux `table.lohn-tbl`, l'une à SEPT colonnes et
//      l'autre à SIX — c'est par ce six que `bueroVentilationLesen` reconnaît
//      la Ventilation, faute d'ancre ;
//    ⑤ le Faktenraum de l'Assistant ne porte AUCUNE famille de question
//      d'argent — c'est le motif écrit du troisième état de `vt2609-assistent`.
//
//  Les deux derniers lisent la SOURCE chez son producteur, jamais une copie.
// ============================================================
import { describe, test, expect } from "vitest";
import { vorKarten } from "../c4-gardes-1223/_kartenVorher1226.js";   // CSS-BUERO 26.12 : lange Listen gleiten am Telefon
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { statusWirkung } from "../../lib/lohn.js";   // revue 11.11 (P083-F5)

import { gleichUeberall, gleichEuro } from
  "../../../scripts/v10/schirm/proben/_vt2609-gleichheit.mjs";
import {
  SCHICHTEN, SOL_DOPPELT, WOCHEN, ABWESENHEITEN,
  plageAus, tagAusDeutsch, minutenAus, nameSchluessel, tripel,
  schichtFuer, istAbwesend, zeilenZuordnen, planUrteil, istUrteil, semaineIso,
} from "../../../scripts/v10/schirm/proben/_vt2609-schichten.mjs";

const quelle = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

// ------------------------------------------------------------
//  ① LA LOI « MÊME NOMBRE PARTOUT ».
// ------------------------------------------------------------
describe("§7 · « même nombre partout » : le juge nomme la paire, pas seulement l'oracle", () => {
  test("témoin POSITIF — deux écrans et l'oracle disent le même euro", () => {
    const u = gleichUeberall({ name: "B04 · Ergebnis", oracle: -1943.72, lesungen: [
      { schirm: "Rentabilität", wert: -1943.72 },
      { schirm: "Wirtschaft", wert: -1943.72 },
    ] });
    expect(u.urteil).toBe("einig");
    expect(u.abweichungen).toBe(0);
    expect(u.paare).toEqual([]);
    expect(u.gegenOrakel).toEqual([]);
  });

  test("témoin NÉGATIF — deux écrans se contredisent MÊME quand l'un dit vrai", () => {
    const u = gleichUeberall({ name: "B04 · Ergebnis", oracle: -1943.72, lesungen: [
      { schirm: "Rentabilität", wert: -1943.72 },   // celui-ci dit vrai
      { schirm: "Wirtschaft", wert: -1943.71 },     // un centime d'écart
    ] });
    expect(u.urteil).toBe("abweichung");
    // La paire est nommée, et l'écran fautif contre l'oracle aussi.
    expect(u.paare).toHaveLength(1);
    expect(u.paare[0].a).toBe("Rentabilität");
    expect(u.paare[0].b).toBe("Wirtschaft");
    expect(u.gegenOrakel.map((g) => g.schirm)).toEqual(["Wirtschaft"]);
    expect(u.satz).toContain("Rentabilität");
    expect(u.satz).toContain("Wirtschaft");
  });

  test("un écran qui contredit l'oracle est un écart, même si les écrans s'accordent entre eux", () => {
    const u = gleichUeberall({ name: "Σ Erlös", oracle: 189300, lesungen: [
      { schirm: "A", wert: 189000 }, { schirm: "B", wert: 189000 },
    ] });
    expect(u.urteil).toBe("abweichung");
    expect(u.paare).toEqual([]);
    expect(u.gegenOrakel).toHaveLength(2);
  });

  test("UN SEUL lecteur n'est ni un vert ni un rouge, et les muets sont nommés", () => {
    const u = gleichUeberall({ name: "B01 · Lohn", oracle: 14800, lesungen: [
      { schirm: "Rentabilität", wert: 14800 },
      { schirm: "Wirtschaft", wert: null },
    ] });
    expect(u.urteil).toBe("ein_leser");
    expect(u.fehlend).toEqual(["Wirtschaft"]);
    expect(u.satz).toContain("Wirtschaft");
  });

  test("aucun lecteur : l'absence se dit, elle ne se compte pas pour zéro", () => {
    const u = gleichUeberall({ name: "Unterkunft", oracle: 6500, lesungen: [
      { schirm: "A", wert: null }, { schirm: "B", wert: null },
    ] });
    expect(u.urteil).toBe("kein_leser");
    expect(u.gelesen).toEqual([]);
  });

  test("sans oracle, les écrans se jugent ENTRE EUX et le juge le dit", () => {
    const einig = gleichUeberall({ name: "x", oracle: null, lesungen: [
      { schirm: "A", wert: 7 }, { schirm: "B", wert: 7 }] });
    expect(einig.urteil).toBe("einig");
    expect(einig.satz).not.toContain("oracle");
    const ecart = gleichUeberall({ name: "x", oracle: null, lesungen: [
      { schirm: "A", wert: 7 }, { schirm: "B", wert: 8 }] });
    expect(ecart.urteil).toBe("abweichung");
    expect(ecart.gegenOrakel).toEqual([]);
  });

  test("le centime fait foi, et un non-nombre n'est pas une lecture", () => {
    expect(gleichEuro(10, 10.004)).toBe(true);
    expect(gleichEuro(10, 10.006)).toBe(false);
    expect(gleichEuro(null, 10)).toBe(false);
    const u = gleichUeberall({ name: "x", oracle: 1, lesungen: [
      { schirm: "A", roh: "—", wert: NaN }, { schirm: "B", wert: 1 }] });
    expect(u.fehlend).toEqual(["A"]);
    expect(u.urteil).toBe("ein_leser");
  });
});

// ------------------------------------------------------------
//  ② LE SOL, ET LA LECTURE D'UNE CELLULE.
// ------------------------------------------------------------
describe("§7 · le sol des Schichten est sain, et ses lectures de cellule", () => {
  test("le cahier ne porte aucun triple (chantier, jour, personne) en double", () => {
    // Le rejeu l'INTERDIT (`wochenBauen` lève « deux Schichten le même jour
    // sur le même chantier ») : la sonde s'appuie dessus, le banc le prouve.
    expect(SOL_DOPPELT).toEqual([]);
    expect(SCHICHTEN.length).toBeGreaterThan(0);
  });

  test("le cahier fait bien travailler des hommes DEUX fois le même jour, sur deux chantiers", () => {
    // C'est le fait qui interdit de relier une ligne par (jour, personne).
    const parJour = new Map();
    for (const s of SCHICHTEN) {
      const k = `${s.maId}|${s.datum}`;
      parJour.set(k, (parJour.get(k) || 0) + 1);
    }
    const doubles = [...parJour.values()].filter((n) => n > 1).length;
    expect(doubles).toBeGreaterThan(0);
  });

  test("les semaines de la fenêtre se dérivent, avec le libellé du sélecteur du plan", () => {
    expect(WOCHEN.length).toBeGreaterThan(0);
    for (const w of WOCHEN) {
      expect(w.libelle).toMatch(/^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/);
      expect(w.tage.length).toBeGreaterThan(0);
      for (const t of w.tage) expect(t >= w.lundiIso && t <= w.dimancheIso).toBe(true);
    }
    // Un lundi reste son propre lundi, un dimanche appartient à SA semaine.
    expect(semaineIso("2026-11-30").lundiIso).toBe("2026-11-30");
    expect(semaineIso("2026-11-29").lundiIso).toBe("2026-11-23");
  });

  test("une date allemande se lit, et tout le reste se lit comme une ABSENCE", () => {
    expect(tagAusDeutsch("26.11.2026")).toBe("2026-11-26");
    expect(tagAusDeutsch("ohne Datum")).toBe(null);
    expect(tagAusDeutsch("")).toBe(null);
    expect(tagAusDeutsch("2026-11-26")).toBe(null);
  });

  test("la plage se lit avec le tiret que l'écran pose, et les trois autres", () => {
    // `plage()` de Zeiterfassung.jsx écrit un tiret DEMI-CADRATIN.
    expect(plageAus("06:00–18:00")).toEqual({ von: "06:00", bis: "18:00" });
    expect(plageAus("06:00-18:00 150 SA")).toEqual({ von: "06:00", bis: "18:00" });
    expect(plageAus("06:00 — 18:00")).toEqual({ von: "06:00", bis: "18:00" });
    expect(plageAus("nicht geplant")).toBe(null);
  });

  test("les minutes viennent du moteur de la paie, pause comprise", () => {
    // 06:00–18:00 = douze heures brutes, et la Pausenregel en retire.
    expect(minutenAus("06:00", "18:00")).toBe(660);
    expect(minutenAus("06:00", "18:00")).toBeLessThan(12 * 60);
  });

  test("un nom se compare sans casse ni blanc double, et jamais sans son accent", () => {
    expect(nameSchluessel("  Jonas   Weber ")).toBe("jonas weber");
    expect(nameSchluessel("Burak Şahin")).not.toBe(nameSchluessel("Burak Sahin"));
  });

  test("le triple retrouve SA Schicht, et une personne sur un autre chantier n'en a pas", () => {
    const s = SCHICHTEN[0];
    expect(schichtFuer(s.baustelle, s.datum, s.person)).toMatchObject({ von: s.von, bis: s.bis });
    const autre = SCHICHTEN.find((x) => x.baustelle !== s.baustelle);
    expect(schichtFuer(autre.baustelle, s.datum, s.person) === null
      || schichtFuer(autre.baustelle, s.datum, s.person).baustelle === autre.baustelle).toBe(true);
    expect(tripel("B", "2026-11-26", "X")).toBe(tripel(" b ", "2026-11-26", "x"));
  });

  test("les absences décidées du cahier se retrouvent par (personne, jour)", () => {
    expect(ABWESENHEITEN.length).toBeGreaterThan(0);
    const a = ABWESENHEITEN.find((x) => x.tage.length);
    expect(istAbwesend(a.person, a.tage[0])).toBe(true);
    expect(istAbwesend(a.person, "2099-01-01")).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LA MISE EN FACE, ET LES DEUX VERDICTS.
// ------------------------------------------------------------
describe("§7 · une ligne de la grille et SA Schicht : lier, ou nommer l'ambiguïté", () => {
  const s = SCHICHTEN[0];
  const ligne = (p = {}) => ({
    baustelle: s.baustelle, tagText: "26.11.2026", person: s.person,
    id: "s:abc|p:" + nameSchluessel(s.person),
    planText: `${s.von}–${s.bis}`, istVon: "", istBis: "", ...p,
  });
  // Le premier jour du cahier, celui de la Schicht témoin.
  const TAG = s.datum;
  const tagTexte = `${TAG.slice(8)}.${TAG.slice(5, 7)}.${TAG.slice(0, 4)}`;

  test("témoin POSITIF — une ligne seule se lie à sa Schicht", () => {
    const z = zeilenZuordnen([ligne({ tagText: tagTexte })]);
    expect(z.gebunden).toBe(1);
    expect(z.zeilen[0].lage).toBe("gebunden");
    expect(z.zeilen[0].schicht.von).toBe(s.von);
    expect(z.zeilen[0].gebundenOhneSid).toBe(false);
  });

  test("témoin NÉGATIF ① — deux lignes au MÊME triple : aucune n'est liée", () => {
    const z = zeilenZuordnen([
      ligne({ tagText: tagTexte, id: "s:a|p:x" }),
      ligne({ tagText: tagTexte, id: "s:b|p:x" }),
    ]);
    expect(z.gebunden).toBe(0);
    expect(z.mehrdeutig).toBe(2);
    expect(z.zeilen[0].grund).toContain("même triple");
  });

  test("témoin NÉGATIF ② — deux lignes au MÊME identifiant", () => {
    const autre = SCHICHTEN.find((x) => x.datum === TAG && x.baustelle !== s.baustelle
      && x.person !== s.person);
    if (!autre) return; // le cahier ne l'offre pas ce jour-là : rien à prouver ici
    const z = zeilenZuordnen([
      ligne({ tagText: tagTexte, id: "s:meme|p:x" }),
      { baustelle: autre.baustelle, tagText: tagTexte, person: autre.person,
        id: "s:meme|p:x", planText: `${autre.von}–${autre.bis}` },
    ]);
    expect(z.mehrdeutig).toBe(2);
    expect(z.zeilen.some((x) => /même identifiant/.test(x.grund))).toBe(true);
  });

  test("témoin NÉGATIF ③ — une date de Kasten illisible rend la ligne ILLISIBLE", () => {
    const z = zeilenZuordnen([ligne({ tagText: "ohne Datum" })]);
    expect(z.unlesbar).toBe(1);
    expect(z.zeilen[0].lage).toBe("unlesbar");
    expect(z.zeilen[0].grund).toContain("ohne Datum");
  });

  test("une ligne hors cahier se distingue d'une ligne d'absence décidée", () => {
    const hors = zeilenZuordnen([ligne({ baustelle: "Chantier qui n'existe pas", tagText: tagTexte })]);
    expect(hors.ohneSol).toBe(1);
    expect(hors.zeilen[0].abwesend).toBe(false);
    const a = ABWESENHEITEN.find((x) => x.tage.length);
    const t = a.tage[0];
    const texte = `${t.slice(8)}.${t.slice(5, 7)}.${t.slice(0, 4)}`;
    const abw = zeilenZuordnen([{ baustelle: "Ohne Baustelle", tagText: texte, person: a.person, id: `t:${t}|p:x` }]);
    expect(abw.zeilen[0].lage).toBe("ohne_sol");
    expect(abw.zeilen[0].abwesend).toBe(true);
  });

  test("une ligne liée dont l'identifiant n'a pas de sid est NOMMÉE", () => {
    const z = zeilenZuordnen([ligne({ tagText: tagTexte, id: `t:${TAG}|p:x` })]);
    expect(z.zeilen[0].lage).toBe("gebunden");
    expect(z.zeilen[0].gebundenOhneSid).toBe(true);
  });

  test("le verdict du Plan : égal, différent, ou NON MESURABLE", () => {
    const z = zeilenZuordnen([ligne({ tagText: tagTexte })]);
    const bon = planUrteil(z.zeilen[0], `${s.von}–${s.bis}`);
    expect(bon.messbar).toBe(true);
    expect(bon.gleich).toBe(true);
    expect(bon.gelesen).toBe(s.planMinuten);
    // Témoin négatif : une heure de fin décalée d'une minute.
    const faux = planUrteil(z.zeilen[0], `${s.von}–${s.bis.replace(/:(\d{2})$/, (m, mm) => ":" + String((+mm + 1) % 60).padStart(2, "0"))}`);
    expect(faux.messbar).toBe(true);
    expect(faux.gleich).toBe(false);
    // Non mesurable : la cellule ne porte aucune plage. Ni vert ni rouge.
    const sans = planUrteil(z.zeilen[0], "nicht geplant");
    expect(sans.messbar).toBe(false);
    expect(sans.gleich).toBe(null);
    expect(sans.soll).toBe(s.planMinuten);
    expect(sans.grund).toContain("nicht geplant");
  });

  test("le verdict de l'Ist : vide n'est pas zéro, et une seule borne se dit", () => {
    expect(istUrteil("", "")).toMatchObject({ erfasst: false, halb: false, minuten: null });
    expect(istUrteil(null, null).minuten).toBe(null);
    expect(istUrteil("06:00", "")).toMatchObject({ erfasst: false, halb: true, minuten: null });
    expect(istUrteil("06:00", "14:40")).toMatchObject({ erfasst: true, halb: false, minuten: minutenAus("06:00", "14:40") });
  });
});

// ------------------------------------------------------------
//  ④ ET ⑤ — LES DEUX CONSTATS DE CODE QUE LES SONDES TIENNENT POUR VRAIS.
// ------------------------------------------------------------
describe("§7 · ce que les sondes lisent dans le code doit rester vrai", () => {
  test("l'onglet Büro porte deux table.lohn-tbl, l'une à 7 colonnes, la Ventilation à 6", () => {
    // `bueroVentilationLesen` reconnaît la Ventilation par SIX colonnes, faute
    // d'ancre (les deux colonnes « (€) » n'ont volontairement pas de data-lbl).
    const src = quelle("../../modules/lohn/components/BueroTab.jsx");
    const tables = vorKarten(src).split('<table className="tbl tbl-karten lohn-tbl">').slice(1);
    expect(tables.length).toBe(2);
    const colonnes = tables.map((t) => (t.slice(0, t.indexOf("</thead>")).match(/<th\b/g) || []).length);
    expect(colonnes.filter((n) => n === 6).length).toBe(1);
    expect(colonnes.filter((n) => n === 7).length).toBe(1);
    // Et les colonnes de la Ventilation sont bien celles que la sonde lit.
    const vent = tables[colonnes.indexOf(6)];
    const tete = vent.slice(0, vent.indexOf("</thead>"));
    for (const mot of ["Mitarbeiter", "Baustelle (h)", "Baustelle (€)", "Büro (h)", "Büro (€)", "Büro-Soll"]) {
      expect(tete).toContain(mot);
    }
  });

  test("bk-summe-stunden est la PROPOSITION de ce qui reste à écrire, pas les heures saisies", () => {
    // C'est le motif écrit de `vt2609-buero-monat` : la comparaison assertive
    // ne peut pas passer par cette ancre.
    const kal = quelle("../../modules/lohn/components/BueroKalender.jsx");
    expect(kal).toContain('data-anker="bk-summe-stunden"');
    expect(kal).toMatch(/bk-summe-stunden"[^>]*><b>\{bilanz\.stundenNeu/);
    const logik = quelle("../../modules/lohn/bueroKalender.js");
    // `stundenNeu` s'alimente sur les jours « nach_vertrag », donc NON saisis.
    expect(logik).toMatch(/art === "nach_vertrag"[\s\S]{0,200}stundenNeu = r2\(b\.stundenNeu \+ t\.stunden\)/);
    // Le total des heures SAISIES existe, et aucune ancre ne l'affiche.
    expect(logik).toContain("stundenErfasst");
    expect(kal).not.toContain("stundenErfasst");
  });

  test("le Faktenraum de l'Assistant ne porte AUCUNE famille de question d'argent", () => {
    // Le troisième état de `vt2609-assistent` repose là-dessus : le jour où une
    // famille d'argent arrive, ce banc le dit et la sonde doit grandir.
    const src = quelle("../../lib/assistent/faktenraum.js");
    const bloc = src.slice(src.indexOf("export const FRAGEN = Object.freeze({"));
    const familles = [...bloc.slice(0, bloc.indexOf("\n});")).matchAll(/\[FRAGE\.([A-Z_]+)\]:/g)]
      .map((m) => m[1]);
    expect(familles.sort()).toEqual(
      ["ABWEICHUNGEN", "LN_VORBEREITEN", "TAGESLAGE", "WAS_FEHLT", "WER_KANN"]);
    for (const f of familles) {
      expect(f).not.toMatch(/LOHN|GELD|EURO|KOSTEN|ERLOES|BETRAG/);
    }
  });

  test("le compte d'un bloc de réponse vient de b.zahl, et les cartes sont tronquées", () => {
    // `assistentAntwortLesen` lit `span.ja-zahl` et non le nombre de <li> :
    // compter les cartes mentirait au-delà de six.
    const lesart = quelle("../../lib/assistent/lesart.js");
    expect(lesart).toMatch(/export const BLOCK_SICHTBAR = \d+/);
    expect(lesart).toMatch(/b\.zahl \+= 1/);
    const frage = quelle("../../modules/assistent/components/AssistentFrage.jsx");
    expect(frage).toContain('data-anker="assistent.block" data-block={b.id}');
    expect(frage).toMatch(/className="ja-zahl">\{b\.zahl\}/);
    expect(frage).toContain("b.karten.slice(0, BLOCK_SICHTBAR)");
  });

  test("l'identifiant d'une ligne de la grille ne vit que sur .ze-zeit[data-zelle]", () => {
    const ze = quelle("../../modules/zeitbefund/components/Zeiterfassung.jsx");
    // `tr.ze-zeile` ne porte aucun identifiant : la sonde le lit sur la cellule.
    expect(ze).toContain('data-anker="ze-zeile"');
    expect(ze).toMatch(/data-anker="ze-zeile">/);
    expect(ze).toContain('data-zelle={zid("ist")}');
    const logik = quelle("../../modules/zeitbefund/zeiterfassung.js");
    expect(logik).toContain('export const zellId = (zeileId, spalte) => `${zeileId}::${spalte}`');
  });

  // ----------------------------------------------------------
  //  ⑥ CE QUE « eingeplant » COMPTE. Trois constats, et c'est d'eux que
  //  dépend le seul rouge que `vt2609-assistent` sait rendre.
  //
  //  La sonde compare le `span.ja-zahl` du bloc « eingeplant » à l'oracle du
  //  jour, qui est le nombre de SCHICHTEN du cahier ce jour-là, et à la grille
  //  de la Zeiterfassung, qui rend UNE LIGNE PAR SCHICHT. Les trois ne sont le
  //  même nombre que si le compte de l'Assistant est lui aussi par Schicht.
  //  Or le cahier fait travailler des hommes DEUX fois le même jour (banc ②
  //  ci-dessus) : si le moteur dédoublonnait par personne, la sonde rendrait un
  //  rouge sur une app qui dit vrai. Les trois constats sont donc épinglés ici,
  //  à la source et chez son producteur.
  // ----------------------------------------------------------
  test("« eingeplant » compte les EINSÄTZE du jour, et ne dédoublonne pas par personne", () => {
    const src = quelle("../../lib/assistent/faktenraum.js");
    const i = src.indexOf("export function tagesAntwort(");
    expect(i).toBeGreaterThan(0);
    const corps = src.slice(i, src.indexOf("\n}", src.indexOf("return { ...basis, gemessen: true, weekTag: fund.week.tag, geplant", i)));
    // `geplant` naît de `weekEinsaetze`, filtré sur le jour et le statut, puis
    // mis en forme. Rien entre les deux : pas de Set, pas de dédoublonnage.
    const geplant = corps.slice(corps.indexOf("const geplant = weekEinsaetze"),
      corps.indexOf("const drin = new Set"));
    expect(geplant).toContain("weekEinsaetze(fund.week)");
    expect(geplant).toContain("e.tag === fund.tag");
    expect(geplant).not.toMatch(/new Set|uniq|dedupe|filter\(\(e, i\)/);
    // Le seul Set du corps sert à la liste des LIBRES, pas au compte planifié.
    expect(corps).toContain("const drin = new Set(geplant.map((x) => x.name.toLowerCase()))");
    expect(corps).toMatch(/const frei = [\s\S]{0,400}!drin\.has/);
  });

  test("l'Assistant écarte ce que la Lage écarte (geplanteSchicht), et le cahier n'en pose aucun", () => {
    // Si le cahier posait un Einsatz storné ou une Ausfallschicht, l'oracle (toutes les Schichten)
    // dirait un de plus que l'Assistant, et le rouge serait faux.
    // revue 11.11 (P083-F5) : la règle n'est plus « Storniert » seul mais `geplanteSchicht` (comme dispoHeute) ;
    // le cahier ne doit donc poser ni « Storniert » ni aucune « Ausfallschicht », et ses statuts sont ceux qui comptent.
    const src = quelle("../../lib/assistent/faktenraum.js");
    expect(src).toContain("txt(e.name) && geplanteSchicht(e))");
    const sol = quelle("./welt/datensatz.json") + quelle("./welt/kalender.js").replace(/\/\/[^\n]*/g, "");
    expect(sol).not.toContain("Storniert");
    expect(sol).not.toMatch(/Ausfall/i);
    expect(statusWirkung("Erfolgreich").zaehlt, "le statut que le cahier pose compte").toBe(true);
  });

  test("la phrase de tête de la journée porte kopf:true, donc le bloc « eingeplant » n'en perd aucune", () => {
    // `lesart.js` SORT la phrase de tête de son bloc (`if (s === kopf) continue`)
    // et, sans phrase marquée, prend `fakten[0]` : la première carte
    // d'« eingeplant » y passerait et le compte serait court d'une unité.
    const lesart = quelle("../../lib/assistent/lesart.js");
    expect(lesart).toContain("if (s === kopf) continue;");
    expect(lesart).toMatch(/const kopf = fakten\.find\(\(s\) => s\.kopf\)/);
    const form = quelle("../../lib/assistent/formulierung.js");
    const tag = form.slice(form.indexOf("const tagesSaetze = (a) =>"));
    const bloc = tag.slice(0, tag.indexOf('{ block: "eingeplant"'));
    expect(bloc).toMatch(/"tl_kopf"[\s\S]{0,120}\{ kopf: true \}/);
    // Et les quatre têtes possibles du jour existent toutes dans les mots.
    for (const cle of ["tl_kopf", "tl_kopf_frei", "tl_kopf_eins", "tl_kopf_eins_frei", "tl_niemand"]) {
      expect(form).toContain(`${cle}:`);
    }
  });
});
