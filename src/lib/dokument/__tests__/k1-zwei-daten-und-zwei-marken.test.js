// ============================================================
//  K1 · 01.10.2026 — DEUX DATES QUI SE NOMMENT, ET DEUX MARQUES DE GROUPE.
//  (Décisions 27 et 30 du 01.10.2026, tranchées sur délégation :
//  `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`.)
//
//  DÉCISION 27, mot pour mot : « Les deux dates se montrent, et chacune dit
//  laquelle elle est. Aujourd'hui l'écran rend la date d'émission si elle est
//  connue, sinon le jour de la saisie, et rien ne dit laquelle on regarde.
//  […] Désormais la fiche porte "émis le" quand la date d'émission existe,
//  "déposé le" toujours, et quand l'émission est inconnue elle s'écrit
//  "émission inconnue" et non une date empruntée. »
//
//  CE QUE CE BANC TIENT POUR LA 27 : la couche ne fournit JAMAIS une date
//  empruntée. Trois états, séparés par `quelleFeld` — émission connue ;
//  émission que la source devrait porter et ne porte pas ; source qui n'a
//  aucune notion d'émission. Le piège mesuré ici est celui que le centre
//  tendait vraiment : pour un Nachweis, sa colonne « date » retombe sur
//  l'ÉCHÉANCE (`ablauf`), et pour une pièce du personnel sur le jour de la
//  SAISIE (`createdAt`). Ni l'une ni l'autre n'est une émission.
//
//  DÉCISION 30, mot pour mot : « Une référence dans chaque groupe traversé, et
//  le groupe du début porte la pièce. […] La référence dans le second groupe
//  porte la mention "commencé le mois précédent" pour qu'on ne la compte pas
//  deux fois. »
//
//  CE QUE CE BANC TIENT POUR LA 30 : chaque exemplaire dit ce qu'il est, et
//  `gesamt` NE BOUGE PAS — c'est la garde que la marque pouvait casser sans
//  qu'on le voie, puisqu'un total compte des `wurzel` et non des exemplaires.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : les mots « émis le », « déposé le » et
//  « émission inconnue » s'écrivent à l'écran, qui n'est pas à cette fenêtre.
//  Ici on mesure ce que la couche FOURNIT à cet écran.
//
//  DONNÉES INVENTÉES : « Mitarbeiter Muster », « Musterstadt », A-MUSTER-40.
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumentEintraege, leseDatencenter, gruppieren } from "../leser.js";
import { ausLeserEintrag, alsLeserEintrag, aktuelleRegisterVersion } from "../register.js";
import { sammleDokumente, wendeOverlayAn } from "../../../modules/datencenter/logic.js";
import { weeks, quellen, K0 } from "./_k0-welt.js";

/** Un monde minuscule, bâti pour CES deux décisions. */
function welt({ ausgestelltAm = null, createdAt = "2026-09-20T08:00:00.000Z" } = {}) {
  return {
    lnState: {}, fuelreq: null, fuhrpark: null,
    verwaltung: {
      maDokumente: [{
        id: "m-muster", mitarbeiterId: "ma-muster", dateiId: "f-muster", fname: "Sehtest G25.pdf",
        ...(ausgestelltAm ? { ausgestelltAm } : {}), createdAt, ablaufAm: "2026-12-31",
      }],
      dokumentTypen: [],
    },
    antraege: [],
    qualis: [{ id: "q-muster", maId: "ma-muster", name: "Sehtest G25", fileId: "f-quali", ablauf: "2026-11-30" }],
    lohn: [], fotos: {}, rechnungZuordnung: {},
    mitarbeiter: [{ id: "ma-muster", name: "Mitarbeiter Muster" }],
    anschlaege: [], berichte: [], lohnExporte: [], dokumentationen: [], archivierte: [],
    ausgangsdokumente: [],
    _stand: { gelesenAm: "2026-10-01T05:00:00.000Z", fehlendeQuellen: [] },
  };
}

const lies = (q) => dokumentEintraege({
  dokumente: wendeOverlayAn(sammleDokumente({ weeks: [], ...q }), {}, { statusOverlay: {} }),
  quellen: q, weeks: [],
});
const von = (eintraege, praefix) => eintraege.find((e) => e.herkunft.modul === praefix);

// ============================================================
describe("DÉCISION 27 · la couche ne fournit jamais une date empruntée", () => {
  it("émission CONNUE : elle se rend, et la réception ne la recopie pas", () => {
    const e = von(lies(welt({ ausgestelltAm: "2025-10-10" })), "md");
    expect(e.ausgestellt).toEqual({ am: "2025-10-10", quelleFeld: "ausgestelltAm" });
    // « déposé le » n'est pas « émis le » : la réception reste inconnue ici,
    // elle ne prend pas la date d'émission.
    expect(e.eingangAm).toBe(null);
  });

  it("émission INCONNUE : le jour de la saisie n'est PAS recopié à sa place", () => {
    const e = von(lies(welt({ ausgestelltAm: null, createdAt: "2026-09-20T08:00:00.000Z" })), "md");
    expect(e.ausgestellt.am, "le createdAt a été emprunté comme date d'émission").toBe(null);
    // Et le champ est tout de même NOMMÉ : la source devrait le porter.
    // C'est ce qui permet d'écrire « émission inconnue » plutôt que de se taire.
    expect(e.ausgestellt.quelleFeld).toBe("ausgestelltAm");
  });

  it("une source SANS notion d'émission le dit, et son échéance n'en tient pas lieu", () => {
    const e = von(lies(welt()), "quali");
    expect(e.ausgestellt).toEqual({ am: null, quelleFeld: null });
    // Le piège réel : la colonne « date » du centre retombe sur l'ÉCHÉANCE
    // pour un Nachweis (Q40). Une échéance n'est pas une émission.
    expect(e.ausgestellt.am).not.toBe("2026-11-30");
  });

  it("les trois états se distinguent l'un de l'autre, et aucun ne se confond", () => {
    const connue = von(lies(welt({ ausgestelltAm: "2025-10-10" })), "md").ausgestellt;
    const vide = von(lies(welt({ ausgestelltAm: null })), "md").ausgestellt;
    const absente = von(lies(welt()), "quali").ausgestellt;
    expect([connue.am, vide.am, absente.am]).toEqual(["2025-10-10", null, null]);
    expect([connue.quelleFeld, vide.quelleFeld, absente.quelleFeld])
      .toEqual(["ausgestelltAm", "ausgestelltAm", null]);
  });

  it("un document qui SORT de la maison est émis le jour de son tirage", () => {
    const e = leseDatencenter({ quellen, weeks }).eintraege.find((x) => x.richtung === "ausgang");
    expect(e.ausgestellt.quelleFeld).toBe("ausgabe.am");
    expect(e.ausgestellt.am).toBe("2026-09-29");
  });

  it("toute entrée porte le champ : il n'y a pas de pièce sans réponse à la question", () => {
    for (const e of leseDatencenter({ quellen, weeks }).eintraege) {
      expect(e.ausgestellt, e.wurzel).toBeTruthy();
      expect("am" in e.ausgestellt && "quelleFeld" in e.ausgestellt, e.wurzel).toBe(true);
    }
  });

  it("le REGISTRE la porte aussi : la version la garde, et la relecture la rend", () => {
    const e = von(lies(welt({ ausgestelltAm: "2025-10-10" })), "md");
    const s = ausLeserEintrag(e, { jetzt: "2026-10-01T05:00:00.000Z", von: "Semis K1" });
    expect(aktuelleRegisterVersion(s.fiche).ausgestellt).toEqual({ am: "2025-10-10", quelleFeld: "ausgestelltAm" });
    expect(alsLeserEintrag(s.fiche, []).ausgestellt).toEqual({ am: "2025-10-10", quelleFeld: "ausgestelltAm" });
    // Une fiche sans version ne ment pas davantage : elle rend les deux nuls.
    expect(alsLeserEintrag({ wurzel: "dr:q:leer" }, []).ausgestellt).toEqual({ am: null, quelleFeld: null });
  });
});

// ============================================================
describe("DÉCISION 30 · le groupe du début porte la pièce, les autres la référence", () => {
  /** Un LN de Musterstadt, du 28 septembre au 2 octobre : il traverse deux
   *  mois, deux semaines ISO, et cinq jours. */
  const chevauchend = {
    wurzel: "ln:A-MUSTER-40", herkunft: { modul: "ln", quelleIds: ["ln:A-MUSTER-40"] },
    leistung: { von: "2026-09-28", bis: "2026-10-02", sids: [],
      tage: ["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02"] },
  };
  const einzeln = {
    wurzel: "ln:A-MUSTER-41", herkunft: { modul: "ln", quelleIds: ["ln:A-MUSTER-41"] },
    leistung: { von: "2026-10-05", bis: "2026-10-05", sids: [], tage: ["2026-10-05"] },
  };

  it("par mois : la pièce est dans les DEUX mois, septembre la porte, octobre la référence", () => {
    const g = gruppieren([chevauchend], { nach: "monat" });
    expect(g.gruppen.map((x) => x.schluessel).sort()).toEqual(["2026-09", "2026-10"]);
    const sep = g.gruppen.find((x) => x.schluessel === "2026-09").eintraege[0];
    const okt = g.gruppen.find((x) => x.schluessel === "2026-10").eintraege[0];
    expect(sep.imGruppe).toEqual({ beginnt: true, fortsetzung: false, beginntIn: "2026-09" });
    expect(okt.imGruppe).toEqual({ beginnt: false, fortsetzung: true, beginntIn: "2026-09" });
    // La référence NOMME le groupe où la pièce a commencé : c'est de là que
    // l'écran tire « commencé le mois précédent ».
    expect(okt.imGruppe.beginntIn).toBe("2026-09");
  });

  it("ET ELLE NE COMPTE QU'UNE FOIS : `gesamt` ne bouge pas quand les marques existent", () => {
    const g = gruppieren([chevauchend, einzeln], { nach: "monat" });
    const exemplaires = g.gruppen.reduce((n, x) => n + x.eintraege.length, 0);
    expect(exemplaires, "le monde doit bien produire plus d'exemplaires que de pièces").toBe(3);
    expect(g.gesamt, "une pièce comptée deux fois parce qu'elle traverse deux mois").toBe(2);
    // Et un seul exemplaire par pièce porte la marque du début.
    const debuts = g.gruppen.flatMap((x) => x.eintraege).filter((e) => e.imGruppe.beginnt);
    expect(debuts.map((e) => e.wurzel).sort()).toEqual(["ln:A-MUSTER-40", "ln:A-MUSTER-41"]);
  });

  it("une pièce d'un seul groupe commence dans le sien, et n'est la suite de rien", () => {
    const g = gruppieren([einzeln], { nach: "monat" });
    expect(g.gruppen[0].eintraege[0].imGruppe).toEqual({ beginnt: true, fortsetzung: false, beginntIn: "2026-10" });
  });

  it("par semaine et par jour, la même règle, et le début est le plus ANCIEN", () => {
    const wochen = gruppieren([chevauchend], { nach: "woche" });
    const beginnW = wochen.gruppen.flatMap((x) => x.eintraege).filter((e) => e.imGruppe.beginnt);
    expect(beginnW.length).toBe(1);
    expect(beginnW[0].imGruppe.beginntIn).toBe("2026-W40");
    const tage = gruppieren([chevauchend], { nach: "tag" });
    expect(tage.gruppen.length).toBe(5);
    const beginnT = tage.gruppen.flatMap((x) => x.eintraege).filter((e) => e.imGruppe.beginnt);
    expect(beginnT.length).toBe(1);
    expect(beginnT[0].imGruppe.beginntIn).toBe("2026-09-28");
  });

  it("une pièce sans date sur l'axe reste intacte dans `ohneDatum` : aucune marque inventée", () => {
    const ohne = { wurzel: "x:1", herkunft: { modul: "x", quelleIds: ["x:1"] }, leistung: null };
    const g = gruppieren([ohne], { nach: "monat" });
    expect(g.ohneDatum[0]).toBe(ohne);
    expect("imGruppe" in g.ohneDatum[0]).toBe(false);
  });

  it("l'entrée d'origine n'est pas modifiée : la marque vit sur l'exemplaire du groupe", () => {
    gruppieren([chevauchend], { nach: "monat" });
    expect("imGruppe" in chevauchend).toBe(false);
  });

  it("sur le vrai monde, le total reste celui des racines", () => {
    const { eintraege } = leseDatencenter({ quellen, weeks });
    for (const nach of ["tag", "woche", "monat", "jahr"]) {
      const g = gruppieren(eintraege, { nach });
      expect(g.gesamt, nach).toBe(new Set(eintraege.map((e) => e.wurzel)).size);
    }
    // Le LN du monde de K0 couvre trois jours : trois exemplaires, une racine.
    const parTag = gruppieren(eintraege, { nach: "tag" });
    const ln = parTag.gruppen.flatMap((x) => x.eintraege).filter((e) => e.wurzel === `ln:${K0}|0`);
    expect(ln.length).toBe(3);
    expect(ln.filter((e) => e.imGruppe.beginnt).length).toBe(1);
  });
});
