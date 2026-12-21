// AUDIT2-1113 · A2-ma-05 (MAJEUR) — Team › Chats du Mitarbeiter, ligne d'une Gruppe (Allgemein / Projekt).
// Le serveur (team_gruppen_meine, migration 20261108270300 l.84-100, reprise par team_gruppen_meine_schlank) rend les NON-LUS
// dans `ungelesen` et l'auteur du dernier message dans `letzte.wer`. Le client (maTeamB1/chatsZeilen.js:103-104) lit `g.offen`
// (= confirmations dues) et `g.letzte.von` : 3 messages d'un collègue → pastille 0, ligne non grasse, compteur « Chats » 0,
// aperçu sans auteur ; dans une Gruppe Unterweisung, tout dernier message est signé « Disposition: ».
// Le côté Dispo lit les bons champs (dispoteam/komm/kommAnsicht.js:219-220).
// ROUGE sur ee18deeb2c ; VERT quand la ligne MA porte les non-lus et l'auteur que le serveur rend. Cas inventé.
import { describe, it, expect } from "vitest";
import { chatsZeilen, chatsZahlen } from "../../../modules/maTeamB1/chatsZeilen.js";

const JETZT = new Date("2026-11-13T10:00:00Z");
// la forme EXACTE d'une entrée de team_gruppen_meine (jsonb_build_object de la migration)
const gruppe = (typ, letzte, extra = {}) => ({ id: "g1", name: "Kolonne", typ, bild: null, verwalter: false, mitglieder: 4,
  letzte, ungelesen: 3, dringend_ungelesen: 0, offen: 0, ...extra });

describe("A2-ma-05 · Team : une Gruppe compte ses non-lus et nomme l'auteur", () => {
  it("3 non-lus d'un collègue : la ligne les compte et le compteur Chats aussi", () => {
    const z = chatsZeilen({ gruppen: [gruppe("allgemein", { text: "Hallo", am: "2026-11-13T08:00:00Z", wer: "Eva", mein: false })], jetzt: JETZT });
    const g = z.find((x) => x.gruppeId === "g1");
    expect(g.ungelesen).toBe(3);
    expect(chatsZahlen(z).chats).toBe(1);
  });
  it("l'aperçu nomme l'auteur que le serveur rend (letzte.wer)", () => {
    const z = chatsZeilen({ gruppen: [gruppe("allgemein", { text: "Hallo", am: "2026-11-13T08:00:00Z", wer: "Eva", mein: false })], jetzt: JETZT });
    expect(z.find((x) => x.gruppeId === "g1").vorschau).toBe("Eva: Hallo");
  });
  it("Gruppe Unterweisung : le dernier message d'un Verwalter n'est pas signé « Disposition »", () => {
    const z = chatsZeilen({ gruppen: [gruppe("unterweisung", { text: "Neue Regel", am: "2026-11-13T08:00:00Z", wer: "Verwalter A", mein: false })], jetzt: JETZT });
    expect(z.find((x) => x.gruppeId === "g1").vorschau).toBe("Verwalter A: Neue Regel");
  });
});
