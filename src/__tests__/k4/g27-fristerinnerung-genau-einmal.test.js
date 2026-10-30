// ============================================================
//  K4 · Lücke G27 (Audit 26 F1) — FRISTERINNERUNGEN WURDEN NIE VERSCHICKT.
//
//  Gemessen (Basis r363) : `todoRepository.aufgabeErinnerungenSenden` hatte im
//  ganzen `src/` keinen Aufrufer ; `state:aufgabenerinnerung` existiert weder in
//  Prod noch auf Staging. Eine Frist löste nie eine Glocke aus.
//
//  Ziel : der vorhandene Wächter (KoordinationWaechter, in der Dispo-Hülle
//  gemountet) ruft die Tür auf — einmal je Tag und je Stand der fälligen
//  Aufgaben, über die Wächter-Tür (ein Tour zur Zeit). Und GENAU EINMAL :
//  zwei Touren, zwei Aufrufe nebeneinander, ein zweites Mounten am selben Tag
//  geben EINE Glocke und EINE Verlauf-Zeile.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { erinnerungsId } from "../../modules/todo/aufgabe.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { waechterTor } from "../../modules/notifications/waechterTor.js";
import * as erinnerung from "../../modules/todo/erinnerungsWaechter.js";

const POSEUR = "teamleiter";
const TRAEGER = "lohn";
const JETZT = new Date("2026-09-29T09:00:00.000Z");

const faellig = (titel = "Seit gestern fällig") => koordinationRepository.todoSpeichern({
  titel, besitzerRolle: TRAEGER, quelle: "zugewiesen",
  zugewiesenVon: POSEUR, deadline: "2026-09-28T10:00:00.000Z" });
const glocken = async (t) =>
  (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
    .filter((n) => n.id === erinnerungsId(t.id));
const spuren = async (ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === "aufgabe_erinnert"
    && (e.ref === ref || ((e.details && e.details.aufgaben) || []).includes(ref)));
const offeneTodos = async () => (await koordinationRepository.uebersicht()).todos;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => { vi.restoreAllMocks(); });

describe("G27 · die Fristerinnerung hat einen Aufrufer", () => {
  it("der KoordinationWaechter ruft die Erinnerungs-Tour (Basis : kein Aufrufer in src/)", () => {
    const src = readFileSync(new URL("../../modules/koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/fristErinnerungTour\(/);
    const tour = readFileSync(new URL("../../modules/todo/erinnerungsWaechter.js", import.meta.url), "utf8");
    expect(tour).toMatch(/todoRepository\.aufgabeErinnerungenSenden\(/);
  });

  it("eine fällige Aufgabe : der erste Tour sendet, die Glocke geht an den Träger", async () => {
    const t = await faellig();
    const tor = waechterTor();
    const r = await erinnerung.fristErinnerungTour({ tor, todos: await offeneTodos(), gelesen: true, now: JETZT });
    expect(r).toBe(true);
    expect(await glocken(t)).toHaveLength(1);
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-29");
  });
});

describe("G27 · genau einmal", () => {
  it("zwei Aufrufe NEBENEINANDER (zwei Wächter, zwei Tabs im selben Client) : eine Verlauf-Zeile", async () => {
    const t = await faellig();
    const sende = vi.spyOn(notificationsRepository, "sende");
    await Promise.all([
      todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT }),
      todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT }),
    ]);
    expect(sende, "die Glocke wird genau einmal gesendet").toHaveBeenCalledTimes(1);
    expect(await glocken(t)).toHaveLength(1);
    expect(await spuren(t.id), "der Verlauf erzählt zwei Erinnerungen für eine").toHaveLength(1);
  });

  it("derselbe Wächter, mehrere Renders am selben Tag : ein Aufruf der Tür", async () => {
    await faellig();
    const tor = waechterTor();
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden");
    const todos = await offeneTodos();
    await Promise.all([1, 2, 3].map(() =>
      erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: JETZT })));
    await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: JETZT });
    expect(tuer).toHaveBeenCalledTimes(1);
  });

  it("ein zweites Mounten am selben Tag (neue Tür) : keine zweite Glocke, keine zweite Zeile", async () => {
    const t = await faellig();
    const todos = await offeneTodos();
    await erinnerung.fristErinnerungTour({ tor: waechterTor(), todos, gelesen: true, now: JETZT });
    const sende = vi.spyOn(notificationsRepository, "sende");
    await erinnerung.fristErinnerungTour({ tor: waechterTor(), todos, gelesen: true, now: JETZT });
    expect(sende).not.toHaveBeenCalled();
    expect(await glocken(t)).toHaveLength(1);
    expect(await spuren(t.id)).toHaveLength(1);
  });

  it("ein neuer Tag ist eine neue Erinnerung (eine, nicht zwei)", async () => {
    const t = await faellig();
    const todos = await offeneTodos();
    const tor = waechterTor();
    await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: JETZT });
    await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: new Date("2026-09-30T09:00:00.000Z") });
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-30");
    expect(await glocken(t)).toHaveLength(1);
  });
});

describe("G27 · der Wächter schreibt nichts ohne Anlass", () => {
  it("Quelle nicht gelesen oder nichts fällig : kein Aufruf der Tür", async () => {
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden");
    const tor = waechterTor();
    expect(await erinnerung.fristErinnerungTour({ tor, todos: [], gelesen: false, now: JETZT })).toBe(false);
    expect(await erinnerung.fristErinnerungTour({ tor, todos: [], gelesen: true, now: JETZT })).toBe(false);
    expect(tuer).not.toHaveBeenCalled();
  });

  it("ein Profil ohne Schreibrecht auf Aufgaben : kein Fehler, keine Schreibung, kein Rejeu", async () => {
    await faellig();
    const todos = await offeneTodos();
    const sende = vi.spyOn(notificationsRepository, "sende");
    const tuer = vi.spyOn(todoRepository, "aufgabeErinnerungenSenden")
      .mockRejectedValue(new Error("Keine Schreibrechte für Aufgaben & Berichte"));
    const tor = waechterTor();
    await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: JETZT });
    await erinnerung.fristErinnerungTour({ tor, todos, gelesen: true, now: JETZT });
    expect(tuer).toHaveBeenCalledTimes(1);
    expect(sende).not.toHaveBeenCalled();
  });
});
