// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A15 (SES CLAUSES DU WORTLAUT)
//  et A14 (LE POIDS)
//
//  A15 (dossier III) : « Les charnieres : 75 (Pflicht tout court), 165 (la
//  chaine du blocage), 72 (la Schulung verrou), 74 (le medical loeschbar),
//  27 (la PSA) ; VERBATIM a la source. »
//
//  Loi anti-simplification (REVIERE.md 1bis) : le texte se lit VERBATIM.
//  Chaque clause est donc RELUE dans docs/ANFORDERUNGEN-WORTLAUT.md au
//  moment de jouer — le banc echoue si la maison change le texte sous les
//  pieds du test — puis JOUEE par les portes reelles, clause par clause.
//
//  A14 : « Soixante-neuf dossiers fois cinq types ; la grille et l'assistant
//  restent vifs. » Le decor du 165 est reconstitue en P-* : 69 salaries,
//  CINQ types Pflicht, regime STRICT — et on mesure ce que la maison en dit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { maPlanbar, nichtPlanbar, laeuftAbListe, istVoraussetzung, schulungsSperren,
  inSchulung, kostenSumme, psaUnterMindest, dokumenteVon } from "../logic.js";
import { darfEingeplantWerden } from "../../einsatzsteuerung/logic.js";

const WORTLAUT = readFileSync(new URL("../../../../docs/ANFORDERUNGEN-WORTLAUT.md", import.meta.url), "utf8");
const NOW = new Date("2026-09-03T09:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A15 — les clauses, VERBATIM puis jouees", () => {
  it("(75) « si les voraussetzung ne sont pas respecter c est tout les fonctions qui sont bloqué »", async () => {
    expect(WORTLAUT, "la clause se lit a la source, jamais de memoire")
      .toContain("les document type  ou les register ne doivent pas etre je funktion.parceque si les voraussetzung ne sont pas respecter c est tout les fonctions qui sont bloqué");
    // JOUEE : un type Pflicht sans AUCUNE fonction nommee bloque un homme dont
    // la fonction n'est meme pas au registre.
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // La clause 75 se joue donc sur un Pflicht que la décision ne touche pas (l'Aufenthaltstitel) : il ferme TOUT,
    // Helfer et SAS compris. Le Bahnarzt est jugé juste après, sur la règle nouvelle.
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A15-Aufenthaltstitel", kategorie: "aufenthalt_arbeit", pflicht: true, voraussetzungFuerFunktionen: [] });
    expect(istVoraussetzung(t)).toBe(true);
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A15-ma", typId: t.id, ablaufAm: "2025-01-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    for (const fn of [[], ["100 SI"], ["200 BÜP"], ["300 SAKRA"], ["200 HELFER"], ["250 BAE"], ["300 SAS"]])
      expect(maPlanbar(u.maDokumente, u.dokumentTypen, fn, NOW).planbar,
        `bloque aussi pour ${JSON.stringify(fn)}`).toBe(false);
    // 10.11.2026 : un Pflicht nommé Bahnarzt ferme toujours le Sipo — plus Helfer, BAE, SAS, ni l'homme SANS fonction, qui se lit Helfer (restes 2 A).
    const arzt = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A15-Bahnarzt", kategorie: "medizinisch", pflicht: true, voraussetzungFuerFunktionen: [] });
    expect(istVoraussetzung(arzt), "« peut-il bloquer quelqu'un ? » : oui, toujours").toBe(true);
    const arztDok = [{ id: "P-A15-d2", mitarbeiterId: "P-A15-ma", typId: arzt.id, ablaufAm: "2025-01-01",
      createdAt: "2025-01-01T08:00:00.000Z" }];
    for (const fn of [["100 SI"], ["375 HIB"], ["100 SI", "200 HELFER"]])
      expect(maPlanbar(arztDok, [arzt], fn, NOW).planbar, `Bahnarzt périmé : fermé pour ${JSON.stringify(fn)}`).toBe(false);
    for (const fn of [[], ["200 HELFER"], ["250 BAE"], ["300 SAS"], ["200 HELFER", "250 BAE", "300 SAS"]])
      expect(maPlanbar(arztDok, [arzt], fn, NOW).planbar, `Bahnarzt périmé : ouvert pour ${JSON.stringify(fn)}`).toBe(true);
    expect(maPlanbar(arztDok, [arzt], ["100 SI", "200 HELFER"], NOW).gesperrteFunktionen, "Sipo seulement").toEqual(["100"]);
    // Et la precision du 04.08 : le type s'appelle « Prüfungsschein ».
    expect(WORTLAUT).toContain("sipo n est pas un schein le ducument typ c est prüfungsschein");
    await verwaltungRepository.standardTypenSicherstellen();
    const u2 = await verwaltungRepository.uebersicht();
    expect(u2.dokumentTypen.map((x) => x.name)).toContain("Prüfungsschein");
  });

  it("(70) « les dokumentypen register je funktion doit etre freiprogrammiertbar et surtout on doit pouvoir ajouter ou loschen »", async () => {
    expect(WORTLAUT).toContain("les dokumentypen  register je funktion doit etre freiprogrammiertbar et surtout on doit pouvoir ajouter ou loschen");
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A15-Frei", kategorie: "schein" });
    await verwaltungRepository.dokumentTypSpeichern({ ...t, name: "P-A15-Frei-modifie" });      // modifier
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung")).toBe(true);    // löschen
    // « pro mitarbeiter un unterlagenkasten. ou tout es rangé documenter avec le ablaufdatum »
    expect(WORTLAUT).toContain("il doit avoir pro mitarbeiter un unterlagenkasten");
    const t2 = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A15-Kasten", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A15-ma", typId: t2.id, ablaufAm: "2027-01-01" });
    const u = await verwaltungRepository.uebersicht();
    const kasten = dokumenteVon(u.maDokumente, u.dokumentTypen, "P-A15-ma", NOW);
    expect(kasten, "le Unterlagenkasten de CET homme").toHaveLength(1);
    expect(kasten[0]).toMatchObject({ typName: "P-A15-Kasten", ablaufAm: "2027-01-01", status: "gueltig" });
  });

  it("(72) « ca doit etre von....bis....et pendant ce temps ou il st en formation..il ne doit pas etre programmable »", async () => {
    expect(WORTLAUT).toContain("le schulung et ausbildung n est pas un beschenigung avec le ablaufdatum..c est lorsque un mitarbeiter part se former...donc ca doit etre von....bis....et pendant ce temps ou il st en formation..il ne doit pas etre programmable");
    expect(WORTLAUT, "point 3 de la clause : les kosten et le statut paye")
      .toContain("il doit avoir egalement un suivie des kosten du schulung et verfier le statuts le schulung est payer");
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-A15-Kurs", mitarbeiterId: "P-A15-ma", von: "2026-09-14", bis: "2026-09-16", kosten: 300 });
    expect(s.bezahlt).toBe("offen");
    const u = await verwaltungRepository.uebersicht();
    const sperren = schulungsSperren(u.schulungen);
    expect(inSchulung(sperren, "P-A15-ma", "2026-09-15"), "le motif est NOMME, pas seulement le refus").toBe("P-A15-Kurs");
    const porte = darfEingeplantWerden({ id: "P-A15-ma", name: "P-A15" }, { datum: "2026-09-15" }, { schulungen: u.schulungen });
    expect(porte.erlaubt).toBe(false);
    // « les kosten doivent remonter au statistiquer » — frontiere R19.
    expect(WORTLAUT).toContain("les kosten doivent remonter au statistiquer");
    await verwaltungRepository.schulungSpeichern({ ...s, bezahlt: "bezahlt" });
    const u2 = await verwaltungRepository.uebersicht();
    expect(u2.schulungen[0].bezahlt).toBe("bezahlt");
    expect(u2.schulungen[0].kosten).toBe(300);
  });

  it("(74) « meme dans medezinische unterlagen tout doit pouvoir etre löschbar »", async () => {
    expect(WORTLAUT).toContain("meme dans medezinische unterlagen tout doit pouvoir etre löschbar");
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A15-Attest", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A15-ma", typId: t.id, ablaufAm: "2027-04-04", fname: "P-A15.pdf", notiz: "P-A15 note" });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "P-Verwaltung" });
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente[0].deletedAt, "loeschbar : oui").toBeTruthy();
    expect(u.medizinischZugriffe, "« accès toujours loggé » : le journal survit a la suppression").toHaveLength(1);
  });

  it("(27) « on doit pouvoir avoir un inventaire de kosten..einstellen comment ces kostens wirken »", async () => {
    expect(WORTLAUT).toContain("il en ai de meme pour les psa kleidung..on doit pouvoir avoir un inventaire de kosten..einstellen comment ces kostens wirken..ensuite on a le vorschlag");
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A15-Warmweste", bestand: 0, mindest: 3, einheit: "Stück" });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 5, betrag: 250 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const u = await verwaltungRepository.uebersicht();
    const k = u.kostenPositionen[0];
    expect(kostenSumme(u.kostenPositionen)).toBe(250);
    expect(k.kategorie, "l'inventaire des couts range la PSA sous SA categorie").toBe("psa_kleidung");
    expect(k.verteilungsregel, "« einstellen comment ces kostens wirken » : la regle de repartition est PORTEE par la ligne")
      .toBe("pro_kopf_tag");
    expect(psaUnterMindest(u.psaArtikel)).toHaveLength(0);
  });

  it("(165) la chaine du blocage, telle que le 22.08 l'a relevee : regime STRICT, la porte juge a la date de la SCHICHT, un refus n'ecrit rien", async () => {
    expect(WORTLAUT).toContain("il ya egalement le probleme avec les documents pflicht..et voir comment ca");
    expect(WORTLAUT).toContain("`dokumentRegel = \"auch_fehlend\"`");
    expect(WORTLAUT).toContain("elle juge les documents à la DATE DE LA SCHICHT, pas à aujourd'hui");
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A15-Pflicht", kategorie: "schein", pflicht: true });
    const u = await verwaltungRepository.uebersicht();
    const streng = { dokumentRegel: "auch_fehlend" };
    const p = maPlanbar([], u.dokumentTypen, [], NOW, streng);
    expect(p.planbar, "regime strict : jamais depose bloque au meme titre que perime").toBe(false);
    expect(p.gruende[0]).toMatchObject({ typName: "P-A15-Pflicht", fehlt: true });
    void t;
  });
});

describe("R07 · A14 — le poids : 69 dossiers × 5 types Pflicht, au regime STRICT", () => {
  it("① le decor du 22.08 reconstitue : « WER IST NICHT PLANBAR (69) », CINQ motifs par homme — et la mesure tient sous la seconde", async () => {
    const NAMEN = ["P-Arbeitserlaubnis", "P-Aufenthaltstitel", "P-Ausbildungs-FIT", "P-Bahnarzt-Untersuchung", "P-Psychologische-Untersuchung"];
    const typen = [];
    for (const n of NAMEN) typen.push(await verwaltungRepository.dokumentTypSpeichern({ name: n, kategorie: "schein", pflicht: true }));
    const mitarbeiter = Array.from({ length: 69 }, (_, i) => ({ id: `P-A14-ma-${i}`, name: `P-A14, Nr ${i}` }));
    // Les DEUX documents vivants du releve : les deux au meme homme, du meme type.
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A14-ma-0", typId: typen[3].id,
      ablaufAm: "2025-06-30", pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A14-ma-0", typId: typen[3].id,
      ablaufAm: "2028-08-01", pruefung: { status: "geprueft", wer: "P-Verwaltung" } });

    const u = await verwaltungRepository.uebersicht();
    const streng = { dokumentRegel: "auch_fehlend" };
    const t0 = Date.now();
    // restes 2 A (10.11.2026) : les 69 du relevé sont des Sipo — sans fonction ils se liraient Helfer, et Bahnarzt / Psycho ne les fermeraient plus.
    const sipo = Object.fromEntries(mitarbeiter.map((m) => [m.id, ["100 SI"]]));
    const gesperrt = nichtPlanbar(mitarbeiter, u.maDokumente, u.dokumentTypen, sipo, NOW, streng);
    const ms = Date.now() - t0;
    const ohneFn = nichtPlanbar(mitarbeiter, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW, streng);
    expect(ohneFn, "sans fonction (lus Helfer) : toujours 69, fermés par les TROIS autres Pflicht").toHaveLength(69);
    expect(ohneFn.map((x) => x.gruende.map((g) => g.typName).sort().join("|")).filter((x, i, a) => a.indexOf(x) === i))
      .toEqual(["P-Arbeitserlaubnis|P-Aufenthaltstitel|P-Ausbildungs-FIT"]);

    expect(gesperrt, "le releve du 22.08 : 69").toHaveLength(69);
    expect(gesperrt[1].gruende, "cinq motifs par homme").toHaveLength(5);
    expect(gesperrt[1].gruende.every((g) => g.fehlt), "et chacun DIT ce qui manque").toBe(true);
    // L'homme aux deux exemplaires : son Bahnarzt est couvert, il lui reste QUATRE motifs.
    const eins = gesperrt.find((g) => g.id === "P-A14-ma-0");
    expect(eins.gruende, "n180 : le renouvellement couvre, le perime ne punit plus").toHaveLength(4);
    expect(eins.gruende.map((g) => g.typName)).not.toContain("P-Bahnarzt-Untersuchung");
    // n256 : l'echeancier compte le FAIT ENTIER — un homme, un type, une ligne… et ici zero.
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, mitarbeiter, NOW),
      "le seul dossier documente est couvert : l'echeancier est muet").toHaveLength(0);
    expect(ms, `la grille des 69 reste vive (${ms} ms)`).toBeLessThan(1000);
  });

  it("② 69 × 5 documents REELS ecrits par la porte : l'echeancier et la grille restent vifs et d'accord", async () => {
    const typen = [];
    for (let i = 0; i < 5; i++)
      typen.push(await verwaltungRepository.dokumentTypSpeichern({ name: `P-A14-Typ-${i}`, kategorie: "schein", pflicht: true }));
    const mitarbeiter = Array.from({ length: 69 }, (_, i) => ({ id: `P-A14b-ma-${i}`, name: `P-A14b, Nr ${i}` }));
    for (const m of mitarbeiter)
      for (const t of typen)
        await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: m.id, typId: t.id,
          // un cinquieme des dossiers porte un papier perime
          ablaufAm: (+m.id.split("-").pop() % 5 === 0) ? "2025-01-01" : "2028-01-01",
          pruefung: { status: "geprueft", wer: "P-Verwaltung" } });

    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "345 documents ecrits par la porte reelle").toHaveLength(345);
    const t0 = Date.now();
    const gesperrt = nichtPlanbar(mitarbeiter, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    const ab = laeuftAbListe(u.maDokumente, u.dokumentTypen, mitarbeiter, NOW);
    const ms = Date.now() - t0;
    expect(gesperrt, "14 hommes sur 69 portent un papier perime").toHaveLength(14);
    expect(gesperrt.every((g) => g.gruende.length === 5), "et chez eux, les CINQ types sont perimes").toBe(true);
    expect(ab, "n334 : l'echeancier compte des PAPIERS — 14 × 5 — la ou la grille compte des HOMMES").toHaveLength(70);
    expect(ms, `la grille et l'echeancier ensemble restent vifs (${ms} ms)`).toBeLessThan(2000);
  }, 30000);
});
