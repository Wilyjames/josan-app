// ============================================================
//  05.09.2026 · S44 — « DER ABGELAUFENE TÜV SAGT NEIN BIS AN DIE TANKSÄULE »
//  Cellule « Fuhrpark (QR) » du tableau d'impact :
//
//    | Fuhrpark (QR) | L'Übernahme self-service refuse AVEC LA DATE
//    | Écran de scan, message de refus | « TÜV abgelaufen seit 31.08.2026 » |
//
//  Signature d'échec nommée par le scénario : « le refus s'affiche sans sa
//  date ». Terrain : « Lun. 07.09, 05:50 — Kai Braun, sur le parking de
//  Hildesheim, scanne le QR du véhicule pour l'Übernahme self-service. Refus
//  à l'écran, avec sa date. Il ne prend pas le fourgon. »
//
//  CE QUI A ÉTÉ MESURÉ AVANT LE CORRECTIF. Le QR du pare-brise mène à
//  `?fz=<id>` → `MaFahrzeugPanel` → `FahrzeugProtokollSheet`. Ce sheet
//  affichait à l'entrée l'état du FÜHRERSCHEIN (n°332, avec sa date) et rien
//  du TÜV : le protocole s'ouvrait en entier sur un véhicule interdit de
//  route — kilométrage, réservoir, état, deux clauses, signature au doigt —
//  et le refus n'arrivait qu'au bout, levé par `protokollAnlegen`, sans
//  jamais nommer depuis quand.
//
//  Le n°331 avait corrigé la MÊME cécité sur l'AUTRE surface (la liste
//  « ÜBERGABE / RÜCKGABE JE FAHRZEUG » du Fuhrpark-Manager). Le sheet — celui
//  que le salarié ouvre seul, sur un parking, à 05:50 — était resté muet.
//
//  CE QUI N'EST PAS TOUCHÉ, et pourquoi :
//   · `fahrzeugNutzungssperre` garde son mot à la lettre : c'est la SERRURE
//     (traduite en six langues, la Zuordnung et le dépôt s'y assoient). Le
//     banc n°331 la pointe caractère pour caractère et reste vert.
//   · la RÜCKGABE reste possible sur un TÜV dépassé (n°331 ⑦) : c'est le seul
//     geste qui sort la voiture de la circulation.
//   · les dates ne sont JAMAIS figées ici (bord ④ du scénario) : chaque cas
//     calcule son échéance depuis l'horloge injectée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  tuevDatumLabel, tuevSperrGrund, fahrzeugNutzungssperre, tuevInfo,
  TUEV_SEIT_WORT, TUEV_SPERR_HINWEIS,
} from "../logic.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

const VUE = readFileSync(new URL("../components/FahrzeugProtokollSheet.jsx", import.meta.url), "utf8");

// Horloge du scénario : lundi 07.09.2026, 05:50 sur le parking de Hildesheim.
const PARKPLATZ = new Date("2026-09-07T05:50:00");
// Bord ④ : rien n'est figé — l'échéance se fabrique depuis l'horloge.
const tagVor = (n, ab = PARKPLATZ) => {
  const d = new Date(ab); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : le refus porte sa date, et il la porte JUSTE.
// ════════════════════════════════════════════════════════════
describe("S44 · UNIT — « TÜV abgelaufen seit <date> »", () => {
  it("① la date se lit comme on l'écrit en Allemagne, sans glisser d'un jour", () => {
    expect(tuevDatumLabel("2026-08-31")).toBe("31.08.2026");
    expect(tuevDatumLabel("2026-01-01")).toBe("01.01.2026");
    // Un horodatage complet ne doit pas se replier sur la veille (fuseau).
    expect(tuevDatumLabel("2026-08-31T23:30:00Z")).toBe("31.08.2026");
    expect(tuevDatumLabel(null)).toBe("");
  });

  it("② P-FZ-HAN-JS-207 (TÜV 31.08.2026) refuse le 07.09 EN NOMMANT LE 31.08", () => {
    const p207 = { id: "p207", kennzeichen: "P-FZ-HAN-JS-207", tuevBis: "2026-08-31" };
    const g = tuevSperrGrund(p207, PARKPLATZ);
    expect(g, "le refus existe").not.toBeNull();
    expect(g.wort).toBe(TUEV_SEIT_WORT);
    expect(g.datum).toBe("31.08.2026");
    expect(g.hinweis).toBe(TUEV_SPERR_HINWEIS);
    // La phrase que l'homme lit sur le parking, mot pour mot.
    expect(`${g.wort} ${g.datum}`).toBe("TÜV abgelaufen seit 31.08.2026");
    expect(g.tage, "sept jours de retard").toBe(-7);
  });

  it("③ P-FZ-HAN-JS-412 (TÜV 30.09.2026) ne refuse rien — il se prend", () => {
    const p412 = { id: "p412", kennzeichen: "P-FZ-HAN-JS-412", tuevBis: "2026-09-30" };
    expect(tuevSperrGrund(p412, PARKPLATZ)).toBeNull();
    expect(tuevInfo(p412.tuevBis, PARKPLATZ).stufe).toBe("bald");
  });

  it("④ sans date de TÜV, personne n'est déclaré hors-la-loi", () => {
    expect(tuevSperrGrund({ id: "p88", tuevBis: null }, PARKPLATZ)).toBeNull();
    expect(tuevSperrGrund(null, PARKPLATZ)).toBeNull();
  });

  it("⑤ le jour de l'échéance on roule encore ; le lendemain, le refus date", () => {
    expect(tuevSperrGrund({ tuevBis: tagVor(0) }, PARKPLATZ)).toBeNull();
    const g = tuevSperrGrund({ tuevBis: tagVor(1) }, PARKPLATZ);
    expect(g.tage).toBe(-1);
    expect(g.datum).toBe(tuevDatumLabel(tagVor(1)));
  });

  it("⑥ bord ④ — rien n'est figé : la même fiche, deux horloges, deux verdicts", () => {
    // BUGS-947 (16.10.2026) — LES DEUX HORLOGES SONT CELLES DE BERLIN. Elles
    // etaient ecrites sans decalage, donc interpretees a l heure du POSTE :
    // sous TZ=UTC, « le 31.08 a 23 h 59 » devenait le 1er septembre a 01 h 59
    // a Berlin, et la clause reprochait au code d avoir refuse… a juste titre.
    // Le soir du 31 et les quatre minutes apres minuit dont parle le bord ④
    // sont allemands : ils portent maintenant +02:00. La promesse mesuree ne
    // bouge pas — elle vaut sous n importe quel fuseau.
    const f = { tuevBis: "2026-08-31" };
    expect(tuevSperrGrund(f, new Date("2026-08-31T23:59:00+02:00"))).toBeNull();
    expect(tuevSperrGrund(f, new Date("2026-09-01T00:04:00+02:00")).datum).toBe("31.08.2026");
  });

  it("⑦ la SERRURE n'a pas bougé — le n°331 reste vert, mot pour mot", () => {
    const f = { tuevBis: "2026-08-31" };
    expect(fahrzeugNutzungssperre(f, PARKPLATZ))
      .toBe("TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)");
    // Les deux disent le même fait : jamais l'une sans l'autre.
    expect(!!tuevSperrGrund(f, PARKPLATZ)).toBe(!!fahrzeugNutzungssperre(f, PARKPLATZ));
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — L'ÉCRAN : ce que le scan ouvre, et ce qu'il montre.
// ════════════════════════════════════════════════════════════
describe("S44 · ÉCRAN — le sheet du QR self-service", () => {
  it("⑧ il interroge la serrure du véhicule, comme il interroge déjà le permis", () => {
    expect(VUE).toContain("tuevSperrGrund");
    expect(VUE, "et il l'interroge sur LE véhicule scanné").toContain("tuevSperrGrund(fahrzeug)");
  });

  it("⑨ il montre le mot ET la date — le mot traduit, la date nue", () => {
    expect(VUE, "le mot passe par tt()").toMatch(/tt\(tuevSperre\.wort\)/);
    expect(VUE, "la date ne passe PAS par tt()").toMatch(/\{tuevSperre\.datum\}/);
    expect(VUE, "et le conseil est traduit aussi").toMatch(/tt\(tuevSperre\.hinweis\)/);
    expect(VUE, "jamais tt() sur la date").not.toMatch(/tt\(tuevSperre\.datum\)/);
  });

  // 01.10.2026 · Wortlaut 318 — CE POINT CHERCHAIT LE BOUTON PAR SA LISTE DE
  //  CLASSES EXACTE, `className="btn-prim"`. Le jour où ce bouton a dû DIRE
  //  qu'il veut la pleine largeur — parce que `.btn-prim` ne la prend plus
  //  d'office — la chaîne ne collait plus et le point a rougi pour un ajout
  //  parfaitement conforme. C'est le même tort que celui que ⑪ raconte juste
  //  en dessous : ce qui est épinglé doit être la RÈGLE, pas la forme du jour.
  //  Il cherche donc le bouton principal par ce qu'il EST — un bouton dont le
  //  verrou porte la garde du TÜV — et il tient la règle : l'Übernahme est
  //  inerte tant que le TÜV est dépassé.
  it("⑩ l'Übernahme est inerte tant que le TÜV est dépassé", () => {
    const boutons = [...VUE.matchAll(/<button className="btn-prim[^"]*" disabled=\{([\s\S]{0,220})/g)];
    expect(boutons.length, "le geste principal du sheet a disparu").toBeGreaterThan(0);
    const verrou = boutons.map((m) => m[1]).join(" | ");
    expect(verrou).toContain("art === \"uebernahme\" && tuevSperre");
  });

  it("⑪ la RÜCKGABE, elle, reste signable (doctrine n°331 ⑦)", () => {
    // La ligne de refus comme le verrou du bouton sont tous deux gardés par
    // `art === "uebernahme"` : aucun des deux ne pèse sur la restitution.
    //
    // 11.09.2026 (S38) — CE QUI EST MESURÉ A CHANGÉ DE NATURE, ET C'EST UN
    // GAIN. Le cas épinglait le NOMBRE 2. Le jour où le bouton a reçu son
    // motif (« un refus exige son motif »), une TROISIÈME mention du TÜV est
    // apparue — gardée comme les deux autres — et le cas a rougi pour un
    // ajout parfaitement conforme à sa propre doctrine. Un nombre écrit à la
    // main n'était pas la règle : la règle est que CHAQUE endroit qui juge
    // `tuevSperre` soit gardé par `uebernahme`. C'est donc l'ÉGALITÉ des
    // deux comptes qui est exigée, et elle tiendra au quatrième endroit.
    const gardes = (VUE.match(/art === "uebernahme" && tuevSperre/g) || []).length;
    // Les usages en CONDITION (pas `tuevSperre.wort` & co., qui vivent déjà
    // à l'intérieur d'une branche gardée, ni la ligne de définition).
    const juges = (VUE.match(/tuevSperre(?![.\w]|\s*=[^=])/g) || []).length;
    expect(gardes, "l'affichage, le verrou du bouton ET son motif").toBe(3);
    expect(juges, "aucun jugement du TÜV hors de la garde « uebernahme »").toBe(gardes);
    expect(VUE).not.toMatch(/art === "rueckgabe" && tuevSperre/);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 3 — KETTE : le VRAI dépôt, du semis au refus.
// ════════════════════════════════════════════════════════════
describe("S44 · KETTE — de la fiche véhicule au parking", () => {
  const semer = (kennzeichen, tuevBis) => fuhrparkRepository.speichern(
    { kennzeichen, name: "P-KETTE S44", typ: "auto", status: "verfuegbar", tuevBis });

  it("⑫ le dépôt garde le tuevBis, et le sheet a de quoi nommer la date", async () => {
    const fz = await semer("P-FZ-HAN-JS-207", "2026-08-31");
    const S = await fuhrparkRepository.uebersicht();
    const persiste = S.fahrzeuge.find((x) => x.id === fz.id);
    expect(persiste.tuevBis).toBe("2026-08-31");
    const g = tuevSperrGrund(persiste, PARKPLATZ);
    expect(`${g.wort} ${g.datum}`).toBe("TÜV abgelaufen seit 31.08.2026");
  });

  it("⑬ bord ① — double scan de -207 : deux refus, ZÉRO écriture", async () => {
    const fz = await semer("P-FZ-HAN-JS-207", tagVor(7));
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun",
      { nummer: "P-KETTE-S44-FS", klasse: "B", gueltigBis: "2030-12-31" });
    const scan = () => fuhrparkRepository.protokollAnlegen({ fahrzeugId: fz.id,
      art: "uebernahme", maId: "p-ma-braun", maName: "P-MA-BRAUN", km: 71400,
      tank: "voll", zustand: "in Ordnung", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-p-kette-s44", wer: "P-MA-BRAUN" });
    await expect(scan()).rejects.toThrow(/TÜV abgelaufen/);
    await expect(scan()).rejects.toThrow(/TÜV abgelaufen/);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.protokolle, "il n'a pas pris le fourgon").toHaveLength(0);
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId).toBeNull();
  });

  it("⑭ -412 se prend : le refus ne mord que la voiture concernée", async () => {
    // 01.10.2026 : ce cas passe par la porte réelle, qui juge avec l'horloge
    // d'aujourd'hui (pas PARKPLATZ). Un TÜV écrit en dur au 30.09.2026 était
    // valide le jour du banc et échu le lendemain : le banc rougissait sans
    // qu'une ligne de src/ ait bougé. Le TÜV se fabrique depuis l'horloge :
    // encore valable vingt jours, donc « bald », donc accepté.
    const tuevBald = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
    const fz = await semer("P-FZ-HAN-JS-412", tuevBald);
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-braun",
      { nummer: "P-KETTE-S44-FS", klasse: "B", gueltigBis: "2030-12-31" });
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: fz.id,
      art: "uebernahme", maId: "p-ma-braun", maName: "P-MA-BRAUN", km: 84210,
      tank: "voll", zustand: "in Ordnung", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-p-kette-s44-412", wer: "P-MA-BRAUN" });
    expect(p.km).toBe(84210);
    expect(p.kennzeichen).toBe("P-FZ-HAN-JS-412");
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId).toBe("p-ma-braun");
  });
});
