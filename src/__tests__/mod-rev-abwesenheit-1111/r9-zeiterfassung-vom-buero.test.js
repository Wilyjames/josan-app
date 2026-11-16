// REVUE 1111 · demande de la revue zeitbefund (groupe 4) — une absence posée par
// la Zeiterfassung (`quelle: "buero"`, `herkunft: "zeiterfassung"`, la ligne telle
// que rev-zeitbefund la pose) se lit « vom Büro erfasst », le MÊME mot que le
// message envoyé au Mitarbeiter pour cette voie (wirkung.js#maNachricht).
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, abwesenheitenCsv } from "../../modules/abwesenheit/logic.js";
import { maNachricht } from "../../modules/abwesenheit/wirkung.js";

const ZEILE = { id: "z1", typ: "krank", name: "Bank, Zora", maId: "m1", von: "2026-11-23", bis: "2026-11-24",
  status: "genehmigt", quelle: "buero", herkunft: "zeiterfassung", akteur: "Bank lohn", ts: "2026-11-20T09:00:00Z",
  erstellt: "2026-11-20T09:00:00Z", clientRequestId: "r9", grund: null };
const liste = (a) => abwesenheitsListe({ antraege: [a], heute: "2026-11-20" });

describe("Zeiterfassung → « vom Büro erfasst »", () => {
  it("liste et CSV", () => {
    expect(liste(ZEILE).krank[0].quelle).toBe("vom Büro erfasst");
    expect(abwesenheitenCsv(liste(ZEILE))).toContain(";vom Büro erfasst");
  });
  it("le même mot que le message au Mitarbeiter", () => {
    const m = maNachricht(ZEILE, "genehmigt", { sd: { mitarbeiter: [{ id: "m1", name: "Bank, Zora" }] }, herkunft: "zeiterfassung" });
    expect(m.text).toContain("vom Büro erfasst");
  });
  it("la saisie téléphonique garde « telefonisch erfasst »", () => {
    const tel = { id: "t1", typ: "krank", name: "Bank, Zora", von: "2026-11-23", status: "genehmigt", quelle: "buero",
      detail: "telefonisch gemeldet — erfasst von Verwaltung", erstellt: "2026-11-20T09:00:00Z" };
    expect(liste(tel).krank[0].quelle).toBe("telefonisch erfasst");
  });
});
