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

  it("sans overlay, les documents sortent inchangés", () => {
    const d = sammleDokumente(quellen());
    expect(wendeOverlayAn(d, {})).toEqual(d);
  });

  it("une catégorie inconnue retombe sur « Sonstiges » au lieu de planter", () => {
    expect(katMeta("bidon").id).toBe("sonstiges");
  });
});
