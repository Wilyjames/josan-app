// BUGS-947 · L06 — logic.js : LES TYPES, LES CLES, LES NOMBRES.
//
// S175-1  einheitSaldo : trois types soldent une sortie, pas un seul
// S175-2  einheitFehler : le plafond se lit avec le lecteur de la maison
// S175-3  mengeZahl : le point des milliers n'est pas une virgule decimale
// S175-4  offeneRueckgaben : seule une ausgabe date une sortie
// S175-6  stornoReichweite : la menge est un texte libre
// S175-7  materialWochenBericht : une perte n'est ni une sortie ni un retour
// S175-8  lagerInventar : deux homonymes ne se partagent pas un stand
// S168-5  bestandsLage : ce qui n'est pas rentre n'est pas libre
import { describe, it, expect } from "vitest";
import {
  mengeZahl, einheitSaldo, einheitDraussen, einheitFehler, offeneRueckgaben,
  stornoReichweite, materialWochenBericht, lagerInventar,
} from "../../../modules/material/logic.js";
import { bestandsLage } from "../../../modules/material/bestandslage.js";

// ============================================================
describe("S175-3 · mengeZahl lit une quantite LIBRE a l'allemande", () => {
  it("« 1.250 » vaut mille deux cent cinquante, plus 1,25", () => {
    expect(mengeZahl("1.250")).toBe(1250);
  });
  it("« 1.250,5 » garde ET son millier ET sa decimale", () => {
    expect(mengeZahl("1.250,5")).toBe(1250.5);
  });
  it("la quantite libre reste lue : « 2 Rollen », « 1.000 Stück »", () => {
    expect(mengeZahl("2 Rollen")).toBe(2);
    expect(mengeZahl("1.000 Stück")).toBe(1000);
  });
  it("« 2.5 » et « 14.50 » gardent leur ancienne lecture", () => {
    expect(mengeZahl("2.5")).toBe(2.5);
    expect(mengeZahl("14.50")).toBe(14.5);
  });
  it("rien de saisi reste null, jamais 0", () => {
    expect(mengeZahl("")).toBe(null);
    expect(mengeZahl(null)).toBe(null);
  });
});

// ============================================================
describe("S175-1 · einheitSaldo — verlust et schaden SOLDENT la sortie", () => {
  const u = (typ, extra = {}) => ({ artikelId: "a1", einheitNr: 7, typ, ...extra });

  it("sortie seule : l'unite est dehors", () => {
    expect(einheitSaldo("a1", 7, [u("ausgabe")])).toBe(1);
    expect(einheitDraussen("a1", 7, [u("ausgabe")])).toBe(true);
  });

  it("LE COMPTE : sortie puis PERTE declaree — l'unite n'est plus dehors", () => {
    const bew = [u("ausgabe"), u("verlust")];
    expect(einheitSaldo("a1", 7, bew), "plus de +2").toBe(0);
    expect(einheitDraussen("a1", 7, bew),
      "declarer perdue ne laisse pas l'unite « dehors » pour toujours").toBe(false);
  });

  it("…et un SCHADEN fait de meme", () => {
    expect(einheitSaldo("a1", 7, [u("ausgabe"), u("schaden")])).toBe(0);
  });

  it("la rueckgabe solde comme avant", () => {
    expect(einheitSaldo("a1", 7, [u("ausgabe"), u("rueckgabe")])).toBe(0);
  });

  it("un mouvement STORNIERT ne compte pas du tout", () => {
    expect(einheitSaldo("a1", 7, [u("ausgabe", { storniert: true })])).toBe(0);
    expect(einheitSaldo("a1", 7, [u("ausgabe"), u("rueckgabe", { storniert: true })])).toBe(1);
  });

  it("un mouvement FEHLGESCHLAGEN non plus", () => {
    expect(einheitSaldo("a1", 7, [u("ausgabe", { fehlgeschlagen: true })])).toBe(0);
  });

  it("une autre unite du meme article n'est pas touchee", () => {
    expect(einheitSaldo("a1", 8, [u("ausgabe")])).toBe(0);
  });
});

// ============================================================
describe("S175-2 · einheitFehler lit le Bestand par mengeZahl", () => {
  it("un bestand « 5,0 » ne refuse plus TOUTES les unites", () => {
    const art = { id: "a1", name: "Kegel", bestand: "5,0" };
    expect(einheitFehler({ artikel: art, einheitNr: 1, typ: "ausgabe" }, [])).toBe(null);
    expect(einheitFehler({ artikel: art, einheitNr: 5, typ: "ausgabe" }, [])).toBe(null);
  });

  it("…et le vrai plafond tient toujours : la n° 6 d'un article a 5 pieces est refusee", () => {
    const art = { id: "a1", name: "Kegel", bestand: "5,0" };
    expect(einheitFehler({ artikel: art, einheitNr: 6, typ: "ausgabe" }, []))
      .toMatch(/außerhalb des Bestands/);
  });

  it("un bestand numerique se comporte comme avant", () => {
    const art = { id: "a1", name: "Kegel", bestand: 3 };
    expect(einheitFehler({ artikel: art, einheitNr: 3, typ: "ausgabe" }, [])).toBe(null);
    expect(einheitFehler({ artikel: art, einheitNr: 4, typ: "ausgabe" }, []))
      .toMatch(/außerhalb des Bestands/);
  });
});

// ============================================================
describe("S175-4 · offeneRueckgaben — seule une ausgabe date une sortie", () => {
  const ART = { id: "a1", name: "Gitter", bestand: 20 };
  const NOW = new Date("2026-10-20T08:00:00Z");

  it("LA DATE : une perte recente ne rajeunit plus la sortie ancienne", () => {
    const bew = [
      // Sortie de 6 le 01.10 : dehors depuis presque trois semaines.
      { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona", menge: 6,
        empfaengerId: "marek", ts: "2026-10-01T06:00:00Z" },
      // Une perte de 2 declaree hier : elle SOLDE, elle ne SORT pas.
      { id: "l1", artikelId: "a1", typ: "verlust", baustelle: "Bf Altona", menge: 2,
        empfaengerId: "marek", ts: "2026-10-19T06:00:00Z" },
    ];
    const o = offeneRueckgaben([ART], bew, [], NOW);
    const z = o.find((x) => x.baustelle === "Bf Altona");
    expect(z, "la position est bien ouverte").toBeTruthy();
    expect(z.menge, "6 sortis moins 2 perdus").toBe(4);
    expect(z.seit, "la date vient de la SORTIE, pas de la perte")
      .toBe("2026-10-01T06:00:00Z");
    expect(z.zuLangeDraussen, "dix-neuf jours : le radar doit tirer").toBe(true);
  });

  it("une sortie d'hier, elle, ne declenche rien", () => {
    const bew = [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
      menge: 6, empfaengerId: "marek", ts: "2026-10-19T06:00:00Z" }];
    const z = offeneRueckgaben([ART], bew, [], NOW).find((x) => x.baustelle === "Bf Altona");
    expect(z.zuLangeDraussen).toBe(false);
  });
});

// ============================================================
describe("S175-6 · stornoReichweite lit « 2 Rollen » comme 2", () => {
  const pos = { artikelId: "a1", baustelle: "Bf Altona", menge: 4 };

  it("LE COMPTE : une ausgabe de « 4 Rollen » couvre les 4 — une seule candidate", () => {
    const bew = [
      { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
        menge: "4 Rollen", ts: "2026-10-05T06:00:00Z" },
      { id: "b2", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
        menge: "4 Rollen", ts: "2026-10-04T06:00:00Z" },
    ];
    const r = stornoReichweite(bew, pos);
    expect(r.menge).toBe(4);
    expect(r.ausgaben.map((b) => b.id), "la seconde n'est pas annoncee pour rien")
      .toEqual(["b1"]);
  });

  it("une quantite a la virgule est lue elle aussi", () => {
    const bew = [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
      menge: "1,5", ts: "2026-10-05T06:00:00Z" },
      { id: "b2", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
        menge: "2,5", ts: "2026-10-04T06:00:00Z" }];
    const r = stornoReichweite(bew, { ...pos, menge: 4 });
    expect(r.ausgaben.map((b) => b.id)).toEqual(["b1", "b2"]);
  });

  it("un texte sans nombre ne couvre rien, et la boucle continue", () => {
    const bew = [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
      menge: "einige", ts: "2026-10-05T06:00:00Z" },
      { id: "b2", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona",
        menge: "4", ts: "2026-10-04T06:00:00Z" }];
    expect(stornoReichweite(bew, pos).ausgaben.map((b) => b.id)).toEqual(["b1", "b2"]);
  });
});

// ============================================================
describe("S175-7 · materialWochenBericht — une perte n'est pas une sortie", () => {
  const INV = [{ id: "a1", name: "Gitter" }];
  const BEW = [
    { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Nord", menge: "6", ts: "2026-10-05T06:00:00Z" },
    { id: "r1", artikelId: "a1", typ: "rueckgabe", baustelle: "Bf Nord", menge: "2", ts: "2026-10-06T06:00:00Z" },
    { id: "l1", artikelId: "a1", typ: "verlust", baustelle: "Bf Nord", menge: "1", ts: "2026-10-07T06:00:00Z" },
    { id: "s1", artikelId: "a1", typ: "schaden", baustelle: "Bf Nord", menge: "1", ts: "2026-10-08T06:00:00Z" },
    { id: "v1", artikelId: "a1", typ: "verbrauch", baustelle: "Bf Nord", menge: "3", ts: "2026-10-09T06:00:00Z" },
  ];

  it("LE COMPTE DES PIECES : 6 sorties, 2 rendues, 2 perdues, 2 encore dehors", () => {
    const g = materialWochenBericht(INV, BEW).find((x) => x.baustelle === "Bf Nord");
    expect(g.ausgegeben, "seule l'ausgabe sort du Lager").toBe(6);
    expect(g.zurueck, "une perte n'est pas un retour").toBe(2);
    expect(g.verloren, "…elle a sa propre colonne").toBe(2);
    expect(g.offen, "6 − 2 − 2").toBe(2);
    expect(g.posten[0]).toMatchObject({ name: "Gitter", ausgegeben: 6, zurueck: 2, verloren: 2, offen: 2 });
  });

  it("le verbrauch reste dehors des trois colonnes — il a sa propre autorite", () => {
    const g = materialWochenBericht(INV, BEW).find((x) => x.baustelle === "Bf Nord");
    expect(g.ausgegeben + g.zurueck + g.verloren, "3 du verbrauch nulle part").toBe(10);
  });

  it("offen ne descend jamais sous zero", () => {
    const g = materialWochenBericht(INV, [
      { id: "r1", artikelId: "a1", typ: "rueckgabe", baustelle: "Bf Nord", menge: "5", ts: "2026-10-06T06:00:00Z" },
    ]).find((x) => x.baustelle === "Bf Nord");
    expect(g.offen).toBe(0);
  });

  it("une Baustelle dont le SEUL mouvement est un verbrauch ne fabrique pas de ligne vide", () => {
    const b = materialWochenBericht(INV, [
      { id: "v1", artikelId: "a1", typ: "verbrauch", baustelle: "Bf Sued", menge: "3", ts: "2026-10-09T06:00:00Z" },
    ]);
    expect(b).toHaveLength(0);
  });

  it("le millier allemand est lu ici aussi", () => {
    const g = materialWochenBericht(INV, [
      { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Nord", menge: "1.000", ts: "2026-10-05T06:00:00Z" },
    ]).find((x) => x.baustelle === "Bf Nord");
    expect(g.ausgegeben).toBe(1000);
  });
});

// ============================================================
describe("S175-8 · deux articles HOMONYMES ne se partagent pas un stand", () => {
  const INV = [
    { id: "a1", name: "Absperrgitter", bestand: 10, mindest: 0, preis: 20 },
    { id: "a2", name: "Absperrgitter", bestand: 10, mindest: 0, preis: 20 },
  ];
  const BEW = [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Nord",
    menge: 4, ts: "2026-10-05T06:00:00Z" }];

  it("LE COMPTE DES PIECES : 4 dehors sur le PREMIER, zero sur le second", () => {
    const t = lagerInventar(INV, [], { bewegungen: BEW });
    const a1 = t.find((a) => a.id === "a1");
    const a2 = t.find((a) => a.id === "a2");
    expect(a1.draussen, "le premier porte bien les 4").toBe(4);
    expect(a1.verfuegbar).toBe(6);
    expect(a2.draussen, "le second n'a rien dehors — il ne herite plus du voisin").toBe(0);
    expect(a2.verfuegbar).toBe(10);
  });

  it("un seul article du nom : rien ne change", () => {
    const t = lagerInventar([INV[0]], [], { bewegungen: BEW });
    expect(t[0]).toMatchObject({ draussen: 4, verfuegbar: 6 });
  });
});

// ============================================================
describe("S168-5 · bestandsLage — ce qui n'est pas rentre n'est pas libre", () => {
  const POS = [
    { menge: 10, status: "im Lager" },
    { menge: 2, status: "Rückgabe in Prüfung" },
    { menge: 3, status: "Rückgabe abgelehnt" },
    { menge: 1, status: "in Rückgabe" },
  ];

  it("LE COMPTE DES PIECES : 10 libres, 6 encore a rentrer — plus 16 « libres »", () => {
    const b = bestandsLage(POS);
    expect(b.verfuegbar).toBe(10);
    expect(b.zurueck, "les six qui doivent encore rentrer").toBe(6);
    expect(b.frei, "libre = ce que le magasinier peut prendre en main").toBe(10);
    expect(b.gesamt).toBe(16);
  });

  it("un retour ACCEPTE, lui, est bien du stock libre", () => {
    const b = bestandsLage([{ menge: 10, status: "im Lager" },
      { menge: 2, status: "zurück im Lager" }]);
    expect(b.verfuegbar).toBe(12);
    expect(b.frei).toBe(12);
    expect(b.zurueck).toBe(0);
  });
});
