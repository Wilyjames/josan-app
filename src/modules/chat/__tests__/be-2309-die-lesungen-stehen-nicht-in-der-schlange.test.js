// ============================================================
//  23.09.2026 (bloc BE, tour 3) — LES LECTURES DU CHAT NE FONT PLUS LA QUEUE.
//
//  `chatRepository` est un `seriellesRepository("chat:schreiben", …)`. Son
//  commentaire promettait depuis le 25.07 « les lectures pures restent hors
//  file », mais aucune methode n etait nommee dans `nurLesen` : `nachrichten`,
//  `bilanz`, `meineAbteilungsFaeden` et `abteilungPosteingang` attendaient
//  derriere `alsGelesen`, les cloches et les badges que chaque envoi declenche.
//  Mesure a l ecran : un message de groupe envoye (composeur vide, la porte a
//  dit oui) et aucune bulle ne le relisait 25 s plus tard.
//
//  Le banc bloque la file `chat:schreiben` par un maillon qui ne rend jamais
//  la main avant qu on le libere, puis lit : une lecture qui revient pendant
//  le blocage est hors file ; une ecriture, elle, doit attendre.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSeriell } from "../../../lib/storage.js";
import { chatRepository } from "../repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";

const FADEN = "be-2309-faden";
const KURZ = (p, ms) => Promise.race([p.then(() => "revenu"), new Promise((r) => setTimeout(() => r("attend"), ms))]);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("chatRepository — les lectures pures sont hors de la file `chat:schreiben`", () => {
  it("nachrichten, bilanz, meineAbteilungsFaeden et abteilungPosteingang reviennent pendant que la file est bloquee", async () => {
    await chatRepository.senden(FADEN, { text: "vor der Sperre", vonName: "Daniel Hebinger", vonId: "ma-daniel" });
    let frei;
    const sperre = sSeriell("chat:schreiben", () => new Promise((r) => { frei = r; }));
    try {
      expect(await KURZ(chatRepository.nachrichten(FADEN), 400), "nachrichten").toBe("revenu");
      expect(await KURZ(chatRepository.bilanz(FADEN, "ma-daniel"), 400), "bilanz").toBe("revenu");
      expect(await KURZ(chatRepository.meineAbteilungsFaeden({ name: "Daniel Hebinger", michId: "ma-daniel" }), 400), "meineAbteilungsFaeden").toBe("revenu");
      expect(await KURZ(chatRepository.abteilungPosteingang({ drole: "chefin", michId: "gf" }), 400), "abteilungPosteingang").toBe("revenu");
      // L ecriture, elle, attend son tour : c est la file qui protege le magasin.
      const schreibung = chatRepository.senden(FADEN, { text: "hinter der Sperre", vonName: "Daniel Hebinger", vonId: "ma-daniel" });
      expect(await KURZ(schreibung, 400), "senden reste dans la file").toBe("attend");
      frei();
      await sperre;
      expect(await KURZ(schreibung, 4000), "senden passe une fois la file liberee").toBe("revenu");
    } finally {
      if (frei) frei();
    }
    const msgs = await chatRepository.nachrichten(FADEN);
    expect(msgs.map((m) => m.text)).toEqual(["vor der Sperre", "hinter der Sperre"]);
  });
});
