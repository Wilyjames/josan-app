// ============================================================
//  BUGS-947 / L11 · S099-5 — « deux noms, une seule boite »
//  (chat/logic.js, `abteilungKonvId`).
//
//  L'id d'un fil d'Abteilung est `a_<abteilung>_<slug(nom)>`, et `slug`
//  ramene tout a [a-z0-9-] : il perd les accents, la casse et la ponctuation.
//  Deux entrees DIFFERENTES du registre rendent alors le meme id, et les deux
//  hommes partagent une boite — le courrier de paie de l'un se lit chez
//  l'autre.
//
//  CE BANC FAIT TROIS CHOSES.
//    ① il MESURE les collisions reelles, au lieu de reprendre l'exemple du
//       rapport d'audit, qui est faux (« Jörg Weiß » contre « Jorg Weiss » ne
//       collent PAS : le ß de Weiß devient un tiret, puis tombe). Le defaut est
//       reel, et plus facile a declencher qu'annonce : une faute d'accent
//       suffit ;
//    ② il mesure la moitie REPAREE — le slug vide, la pire forme de la
//       collision (une boite pour tous les noms illisibles a la fois) ;
//    ③ il mesure que la collision restante est DITE : les deux producteurs de
//       fils portent `namensKonflikt`. Le Posteingang la subissait en silence
//       (son dedoublonnage faisait simplement disparaitre le second homme de
//       la liste) et l'homme lui-meme n'avait aucun moyen de la connaitre.
//
//  CE QUI N'EST PAS REPARE, ET POURQUOI : batir l'id sur l'id stable du
//  Mitarbeiter change l'id de TOUS les fils existants, qui dorment en
//  production sous `CHAT_KONV_KEY(<ancien id>)`. C'est une migration de
//  donnees, pas une correction de ligne — signalee au rapport.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { abteilungKonvId, abteilungNamensKonflikte } from "../../../modules/chat/logic.js";
import { chatRepository, CHAT_KONV_KEY } from "../../../modules/chat/repository.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("BUGS-947 L11 · S099-5 ① les collisions, mesurees", () => {
  const kollidiert = (a, b) => abteilungKonvId("lohn", a) === abteilungKonvId("lohn", b);

  it("un accent de trop ou de moins suffit", () => {
    expect(kollidiert("José Müller", "Jose Muller"), "accents").toBe(true);
    expect(kollidiert("Anna Lopez", "Anna Lopéz"), "un seul accent").toBe(true);
  });

  it("…la casse, la ponctuation et une espace de trop aussi", () => {
    expect(kollidiert("Jorg Weiss", "Jorg-Weiss"), "tiret contre espace").toBe(true);
    expect(kollidiert("JONAS WEBER", "Jonas Weber"), "casse").toBe(true);
    expect(kollidiert("M01 Jonas Weber", "M01  Jonas Weber"), "espace double").toBe(true);
  });

  it("l'exemple du rapport d'audit, lui, ne colle PAS — on le dit", () => {
    // « Jörg Weiß » → jorg-wei ; « Jorg Weiss » → jorg-weiss. Le ß devient un
    // tiret puis tombe en fin de mot. Le constat est bon, son exemple non.
    expect(kollidiert("Jörg Weiß", "Jorg Weiss")).toBe(false);
  });

  it("deux hommes vraiment differents gardent deux boites", () => {
    expect(kollidiert("Jonas Weber", "Jonas Werner")).toBe(false);
  });
});

describe("BUGS-947 L11 · S099-5 ② le slug VIDE, repare", () => {
  it("un nom sans aucune lettre ni chiffre n'ouvre AUCUNE boite", () => {
    for (const nom of ["***", "—", "###", "   ", "", null, undefined]) {
      expect(abteilungKonvId("lohn", nom), `« ${nom} » a fabrique un id`).toBe(null);
    }
  });

  it("…sans quoi tous ces noms partageraient la MEME boite", () => {
    // La forme fautive etait `a_lohn_` pour chacun d'eux : une boite commune,
    // qu'aucune conversation legitime ne peut occuper.
    expect(abteilungKonvId("lohn", "***")).not.toBe("a_lohn_");
  });

  it("un nom lisible garde exactement son id d'hier", () => {
    expect(abteilungKonvId("lohn", "Jonas Weber")).toBe("a_lohn_jonas-weber");
  });
});

describe("BUGS-947 L11 · S099-5 ③ la collision restante est DITE", () => {
  const REGISTRE = [
    { id: "m1", name: "José Müller" },
    { id: "m2", name: "Jose Muller" },
    { id: "m3", name: "Jonas Weber" },
  ];

  it("le detecteur nomme les deux hommes, pas seulement le slug", () => {
    const k = abteilungNamensKonflikte(REGISTRE);
    expect(k.get("jose-muller")).toEqual(["Jose Muller", "José Müller"]);
    expect(k.has("jonas-weber"), "un homme seul n'est pas un conflit").toBe(false);
  });

  it("il ignore les noms sans slug — ils sont refuses en amont", () => {
    expect(abteilungNamensKonflikte([{ name: "***" }, { name: "###" }]).size).toBe(0);
  });

  it("il accepte une liste de chaines aussi bien qu'une liste d'objets", () => {
    expect(abteilungNamensKonflikte(["Anna Lopez", "Anna Lopéz"]).size).toBe(1);
  });

  it("le Posteingang de l'Abteilung porte les deux noms sur la boite partagee", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: REGISTRE });
    const geteilt = abteilungKonvId("lohn", "José Müller");
    await sSet(CHAT_KONV_KEY(geteilt), { messages: [
      { id: "c-1", text: "Lohnzettel fehlt", vonName: "José Müller", vonId: "m1",
        ts: "2026-10-16T08:00:00.000Z", gelesenVon: [] },
    ] });
    const eigen = abteilungKonvId("lohn", "Jonas Weber");
    await sSet(CHAT_KONV_KEY(eigen), { messages: [
      { id: "c-2", text: "Frage zur Abrechnung", vonName: "Jonas Weber", vonId: "m3",
        ts: "2026-10-16T08:05:00.000Z", gelesenVon: [] },
    ] });

    const liste = await chatRepository.abteilungPosteingang({ abteilungIds: ["lohn"] });
    const partage = liste.find((f) => f.konvId === geteilt);
    const seul = liste.find((f) => f.konvId === eigen);
    expect(partage, "la boite partagee a disparu de la liste").toBeTruthy();
    expect(partage.namensKonflikt, "la collision est encore subie en silence")
      .toEqual(["Jose Muller", "José Müller"]);
    expect(seul.namensKonflikt, "un homme seul ne porte pas de conflit").toBe(null);
  });

  it("…et `null`, pas `[]` : un zero non mesure n'est pas un zero (n°450)", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: "m3", name: "Jonas Weber" }] });
    const eigen = abteilungKonvId("lohn", "Jonas Weber");
    await sSet(CHAT_KONV_KEY(eigen), { messages: [
      { id: "c-2", text: "x", vonName: "Jonas Weber", vonId: "m3",
        ts: "2026-10-16T08:05:00.000Z", gelesenVon: [] },
    ] });
    const liste = await chatRepository.abteilungPosteingang({ abteilungIds: ["lohn"] });
    expect(liste[0].namensKonflikt).toBe(null);
  });

  it("l'homme lui-meme apprend que sa boite est partagee", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: REGISTRE });
    const meine = await chatRepository.meineAbteilungsFaeden({ name: "Jose Muller", michId: "m2" });
    expect(meine.length).toBeGreaterThan(0);
    for (const f of meine) {
      expect(f.namensKonflikt, `${f.abteilungId} ne dit rien a l'homme`)
        .toEqual(["Jose Muller", "José Müller"]);
    }
  });

  it("…et celui qui est seul n'apprend rien d'inquietant", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: REGISTRE });
    const meine = await chatRepository.meineAbteilungsFaeden({ name: "Jonas Weber", michId: "m3" });
    expect(meine.every((f) => f.namensKonflikt === null)).toBe(true);
  });

  it("un registre illisible ne fait pas pretendre qu'il n'y a pas de conflit", async () => {
    // Rien n'est ecrit sous STAMMDATEN_KEY : la mesure n'a pas eu lieu.
    const meine = await chatRepository.meineAbteilungsFaeden({ name: "Jose Muller", michId: "m2" });
    expect(meine.every((f) => f.namensKonflikt === null)).toBe(true);
  });
});
