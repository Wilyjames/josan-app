// ============================================================
//  AUDIT APP (lot REST, 28.11.2026) — LE RAPPEL DE TÂCHE DIT CE QU'IL EST.
//
//  MESURÉ EN PROD (lecture seule, 28.11.2026) : les rappels client
//  « aufgabe:<id>:erinnerung » arrivent à la cloche sous le titre générique
//  « Benachrichtigung » — `aufgabenErinnerungen` ne pose aucun `titel`, et le
//  serveur (e6/glocke) remplace un titre vide par ce mot. Le rappel serveur du
//  même objet (notify_auto_taeglich, T44) s'appelle « Aufgabe überfällig » /
//  « Aufgabe heute fällig ». Le rappel client porte désormais le même titre.
// ============================================================
import { describe, it, expect } from "vitest";
import { aufgabenErinnerungen } from "../aufgabe.js";

const HEUTE = new Date("2026-11-28T09:00:00.000Z");
const tag = (n) => new Date(HEUTE.getTime() + n * 86400000).toISOString();
const aufgabe = (x = {}) => ({ id: "A-1", titel: "Erfundene Aufgabe", status: "offen",
  besitzerRolle: "material", deadline: tag(-1), ...x });

describe("rappel de tâche : un titre, le même que le rappel serveur", () => {
  it("échue : « Aufgabe überfällig »", () => {
    const [r] = aufgabenErinnerungen([aufgabe({ deadline: tag(-3) })], HEUTE);
    expect(r.titel).toBe("Aufgabe überfällig");
  });
  it("du jour : « Aufgabe heute fällig »", () => {
    const [r] = aufgabenErinnerungen([aufgabe({ deadline: tag(0) })], HEUTE);
    expect(r.titel).toBe("Aufgabe heute fällig");
  });
  it("le titre ne bouge pas dans la journée (un seul rappel par jour)", () => {
    const t = aufgabe({ deadline: tag(-1) });
    const a = aufgabenErinnerungen([t], HEUTE)[0];
    const b = aufgabenErinnerungen([t], new Date(HEUTE.getTime() + 3 * 3600 * 1000))[0];
    expect(b).toEqual(a);
  });
});
