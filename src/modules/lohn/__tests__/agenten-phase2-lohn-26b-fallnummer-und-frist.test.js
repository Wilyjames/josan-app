// ============================================================
//  05.09.2026 · DÉCISION 26b + S12 (bord 4) — UN CAS DE KLÄRUNG A UN NUMÉRO
//  LISIBLE, ET UNE ÉCHÉANCE QUI SE VOIT SANS RIEN FERMER.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, C/26b, sur
//  S12) : « Numéro de cas lisible « K-2026-09-014 » → Oui, construire :
//  compteur par mois, champ neuf, reprise des cas existants. (reco) ».
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/12.fix.json) :
//   · question 2 : « L'app ne porte AUCUN numéro lisible : l'id d'un cas est
//     un crypto.randomUUID (rid()), et il n'apparaît nulle part à l'écran ni
//     dans la cloche. » Le cahier S12 nomme le cas « K-2026-09-014 » du début
//     à la fin — au téléphone, dans la cloche, dans le Verlauf.
//   · question 3 : « Un cas n'a AUCUN champ de délai […] le bord 4 est donc
//     INJOUABLE : la moitié rassurante tient (rien ne se ferme seul), la
//     moitié utile manque. »
//
//  CE QUE CE BANC GARDE :
//   ① la forme du numéro, et le compteur PAR MOIS DE PAIE ;
//   ② la reprise des cas d'hier se fait À LA LECTURE, dans l'ordre de
//     naissance, DERRIÈRE les numéros déjà pris — jamais devant, sinon la
//     reprise volerait le numéro d'un cas vivant ;
//   ③ un numéro posé ne bouge plus jamais ;
//   ④ l'échéance est une DONNÉE, `überfällig` une LECTURE : aucun statut ne
//     change tout seul — c'est la signature d'échec du cahier ;
//   ⑤ une échéance illisible n'est pas une échéance ;
//   ⑥ l'écran porte les deux — le numéro devant le nom, la Frist saisissable.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { nummeriert, naechsteNummer, fallNummerText, nummerMonat,
  istUeberfaellig, ueberfaelligeFaelle, offeneFaelle } from "../klaerung.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n } };
});
const { lohnKlaerungRepository } = await import("../klaerung.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Décision 26b · le numéro de cas", () => {
  it("① la forme du cahier, et un compteur PAR MOIS DE PAIE", async () => {
    expect(fallNummerText("2026-09", 14)).toBe("K-2026-09-014");
    const a = await lohnKlaerungRepository.anlegen(
      { name: "Uwe Pfaff", monat: "2026-09", grund: "Ausfall unklar" }, "Lohn");
    const b = await lohnKlaerungRepository.anlegen(
      { name: "Sabine Krug", monat: "2026-09", grund: "Ist-Zeit fehlt" }, "Lohn");
    const c = await lohnKlaerungRepository.anlegen(
      { name: "Britta Sommer", monat: "2026-10", grund: "Zuschlag strittig" }, "Lohn");
    expect(a.nummer).toBe("K-2026-09-001");
    expect(b.nummer).toBe("K-2026-09-002");
    expect(c.nummer, "octobre repart à 1 — le compteur est par mois").toBe("K-2026-10-001");
  });

  it("le mois qui porte le compteur : celui de la PAIE, sinon celui de la naissance", () => {
    expect(nummerMonat({ monat: "2026-09", createdAt: "2026-10-02T08:00:00Z" }),
      "un cas de septembre ouvert le 2 octobre reste un cas de septembre").toBe("2026-09");
    expect(nummerMonat({ createdAt: "2026-10-02T08:00:00Z" })).toBe("2026-10");
    expect(nummerMonat({}), "sans rien, un mois nul plutôt qu'un mois inventé").toBe("0000-00");
  });

  it("② LA REPRISE — les cas d'hier reçoivent leur numéro À LA LECTURE, derrière les vivants", () => {
    // Un cas déjà numéroté (né après la décision) et deux cas d'avant.
    const roh = [
      { id: "alt-1", monat: "2026-09", createdAt: "2026-09-01T08:00:00Z" },
      { id: "neu", monat: "2026-09", createdAt: "2026-09-20T08:00:00Z", nummer: "K-2026-09-007" },
      { id: "alt-2", monat: "2026-09", createdAt: "2026-09-02T08:00:00Z" },
    ];
    const l = nummeriert(roh);
    expect(l.find((f) => f.id === "neu").nummer, "un numéro posé est intangible").toBe("K-2026-09-007");
    expect(l.find((f) => f.id === "alt-1").nummer, "la reprise se range DERRIÈRE le plus haut pris").toBe("K-2026-09-008");
    expect(l.find((f) => f.id === "alt-2").nummer, "…et dans l'ordre de naissance").toBe("K-2026-09-009");
    expect(l.map((f) => f.id), "l'ordre de la liste ne bouge pas").toEqual(["alt-1", "neu", "alt-2"]);
    // PURE et déterministe : deux lectures rendent les mêmes numéros.
    expect(nummeriert(roh).map((f) => f.nummer)).toEqual(l.map((f) => f.nummer));
    expect(naechsteNummer(roh, "2026-09")).toBe("K-2026-09-010");
  });

  it("③ un numéro ne bouge plus — ni à la question, ni à la décision, ni à la Freigabe", async () => {
    const f = await lohnKlaerungRepository.anlegen(
      { name: "Uwe Pfaff", monat: "2026-09", grund: "Ausfall unklar" }, "Lohn");
    await lohnKlaerungRepository.fragen(f.id, "War der 14.09 bezahlt?", "Lohn");
    await lohnKlaerungRepository.antworten(f.id, "Ja, Ausfall bezahlt.", "Einsatzleitung");
    const nach = (await lohnKlaerungRepository.liste()).find((x) => x.id === f.id);
    expect(nach.nummer).toBe(f.nummer);
    // …et le journal le porte : c'est par lui qu'on nomme le cas.
    const log = MEM["state:eventlog"] || [];
    const spuren = log.filter((e) => String(e.aktion || "").startsWith("lohnklaerung_"));
    expect(spuren.length, "aucune trace de Klärung").toBeGreaterThan(0);
    for (const s of spuren)
      expect(s.details && s.details.nummer, `${s.aktion} ne nomme pas le cas`).toBe(f.nummer);
  });
});

describe("S12, bord 4 · l'échéance se voit et ne ferme rien", () => {
  it("④ le cas passe `überfällig` — et son STATUT ne bouge pas d'un mot", async () => {
    const f = await lohnKlaerungRepository.anlegen(
      { name: "Uwe Pfaff", monat: "2026-09", grund: "Ausfall unklar", frist: "2026-10-05" }, "Lohn");
    expect(f.frist).toBe("2026-10-05");
    expect(istUeberfaellig(f, "2026-10-05"), "le jour même n'est pas encore en retard").toBe(false);
    expect(istUeberfaellig(f, "2026-10-06"), "le lendemain, si").toBe(true);
    // L'horloge avance : le cas reste OUVERT, exactement comme le cahier l'exige.
    const nach = (await lohnKlaerungRepository.liste()).find((x) => x.id === f.id);
    expect(nach.status, "le cas s'est fermé tout seul à l'échéance").toBe("Klärung erforderlich");
    expect(offeneFaelle([nach]), "un cas en retard reste un cas ouvert").toHaveLength(1);
    expect(ueberfaelligeFaelle([nach], "2026-10-06").map((x) => x.id)).toEqual([f.id]);
  });

  it("⑤ sans échéance, ou avec une échéance illisible, personne n'est en retard", async () => {
    const sans = await lohnKlaerungRepository.anlegen(
      { name: "Sabine Krug", monat: "2026-09", grund: "Ist-Zeit fehlt" }, "Lohn");
    expect(sans.frist, "aucune échéance n'est inventée").toBe("");
    expect(istUeberfaellig(sans, "2030-01-01")).toBe(false);
    const faux = await lohnKlaerungRepository.anlegen(
      { name: "Britta Sommer", monat: "2026-09", grund: "Zuschlag strittig", frist: "05.10.2026" }, "Lohn");
    expect(faux.frist, "une date illisible n'est pas une date").toBe("");
    // Un cas libéré ou écarté n'attend plus rien.
    expect(istUeberfaellig({ frist: "2026-10-05", status: "für Lohn freigegeben" }, "2026-11-01")).toBe(false);
    expect(istUeberfaellig({ frist: "2026-10-05", verworfen: true }, "2026-11-01")).toBe(false);
  });

  it("⑥ L'ÉCRAN porte les deux — le numéro devant le nom, la Frist saisissable", () => {
    const SRC = readFileSync(new URL("../components/KlaerungTab.jsx", import.meta.url), "utf8");
    expect(SRC, "le numéro du cas ne se lit nulle part à l'écran").toContain("f.nummer");
    expect(SRC, "le retard ne se voit pas").toContain("istUeberfaellig(f)");
    expect(SRC, "l'échéance ne se saisit pas").toMatch(/frist: fFrist/);
    // Et rien qui ferme un cas tout seul : aucune horloge dans cet écran.
    expect(SRC, "un statut qui bouge seul est la signature d'échec du cahier")
      .not.toMatch(/setInterval|setTimeout/);
  });
});
