// ------------------------------------------------------------
//  R04 · URLAUB, KRANK ET COMPTEURS — CE QUE LA MESURE A TROUVÉ ENCORE OUVERT.
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R04 range sous A13 (« la trace »)
//  trois défauts déjà payés — n°210 (la trace est enfin VISIBLE, pas seulement
//  écrite), n°227 (le compte ne bouge JAMAIS sans un humain), n°228 (toute
//  correction a son chemin de retour). Ces trois-là ont été tenus au COMPTE
//  D'HEURES (`src/modules/lohn/__tests__/n227…`, `n228…`). Le compte d'URLAUB,
//  lui, n'a jamais été mesuré sur ce point : on relit donc ses trois portes
//  d'écriture (`urlaubSpeichern`, `urlaubVerbuchen`, `urlaubStornieren`) et on
//  demande au journal ce qu'il en sait.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   ① la correction MANUELLE du compteur (Anspruch / Genommen / Übertrag) —
//     l'écran ne passe aucun `akteur` (VerwaltungBereich.jsx l.717-726) et le
//     repository n'écrit ni `herkunftFelder` ni ligne au Verlauf
//     (repository.js l.492-500). Des jours de congé — donc de l'argent —
//     changent de valeur sans un nom et sans un retour possible.
//   ② l'approbation et le storno déplacent `genommen` sans une ligne au
//     journal, alors que la Vorlage d'à côté (`urlaubVorlageSetzen`, l.588)
//     en écrit une pour un simple fichier.
//   ③ le Verfall du 30.03 (Wortlaut 144) : `uebertragGueltig` (logic.js l.661)
//     prend `k.jahr || now.getFullYear()`. Sans `jahr`, la date de péremption
//     GLISSE avec l'horloge — le report ne périt jamais. Avec un `jahr` d'une
//     année révolue, il périt au 1er janvier, pas au 30.03.
//   ④ la demande de libération à l'Einsatzleitung (Wortlaut 33) survit au
//     storno du congé qui l'a fait naître : personne ne l'efface jamais.
//   ⑤ le message de l'écran promet « Tage zurückgebucht » avant que le storno
//     ait rendu quoi que ce soit, et l'échec d'écriture ne va qu'à la console.
//   ⑥ `urlaubFehler` répond « ne doivent pas être négatives » à une saisie qui
//     n'est pas un nombre — « 12,5 », la virgule allemande.
//   ⑦ un congé à cheval sur le 31.12 se décompte ENTIÈREMENT sur le compte de
//     l'année en cours (A5/A12 : « absence à cheval sur l'année »).
//
//  Les `it.fails` PASSENT tant que le défaut vit ; ils rougiront le jour de la
//  réparation, et ce jour-là on les retourne en `it`.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { uebertragGueltig, urlaubFehler, urlaubRest, uebertragVerfaelltAm } from "../logic.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le journal est partagé par tous les workers : on filtre sur l'identifiant
 *  exact du dossier, jamais sur les N dernières lignes. */
const spurenFuer = async (maId) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

// ============================================================
//  ① LA CORRECTION À LA MAIN — NI HUMAIN, NI RETOUR
// ============================================================
describe("R04 · A13 — la correction manuelle du compteur d'Urlaub", () => {
  it("mesure de contrôle : la correction est bien ÉCRITE, elle n'est pas perdue", async () => {
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 3, uebertrag: 2, jahr: 2026 });
    expect(k.anspruch).toBe(24);
    expect(k.genommen).toBe(3);
    expect(k.uebertrag).toBe(2);
  });

  it.fails("n227 — le compte bouge SANS un humain : aucun nom n'est écrit sur le dossier", async () => {
    // Scénario : la Verwaltung ouvre la fiche de P-R04-KORR et ramène
    // « Genommen » de 3 à 0 (trois jours de congé rendus à la main).
    await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026 });
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    // `urlaubVerbuchen` et `urlaubStornieren` posent `herkunftFelder(akteur)`.
    // `urlaubSpeichern` — la seule porte VRAIMENT manuelle — n'en pose aucun.
    const nom = k.akteur || k.wer || k.zugeordnetVon || null;
    expect(nom, "n227 : trois jours rendus à la main, et personne ne les signe").toBeTruthy();
  });

  it.fails("n210/n228 — et le Verlauf n'en sait rien : la correction n'a pas de chemin de retour", async () => {
    await verwaltungRepository.urlaubSpeichern("P-R04-SPUR", { anspruch: 24, genommen: 12, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubSpeichern("P-R04-SPUR", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    const spuren = await spurenFuer("P-R04-SPUR");
    expect(spuren.length, "n210 : douze jours de congé effacés, zéro ligne au journal").toBeGreaterThan(0);
  });

  it.fails("KETTE — l'écran n'a même pas de quoi nommer l'humain : il n'envoie pas d'akteur", () => {
    // VerwaltungBereich.jsx l.717-726 : `vw.urlaubSpeichern(maId, { anspruch,
    // genommen, uebertrag, jahr })` — quatre chiffres, pas un nom. Le module
    // sait pourtant le lire (`verlaufAkteur()` est utilisé trois lignes plus
    // haut pour le Verfall).
    const bloc = JSX.slice(JSX.indexOf("const speichern = async (maId)"), JSX.indexOf("const speichern = async (maId)") + 500);
    expect(bloc, "l'appel de sauvegarde ne porte aucun akteur").toMatch(/akteur/);
  });
});

// ============================================================
//  ② APPROBATION ET STORNO — LE COMPTEUR BOUGE, LE JOURNAL SE TAIT
// ============================================================
describe("R04 · A13 — l'approbation et le storno face au Verlauf", () => {
  it("mesure de contrôle : le décompte et le retour fonctionnent, et ils portent un acteur", async () => {
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-VERB", antragId: "A-R04-1", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    expect(v.tage).toBe(5);
    expect(v.konto.akteur || v.konto.wer || v.konto.zugeordnetVon).toBeTruthy();
    const s = await verwaltungRepository.urlaubStornieren({ maId: "P-R04-VERB", antragId: "A-R04-1", akteur: "Verwaltung" });
    expect(s.tage).toBe(5);
    expect(s.konto.genommen).toBe(0);
  });

  it.fails("n210 — cinq jours débités puis rendus, et le Verlauf n'a pas une ligne", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-VERB2", antragId: "A-R04-2", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-VERB2", antragId: "A-R04-2", akteur: "Verwaltung" });
    const spuren = await spurenFuer("P-R04-VERB2");
    expect(spuren.length, "deux mouvements de compteur, zéro ligne — la Vorlage d'à côté en écrit une pour un fichier")
      .toBeGreaterThanOrEqual(2);
  });

  it("mesure de contrôle : le module SAIT tracer — sa fonction `spure` existe et sert ailleurs", () => {
    expect(REPO).toMatch(/async function spure\(/);
    expect(REPO).toMatch(/aktion: "urlaubvorlage_hochgeladen"/);
  });
});

// ============================================================
//  ③ LE VERFALL DU 30.03 — QUAND LE COMPTE N'A PAS D'ANNÉE
// ============================================================
describe("R04 · A4/A12 — le 30.03 est un déclencheur DATÉ (Wortlaut 144)", () => {
  it("mesure de contrôle : avec son année, le report tient jusqu'au 29 et tombe le 30", () => {
    const k = { uebertrag: 5, jahr: 2026 };
    expect(uebertragGueltig(k, new Date("2026-03-29T23:00:00"))).toBe(true);
    expect(uebertragGueltig(k, new Date("2026-03-30T00:00:00"))).toBe(false);
    expect(uebertragVerfaelltAm(2026)).toBe("2026-03-30");
  });

  it.fails("un compte SANS `jahr` : la date de péremption glisse avec l'horloge — le report ne périt jamais", () => {
    // Scénario : le compte est né d'une approbation (`urlaubVerbuchen` crée
    // `{...konto}` à partir de rien : ni `anspruch`, ni `jahr`), puis un
    // Übertrag y est posé par un import ou une reprise de données.
    // logic.js l.661 : `const jahr = k.jahr || now.getFullYear();`
    const k = { uebertrag: 5 };
    const valide = [2027, 2028, 2029].map((a) => uebertragGueltig(k, new Date(`${a}-02-01T09:00:00`)));
    expect(valide, "cinq jours de 2026 encore dépensables en 2029 : le Verfall ne s'applique jamais")
      .toEqual([false, false, false]);
  });

  it.fails("un compte resté sur l'année précédente perd son report le 1er JANVIER, pas le 30.03", () => {
    // Rien dans l'application ne fait passer un `urlaubKonto` d'une année à la
    // suivante : `jahr` n'est réécrit que si quelqu'un rouvre la fiche.
    // Le report de 2026 devrait vivre jusqu'au 29.03.2027 (entrée 144).
    const k = { uebertrag: 5, jahr: 2026 };
    expect(uebertragGueltig(k, new Date("2027-01-02T09:00:00")),
      "le 2 janvier, cinq jours de report ont déjà disparu du solde").toBe(true);
  });

  it.fails("et le solde AFFICHÉ suit la même perte : 24 au lieu de 29", () => {
    const k = { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 };
    expect(urlaubRest(k, new Date("2027-01-02T09:00:00")), "cinq jours évaporés au changement d'année").toBe(29);
  });
});

// ============================================================
//  ④ L'ORPHELIN — LA LIBÉRATION QUI SURVIT À SON CONGÉ
// ============================================================
describe("R04 · A10 — orphelins et cascades autour du congé", () => {
  it("mesure de contrôle : le congé qui touche des Schichten demande bien sa libération", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-R04-ORPH", maId: "P-R04-ORPH", maName: "P-R04-ORPH", von: "2026-06-01", bis: "2026-06-05",
      schichten: ["s1", "s2"],
    });
    const offen = (await verwaltungRepository.einsatzFreigaben()).filter((f) => f.antragId === "A-R04-ORPH");
    expect(offen).toHaveLength(1);
    expect(offen[0].status).toBe("offen");
  });

  it.fails("le congé est annulé, et l'Einsatzleitung continue de devoir libérer un congé qui n'existe plus", async () => {
    // Scénario complet : Urlaub approuvé 01–05.06, deux Schichten touchées →
    // demande de libération « offen ». Le Mitarbeiter annule, la Verwaltung
    // storne : les jours reviennent au compte…
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-ORPH2", antragId: "A-R04-ORPH2", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-R04-ORPH2", maId: "P-R04-ORPH2", maName: "P-R04-ORPH2", von: "2026-06-01", bis: "2026-06-05",
      schichten: ["s1", "s2"],
    });
    const zurueck = await verwaltungRepository.urlaubStornieren({
      maId: "P-R04-ORPH2", antragId: "A-R04-ORPH2", akteur: "Verwaltung",
    });
    expect(zurueck.tage).toBe(5);   // le compte, lui, est juste
    // …mais la file de l'Einsatzleitung, elle, ne l'apprend jamais.
    const nachher = (await verwaltungRepository.einsatzFreigaben())
      .filter((f) => f.antragId === "A-R04-ORPH2" && f.status === "offen");
    expect(nachher, "une décision réclamée sur un congé annulé — la file ne peut que grandir").toHaveLength(0);
  });

  it("mesure de contrôle : rien, nulle part, n'efface une entrée de `urlaubFreigaben`", () => {
    expect(REPO).toMatch(/urlaubFreigaben/);
    expect(REPO, "aucun delete sur la file des libérations").not.toMatch(/delete\s+[^\n]*urlaubFreigaben/);
  });
});

// ============================================================
//  ⑤ LE MESSAGE QUI PROMET AVANT DE SAVOIR
// ============================================================
describe("R04 · A7 — le refus d'écriture doit se dire", () => {
  it.fails("KETTE — l'écran annonce « Tage zurückgebucht » AVANT que le storno ait rendu un jour", () => {
    // App.jsx l.5307 : le toast est émis dans `setStatus`, juste après
    // `setAntraege`, alors que `urlaubStornieren` n'est appelé QUE vingt lignes
    // plus bas (l.5329) et qu'il rend `{ tage: 0 }` quand aucune entrée n'a
    // jamais été décomptée (repository.js l.628).
    const i = APP.indexOf("Antrag storniert — Tage zurückgebucht");
    expect(i, "la phrase existe bien dans l'écran").toBeGreaterThan(0);
    const j = APP.indexOf("urlaubStornieren", i);
    expect(j, "la promesse est faite APRÈS que le retour soit connu").toBe(-1);
  });

  it.fails("KETTE — l'échec d'écriture du compteur ne va qu'à la console : l'écran n'en dit rien", () => {
    // App.jsx l.5172 et l.5330 : `.catch(e=>console.warn("[urlaub] …", e))`.
    // Hors ligne, ou sur un 401, le congé est approuvé à l'écran et le compte
    // n'a pas bougé — sans un mot. A7 : « le refus d'écriture se dit ».
    for (const m of ["[urlaub] Verbuchung", "[urlaub] Storno"]) {
      const i = APP.indexOf(m);
      const zeile = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));
      expect(zeile, `${m} : l'échec doit atteindre l'humain, pas la console`).toMatch(/toast/);
    }
  });
});

// ============================================================
//  ⑥ LE MESSAGE D'ERREUR QUI MENT
// ============================================================
describe("R04 · A5 — ce que `urlaubFehler` répond aux bords", () => {
  it("mesure de contrôle : un vrai négatif est bien refusé, et un compte vide passe", () => {
    expect(urlaubFehler({ anspruch: -1 })).toBe("Werte dürfen nicht negativ sein");
    expect(urlaubFehler({ anspruch: "", genommen: "", uebertrag: "" })).toBeNull();
    expect(urlaubFehler({ anspruch: 0, genommen: 0, uebertrag: 0 })).toBeNull();
  });

  it.fails("« 12,5 » — la virgule allemande — se fait refuser pour une raison FAUSSE", () => {
    // logic.js l.667 : `!(+v >= 0)` — `+"12,5"` vaut NaN, et NaN >= 0 est faux.
    // La saisie n'est pas négative : elle n'est pas un nombre. On dit à la
    // Verwaltung de retirer un signe moins qu'elle n'a jamais tapé.
    const f = urlaubFehler({ genommen: "12,5" });
    expect(f, "un message d'erreur qui nomme le vrai empêchement").not.toBe("Werte dürfen nicht negativ sein");
  });
});

// ============================================================
//  ⑦ LE CONGÉ À CHEVAL SUR L'ANNÉE — RÈGLE MÉTIER, WILFRID TRANCHE
// ============================================================
describe("R04 · A12 — une absence à cheval sur le 31.12", () => {
  it("mesure de contrôle : les jours ouvrés des deux années sont bien comptés", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR", antragId: "A-R04-JAHR", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    // 28–31.12 (lun–jeu) + 01.01 (ven) + 04–08.01 (lun–ven) = 10 jours ouvrés
    expect(r.tage).toBe(10);
  });

  it.fails("RÈGLE MÉTIER — les six jours de janvier sont débités du droit de 2026", async () => {
    // `urlaubKonto[maId]` est UN seul enregistrement : `jahr` n'est qu'une
    // étiquette, jamais une clé. Un congé du 28.12.2026 au 08.01.2027 retire
    // ses dix jours du droit 2026, dont six qui appartiennent à 2027.
    // Qui décide (droit de l'année de la demande, ou de l'année du jour) est
    // une question de RÈGLE : elle est notée, pas tranchée ici.
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR2", antragId: "A-R04-JAHR2", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    expect(r.konto.genommen, "le droit 2026 ne doit porter que ses quatre jours de décembre").toBe(4);
  });
});
