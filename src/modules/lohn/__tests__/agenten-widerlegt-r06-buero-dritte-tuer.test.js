// ============================================================
//  03.09.2026 — REJEU DU REFUTE · R06 « La matrice est reglable et la porte
//  du mois ne lit pas le reglage — aux deux etages », TROISIEME ETAGE.
//
//  POURQUOI CE BANC EXISTE. Le refus du 02.09 avait ete rendu a la LECTURE
//  (« la surcharge n'existe nulle part dans l'app : grep ne rend que trois
//  lecteurs »). le propriétaire n'accepte plus un verdict lu. Le rejeu du 03.09 a
//  mesure les DEUX etages nommes par le cas — la logique `darfSchreiben` et
//  le depot `abschlussRepository` (banc agenten-widerlegt-r05-r06 du module
//  abschluss). Il reste une porte que PERSONNE n'a jouee et qui fige la MEME
//  matiere — la paie d'un mois : le verrou du BUERO,
//  `bueroRepository.monatSchliessen` / `monatOeffnen` (lohn/buero.js:190 et
//  :240). Si cette porte-la ne lisait pas le reglage, la surcharge serait
//  contournable : on refermerait le mois par le Buero.
//
//  CE QUI EST JOUE ICI. Aucune lecture de source : le depot REEL sur le
//  magasin memoire (MEM/DEMO), avec la surcharge `stammdaten.schreibrechte`
//  telle que l'ecran la passe (BueroTab.jsx l.41 `(sd && sd.schreibrechte)
//  || null`, l.507 et l.542 — les deux appels reels).
//
//  VERDICT DU REJEU : SAIN. La troisieme porte lit le meme reglage que les
//  deux autres, dans les deux sens (elle RETIRE et elle AJOUTE), a la
//  fermeture comme a la reouverture, et son refus NOMME la liste effective
//  au lieu de reciter trois profils fixes. Ce banc reste comme garde-fou :
//  si un jour `monatSchliessen` perdait son 4e argument, ces mesures
//  rougiraient.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../buero.js";
import { schreibRollen } from "../../../lib/roles.js";

const MONAT = "2026-07";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});


/** La surcharge telle qu'un administrateur la pose dans l'ecran des droits
 *  (App.jsx l.9380, `stammdaten.schreibrechte`), passee au depot par
 *  BueroTab.jsx l.41 — on ne fabrique pas une forme de laboratoire. */
const OHNE_LOHN = { buero: ["master", "chefin"], abschluss: ["master", "chefin"] };
const MIT_VERWALTUNG = { buero: ["master", "chefin", "lohn", "verwaltung"],
  abschluss: ["master", "chefin", "lohn", "verwaltung"] };

/** Le mois ne se ferme que s'il porte des heures (buero.js l.218) : on les
 *  pose par la porte REELLE de saisie, jamais en ecrivant la cle a la main. */
const stundenErfassen = () => bueroRepository.eintragen({
  maId: "dorian-hellmann", datum: `${MONAT}-14`, von: "08:00", bis: "16:00",
  notiz: "Dispo-Telefon", akteur: "Lohnbüro" });

describe("R06 · la TROISIEME porte du mois de paie — le verrou du Buero", () => {
  it("sans surcharge, la Lohnbuchhaltung ferme le mois du Buero", async () => {
    await stundenErfassen();
    const rec = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn", null);
    expect(rec.status).toBe("geschlossen");
    const S = MEM[BUERO_ABSCHLUSS_KEY];
    expect(S[MONAT].status).toBe("geschlossen");
  });

  it("une surcharge qui RETIRE la Lohnbuchhaltung ferme aussi la porte du Buero", async () => {
    await stundenErfassen();
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn", OHNE_LOHN))
      .rejects.toThrow();
    // rien n'a ete ecrit : le refus n'est pas un demi-verrou
    expect(MEM[BUERO_ABSCHLUSS_KEY]).toBeUndefined();
  });

  it("le refus NOMME la liste effective, il ne recite pas trois profils fixes", async () => {
    let motif = "";
    try { await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn", OHNE_LOHN); }
    catch (e) { motif = String(e.message); }
    // la liste attendue est celle que la matrice rend SOUS la surcharge
    expect(schreibRollen("buero", OHNE_LOHN)).toEqual(["master", "chefin"]);
    expect(motif).toContain("Administrator");
    expect(motif).toContain("Geschäftsführung");
    expect(motif).not.toContain("Lohnbuchhaltung");
  });

  it("une surcharge qui AJOUTE la Verwaltung lui OUVRE la porte du Buero", async () => {
    await stundenErfassen();
    // sans surcharge, la Verwaltung n'a rien a faire la
    await expect(bueroRepository.monatSchliessen(MONAT, "Verwaltung", "verwaltung", null))
      .rejects.toThrow();
    const rec = await bueroRepository.monatSchliessen(MONAT, "Verwaltung", "verwaltung", MIT_VERWALTUNG);
    expect(rec.status).toBe("geschlossen");
    expect(rec.von).toBe("Verwaltung");
  });

  it("la REOUVERTURE lit le meme reglage — le geste jumeau n'a pas sa propre regle", async () => {
    await stundenErfassen();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn", null);
    await expect(bueroRepository.monatOeffnen(MONAT, "Korrektur Abzug", "Lohnbüro", "lohn", OHNE_LOHN))
      .rejects.toThrow();
    expect(MEM[BUERO_ABSCHLUSS_KEY][MONAT].status).toBe("geschlossen");
    const rec = await bueroRepository.monatOeffnen(MONAT, "Korrektur Abzug", "Lohnbüro", "lohn", null);
    expect(rec.status).toBe("offen");
    expect(rec.wiedergeoeffnetGrund).toBe("Korrektur Abzug");
  });

  it("un appelant NU (script, porte de service) est refuse aux deux gestes", async () => {
    await expect(bueroRepository.monatSchliessen(MONAT, "Skript", null, null)).rejects.toThrow();
    await expect(bueroRepository.monatOeffnen(MONAT, "Grund", "Skript", null, null)).rejects.toThrow();
  });
});
