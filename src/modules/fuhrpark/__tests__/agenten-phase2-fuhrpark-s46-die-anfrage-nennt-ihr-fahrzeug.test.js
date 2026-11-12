// ============================================================
//  S46 — « DAS AUTO GEHT, DIE LEITER BLEIBT », LE RÉSIDU RENDU LE MATIN :
//  LA « 1 DEMANDE DE VÉHICULE » N'ÉTAIT RATTACHABLE À AUCUN VÉHICULE.
//
//  LE TERRAIN : « Mer. 23.09, 10:15 — le propriétaire supprime P-FZ-HAN-JS-412. La
//  boîte NOMME sa cible en clair et annonce CE QUE LA SUPPRESSION EMPORTE :
//  1 protocole, 2 documents, 1 DEMANDE DE VÉHICULE OUVERTE. » Puis : « la
//  cascade tourne : protocoles, documents et `fahrzeugAnfragen` du véhicule
//  partent avec lui, AUCUN ORPHELIN. » Signature d'échec : « `protokolle`,
//  `dokumente` ou `fahrzeugAnfragen` restent orphelins ».
//
//  CE QUI EMPÊCHAIT (46.fix.json, `offen` ①, question laissée à le propriétaire) :
//  une Fahrzeug-Anfrage s'écrivait `{ id, maId, maName, grund, status,
//  createdAt }` — ZÉRO `fahrzeugId`. C'était la demande d'UN véhicule en
//  général, jamais d'un véhicule donné : la boîte annonçait 2 postes sur 3 et
//  ne pouvait pas annoncer le troisième sans mentir. Deux voies étaient
//  offertes ; c'est la (a) — « ajouter un `fahrzeugId` OPTIONNEL quand la
//  demande vise un véhicule précis, et alors la compter et la fermer ».
//
//  CE QUE LA MAISON A TRANCHÉ SUR LA FORME, ET QUI SE MESURE ICI : la demande
//  n'est PAS détruite. Doctrine n°168/n°430, que ce dépôt cite lui-même dans
//  `mitarbeiterEntfernt` — « on n'efface pas les faits, on les FERME et on les
//  NOMME » — et que le scénario S46 écrit noir sur blanc pour l'autre demande
//  de la même journée : « Les demandes ouvertes liées au véhicule sont
//  FERMÉES AVEC MOTIF, PAS EFFACÉES ». Elle est donc close avec « Fahrzeug
//  entfernt », son lien mort est coupé (aucun orphelin), son auteur est
//  prévenu, et la boîte l'annonce dans SA propre phrase — jamais dans
//  « Mit gelöscht werden … », qui promettrait une destruction qui n'a pas lieu.
//
//  LA DEMANDE GÉNÉRALE, elle, ne bouge pas d'un cheveu : c'est exactement ce
//  que le banc n°390 protège, et c'est toute la distinction que ce champ crée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY, FZ_ANFRAGE_FAHRZEUG_ENTFERNT } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  FAHRZEUG_KASKADE_ARTEN, fahrzeugKaskadeUmfang, fahrzeugKaskadeZeilen, fahrzeugKaskadeText,
  offeneFahrzeugAnfragen,
} from "../logic.js";

/** Le sol exact de S46 : le fourgon, son PV, ses deux papiers, sa panne. */
const ETAT = {
  fahrzeuge: [
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "VW Crafter", status: "werkstatt" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", name: "P-Ersatzwagen", status: "verfuegbar" },
  ],
  protokolle: [{ id: "PR-1", fahrzeugId: "FZ-412", art: "uebernahme", datum: "2026-09-01" }],
  dokumente: [
    { id: "DO-1", fahrzeugId: "FZ-412", titel: "P-Fahrzeugschein.pdf", dateiId: "f-1" },
    { id: "DO-2", fahrzeugId: "FZ-412", titel: "P-Panne-Armaturenbrett.jpg", dateiId: "f-2" },
  ],
  ereignisse: [{ id: "ER-1", fahrzeugId: "FZ-412", typ: "panne", datum: "2026-09-21", kosten: 1480 }],
  zuordnungen: [], kfzKosten: [], versicherungen: [], einstellungen: {}, fuehrerscheine: {},
  fahrzeugAnfragen: [],
};
const kopie = () => JSON.parse(JSON.stringify(ETAT));
const uebersicht = () => fuhrparkRepository.uebersicht();

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, kopie());
});

describe("S46 · LA DEMANDE PEUT ENFIN NOMMER SA VOITURE", () => {
  it("① `fahrzeugId` optionnel : la demande VISÉE le porte, la demande générale non", async () => {
    const gezielt = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-MA-BRAUN", maName: "P-Kai Braun", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const allgemein = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-MA-2", maName: "P-Zwei", grund: "Brauche ein Auto für Montag" });
    expect(gezielt.fahrzeugId).toBe("FZ-412");
    expect(gezielt.kennzeichen, "et le Kennzeichen se lit sans relire le parc").toBe("P-FZ-HAN-JS-412");
    expect(allgemein.fahrzeugId, "la demande d'UN véhicule en général reste sans lien").toBe(null);
    expect(allgemein.kennzeichen).toBe(null);
  });

  it("② un id inconnu du parc n'accroche pas la demande à un fantôme — et ne la perd pas", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "P-MA-3", maName: "P-Drei", grund: "Irgendein Auto", fahrzeugId: "FZ-GIBTS-NICHT" });
    expect(a.fahrzeugId, "aucun lien mort").toBe(null);
    expect((await uebersicht()).fahrzeugAnfragen, "mais le cri de l'homme est enregistré").toHaveLength(1);
  });

  it("③ le véhicule visé se relit au Verlauf (sinon on ne saurait pas POURQUOI elle a été fermée)", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN", maName: "P-Kai Braun",
      grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const zeile = (await verlaufListe()).find((l) => l.aktion === "fahrzeug_anfrage_gestellt");
    expect(zeile.details.kennzeichen).toBe("P-FZ-HAN-JS-412");
    expect(zeile.details.fahrzeugId).toBe("FZ-412");
  });
});

describe("S46 · LA BOÎTE ANNONCE LA DEMANDE — dans SA phrase, jamais dans celle des suppressions", () => {
  it("④ « 1 protocole, 2 documents, 1 demande » : les TROIS postes du tableau d'impact", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN", maName: "P-Kai Braun",
      grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const S = await uebersicht();
    const u = fahrzeugKaskadeUmfang(S, "FZ-412");
    expect(u.protokolle).toBe(1);
    expect(u.dokumente).toBe(2);
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    expect(u.ereignisse).toBe(0);
    expect(u.kostenBleiben).toBe(1);
    expect(u.offeneAnfragen, "LE TROISIÈME POSTE, qui manquait").toBe(1);
    const texte = fahrzeugKaskadeText(u, (s) => s);
    expect(texte).toContain("Mit gelöscht werden: 1 Protokoll und 2 Dokumente.");
    expect(texte).toContain("1 Kosten-Posten bleibt in der Statistik; das Fahrzeug wird archiviert.");
    expect(texte).toContain("1 offene Fahrzeug-Anfrage");
    expect(texte, "et la boîte dit ce qui lui arrive VRAIMENT")
      .toContain("wird mit dem Grund „Fahrzeug entfernt“ geschlossen.");
  });

  it("⑤ la demande n'est PAS un poste de « Mit gelöscht werden » — elle n'est pas détruite", () => {
    expect(FAHRZEUG_KASKADE_ARTEN.map((a) => a.schluessel), "n°390 : l'énumération des DÉTRUITS")
      .not.toContain("fahrzeugAnfragen");
    const zeilen = fahrzeugKaskadeZeilen({ protokolle: 1, offeneAnfragen: 3 });
    expect(zeilen.map((z) => z.schluessel), "elle ne s'y glisse pas non plus").toEqual(["protokolle"]);
  });

  it("⑥ une demande DÉJÀ close, ou visant une AUTRE voiture, n'entre pas dans le compte", async () => {
    const S = kopie();
    S.fahrzeugAnfragen = [
      { id: "AN-ZU", maId: "m1", fahrzeugId: "FZ-412", status: "erledigt", grund: "alt" },
      { id: "AN-NACHBAR", maId: "m2", fahrzeugId: "FZ-88", status: "offen", grund: "voisin" },
      { id: "AN-FREI", maId: "m3", status: "offen", grund: "irgendeins" },
    ];
    expect(fahrzeugKaskadeUmfang(S, "FZ-412").offeneAnfragen).toBe(0);
    expect(offeneFahrzeugAnfragen(S, "FZ-88").map((a) => a.id)).toEqual(["AN-NACHBAR"]);
  });

  it("⑦ quand SEULE une demande pend au véhicule, la boîte ne parle plus de suppression", () => {
    const texte = fahrzeugKaskadeText({ offeneAnfragen: 2 }, (s) => s);
    expect(texte).toContain("Es wird nichts weiter gelöscht.");
    expect(texte).toContain("2 offene Fahrzeug-Anfragen");
    expect(texte, "on n'annonce pas un emport qui n'existe pas").not.toContain("Mit gelöscht werden");
  });

  it("⑧ et quand RIEN ne pend, la phrase d'origine ne bouge pas d'un caractère", () => {
    expect(fahrzeugKaskadeText(fahrzeugKaskadeUmfang(kopie(), "FZ-UNBEKANNT"), (s) => s))
      .toBe("Es hängt nichts weiter an diesem Fahrzeug.");
  });
});

describe("S46 · LA CASCADE — fermée et nommée, jamais orpheline", () => {
  it("⑨ LE CŒUR : la suppression ferme la demande visée, avec son motif, et coupe le lien mort", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN",
      maName: "P-Kai Braun", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const u = await uebersicht();
    const nach = u.fahrzeugAnfragen.find((x) => x.id === a.id);
    expect(nach, "la demande EXISTE encore — on ne détruit pas le cri d'un homme").toBeTruthy();
    expect(nach.status).toBe("erledigt");
    expect(nach.antwort).toBe(FZ_ANFRAGE_FAHRZEUG_ENTFERNT);
    expect(nach.fahrzeugId, "AUCUN ORPHELIN : plus rien ne pointe vers la voiture morte").toBe(null);
    expect(nach.kennzeichen, "mais on sait toujours de laquelle il s'agissait").toBe("P-FZ-HAN-JS-412");
    expect(u.fahrzeuge.some((f) => f.id === "FZ-412"), "le véhicule, lui, est parti").toBe(false);
  });

  it("⑩ la demande GÉNÉRALE et celle du VOISIN traversent la cascade intactes (n°390)", async () => {
    const frei = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-2",
      maName: "P-Zwei", grund: "Brauche ein Auto für Montag" });
    const nachbar = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-3",
      maName: "P-Drei", grund: "Für den Ersatzwagen", fahrzeugId: "FZ-88" });
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const A = (await uebersicht()).fahrzeugAnfragen;
    expect(A.find((x) => x.id === frei.id).status).toBe("offen");
    expect(A.find((x) => x.id === nachbar.id).status).toBe("offen");
    expect(A.find((x) => x.id === nachbar.id).fahrzeugId).toBe("FZ-88");
  });

  it("⑪ la fermeture laisse sa ligne, et elle SIGNE (n°158 / n°129)", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN", maName: "P-Kai Braun",
      grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const log = await verlaufListe();
    const zu = log.find((l) => l.aktion === "fahrzeug_anfrage_erledigt");
    expect(zu, "clore la demande d'un homme est une décision : elle se relit").toBeTruthy();
    expect(zu.vorher).toBe("offen");
    expect(zu.nachher).toBe("erledigt");
    expect(zu.grund).toBe(FZ_ANFRAGE_FAHRZEUG_ENTFERNT);
    expect(zu.details.kennzeichen).toBe("P-FZ-HAN-JS-412");
    expect(zu.akteur, "et l'auteur de la suppression signe aussi la fermeture").toBe("le propriétaire");
  });

  it("⑫ l'homme est PRÉVENU — il n'attend pas une réponse qui ne viendra jamais", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN", maName: "P-Kai Braun",
      grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const beimMa = await notificationsRepository.list({ art: "ma", id: "P-MA-BRAUN" });
    const n = beimMa.filter((x) => x.typ === "fz_anfrage" && /beantwortet/i.test(x.titel || ""));
    expect(n, "1 réponse, et une seule").toHaveLength(1);
    expect(n[0].text).toContain("P-FZ-HAN-JS-412");
    expect(n[0].text).toContain(FZ_ANFRAGE_FAHRZEUG_ENTFERNT);
  });

  it("⑬ ANNONCE ET TRACE NE SE CONTREDISENT PAS, sur le poste neuf non plus", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN", maName: "P-Kai Braun",
      grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    const angekuendigt = fahrzeugKaskadeUmfang(await uebersicht(), "FZ-412");
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const g = ((await verlaufListe()).find((l) => l.aktion === "fahrzeug_geloescht").details || {}).geloescht;
    for (const art of FAHRZEUG_KASKADE_ARTEN)
      expect(g[art.schluessel], art.schluessel).toBe(angekuendigt[art.schluessel]);
    expect(g.offeneAnfragen, "ce qui est annoncé est ce qui est fait").toBe(angekuendigt.offeneAnfragen);
    expect(g.offeneAnfragen).toBe(1);
  });

  it("⑭ BORD ① DU SCÉNARIO — double clic sur « löschen » : une seule cascade, pas deux", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "P-MA-BRAUN",
      maName: "P-Kai Braun", grund: "Ersatz für den Crafter", fahrzeugId: "FZ-412" });
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const zweite = await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    expect(zweite.geloescht, "le second clic ne trouve plus rien à supprimer").toBe(false);
    const zeilen = (await verlaufListe()).filter((l) => l.aktion === "fahrzeug_anfrage_erledigt");
    expect(zeilen, "et il ne re-ferme pas une demande déjà close").toHaveLength(1);
    expect((await uebersicht()).fahrzeugAnfragen.find((x) => x.id === a.id).status).toBe("erledigt");
  });
});
