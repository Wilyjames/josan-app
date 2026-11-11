// ============================================================
//  REV-KOORDINATION 1111 · 4 — la tâche née d'un message Team (todo/teamAufgabe.js)
//  porte `gesetztVon` = NOM de la personne et `zugewiesenVon` = son PROFIL.
//  Avant : `aufgabePoseur` rendait le nom → la cloche « erledigt » allait à
//  « dispo:<Nom> » (personne) et le profil qui l'avait donnée ne pouvait pas
//  « prüfen ». Après : le profil. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository as R } from "../../modules/koordination/repository.js";
import { aufgabePoseur, darfAufgabePruefen } from "../../modules/koordination/logic.js";
import { teamAufgabeAusNachricht } from "../../modules/todo/teamAufgabe.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur(null); });

const teamTodo = () => teamAufgabeAusNachricht({ id: "n-1", titel: "Tankbelege einsammeln", text: "Tankbelege einsammeln" },
  { an: { abteilung: "kraftstoff" }, ansichten: ["todosall"], vonDrole: "teamleiter", vonName: "T. Muster", kanalName: "Team" }).todo;

describe("rev-koordination 4 · le poseur d'une tâche Team est son PROFIL", () => {
  it("aufgabePoseur rend « teamleiter », pas « T. Muster »", () => {
    expect(teamTodo().gesetztVon).toBe("T. Muster");
    expect(aufgabePoseur(teamTodo())).toBe("teamleiter");
  });
  it("le Teamleiter qui l'a donnée peut la prüfen ; un autre profil non", () => {
    expect(darfAufgabePruefen({ ...teamTodo(), status: "erledigt" }, "teamleiter")).toBe(true);
    expect(darfAufgabePruefen({ ...teamTodo(), status: "erledigt" }, "lohn")).toBe(false);
  });
  it("« erledigt » sonne chez dispo:teamleiter, jamais chez dispo:<Nom>", async () => {
    const t = await R.todoSpeichern(teamTodo());
    await R.todoStatus({ id: t.id, status: "erledigt", alsRolle: "kraftstoff", wer: "K. Beispiel" });
    const tl = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    expect(tl.filter((n) => n.typ === "aufgabe_rueckmeldung").length).toBe(1);
  });
  it("données d'avant : un gesetztVon qui est un profil, ou un nom sans zugewiesenVon, reste lu", () => {
    expect(aufgabePoseur({ gesetztVon: "chefin", zugewiesenVon: "teamleiter" })).toBe("chefin");
    expect(aufgabePoseur({ gesetztVon: "Ein Name" })).toBe("Ein Name");
    expect(aufgabePoseur({ quelle: "zugewiesen" })).toBeTruthy();
  });
});
