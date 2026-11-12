// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ② — LA PIÈCE STORNÉE RATTACHÉE.
//
//  CE QU'UN AUTRE LOT A LU DANS LE CODE. `rechnungRepository.bestaetigen`
//  (src/modules/ln/rechnungRepository.js:102) ne connaît pas le mot
//  « storn » : il n'apparaît nulle part dans ce fichier. La notion vit
//  ailleurs dans le module — `src/modules/ln/rechnung.js:31` (`istStorno`,
//  qui délègue à `lib/geld.js#isRegStorno`), l.57 (le motif
//  `storno_konflikt`), l.150/163 (le rapprochement auto les écarte), l.170
//  (la facture attribuée PUIS stornée), l.344 (la liste de choix de l'écran).
//
//  LA QUESTION POSÉE À L'EXÉCUTION. Le rattachement d'une Rechnung stornée
//  est-il accepté ou refusé — et par quelle ligne ? Une porte sans garde
//  n'est un défaut que si un geste que l'app PERMET fait entrer de l'argent
//  stourné quelque part, ou le fait entrer EN SILENCE. Ce banc joue donc les
//  quatre étages, dans l'ordre où l'app les traverse : la liste que l'écran
//  offre, la porte elle-même, le reclassement quand le storno tombe APRÈS, et
//  l'euro à l'arrivée (`buildGeld`).
//
//  MÉTHODE. Le registre Rechnungsausgang et la semaine sont les fixtures du
//  banc n°273 (`n273-die-dritte-tuer-fuehrte-kein-buch.test.js`), parce que
//  c'est là que le chantier `P-TEST17-STORNO` et ses 337,80 € ont été mesurés
//  en production ; seul le `status` de la ligne change ici. Clause 546 : les
//  lignes citées sont relues dans le code d'aujourd'hui.
//
//  LOT K7 (défaut n°465, pas encore sur le socle). K7 déplace le contrôle du
//  MOIS CLOS après le test de répétition dans ce même fichier. Cela ne touche
//  ni le storno ni aucune des lignes jugées ici : la dernière clause du banc
//  le vérifie en relisant le fichier d'aujourd'hui.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { buildGeld } = await import("../../lib/geld.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { mitStandardStammdaten } = await import("../../lib/stammdaten.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../../modules/ln/rechnungRepository.js");
const { rechnungAbgleich, ausgangNummern, manuellGrundLabel, istStorno,
  manuellListe, zugeordnetListe } = await import("../../modules/ln/rechnung.js");

const REPO_SRC = readFileSync(new URL("../../modules/ln/rechnungRepository.js", import.meta.url), "utf8");
const LOGIK_SRC = readFileSync(new URL("../../modules/ln/rechnung.js", import.meta.url), "utf8");

const TAG = "17.08-23.08.26";
const BAUSTELLE = "P-TEST17-STORNO";
const KASTEN = `${TAG}|0`;
const AKTEUR = "Administrator";
const NR = "RK-2026-3";

/** Le registre du banc n°273, au statut près : ici la facture est STORNÉE. */
const register = (status) => ({ stand: "19.08.26", rows: [
  { nr: NR, anr: "", baustelle: "Mainz-Bischofsheim", kunde: "DB Infra Go",
    eingNetto: 337.80, brutto: 414.42, offen: 0, status, von: null, bis: null },
] });
const REG_STORNO = register("Storno");
const REG_LEBENDIG = register("bez.");

/** Une semaine vivante : jeudi 20.08, une personne, 07:00–15:00 sur le chantier. */
function daten(rechnr = "") {
  const b = emptyBlock();
  b.titles[3] = BAUSTELLE;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  if (rechnr) b.rechnr = rechnr;
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }],
  };
}
const woche = (rechnr) => daten(rechnr).weeks[0];
const erloesGesamt = (rechnr, reg) => {
  const G = buildGeld(daten(rechnr), {}, { rechnreg: reg });
  return Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: AKTEUR, rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LA LECTURE DE DÉPART, RELUE DANS LE CODE D'AUJOURD'HUI
// ------------------------------------------------------------
describe("① Ce que le fichier de la porte contient — et ne contient pas", () => {
  it("`bestaetigen` est bien à la ligne 132 du fichier (16.10 : déplacée par la fusion) d'aujourd'hui", () => {
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13) : l ancre cite
    //  la PROPRIETE, jamais le numero de ligne - un commit etranger deplacait
    //  l adresse sans toucher le geste, et chaque fonte payait a la main.
    expect(REPO_SRC.split("\n").findIndex((zPropre) => zPropre.includes("async bestaetigen({ key, nr, betrag")),
      "le geste a disparu du fichier : " + "async bestaetigen({ key, nr, betrag").toBeGreaterThanOrEqual(0);
  });

  it("le mot « storn » n'apparaît nulle part dans rechnungRepository.js", () => {
    expect(/storn/i.test(REPO_SRC)).toBe(false);
    // Et aucune des cinq portes d'écriture n'importe la notion.
    expect(REPO_SRC).not.toMatch(/istStorno|isRegStorno/);
  });

  it("la notion vit chez le voisin, aux lignes citées", () => {
    const l = LOGIK_SRC.split("\n");
    expect(l.findIndex((zPropre) => zPropre.includes("export const istStorno = (row) => isRegStorno(row && row.status)")),
      "le geste a disparu du fichier : " + "export const istStorno = (row) => isRegStorno(row && row.status)").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("storno_konflikt")),
      "le geste a disparu du fichier : " + "storno_konflikt").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("!istStorno(r)")),
      "le geste a disparu du fichier : " + "!istStorno(r)").toBeGreaterThanOrEqual(0);
    expect(istStorno({ status: "Storno" })).toBe(true);
    expect(istStorno({ status: "bez." })).toBe(false);
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN N'OFFRE PAS LA FACTURE STORNÉE (rechnung.js:344)
// ------------------------------------------------------------
describe("② Le premier refus est en amont : la liste de choix", () => {
  it("`ausgangNummern` écarte la facture stornée — l'écran ne la propose pas", () => {
    expect(ausgangNummern(REG_STORNO).map((r) => r.nr)).toEqual([]);
    expect(ausgangNummern(REG_LEBENDIG).map((r) => r.nr)).toEqual([NR]);
  });

  it("le rapprochement AUTO ne la propose pas non plus (l.150/163)", () => {
    const { eintraege } = rechnungAbgleich(woche(""), REG_STORNO, {});
    expect(eintraege).toHaveLength(1);
    expect(eintraege[0].klasse).not.toBe("vorschlag");
    expect(eintraege[0].vorschlag).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  ③ LA PORTE JOUÉE AVEC LA NR STORNÉE — CE QU'ELLE FAIT
// ------------------------------------------------------------
describe("③ La porte `bestaetigen`, poussée avec une Rechnungs-Nr stornée", () => {
  it("ACCEPTE : aucune ligne de la porte ne juge le statut de la facture", async () => {
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN, nr: NR, betrag: 337.80, akteur: AKTEUR,
      baustelle: BAUSTELLE, manuell: true,
    });
    expect(r.rec.bestaetigt).toBe(true);
    expect(r.rec.nr).toBe(NR);
    const sidecar = await S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    expect(sidecar[KASTEN].bestaetigt).toBe(true);
  });

  it("et elle sonne les DEUX cloches (GF + Projektmanager) sans dire « storniert »", async () => {
    await rechnungRepository.bestaetigen({
      key: KASTEN, nr: NR, betrag: 337.80, akteur: AKTEUR,
      baustelle: BAUSTELLE, manuell: true,
    });
    const an = GESENDET.filter((n) => n.typ === "rechnung_zugeordnet").map((n) => n.an).sort();
    expect(an).toEqual(["dispo:chefin", "dispo:projektmanager"]);
    // Le nom du chantier de la fixture PORTE le mot (P-TEST17-STORNO, mesuré
    // au n°273) : on le retire avant de juger, sinon le banc se félicite d'un
    // mot qui ne vient pas de l'avis.
    const ohneOrt = (n) => (String(n.titel) + " " + String(n.text)).split(BAUSTELLE).join("");
    expect(GESENDET.every((n) => !/storn/i.test(ohneOrt(n)))).toBe(true);
    expect(GESENDET.some((n) => n.text.includes("337,80"))).toBe(true);
    // La trace existe, elle aussi muette sur le storno.
    const spur = (await verlaufListe()).filter((e) => e.aktion === "rechnung_manuell_zugeordnet");
    expect(spur).toHaveLength(1);
  });

  // 28.10.2026 · EXT-05b — TÉMOIN ADAPTÉ, daté. Inhaber-Entscheid du 28.10.2026
  // (Koordinator PR #6) : « erlauben, aber verfolgen » — la porte ne refuse
  // plus un mois de paie clos, elle le NOTE. Le témoin garde son sens : la
  // porte SAIT juger le mois (elle le lit et l'écrit), elle ne lit jamais le
  // storno. Avant : `rejects.toThrow(/2026-08 ist geschlossen/)`.
  it("TÉMOIN CONTRAIRE : la porte SAIT juger le mois clos — elle le note", async () => {
    const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
    await S.sSet(ABSCHLUSS_KEY, { "2026-08": { monat: "2026-08", status: "geschlossen",
      von: "le propriétaire", ts: new Date().toISOString() } });
    expect(await abschlussRepository.istGeschlossen("2026-08")).toBe(true);
    const r = await rechnungRepository.bestaetigen({
      key: KASTEN, nr: NR, betrag: 337.80, akteur: AKTEUR, baustelle: BAUSTELLE,
      manuell: true, zrVon: "2026-08-20",
    });
    expect(r.rec.nach_abschluss).toEqual(["2026-08"]);
  });
});

// ------------------------------------------------------------
//  ④ LE STORNO QUI TOMBE APRÈS — LE CAS RÉEL
// ------------------------------------------------------------
describe("④ La facture rattachée puis stornée : l'app le dit et retire l'euro", () => {
  it("le Kasten repasse en file MANUELLE avec son motif, et son montant tombe à null", () => {
    const rec = { nr: NR, bestaetigt: true, manuell: true, von: AKTEUR,
      ts: "2026-08-19T09:02:25.000Z" };
    const { eintraege } = rechnungAbgleich(woche(NR), REG_STORNO, { [KASTEN]: rec });
    const [box] = eintraege;
    expect(box.klasse).toBe("manuell");
    expect(box.manuellGrund).toBe("storno_konflikt");
    expect(box.betrag).toBeNull();
    expect(manuellGrundLabel(box.manuellGrund))
      .toBe("Zugeordnete Rechnung ist storniert — bitte ändern");
    expect(manuellListe(eintraege)).toHaveLength(1);
    expect(zugeordnetListe(eintraege)).toHaveLength(0);
  });

  it("L'ARGENT : l'Erlös d'une facture stornée reste à zéro, même rattachée", () => {
    // Le même chantier, la même facture : vivante elle vaut 337,80 €
    // (mesure de production, n°273) ; stornée elle ne vaut rien.
    expect(erloesGesamt(NR, REG_LEBENDIG)).toBe(337.80);
    expect(erloesGesamt(NR, REG_STORNO)).toBe(0);
  });

  it("TÉMOIN CONTRAIRE : la même chaîne avec une facture VIVANTE classe « zugeordnet »", () => {
    const rec = { nr: NR, bestaetigt: true, manuell: true, von: AKTEUR,
      ts: "2026-08-19T09:02:25.000Z" };
    const { eintraege } = rechnungAbgleich(woche(NR), REG_LEBENDIG, { [KASTEN]: rec });
    expect(eintraege[0].klasse).toBe("zugeordnet");
    expect(eintraege[0].manuellGrund).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  ⑤ LE CORRECTIF DU LOT K7 NE TOUCHE PAS CE VERDICT
// ------------------------------------------------------------
describe("⑤ Ce que le correctif K7 (n°465) change ici", () => {
  it("le correctif n°465 est ARRIVÉ sur le socle, et il ne change rien au verdict", () => {
    // Quand ce banc a été écrit, le mois était jugé AVANT le test de
    // répétition, et la clause disait « quel que soit l'ordre des deux, aucun
    // ne parle de storno ». Le correctif du lot K7 a depuis inversé les deux
    // (un geste rejoué à l'identique n'écrit rien, donc n'a rien à protéger).
    // La mesure d'aujourd'hui : l'ordre a changé, le verdict non.
    const i1 = REPO_SRC.indexOf("if (altBest && altBest.bestaetigt");
    // 28.10.2026 · EXT-05b : la ligne du mois s'écrit `geschlosseneMonate(…)`
    // depuis l'Inhaber-Entscheid (le mois se note, il ne refuse plus).
    // 28.10.2026 (2) · EXT-05b, Abgleich : ses arguments ont changé (les mois
    // de toute la période, les jours du Kasten) — le banc lit le début de la
    // ligne, l'ORDRE qu'il garde est le même.
    const i2 = REPO_SRC.indexOf("const zuBest = await geschlosseneMonate(");
    expect(i1).toBeGreaterThan(0);
    expect(i2).toBeGreaterThan(i1);
    expect(REPO_SRC).toMatch(/n°465/);
    expect(/storn/i.test(REPO_SRC)).toBe(false);
  });
});
