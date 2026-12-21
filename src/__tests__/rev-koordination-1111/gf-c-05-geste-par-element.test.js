// ============================================================
//  REV-KOORDINATION 1111 · PR-gf-c-05 (faute reçue de M2.p-gf-c) — UN GESTE PAR ÉLÉMENT.
//  Koordination › Aufgabe : cocher une sous-tâche, en ajouter une, joindre une pièce
//  envoyaient la LISTE ENTIÈRE tenue par l'écran ; deux gestes partis du même
//  instantané (deux clics avant relecture, deux onglets, GF + Teamleiter) se
//  défaisaient. Maintenant l'écran envoie le GESTE (`aufgabeUnterKreuz`,
//  `aufgabeUnterDazu`, `aufgabeDateiDazu`, schirmRegeln.js) et la porte l'applique
//  à la tâche RELUE dans la file. Envoyer la liste entière reste possible (édition
//  du formulaire) et la remplace, comme avant. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository as R } from "../../modules/koordination/repository.js";
import * as SR from "../../modules/koordination/schirmRegeln.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "GF (erfunden)", rolle: "chefin" }); });

describe("PR-gf-c-05 · deux gestes partis du même écran ne se défont pas", () => {
  it("deux coches : les deux restent cochées", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Sprinter (erfunden)", unteraufgaben: [{ titel: "A" }, { titel: "B" }] });
    const [a, b] = t.unteraufgaben;
    await R.todoSpeichern(SR.aufgabeUnterKreuz(t, a));
    const nach = await R.todoSpeichern(SR.aufgabeUnterKreuz(t, b));
    expect(nach.unteraufgaben.map((u) => !!u.erledigt)).toEqual([true, true]);
  });
  it("la même coche dans deux onglets : cochée, pas décochée", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Mappe (erfunden)", unteraufgaben: [{ titel: "A" }] });
    await R.todoSpeichern(SR.aufgabeUnterKreuz(t, t.unteraufgaben[0]));
    const nach = await R.todoSpeichern(SR.aufgabeUnterKreuz(t, t.unteraufgaben[0]));
    expect(nach.unteraufgaben[0].erledigt).toBe(true);
  });
  it("une coche puis un ajout depuis le même écran : la coche reste, l'ajout aussi", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Liste (erfunden)", unteraufgaben: [{ titel: "A" }] });
    await R.todoSpeichern(SR.aufgabeUnterKreuz(t, t.unteraufgaben[0]));
    const nach = await R.todoSpeichern(SR.aufgabeUnterDazu(t, "B"));
    expect(nach.unteraufgaben.map((u) => [u.titel, !!u.erledigt])).toEqual([["A", true], ["B", false]]);
  });
  it("deux pièces jointes : les deux restent ; la même pièce deux fois : une seule", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Anhang (erfunden)" });
    await R.todoSpeichern(SR.aufgabeDateiDazu(t, { dateiId: "f1", name: "a.pdf" }));
    await R.todoSpeichern(SR.aufgabeDateiDazu(t, { dateiId: "f2", name: "b.pdf" }));
    const nach = await R.todoSpeichern(SR.aufgabeDateiDazu(t, { dateiId: "f2", name: "b.pdf" }));
    expect(nach.dateien.map((d) => d.dateiId)).toEqual(["f1", "f2"]);
  });
  it("le geste ne touche à rien d'autre (statut changé ailleurs entre-temps)", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Statut (erfunden)", unteraufgaben: [{ titel: "A" }] });
    await R.todoStatus({ id: t.id, status: "in_arbeit", wer: "x" });
    const nach = await R.todoSpeichern(SR.aufgabeUnterKreuz(t, t.unteraufgaben[0]));
    expect(nach.status).toBe("in_arbeit");
    expect(nach.titel).toBe("Statut (erfunden)");
  });
  it("la liste entière (formulaire) remplace toujours, comme avant", async () => {
    const t = await R.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "Form (erfunden)", unteraufgaben: [{ titel: "A" }, { titel: "B" }], dateien: [{ dateiId: "f1", name: "a" }] });
    const nach = await R.todoSpeichern({ id: t.id, unteraufgaben: [t.unteraufgaben[1]], dateien: [] });
    expect(nach.unteraufgaben.map((u) => u.titel)).toEqual(["B"]);
    expect(nach.dateien).toEqual([]);
  });
  it("l'écran appelle les gestes, plus la liste entière", () => {
    const src = readFileSync(new URL("../../modules/koordination/components/TeamleiterBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("aufgabeUnterKreuz(t, u)");
    expect(src).toContain("aufgabeUnterDazu(t, neuUnter)");
    expect(src).toContain("aufgabeDateiDazu(t, { dateiId: id, name: file.name })");
    expect(src).not.toMatch(/unterSpeichern\(\(t\.unteraufgaben/);
    expect(src).not.toMatch(/dateien: \[\.\.\.\(t\.dateien/);
  });
});
