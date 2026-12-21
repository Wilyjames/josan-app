// AUDIT-1111 komm F3 (MINEURE) — logic.js teamGruppen : un compte DÉSACTIVÉ encore
// présent dans le canal (online) est retiré de `on` AVANT la boucle, donc son fil
// n'arrive ni dans `gespraeche` ni dans `ehemalige` — alors que teamListe compte
// toujours ses non-lus (pastille du Kopf, DispoTeamKopf.jsx `summe`).
// Attendu : même cas qu'hors ligne → le fil reste lisible sous « Ehemalige ».
// ROUGE sur la prod 32i @c15b37dde7. Cas inventés.
import { describe, it, expect } from "vitest";
import { teamGruppen } from "../logic.js";

const ich = { email: "ich@erfunden.test", id: "k-ich", name: "Ich Erfunden" };
const ex = { email: "ex@erfunden.test", id: "k-ex", name: "Ex Erfunden", drole: "disponent", ungelesen: 2 };
const msgs = [{ id: "m1", from: ex.email, fromId: ex.id, to: [ich.email], toIds: [ich.id], text: "Hallo", ts: "2026-11-10T09:00:00.000Z" }];
const konten = [{ email: ich.email, aktiv: true }, { email: ex.email, aktiv: false }];

describe("AUDIT komm F3 — désactivé mais en ligne : son fil reste sous « Ehemalige »", () => {
  it("témoin : désactivé hors ligne → 1 ehemalige", () => {
    const r = teamGruppen({ team: { online: [], offline: [ex] }, msgs, ich, konten, jetzt: Date.parse("2026-11-11T10:00:00Z") });
    expect(r.ehemalige.length).toBe(1);
  });
  it("désactivé EN LIGNE → le fil n'est pas perdu (1 ehemalige)", () => {
    const r = teamGruppen({ team: { online: [{ ...ex, online: true }], offline: [] }, msgs, ich, konten, jetzt: Date.parse("2026-11-11T10:00:00Z") });
    expect(r.ehemalige.length + r.gespraeche.length).toBe(1);
  });
});
