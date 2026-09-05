// ============================================================
//  05.09.2026 · S07 « Stundenzettel und AZK : was der Monat mitnimmt »
//  — LE DOCUMENT OFFICIEL PARTAIT SANS TRACE ET SANS UN MOT.
//
//  CE QUI ÉTAIT MESURÉ (rendu du mesureur, cellules « Dateien/Postfach »,
//  « Notifications » et « Verlauf » du tableau d'impact de S07) : la seule
//  porte qui produit le Stundenzettel est `NachweisTab` → `nachweisPdfErzeugen`
//  → `doc.save(name)`. Le PDF tombe dans les téléchargements du Lohnbüro, et
//  RIEN d'autre n'arrive :
//    · aucune ligne au Verlauf — S07 exige « 1 ligne par PDF généré ·
//      domaine `lohn` · akteur Irina Petrova », et la doctrine n°158 exige
//      qu'aucun acte ne se fasse sans trace ;
//    · aucune cloche — S07 exige « 7 cloches, une par homme · Stundenzettel
//      September bereit, dans la langue de chacun ».
//  Le document qui PROUVE les heures d'un homme sortait de la maison sans que
//  rien ne dise qui l'avait fait, pour qui, ni quel mois.
//
//  CE BANC JOUE LA PORTE, pas le PDF : `nachweisPdf.js` reste l'unique
//  autorité du dessin. La porte `lohnRepository.nachweisErzeugt` enregistre le
//  FAIT et prévient l'intéressé.
//
//  BORD (2) DU SCÉNARIO — « génération relancée (double clic) : 7 fichiers,
//  pas 14 » : l'id de la cloche est DÉTERMINISTE, regénérer REMPLACE l'avis.
//  La ligne de Verlauf, elle, s'écrit à chaque fois — un second document remis
//  EST un second acte, et un journal append-only ne se dédoublonne pas.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL, aktionLabel } from "../../verlauf/aktionen.js";
import { textAusTeilen } from "../../notifications/ereignisse.js";
import { lohnRepository, nachweisSchluessel, NACHWEIS_ERZEUGT_PRAEFIX } from "../repository.js";

globalThis.__glockenNachweis = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenNachweis.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenNachweis.length = 0;
  setActiveLang("de");
});

const spuren = async () => (await verlaufListe("lohn")).filter((e) => e.aktion === "nachweis_erzeugt");

describe("S07 · le Stundenzettel remis laisse sa trace et sonne chez l'homme", () => {
  it("① le socle : avant le geste, ni ligne au Verlauf ni cloche", async () => {
    expect(await spuren()).toHaveLength(0);
    expect(globalThis.__glockenNachweis).toHaveLength(0);
  });

  it("② un Stundenzettel généré écrit UNE ligne `nachweis_erzeugt` qui nomme l'homme et le mois", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "p-kette-tz80",
      name: "Marek Nowak", bereich: "baustelle", datei: "Nachweis_Baustelle_Marek_Nowak_2026-09.pdf",
      akteur: "Irina Petrova" });
    const l = await spuren();
    expect(l).toHaveLength(1);
    expect(l[0].domaene).toBe("lohn");
    expect(l[0].akteur).toBe("Irina Petrova");
    expect(l[0].ref).toBe(nachweisSchluessel(MONAT, "p-kette-tz80", "baustelle"));
    expect(l[0].details.monat).toBe(MONAT);
    expect(l[0].details.name).toBe("Marek Nowak");
    expect(l[0].details.bereich).toBe("baustelle");
    expect(l[0].nachher).toBe("Nachweis_Baustelle_Marek_Nowak_2026-09.pdf");
  });

  it("③ le code d'action a son libellé allemand, et il passe par tt() (K-1676)", () => {
    expect(AKTION_LABEL.nachweis_erzeugt).toBe("Stundenzettel erzeugt");
    const ttFalsch = (s) => (s ? `[xx]${s}` : s);
    expect(aktionLabel("nachweis_erzeugt", ttFalsch)).toBe("[xx]Stundenzettel erzeugt");
  });

  it("④ la cloche part au MITARBEITER, jamais à une boîte de service", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "p-kette-gering36",
      name: "Hasan Yilmaz", bereich: "baustelle" });
    expect(globalThis.__glockenNachweis).toHaveLength(1);
    const n = globalThis.__glockenNachweis[0];
    expect(n.an).toBe("ma:p-kette-gering36");
    expect(n.typ).toBe("nachweis_erzeugt");
    expect(n.id).toBe(NACHWEIS_ERZEUGT_PRAEFIX + nachweisSchluessel(MONAT, "p-kette-gering36", "baustelle"));
  });

  it("⑤ la cloche se lit DANS LA LANGUE DE CHACUN — le mois, lui, se recopie (n°163)", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "p-kette-tz80",
      name: "Marek Nowak" });
    const n = globalThis.__glockenNachweis[0];
    expect(Array.isArray(n.textTeile)).toBe(true);
    // Le lecteur polonais : les MOTS passent par sa table, les CHIFFRES non.
    const pl = textAusTeilen(n.textTeile, (s) => ({ Stundenzettel: "Karta godzin", bereit: "gotowy" }[s] || s));
    expect(pl).toContain("Karta godzin");
    expect(pl).toContain("gotowy");
    expect(pl).toContain(MONAT);
    // Retombée plate (push, exports) : l'allemand, inchangé.
    expect(n.text).toBe(`Stundenzettel ${MONAT} bereit`);
  });

  it("⑥ deux Nachweise du même mois (n°143) ne se confondent NI au journal NI dans la cloche", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "p-kette-buero",
      name: "Sabine Klar", bereich: "baustelle" });
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "p-kette-buero",
      name: "Sabine Klar", bereich: "buero" });
    const ids = globalThis.__glockenNachweis.map((n) => n.id);
    expect(new Set(ids).size).toBe(2);
    const refs = (await spuren()).map((e) => e.ref);
    expect(new Set(refs).size).toBe(2);
  });

  it("⑦ bord (2) — relancer la génération ne fabrique PAS une seconde cloche", async () => {
    const arg = { monat: MONAT, mitarbeiterId: "p-kette-voll", name: "Ali Demir", bereich: "baustelle" };
    await lohnRepository.nachweisErzeugt(arg);
    await lohnRepository.nachweisErzeugt(arg);
    // Un seul avis pour un seul homme et un seul mois : l'id est déterministe.
    expect(new Set(globalThis.__glockenNachweis.map((n) => n.id)).size).toBe(1);
    // …mais le journal, append-only, a bien vu DEUX actes (n°158).
    expect(await spuren()).toHaveLength(2);
  });

  it("⑧ la porte refuse ce qu'elle ne saurait pas nommer — et elle dit lequel des deux manque", async () => {
    await expect(lohnRepository.nachweisErzeugt({ monat: "", mitarbeiterId: "x" }))
      .rejects.toThrow(/Monat/);
    await expect(lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: "" }))
      .rejects.toThrow(/Mitarbeiter/);
    expect(await spuren()).toHaveLength(0);
    expect(globalThis.__glockenNachweis).toHaveLength(0);
  });
});
