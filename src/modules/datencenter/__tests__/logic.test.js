// Tests du DATENCENTER (Wortlaut 24.07, points 15/20/22) : agrégation depuis
// les domaines, classement AUTOMATIQUE par origine, tri réglable, et surtout
// la COUCHE DOCUMENT — renommer / re-classer / retirer ne doit JAMAIS toucher
// les données métier.
import { describe, it, expect } from "vitest";
import {
  sammleDokumente, sortiereDokumente, filtereDokumente, zaehleNachKategorie,
  kategorieReihenfolge, wendeOverlayAn, katMeta, KATEGORIEN,
} from "../logic.js";

const quellen = () => ({
  weeks: [{ tag: "KW30", monday: new Date(2026, 6, 20).toISOString(),
    blocks: [{ titles: ["Speyer Bf", "", "", "", "", "", ""], days: [], pers: [], mat: [] }] }],
  lnState: {
    "KW30|0|0": { st: "hochgeladen", fileId: "f1", fname: "LN_speyer.pdf", wer: "Ben", ts: "2026-07-20T08:00:00Z" },
    "KW30|0|1": { st: "" }, // sans fichier ni nom → ignoré
  },
  fuelreq: { belege: [{ id: "b1", dateiId: "f2", fname: "Tankbeleg.jpg", belegBetrag: 42, createdAt: "2026-07-21T10:00:00Z" }] },
  fuhrpark: {
    fahrzeuge: [{ id: "fz1", kennzeichen: "GG-JS 1", name: "Caddy" }],
    dokumente: [{ id: "d1", fahrzeugId: "fz1", titel: "TÜV 2026", dateiId: "f3", ts: "2026-07-22T09:00:00Z" }],
    protokolle: [{ id: "p1", kennzeichen: "GG-JS 1", art: "uebernahme", km: 1000, maName: "Ben", unterschriftId: "f4", ts: "2026-07-23T07:00:00Z" }],
  },
  verwaltung: {
    dokumentTypen: [{ id: "t1", name: "G25" }],
    maDokumente: [
      { id: "m1", mitarbeiterId: "ben", typId: "t1", dateiId: "f5", fname: "G25_Ben.pdf", ausgestelltAm: "2026-07-01" },
      { id: "m2", mitarbeiterId: "x", deletedAt: "2026-07-02", fname: "alt.pdf" }, // supprimé → ignoré
    ],
  },
});

describe("sammleDokumente — classement AUTOMATIQUE par origine", () => {
  it("agrège les 5 domaines et déduit la catégorie de la source", () => {
    const d = sammleDokumente(quellen());
    const parKat = zaehleNachKategorie(d);
    expect(parKat).toEqual({ ln: 1, tankbeleg: 1, fahrzeug: 1, protokoll: 1, ma_dokument: 1 });
  });

  it("ignore ce qui n'est pas un document (rec vide) et ce qui est supprimé", () => {
    const d = sammleDokumente(quellen());
    expect(d.find((x) => x.id === "ln:KW30|0|1")).toBeUndefined();
    expect(d.find((x) => x.id === "md:m2")).toBeUndefined();
  });

  it("rattache le document à son contexte (chantier, véhicule, personne)", () => {
    const d = sammleDokumente(quellen());
    expect(d.find((x) => x.kategorie === "ln").bezug).toBe("Speyer Bf");
    expect(d.find((x) => x.kategorie === "fahrzeug").bezug).toContain("GG-JS 1");
  });

  it("un domaine absent ne casse rien (profil sans accès Fuhrpark)", () => {
    expect(() => sammleDokumente({})).not.toThrow();
    expect(sammleDokumente({})).toEqual([]);
  });
});

describe("tri et filtres", () => {
  it("le tri par date est réversible", () => {
    const d = sammleDokumente(quellen());
    const ab = sortiereDokumente(d, { feld: "datum", richtung: "desc" }).map((x) => x.id);
    const auf = sortiereDokumente(d, { feld: "datum", richtung: "asc" }).map((x) => x.id);
    expect(auf).toEqual([...ab].reverse());
  });

  it("l'ordre des catégories choisi par l'utilisateur est respecté", () => {
    const d = sammleDokumente(quellen());
    const eigen = ["protokoll", "ln"];
    const sortiert = sortiereDokumente(d, { feld: "kategorie", richtung: "asc", kategorien: eigen });
    expect(sortiert[0].kategorie).toBe("protokoll");
    expect(sortiert[1].kategorie).toBe("ln");
  });

  it("une catégorie ajoutée plus tard n'est jamais perdue", () => {
    const r = kategorieReihenfolge(["ln"]);
    expect(r[0]).toBe("ln");
    expect(r.length).toBe(KATEGORIEN.length);
    expect(new Set(r).size).toBe(KATEGORIEN.length);
  });

  it("la recherche porte sur le nom, la zuordnung et la personne", () => {
    const d = sammleDokumente(quellen());
    expect(filtereDokumente(d, { suche: "speyer" })).toHaveLength(1);
    expect(filtereDokumente(d, { suche: "GG-JS" }).length).toBeGreaterThan(0);
    expect(filtereDokumente(d, { kategorie: "ln" })).toHaveLength(1);
  });
});

describe("couche document — Wortlaut : « sans que ça ne change les données de l'application »", () => {
  it("renommer et re-classer n'affecte QUE l'affichage du centre", () => {
    const quelle = quellen();
    const avant = JSON.stringify(quelle);           // empreinte des données métier
    const d = sammleDokumente(quelle);
    const ln = d.find((x) => x.kategorie === "ln");
    const sichtbar = wendeOverlayAn(d, { [ln.id]: { name: "Mein LN", kategorie: "sonstiges" } });
    const geaendert = sichtbar.find((x) => x.id === ln.id);
    expect(geaendert.name).toBe("Mein LN");
    expect(geaendert.kategorie).toBe("sonstiges");
    expect(geaendert.bearbeitet).toBe(true);
    // La source n'a pas bougé d'un octet.
    expect(JSON.stringify(quelle)).toBe(avant);
  });

  it("retirer sort du centre mais reste dans la corbeille (réversible)", () => {
    const d = sammleDokumente(quellen());
    const ln = d.find((x) => x.kategorie === "ln");
    const overlay = { [ln.id]: { geloescht: true } };
    expect(wendeOverlayAn(d, overlay).find((x) => x.id === ln.id)).toBeUndefined();
    const korb = wendeOverlayAn(d, overlay, { papierkorb: true });
    expect(korb.map((x) => x.id)).toEqual([ln.id]);
    // Restauration : l'entrée revient telle quelle.
    expect(wendeOverlayAn(d, { [ln.id]: { geloescht: false } }).find((x) => x.id === ln.id)).toBeTruthy();
  });

  it("sans overlay, aucune donnée du document n'est modifiée", () => {
    const d = sammleDokumente(quellen());
    const out = wendeOverlayAn(d, {});
    // Seul le statut de traitement s'ajoute (cycle de vie repris de l'Eingang) ;
    // la pièce elle-même — nom, catégorie, date, source — reste intacte.
    const ohneStatus = out.map((x) => { const y = { ...x }; delete y.bearbStatus; return y; });
    expect(ohneStatus).toEqual(d);
    expect(out.every((x) => x.bearbStatus === (x.startStatus || "neu"))).toBe(true);
  });

  it("une catégorie inconnue retombe sur « Sonstiges » au lieu de planter", () => {
    expect(katMeta("bidon").id).toBe("sonstiges");
  });
});

// ============================================================
//  Concept repris de l'Eingang (Wortlaut 24.07 : « regarde le concept
//  derriere eingang..copie le dans datacenter et efface eingang »).
//  Ce que l'Eingang apportait et qui ne doit PAS avoir disparu :
//  routage par domaine du profil, cycle de vie, badge des pièces à traiter.
// ============================================================
import {
  kategorienFuer, ALLES_ROLLEN, nurMeineKategorien, bearbStatusVon,
  bearbBilanz, datencenterBadge, bearbMeta,
} from "../logic.js";

describe("routage par profil — chacun trouve d'abord son domaine", () => {
  it("un profil métier ne voit que SES catégories", () => {
    expect(kategorienFuer("kraftstoff").sort()).toEqual(["anfrage", "tankbeleg"]);
    expect(kategorienFuer("lohn")).toEqual(["lohn"]);
    expect(kategorienFuer("fuhrpark").sort()).toEqual(["fahrzeug", "protokoll"]);
  });

  it("les profils au droit de regard global voient TOUT", () => {
    // 27.10.2026 — Inhaber-QCM : tout, sauf les Lohnabrechnungen pour le Teamleiter.
    for (const r of ALLES_ROLLEN) expect(kategorienFuer(r).length).toBe(r === "teamleiter" ? KATEGORIEN.length - 1 : KATEGORIEN.length);
  });

  it("un profil sans domaine propre voit le reste — mais JAMAIS santé ni paie", () => {
    // Repli utile : Material, Statistiker… ne doivent pas tomber sur un écran
    // vide. Mais ce repli ne doit pas ouvrir les arrêts maladie, les dossiers
    // du personnel et les fiches de paie : un écran vide est gênant, un arrêt
    // maladie lu par la Materialwirtschaft est une faute.
    const erlaubt = kategorienFuer("material");
    expect(erlaubt.length).toBeGreaterThan(0);
    expect(erlaubt.length).toBeLessThan(KATEGORIEN.length);
    for (const heikel of ["au", "ma_dokument", "lohn"])
      expect(erlaubt, `${heikel} darf nicht im Rückfall stecken`).not.toContain(heikel);
    expect(erlaubt, "das Unverfängliche bleibt sichtbar").toContain("sonstiges");
  });

  it("le filtre applique ce routage", () => {
    const docs = [{ kategorie: "tankbeleg" }, { kategorie: "lohn" }, { kategorie: "ln" }];
    expect(nurMeineKategorien(docs, "kraftstoff")).toEqual([{ kategorie: "tankbeleg" }]);
    expect(nurMeineKategorien(docs, "master")).toHaveLength(3);
  });
});

describe("cycle de vie — repris tel quel, sidecar inchangé", () => {
  it("sans suivi saisi, on garde le statut déduit de la source", () => {
    expect(bearbStatusVon({ id: "x", startStatus: "bearbeitet" }, {})).toBe("bearbeitet");
    expect(bearbStatusVon({ id: "x" }, {})).toBe("neu");
  });

  it("le suivi saisi par un profil l'emporte sur le statut de départ", () => {
    expect(bearbStatusVon({ id: "x", startStatus: "neu" }, { x: { status: "archiviert" } }))
      .toBe("archiviert");
  });

  it("bilan et badge : « à traiter » = neu + in Bearbeitung", () => {
    const docs = [{ kategorie: "lohn", bearbStatus: "neu" },
      { kategorie: "lohn", bearbStatus: "in_bearbeitung" },
      { kategorie: "lohn", bearbStatus: "bearbeitet" },
      { kategorie: "ln", bearbStatus: "neu" }];
    expect(bearbBilanz(docs).offen).toBe(3);
    // Le badge ne compte QUE le domaine du profil — un Lohn-Manager ne doit
    // pas voir un chiffre gonflé par les pièces des autres services.
    expect(datencenterBadge(docs, "lohn")).toBe(2);
  });

  it("statut inconnu → retombe sur « Neu » au lieu de planter", () => {
    expect(bearbMeta("quatsch").label).toBe(bearbMeta("neu").label);
  });
});
