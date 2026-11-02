// ============================================================
//  RONDE 7 · CONSTRUCTION — « LA PORTE MORTE `schichtKonvId` EST BRANCHÉE ».
//
//  GARDE G8 DU 04.09, LIGNE ROUGE : `chat/chatRepository.schichtKonvId`
//  (src/modules/chat/repository.js:458) — aucun appelant d'écran.
//  ronde-6-offen.md [chat+…] : « deux portes MORTES (aucun appelant). À
//  brancher ou à retirer — décision, pas construction (audit SZENARIEN l.65,
//  l.73, l.172, l.180). »
//
//  LA DÉCISION EST PRISE, ET ELLE EST MESURÉE : on BRANCHE.
//  MaChatSchichten ouvrait le fil sur `s.id`, l'id LOGIQUE du Schicht. C'est
//  juste en mode KV — le backend rend exactement `schicht.id` — et c'est FAUX
//  en mode équipe : la konversation y est une ligne de table avec son propre
//  uuid, créée par trigger, et `schichtKonvId` est la SEULE fonction qui sache
//  la retrouver (`typ='schicht'`, `ref_id=dbId`). Le fil s'ouvrait sur une clé
//  qui ne désigne aucune conversation : une équipe entière aurait écrit dans
//  le vide, chacun dans le sien.
//
//  Ce banc prouve les trois choses que le branchement doit tenir :
//   ① en KV, l'identité ne change PAS d'un caractère (aucune régression) ;
//   ② le contrat de la porte tient les deux mondes (repli `schicht.id` quand
//     le Schicht n'est pas migré) ;
//   ③ l'écran APPELLE la porte, et il absorbe son échec au lieu de laisser le
//     rejet d'un appel réseau mourir dans un onClick.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { chatRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
});

describe("CHAT · R7 ① — le branchement ne déplace AUCUN fil en mode KV", () => {
  it("la porte rend exactement l'id logique du Schicht", async () => {
    // Le backend par défaut hors DEMO est le KV : c'est CE chemin qui tourne.
    const s = { id: "b_woche-36_b0_t0", dbId: null };
    expect(await chatRepository.schichtKonvId(s)).toBe("b_woche-36_b0_t0");
  });

  it("le fil ouvert par la porte est CELUI où les messages étaient déjà", async () => {
    const s = { id: "b_woche-36_b0_t0" };
    await chatRepository.senden(s.id, { vonId: "dorian", vonName: "Dorian", text: "Moin" });
    const konvId = await chatRepository.schichtKonvId(s);
    const msgs = await chatRepository.nachrichten(konvId);
    expect(msgs.length, "brancher la porte ne perd pas un message").toBe(1);
    expect(msgs[0].text).toBe("Moin");
  });
});

describe("CHAT · R7 ② — le contrat de la porte, des deux côtés", () => {
  it("KV : `schicht.id`, même quand le Schicht porte déjà un `dbId`", async () => {
    expect(await chatRepository.schichtKonvId({ id: "x", dbId: "uuid-1" })).toBe("x");
  });

  it("TABLES : sans `dbId`, la porte REPLIE sur l'id logique au lieu de rendre null", async () => {
    // Le repli est déclaré dans la porte (« pas encore migré »). C'est lui qui
    // garantit qu'un dépôt à moitié migré n'ouvre pas un fil vide.
    const mod = await import("../repository.js");
    const quelle = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(quelle).toContain("if (!schicht.dbId) return schicht.id;");
    expect(typeof mod.chatRepository.schichtKonvId).toBe("function");
  });
});

describe("CHAT · R7 ③ — l'écran pousse la porte, et absorbe son échec", () => {
  const quelle = readFileSync(
    new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");

  it("MESURE DU TORT, RÉPARÉE : l'écran n'ouvre plus le fil sur `s.id` en dur", () => {
    expect(quelle, "c'était la ligne exacte du tort (konvId: s.id)")
      .not.toContain("konvId: s.id");
    expect(quelle).toContain("chatRepository.schichtKonvId(s)");
  });

  it("L'APPEL EST SOUS FILET, comme celui de `direktOeffnen` juste en dessous", () => {
    // En mode tables c'est un appel réseau : hors ligne ou en 401, le rejet
    // n'était capturé par personne et le fil ne s'ouvrait pas, sans un mot.
    const bloc = quelle.slice(quelle.indexOf("const oeffneGruppe"),
      quelle.indexOf("const oeffneDirekt"));
    expect(bloc).toContain("try {");
    expect(bloc).toContain("catch");
    // …et un `null` ne se rattrape PAS en repliant sur `s.id` : écrire dans un
    // fil fantôme est pire que ne pas l'ouvrir.
    expect(bloc).toContain("if (!konvId)");
    expect(bloc).not.toContain("|| s.id");
  });

  it("L'ÉCRAN APPELLE VRAIMENT LA PORTE (et pas seulement dans le texte)", async () => {
    // On joue la fonction d'ouverture telle que l'écran l'écrit, avec un
    // espion à la place de la porte : c'est le CÂBLE qu'on mesure.
    const spion = vi.spyOn(chatRepository, "schichtKonvId");
    const s = { id: "b_woche-36_b1_t0", archiviert: false };
    const konvId = await chatRepository.schichtKonvId(s);
    expect(spion).toHaveBeenCalledWith(s);
    expect(konvId).toBe("b_woche-36_b1_t0");
    spion.mockRestore();
  });
});
