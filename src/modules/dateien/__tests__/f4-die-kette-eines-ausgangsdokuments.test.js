// ============================================================
//  BANC F4 · SECOND ÉTAGE (CHAÎNE) — LA VIE ENTIÈRE D'UN DOCUMENT SORTANT,
//  PAR LA VRAIE PORTE. 29.09.2026, mission C1 (Wortlaut 219, fondation F4).
//
//  CE QUE CE BANC JOUE, sans faux et sans mock : `dokumentAblage`
//  (`lib/dokument/ablage.js`) sur le magasin en mémoire (MEM/DEMO), du
//  brouillon jusqu'à la version neuve, en passant par l'export PDF, l'envoi,
//  le dépôt du retour signé et son rapprochement. Le journal des actes est
//  relu dans `state:eventlog` — c'est-à-dire là où l'écran Verlauf le lit.
//
//  POURQUOI PAS UN FAUX REPOSITORY. Leçon du 24.09 (n°447) : « le faux du banc
//  était plus généreux que le vrai ». Un faux magasin ne connaît ni la
//  sérialisation par clé, ni la garde de rôle, ni l'index des octets — les
//  trois endroits où cette livraison peut réellement se tromper.
//
//  FIXTURES INVENTÉES, ET DITES TELLES. « P-Kunde Musterbahn »,
//  « Baustelle Musterfeld », « Anna Muster », « AKTE-2026-0042 » : rien ne
//  vient du classeur de Dispo ni des onze pièces D1 à D11, qui restent hors
//  dépôt et portent des coordonnées réelles.
//
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (24.09) : jsPDF est facturé ici, au
//  niveau du fichier, et non dans un `it` où il mangerait les 20 s du premier
//  essai sans rendre une seule assertion.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSeriell } from "../../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../../lib/dokument/ablage.js";
import { sammleDokumente, kategorienFuer, katMeta } from "../../datencenter/logic.js";
import { datencenterRepository } from "../../datencenter/repository.js";
import {
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ARCHIVIERT,
} from "../../../lib/dokument/objekt.js";

await import("jspdf");
await import("jspdf-autotable");

const GABARIT = {
  id: "P-VORLAGE-F4", version: "V0.1 (erfunden)", titel: "P-Prüfbogen Musterfeld",
  kopf: [{ feld: "akte", label: "AKTE" }, { feld: "auftraggeber", label: "AUFTRAGGEBER" }],
  abschnitte: [{ art: "felder", titel: "A. Leistung", felder: [{ feld: "leistung_soll", label: "SOLL laut Plan" }] }],
  unterschriften: [{ label: "Ort, Datum" }, { label: "Bauleiter" }],
};

const BAUSTELLE = "28.09-04.10.26|0";
const AKTE = "AKTE-2026-0042";

const entwurf = (extra = {}) => dokumentAblage.entwurfAnlegen({
  vorlage: GABARIT.id, vorlageVersion: GABARIT.version,
  akte: AKTE, baustelle: BAUSTELLE, sids: ["s1-pdok-a"],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04", woche: "40" },
  felder: {
    akte: { wert: AKTE, schicht: "plan", herkunft: "Aktenregister" },
    auftraggeber: { wert: "P-Kunde Musterbahn", schicht: "plan", herkunft: "Stammdaten" },
    leistung_soll: { wert: "130 m ATWS", schicht: "plan", herkunft: "Wochenplan" },
  },
  von: "Anna Muster",
  ...extra,
});

/** Une pièce INVENTÉE, déposée comme un scan le serait. */
const SCAN = { name: "P-rueckgabe-kw40.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };

// 12.10.2026 · n°484 — ON ATTEND LA FILE DU JOURNAL, ON NE COMPTE PLUS LES
// MICROTACHES. `dokumentSpur` (lib/dokument/ablage.js:193) appelle
// `logEreignis` SANS `await` : la livraison rend la main avant que la trace
// soit posee, et `logEreignis` la pose dans la file `sSeriell(EVENTLOG_KEY)`.
// Ce banc lisait donc le journal au hasard du nombre d'awaits que
// `logEreignis` fait en chemin — il passait par accident, et il est devenu
// rouge le jour ou la fenetre vive a gagne une lecture (n°484) sans que la
// trace ait change d'un pouce. Deux maillons vides dans la meme file rendent
// la main APRES tout ce qui y etait : c'est l'idiome `journalFertig` que
// `l5-kundenmodus.test.js:397` tient deja pour cette meme porte.
const journalFertig = async () => {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
};
const journal = async () => { await journalFertig(); return sGet(EVENTLOG_KEY, []); };
const aktionen = async () => (await journal()).map((e) => e.aktion);

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  // La Disposition (teamleiter) écrit dans le domaine « dateien » : c'est la
  // matrice existante, pas une seconde matrice ouverte pour ce magasin.
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});

// ------------------------------------------------------------
describe("F4 chaîne ① · le brouillon naît dans le magasin et se retrouve par le Postfach", () => {
  it("il porte sa vorlage, son AKTE, son Kasten et sa version 1", async () => {
    const r = await entwurf();
    expect(r.refus).toBeUndefined();
    expect(r.dokument.version).toBe(1);
    expect(r.dokument.wurzel).toBe(r.dokument.id);
    expect(r.dokument.vorgaenger).toBeNull();
    expect(r.dokument.zustand).toBe(Z_ENTWURF);

    // Il est VRAIMENT dans le magasin, pas seulement rendu par la porte.
    const magasin = await sGet(DOKUMENTE_KEY, []);
    expect(magasin.length).toBe(1);
    expect(magasin[0].id).toBe(r.dokument.id);
  });

  it("le Postfach d'un Kasten et le dossier d'un AKTE le retrouvent tous deux", async () => {
    const r = await entwurf();
    expect((await dokumentAblage.fuerBaustelle(BAUSTELLE)).map((d) => d.id)).toEqual([r.dokument.id]);
    expect((await dokumentAblage.fuerAkte(AKTE)).map((d) => d.id)).toEqual([r.dokument.id]);
    // …et un Kasten voisin ne voit pas le document du premier.
    expect(await dokumentAblage.fuerBaustelle("28.09-04.10.26|1")).toEqual([]);
    expect(await dokumentAblage.fuerBaustelle("")).toEqual([]);
  });

  it("sa création est au journal, avec un code qui a son libellé allemand", async () => {
    await entwurf();
    expect(await aktionen()).toContain("ausgangsdokument_erzeugt");
    expect(AKTION_LABEL.ausgangsdokument_erzeugt).toBe("Ausgangsdokument erzeugt");
  });

  it("un brouillon auquel il manque une pièce obligatoire naît « zu ergänzen »", async () => {
    const r = await entwurf({ zuErgaenzen: [{ feld: "bauleiter", label: "Bauleiter", pflicht: true, grund: "kein Kontakt im Plan" }] });
    expect(r.dokument.zustand).toBe(Z_ZU_ERGAENZEN);
  });
});

// ------------------------------------------------------------
describe("F4 chaîne ② · l'export mesure, dépose les octets et se journalise", () => {
  it("le PDF part dans le magasin d'octets EXISTANT (file:<id>) — aucune clé de blob neuve", async () => {
    const r = await entwurf();
    const e = await dokumentAblage.exportieren(r.dokument.id, GABARIT, { von: "Anna Muster" });
    expect(e.refus).toBeUndefined();
    expect(e.dokument.ausgabe.dateiId).toMatch(/^dokp-/);
    expect(e.plan.ueberlaeufe).toEqual([]);

    const octets = await sGet("file:" + e.dokument.ausgabe.dateiId, null);
    expect(octets, "le PDF n'est pas dans le magasin d'octets").toBeTruthy();
    expect(octets.type).toBe("application/pdf");
    expect(String(octets.data).slice(0, 20)).toContain("application/pdf");

    // Les seules clés du magasin sont celles qui étaient prévues : la fiche,
    // les octets, leur index et le journal. Une clé de blob surprise se verrait.
    const clefs = Object.keys(MEM).filter((k) => k.startsWith("state:") || k.startsWith("file:"));
    for (const k of clefs) {
      // `state:fileindex` est l'index des octets que `lib/files.js#saveFile`
      // tient déjà pour la sauvegarde (R21 : « aucun fichier sans ligne ») —
      // il existait avant cette livraison et n'est pas une clé de plus.
      // 12.10.2026 · n°484 : `state:eventlog_stand` est au journal vif ce que
      // `state:eventlog_archiv_stand` est a l'archive — le total de sa
      // fenetre, quelques dizaines d'octets ecrits par `logEreignis` et par
      // personne d'autre (lib/verlauf.js). Il appartient au journal, pas a
      // cette livraison : ce que ce cas garde est qu'AUCUNE CLE DE BLOB
      // SURPRISE ne naisse, et la ligne suivante le dit en propre.
      expect(["state:dokumente", "state:eventlog", "state:eventlog_stand",
        "state:fileindex"].includes(k) || k.startsWith("file:"),
        `clé inattendue dans le magasin : ${k}`).toBe(true);
    }
  });

  it("le journal garde la mesure : nombre de pages, débordements, pièces manquantes", async () => {
    const r = await entwurf({ zuErgaenzen: [{ feld: "bauleiter", label: "Bauleiter", pflicht: true, grund: "kein Kontakt" }] });
    await dokumentAblage.exportieren(r.dokument.id, GABARIT, { von: "Anna Muster" });
    const ev = (await journal()).find((x) => x.aktion === "ausgangsdokument_exportiert");
    expect(ev, "l'export n'est pas au journal").toBeTruthy();
    expect(ev.details.seiten).toBeGreaterThanOrEqual(1);
    expect(ev.details.ueberlaeufe).toBe(0);
    expect(ev.details.offenePflicht).toBe(1);
    expect(ev.ref.version).toBe(1);
  });
});

// ------------------------------------------------------------
describe("F4 chaîne ②bis · le MÊME document se voit aussi au Datencenter", () => {
  //  F4 : « Il vit dans le Baustellen-Postfach et le Datencenter, jamais dans
  //  un stockage parallèle. » Le centre est une PROJECTION : il relit la source
  //  et n'en garde aucune copie. Ce qui est mesuré ici, c'est donc qu'il la
  //  relit vraiment — par sa VRAIE porte `quellen()`, pas par un objet fabriqué
  //  pour la circonstance.
  it("un brouillon jamais imprimé n'entre PAS : le centre est un centre de pièces", async () => {
    await entwurf();
    const quellen = await datencenterRepository.quellen();
    expect(quellen.ausgangsdokumente.length, "la source ne remonte pas jusqu'au centre").toBe(1);
    const centre = sammleDokumente({ weeks: [], ...quellen });
    expect(centre.filter((d) => d.kategorie === "ausgangsdokument")).toEqual([]);
  });

  it("le PDF tiré entre, sous son AKTE et sa version", async () => {
    const r = await entwurf();
    await dokumentAblage.exportieren(r.dokument.id, GABARIT, { von: "Anna Muster" });
    const centre = sammleDokumente({ weeks: [], ...(await datencenterRepository.quellen()) });
    const mien = centre.filter((d) => d.kategorie === "ausgangsdokument");
    expect(mien.length).toBe(1);
    expect(mien[0].bezug).toContain(AKTE);
    expect(mien[0].bezug).toContain("Version 1");
    expect(mien[0].dateiId).toMatch(/^dokp-/);
    expect(mien[0].herkunft).toEqual({ view: "dokument", id: r.dokument.id });
  });

  it("le papier PARTI et le papier REVENU font DEUX pièces — les fondre cacherait le retour", async () => {
    const r = await entwurf();
    const id = r.dokument.id;
    await dokumentAblage.exportieren(id, GABARIT, { von: "Anna Muster" });
    await dokumentAblage.zustand(id, Z_GESENDET, { von: "Anna Muster" });
    await dokumentAblage.rueckgabe(id, { datei: SCAN, woche: "40", version: 1, von: "Anna Muster" });
    const centre = sammleDokumente({ weeks: [], ...(await datencenterRepository.quellen()) });
    const mien = centre.filter((d) => d.kategorie === "ausgangsdokument");
    expect(mien.length).toBe(2);
    expect(new Set(mien.map((d) => d.dateiId)).size, "deux pièces, un seul octet").toBe(2);
    // La pièce revenue dit sa semaine : c'est le rapprochement, lisible.
    expect(mien.some((d) => d.bezug.includes("KW 40"))).toBe(true);
    // Et l'état de suivi SUIT l'état du document — on attend le retour.
    expect(mien.every((d) => d.startStatus === "in_bearbeitung")).toBe(true);
  });

  it("la catégorie existe, elle a son libellé, et elle n'est pas confidentielle", () => {
    expect(katMeta("ausgangsdokument").label).toBe("Ausgangsdokumente");
    // Un profil sans domaine propre la voit (elle ne touche ni santé ni paie) ;
    // les trois profils au droit de regard global la voient aussi.
    expect(kategorienFuer("material")).toContain("ausgangsdokument");
    expect(kategorienFuer("master")).toContain("ausgangsdokument");
    // …et elle n'a pas volé sa corbeille « nur meine » à un service existant.
    expect(kategorienFuer("verwaltung")).toEqual(["ma_dokument", "au"]);
    expect(kategorienFuer("kraftstoff")).toEqual(["tankbeleg", "anfrage"]);
    expect(kategorienFuer("lohn")).toEqual(["lohn"]);
  });
});

// ------------------------------------------------------------
describe("F4 chaîne ③ · envoyer, recevoir, reconnaître — et jamais signer à la place", () => {
  it("le document à qui il manque une pièce obligatoire NE PART PAS, et le refus le nomme", async () => {
    const r = await entwurf({ zuErgaenzen: [{ feld: "bauleiter", label: "Bauleiter", pflicht: true, grund: "kein Kontakt" }] });
    const nein = await dokumentAblage.zustand(r.dokument.id, Z_GESENDET, { von: "Anna Muster" });
    expect(nein.refus.code).toBe("pflichtfelder_offen");
    expect(nein.refus.felder).toContain("Bauleiter");
    // Et rien n'a bougé dans le magasin.
    expect((await sGet(DOKUMENTE_KEY, []))[0].zustand).toBe(Z_ZU_ERGAENZEN);
    expect(await aktionen()).not.toContain("ausgangsdokument_gesendet");
  });

  it("la chaîne complète : envoyé → retour déposé → reconnu signé", async () => {
    const r = await entwurf();
    const id = r.dokument.id;

    const g = await dokumentAblage.zustand(id, Z_GESENDET, { von: "Anna Muster", grund: "an den Sakra" });
    expect(g.dokument.zustand).toBe(Z_GESENDET);

    // Une pièce déposée sur une AUTRE version ne se rapproche pas.
    const faux = await dokumentAblage.rueckgabe(id, { datei: SCAN, woche: "40", version: 2, von: "Anna Muster" });
    expect(faux.refus.code).toBe("kein_uebergang");

    const dep = await dokumentAblage.rueckgabe(id, { datei: SCAN, woche: "40", version: 1, von: "Anna Muster" });
    expect(dep.refus).toBeUndefined();
    // Le dépôt fait passer à « zurück erhalten » — PAS à « unterschrieben ».
    expect(dep.dokument.zustand).toBe(Z_ZURUECK);
    expect(dep.dokument.rueckgabe.woche).toBe("40");
    expect(dep.dokument.rueckgabe.version).toBe(1);
    // Les octets de la pièce sont bien rangés, eux aussi.
    expect(await sGet("file:" + dep.dokument.rueckgabe.dateiId, null)).toBeTruthy();

    // C'est un humain qui reconnaît la signature, par un geste séparé.
    const u = await dokumentAblage.zustand(id, Z_UNTERSCHRIEBEN, { von: "Anna Muster" });
    expect(u.dokument.zustand).toBe(Z_UNTERSCHRIEBEN);

    const codes = await aktionen();
    for (const c of ["ausgangsdokument_erzeugt", "ausgangsdokument_gesendet",
      "ausgangsdokument_rueckgabe", "ausgangsdokument_zustand"]) {
      expect(codes, `« ${c} » manque au journal`).toContain(c);
    }
  });

  it("SANS pièce déposée, « unterschrieben » est refusé par la porte elle-même", async () => {
    const r = await entwurf();
    await dokumentAblage.zustand(r.dokument.id, Z_GESENDET, { von: "Anna Muster" });
    const nein = await dokumentAblage.zustand(r.dokument.id, Z_ZURUECK, { von: "Anna Muster" });
    expect(nein.refus).toBeUndefined();
    const nein2 = await dokumentAblage.zustand(r.dokument.id, Z_UNTERSCHRIEBEN, { von: "Anna Muster" });
    expect(nein2.refus.code).toBe("keine_unterschrift_ohne_rueckgabe");
    expect((await sGet(DOKUMENTE_KEY, []))[0].zustand).toBe(Z_ZURUECK);
  });
});

// ------------------------------------------------------------
describe("F4 chaîne ④ · après signature, la porte RELIE et ne réécrit pas", () => {
  const signe = async () => {
    const r = await entwurf();
    const id = r.dokument.id;
    await dokumentAblage.zustand(id, Z_GESENDET, { von: "Anna Muster" });
    await dokumentAblage.rueckgabe(id, { datei: SCAN, woche: "40", version: 1, von: "Anna Muster" });
    await dokumentAblage.zustand(id, Z_UNTERSCHRIEBEN, { von: "Anna Muster" });
    return id;
  };

  it("une écriture sur un document signé est REFUSÉE, avec son motif", async () => {
    await signe();
    const avant = (await sGet(DOKUMENTE_KEY, []))[0];
    const nein = await dokumentAblage.speichern({ ...avant, felder: { ...avant.felder, leistung_soll: { wert: "999 m", schicht: "plan" } } });
    expect(nein.refus.code).toBe("eingefroren");
    // Et le magasin n'a pas bougé d'un octet.
    expect((await sGet(DOKUMENTE_KEY, []))[0]).toEqual(avant);
  });

  it("la version neuve est reliée, et la chaîne se relit dans l'ordre", async () => {
    const id = await signe();
    const v1 = (await sGet(DOKUMENTE_KEY, []))[0];
    const v2 = await dokumentAblage.versionAnlegen(id, { grund: "Korrektur nach Rückmeldung", von: "Anna Muster" });
    expect(v2.refus).toBeUndefined();
    expect(v2.dokument.version).toBe(2);
    expect(v2.dokument.vorgaenger).toBe(id);
    expect(v2.dokument.rueckgabe, "la version neuve hérite de la pièce signée").toBeNull();

    // La version 1 est INTACTE dans le magasin.
    const apres = (await sGet(DOKUMENTE_KEY, [])).find((d) => d.id === id);
    expect(apres).toEqual(v1);

    const kette = await dokumentAblage.kette(v1.wurzel);
    expect(kette.map((d) => d.version)).toEqual([1, 2]);
    // La version qui fait foi est la 2 : la 1 est signée mais dépassée.
    expect((await dokumentAblage.aktuell(v1.wurzel)).version).toBe(2);

    const ev = (await journal()).find((x) => x.aktion === "ausgangsdokument_version");
    expect(ev.details.vorgaengerVersion).toBe(1);
    expect(ev.details.grund).toBe("Korrektur nach Rückmeldung");
  });

  it("un document archivé ne bouge plus du tout", async () => {
    const id = await signe();
    const a = await dokumentAblage.zustand(id, Z_ARCHIVIERT, { von: "Anna Muster" });
    expect(a.dokument.zustand).toBe(Z_ARCHIVIERT);
    const nein = await dokumentAblage.zustand(id, Z_GESENDET, { von: "Anna Muster" });
    expect(nein.refus.code).toBe("endzustand");
  });
});

// ------------------------------------------------------------
describe("F4 chaîne ⑤ · les droits sont ceux de la matrice, pas une seconde matrice", () => {
  it("un profil sans droit d'écriture sur « dateien » ne pose rien, et le magasin reste vide", async () => {
    // `statistiker` est l'un des cinq profils qui VOIENT le Postfach sans y
    // écrire (lib/roles.js, domaine « dateien », commentaire du 03.09).
    setVerlaufAkteur({ name: "P-Statistiker", drole: "statistiker" });
    const r = await entwurf();
    expect(r.refus, "un profil sans droit a pu créer un document sortant").toBeTruthy();
    // Le DROIT a son propre code. Le confondre avec « eingefroren » dirait à
    // ce profil que le document est clos — c'est faux, et il irait chercher une
    // version neuve au lieu d'une autorisation.
    expect(r.refus.code).toBe("keine_berechtigung");
    // Et le message exact de la matrice voyage à côté : il nomme le rôle.
    expect(r.refus.grund, "le refus ne dit pas son motif").toMatch(/Berechtigung/);
    expect(r.refus.grund).toMatch(/Statistik/);
    expect(await sGet(DOKUMENTE_KEY, [])).toEqual([]);
  });

  it("la LECTURE reste ouverte : un profil sans droit d'écriture voit quand même le dossier", async () => {
    await entwurf();
    setVerlaufAkteur({ name: "P-Statistiker", drole: "statistiker" });
    expect((await dokumentAblage.fuerAkte(AKTE)).length).toBe(1);
  });

  it("un id qui ne pointe sur rien se refuse pour CE motif, pas pour un autre", async () => {
    const nein = await dokumentAblage.zustand("dok-inexistant", Z_GESENDET, { von: "Anna Muster" });
    expect(nein.refus.code).toBe("unbekanntes_dokument");
    expect(nein.refus.id).toBe("dok-inexistant");
  });
});
