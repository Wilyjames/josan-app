// ============================================================
//  R10 · DURCHFÜHRUNG — LE MOTIF QUI ARRIVE VIDE, ET LA CLOCHE QUI RESTE.
//
//  CE QUI L'A FAIT NAÎTRE. Deux étalons du dossier R10 nomment le même fait :
//  n°183 « le motif n'arrivait jamais au Mitarbeiter » et n°184 « une Schicht
//  annulée gardait ses actions dans la vue du Mitarbeiter ». Le repository
//  écrit lui-même, l.12-18, ce qu'un constat négatif doit déclencher : « le
//  Mitarbeiter est PRÉVENU (ça touche sa paie) », « la note enregistre
//  l'absence ». Le SCÉNARIO 1B, l.189-198, dit ce qui doit se défaire quand
//  le constat est RETIRÉ — et n'en défait qu'une moitié.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   · la valeur exacte de `grundId` telle qu'elle atterrit dans
//     state:durchfuehrung, et le `grund` de la ligne de Verlauf qui en découle ;
//   · la liste de cloches du Mitarbeiter (`notificationsRepository.list`)
//     avant et après un retrait de constat ;
//   · le nombre de lignes de Verlauf après DEUX enregistrements identiques.
//
//  R10 · A4 (les déclencheurs), A6 (la répétition), A10 (orphelins), A13.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { DURCH_KEY, dwKey, grundLabel, ausfallGrundFehler } from "../logic.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const SCHICHT = "b0:t2:p0";
const MA = "MA-R10-GLOCKE";
const basis = {
  tag: TAG, name: "Daniel Hebinger", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "R10-BAU-001", datumLabel: "Mi 05.08.26",
};
const durchEintraege = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");
const meineGlocken = async () =>
  (await notificationsRepository.list({ art: "ma", id: MA }) || [])
    .filter((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R10 · A13 — le motif est validé nettoyé, puis stocké tel quel", () => {
  // La garde `ausfallGrundFehler` (logic.js l.76-82) normalise avant de juger :
  // `const id = clean(grundId)`. Le repository, lui, écrit la valeur BRUTE :
  // repository.js l.117 `grundId: status === "nicht_durchgefuehrt" ? (grundId || "") : ""`.
  // Un motif entouré d'espaces passe donc la porte et se range illisible.
  it("la garde accepte un motif entouré d'espaces — elle le nettoie pour juger", () => {
    expect(ausfallGrundFehler("nicht_durchgefuehrt", "  krank  ")).toBe("");
    expect(grundLabel("krank")).toBe("Krank gemeldet");
    // et le même motif non nettoyé n'a plus de nom :
    expect(grundLabel("  krank  ")).toBe("");
  });

  it.fails("le motif accepté se range sous la forme qui a été jugée", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "  krank  " });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten[SCHICHT].grundId).toBe("krank");
  });

  it.fails("et le Verlauf reçoit le motif, pas un trou", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "  krank  " });
    const e = (await durchEintraege()).find((x) => x.ref && x.ref.schichtKey === SCHICHT);
    expect(e).toBeTruthy();
    expect(e.grund).toBe("Krank gemeldet");
  });

  it.fails("n°183 — et la cloche du Mitarbeiter dit POURQUOI", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "  krank  " });
    const [g] = await meineGlocken();
    expect(g).toBeTruthy();
    expect(g.text).toContain("Krank gemeldet");
  });
});

describe("R10 · A10 — le constat retiré, et ce qui lui survit", () => {
  it("le constat négatif pose bien sa cloche (SAIN)", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const g = await meineGlocken();
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain("nicht durchgeführt");
  });

  // DÉFAUT — repository.js l.192-198 : quand le constat cesse d'être négatif,
  // seule la NOTE est reprise (`bewertungZuruecknehmen`). La cloche, elle,
  // reste : `notificationsRepository.zurueckziehen(id)` existe et n'est jamais
  // appelée d'ici. Le Mitarbeiter garde un avis qui affirme « Sie wird nicht
  // vergütet » sur une Schicht que l'Einsatzplanung a rétablie.
  it.fails("le constat RETIRÉ emporte la cloche qu'il avait envoyée", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    expect(await meineGlocken()).toHaveLength(1);
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect(await meineGlocken()).toHaveLength(0);
  });

  it.fails("« doch durchgeführt » emporte lui aussi l'avis contraire", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect(await meineGlocken()).toHaveLength(0);
  });
});

describe("R10 · A6 — le double clic sur le même constat", () => {
  // Le magasin est idempotent (même st, même grundId) et la cloche porte un id
  // déterministe : ces deux-là tiennent. Le Verlauf, lui, ne compare rien.
  it("le magasin ne double pas l'entrée (SAIN)", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const S = await sGet(DURCH_KEY, {});
    expect(Object.keys(S[dwKey(TAG, basis.name)].schichten)).toEqual([SCHICHT]);
    expect(await meineGlocken()).toHaveLength(1);
  });

  it.fails("A6 — deux fois le même constat : UN motif, UNE trace", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const e = (await durchEintraege()).filter((x) => x.ref && x.ref.schichtKey === SCHICHT);
    expect(e).toHaveLength(1);
  });
});
