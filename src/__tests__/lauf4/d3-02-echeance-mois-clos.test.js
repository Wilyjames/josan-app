// ============================================================
//  LAUF 4 · LOT D3 · `D-MOIS-CLOS-SANS-GARDE` — L'ÉCHÉANCIER : LE GARDE
//  REGARDAIT LE MAUVAIS CHAMP.
//
//  D'OÙ IL VIENT. `FILE-DES-DEFAUTS.md` §A (M4, `origin/l4c-m4`), famille
//  `D-MOIS-CLOS-SANS-GARDE`, porte `unterkunftZahlungRepository.loeschen`.
//  M4 la range en « **(A) CANDIDAT** » avec une hypothèse qu'elle dit
//  explicitement ne PAS avoir prouvée : « ces portes APPELLENT un garde de
//  mois, et l'écriture datée du mois clos est passée tout de même.
//  L'hypothèse la plus probable, que je n'ai PAS prouvée : le garde
//  interroge un AUTRE champ de date que celui qui porte le geste. Je ne
//  tranche pas sans l'avoir joué. »
//
//  JOUÉE : L'HYPOTHÈSE EST LA BONNE. Une échéance peut naître SANS `monat`
//  (`planen` écrit `monat: daten.monat || ""`, et `zahlungFehler` ne l'exige
//  pas — `__tests__/konzept-logik` l.302 rend `null` sur
//  `{betragSoll, faelligAm}` seuls), et `monatSperrePruefen` rend la main EN
//  SILENCE sur un mois illisible, PAR DESSEIN (« une date inconnue ne se
//  transforme JAMAIS en refus », l.52-55). Le garde regardait `z.monat`, vide ;
//  le mois était pourtant connaissable, l'échéance portant `faelligAm`.
//  **Un Soll qui disparaît est une dette qui disparaît.**
//
//  CE QUE CE BANC NE COUVRE PAS, ET QUI LE COUVRE. Les deux autres portes de
//  ma part de cette famille côté Unterkunft — `mitarbeiterEntfernt` et le
//  bord déplacé dans un mois clos — ont leur propre banc, posé par l'autre
//  fenêtre D3 :
//  `gardien-unterkunft-austritt-monat-geschlossen.test.js` (13 clauses) et
//  `gardien-unterkunft-bord-im-geschlossenen-monat.test.js`. Les deux
//  fenêtres ont travaillé la même famille en parallèle ; sa correction de
//  `mitarbeiterEntfernt` est retenue — elle réutilise le garde EXISTANT et
//  son champ `monatGeschlossen`, l'idiome que `planErzeugen` emploie déjà
//  (l.1509-1517), au lieu d'un second lecteur, et elle ne change pas le
//  contrat à deux champs que le banc S33 de la Verwaltung lit depuis le
//  05.09. Ce banc-ci ne garde donc QUE ce qu'aucun autre ne tient.
//
//  MÉTHODE. Les portes sont JOUÉES sur le magasin en mémoire (MEM/DEMO).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { unterkunftRepository, unterkunftZahlungRepository } =
  await import("../../modules/unterkunft/repository.js");

const MONAT_ZU = "2026-11";

async function monatSchliessen(monat) {
  const alt = (await S.sGet(ABSCHLUSS_KEY, {})) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...alt,
    [monat]: { monat, status: "geschlossen", von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const plan = (patch) => unterkunftZahlungRepository.planen({
  unterkunftId: "u-1", vertragId: "v-1", betragSoll: 500, faelligAm: "2026-11-10", ...patch,
}, "Wilfrid");

const lebt = async (id) =>
  (await unterkunftZahlungRepository.liste()).some((x) => x.id === id);

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LA CAUSE, À NU
// ------------------------------------------------------------
describe("① La cause : une échéance peut naître sans son mois", () => {
  it("`planen` accepte une échéance SANS `monat`, et c'est `faelligAm` qui le porte", async () => {
    const z = await plan({});
    expect(z.monat).toBe("");
    expect(z.faelligAm).toBe("2026-11-10");
  });

  it("le garde, lui, se taît sur un mois illisible — et c'est VOULU", async () => {
    // Ce n'est pas le garde qu'il fallait corriger : son silence est écrit,
    // daté et motivé (« un magasin illisible ou une date inconnue ne se
    // transforment JAMAIS en refus — l'absence de donnée n'est pas une preuve
    // de faute »). C'est l'APPELANT qui lui donnait un mois vide alors qu'il
    // en avait un sous la main. La correction nourrit le garde, elle ne le
    // réécrit pas.
    const src = (await import("node:fs")).readFileSync(
      new URL("../../modules/unterkunft/repository.js", import.meta.url), "utf8");
    expect(src).toMatch(/une date inconnue ne se/);
    expect(src).toMatch(/if \(!\/\^\\d\{4\}-\\d\{2\}\$\/\.test\(m\)\) return;/);
  });
});

// ------------------------------------------------------------
//  ② LA DETTE EFFACÉE DANS UN MOIS CLOS
// ------------------------------------------------------------
describe("② La suppression d'un Soll daté d'un mois clos", () => {
  it("sans `monat`, la suppression est REFUSÉE — le mois se lit sur `faelligAm`", async () => {
    const z = await plan({});
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftZahlungRepository.loeschen(z.id, "Wilfrid", "Irrtum"))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    expect(await lebt(z.id)).toBe(true);
  });

  it("TÉMOIN : avec un `monat` bien formé, elle refusait déjà", async () => {
    const z = await plan({ monat: MONAT_ZU });
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftZahlungRepository.loeschen(z.id, "Wilfrid", "Irrtum"))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
  });

  it("LE MÊME TROU chez les deux sœurs du même objet : `erfassen` et `korrigieren`", async () => {
    // C'est la MÊME ligne, trouée de la même façon, dans le même objet.
    // N'en corriger qu'une — celle que la file nomme — laisserait la cause en
    // place pour le prochain banc.
    const a = await plan({});
    const b = await plan({ vertragId: "v-2" });
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftZahlungRepository.erfassen(a.id, { betrag: 500 }, "Wilfrid"))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
    await expect(unterkunftZahlungRepository.korrigieren(b.id, { betragIst: 250 }, "Korrektur", "Wilfrid"))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
  });

  it("NON-RÉGRESSION : hors mois clos, la suppression motivée passe", async () => {
    const z = await plan({});
    await monatSchliessen("2026-10");
    expect(await unterkunftZahlungRepository.loeschen(z.id, "Wilfrid", "Irrtum")).toBe(true);
    expect(await lebt(z.id)).toBe(false);
  });

  it("LE TROU EST FERMÉ, PAS RÉTRÉCI : `faelligAm` est OBLIGATOIRE à la création", async () => {
    // Mesuré en le jouant, et c'est plus fort que ce que j'attendais :
    // `zahlungFehler` EXIGE l'échéance (« Fälligkeit »), là où il n'exige pas
    // le mois. Toute échéance plantée porte donc un `faelligAm`, donc un mois
    // LISIBLE pour `zahlungMonat` — le repli silencieux du garde n'est plus
    // atteignable par cette porte du tout, au lieu d'être seulement moins
    // probable. Si cette clause rougit un jour, c'est que `faelligAm` est
    // devenu optionnel, et le trou se rouvre avec lui.
    await expect(plan({ faelligAm: "" })).rejects.toThrow(/Fälligkeit/);
    await expect(plan({ faelligAm: undefined })).rejects.toThrow(/Fälligkeit/);
  });

  it("et le MOTIF reste exigé : une dette ne disparaît jamais stumm", async () => {
    const z = await plan({});
    await expect(unterkunftZahlungRepository.loeschen(z.id, "Wilfrid", "  "))
      .rejects.toThrow(/Grund der Löschung ist Pflicht/);
  });
});

// ------------------------------------------------------------
//  ③ CE QUE J'AI MESURÉ ET QUI N'EST PAS UN DÉFAUT
// ------------------------------------------------------------
describe("③ `unterkunftRepository.zahlungLoeschen` — mesurée, et SANS défaut", () => {
  const haus = () => unterkunftRepository.anlegen({
    name: "D3 Haus Nord", plaetze: 3, kostenMonat: 900, betten: ["B1", "B2", "B3"],
  }, "Wilfrid");

  it("elle refuse le mois clos : son garde, lui, reçoit un mois lisible", async () => {
    const h = await haus();
    await unterkunftRepository.zahlungErfassen(h.id,
      { monat: MONAT_ZU, betrag: 300, bezahltAm: "2026-11-05" }, "Wilfrid");
    const z = ((await unterkunftRepository.liste()).find((x) => x.id === h.id).zahlungen)[0];
    await monatSchliessen(MONAT_ZU);
    await expect(unterkunftRepository.zahlungLoeschen(h.id, z.id, "Wilfrid", "Irrtum"))
      .rejects.toThrow(/Monat 2026-11 ist geschlossen/);
  });

  it("sa porte d'entrée EXIGE le mois — le trou de l'échéancier n'existe pas ici", async () => {
    const h = await haus();
    await expect(unterkunftRepository.zahlungErfassen(h.id,
      { betrag: 300, bezahltAm: "2026-11-05" }, "Wilfrid")).rejects.toThrow(/Monat ist Pflicht/);
  });

  it("elle garde donc `z.monat` : on ne change pas une porte qu'on a mesurée saine", async () => {
    const src = (await import("node:fs")).readFileSync(
      new URL("../../modules/unterkunft/repository.js", import.meta.url), "utf8");
    const corps = src.slice(src.indexOf("async zahlungLoeschen(id, zahlungId, akteur, grund)"));
    expect(corps.slice(0, 1200)).toMatch(/monatSperrePruefen\(z\.monat, "Zahlung löschen"\)/);
  });
});
