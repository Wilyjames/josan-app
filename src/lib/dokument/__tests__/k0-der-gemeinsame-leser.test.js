// ============================================================
//  K0 · 30.09.2026 — le lecteur commun `dokumentLeser` (concept Datencenter,
//  clause 267, §6). Wortlaut 267 : « chaque autre abteilung n ont plus a faire
//  des copie particulier mais pointe juste leur zeiger dans le document sur le
//  datencenter ».
//
//  Ce banc joue le contrat sur le monde `_k0-welt.js` : aucune pièce du centre
//  ne se perd, la copie C1 se lit comme UN document et deux Zeiger, les
//  représentations C2 se réunissent, une source disparue ne se relie à rien,
//  l'inconnu reste inconnu, et le rangement de la clause 266 compte une pièce
//  une fois. Un banc n'est pas un navigateur : aucun écran n'est joué ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { sammleDokumente, wendeOverlayAn } from "../../../modules/datencenter/logic.js";
import { leseDatencenter, dokumentEintraege, liste, fuerObjekt, fuerDokument, gruppieren, stand,
  dokumentLeser, LESER_VERSION } from "../leser.js";
import { weeks, quellen, WTAG, K0, K1 } from "./_k0-welt.js";

const zeilen = () => wendeOverlayAn(sammleDokumente({ weeks, ...quellen }), {}, { statusOverlay: {} });
const { eintraege } = leseDatencenter({ quellen, weeks });
const von = (quelleId) => eintraege.find((e) => e.herkunft.quelleIds.includes(quelleId));

describe("aucune pièce du centre ne se perd (condition de sortie de K0)", () => {
  it("le monde porte bien des lignes (témoin positif)", () => {
    expect(zeilen().length).toBeGreaterThanOrEqual(9);
  });

  it("chaque ligne de sammleDokumente est dans exactement une entrée", () => {
    const ids = zeilen().map((d) => d.id).sort();
    const vus = eintraege.flatMap((e) => e.herkunft.quelleIds).sort();
    expect(vus).toEqual(ids);
  });

  it("chaque fichier d'une ligne se retrouve dans son entrée", () => {
    for (const d of zeilen().filter((x) => x.dateiId)) {
      expect(von(d.id).dateien.map((f) => f.dateiId)).toContain(d.dateiId);
    }
  });

  it("la composition leseDatencenter égale le lecteur appliqué aux lignes du centre", () => {
    expect(dokumentEintraege({ dokumente: zeilen(), quellen, weeks })).toEqual(eintraege);
  });
});

describe("C1 : un papier LN rattaché à deux Kästen est UN document", () => {
  const e = von(`ln:${K0}|0`);

  it("les deux fiches state:ln se lisent comme une entrée, un fichier, deux Zeiger", () => {
    expect(von(`ln:${K1}|0`)).toBe(e);
    expect(e.zusammengefuehrt).toBe(true);
    expect(e.herkunft.quelleIds).toEqual([`ln:${K0}|0`, `ln:${K1}|0`]);
    expect(e.dateien).toEqual([{ dateiId: "f-ln", rolle: "original", format: null, groesse: null, hash: null }]);
    expect(e.zeiger.map((z) => z.ziel)).toEqual([{ art: "kasten", id: K0 }, { art: "kasten", id: K1 }]);
  });

  it("l'acceptation vaut pour un usage : chaque Zeiger garde l'état de sa fiche", () => {
    expect(e.zeiger.map((z) => z.stand)).toEqual(["akzeptiert", "hochgeladen"]);
    expect(e.zustand.bearbeitung).toBe("uneinheitlich");
    expect(e.zustand.jeQuelle).toEqual({ [`ln:${K0}|0`]: "bearbeitet", [`ln:${K1}|0`]: "neu" });
  });

  it("chaque Zeiger vise les Schichten persistantes de ses jours", () => {
    expect(e.zeiger[0].sids).toEqual(["s1-a0", "s1-a1", "s1-a2"]);
    expect(e.zeiger[1].sids).toEqual(["s1-b0", "s1-b1"]);
    expect(e.zeiger.every((z) => z.rolle === "decktSchichten" && z.bestaetigt && z.herkunft === "quelle")).toBe(true);
  });

  it("la période couverte est la réunion des jours, jamais le jour de dépôt", () => {
    expect(e.leistung.tage).toEqual(["2026-09-28", "2026-09-29", "2026-09-30"]);
    expect(e.leistung.von).toBe("2026-09-28");
    expect(e.leistung.bis).toBe("2026-09-30");
    expect(e.eingangAm).toBe("2026-09-30T08:00:00.000Z");
  });
});

describe("C2 : les représentations d'un même document se réunissent", () => {
  it("un Tankbeleg à deux fichiers est une entrée à deux fichiers", () => {
    const e = von("tb:b1");
    expect(von("tb:b1#2")).toBe(e);
    expect(e.wurzel).toBe("tb:b1");
    expect(e.dateien.map((d) => d.dateiId)).toEqual(["f-t1", "f-t2"]);
    expect(e.zeiger.map((z) => `${z.ziel.art}:${z.ziel.id}`)).toEqual(["beleg:b1", `kasten:${K0}`]);
  });

  it("le PDF tiré et le retour signé d'une version sont une entrée à deux rôles", () => {
    const e = von("ausgangsdokument:dok-1");
    expect(von("ausgangsdokument-rueckgabe:dok-1")).toBe(e);
    expect(e.dateien.map((d) => `${d.rolle}:${d.dateiId}`)).toEqual(["ausgabe:f-aus", "rueckgabe:f-rueck"]);
    expect(e.wurzelArt).toBe("persistent");
    expect(e.richtung).toBe("ausgang");
    expect(e.versionId).toBe("dok-1");
    expect(e.zustand.objekt).toBe("unterschrieben");
  });

  it("deux versions restent deux papiers, et la fiche ouvre celle qui fait foi", () => {
    const v2 = von("ausgangsdokument:dok-2");
    expect(v2).not.toBe(von("ausgangsdokument:dok-1"));
    expect(v2.wurzel).toBe("dok-1");
    expect(v2.aktuelleVersionId).toBe("dok-2");
    const fiche = fuerDokument(eintraege, "dok-1", { quellen });
    expect(fiche.eintrag.versionId).toBe("dok-2");
    expect(fiche.versionen.map((v) => v.version)).toEqual([1, 2]);
  });

  it("les amarres durables du document sortant deviennent ses Zeiger", () => {
    const e = von("ausgangsdokument:dok-1");
    const ziele = e.zeiger.map((z) => `${z.ziel.art}:${z.ziel.id}:${z.rolle}`);
    expect(ziele).toContain("akte:AKTE-2026-0001:betrifft");
    expect(ziele).toContain(`kasten:${K0}:decktSchichten`);
    expect(ziele).toContain("dokument:dok-1:rueckgabeVon");
    expect(e.leistung).toEqual({ von: "2026-09-28", bis: "2026-09-29", sids: ["s1-a0", "s1-a1"], tage: ["2026-09-28", "2026-09-29"] });
  });
});

describe("une source disparue ne se relie pas par position (C5, S77)", () => {
  it("la pièce d'un Kasten supprimé n'a ni Zeiger ni période, et le dit", () => {
    const e = von(`ln:${WTAG}|1|3`);
    expect(e.herkunft.quelleVerloren).toBe(true);
    expect(e.zeiger).toEqual([]);
    expect(e.leistung).toBe(null);
    expect(e.zusammengefuehrt).toBe(false);
  });
});

describe("l'inconnu reste inconnu", () => {
  it("une pièce du personnel : son porteur, son échéance, et aucune réception inventée", () => {
    const e = von("md:m1");
    expect(e.zeiger.map((z) => z.ziel)).toEqual([{ art: "person", id: "ma-7" }]);
    expect(e.gueltig).toEqual({ von: null, bis: "2026-10-10", quelleFeld: "ablaufAm" });
    expect(e.eingangAm).toBe(null);
    expect(e.leistung).toBe(null);
    expect(e.deckung).toBe(null);
  });

  it("stand() nomme la source illisible, et ne sait rien d'une lecture d'avant K0", () => {
    expect(stand(quellen)).toEqual({ quelle: "sammleDokumente", leserVersion: LESER_VERSION,
      gelesenAm: "2026-09-30T20:00:00.000Z", fehlendeQuellen: ["state:qualis"] });
    expect(stand({}).fehlendeQuellen).toBe(null);
  });
});

describe("les documents d'un objet (fuerObjekt)", () => {
  it("une Schicht : le LN et la version du document sortant qui la couvrent, rien d'autre", () => {
    const r = fuerObjekt(eintraege, { art: "schicht", id: "s1-a1" }).map((e) => e.herkunft.quelleId);
    expect(r).toEqual([`ln:${K0}|0`, "ausgangsdokument:dok-1", "ausgangsdokument:dok-2"]);
  });

  it("un Kasten : le LN, le Tankbeleg et le document sortant", () => {
    const r = fuerObjekt(eintraege, { art: "kasten", id: K0 }).map((e) => e.wurzel);
    expect(r).toEqual([`ln:${K0}|0`, "tb:b1", "dok-1", "dok-1"]);
  });

  it("une personne : sa pièce", () => {
    expect(fuerObjekt(eintraege, { art: "person", id: "ma-7" }).map((e) => e.wurzel)).toEqual(["md:m1"]);
  });

  it("un stichtag écarte ce qui n'était pas encore reçu", () => {
    const r = fuerObjekt(eintraege, { art: "kasten", id: K0 }, { stichtag: "2026-09-29T23:00:00.000Z" }).map((e) => e.herkunft.quelleId);
    expect(r).not.toContain(`ln:${K0}|0`);
    expect(r).toContain("tb:b1");
  });

  it("un objet sans nature ni identifiant ne rend rien", () => {
    expect(fuerObjekt(eintraege, { art: "", id: "x" })).toEqual([]);
  });
});

describe("le rangement de la clause 266 (gruppieren)", () => {
  it("par semaine, sur la période couverte : le LN est en KW 40, compté une fois", () => {
    const g = gruppieren(eintraege, { nach: "woche" });
    const kw40 = g.gruppen.find((x) => x.schluessel === "2026-W40");
    expect(kw40.eintraege.map((e) => e.wurzel)).toContain(`ln:${K0}|0`);
    expect(g.gesamt).toBe(new Set(eintraege.map((e) => e.wurzel)).size);
  });

  it("par jour : le LN apparaît sous chacun de ses trois jours, et une seule fois au total", () => {
    const g = gruppieren(eintraege, { nach: "tag" });
    const mitLn = g.gruppen.filter((x) => x.eintraege.some((e) => e.wurzel === `ln:${K0}|0`)).map((x) => x.schluessel);
    expect(mitLn).toEqual(["2026-09-30", "2026-09-29", "2026-09-28"]);
  });

  it("une pièce sans date sur l'axe va dans ohneDatum, jamais nulle part", () => {
    const g = gruppieren(eintraege, { nach: "monat" });
    const gruppiert = new Set(g.gruppen.flatMap((x) => x.eintraege.map((e) => e.wurzel)));
    for (const e of eintraege) expect(gruppiert.has(e.wurzel) || g.ohneDatum.includes(e)).toBe(true);
    expect(g.ohneDatum.map((e) => e.wurzel)).toContain("md:m1");
  });

  it("par réception, l'année 2026 porte ce qui a été reçu", () => {
    const g = gruppieren(eintraege, { nach: "jahr", achse: "eingang" });
    expect(g.gruppen.map((x) => x.schluessel)).toEqual(["2026"]);
  });

  it("une semaine à cheval sur deux années prend l'année de son jeudi", () => {
    const e = { wurzel: "x", leistung: { von: "2027-01-01", bis: "2027-01-01", sids: [], tage: ["2027-01-01"] } };
    expect(gruppieren([e], { nach: "woche" }).gruppen[0].schluessel).toBe("2026-W53");
  });

  it("une einteilung inconnue est refusée avec son nom", () => {
    expect(() => gruppieren(eintraege, { nach: "quartal" })).toThrow(/quartal/);
  });
});

describe("la liste de l'écran", () => {
  it("un filtre de période écarte ce qui est hors période et garde l'inconnu, marqué", () => {
    const r = liste(eintraege, { zeitraum: { von: "2026-10-05", bis: "2026-10-11" } });
    expect(r.map((e) => e.wurzel)).not.toContain(`ln:${K0}|0`);
    const md = r.find((e) => e.wurzel === "md:m1");
    expect(md.zeitraumBekannt).toBe(false);
  });

  it("un filtre de catégorie", () => {
    expect(liste(eintraege, { kategorie: "tankbeleg" }).map((e) => e.wurzel)).toEqual(["tb:b1"]);
  });

  it("l'objet dokumentLeser porte toute l'API", () => {
    expect(Object.keys(dokumentLeser).sort()).toEqual(["eintraege", "fuerDokument", "fuerObjekt", "gruppieren", "lesen", "liste", "stand"]);
  });
});
