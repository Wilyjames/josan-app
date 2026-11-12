// ============================================================
//  R09 · MESURE — LA RELANCE : UN HOMME, DEUX LIGNES, ZÉRO TRACE.
//
//  CE QUI L'A FAIT NAÎTRE. Trois étalons du dossier R9 se tiennent la main :
//  n°198 (« la relance groupée ne disait ni qui ni pour quel chantier »),
//  n°199 (« elle n'atteignait qu'un chantier sur deux ») et n°345/Wortlaut 169,
//  la décision de le propriétaire du 26.08 : « Hans Müller » et « hans müller » sont le
//  MÊME homme, PARTOUT. `namensSchluessel` (lib/format.js l.70) porte cette
//  décision, et `wKey` s'en sert. Le board, lui, ne s'en sert pas : il INDEXE
//  par le nom brut de la cellule (rueck.js l.49-50, `proName.set(e.name, …)`)
//  — exactement la moitié de l'application que le n°321 avait nommée, « celle
//  qui ne COMPARE pas les noms, elle s'en sert comme CLÉ ».
//
//  CE QUI EST MESURÉ. Une semaine réelle (`emptyBlock` → `weekEinsaetze`), un
//  seul salarié écrit une fois « Hans Müller » et une fois « hans müller ». On
//  compte les lignes du board, puis on fait partir la relance groupée telle que
//  l'écran la fait partir (UnbestaetigtBoard.jsx l.131 :
//  `rueckRepository.erinnern(week.tag, zuErinnern.map((z) => z.name))`) et on
//  relit `state:erinner` et le Verlauf. Aucun chiffre n'est supposé.
//
//  A13 · LA TRACE est mesurée au même endroit : `erinnern` et `fallErledigt`
//  sont les DEUX seules écritures de ces repositories qui n'appellent jamais
//  `spure()` — toutes les autres (antwort, wocheBestaetigen, zuruecknehmen,
//  validieren, verwerfen, abwesenheitAbgleichen) tracent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { rueckRepository, ERINNER_KEY, FAELLE_KEY } from "../repository.js";
import { wKey, wochenStatus } from "../logic.js";
import { unbestaetigteZeilen, stufeFuer } from "../rueck.js";

const NOM_A = "Hans Müller";
const NOM_B = "hans müller";   // même homme (n°345 / Wortlaut 169)

/** Lundi 03.08.26 · mardi pour NOM_A, jeudi pour NOM_B — deux cellules, un homme. */
function KW32() {
  const mk = (titel, d, uhr, wer) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "InfraGo" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[d] = { funktion: "100 SI", gemeldet: wer, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  };
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(),
    blocks: [mk("Kaiserslautern Hbf", 1, "07:00-15:00", NOM_A),
      mk("Mannheim Rbf", 3, "06:00-14:00", NOM_B)] };
}

const zeilen = (w) => unbestaetigteZeilen(w, wochenStatus(w, {}, {}), { jetzt: new Date(2026, 7, 3, 8, 0) });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("R09 · A14 — le board des non confirmés, sous nom divergent", () => {
  it("SAIN · la CLÉ de semaine, elle, connaît son homme : une seule entrée", () => {
    expect(wKey("03.08-09.08.26", NOM_A)).toBe(wKey("03.08-09.08.26", NOM_B));
  });

  it("SAIN · `stufeFuer` plafonne à 3 (escalade Teamleiter) et part de 1", () => {
    expect(stufeFuer([])).toBe(1);
    expect(stufeFuer(["a"])).toBe(2);
    expect(stufeFuer(["a", "b", "c", "d"])).toBe(3);
  });

  it("DÉFAUT · un seul homme ne doit faire qu'UNE ligne au board", () => {
    // MESURE : deux lignes, « Hans Müller » (1 offen) et « hans müller »
    // (1 offen) — la Disposition croit voir deux salariés silencieux.
    expect(zeilen(KW32())).toHaveLength(1);
  });

  it("DÉFAUT · la relance groupée n'escalade pas d'un cran par cellule", async () => {
    const w = KW32();
    // Le geste EXACT de l'écran (UnbestaetigtBoard.jsx l.113 puis l.131).
    const zuErinnern = zeilen(w).filter((z) => z.wartend > 0);
    await rueckRepository.erinnern(w.tag, zuErinnern.map((z) => z.name), new Date(2026, 7, 3, 9, 0));
    const posee = (MEM[ERINNER_KEY] || {})[wKey(w.tag, NOM_A)] || [];
    // MESURE : deux horodatages IDENTIQUES sous la même clé pour UN clic →
    // `stufeFuer` rend 3, c'est-à-dire « escalade Teamleiter », pour un homme
    // qu'on vient de relancer pour la première fois.
    expect(stufeFuer(posee)).toBe(2);
  });
});

describe("R09 · A6 — le rejeu de la relance (double-clic, F5, retry hors-ligne)", () => {
  it("DÉFAUT · deux envois du même geste ne laissent qu'un rappel", async () => {
    const jetzt = new Date(2026, 7, 3, 9, 0);
    await rueckRepository.erinnern("03.08-09.08.26", [NOM_A], jetzt);
    await rueckRepository.erinnern("03.08-09.08.26", [NOM_A], jetzt);
    const posee = (MEM[ERINNER_KEY] || {})["03.08-09.08.26_hans müller"] || [];
    // MESURE : ["…T07:00:00.000Z", "…T07:00:00.000Z"] — le même instant, deux
    // fois. Rien dans `erinnern` (repository.js l.318-325) ne compare.
    expect(posee).toHaveLength(1);
  });
});

describe("R09 · A13 — les écritures muettes", () => {
  it("SAIN · le Verlauf est bien branché sur ce banc (une reprise trace)", async () => {
    MEM["state:conf2"] = { "03.08-09.08.26_hans müller": { ts: "x", schichten: {} } };
    await rueckRepository.uebersicht("03.08-09.08.26");
    const avant = (await verlaufListe()).length;
    const { bestaetigungRepository } = await import("../repository.js");
    await bestaetigungRepository.zuruecknehmen("03.08-09.08.26", NOM_A, "Bestätigung war ein Irrtum");
    expect((await verlaufListe()).length).toBe(avant + 1);
  });

  it("DÉFAUT · une relance envoyée laisse une ligne au Verlauf", async () => {
    const avant = (await verlaufListe()).length;
    await rueckRepository.erinnern("03.08-09.08.26", [NOM_A], new Date(2026, 7, 3, 9, 0));
    // MESURE : `state:erinner` a bougé, le Verlauf n'a pas bougé. Qui a
    // relancé, quand, combien de fois : nulle part. C'est pourtant ce compteur
    // qui déclenche l'alerte Teamleiter.
    expect((await verlaufListe()).length).toBe(avant + 1);
  });

  it("DÉFAUT · clore un planungs_fall laisse une ligne au Verlauf", async () => {
    MEM[FAELLE_KEY] = [{ id: "f1", tag: "03.08-09.08.26", name: NOM_A, schichtKey: "b0:t1:p0",
      status: "offen", quelle: "abwesenheit", beschreibung: "…", created_at: "2026-08-03T06:00:00.000Z" }];
    const avant = (await verlaufListe()).length;
    await rueckRepository.fallErledigt("f1", "Chefin");
    // MESURE : le cas passe à `entschieden`, `entschieden_von: "Chefin"` est
    // écrit dans le sidecar — et le journal central n'en sait rien.
    expect((await verlaufListe()).length).toBe(avant + 1);
  });
});
