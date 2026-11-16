// ============================================================
//  M1.r24 · lot 3 — src/lib/msgsErneuern.js:21-28
//  l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111 @0191fe14d0).
//  « Fehlende LN anmahnen » (App.jsx, `anmahnen`) envoie UN rappel par LN
//  manquant : un homme à qui il manque DEUX Leistungsnachweise reçoit deux
//  textes dans le même lot. La promesse de l'en-tête : « la copie ne s'AJOUTE
//  plus, elle RAFRAÎCHIT … La liste ne grandit plus, le rappel reste. »
//  Aujourd'hui seule la toute dernière Mitteilung dispo de l'homme est
//  comparée : le second rappel du lot précédent cache le premier, et chaque
//  clic rajoute les deux textes — l'homme voit ses rappels en double, triple…
// ============================================================
import { describe, it, expect } from "vitest";
import { msgsErinnerungErneuern } from "../../lib/msgsErneuern.js";

const lot = (ts) => [
  { id: "n-" + ts + "-1", maId: "ma-1", name: "Person A", from: "dispo", topic: "ln", text: "📄 LN fehlt · Baustelle 1 · Mo 02.11. — bitte hochladen.", ts, rd: true, rm: false },
  { id: "n-" + ts + "-2", maId: "ma-1", name: "Person A", from: "dispo", topic: "ln", text: "📄 LN fehlt · Baustelle 2 · Di 03.11. — bitte hochladen.", ts, rd: true, rm: false },
];

describe("msgsErinnerungErneuern · un homme, deux LN manquants, plusieurs clics", () => {
  it("trois clics « anmahnen » : toujours DEUX rappels pour cet homme, pas six", () => {
    let liste = [];
    liste = msgsErinnerungErneuern(liste, lot("2026-11-10T08:00:00.000Z"));
    expect(liste).toHaveLength(2);
    liste = msgsErinnerungErneuern(liste, lot("2026-11-10T09:00:00.000Z"));
    liste = msgsErinnerungErneuern(liste, lot("2026-11-10T10:00:00.000Z"));
    expect(liste.map((m) => m.text), "chaque rappel une seule fois").toHaveLength(2);
    expect(liste.every((m) => m.ts === "2026-11-10T10:00:00.000Z" && m.rm === false), "rafraîchis : heure nouvelle, non lus").toBe(true);
  });
});
