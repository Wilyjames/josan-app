// ============================================================
//  12.08 · DÉFAUT n°109 — LA LISTE EXPORTÉE QUE PERSONNE N'A RELUE.
//
//  Trouvé en jouant S-057, mais à un pas de côté de ce que le plan de test
//  cherchait. 150-SCENARIOS met `TL` dans la colonne profils de S-057 ; j'ai
//  d'abord cru que l'escalade J+14 devait aller au Teamleiter. Le Wortlaut
//  dit le contraire — « rappels après délai, PAS de blocage automatique ; LE
//  GESTIONNAIRE décide au cas par cas » — donc l'escalade vers
//  `dispo:kraftstoff` est juste, et j'ai failli écrire un faux défaut.
//
//  Le Teamleiter était bien absent, mais ailleurs. Wortlaut §1, mot pour mot :
//      « Ce montant est überwacht par le geschäftfürung , LE CHEF D EQUIPE
//        et le statistiquer. »
//  Trois surveillants nommés. La liste en portait deux.
//
//  ① L'ÉCRAN LE PROMETTAIT : « bitte unten begründen (für TEAMLEITUNG/GF/
//     Administrator sichtbar) ». On disait au gestionnaire que la Teamleitung
//     verrait son écart. Elle ne recevait rien.
//  ② Le n°53 avait déjà corrigé ce genre de trou ICI MÊME et exporté cette
//     liste pour qu'elle soit relisable. On l'a rendue lisible — et on ne
//     l'a pas relue.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { gesendet.push(n); return n; },
    sendeAlle: async (l) => { gesendet.push(...l); return l; } },
}));

const { kraftstoffRepository, KRAFTSTOFF_FREIGABE_UEBERWACHUNG } = await import("../repository.js");

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:fuelreq"] = {
    anfragen: [{ id: "a1", status: "eingereicht", maId: "ma-05",
      name: "FINALTEST-MA-05", betragVorschlag: 100 }],
    transaktionen: [], belege: [], bewegungen: [], konten: {},
    chats: [], rueckzahlungen: [], lohnabzuege: [],
  };
  gesendet.length = 0;
});

const ueberwachung = () => gesendet.filter((n) => n.typ === "kraftstoff_freigabe");

describe("n°109 · les trois surveillants du Wortlaut, pas deux", () => {
  it("① la liste porte les TROIS que le Wortlaut nomme", () => {
    expect(KRAFTSTOFF_FREIGABE_UEBERWACHUNG)
      .toEqual(["chefin", "teamleiter", "statistiker"]);
  });

  it("② le cas du défaut : le Teamleiter apprend la Freigabe", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 100,
      notiz: "Vorschlag bestätigt", bearbeiter: "Kraftstoff" });
    expect(ueberwachung().map((n) => n.an))
      .toEqual(["dispo:chefin", "dispo:teamleiter", "dispo:statistiker"]);
  });

  it("③ l'avis porte les DEUX montants — c'est ce qu'ils surveillent", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 70,
      notiz: "Standardroute", bearbeiter: "Kraftstoff" });
    const tl = ueberwachung().find((n) => n.an === "dispo:teamleiter");
    expect(tl.text).toContain("100,00");   // proposé
    expect(tl.text).toContain("70,00");    // accordé
    expect(tl.titel).toBe("Kraftstoff-Freigabe: 70,00 €");
  });

  it("④ routage STRICT — aucune diffusion générale", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 100,
      notiz: "ok", bearbeiter: "Kraftstoff" });
    const autres = ueberwachung().filter((n) =>
      !["dispo:chefin", "dispo:teamleiter", "dispo:statistiker"].includes(n.an));
    expect(autres, "ni le Fuhrpark, ni la Verwaltung, ni personne d'autre").toHaveLength(0);
    expect(ueberwachung().some((n) => String(n.an).startsWith("ma:")),
      "et surtout pas les collègues du Mitarbeiter").toBe(false);
  });

  it("⑤ la surveillance ne remplace pas l'avis au Mitarbeiter", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 70,
      notiz: "Standardroute", bearbeiter: "Kraftstoff" });
    const auMa = gesendet.find((n) => n.an === "ma:ma-05"
      && n.typ === "kraftstoff_anfrage_angenommen");
    expect(auMa, "n°108 : il garde son écart et son motif").toBeTruthy();
    expect(auMa.text).toContain("Standardroute");
  });
});
