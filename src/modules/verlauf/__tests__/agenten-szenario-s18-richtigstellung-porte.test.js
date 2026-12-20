// ============================================================
//  05.09.2026 · S18 — « DIE RICHTIGSTELLUNG, DIE NICHTS LOESCHT ».
//
//  Le scénario S18 rejoué à la porte, cellule par cellule du tableau
//  d'impact. Ce que la sonde d'écran a mesuré le 05.09 :
//   · le formulaire s'ouvre sur une vraie ligne du Verlauf  → VERT
//   · ZÉRO bouton de suppression, y compris sous master     → VERT
//   · la SOUMISSION n'a pas abouti (concurrence réelle)     → tout le reste
//     du tableau est resté non lu.
//
//  Ce banc lit les cellules que la soumission devait ouvrir, et il en tient
//  trois qui étaient impossibles à obtenir AVANT la porte :
//   ① la ligne de correction porte un AVANT → APRÈS (elle n'avait jamais
//      d'après : `nachher: null` en dur dans l'écran) ;
//   ② deux cloches partent — celle du rôle dont on corrige l'écriture, et
//      celle de l'Administrator (il n'y en avait aucune) ;
//   ③ un double clic n'écrit QU'UNE ligne (le bord (4) du scénario).
//
//  Et il tient les quatre cellules « inchangé, et c'est la preuve » (Lohn,
//  Nachweis, Abschluss, Statistik) de la seule façon qui prouve vraiment
//  quelque chose : en relevant TOUTES les clés de stockage avant et après.
//  Corriger un nom ne déplace pas un euro parce qu'aucune autre clé n'est
//  touchée — pas parce qu'on a regardé un écran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { mitKorrekturen, istKorrektur } from "../../../lib/konsequenzen.js";
import { verlaufRepository, darfRichtigstellen, glockenZiele, korrigierterWert,
  RICHTIGSTELLUNG_PRAEFIX } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const MASTER = { name: "Proprietaire", rolle: "master" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(MASTER);
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); });

/** La ligne fausse du 10.09 : la décision « Ist akzeptiert » porte Kevin
 *  Braun comme acteur, alors que c'est Nadine Roth qui a décidé. */
async function dieFalscheZeile() {
  return logEreignis({
    domaene: "durchfuehrung", aktion: "ist_akzeptiert",
    akteur: "Kevin Braun", rolle: "einsatzleiter",
    grund: "Verspaetung Bauzug",
    vorher: "13:00–23:40", nachher: "akzeptiert",
    ref: { datum: "2026-09-10", baustelle: "BS-KETTE-S18" },
  });
}

// ------------------------------------------------------------
//  ① VERLAUF — 2 LIGNES AU LIEU D'1, AVEC AVANT → APRÈS.
// ------------------------------------------------------------
describe("S18 ① la correction ajoute une ligne et n'en efface aucune", () => {
  it("la ligne d'origine RESTE, marquée richtiggestellt, et la correction dit avant → après", async () => {
    const orig = await dieFalscheZeile();
    const r = await verlaufRepository.richtigstellen({
      original: orig,
      grund: "Akteur falsch — nicht Kevin Braun",
      richtig: "akteur=Nadine Roth",
    });
    expect(r.ok, r.fehler || "").toBe(true);
    expect(r.doppelt).toBe(false);

    const log = await verlaufListe();
    // la ligne d'origine est toujours là, mot pour mot
    const alt = log.find((e) => e.id === orig.id);
    expect(alt, "la ligne d'origine a disparu — signature d'échec n°1").toBeTruthy();
    expect(alt.akteur).toBe("Kevin Braun");
    expect(alt.grund).toBe("Verspaetung Bauzug");

    // et il y a bien DEUX lignes, pas une réécriture
    const korr = log.filter((e) => istKorrektur(e).korrigiert === orig.id);
    expect(korr, "une seule ligne = l'écrasement").toHaveLength(1);
    expect(korr[0].aktion).toBe("eintrag_richtiggestellt");
    // ce que l'écran ne pouvait PAS écrire avant la porte : l'APRÈS.
    expect(korr[0].vorher).toBe("akzeptiert");
    expect(korr[0].nachher).toBe("akteur=Nadine Roth");
    expect(korr[0].grund).toBe("Akteur falsch — nicht Kevin Braun");
    expect(korr[0].akteur).toBe("Proprietaire");

    // l'écran lit la marque sur l'ancienne ligne (mitKorrekturen)
    const marque = mitKorrekturen(log).find((e) => e.id === orig.id);
    expect(marque.ueberholt).toBe(true);
    expect(marque.korrigiertDurch).toHaveLength(1);
  });

  it("korrigierterWert prend ce que la ligne AFFIRMAIT, sans jamais rendre [object Object]", () => {
    expect(korrigierterWert({ nachher: "akzeptiert", vorher: "offen" })).toBe("akzeptiert");
    expect(korrigierterWert({ vorher: "offen" })).toBe("offen");
    expect(korrigierterWert({ akteur: { name: "Kevin Braun" } })).toBe("Kevin Braun");
    expect(korrigierterWert({ aktion: "ist_akzeptiert" })).toBe("ist_akzeptiert");
    expect(korrigierterWert(null)).toBe("");
  });

  it("un motif vide est refusé — une correction sans motif n'explique rien", async () => {
    const orig = await dieFalscheZeile();
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "   " });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/Grund/);
    const log = await verlaufListe();
    expect(log.filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(0);
  });

  it("une correction ne se corrige pas en boucle", async () => {
    const orig = await dieFalscheZeile();
    const r1 = await verlaufRepository.richtigstellen({ original: orig, grund: "falsch", richtig: "richtig" });
    const log = await verlaufListe();
    const korr = log.find((e) => istKorrektur(e).korrigiert === r1.eintrag.id || e.id === r1.eintrag.id);
    const r2 = await verlaufRepository.richtigstellen({ original: korr, grund: "auch falsch" });
    expect(r2.ok).toBe(false);
    expect(r2.fehler).toMatch(/Korrektur/);
  });
});

// ------------------------------------------------------------
//  ② SUPPRESSION IMPOSSIBLE — POUR PERSONNE, PAS MÊME L'ADMINISTRATOR.
// ------------------------------------------------------------
describe("S18 ② corriger ≠ supprimer", () => {
  it("la porte du module n'expose AUCUNE fonction de suppression", async () => {
    const noms = Object.keys(verlaufRepository);
    const efface = noms.filter((n) => /loesch|delete|entfern|remov|purge/i.test(n));
    expect(efface, "une porte d'effacement est apparue dans le journal").toHaveLength(0);
    expect(noms).toEqual(["richtigstellen"]);
  });

  it("le droit de correction suit le droit de LIRE tout le journal", () => {
    expect(darfRichtigstellen("master")).toBe(true);
    expect(darfRichtigstellen("chefin")).toBe(true);
    expect(darfRichtigstellen("teamleiter")).toBe(true);
    expect(darfRichtigstellen("lohn")).toBe(false);
    expect(darfRichtigstellen("mitarbeiter")).toBe(false);
    expect(darfRichtigstellen("")).toBe(false);
    // jamais un héritage d'Object (n°… istProfil)
    expect(darfRichtigstellen("constructor")).toBe(false);
  });

  it("un profil sans le journal global est refusé À LA PORTE, pas seulement au bouton", async () => {
    const orig = await dieFalscheZeile();
    setVerlaufAkteur({ name: "Irina Petrova", rolle: "lohn" });
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch" });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/nicht erlaubt/);
    const log = await verlaufListe();
    expect(log.filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ③ LE DOUBLE CLIC — UNE SEULE LIGNE DE CORRECTION.
// ------------------------------------------------------------
describe("S18 ③ bord (4) — double clic sur « Korrektur eintragen »", () => {
  it("deux fois le même geste = UNE ligne, et la seconde le dit", async () => {
    const orig = await dieFalscheZeile();
    const arg = { original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" };
    const a = await verlaufRepository.richtigstellen(arg);
    const b = await verlaufRepository.richtigstellen(arg);
    expect(a.ok && b.ok).toBe(true);
    expect(a.doppelt).toBe(false);
    expect(b.doppelt, "deux lignes de correction pour un geste").toBe(true);
    expect(b.eintrag.id).toBe(a.eintrag.id);
    const log = await verlaufListe();
    expect(log.filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(1);
  });

  it("une correction VRAIMENT différente reste possible", async () => {
    const orig = await dieFalscheZeile();
    await verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" });
    const b = await verlaufRepository.richtigstellen({ original: orig, grund: "Uhrzeit auch falsch", richtig: "13:00–23:45" });
    expect(b.doppelt).toBe(false);
    const log = await verlaufListe();
    expect(log.filter((e) => e.aktion === "eintrag_richtiggestellt")).toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  ④ LES DEUX CLOCHES — « Nadine non prévenue » est une signature d'échec.
// ------------------------------------------------------------
describe("S18 ④ notifications", () => {
  it("deux cloches partent : le rôle de la ligne corrigée, et l'Administrator", async () => {
    const orig = await dieFalscheZeile();          // rolle: einsatzleiter
    expect(glockenZiele(orig)).toEqual(["einsatzleiter", "master"]);
    const r = await verlaufRepository.richtigstellen({
      original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" });
    expect(r.glocken).toBe(2);

    const beiNadine = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "verlauf_richtiggestellt");
    expect(beiNadine, "la personne dont on corrige le nom n'est pas prévenue").toHaveLength(1);
    expect(beiNadine[0].titel).toBe("Verlauf-Eintrag richtiggestellt");
    expect(beiNadine[0].id).toBe(RICHTIGSTELLUNG_PRAEFIX + orig.id + ":einsatzleiter");
    expect(beiNadine[0].text).toContain("akteur=Nadine Roth");
    // L8 (30.11, C49) : « verlauf » n'est pas au menu de l'Einsatzleitung — la cible y était repliée
    // sur un écran sans rapport ; la cloche part désormais SANS cible chez elle (pas de clic mort),
    // et l'Administrator garde « verlauf » (src/__tests__/l8-1130/l8-glocken-ziel-und-befund.test.js).
    expect(beiNadine[0].ziel ?? null).toBeNull();

    const beimMaster = (await notificationsRepository.list({ art: "dispo", drole: "master" }))
      .filter((n) => n.typ === "verlauf_richtiggestellt");
    expect(beimMaster.length).toBeGreaterThanOrEqual(1);
  });

  it("une ligne écrite par le master ne sonne qu'une fois — jamais deux fois la même boîte", async () => {
    const orig = await logEreignis({ domaene: "app", aktion: "einstellung_geaendert",
      akteur: "Proprietaire", rolle: "master", nachher: "an" });
    expect(glockenZiele(orig)).toEqual(["master"]);
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "falsch", richtig: "aus" });
    expect(r.glocken).toBe(1);
  });
});

// ------------------------------------------------------------
//  ⑤ « INCHANGÉ, ET C'EST LA PREUVE » — Lohn, Nachweis, Abschluss, Statistik.
// ------------------------------------------------------------
describe("S18 ⑤ corriger un nom ne déplace pas un euro", () => {
  it("SEULE la clé du journal bouge — aucune autre clé de stockage n'est touchée", async () => {
    const orig = await dieFalscheZeile();
    // un sol de clés qui n'ont RIEN à faire dans une correction de journal
    MEM["state:lohnmonat:2026-09"] = { "P-KETTE-MAREK": { stunden: 108.67, brutto: 1520.38 } };
    MEM["state:abschluss"] = { "2026-09": { status: "geschlossen" } };
    MEM["state:nachweise"] = [{ ma: "P-KETTE-MAREK", woche: "2026-W37", stunden: 45.67 }];
    MEM["state:statistik"] = { "2026-09": { rentabilitaet: 43.45 } };

    const vorher = JSON.parse(JSON.stringify(MEM));
    const r = await verlaufRepository.richtigstellen({
      original: orig, grund: "Akteur falsch", richtig: "akteur=Nadine Roth" });
    expect(r.ok).toBe(true);

    const geaendert = [...new Set([...Object.keys(vorher), ...Object.keys(MEM)])]
      .filter((k) => JSON.stringify(vorher[k]) !== JSON.stringify(MEM[k]));
    // 12.10.2026 · n°484 — CE QUI EST GARDÉ ICI EST « RIEN D'AUTRE QUE LE
    // JOURNAL », pas « une seule clef ». La fenêtre vive s'écrit depuis ce
    // soir par tranches de jour avec son compteur, pour cesser d'envoyer
    // 250 Ko au serveur à chaque acte : la FAMILLE du journal compte
    // plusieurs clefs, et c'est elle que ce cas doit tenir. Le sol de quatre
    // clefs étrangères (paie, clôture, nachweise, statistique) est inchangé,
    // et c'est lui qui fait le travail.
    const journalFamilie = (k) => k === EVENTLOG_KEY || k.startsWith("state:eventlog");
    expect(geaendert.filter((k) => !journalFamilie(k)),
      "une Richtigstellung a touché autre chose que le journal").toEqual([]);
    expect(geaendert, "et le journal, lui, a bien bougé").toContain(EVENTLOG_KEY);

    // et les quatre cellules « inchangé », lues au centime
    expect(MEM["state:lohnmonat:2026-09"]["P-KETTE-MAREK"].stunden).toBe(108.67);
    expect(MEM["state:lohnmonat:2026-09"]["P-KETTE-MAREK"].brutto).toBe(1520.38);
    expect(MEM["state:abschluss"]["2026-09"].status).toBe("geschlossen");
    expect(MEM["state:nachweise"][0].stunden).toBe(45.67);
    expect(MEM["state:statistik"]["2026-09"].rentabilitaet).toBe(43.45);
  });
});
