// ============================================================
//  12.08 · DÉFAUT n°102 — LE DEVOIR DÉCLARÉ QUE PERSONNE N'ACCOMPLISSAIT.
//
//  S-043 : « Le MA est prévenu de son logement — la notification arrive,
//  avec l'adresse. » Geste joué à l'écran : `+ einquartieren`,
//  FINALTEST-MA-02 sur FINALTEST-UK-01 à partir du 17.08.
//
//      notifications avant le geste   182
//      notifications après le geste   182
//
//  Zéro. Le seul acte qui NOMME une personne ne lui envoyait rien.
//
//  Et la commande §14 portait pourtant, noir sur blanc :
//      meldungen: OHNE("le repository prévient le Mitarbeiter de son logement")
//
//  Ce formulaire existe précisément pour que « rien à faire » se DÉCLARE au
//  lieu de se deviner. Il avait été rempli avec une phrase qui n'était pas
//  vraie. **Une déclaration fausse est pire qu'un oubli : elle rassure le
//  lecteur suivant, qui ne va plus vérifier.** Le trou avait ainsi traversé
//  tout un audit d'architecture sans être vu.
//
//  Ce banc mesure l'ENVOI : destinataire, adresse, période, unicité.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { gesendet.push(n); return n; } },
}));

const { unterkunftRepository, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } = await import("../repository.js");

const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, status: "Aktiv",
  adresse: "Bahnhofstrasse 20, 66111 Saarbruecken", belegungen: [] };

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK, belegungen: [] }] };
  gesendet.length = 0;
});

describe("n°102 · prévenir la personne qu'on loge", () => {
  it("① le cas du défaut : l'avis PART", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    const anMa = gesendet.filter((n) => n.an === "ma:ma-02");
    expect(anMa, "182 avant, 182 après — plus jamais").toHaveLength(1);
  });

  it("② il porte l'ADRESSE — un nom de maison ne loge personne", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    const n = gesendet.find((x) => x.an === "ma:ma-02");
    expect(n.text).toContain("Bahnhofstrasse 20, 66111 Saarbruecken");
    expect(n.text, "et la maison, pour qu'il sache où on l'envoie")
      .toContain("FINALTEST-UK-01");
  });

  it("③ il porte la PÉRIODE — sinon il ne sait pas quand s'y présenter", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17", bis: "2026-09-30" }, "Unterkunft"); await _ukGlockenRuhe();
    const n = gesendet.find((x) => x.an === "ma:ma-02");
    expect(n.text).toContain("17.08.2026 → 30.09.2026");
  });

  it("④ période ouverte : « offen », pas une date inventée", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(gesendet.find((x) => x.an === "ma:ma-02").text).toContain("17.08.2026 → offen");
  });

  it("⑤ l'id est déterministe — rejouer remplace, n'empile pas (règle 19)", async () => {
    const b = await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    const n = gesendet.find((x) => x.an === "ma:ma-02");
    expect(n.id).toBe(`uk-belegt:ma-02:${b.id}`);
  });

  it("⑥ RIEN ne part vers un autre Mitarbeiter — une adresse est personnelle", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    const autres = gesendet.filter((n) => String(n.an).startsWith("ma:") && n.an !== "ma:ma-02");
    expect(autres).toHaveLength(0);
  });

  it("⑦ nom libre sans compte : on n'invente PAS de destinataire…", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: null, name: "Herr Özdemir (Subunternehmer)", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(gesendet.filter((n) => String(n.an).startsWith("ma:")),
      "un texte libre n'a pas de boîte aux lettres").toHaveLength(0);
  });

  it("⑧ …mais le silence ne passe pas pour un envoi", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: null, name: "Herr Özdemir (Subunternehmer)", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
    for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
      const n = gesendet.find((x) => x.an === "dispo:" + drole);
      expect(n, `le profil ${drole} doit l'apprendre`).toBeTruthy();
      expect(n.text).toContain("NICHT benachrichtigt");
      expect(n.text, "avec l'adresse, pour qu'il puisse appeler")
        .toContain("Bahnhofstrasse 20, 66111 Saarbruecken");
    }
  });

  it("⑨ une cloche qui tombe ne fait pas échouer le logement", async () => {
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const echt = notificationsRepository.sende;
    notificationsRepository.sende = async () => { throw new Error("Netz weg"); };
    try {
      const b = await unterkunftRepository.belegen("u1",
        { maId: "ma-02", name: "FINALTEST-MA-02", von: "2026-08-17" }, "Unterkunft"); await _ukGlockenRuhe();
      expect(b.id, "la personne est logée, même sans cloche").toBeTruthy();
      const u = MEM["state:unterkunft"].unterkuenfte[0];
      expect(u.belegungen).toHaveLength(1);
    } finally { notificationsRepository.sende = echt; }
  });
});
