// ============================================================
//  VT-LNS · BEFUND LNS-L01 — « UN TEXTE ROUGE N'EST PAS UN VERROU », LA
//  SECONDE MOITIÉ.  Banc de non-régression, 05.09.2026.
//
//  CE QUI ÉTAIT MESURÉ (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, nr 6) : la
//  Freigabe du Lohn posait TROIS gardes — le rôle, le mois clos, le dossier
//  documentaire (décision 13, câblée le matin même par S24) — et AUCUNE sur
//  les cas de Klärung encore ouverts. L'écran du Lohn écrit pourtant, en
//  rouge, au-dessus de son tableau, que la Freigabe attend la Klärung, et
//  laisse le bouton vif. Mesuré au banc VT-LNS : le cas K-2026-09-003 rouvert,
//  la paie de septembre partait quand même — statut freigegeben, verrou posé,
//  cloche partie au Mitarbeiter — et le cas restait ouvert.
//
//  LE CAHIER §10 POSE L'ORDRE : détecter → créer la Klärung → recevoir la
//  correction dans le module d'origine → recalculer → LIBÉRER. La Freigabe est
//  le dernier pas ; tant qu'un point du mois est contesté, l'argent ne part pas.
//
//  CE QUE CE BANC TIENT : la garde mord, elle NOMME le cas (numéro de la
//  décision 26b + l'homme), elle est PAR MOIS comme le bandeau de l'écran,
//  elle ne mord jamais dans le vide, et elle n'empêche jamais de REPRENDRE une
//  Freigabe — retirer une libération n'est pas en accorder une.
//
//  À BLANC : magasin en mémoire (MEM/DEMO), cloches interceptées, aucune base,
//  aucun réseau, aucun écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { lohnRepository, istFreigegeben, FREIGEGEBEN,
  lohnKlaerungSperrText, lohnKlaerungFallText } from "../repository.js";
import { lohnKlaerungRepository, offeneFaelleImMonat,
  offeneFaelleLesen } from "../klaerung.js";

globalThis.__glockenL01 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenL01.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";
const MA = "ma-lili";
const NAME = "P-LNSL01-LILI";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenL01.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

/** Le geste qui fait partir l'argent en Lohnbuchhaltung. */
const frei = (extra = {}) => lohnRepository.freigeben({
  monat: MONAT, mitarbeiterId: MA, name: NAME,
  akteur: "Irina", drole: "lohn", ...extra });

/** Un cas ouvert du mois, par la porte du module (jamais un objet posé à la
 *  main dans le magasin : c'est le circuit qu'on mesure). */
const fallAnlegen = (monat = MONAT) => lohnKlaerungRepository.anlegen(
  { name: NAME, monat, schicht: "BS-LNSL01 · Di",
    grund: "Ausfall am Dienstag: bezahlt oder unbezahlt?" }, "Lohnbüro");

const glocken = () => globalThis.__glockenL01.filter((g) => g.typ === "lohn_freigabe");

// ------------------------------------------------------------
//  ① LA GARDE NE MORD PAS DANS LE VIDE
// ------------------------------------------------------------
describe("LNS-L01 ① · sans cas ouvert, rien ne change", () => {
  it("un mois sans la moindre Klärung se libère comme avant", async () => {
    expect(await lohnRepository.klaerungSperre({ monat: MONAT })).toBeNull();
    const r = await frei();
    expect(r.status).toBe(FREIGEGEBEN);
    expect(istFreigegeben(await lohnRepository.freigaben(), MONAT, MA)).toBe(true);
    expect(glocken(), "…et la cloche part au Mitarbeiter").toHaveLength(1);
  });

  it("sans mois, la lecture ne juge rien — c'est `freigeben` qui exige le mois", async () => {
    await fallAnlegen();
    expect(await lohnRepository.klaerungSperre({})).toBeNull();
    expect(await lohnRepository.klaerungSperre({ monat: "  " })).toBeNull();
  });
});

// ------------------------------------------------------------
//  ② LE VERROU — ET IL NOMME LE CAS
// ------------------------------------------------------------
describe("LNS-L01 ② · un cas ouvert du mois BLOQUE la Freigabe", () => {
  it("la porte refuse, et le motif nomme le cas et l'homme", async () => {
    const f = await fallAnlegen();
    expect(f.nummer, "décision 26b — le numéro qu'on dit au téléphone")
      .toBe("K-2026-08-001");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT)).toHaveLength(1);
    await expect(frei()).rejects.toThrow(/Klärung/);
    const sperre = await lohnRepository.klaerungSperre({ monat: MONAT });
    expect(sperre).toContain("K-2026-08-001");
    expect(sperre).toContain(NAME);
  });

  it("le geste refusé ne laisse RIEN : ni ligne, ni verrou, ni cloche", async () => {
    await fallAnlegen();
    await expect(frei()).rejects.toThrow(/Klärung/);
    expect(istFreigegeben(await lohnRepository.freigaben(), MONAT, MA),
      "l'argent n'est pas parti").toBe(false);
    expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: MA })).toBeNull();
    expect(glocken(), "et le Mitarbeiter n'a rien reçu").toHaveLength(0);
  });

  it("DEUX cas ouverts : les deux sont nommés, dans l'ordre de leurs numéros", async () => {
    await fallAnlegen();
    await lohnKlaerungRepository.anlegen({ name: "P-LNSL01-MAREK", monat: MONAT,
      schicht: "BS-LNSL01 · Mi", grund: "Nachtzuschlag strittig" }, "Lohnbüro");
    const sperre = await lohnRepository.klaerungSperre({ monat: MONAT });
    expect(sperre).toContain("K-2026-08-001");
    expect(sperre).toContain("K-2026-08-002");
    expect(sperre.indexOf("K-2026-08-001")).toBeLessThan(sperre.indexOf("K-2026-08-002"));
  });

  it("le verrou est PAR MOIS, comme le bandeau : un cas de juillet ne tient pas août", async () => {
    await fallAnlegen("2026-07");
    expect(await lohnRepository.klaerungSperre({ monat: MONAT })).toBeNull();
    const r = await frei();
    expect(r.status).toBe(FREIGEGEBEN);
    // …et juillet, lui, reste tenu par son propre cas.
    expect(await lohnRepository.klaerungSperre({ monat: "2026-07" })).toContain("K-2026-07-001");
  });
});

// ------------------------------------------------------------
//  ③ LE CIRCUIT DU §10, DANS LES DEUX SENS
// ------------------------------------------------------------
describe("LNS-L01 ③ · un cas refermé LIBÈRE la paie", () => {
  it("geklärt puis « für Lohn freigegeben » : la porte s'ouvre", async () => {
    const f = await fallAnlegen();
    await expect(frei()).rejects.toThrow(/Klärung/);
    await lohnKlaerungRepository.geklaert(f.id, "Ausfall zu Lasten Kunde", "Lohnbüro");
    expect(await lohnRepository.klaerungSperre({ monat: MONAT }),
      "« geklärt » n'est pas le dernier statut : le cas retient encore").toBeTruthy();
    await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    expect(await lohnRepository.klaerungSperre({ monat: MONAT })).toBeNull();
    const r = await frei();
    expect(r.status).toBe(FREIGEGEBEN);
    expect(glocken()).toHaveLength(1);
  });

  it("ÉCARTER le cas libère la paie exactement comme le libérer", async () => {
    const f = await fallAnlegen();
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Doppelt angelegt", "Lohnbüro", "lohn");
    expect(await lohnRepository.klaerungSperre({ monat: MONAT }),
      "`offeneFaelle` ne fait pas la différence, la porte non plus").toBeNull();
    expect((await frei()).status).toBe(FREIGEGEBEN);
  });

  it("une Freigabe REPRISE reste possible avec un cas ouvert — retirer n'est pas accorder", async () => {
    await frei();
    await fallAnlegen();
    const r = await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "Nachtrag zur Ist-Zeit", akteur: "Irina", drole: "lohn" });
    expect(r.status).toBe("zurückgenommen");
    // …et la re-donner, elle, bute de nouveau sur le cas.
    await expect(frei()).rejects.toThrow(/Klärung/);
  });
});

// ------------------------------------------------------------
//  ④ UNE SEULE AUTORITÉ, ET UNE SEULE PHRASE
// ------------------------------------------------------------
describe("LNS-L01 ④ · une seule autorité sur le fait, une seule phrase sur le refus", () => {
  it("`offeneFaelleLesen` rend exactement ce que rend `offeneFaelleImMonat`", async () => {
    await fallAnlegen();
    await fallAnlegen("2026-07");
    expect(await offeneFaelleLesen(MONAT))
      .toEqual(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT));
    expect(await offeneFaelleLesen("2026-09")).toEqual([]);
  });

  it("le motif se compose du numéro et du nom — un cas sans numéro garde son nom", () => {
    expect(lohnKlaerungFallText({ nummer: "K-2026-08-001", name: NAME }))
      .toBe(`K-2026-08-001 · ${NAME}`);
    expect(lohnKlaerungFallText({ name: NAME }), "jamais un numéro inventé").toBe(NAME);
    expect(lohnKlaerungSperrText([{ nummer: "K-2026-08-001", name: NAME }]))
      .toContain("K-2026-08-001");
  });

  it("un magasin muet ne rend pas la paie impossible — il ne bloque personne", async () => {
    // La lecture ne JETTE jamais : même prudence que `dokumentSperre` (S24).
    expect(await offeneFaelleLesen(MONAT)).toEqual([]);
    expect(await lohnRepository.klaerungSperre({ monat: MONAT })).toBeNull();
  });
});
