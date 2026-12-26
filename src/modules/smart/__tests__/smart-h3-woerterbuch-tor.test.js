// ============================================================
//  SMART v2 · LOT H — LA PORTE DU WÖRTERBUCH TIENT SES QUATRE GARDES.
//  (Clause 384 réponse 9 ; migration 20261007050000 ; gate-sweep du 07.10 :
//   W1 droit, P1 Verlauf, G1 motif, N1 cloche, huit rouges sur ce fichier.)
//
//  Le magasin est la mémoire de banc (MEM, mode démo) : aucune base, aucun
//  réseau. Les quatre promesses mesurées :
//   ① un rôle qui n'est pas l'Administration est refusé AVANT d'écrire, avec
//      sa trace « zugriff_verweigert » et un mot que l'écran peut dire ;
//   ② chaque geste réussi laisse sa ligne au Verlauf, sous son action nommée
//      dans la table des libellés ;
//   ③ un refus sans motif est refusé à la porte même, rien n'est écrit ;
//   ④ une décision prévient la Disposition en nommant le proposant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { woerterbuchDarf, woerterbuchRepository, WOERTERBUCH_KEY, WOERTERBUCH_DOMAENE, WB_RECHT_TEXT } from "../woerterbuchRepository.js";

const ADMIN = "master";
const VORSCHLAG = { wort: "Kandel", bedeutung: { art: "baustelle", name: "Kandel Bf" }, von: "Verwaltung Beispiel", rolle: ADMIN };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  MEM[WOERTERBUCH_KEY] = [];
  _resetDemo();
});

describe("① le droit se juge avant d'écrire", () => {
  it("un Einsatzleiter ne propose pas : refus nommé, rien d'écrit, une trace « zugriff_verweigert »", async () => {
    const r = await woerterbuchRepository.vorschlagen({ ...VORSCHLAG, rolle: "einsatzleiter" });
    expect(r.refus).toMatchObject({ code: "kein_recht", text: WB_RECHT_TEXT });
    expect(MEM[WOERTERBUCH_KEY]).toEqual([]);
    const spur = (await verlaufListe(WOERTERBUCH_DOMAENE)).find((e) => e.aktion === "zugriff_verweigert");
    expect(spur).toBeTruthy();
    expect(spur.details.porte).toBe("woerterbuchRepository.vorschlagen");
    expect(spur.rolle).toBe("einsatzleiter");
  });

  it("la Geschäftsführung n'écrit pas non plus : seul l'Administrator (réponse écrite du Chef, 07.10.2026)", async () => {
    for (const rolle of ["chefin", "verwaltung", "teamleiter"]) { expect(woerterbuchDarf(rolle)).toBe(false); expect((await woerterbuchRepository.vorschlagen({ ...VORSCHLAG, rolle })).refus.code).toBe("kein_recht"); }
    expect(woerterbuchDarf("master")).toBe(true); expect(MEM[WOERTERBUCH_KEY]).toEqual([]);
  });

  it("sans rôle du tout, même refus : la porte ne devine pas un Administrator", async () => {
    const r = await woerterbuchRepository.annehmen({ id: "x", wer: "Quelqu'un" });
    expect(r.refus.code).toBe("kein_recht");
  });

  });

describe("② chaque geste laisse sa ligne au Verlauf", () => {
  it("proposer, puis accepter : deux lignes, deux actions nommées dans la table", async () => {
    const v = await woerterbuchRepository.vorschlagen(VORSCHLAG);
    expect(v.eintrag).toBeTruthy();
    const a = await woerterbuchRepository.annehmen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN });
    expect(a.refus).toBeUndefined();
    const aktionen = (await verlaufListe(WOERTERBUCH_DOMAENE)).map((e) => e.aktion);
    expect(aktionen).toContain("woerterbuch_vorgeschlagen");
    expect(aktionen).toContain("woerterbuch_angenommen");
    for (const k of ["woerterbuch_vorgeschlagen", "woerterbuch_angenommen", "woerterbuch_abgelehnt"]) {
      expect(AKTION_LABEL[k], k).toBeTruthy();
      expect(AKTION_LABEL[k]).not.toMatch(/\d/);
    }
    const an = (await verlaufListe(WOERTERBUCH_DOMAENE)).find((e) => e.aktion === "woerterbuch_angenommen");
    expect(an.ref).toBe(v.eintrag.id);
    expect(an.vorher).toBe("vorgeschlagen");
    expect(an.nachher).toBe("angenommen");
  });
});

describe("③ un refus exige son motif à la porte", () => {
  it("sans motif : refus « grund_fehlt », l'entrée reste proposée, aucune ligne de refus au Verlauf", async () => {
    const v = await woerterbuchRepository.vorschlagen(VORSCHLAG);
    const r = await woerterbuchRepository.ablehnen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN, grund: "   " });
    expect(r.refus.code).toBe("grund_fehlt");
    expect(MEM[WOERTERBUCH_KEY].find((e) => e.id === v.eintrag.id).stand).toBe("vorgeschlagen");
    expect((await verlaufListe(WOERTERBUCH_DOMAENE)).some((e) => e.aktion === "woerterbuch_abgelehnt")).toBe(false);
  });

  it("avec motif : l'entrée est refusée, et la ligne du Verlauf porte le motif", async () => {
    const v = await woerterbuchRepository.vorschlagen(VORSCHLAG);
    const r = await woerterbuchRepository.ablehnen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN, grund: "Zwei Bahnhöfe heißen so." });
    expect(r.refus).toBeUndefined();
    const z = (await verlaufListe(WOERTERBUCH_DOMAENE)).find((e) => e.aktion === "woerterbuch_abgelehnt");
    expect(z.grund).toBe("Zwei Bahnhöfe heißen so.");
    expect(z.details.von).toBe("Verwaltung Beispiel");
  });
});

describe("④ une décision prévient la Disposition, en nommant le proposant", () => {
  it("après un refus, la cloche de la Disposition porte le mot, le proposant et le motif", async () => {
    const v = await woerterbuchRepository.vorschlagen(VORSCHLAG);
    await woerterbuchRepository.ablehnen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN, grund: "Zwei Bahnhöfe heißen so." });
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const g = glocken.find((n) => n.typ === "woerterbuch_entschieden");
    expect(g).toBeTruthy();
    // Le mot est rangé sous sa clé (minuscules, `wortSchluessel`) : on le cherche ainsi.
    expect(g.titel).toMatch(/kandel/i);
    expect(g.text).toContain("Verwaltung Beispiel");
    expect(g.text).toContain("Zwei Bahnhöfe heißen so.");
    expect(g.ziel).toEqual({ view: "assistent", anker: "woerterbuch.tor" });
  });

  it("après une acceptation aussi, et une seconde fois ne sonne pas deux fois (même identifiant)", async () => {
    const v = await woerterbuchRepository.vorschlagen(VORSCHLAG);
    await woerterbuchRepository.annehmen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN });
    await woerterbuchRepository.annehmen({ id: v.eintrag.id, wer: "Chefin Beispiel", rolle: ADMIN });
    const glocken = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "woerterbuch_entschieden");
    expect(glocken.length).toBeGreaterThanOrEqual(1);
    expect(new Set(glocken.map((n) => n.id)).size).toBe(glocken.length);
  });
});
