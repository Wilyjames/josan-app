// 18.11.2026 · GARDE — un cas de Klärung ANNULÉ (« Fall verwerfen ») garde son statut (« Klärung erforderlich »…) : l'annulation
// est un DRAPEAU `verworfen`, pas un sixième statut (modules/lohn/klaerung.js). Constat staging du 18.11 (K-2026-11-001) :
// le miroir public.lohn_klaerungsfaelle porte bien verworfen=true, et tous les lecteurs d'aujourd'hui le filtrent.
// Ce banc empêche le lecteur de DEMAIN de compter un cas annulé comme ouvert :
//   ① SQL — toute instruction d'un fichier .sql du dépôt qui touche lohn_klaerungsfaelle ET son `status` nomme aussi
//     `verworfen` ; ② client — les trois portes de lecture (offeneFaelle, offeneFaelleImMonat, klaerungZaehler)
//     écartent un cas annulé, quel que soit son statut. MONDE INVENTÉ.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { LOHN_KLAERUNG_STATUS, offeneFaelle, offeneFaelleImMonat } from "../../modules/lohn/klaerung.js";
import { klaerungZaehler } from "../../modules/lohn/components/klaerungSchirm.js";

const sqlDateien = (dir) => readdirSync(dir).flatMap((n) => {
  const p = path.join(dir, n);
  return statSync(p).isDirectory() ? sqlDateien(p) : n.endsWith(".sql") ? [p] : [];
});
/** Les instructions (coupées au « ; », commentaires `--` ôtés) qui lisent ou écrivent le statut du miroir sans nommer `verworfen`. */
export function statusOhneVerworfen(sql, datei = "") {
  return String(sql).replace(/--[^\n]*/g, "").split(";")
    .filter((st) => /\blohn_klaerungsfaelle\b/.test(st) && /\bstatus\b/.test(st) && !/\bverworfen\b/.test(st))
    .map((st) => ({ datei, anfang: st.replace(/\s+/g, " ").trim().slice(0, 120) }));
}

describe("Klärung · un cas annulé ne se lit jamais comme ouvert", () => {
  it("témoin : le lecteur voit une requête qui compterait les cas ouverts par le statut seul", () => {
    expect(statusOhneVerworfen("select count(*) from public.lohn_klaerungsfaelle where status <> 'für Lohn freigegeben';")).toHaveLength(1);
    expect(statusOhneVerworfen("select count(*) from public.lohn_klaerungsfaelle where status <> 'für Lohn freigegeben' and not verworfen;")).toHaveLength(0);
    expect(statusOhneVerworfen("-- status de lohn_klaerungsfaelle, sans verworfen\nselect 1;")).toHaveLength(0);
  });
  it("① SQL : aucune instruction du dépôt ne touche lohn_klaerungsfaelle.status sans nommer verworfen", () => {
    const dateien = sqlDateien("supabase");
    expect(dateien.length).toBeGreaterThan(100);
    const funde = dateien.flatMap((d) => statusOhneVerworfen(readFileSync(d, "utf8"), d));
    expect(funde).toEqual([]);
  });
  it("② client : un cas annulé n'est ouvert pour aucune porte, quel que soit son statut", () => {
    const liste = LOHN_KLAERUNG_STATUS.flatMap((status, i) => [
      { id: `o${i}`, monat: "2026-11", name: "Probe A", status, verworfen: false },
      { id: `v${i}`, monat: "2026-11", name: "Probe B", status, verworfen: true },
    ]);
    const offen = offeneFaelle(liste).map((f) => f.id);
    expect(offen).toEqual(["o0", "o1", "o2", "o3"]);
    expect(offeneFaelleImMonat(liste, "2026-11").map((f) => f.id)).toEqual(offen);
    const z = klaerungZaehler(liste);
    expect(z.status.map((x) => x.n)).toEqual([1, 1, 1, 1, 1]);
    expect(z.verworfen).toBe(5);
  });
});
