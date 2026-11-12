// ============================================================
//  S46 — DAS AUTO GEHT, DIE LEITER BLEIBT.
//
//  CE QUI L'A FAIT NAITRE : la mesure a l'ecran du 05.09.2026
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/46.json). Le geste a ete
//  REELLEMENT joue sur P-FZ-HAN-JS-412 : un Ereignis panne a 1 480,00 EUR,
//  puis la suppression du vehicule depuis la Fahrzeugliste. La boite de
//  confirmation a ete lue VERBATIM. Verdict :
//   · VERT — elle nomme sa cible EN CLAIR (« P-FZ-HAN-JS-412 »), jamais un
//     UUID ; c'est la signature d'echec n°1 du scenario, et elle ne tombe pas.
//   · ROUGE — elle n'annonce JAMAIS l'emport avec des chiffres. Elle recitait
//     « Zuordnungen, Ereignisse, Kosten und Versicherungen werden ebenfalls
//     geloescht. » : des categories, aucun compte. Le scenario attend « 1
//     protocole, 2 documents, 1 demande » — celui qui decide doit savoir s'il
//     perd un papier ou quarante AVANT de taper le mot LOESCHEN (n°145 : un
//     geste sans retour dit ce qu'il coute).
//
//  CE QUI EST MESURE ICI, jamais suppose : la fonction pure qui compte, le
//  texte qu'elle produit, et l'INVARIANT qui compte le plus — la boite et la
//  trace lisent la MEME source, donc ce qui est annonce avant est exactement
//  ce qui est emporte apres. Un ecart entre les deux serait un mensonge signe.
//
//  CE QUE CE BANC NE PRETENDAIT PAS, ET QUI A ETE TRANCHE DEPUIS :
//  `fahrzeugAnfragen` ne portait aucun `fahrzeugId` (voir n390) — la « 1
//  demande de vehicule » du tableau d'impact n'etait donc comptable d'aucun
//  vehicule. La question, remontee a le propriétaire le 05.09 au matin, est
//  redescendue le meme jour : la demande peut nommer sa voiture, et celle qui
//  la nomme est comptee (`offeneAnfragen`) puis FERMEE avec le motif
//  « Fahrzeug entfernt » — jamais detruite. Voir le dernier test de ce
//  fichier, resserre, et le banc
//  `agenten-phase2-fuhrpark-s46-die-anfrage-nennt-ihr-fahrzeug`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import {
  FAHRZEUG_KASKADE_ARTEN, fahrzeugKaskadeUmfang, fahrzeugKaskadeZeilen, fahrzeugKaskadeText,
} from "../logic.js";

/** L'etat exact du terrain S46 : le fourgon, son proces-verbal, ses DEUX
 *  papiers au Postfach, sa panne a 1 480,00 EUR — et, a cote, un SECOND
 *  vehicule avec ses propres papiers, qui ne doit jamais entrer dans le
 *  decompte du premier. */
const ETAT = {
  fahrzeuge: [
    { id: "FZ-412", kennzeichen: "P-FZ-HAN-JS-412", typ: "auto", name: "VW Crafter", status: "werkstatt" },
    { id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", name: "P-Ersatzwagen", status: "verfuegbar" },
  ],
  protokolle: [
    { id: "PR-1", fahrzeugId: "FZ-412", art: "uebernahme", datum: "2026-09-01" },
    { id: "PR-9", fahrzeugId: "FZ-88", art: "uebernahme", datum: "2026-09-02" },
  ],
  dokumente: [
    { id: "DO-1", fahrzeugId: "FZ-412", titel: "P-Fahrzeugschein.pdf", dateiId: "f-1" },
    { id: "DO-2", fahrzeugId: "FZ-412", titel: "P-Panne-Armaturenbrett.jpg", dateiId: "f-2" },
  ],
  ereignisse: [
    { id: "ER-1", fahrzeugId: "FZ-412", typ: "panne", datum: "2026-09-21",
      beschreibung: "Kupplung durch, Fahrzeug steht", kosten: 1480 },
  ],
  zuordnungen: [],
  kfzKosten: [],
  versicherungen: [],
  // Le piege du n390 : une Anfrage n'a PAS de fahrzeugId.
  fahrzeugAnfragen: [{ id: "AN-1", maId: "P-MA-BRAUN", maName: "P-MA-BRAUN",
    grund: "Ersatz fuer P-FZ-HAN-JS-412", status: "offen" }],
};

const kopie = () => JSON.parse(JSON.stringify(ETAT));

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, kopie());
});

describe("S46 — la boite de suppression annonce CE QU'ELLE EMPORTE", () => {
  it("compte collection par collection, et ne compte QUE le vehicule vise", () => {
    const u = fahrzeugKaskadeUmfang(kopie(), "FZ-412");
    expect(u.protokolle, "1 proces-verbal accroche au fourgon").toBe(1);
    expect(u.dokumente, "2 papiers au Fahrzeugpostfach").toBe(2);
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    expect(u.ereignisse, "la panne a 1 480,00 EUR ne part plus").toBe(0);
    expect(u.kostenBleiben, "la panne a 1 480,00 EUR reste en Statistik").toBe(1);
    expect(u.zuordnungen).toBe(0);
    expect(u.kfzKosten).toBe(0);
    expect(u.versicherungen).toBe(0);
    // Le voisin garde son proces-verbal : la cascade ne deborde pas.
    expect(fahrzeugKaskadeUmfang(kopie(), "FZ-88").protokolle).toBe(1);
  });

  it("une collection absente de l'etat vaut zero, jamais NaN ni undefined", () => {
    const u = fahrzeugKaskadeUmfang({}, "FZ-412");
    for (const art of FAHRZEUG_KASKADE_ARTEN) expect(u[art.schluessel]).toBe(0);
    expect(fahrzeugKaskadeUmfang(null, "FZ-412").protokolle).toBe(0);
  });

  it("la phrase de la boite porte des CHIFFRES, pas des categories", () => {
    const texte = fahrzeugKaskadeText(fahrzeugKaskadeUmfang(kopie(), "FZ-412"), (s) => s);
    // Le ROUGE mesure le 05.09 : la boite ne disait AUCUN nombre.
    expect(texte, "l'emport doit se lire chiffre").toMatch(/\d/);
    expect(texte).toContain("1 Protokoll");
    expect(texte).toContain("2 Dokumente");
    expect(texte).toContain("1 Kosten-Posten bleibt");  // F1-2
    // Les zeros ne se recitent pas : on n'annonce pas ce qui n'existe pas.
    expect(texte).not.toContain("0 ");
    expect(texte).not.toContain("Versicherung");
  });

  it("singulier et pluriel allemands se distinguent", () => {
    const un = fahrzeugKaskadeText({ dokumente: 1 }, (s) => s);
    const zwei = fahrzeugKaskadeText({ dokumente: 2 }, (s) => s);
    expect(un).toContain("1 Dokument");
    expect(un).not.toContain("1 Dokumente");
    expect(zwei).toContain("2 Dokumente");
  });

  it("quand rien ne pend au vehicule, la boite le DIT au lieu de menacer dans le vide", () => {
    // Le « Rendu » du scenario : la photo de panne est effacee AVANT la
    // cascade, « pour verifier que la cascade sait aussi ne rien trouver ».
    const u = fahrzeugKaskadeUmfang(kopie(), "FZ-UNBEKANNT");
    expect(fahrzeugKaskadeZeilen(u)).toEqual([]);
    const texte = fahrzeugKaskadeText(u, (s) => s);
    expect(texte).toBe("Es hängt nichts weiter an diesem Fahrzeug.");
    expect(texte).not.toMatch(/\d/);
  });

  it("l'ordre de lecture suit le tableau d'impact : protocoles, puis documents", () => {
    const zeilen = fahrzeugKaskadeZeilen(fahrzeugKaskadeUmfang(kopie(), "FZ-412"));
    expect(zeilen.map((z) => z.schluessel)).toEqual(["protokolle", "dokumente"]);  // F1-2 : la panne chiffree reste
  });

  it("le texte passe par le traducteur injecte — il n'est jamais code en dur", () => {
    const texte = fahrzeugKaskadeText({ protokolle: 1 }, (s) => "[" + s + "]");
    expect(texte).toBe("[Mit gelöscht werden:] 1 [Protokoll].");
  });
});

describe("S46 — annonce et trace ne peuvent plus se contredire", () => {
  it("ce que la boite annonce AVANT est exactement ce que le Verlauf compte APRES", async () => {
    // Ce que l'homme lit avant de taper LOESCHEN.
    const angekuendigt = fahrzeugKaskadeUmfang(kopie(), "FZ-412");

    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });

    const log = await verlaufListe();
    const zeile = log.find((l) => l.aktion === "fahrzeug_geloescht");
    expect(zeile, "la suppression laisse sa ligne (n°158)").toBeTruthy();
    const g = (zeile.details || {}).geloescht || {};
    for (const art of FAHRZEUG_KASKADE_ARTEN)
      expect(g[art.schluessel], `${art.schluessel} : annonce et trace divergent`)
        .toBe(angekuendigt[art.schluessel]);
    expect(g.fahrzeuge).toBe(1);
    // n°129 : la suppression NOMME son objet ET son auteur.
    expect(g.kennzeichen).toBe("P-FZ-HAN-JS-412");
    expect(zeile.akteur).toBe("le propriétaire");
  });

  it("la cible reste nommee en clair, jamais un UUID (le VERT mesure a l'ecran tient)", async () => {
    await fuhrparkRepository.loeschen("FZ-412", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    const zeile = (await verlaufListe()).find((l) => l.aktion === "fahrzeug_geloescht");
    expect(zeile.vorher).toBe("P-FZ-HAN-JS-412");
  });

  it("un id inconnu n'annonce rien et ne touche rien", async () => {
    const r = await fuhrparkRepository.loeschen("FZ-NICHT-DA", "le propriétaire", { grund: "Banc: geprüfte Löschung" });
    expect(r.geloescht).toBe(false);
    expect(fahrzeugKaskadeZeilen(fahrzeugKaskadeUmfang(kopie(), "FZ-NICHT-DA"))).toEqual([]);
  });

  // RESSERRE LE 05.09.2026 — LA QUESTION DE FOND EST REVENUE TRANCHEE. Ce banc
  // figeait un EMPECHEMENT (« une Anfrage n'a pas de fahrzeugId ») en disant
  // lui-meme que la question etait remontee a le propriétaire. Elle est redescendue :
  // voie (a) du rendu 46.fix.json — une demande peut NOMMER son vehicule ;
  // celle qui le nomme est comptee dans la boite et FERMEE a la suppression.
  // La clause defendue ici ne se desarme pas, elle se durcit :
  //  · la demande GENERALE (sans fahrzeugId) reste comptee par AUCUN vehicule
  //    — c'est ce que le n390 protege, et c'est toute la distinction du champ ;
  //  · `fahrzeugAnfragen` reste HORS de FAHRZEUG_KASKADE_ARTEN, qui enumere ce
  //    qui est DETRUIT : une demande d'homme est fermee, jamais effacee
  //    (n°168/n°430, et le scenario S46 lui-meme : « fermees avec motif, pas
  //    effacees »). Elle est donc comptee A PART, sous `offeneAnfragen`.
  // Le geste neuf est mesure en entier par le banc voisin
  // `agenten-phase2-fuhrpark-s46-die-anfrage-nennt-ihr-fahrzeug`.
  it("la demande GENERALE n'est comptee par aucun vehicule, et aucune demande n'est DETRUITE", () => {
    const u = fahrzeugKaskadeUmfang(kopie(), "FZ-412");
    expect(u.fahrzeugAnfragen, "l'ancienne cle n'existe toujours pas").toBeUndefined();
    expect(u.offeneAnfragen, "la demande sans fahrzeugId ne compte pour aucun vehicule").toBe(0);
    expect(FAHRZEUG_KASKADE_ARTEN.map((a) => a.schluessel)).not.toContain("fahrzeugAnfragen");
  });
});
