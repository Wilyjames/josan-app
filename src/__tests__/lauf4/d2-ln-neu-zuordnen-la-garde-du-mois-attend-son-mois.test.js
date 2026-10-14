// ============================================================
//  LAUF 4 · LOT D2 · LE MOIS CLOS ET `lnManagementRepository.neuZuordnen` :
//  LA GARDE EST LÀ, ET ELLE ATTEND QUE L'APPELANT LUI DONNE LE MOIS.
//  (`FILE-DES-DEFAUTS.md`, ma part — famille `D-MOIS-CLOS-SANS-GARDE`,
//   geste `2026-12-09|lnb|ln-neu-zuordnen-refus|B07-november#stoerung`.)
//
//  CE QUE M4 A MESURÉ, ET CE QUE SA MESURE A MANQUÉ.
//  `RAPPORTS/M4-CLOSED-MONTH.md` ① range cette porte parmi « 11 portes qui
//  n'appellent AUCUN garde de mois dans leur corps », la liste des gardes
//  cherchés étant `monatSperrePruefen`, `monatsWache`, `wennOffen`,
//  `istGeschlossen`, `monatGesperrt`. Or cette porte appelle BIEN un garde,
//  deux fois — mais il s'appelle `lnMonatVerriegelt` (managementRepository.js
//  l.170), un nom que cette liste ne contient pas. Le verdict « aucun garde »
//  est donc faux, et le FAIL mesuré au rejeu est pourtant réel : ce banc dit
//  pourquoi les deux peuvent être vrais en même temps.
//
//  LA CAUSE, ISOLÉE ICI. Les deux appels interrogent `monat` et `zielMonat`,
//  deux ARGUMENTS. `lnMonatVerriegelt(null)` rend `null` — pas de mois, pas
//  de question posée, pas de refus. La porte tient donc sa garde de
//  l'appelant. L'écran la nourrit (`ln/hooks.js:370-371`,
//  `monat: monatVon(e)`), mais `monatVon` rend `null` dès que l'entrée n'a pas
//  de `dd` qui soit une vraie `Date` — et tout autre appelant (une recette, un
//  adaptateur, la console d'un navigateur authentifié) n'a rien à passer.
//  Alors un Leistungsnachweis se décroche d'un chantier et se raccroche à un
//  autre DANS un mois clos, sans un mot : des heures sur lesquelles une
//  facture s'appuie peut-être déjà changent de chantier après l'arrêt des
//  chiffres.
//
//  ET LA MAISON SAIT DÉJÀ FAIRE SANS L'APPELANT. Trois portes du même module
//  lisent le mois DANS LA CLÉ du Kasten, avec la même expression : « le mois
//  est celui du LUNDI » (`ln/repository.js:76`, `ln/dossierRepository.js:83`,
//  et `rechnungRepository.js:210`). Leur règle commune est écrite : une clé
//  qui ne se lit pas ne refuse jamais — « l'absence de donnée n'est pas une
//  preuve de faute ».
//
//  CE QUE CE BANC N'EST PAS. Il ne pose AUCUNE question neuve à la garde : le
//  mois jugé reste le même, celui du Kasten. Il ne touche donc pas au constat
//  n°466 (le verrou qui ne juge que le DÉBUT d'un Leistungszeitraum), qui
//  demande, lui, une question de PLUS et reste la décision de Wilfrid.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { LN_KEY } = await import("../../modules/ln/repository.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");

const SRC = readFileSync(new URL("../../modules/ln/managementRepository.js", import.meta.url), "utf8");
const LN_REPO = readFileSync(new URL("../../modules/ln/repository.js", import.meta.url), "utf8");
const DOSSIER = readFileSync(new URL("../../modules/ln/dossierRepository.js", import.meta.url), "utf8");
const HOOKS = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");

/** Novembre est CLOS. Octobre reste ouvert. */
const MONAT_ZU = "2026-11";
/** Deux Kästen de NOVEMBRE — le mois du lundi se lit dans la clé. */
const K_NOV_VON = "23.11-29.11.26|0";
const K_NOV_ZIEL = "30.11-06.12.26|1";
/** Un Kasten d'OCTOBRE, le témoin du mois ouvert. */
const K_OKT_ZIEL = "26.10-01.11.26|0";
const AKTEUR = "LN-Management";

/** Le Nachweis qui bouge : celui de B07, comme le geste du 09.12. */
const REC = { st: "hochgeladen", fileId: "f-b07-nov", fname: "LN-B07-november.pdf",
  akteur: AKTEUR, ts: "2026-11-30T10:00:00.000Z" };

const lnLesen = () => S.sGet(LN_KEY, {});

async function monatSchliessen(monat) {
  await S.sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: "2026-12-03T17:00:00.000Z" } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

/** L'appel SANS mois : celui de tout appelant qui n'a pas de `dd`. */
const umhaengenOhneMonat = (vonKey, zielKey) => lnManagementRepository.neuZuordnen({
  vonKey, zielKey, rec: REC, akteur: AKTEUR,
  vonBaustelle: "B07", zielBaustelle: "B05",
});

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Wilfrid", rolle: "lnb" });
  await S.sSet(LN_KEY, { [K_NOV_VON]: REC });
});

// ------------------------------------------------------------
//  ① LE CODE D'AUJOURD'HUI (clause 546)
// ------------------------------------------------------------
describe("① La garde de cette porte, relue là où elle est", () => {
  it("la porte appelle BIEN un garde de mois, deux fois — il s'appelle `lnMonatVerriegelt`", () => {
    const i = SRC.indexOf("async neuZuordnen({ vonKey, zielKey, rec, akteur, vonBaustelle, zielBaustelle,");
    expect(i).toBeGreaterThan(0);
    const corps = SRC.slice(i, SRC.indexOf("\n  },", i));
    // Le nom que la liste de M4 ne contenait pas : d'où son « aucun garde ».
    expect(SRC).toContain("const lnMonatVerriegelt = async (monat) => {");
    // Et depuis la correction, les deux appels ont leur mois même sans
    // argument : il est lu dans la clé du Kasten.
    expect(corps).toContain("const mvVon = await lnMonatVerriegelt(monat || monatSperreAusKasten(vonKey));");
    expect(corps).toContain("const mvZiel = await lnMonatVerriegelt(zielMonat || monatSperreAusKasten(zielKey));");
  });

  it("et la porte JUMELLE des box a reçu la même défense, même cause", () => {
    // `boxNeuZuordnen` portait la garde identique, dépendante du même
    // argument : la clé d'une box commence par la même semaine.
    const i = SRC.indexOf("async boxNeuZuordnen({ vonBoxKey, zielBoxKey, rec, akteur, vonBaustelle, zielBaustelle,");
    expect(i).toBeGreaterThan(0);
    const corps = SRC.slice(i, SRC.indexOf("\n  },", i));
    expect(corps).toContain("const mvVon = await lnMonatVerriegelt(monat || monatSperreAusKasten(vonBoxKey));");
    expect(corps).toContain("const mvZiel = await lnMonatVerriegelt(zielMonat || monatSperreAusKasten(zielBoxKey));");
  });

  it("et ce garde ne pose aucune question quand le mois est vide", () => {
    const i = SRC.indexOf("const lnMonatVerriegelt = async (monat) => {");
    const corps = SRC.slice(i, SRC.indexOf("};", i));
    expect(corps).toContain('const m = String(monat || "").trim();');
    expect(corps).toContain("if (!m) return null;");
  });

  it("TÉMOIN : trois portes du module lisent le mois DANS LA CLÉ, sans rien demander", () => {
    const expr = "/^(\\d{2})\\.(\\d{2})-\\d{2}\\.\\d{2}\\.(\\d{2})/";
    expect(LN_REPO).toContain(expr);
    expect(DOSSIER).toContain(expr);
    expect(LN_REPO).toContain("`20${wo[3]}-${wo[2]}`");
    expect(DOSSIER).toContain("const monat = `20${wo[3]}-${wo[2]}`;");
  });

  it("et l'écran, lui, nourrit la garde — mais son mois peut être `null`", () => {
    expect(HOOKS).toContain("monat: monatVon(e), zielMonat: monatVon(ziel) });");
    expect(HOOKS).toContain("const monatVon = (x) => (x && x.dd instanceof Date ? isoDay(x.dd).slice(0, 7) : null);");
  });
});

// ------------------------------------------------------------
//  ② LE GESTE DU 09.12, JOUÉ : NOVEMBRE CLOS, L'APPEL SANS MOIS
// ------------------------------------------------------------
describe("② Novembre clos, un Nachweis déplacé par un appel sans mois", () => {
  it("⭐ la porte REFUSE, avec le motif de la maison", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(umhaengenOhneMonat(K_NOV_VON, K_NOV_ZIEL))
      .rejects.toThrow(new RegExp(`${MONAT_ZU}`));
  });

  it("⭐ et rien n'a bougé : le Nachweis est resté sur son chantier", async () => {
    await monatSchliessen(MONAT_ZU);
    await umhaengenOhneMonat(K_NOV_VON, K_NOV_ZIEL).catch(() => null);
    const ln = await lnLesen();
    expect(Object.keys(ln)).toEqual([K_NOV_VON]);
    expect(ln[K_NOV_ZIEL], "le chantier d'arrivée n'a rien reçu").toBeUndefined();
    expect(ln[K_NOV_VON].umgehaengtVon, "et le départ n'a pas été marqué").toBeUndefined();
    // Et le journal ne porte pas un acte qui n'a pas eu lieu.
    expect((await verlaufListe("ln")).filter((e) => e.aktion === "ln_neu_zugeordnet")).toHaveLength(0);
  });

  it("le mois d'ARRIVÉE est jugé aussi, pas seulement celui de départ", async () => {
    // Octobre ouvert → novembre clos : l'arrivée tombe dans le mois arrêté.
    await S.sSet(LN_KEY, { [K_OKT_ZIEL]: REC });
    await monatSchliessen(MONAT_ZU);
    await expect(umhaengenOhneMonat(K_OKT_ZIEL, K_NOV_ZIEL))
      .rejects.toThrow(new RegExp(`${MONAT_ZU}`));
    expect(Object.keys(await lnLesen())).toEqual([K_OKT_ZIEL]);
  });
});

// ------------------------------------------------------------
//  ③ LES TÉMOINS CONTRAIRES — CE QUI DOIT CONTINUER DE PASSER
// ------------------------------------------------------------
describe("③ Ce que la garde ne doit PAS refuser", () => {
  it("le mois OUVERT : le Nachweis se déplace, et l'acte est tracé", async () => {
    await monatSchliessen("2026-09");                 // un autre mois, clos
    const r = await umhaengenOhneMonat(K_NOV_VON, K_OKT_ZIEL);
    expect(r.rec.umgehaengtVon).toBe(K_NOV_VON);
    const ln = await lnLesen();
    expect(ln[K_OKT_ZIEL]).toBeTruthy();
    expect(ln[K_NOV_VON]).toBeUndefined();
    expect((await verlaufListe("ln")).filter((e) => e.aktion === "ln_neu_zugeordnet")).toHaveLength(1);
  });

  it("une clé qui ne se lit pas ne refuse JAMAIS (la règle écrite du module)", async () => {
    // « l'absence de donnée n'est pas une preuve de faute » (ln/repository.js).
    await monatSchliessen(MONAT_ZU);
    await S.sSet(LN_KEY, { "clef-exotique": REC });
    const r = await lnManagementRepository.neuZuordnen({ vonKey: "clef-exotique",
      zielKey: "autre-clef-exotique", rec: REC, akteur: AKTEUR,
      vonBaustelle: "B07", zielBaustelle: "B05" });
    expect(r.rec.umgehaengtVon).toBe("clef-exotique");
  });

  it("le mois DONNÉ par l'appelant refuse comme avant — rien n'est retiré", async () => {
    await monatSchliessen(MONAT_ZU);
    await expect(lnManagementRepository.neuZuordnen({ vonKey: K_NOV_VON,
      zielKey: K_NOV_ZIEL, rec: REC, akteur: AKTEUR, vonBaustelle: "B07",
      zielBaustelle: "B05", monat: MONAT_ZU, zielMonat: MONAT_ZU }))
      .rejects.toThrow(new RegExp(`${MONAT_ZU}`));
  });

  it("le même Kasten de départ et d'arrivée reste un non-geste, mois clos ou non", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await lnManagementRepository.neuZuordnen({ vonKey: K_NOV_VON,
      zielKey: K_NOV_VON, rec: REC, akteur: AKTEUR });
    expect(r.unveraendert).toBe(true);
  });

  it("et le constat n°466 reste entier : aucune question neuve n'est posée", () => {
    // La garde juge le mois du Kasten, comme avant. Le verrou du
    // Leistungszeitraum (début seulement) n'est pas touché par ce banc.
    const i = SRC.indexOf("async neuZuordnen({ vonKey, zielKey, rec, akteur, vonBaustelle, zielBaustelle,");
    const corps = SRC.slice(i, SRC.indexOf("\n  },", i));
    expect((corps.match(/lnMonatVerriegelt\(/g) || []).length, "deux appels, pas trois").toBe(2);
  });
});
