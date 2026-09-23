// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde 7) · UN CAS DE KLÄRUNG OUVERT
//  PAR ERREUR S'ÉCARTE — ET REND LE MOIS AU LOHNBÜRO.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 91) :
//  « Fall de Klärung ouvert par erreur — klaerung.js:177 — bloque le mois —
//    aucune méthode de suppression. » Un clic sur « Fall anlegen » (le
//    formulaire, ou la liste des candidats du plan) ouvrait un cas qui retient
//    la clôture du mois entier (`offeneFaelleImMonat`, lue par
//    abschluss/logic.js) et que RIEN ne pouvait retirer : il fallait jouer le
//    circuit complet — question, réponse, décision, libération — pour se
//    défaire d'un cas qui n'aurait jamais dû exister.
//
//  LA DIFFICULTÉ, ET POURQUOI C'EST UN DRAPEAU ET PAS UN 6ᵉ STATUT : le tri
//  de `offeneFaelle` est `status !== FREI`. Un statut « verworfen » aurait
//  compté comme cas OUVERT — le cas écarté aurait continué de bloquer le
//  mois, l'inverse exact du but. Le drapeau se lit dans l'unique autorité, et
//  les trois lecteurs (écran, liste du mois, clôture) suivent sans retouche.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { abschlussPruefung } from "../../abschluss/logic.js";
import {
  lohnKlaerungRepository, offeneFaelle, offeneFaelleImMonat, verworfeneFaelle,
  LOHN_KLAERUNG_STATUS,
} from "../klaerung.js";

globalThis.__glockenKl7 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenKl7.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenKl7.length = 0;
  setActiveLang("de");
});

const anlegen = () => lohnKlaerungRepository.anlegen({ name: "Amina Kessler",
  monat: MONAT, schicht: "Homburg · 2026-08-12",
  grund: "Schicht mit Stunden, aber ohne Nachweis" }, "Lohnbüro");

describe("fallVerwerfen — le cas sort de la file sans devenir une décision", () => {
  it("le cas est écarté : il ne compte plus comme ouvert, et n'est pas « geklärt »", async () => {
    const f = await anlegen();
    const neu = await lohnKlaerungRepository.fallVerwerfen(f.id,
      "Doppelt angelegt — der Fall lief schon unter Juli", "Lohnbüro", "lohn");
    expect(neu.verworfen).toBe(true);
    expect(neu.status, "écarter n'est pas trancher : le statut ne ment pas")
      .toBe("Klärung erforderlich");
    expect(LOHN_KLAERUNG_STATUS, "aucun 6ᵉ statut n'a été inventé").toHaveLength(5);
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelle(liste), "l'unique autorité ne le compte plus").toEqual([]);
    expect(offeneFaelleImMonat(liste, MONAT)).toEqual([]);
    expect(verworfeneFaelle(liste).map((x) => x.id), "…mais il reste au dossier").toEqual([f.id]);
  });

  it("LE POINT DE TOUT : la clôture du mois cesse d'être retenue", async () => {
    const f = await anlegen();
    const offenVor = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT).length;
    expect(offenVor).toBe(1);
    const punkt = (n) => abschlussPruefung({ monat: MONAT, offeneKlaerungen: n })
      .punkte.find((p) => p.id === "klaerung");
    expect(punkt(offenVor).offen,
      "un cas ouvert retient le mois — c'est le n°236, et il ne bouge pas").toBe(1);
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Irrtum", "Lohnbüro", "lohn");
    const offenNach = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT).length;
    expect(offenNach, "le cas écarté ne retient plus rien").toBe(0);
    expect(punkt(offenNach).offen, "et le point de la clôture est vert").toBe(0);
  });

  it("sans motif, sans rôle, ou pour un rôle sans droit : refus, et le cas reste ouvert", async () => {
    const f = await anlegen();
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "  ", "Lohnbüro", "lohn"))
      .rejects.toThrow(/Grund/);
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "x", "?", null))
      .rejects.toThrow(/Rolle/);
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "x", "Sakra", "sakra"))
      .rejects.toThrow(/Nur/);
    expect(offeneFaelle(await lohnKlaerungRepository.liste()).length).toBe(1);
  });

  it("un cas DÉJÀ libéré ne s'écarte pas — on ne défait pas une libération par la bande", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.geklaert(f.id, "bezahlt", "Lohnbüro");
    await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "Irrtum", "Lohnbüro", "lohn"))
      .rejects.toThrow();
  });

  it("le mois clos refuse : écarter un cas ROUVRIRAIT la paie d'un mois photographié", async () => {
    const f = await anlegen();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "chefin" });
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "Irrtum", "Lohnbüro", "lohn"))
      .rejects.toThrow(/geschlossen/);
  });

  it("la trace porte l'avant, le motif, et la cloche part à l'Einsatzleitung", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.fragen(f.id, "War der Nachweis dabei?", "Lohnbüro");
    globalThis.__glockenKl7.length = 0;
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Frage hat sich erledigt", "Lohnbüro", "lohn");
    const sp = (await verlaufListe()).find((x) => x.aktion === "lohnklaerung_verworfen");
    expect(sp, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(sp.vorher).toBe("Frage gesendet");
    expect(sp.grund).toBe("Frage hat sich erledigt");
    const g = globalThis.__glockenKl7.find((n) => n.an === "dispo:einsatzleiter");
    expect(g, "elle attendait de répondre : elle apprend qu'il n'y a plus rien à répondre").toBeTruthy();
    expect(g.text).toBe("Frage hat sich erledigt");
  });

  it("écarter deux fois refuse — et le retour rend le cas à la file", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Irrtum", "Lohnbüro", "lohn");
    await expect(lohnKlaerungRepository.fallVerwerfen(f.id, "nochmal", "Lohnbüro", "lohn"))
      .rejects.toThrow();
    const zurueck = await lohnKlaerungRepository.verwerfenZuruecknehmen(f.id,
      "Doch kein Irrtum — Schicht weiterhin offen", "Lohnbüro", "lohn");
    expect(zurueck.verworfen).toBe(false);
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT).length,
      "et il retient de nouveau le mois — c'est tout l'enjeu").toBe(1);
    expect((await verlaufListe()).some((x) => x.aktion === "lohnklaerung_verwerfen_zurueckgenommen"))
      .toBe(true);
  });

  it("un cas écarté d'un AUTRE mois ne débloque ni ne bloque celui-ci", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.anlegen({ name: "Piotr Zielinski", monat: "2026-07",
      grund: "Andere Frage" }, "Lohnbüro");
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Irrtum", "Lohnbüro", "lohn");
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, MONAT).length).toBe(0);
    expect(offeneFaelleImMonat(liste, "2026-07").length, "juillet garde le sien").toBe(1);
  });
});
