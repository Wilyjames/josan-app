// ============================================================
//  CORRECTIFS VERWALTUNG (11.11.2026) · parcours 046, point 5 — TRANCHÉ
//  (délégation du propriétaire du 10.11, voie la plus prudente) :
//  RENVERSÉ le 11.11 par M1.r29a (P096-03) : le type NON médical est nommé ; le médical reste tu.
//
//  Le parcours a vu deux demandes de types différents donner deux cloches au
//  texte identique. Nommer le type dans `titel`/`text` le mettrait sur
//  l'écran verrouillé du téléphone (push) : un Attest (Art. 9 DSGVO), mais
//  aussi un « Aufenthaltstitel », disent quelque chose de la personne. La
//  règle écrite du n°483 reste donc entière et vaut pour TOUS les types.
//  Ce banc l'épingle, et épingle ce qui permet de distinguer sans rien
//  afficher : deux demandes = deux cloches aux ids distincts (le type est
//  dans l'id, pas dans le texte), et le Verlauf de la Verwaltung nomme
//  chaque type. Dire LAQUELLE à l'homme se fait DANS l'app, après connexion
//  (écran ma-profil — hors de ce dossier, décrit au rapport).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { verwaltungRepository as V } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const MA = "m-probe";

describe("046 · point 5 — la cloche « Dokument angefordert » ne nomme aucun type", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Vera Probe", rolle: "verwaltung" }); });

  it("deux types (un médical, un non médical) : deux cloches distinctes, aucune ne nomme son type", async () => {
    const med = await V.dokumentTypSpeichern({ name: "Probeattest Zeta", kategorie: "medizinisch", pflicht: false });
    const aufenthalt = await V.dokumentTypSpeichern({ name: "Probetitel Omega", kategorie: "sonstiges", pflicht: false });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: med.id, akteur: "Vera Probe" });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: aufenthalt.id, akteur: "Vera Probe" });
    const glocken = ((await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || []).filter((m) => m.an === "ma:" + MA);
    expect(glocken.length, "une cloche par demande").toBe(2);
    expect(new Set(glocken.map((g) => g.id)).size, "deux ids : la seconde n'écrase pas la première").toBe(2);
    for (const g of glocken) {
      expect(g.titel).toBe("Dokument angefordert");
      expect(g.titel + " " + g.text, "l'Attest reste tu (Art. 9)").not.toMatch(/Probeattest|Zeta/);   // P096-03 (r29a, 11.11) : le titre de séjour, lui, est nommé
      expect(g.text).toMatch(/Personalakte hochladen/);
    }
    // La Verwaltung, elle, retrouve chaque demande par son type, au Verlauf.
    const spur = (await verlaufListe()).filter((e) => e.aktion === "dokument_angefordert").map((e) => e.details.typName).sort();
    expect(spur).toEqual(["Probeattest Zeta", "Probetitel Omega"]);
  });

  it("le Hinweis écrit par la Verwaltung voyage tel quel — c'est lui qui distingue, sous sa plume", async () => {
    const t = await V.dokumentTypSpeichern({ name: "Probetitel Omega", kategorie: "sonstiges", pflicht: false });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t.id, akteur: "Vera Probe", notiz: "Bitte die neue Karte hochladen" });
    const g = ((await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || []).find((m) => m.an === "ma:" + MA);
    expect(g.text).toBe("Probetitel Omega — Bitte die neue Karte hochladen");   // P096-03 : le type non médical précède le Hinweis
  });
});
