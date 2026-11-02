// ============================================================
//  24.09.2026 — LA PORTE QUE `konditionSetzen` N'AVAIT JAMAIS EUE (VT2609,
//  BE|lohn|lohn-buero-konditionen).
//
//  MESURÉ (BE-BEFUNDE, app-befunde.json) : `konditionSetzen` (buero.js) fait
//  `{ ...(vorher || {}), ...patch, von, ts }` — posée sur un homme qui n'en
//  portait aucune, la clé reste dans `state:bueroKonfig` pour toujours. Le ⚙
//  devant le nom et la ligne « Zuletzt gesetzt » (BueroTab.jsx) ne partent
//  jamais, et la recette KETTE `lohn-buero-konditionen` restait BLOCKED sur
//  tout homme sans condition préexistante — poser une en aurait créé une que
//  rien ne sait retirer.
//
//  CE BANC ÉPROUVE LA PORTE NEUVE, `konditionEntfernen` :
//   ① la pose (konditionSetzen) puis le retrait vident vraiment la clé ;
//   ② un homme sans condition ne peut rien retirer ("Keine Kondition
//      vorhanden") — la porte ne devine jamais une absence en succès muet ;
//   ③ le motif est obligatoire, comme partout ailleurs dans ce dépôt
//      (`loeschen`, `pruefungAufheben`) ;
//   ④ le droit se lit comme celui de `konditionSetzen` — la garde de
//      session posée sur TOUT le dépôt (`wache: torWache("buero")`), et un
//      profil hors du domaine « buero » est refusé AVANT que rien n'écrive ;
//   ⑤ un second retrait de la MÊME clé ne duplique rien : il retombe sur
//      « Keine Kondition vorhanden », exactement comme le premier échec ;
//   ⑥ le mois clos gèle le retrait, comme il gèle la pose ;
//   ⑦ le Verlauf porte l'avant (modus/fixgehalt) et un après `null`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_KONFIG_KEY } from "../buero.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

afterEach(() => { setVerlaufAkteur(null); });

const spuren = () => verlaufListe("lohn");

describe("konditionEntfernen — ① pose puis retrait, la clé se vide vraiment", () => {
  it("un homme qui porte une condition la perd, et liste() ne la porte plus", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    expect((await bueroRepository.konfigListe()).m1).toBeTruthy();

    const ok = await bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Falsch angelegt");
    expect(ok).toBe(true);
    expect((await bueroRepository.konfigListe()).m1).toBeUndefined();
    // La clé DISPARAÎT de l'objet — pas un `null` posé à la place, qui
    // laisserait `Object.keys` la compter encore.
    expect(Object.keys(await bueroRepository.konfigListe())).not.toContain("m1");
  });

  it("les AUTRES conditions du magasin ne bougent pas d'un caractère", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await bueroRepository.konditionSetzen("m2", { modus: "stunden", stundenMonat: 160 }, "Lohnbüro");
    await bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Falsch angelegt");
    const k = await bueroRepository.konfigListe();
    expect(k.m1).toBeUndefined();
    expect(k.m2).toMatchObject({ modus: "stunden", stundenMonat: 160 });
  });
});

describe("konditionEntfernen — ② un homme sans condition ne peut rien retirer", () => {
  it("« Keine Kondition vorhanden », et rien n'est écrit", async () => {
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Motif"))
      .rejects.toThrow(/Keine Kondition vorhanden/);
    expect(await sGet(BUERO_KONFIG_KEY, null)).toBeNull();
    expect(await spuren()).toHaveLength(0);
  });
});

describe("konditionEntfernen — ③ le motif est obligatoire", () => {
  it("sans motif, ou un motif blanc, la porte refuse et rien n'est écrit", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", ""))
      .rejects.toThrow(/Pflicht/);
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", "   "))
      .rejects.toThrow(/Pflicht/);
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", null))
      .rejects.toThrow(/Pflicht/);
    // La condition tient toujours — aucun des trois appels refusés n'a écrit.
    expect((await bueroRepository.konfigListe()).m1).toBeTruthy();
    expect(await spuren()).toHaveLength(1); // seule la pose d'origine
  });
});

describe("konditionEntfernen — ④ le droit est celui de konditionSetzen", () => {
  it("un profil hors du domaine « buero » est refusé, et rien n'est écrit", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    setVerlaufAkteur({ name: "Petra Verwaltung", rolle: "verwaltung", drole: "verwaltung" });
    await expect(bueroRepository.konditionEntfernen("m1", "Petra", "Motif"))
      .rejects.toThrow(/Berechtigung/);
    expect((await bueroRepository.konfigListe()).m1).toBeTruthy();
    // Une seule trace : la pose d'origine, jamais le refus (le refus de
    // droit se journalise à part, par `zugriffVerweigert`, pas au domaine
    // « lohn »).
    expect(await spuren()).toHaveLength(1);
  });

  it("master, chefin et lohn — les trois profils de `konditionSetzen` — gardent le droit", async () => {
    for (const drole of ["master", "chefin", "lohn"]) {
      Object.keys(MEM).forEach((k) => delete MEM[k]);
      await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
      setVerlaufAkteur({ name: "X", rolle: drole, drole });
      await expect(bueroRepository.konditionEntfernen("m1", "X", "Motif")).resolves.toBe(true);
      setVerlaufAkteur(null);
    }
  });

  it("hors session (aucun `drole`), la garde se tait — comme `konditionSetzen`", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await expect(bueroRepository.konditionEntfernen("m1", "Banc", "Motif")).resolves.toBe(true);
  });
});

describe("konditionEntfernen — ⑤ idempotence : un second retrait ne duplique rien", () => {
  it("le second retrait de la MÊME clé retombe sur « Keine Kondition vorhanden »", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Premier retrait");
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Second retrait"))
      .rejects.toThrow(/Keine Kondition vorhanden/);
    // Une seule trace de retrait — le second appel refusé n'en ajoute pas.
    const v = await spuren();
    expect(v.filter((x) => x.aktion === "buero_kondition_entfernt")).toHaveLength(1);
  });
});

describe("konditionEntfernen — ⑥ le mois clos gèle le retrait", () => {
  it("un mois clos refuse le retrait d'une condition posée pour CE mois", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro", "2026-08");
    await bueroRepository.monatSchliessen("2026-08", "Lohnbüro", "master");
    await expect(bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Motif", "2026-08"))
      .rejects.toThrow(/geschlossen/);
    // La condition tient toujours — le mois clos a protégé l'écriture.
    expect((await bueroRepository.konfigListe()).m1).toBeTruthy();
  });
});

describe("konditionEntfernen — ⑦ le Verlauf porte l'avant, et un après vide", () => {
  it("la trace nomme l'ancien modus/fixgehalt, et `nachher` est null", async () => {
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro");
    await bueroRepository.konditionEntfernen("m1", "Lohnbüro", "Falsch angelegt");
    const v = await spuren();
    const ligne = v.find((x) => x.aktion === "buero_kondition_entfernt");
    expect(ligne).toBeTruthy();
    expect(ligne.domaene).toBe("lohn");
    expect(ligne.ref).toBe("m1");
    expect(ligne.grund).toBe("Falsch angelegt");
    expect(ligne.vorher).toContain("\"fixgehalt\":2400");
    expect(ligne.nachher).toBeNull();
  });
});
