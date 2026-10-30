// 27.10.2026 R3.3 Inhaber-Entscheid : geprüft, storniert und verworfen sind
// End-Zustände. todoStatus lehnt Übergänge daraus ab; Wiederöffnen nur mit
// Grund und nur durch GF (chefin) oder Administrator (master) — Recht
// `sonder.koordination_ueber` — mit Verlauf-Eintrag. Das AufgabePanel bietet
// bei End-Zuständen nur noch « Wieder öffnen » für die Berechtigten.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { AufgabeDetail } from "../../todo/components/AufgabePanel.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(null);
});
afterEach(() => { setVerlaufAkteur(null); });

// 30.10.2026 · QCM K23.9 — Termin Pflicht pour une tâche confiée ailleurs.
const neu = () => koordinationRepository.todoSpeichern({
  titel: "Zaun prüfen", quelle: "zugewiesen", besitzerRolle: "lnb", zugewiesenVon: "teamleiter",
  deadline: "2026-11-20T00:00:00.000Z" });

describe("R3.3 — End-Zustände und Wiederöffnen", () => {
  for (const ende of ["geprueft", "storniert", "verworfen"]) {
    it(`${ende}: kein Übergang heraus, außer Wiederöffnen mit Grund durch GF/Admin`, async () => {
      const t = await neu();
      if (ende === "geprueft") {
        await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "lnb" });
        await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", rolle: "teamleiter" });
      } else {
        await koordinationRepository.todoStatus({ id: t.id, status: ende, rolle: "teamleiter" });
      }
      for (const r of ["lnb", "teamleiter", "qm"])
        await expect(koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", rolle: r, grund: "x" }))
          .rejects.toThrow(/Abgeschlossene Aufgabe/);
      await expect(koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "chefin", grund: "x" }))
        .rejects.toThrow(/nur wieder geöffnet/);
      await expect(koordinationRepository.todoStatus({ id: t.id, status: "offen", rolle: "chefin" }))
        .rejects.toThrow(/Grund/);
      // Auch eine "Korrektur" über todoSpeichern bewegt den Status nicht.
      await expect(koordinationRepository.todoSpeichern({ id: t.id, titel: "Zaun prüfen", besitzerRolle: "lnb", status: "offen" }))
        .rejects.toThrow(/Wieder öffnen/);
      const w = await koordinationRepository.todoStatus({ id: t.id, status: "offen", rolle: "master",
        wer: "Admin (erfunden)", grund: "Kunde reklamiert" });
      expect(w.status).toBe("offen");
      expect(w.statusVerlauf.at(-1)).toMatchObject({ von: ende, nach: "offen", grund: "Kunde reklamiert" });
      const log = (await verlaufListe("koordination")).filter((e) => e.ref === t.id && e.grund === "Kunde reklamiert");
      expect(log.length).toBe(1);
      expect(log[0].details.wiedergeoeffnet).toBe(true);
    });
  }

  it("erledigtAm wird beim Wechsel erledigt → blockiert / unzureichend geleert", async () => {
    const t = await neu();
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "lnb" });
    expect((await sGet(KOORD_KEY, null)).todos[0].erledigtAm).toBeTruthy();
    const b = await koordinationRepository.todoStatus({ id: t.id, status: "blockiert", blockGrund: "Regen" });
    expect(b.erledigtAm).toBe(null);
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "lnb" });
    const u = await koordinationRepository.todoStatus({ id: t.id, status: "unzureichend",
      rolle: "teamleiter", nachbesserung: "Foto fehlt" });
    expect(u.erledigtAm).toBe(null);
  });

  it("AufgabePanel: bei End-Zustand nur « Wieder öffnen », und nur für GF/Admin", () => {
    const t = { id: "a1", titel: "Zaun", status: "storniert", quelle: "zugewiesen", besitzerRolle: "lnb", prioritaet: "info" };
    const html = (profil) => renderToStaticMarkup(<AufgabeDetail t={t} todos={[t]} profil={profil}
      akteur="X" busy={false} onBefehl={() => {}} onZuweisen={() => {}} onSchliessen={() => {}} />);
    for (const p of ["chefin", "master"]) {
      const h = html(p);
      expect(h).toContain("aufgabe-panel-wiederoeffnen");
      expect(h).not.toContain("aufgabe-panel-starten");
      expect(h).not.toContain("aufgabe-panel-erledigen");
    }
    for (const p of ["teamleiter", "lnb", "qm"]) {
      const h = html(p);
      expect(h).not.toContain("aufgabe-panel-wiederoeffnen");
      expect(h).not.toContain("aufgabe-panel-starten");
      expect(h).toContain("aufgabe-panel-abgeschlossen");
    }
    const offen = renderToStaticMarkup(<AufgabeDetail t={{ ...t, status: "offen" }} todos={[]} profil="chefin"
      akteur="X" busy={false} onBefehl={() => {}} onZuweisen={() => {}} onSchliessen={() => {}} />);
    expect(offen).toContain("aufgabe-panel-starten");
    expect(offen).not.toContain("aufgabe-panel-wiederoeffnen");
  });

});
