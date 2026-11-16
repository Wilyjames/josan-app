// ============================================================
//  CORRECTEUR · 04.09.2026 · scénarios terrain · S68
//  « Das Datencenter prüft ein Dokument, das ablaufen wird »
//
//  CE QUE LE MESUREUR A LU À L'ÉCRAN (rendu S68, ROUGE, ecran_manquant) :
//    « Le cycle de statut DokumentPrüfung (neu → in_bearbeitung →
//      bearbeitet, note "Verlängerung angefordert", envoi de demande) est
//      ABSENT à l'écran Datencenter : aucun bouton de statut ni champ de
//      note trouvé. »
//
//  CE QUI ÉTAIT VRAI, CE QUI NE L'ÉTAIT PAS — les deux se mesurent ici.
//
//  FAUX : « aucun bouton de statut », et « aucun fichier DokumentPruefung.jsx ».
//    Le cycle EXISTE depuis longtemps : c'est le `<select>` de la colonne
//    « Stand » du Datencenter (DatencenterView.jsx), qui écrit par
//    `datencenterRepository.bearbStatusSetzen`. Il était invisible ce soir-là
//    parce que la base venait d'être remise à zéro : ZÉRO document, donc pas
//    de tableau, donc pas de `<select>`. Et le fichier existe — dans
//    `modules/datencenter/components/`, pas dans `modules/dateien/components/`
//    où le rendu l'a cherché. Le premier `it` de ce banc plante un document
//    et REJOUE les trois transitions du récit : c'est la mesure de ce que le
//    mesureur n'a pas pu voir faute de sol.
//
//  VRAI, et c'est le cœur de S68 : deux gestes du récit n'existaient nulle
//  part — ni écran, ni porte, ni magasin :
//    ① LA NOTE (« Verlängerung angefordert ») : `statusSetzen` enregistrait
//      {status, ts, bearbeiter} et RIEN d'autre. Le contrôleur pouvait poser
//      « in Bearbeitung » sans jamais dire pourquoi — le collègue du lendemain
//      voyait un état orange sans raison et redemandait la même pièce.
//    ② LA DEMANDE au porteur : le centre CONSTATAIT l'échéance (§12.2
//      `abgelaufen`, Q28 du 03.09) et n'avait aucun moyen de la DIRE à l'homme
//      concerné. C'est l'accident que S68 raconte : le permis expire, la
//      Zuordnung du lendemain est refusée, et personne n'avait rien demandé.
//
//  PORTES RÉELLES MESURÉES, sur le magasin en mémoire (MEM/DEMO), aucune
//  fonction mockée : `dateienRepository.statusSetzen`,
//  `datencenterRepository.bearbStatusSetzen` / `.unterlageAnfordern`,
//  `logic.bearbNotizVon` / `.wendeOverlayAn`, et le contrat du composant
//  `DokumentPruefDialog.traegerVon`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { datencenterRepository } from "../repository.js";
import { dateienRepository, DATEIEN_STATUS_KEY } from "../../dateien/repository.js";
import { bearbNotizVon, bearbStatusVon, wendeOverlayAn, traegerVon } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { darfSchreiben } from "../../../lib/roles.js";

// Le permis d'Ionuț, tel que le centre le voit (`sammleDokumente`, § 6 :
// une pièce du personnel porte `herkunft.view === "stamm"` et l'id de l'homme).
// Préfixe P-KETTE : jamais un des 66 Mitarbeiter réels dans un banc.
const PERMIS = {
  id: "md:p-kette-fs-1", dateiId: "file-p-kette-fs-1",
  name: "Führerschein Klasse B", kategorie: "ma_dokument",
  bezug: "P-KETTE Ionut", datum: "2021-10-05", wer: "",
  gueltigBis: "2026-10-05", startStatus: "neu",
  herkunft: { view: "stamm", id: "p-kette-ionut" },
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("S68 · le cycle de statut du Datencenter — ce qui existait déjà", () => {
  it("neu → in_bearbeitung → bearbeitet : les trois transitions du récit passent par la porte du centre et se lisent sur la pièce", async () => {
    // Le mesureur n'a rien vu parce qu'il n'y avait AUCUN document : la
    // colonne « Stand » n'existe qu'avec une ligne. On pose la ligne.
    expect(bearbStatusVon(PERMIS, await datencenterRepository.bearbStatusList()),
      "sans suivi saisi, la pièce vaut son statut de source").toBe("neu");

    await datencenterRepository.bearbStatusSetzen(PERMIS.id, "in_bearbeitung", "Meike Sander", "verwaltung");
    expect(bearbStatusVon(PERMIS, await datencenterRepository.bearbStatusList())).toBe("in_bearbeitung");

    await datencenterRepository.bearbStatusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung");
    expect(bearbStatusVon(PERMIS, await datencenterRepository.bearbStatusList())).toBe("bearbeitet");

    // « 3 transitions datées » (tableau d'impact S68, ligne Datencenter).
    // `verlaufListe` rend le plus RÉCENT d'abord — on relit dans l'ordre où
    // les gestes ont été faits.
    const spuren = (await verlaufListe("dateien")).filter((e) => e && e.ref === PERMIS.id).reverse();
    expect(spuren.map((e) => e.nachher)).toEqual(["in_bearbeitung", "bearbeitet"]);
    expect(spuren.every((e) => e.akteur === "Meike Sander"),
      "n°158 : aucune de ces décisions n'est muette").toBe(true);
  });
});

describe("S68 ① · la NOTE du contrôleur — ce qui manquait", () => {
  it("« Verlängerung angefordert » s'écrit avec le statut, se relit sur la pièce et entre au Verlauf", async () => {
    await datencenterRepository.bearbStatusSetzen(
      PERMIS.id, "in_bearbeitung", "Meike Sander", "verwaltung", "Verlängerung angefordert");

    const overlay = await datencenterRepository.bearbStatusList();
    expect(bearbNotizVon(PERMIS, overlay)).toBe("Verlängerung angefordert");

    // L'écran lit la note par le MÊME chemin que le statut : sans cela, le
    // contrôleur l'écrit et personne ne la relit jamais.
    const [surEcran] = wendeOverlayAn([PERMIS], {}, { statusOverlay: overlay });
    expect(surEcran.bearbStatus).toBe("in_bearbeitung");
    expect(surEcran.bearbNotiz).toBe("Verlängerung angefordert");

    const [spur] = (await verlaufListe("dateien")).filter((e) => e && e.ref === PERMIS.id);
    expect(spur.details.notiz, "le pourquoi accompagne le quoi jusqu'au journal")
      .toBe("Verlängerung angefordert");
  });

  it("un appelant MUET (le <select> de la colonne, un Wächter, une cascade) n'efface pas la note de quelqu'un", async () => {
    await datencenterRepository.bearbStatusSetzen(
      PERMIS.id, "in_bearbeitung", "Meike Sander", "verwaltung", "Verlängerung angefordert");
    // Le `<select>` de la colonne « Stand » appelle à TROIS arguments : il ne
    // se prononce pas sur la note. S'il l'effaçait, un clic distrait détruirait
    // en silence le seul mot qui explique l'état de la pièce.
    await datencenterRepository.bearbStatusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung");

    const overlay = await datencenterRepository.bearbStatusList();
    expect(bearbStatusVon(PERMIS, overlay)).toBe("bearbeitet");
    expect(bearbNotizVon(PERMIS, overlay),
      "la note survit à un changement de statut qui ne se prononce pas sur elle")
      .toBe("Verlängerung angefordert");

    // …et la chaîne VIDE, elle, la retire : dire « plus de raison » est un
    // geste, ne rien dire n'en est pas un.
    await datencenterRepository.bearbStatusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung", "");
    expect(bearbNotizVon(PERMIS, await datencenterRepository.bearbStatusList())).toBe("");
  });

  it("Q20 tient toujours : reposer statut ET note à l'identique n'écrit aucune ligne, changer la seule note en écrit une", async () => {
    await dateienRepository.statusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung", "geprüft");
    await dateienRepository.statusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung", "geprüft");
    expect((await verlaufListe("dateien")).filter((e) => e && e.ref === PERMIS.id).length,
      "double-clic / F5 : un no-op ne décide rien").toBe(1);

    // Mais « bearbeitet · rien » devenu « bearbeitet · Verlängerung
    // angefordert » n'est pas le même fait pour celui qui lira demain.
    await dateienRepository.statusSetzen(PERMIS.id, "bearbeitet", "Meike Sander", "verwaltung", "Verlängerung angefordert");
    const spuren = (await verlaufListe("dateien")).filter((e) => e && e.ref === PERMIS.id).reverse();
    expect(spuren.length).toBe(2);
    expect(spuren[1].details.notiz).toBe("Verlängerung angefordert");
  });
});

describe("S68 ② · la DEMANDE au porteur de la pièce — ce qui manquait", () => {
  it("la cloche part chez l'homme, en wichtig, vers SA Personalakte, et la demande entre au Verlauf", async () => {
    const r = await datencenterRepository.unterlageAnfordern(PERMIS, {
      akteur: "Meike Sander", drole: "verwaltung", notiz: "Verlängerung angefordert" });
    expect(r && r.angefordert).toBe(true);
    expect(r.an).toBe("p-kette-ionut");

    const bei = await notificationsRepository.list({ art: "ma", id: "p-kette-ionut" });
    const m = bei.find((x) => x && x.typ === "unterlage_angefordert");
    expect(m, "sans cloche, l'homme ne sait pas qu'on lui demande sa pièce").toBeTruthy();
    expect(m.prioritaet, "un permis qui expire n'est pas une information de confort").toBe("wichtig");
    expect(m.an).toBe("ma:p-kette-ionut");
    // Le texte part en ALLEMAND de source et se compose par tt() à la lecture,
    // chez le lecteur, dans SA langue (S68 : la demande arrive à Ionuț en `ro`).
    // On n'écrit jamais du roumain figé dans un magasin.
    expect(m.text).toContain("Führerschein Klasse B");
    expect(m.text).toContain("gültig bis 05.10.2026");   // 11.11 : la date se lit JJ.MM.AAAA (l'ISO brut du magasin partait au téléphone) — même exigence, plus stricte
    expect(m.text).toContain("Verlängerung angefordert");
    expect(m.ziel && m.ziel.tab, "elle ouvre SA Personalakte, pas un écran du bureau").toBe("profil");

    const [spur] = (await verlaufListe("dateien"))
      .filter((e) => e && e.aktion === "unterlage_angefordert");
    expect(spur.akteur).toBe("Meike Sander");
    expect(spur.ref).toBe(PERMIS.id);
    expect(spur.details.mitarbeiterId).toBe("p-kette-ionut");
  });

  it("bord ① de S68 — réclamer deux fois la même pièce ne fait pas deux cloches", async () => {
    await datencenterRepository.unterlageAnfordern(PERMIS,
      { akteur: "Meike Sander", drole: "verwaltung", notiz: "Verlängerung angefordert" });
    await datencenterRepository.unterlageAnfordern(PERMIS,
      { akteur: "Meike Sander", drole: "verwaltung", notiz: "Verlängerung angefordert" });

    const bei = await notificationsRepository.list({ art: "ma", id: "p-kette-ionut" });
    expect(bei.filter((x) => x && x.typ === "unterlage_angefordert").length,
      "id déterministe : la seconde émission identique rend l'entrée d'origine").toBe(1);
  });

  it("un profil hors du domaine « dateien » ne réclame rien — refus silencieux, aucune cloche", async () => {
    expect(darfSchreiben("dateien", "material"),
      "prémisse : material n'est pas dans SCHREIB_BEREICHE.dateien").toBe(false);

    const r = await datencenterRepository.unterlageAnfordern(PERMIS,
      { akteur: "Max Material", drole: "material" });
    expect(r).toBeNull();
    const bei = await notificationsRepository.list({ art: "ma", id: "p-kette-ionut" });
    expect(bei.filter((x) => x && x.typ === "unterlage_angefordert").length).toBe(0);
  });

  it("une pièce que personne ne porte ne se réclame à personne — plutôt un refus qu'une cloche livrée à personne", async () => {
    // Un Tankbeleg, une photo de chantier : `herkunft.view` n'est pas "stamm".
    const tankbeleg = { id: "tankbeleg:p-kette-1", name: "Tankbeleg Aral",
      kategorie: "tankbeleg", herkunft: { view: "kraft", id: "p-kette-1" } };
    expect(traegerVon(tankbeleg),
      "le contrat de l'écran : sans porteur, le bouton n'existe pas").toBeNull();
    expect(traegerVon(PERMIS)).toBe("p-kette-ionut");

    const r = await datencenterRepository.unterlageAnfordern(tankbeleg,
      { akteur: "Meike Sander", drole: "verwaltung" });
    expect(r).toBeNull();
    expect((await verlaufListe("dateien"))
      .filter((e) => e && e.aktion === "unterlage_angefordert").length).toBe(0);
  });
});

describe("S68 · le sol reste ce qu'il était", () => {
  it("ni la note ni la demande ne touchent le fichier, sa source ou la couche document du centre", async () => {
    await datencenterRepository.bearbStatusSetzen(
      PERMIS.id, "in_bearbeitung", "Meike Sander", "verwaltung", "Verlängerung angefordert");
    await datencenterRepository.unterlageAnfordern(PERMIS,
      { akteur: "Meike Sander", drole: "verwaltung", notiz: "Verlängerung angefordert" });

    // Le suivi vit dans SON sidecar, et lui seul a bougé.
    const suivi = await sGet(DATEIEN_STATUS_KEY, {});
    expect(Object.keys(suivi)).toEqual([PERMIS.id]);
    // La couche document du centre (renommages, corbeille) n'a rien reçu :
    // prüfen n'est pas bearbeiten.
    const einst = await datencenterRepository.einstellungen();
    expect(einst.dokumente || {}).toEqual({});
  });
});
