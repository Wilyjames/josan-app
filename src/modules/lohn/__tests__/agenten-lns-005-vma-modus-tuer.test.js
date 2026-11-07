import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  BEFUND LNS-005 — LA PORTE DU RÉGIME VMA. Banc, 05.09.2026.
//
//  ORDRE DE WILFRID (05.09, 23 h 15) : « programme de telle sorte qu'on puisse
//  choisir soit A soit B ». Le choix déplace 14,00 € par jour et par homme —
//  910,00 € sur les deux mois du monde VT-LNS. Un tel geste ne se fait pas
//  par un dépôt d'objet dans un magasin : il traverse une PORTE, et la porte
//  fait quatre choses, dont aucune n'est décorative.
//
//   ① LE DROIT — le MÊME que celui des règles de Zuschlag (`darfLohnsaetze`,
//     vue « loehne »). Le rôle `verwaltung` édite les Stammdaten et n'a AUCUN
//     droit sur la paie : il ne doit pas pouvoir ouvrir un versement.
//   ② LE MOIS CLOS — une date d'effet posée DANS un mois déjà photographié
//     rouvrirait les chiffres par la bande. On refuse en NOMMANT la sortie.
//   ③ LA TRACE (n°158) — code neuf `vma_regel_geaendert`, l'ancien régime et
//     le nouveau en toutes lettres.
//   ④ LA CLOCHE — chefin ET Lohnbuchhaltung, avec l'avant et l'après : un
//     versement qui s'ouvre ne s'apprend pas par le fichier du Steuerberater.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { setActiveLang } from "../../../i18n.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { LOHNSAETZE_KEY, darfLohnsaetze } from "../../../lib/lohnsaetze.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { vmaRegelAm, VMA_DEF } from "../../../lib/lohn.js";
import { VMA_LOHNART } from "../../../lib/lohnarten.js";

globalThis.__glockenVma = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenVma.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const { lohnRepository, normVmaRegel, vmaRegelText } = await import("../repository.js");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenVma.length = 0;
  setActiveLang("de");
});

const spuren = () => verlaufListe("lohn");
const setzen = (regel, extra = {}) =>
  lohnRepository.vmaRegelSetzen({ regel, drole: "lohn", akteur: "Lohnbüro (Banc)", ...extra });

describe("LNS-005 · la porte du régime VMA — ① le droit", () => {
  it("le domaine est celui des règles de Zuschlag, pas un droit neuf", () => {
    expect(darfLohnsaetze("lohn"), "la Lohnbuchhaltung règle les taux").toBe(true);
    expect(darfLohnsaetze("chefin")).toBe(true);
    expect(darfLohnsaetze("master")).toBe(true);
    expect(darfLohnsaetze("verwaltung"), "elle édite les Stammdaten, pas la paie").toBe(false);
  });

  it("un profil sans ce droit est REFUSÉ, et rien n'est écrit", async () => {
    await expect(setzen({ modus: "auszahlung" }, { drole: "verwaltung" }))
      .rejects.toThrow(/Berechtigung/);
    await expect(setzen({ modus: "auszahlung" }, { drole: null }))
      .rejects.toThrow(/Berechtigung/);
    expect(await sGet(LOHNSAETZE_KEY, null), "aucune écriture").toBeNull();
    expect(await spuren(), "aucune trace pour un geste refusé").toHaveLength(0);
    expect(globalThis.__glockenVma, "aucune cloche non plus").toHaveLength(0);
  });
});

describe("LNS-005 · la porte du régime VMA — ② le mois clos", () => {
  it("une date d'effet DANS un mois clos est refusée, et la sortie est nommée", async () => {
    await abschlussRepository.schliessen({
      monat: "2026-09", akteur: "Wilfrid", rolle: "master", erzwungen: true,
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } },
    });
    await expect(setzen({ modus: "auszahlung", gueltigAb: "2026-09-15" }))
      .rejects.toThrow(/geschlossen/);
    // Le mois SUIVANT, lui, reste ouvert au geste : la garde vise la date
    // d'effet, pas le calendrier entier.
    const neu = await setzen({ modus: "auszahlung", gueltigAb: "2026-10-01" });
    expect(neu.modus).toBe("auszahlung");
  });

  it("et le mois clos ne change pas de régime pour autant — la date décide", async () => {
    await setzen({ modus: "auszahlung", gueltigAb: "2026-10-01" });
    const sd = { vma: (await sGet(LOHNSAETZE_KEY, {})).vma };
    expect(vmaRegelAm(sd, "2026-09").modus, "septembre garde le sien").toBe("hinweis");
    expect(vmaRegelAm(sd, "2026-10").modus).toBe("auszahlung");
  });
});

describe("LNS-005 · la porte du régime VMA — ③ la trace, ④ la cloche", () => {
  it("le code de journal est NEUF et porte son libellé allemand", () => {
    expect(AKTION_LABEL.vma_regel_geaendert).toBe("VMA-Regel geändert");
  });

  it("UNE trace, avec l'ancien régime et le nouveau en toutes lettres", async () => {
    await setzen({ modus: "auszahlung", satz: 14, schwelle: 8, gueltigAb: "2026-10-01" });
    const v = await spuren();
    expect(v).toHaveLength(1);
    expect(v[0].domaene).toBe("lohn");
    expect(v[0].aktion).toBe("vma_regel_geaendert");
    expect(v[0].akteur).toBe("Lohnbüro (Banc)");
    expect(v[0].vorher).toMatch(/Hinweis/);
    expect(v[0].nachher).toMatch(/Lohnart 1005/);
    expect(v[0].nachher).toMatch(/01\.10\.2026/);
    expect(v[0].details).toMatchObject({ modus: "auszahlung", satz: 14, schwelle: 8,
      gueltigAb: "2026-10-01", lohnart: VMA_LOHNART });
  });

  it("UNE cloche — Lohnbuchhaltung (+ master ; m8 07.11.2026 : plus la chefin) — qui dit l'avant et l'après", async () => {
    await setzen({ modus: "auszahlung" });
    const an = globalThis.__glockenVma.map((g) => g.an).sort();
    expect(an).toEqual(["dispo:lohn"]);
    for (const g of globalThis.__glockenVma) {
      expect(g.text, "l'ancien régime").toMatch(/Hinweis/);
      expect(g.text, "…et le nouveau").toMatch(/Lohnart 1005/);
      expect(g.text).toMatch(/→/);
      expect(g.prioritaet).toBe("wichtig");
    }
  });

  it("le retour en arrière se trace et se sonne de la même façon", async () => {
    await setzen({ modus: "auszahlung" });
    globalThis.__glockenVma.length = 0;
    await setzen({ modus: "hinweis" });
    const v = await spuren();
    expect(v).toHaveLength(2);
    // `verlaufListe` rend le plus récent en tête ou en queue selon le magasin :
    // on cherche la ligne qui REVIENT au Hinweis, sans supposer l'ordre.
    const retour = v.find((x) => /Hinweis/.test(x.nachher));
    expect(retour, "le geste inverse laisse lui aussi son témoin").toBeTruthy();
    expect(retour.vorher).toMatch(/Lohnart 1005/);
    expect(globalThis.__glockenVma).toHaveLength(1);   // m8 : une cloche par geste (Lohn)
  });
});

describe("LNS-005 · la porte du régime VMA — la forme déposée", () => {
  it("quatre champs, et un modus inconnu retombe sur le défaut de la maison", () => {
    expect(normVmaRegel({ modus: "auszahlung", satz: "16", schwelle: "10", gueltigAb: "2026-10-01" }))
      .toEqual({ modus: "auszahlung", satz: 16, schwelle: 10, gueltigAb: "2026-10-01" });
    // On n'ouvre JAMAIS un versement sur une faute de frappe.
    expect(normVmaRegel({ modus: "AUSZAHLEN" }).modus).toBe(VMA_DEF.modus);
    expect(normVmaRegel({}).modus).toBe("hinweis");
    // Une date illisible vaut « depuis toujours » — jamais un refus silencieux.
    expect(normVmaRegel({ gueltigAb: "2026-10" }).gueltigAb).toBe("");
    // Le numéro reste SAISISSABLE (le Steuerberater met le sien).
    expect(normVmaRegel({ lohnart: "1099" }).lohnart).toBe(1099);
  });

  it("la porte écrit `state:lohnsaetze` — la clé des taux, derrière la même serrure", async () => {
    await sSet(LOHNSAETZE_KEY, { loehne: { m1: { std: 20 } } });
    await setzen({ modus: "auszahlung" });
    const ls = await sGet(LOHNSAETZE_KEY, null);
    expect(ls.loehne, "les taux ne sont pas écrasés").toEqual({ m1: { std: 20 } });
    expect(ls.vma).toMatchObject({ modus: "auszahlung", satz: 14, schwelle: 8 });
  });

  it("`schreiben` de l'appelant remplace le dépôt, et la porte garde le reste", async () => {
    const vu = [];
    await setzen({ modus: "auszahlung" }, { schreiben: (neu) => { vu.push(neu); } });
    expect(vu).toHaveLength(1);
    expect(vu[0].modus).toBe("auszahlung");
    expect(await sGet(LOHNSAETZE_KEY, null), "la porte n'a pas écrit à côté").toBeNull();
    // La trace et les cloches, elles, sont parties : ce sont des faits, pas
    // des effets de bord de l'écriture.
    expect(await spuren()).toHaveLength(1);
    expect(globalThis.__glockenVma).toHaveLength(1);   // m8 : une cloche par geste (Lohn)
  });

  it("la phrase du régime est UNE — la trace et la cloche ne divergent pas", () => {
    // n°91 : le montant passe par `euro()` — jamais composé à la main.
    expect(vmaRegelText({ modus: "hinweis", satz: 14, schwelle: 8, gueltigAb: "" }))
      .toBe("nur Hinweis auf dem Nachweis · 14,00 €/Tag ab 8 h");
    expect(vmaRegelText({ modus: "auszahlung", satz: 14, schwelle: 8, lohnart: 1005, gueltigAb: "2026-10-01" }))
      .toBe("als Lohnart 1005 ausgezahlt · 14,00 €/Tag ab 8 h — gültig ab 01.10.2026");
  });
});
