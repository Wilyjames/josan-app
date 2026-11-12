// ============================================================
//  03.09.2026 — K-1675, REJEU FONCTIONNEL (territoire « buero-foto »).
//
//  LE CAS, tel que le registre le pose : « bueroRepository#monatSchliessen
//  fige le mois sans figer AUCUN montant (rec = monat/status/von/ts/verlauf).
//  Or depuis Q15 l'Einsatzleitung lit les montants dérivés sur la PHOTO de
//  clôture ; pour le bureau cette photo n'existe pas, donc ses euros dérivés
//  restent « — » même après clôture. »
//
//  COMMENT IL EST REJOUÉ ICI, et pas relu. On ne lit pas la source pour
//  conclure : on ouvre les portes RÉELLES sur le magasin mémoire —
//  `bueroRepository.eintragen` / `monatPruefen` / `monatSchliessen` /
//  `abschluesse` —, puis on rejoue la lecture de l'écran (la cascade
//  `betragZeigen` → photo → tiret, recopiée à l'identique de BueroTab.jsx et
//  vérifiée contre son texte) sous le profil de l'Einsatzleitung, dont
//  `state:lohnsaetze` ne rend RIEN (Q15, migration 20260903091000). Ce que
//  l'œil de le propriétaire verrait, cette cascade le rend.
//
//  Le banc n'a pas de DOM (ni jsdom ni @testing-library dans ce dépôt) : la
//  cascade de l'écran est donc rejouée en clair ci-dessous, et chacune de ses
//  trois marches est ancrée au texte de BueroTab.jsx — si l'écran cesse d'être
//  cette cascade-là, l'ancre casse et le banc ne ment pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { darfLohnsaetze, STAMMDATEN_KEY, LOHNSAETZE_KEY, verschmelzen } from "../../../lib/lohnsaetze.js";
import { siehtLohnJePerson } from "../../../lib/roles.js";
import {
  bueroRepository, bueroLohnMonat, bueroSchnappschuss, BUERO_ABSCHLUSS_KEY,
} from "../buero.js";

const VUE = () => readFileSync(process.cwd() + "/src/modules/lohn/components/BueroTab.jsx", "utf8");
const MONAT = "2026-08";
const ANNA = "ma-anna";
const BERND = "ma-bernd";

// Les Stammdaten de la maison : deux personnes de bureau, deux Grundlöhne.
const STAMM = { mitarbeiter: [{ id: ANNA, name: "Anna Berger" }, { id: BERND, name: "Bernd Klose" }] };
const SAETZE = { loehne: { [ANNA]: { std: 20 }, [BERND]: { std: 18 } } };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(STAMMDATEN_KEY, STAMM);
  await sSet(LOHNSAETZE_KEY, SAETZE);
});

/** Le mois de bureau tel que le Lohnbüro le saisit et le VALIDE. */
async function monatErfassen({ pruefen = true } = {}) {
  await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-03", stunden: 8, akteur: "Lohnbüro" });
  await bueroRepository.eintragen({ maId: ANNA, datum: MONAT + "-04", stunden: 5.5, akteur: "Lohnbüro" });
  await bueroRepository.eintragen({ maId: BERND, datum: MONAT + "-05", stunden: 4, akteur: "Lohnbüro" });
  if (pruefen) await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
}

// ------------------------------------------------------------
//  L'ŒIL DE L'EINSATZLEITUNG — la cascade de BueroTab.jsx, rejouée.
//  ① le montant calculable d'aujourd'hui ; ② à défaut, la valeur FIGÉE de la
//  photo du mois clos ; ③ à défaut, « — ». La première marche est
//  `betragZeigen` (n°392) : sans droit sur les taux, un montant nul sur des
//  heures réelles n'est pas un montant, c'est un refus de lecture.
// ------------------------------------------------------------
// 27.10.2026 — INHABER-QCM ERSETZT Q16 : la cascade a désormais une marche
// ZÉRO, la garde de RÔLE (`euroJePerson` de BueroTab.jsx) — hors master /
// chefin / lohn, « — » même sur un mois clos. `ohneRollengarde` ne sert qu'à
// mesurer la MÉCANIQUE de la photo (marches ① à ③), qui reste dans l'écran.
async function bueroSpalte(drole, { ohneRollengarde = false } = {}) {
  // Q15 : la RLS ne rend PAS `state:lohnsaetze` à ce profil — on le rejoue en
  // lisant le magasin comme lui, c'est-à-dire sans la clé des barèmes.
  const sd = darfLohnsaetze(drole)
    ? verschmelzen(await sGet(STAMMDATEN_KEY, null), await sGet(LOHNSAETZE_KEY, null))
    : verschmelzen(await sGet(STAMMDATEN_KEY, null), null);
  const heute = bueroLohnMonat(await bueroRepository.liste(), sd, MONAT,
    await bueroRepository.konfigListe());
  const ab = (await bueroRepository.abschluesse())[MONAT] || null;
  const bFoto = ab && ab.status === "geschlossen" && ab.schnappschuss ? ab.schnappschuss : null;
  const je = new Map();
  for (const z of (bFoto && bFoto.lohn && bFoto.lohn.jeMitarbeiter) || []) {
    if (z && z.maId) je.set("id:" + String(z.maId), z);
    const n = String((z && z.name) || "").trim().toLowerCase();
    if (n && !je.has("na:" + n)) je.set("na:" + n, z);
  }
  const saetzeLesbar = !drole || darfLohnsaetze(drole);
  const betragZeigen = (betrag, stunden) => saetzeLesbar || +betrag > 0 || !(+stunden > 0);
  const out = {};
  const euroJePerson = ohneRollengarde || siehtLohnJePerson(drole);   // K4-QCM-LUECKEN 30.10 : wie das Écran, ohne Profil kein €
  for (const [maId, k] of Object.entries(heute)) {
    const name = (STAMM.mitarbeiter.find((m) => m.id === maId) || {}).name || maId;
    if (!euroJePerson) { out[maId] = { wert: "—", foto: false }; continue; }
    if (betragZeigen(k.betrag, k.stunden)) { out[maId] = { wert: k.betrag, foto: false }; continue; }
    const t = je.get("id:" + maId) || je.get("na:" + name.trim().toLowerCase());
    out[maId] = t && t.betrag != null
      ? { wert: t.betrag, foto: true }
      : { wert: "—", foto: false };
  }
  return out;
}

describe("K-1675 ① le verrou du bureau fige une VALEUR, plus un drapeau", () => {
  it("REJEU DU DÉFAUT : avant K-1675 la clôture n'écrivait que monat/status/von/ts/verlauf", async () => {
    await monatErfassen();
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // C'est exactement le champ qui manquait — le constat le nomme.
    expect(Object.keys(rec).sort()).toContain("schnappschuss");
    expect(rec.schnappschuss.monat).toBe(MONAT);
    expect(rec.schnappschuss.erstelltAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // Et elle est DÉPOSÉE, pas seulement rendue à l'appelant.
    const auf = (await sGet(BUERO_ABSCHLUSS_KEY, {}))[MONAT];
    expect(auf.schnappschuss.lohn.jeMitarbeiter).toHaveLength(2);
  });

  it("la photo porte la ligne de CHAQUE personne : stunden, betrag, brutto", async () => {
    await monatErfassen();
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const je = Object.fromEntries(f.lohn.jeMitarbeiter.map((z) => [z.maId, z]));
    // 13,5 h × 20,00 € = 270,00 € ; 4 h × 18,00 € = 72,00 €.
    expect(je[ANNA]).toMatchObject({ name: "Anna Berger", stunden: 13.5, betrag: 270, brutto: 270, fix: false });
    expect(je[BERND]).toMatchObject({ name: "Bernd Klose", stunden: 4, betrag: 72, brutto: 72, fix: false });
    expect(f.lohn).toMatchObject({ mitarbeiter: 2, stunden: 17.5, betrag: 342, unlesbar: 0 });
  });

  it("la photo n'est pas un second moteur : c'est la sortie de bueroLohnMonat, figée", async () => {
    await monatErfassen();
    const sd = verschmelzen(STAMM, SAETZE);
    const attendu = bueroLohnMonat(await bueroRepository.liste(), sd, MONAT, {});
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    for (const z of f.lohn.jeMitarbeiter) {
      expect(z.betrag, `${z.maId} : la photo n'invente pas un euro`).toBe(attendu[z.maId].betrag);
      expect(z.stunden).toBe(attendu[z.maId].stunden);
    }
  });

  it("UNE VALEUR FIGÉE, JAMAIS UN RECALCUL : le barème bouge après, la photo ne bouge pas", async () => {
    await monatErfassen();
    const { schnappschuss: avant } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    expect(avant.lohn.jeMitarbeiter.find((z) => z.maId === ANNA).betrag).toBe(270);
    // Le Lohnmanager corrige le Grundlohn le mois suivant. Un mois CLOS ne
    // suit pas : c'est tout l'objet d'une photo.
    await sSet(LOHNSAETZE_KEY, { loehne: { [ANNA]: { std: 30 }, [BERND]: { std: 18 } } });
    const nach = (await bueroRepository.abschluesse())[MONAT].schnappschuss;
    expect(nach.lohn.jeMitarbeiter.find((z) => z.maId === ANNA).betrag).toBe(270);
    expect(nach.lohn.betrag).toBe(342);
  });

  it("seules les heures VALIDÉES entrent dans la photo — la règle FOI du Bloc 15 tient", async () => {
    await monatErfassen({ pruefen: false });
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // Rien de validé : les heures ne font pas foi, donc pas un euro figé.
    expect(f.lohn.jeMitarbeiter.every((z) => z.stunden === 0)).toBe(true);
    expect(f.lohn.betrag).toBe(0);
  });

  it("le Fixgehalt tombe dans la photo tel quel, et se dit `fix`", async () => {
    await bueroRepository.konditionSetzen(BERND, { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await monatErfassen();
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const b = f.lohn.jeMitarbeiter.find((z) => z.maId === BERND);
    expect(b).toMatchObject({ betrag: 2400, brutto: 2400, fix: true });
  });
});

describe("K-1675 ② un montant illisible se fige INCONNU, jamais à zéro", () => {
  it("des heures validées sans Grundlohn donnent null — pas 0,00 € (n°240 / n°392)", async () => {
    // Le barème ne connaît pas Bernd : son taux n'est pas 0, il est absent.
    await sSet(LOHNSAETZE_KEY, { loehne: { [ANNA]: { std: 20 } } });
    await monatErfassen();
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const b = f.lohn.jeMitarbeiter.find((z) => z.maId === BERND);
    expect(b.stunden).toBe(4);
    expect(b.betrag, "un zéro FIGÉ sur 4 h travaillées ne se corrige plus jamais").toBeNull();
    expect(b.brutto).toBeNull();
    // Un total dont une ligne manque n'est pas un total.
    expect(f.lohn.betrag).toBeNull();
    expect(f.lohn.unlesbar).toBe(1);
    // Et l'autre ligne, elle, reste chiffrée : l'inconnu n'efface pas le su.
    expect(f.lohn.jeMitarbeiter.find((z) => z.maId === ANNA).betrag).toBe(270);
  });

  it("une personne SANS heures validées garde un zéro honnête — rien n'a fait foi", async () => {
    await monatErfassen({ pruefen: false });
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // 0 h → 0,00 € est vrai, et se distingue du `null` du cas précédent.
    expect(f.lohn.jeMitarbeiter.map((z) => z.betrag)).toEqual([0, 0]);
    expect(f.lohn.unlesbar).toBe(0);
  });

  it("un Mitarbeiter absent des Stammdaten ne voit pas son ID passer pour un nom (n°137)", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: ANNA, name: "Anna Berger" }] });
    await monatErfassen();
    const { schnappschuss: f } = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const b = f.lohn.jeMitarbeiter.find((z) => z.maId === BERND);
    expect(b.name).toBe("");
    expect(b.maId).toBe(BERND);
  });
});

describe("27.10.2026 · Inhaber-QCM ersetzt Q16 — € je Person nur master / chefin / lohn", () => {
  it("Einsatzleitung et QM : « — » même sur le mois CLOS, photo comprise", async () => {
    await monatErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    for (const r of ["einsatzleiter", "qm"]) {
      const vu = await bueroSpalte(r);
      expect(vu[ANNA], r).toEqual({ wert: "—", foto: false });
      expect(vu[BERND], r).toEqual({ wert: "—", foto: false });
    }
    for (const r of ["master", "chefin", "lohn"])
      expect((await bueroSpalte(r))[ANNA], r).toEqual({ wert: 270, foto: false });
  });
  it("la garde de rôle est la marche ZÉRO de l'écran, avant la photo", () => {
    const vue = VUE();
    expect(vue).toContain("const euroJePerson = siehtLohnJePerson(drole);");
    expect(vue).toContain('{!euroJePerson ? STRICH : bstOk ? euro(z.v.baustelle.betrag)');
    expect(vue).toContain('{!euroJePerson ? STRICH : bueroOk');
  });
});

describe("K-1675 ③ la MÉCANIQUE de la photo du mois clos (sous la garde de rôle du 27.10)", () => {
  it("le socle du scénario : ce profil n'a pas les barèmes (Q15)", () => {
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    for (const r of ["master", "chefin", "lohn"]) expect(darfLohnsaetze(r)).toBe(true);
  });

  it("LE DÉFAUT REJOUÉ — mois OUVERT : pas de photo, donc « — », et c'est honnête", async () => {
    await monatErfassen();
    const vu = await bueroSpalte("einsatzleiter");
    expect(vu[ANNA]).toEqual({ wert: "—", foto: false });
    expect(vu[BERND]).toEqual({ wert: "—", foto: false });
  });

  it("LA RÉPARATION — mois CLOS : les mêmes euros, lus sur la photo et marqués", async () => {
    await monatErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const vu = await bueroSpalte("einsatzleiter", { ohneRollengarde: true });   // mécanique de la photo
    expect(vu[ANNA]).toEqual({ wert: 270, foto: true });
    expect(vu[BERND]).toEqual({ wert: 72, foto: true });
    // Et ce sont bien les euros du Lohnbüro, pas un second calcul : le profil
    // qui a les barèmes voit les MÊMES chiffres, sans photo.
    const lohn = await bueroSpalte("lohn");
    expect(lohn[ANNA]).toEqual({ wert: 270, foto: false });
    expect(lohn[BERND]).toEqual({ wert: 72, foto: false });
  });

  it("un mois ROUVERT n'a plus de vérité figée : la colonne retombe à « — »", async () => {
    await monatErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await bueroRepository.monatOeffnen(MONAT, "Korrektur einer Stundenzeile", "Lohnbüro", "lohn");
    const vu = await bueroSpalte("einsatzleiter");
    expect(vu[ANNA]).toEqual({ wert: "—", foto: false });
    // La photo n'est pas EFFACÉE pour autant — la clé porte son histoire.
    expect((await bueroRepository.abschluesse())[MONAT].schnappschuss.lohn.betrag).toBe(342);
  });

  it("pose, rouvert, corrigé, reposé : la seconde photo est celle du mois CORRIGÉ", async () => {
    await monatErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await bueroRepository.monatOeffnen(MONAT, "eine Stunde fehlte", "Lohnbüro", "lohn");
    await bueroRepository.eintragen({ maId: BERND, datum: MONAT + "-06", stunden: 1, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    // 5 h × 18,00 € = 90,00 € : refermer REPHOTOGRAPHIE, sinon la « valeur
    // figée » serait celle du mois qu'on venait justement de rouvrir.
    expect(rec.schnappschuss.lohn.jeMitarbeiter.find((z) => z.maId === BERND).betrag).toBe(90);
    expect(rec.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    expect((await bueroSpalte("einsatzleiter", { ohneRollengarde: true }))[BERND]).toEqual({ wert: 90, foto: true });
  });

  // LA MESURE DU DÉFAUT LUI-MÊME, et le sort des mois DÉJÀ clos. Ce record
  // est celui qu'écrivait `monatSchliessen` avant K-1675, au champ près :
  // `{monat, status, von, ts, verlauf}`. Les mois fermés hier le portent
  // encore — aucune migration ne peut leur inventer une photo qu'on n'a pas
  // prise. Deux choses à prouver : l'état dénoncé se produisait bien, et
  // l'écran d'aujourd'hui ne casse pas dessus.
  it("un mois clos AVANT K-1675 (sans photo) : « — », et rien qui casse", async () => {
    await monatErfassen();
    const ts = new Date().toISOString();
    await sSet(BUERO_ABSCHLUSS_KEY, { [MONAT]: {
      monat: MONAT, status: "geschlossen", von: "Lohnbüro", ts,
      verlauf: [{ aktion: "geschlossen", akteur: "Lohnbüro", ts }],
    } });
    // C'est l'état exact du constat : le mois est FERMÉ, et l'Einsatzleitung
    // n'y voit pas un euro.
    const zu = (await bueroRepository.abschluesse())[MONAT];
    expect(zu.status).toBe("geschlossen");
    expect(zu.schnappschuss).toBeUndefined();
    const vu = await bueroSpalte("einsatzleiter");
    expect(vu[ANNA]).toEqual({ wert: "—", foto: false });
    expect(vu[BERND]).toEqual({ wert: "—", foto: false });
    // Le Lohnbüro, lui, n'a jamais eu besoin de la photo : il calcule.
    expect((await bueroSpalte("lohn"))[ANNA]).toEqual({ wert: 270, foto: false });
  });

  it("un refus de clôture ne laisse AUCUNE photo derrière lui", async () => {
    await monatErfassen();
    await expect(bueroRepository.monatSchliessen(MONAT, "Material", "material"))
      .rejects.toThrow(/schliessen einen Monat/);
    expect(await sGet(BUERO_ABSCHLUSS_KEY, {})).toEqual({});
    expect((await bueroSpalte("einsatzleiter"))[ANNA]).toEqual({ wert: "—", foto: false });
  });
});

describe("K-1675 ④ la trace et l'écran", () => {
  it("n°158 — la pose du verrou trace ce qu'elle FIGE, pas seulement qu'elle a eu lieu", async () => {
    await monatErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const v = (await verlaufListe("lohn")).filter((x) => x.aktion === "buero_monat_geschlossen");
    expect(v).toHaveLength(1);
    expect(v[0].ref).toBe(MONAT);
    expect(v[0].details).toMatchObject({ personen: 2, stunden: 17.5, betrag: 342, unlesbar: 0 });
    expect(JSON.parse(v[0].nachher)).toMatchObject({ personen: 2, betrag: 342 });
  });

  it("l'écran lit la photo du BUREAU sur le verrou du BUREAU — deux clés, jamais mélangées", () => {
    const vue = VUE();
    expect(vue).toMatch(/bAbschluss\.status\s*===\s*"geschlossen"\s*&&\s*bAbschluss\.schnappschuss/);
    // Le garde du n°392 vaut pour CETTE colonne aussi : un euro du bureau ne
    // s'affiche pas plus qu'un euro du chantier sans passer par `betragZeigen`.
    expect(vue).toMatch(/const bueroOk = betragZeigen\(z\.v\.buero\.betrag, z\.v\.buero\.stunden\);/);
    expect(vue).toMatch(/const bueroFoto = bueroOk \? null : bueroFotoBetrag\(z\);/);
    expect(vue).toMatch(/<td className="r" data-lbl=\{tt\("Büro \(€\)"\)\}>\{!euroJePerson \? STRICH : bueroOk\n\s*\? \(z\.v\.buero\.betrag \? euro\(z\.v\.buero\.betrag\)/);   // P052-5 : épinglé sur la balise elle-même (rôle puis betragZeigen), plus sur un commentaire
    // Le pictogramme distingue l'euro FIGÉ de l'euro d'aujourd'hui — jamais
    // confondus, c'est la règle posée par Q15 pour la colonne d'à côté.
    expect(vue).toMatch(/bueroFoto != null[\s\S]{0,160}📷/);
    // La colonne du chantier garde SA source : on n'a pas croisé les fils.
    expect(vue).toMatch(/const bstFoto = bstOk \? null : fotoBetrag\(z\)/);
  });

  it("aucun second moteur de paie n'est né dans le dépôt du bureau", () => {
    const src = readFileSync(process.cwd() + "/src/modules/lohn/buero.js", "utf8");
    // La photo APPELLE bueroLohnMonat ; elle ne recopie ni barème ni règle.
    expect(src).toMatch(/bueroSchnappschuss\(\s*\n?\s*bueroLohnMonat\(/);
    expect(src).not.toMatch(/[^`\w]rateFor\(/);
    // Le moteur du CHANTIER n'est ni importé ni appelé ici — il n'est NOMMÉ
    // que dans le commentaire du n°143, qui raconte pourquoi les deux paies
    // sortent par deux portes. On juge l'appel, pas le mot.
    expect(src).not.toMatch(/import[\s\S]{0,120}berechneLohnMonat/);
    expect(src).not.toMatch(/[^`\w]berechneLohnMonat\(/);
  });

  it("la photo pure ne dépend d'aucun magasin : mêmes entrées, mêmes chiffres", () => {
    const lohn = { [ANNA]: { stunden: 13.5, betrag: 270, fix: false } };
    const f = bueroSchnappschuss(lohn, STAMM, MONAT);
    expect(f.lohn.jeMitarbeiter).toEqual([
      { maId: ANNA, name: "Anna Berger", stunden: 13.5, betrag: 270, brutto: 270, fix: false },
    ]);
    // Un mois sans une seule écriture ne fabrique aucune ligne.
    expect(bueroSchnappschuss({}, STAMM, MONAT).lohn)
      .toMatchObject({ mitarbeiter: 0, stunden: 0, betrag: 0, jeMitarbeiter: [] });
  });
});
