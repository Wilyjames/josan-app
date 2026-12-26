// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6 « Dispoteam : un message devient une tâche liée à son objet »
//  (clé zwilling:q2_konzept_1213). Données INVENTÉES.
//   ① la tâche : tout message reçu (Nachricht, Frage, Verweis, Empfehlung) ; revient au message ; nomme son objet
//   ② la porte du module l'accepte (todoFehler) ; une seule tâche par message ; rien pour ses propres messages
//   ③ le câblage de KommTeam : AUS = l'Empfehlung seule, exactement l'appel d'hier ; AN = le nouveau chemin
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { nachrichtZurAufgabe, alsAufgabeMoeglich, nachrichtObjekt, ALS_AUFGABE_ARTEN } from "../../zwillingRegler/q2/nachrichtAufgabe.js";
import { empfehlungAlsAufgabe } from "../logic.js";
import { todoFehler } from "../../koordination/logic.js";

const VON = { from: "kollege@josan.invalid", fromName: "Kollege Nord (erfunden)" };
const SCHICHT = { typ: "schicht", id: "KW-50|0|2", tag: "KW-50", bi: 0, tagIdx: 2, label: "Baustelle Nord · Mi · KW-50" };
const ICH = { drole: "einsatzleiter", name: "Büro (erfunden)", vonDrole: "teamleiter" };

describe("① la tâche née d'un message", () => {
  it("une Nachricht avec Verweis : titre = objet + texte, l'objet nommé, retour au message, une tâche par message", () => {
    const m = { id: "dm-1", art: "nachricht", text: "Kannst du die Absperrung für Mittwoch klären?", verweis: SCHICHT, ...VON };
    const t = nachrichtZurAufgabe(m, ICH);
    expect(t.titel).toBe("Baustelle Nord · Mi · KW-50: Kannst du die Absperrung für Mittwoch klären?".slice(0, 80));
    expect(t.beschreibung).toContain("Schicht: Baustelle Nord · Mi · KW-50");
    expect(t.beschreibung).toContain("Nachricht von Kollege Nord (erfunden)");
    expect(t).toMatchObject({ refTabelle: "team_nachrichten", refId: "dm-1", clientRequestId: "dm-msg-dm-1", besitzerRolle: "einsatzleiter", status: "offen", prioritaet: "wichtig" });
    expect(JSON.stringify(t)).not.toContain("kollege@josan.invalid");   // jamais l'adresse
  });
  it("une Frage sans objet ; une dringende Nachricht devient « kritisch » ; le Bezug d'écran sert d'objet faute de Verweis", () => {
    const f = nachrichtZurAufgabe({ id: "dm-2", art: "frage", text: "Wer übernimmt Freitag?", ...VON }, ICH);
    expect(f.titel).toBe("Wer übernimmt Freitag?");
    expect(f.beschreibung).toBe("Frage von Kollege Nord (erfunden)");
    expect(nachrichtZurAufgabe({ id: "dm-3", text: "Bitte sofort", dringend: true, ...VON }, ICH).prioritaet).toBe("kritisch");
    expect(nachrichtObjekt({ bezug: { view: "plan", titel: "Einsatzplanung" } })).toMatchObject({ art: "Bezug", label: "Einsatzplanung" });
    expect(nachrichtObjekt({ text: "x" })).toBeNull();
  });
  it("l'Empfehlung garde la forme d'hier, avec en plus le retour au message", () => {
    const m = { id: "dm-4", art: "empfehlung", titel: "Freitag doppelt besetzen", text: "Zwei Fahrer fehlen.", ...VON };
    const alt = empfehlungAlsAufgabe(m, ICH);
    expect(nachrichtZurAufgabe(m, ICH)).toEqual({ ...alt, refTabelle: "team_nachrichten", refId: "dm-4" });
  });
  it("refus : sans profil, sans texte, une Aufgabe ou un message vocal", () => {
    expect(() => nachrichtZurAufgabe({ id: "x", text: "a" }, { drole: "" })).toThrow("Kein Profil");
    expect(() => nachrichtZurAufgabe({ id: "x", art: "nachricht", text: " " }, ICH)).toThrow("Nachricht ohne Text");
    expect(() => nachrichtZurAufgabe({ id: "x", art: "audio", text: "" }, ICH)).toThrow();
    expect(ALS_AUFGABE_ARTEN).not.toContain("aufgabe");
  });
});

describe("② la porte et le menu", () => {
  it("la porte du module accepte chaque tâche née d'un message", () => {
    for (const m of [{ id: "a", art: "nachricht", text: "Text", verweis: SCHICHT }, { id: "b", art: "frage", text: "Frage?" }, { id: "c", art: "verweis", text: "Siehe", verweis: { typ: "dokument", id: "d1", label: "Prüfbericht" } }])
      expect(todoFehler(nachrichtZurAufgabe({ ...m, ...VON }, ICH))).toBeNull();
  });
  it("le menu : seulement un message reçu, lisible, pas déjà repris, pas retiré", () => {
    const m = { id: "a", art: "nachricht", text: "Text" };
    expect(alsAufgabeMoeglich(m)).toBe(true);
    expect(alsAufgabeMoeglich(m, { mein: true })).toBe(false);
    expect(alsAufgabeMoeglich({ ...m, aufgabe: { id: "t1" } })).toBe(false);
    expect(alsAufgabeMoeglich({ ...m, zurueckgezogen: true })).toBe(false);
    expect(alsAufgabeMoeglich({ ...m, art: "audio" })).toBe(false);
    expect(alsAufgabeMoeglich({ ...m, art: "aufgabe" })).toBe(false);
    expect(alsAufgabeMoeglich({ id: "b", art: "nachricht", text: "" })).toBe(false);
  });
});

describe("③ le câblage de KommTeam", () => {
  const t = fs.readFileSync(path.join(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
  it("AUS : la condition et l'appel d'hier sont gardés tels quels dans la branche éteinte", () => {
    expect(t).toContain('(q2An() ? alsAufgabeMoeglich(m.roh, { mein }) : m.roh.art === "empfehlung" && !(m.roh.aufgabe && m.roh.aufgabe.id))');
    expect(t).toContain("q2An() ? await koordinationRepository.todoSpeichern(await mitFrist(nachrichtZurAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }), m)) : await koordinationRepository.todoSpeichern(await mitFrist(empfehlungAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }), m))");
  });
  it("la clé est lue par q2/schalter.js (zwilling:q2_konzept_1213)", async () => {
    const { Q2_SCHALTER } = await import("../../zwillingRegler/q2/schalter.js");
    expect(Q2_SCHALTER).toBe("zwilling:q2_konzept_1213");
  });
});
