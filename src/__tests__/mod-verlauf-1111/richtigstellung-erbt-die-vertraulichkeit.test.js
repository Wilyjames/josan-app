// ============================================================
//  11.11.2026 · mod-verlauf — UNE RICHTIGSTELLUNG NE SORT PAS LA DONNÉE DE
//  SA GARDE.
//
//  Monde inventé. La Lohnbuchhaltung pose un Fixgehalt (2400 → 2600) ; la
//  ligne `buero_kondition` est masquée pour le Teamleiter, à l'écran comme
//  au serveur. L'Administrator la corrige (« Fixgehalt 2800 ») : la porte
//  écrit une entrée `eintrag_richtiggestellt` qui RECOPIAIT « 2600 » dans son
//  « avant », le disait dans deux cloches, et que le masque — qui ne regarde
//  que l'action — laissait passer telle quelle, écran et CSV.
//  Même défaut pour une pièce médicale : la ligne d'origine est cachée par
//  le serveur sur `details.kategorie`, la correction ne portait pas la marque.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { mitKorrekturen, istKorrektur, verlaufSuchen } from "../../lib/konsequenzen.js";
import { verlaufRepository, heikleZeile } from "../../modules/verlauf/repository.js";
import { gehaltMaskieren, korrigiertGehalt } from "../../modules/verlauf/lohnMaske.js";
import { verlaufCsvText } from "../../modules/verlauf/csv.js";
import { aktionLabel } from "../../modules/verlauf/aktionen.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Adele Admin", rolle: "master" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _resetDemo(); });

const OHNE_RECHT = ["teamleiter", "einsatzleiter", "verwaltung", "qm", ""];
const MIT_RECHT = ["master", "chefin", "lohn"];
const sicht = (log, drole) => mitKorrekturen(log).map((e) => gehaltMaskieren(e, drole));
const glockenTexte = async () => {
  const alle = [];
  for (const drole of ["master", "chefin", "lohn", "teamleiter", "einsatzleiter", "verwaltung"]) {
    for (const n of await notificationsRepository.list({ art: "dispo", drole })) {
      if (n.typ === "verlauf_richtiggestellt") alle.push(n.text);
    }
  }
  return alle;
};

async function fixgehaltGesetzt() {
  return logEreignis({ domaene: "lohn", aktion: "buero_kondition", akteur: "Lena Lohn", rolle: "lohn", ref: "ma-7",
    vorher: JSON.stringify({ modus: "fix", fixgehalt: 2400 }),
    nachher: JSON.stringify({ modus: "fix", fixgehalt: 2600 }),
    details: { stundenTag: 8, stundenWoche: 40, stundenMonat: 173 } });
}

describe("① Fixgehalt : la correction ne recopie pas le montant", () => {
  it("écran, recherche et CSV du profil sans droit ne portent aucun des trois montants", async () => {
    const orig = await fixgehaltGesetzt();
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "Betrag falsch erfasst", richtig: "Fixgehalt 2800" });
    expect(r.ok, r.fehler || "").toBe(true);
    const log = await verlaufListe();
    expect(log.filter((e) => istKorrektur(e).korrigiert === orig.id)).toHaveLength(1);

    for (const drole of OHNE_RECHT) {
      const s = sicht(log, drole);
      const alles = JSON.stringify(s);
      for (const betrag of ["2400", "2600", "2800"]) {
        expect(alles.includes(betrag), `${drole || "(ohne Profil)"} liest ${betrag}`).toBe(false);
        expect(verlaufSuchen(s, { text: betrag }), `${drole} : la recherche répond sur ${betrag}`).toHaveLength(0);
      }
      const csv = verlaufCsvText(s, (e) => [e.ts, e.domaene, e.aktion, e.akteur, e.rolle, e.vorher, e.nachher, e.grund, ""]);
      expect(/2400|2600|2800/.test(csv), `${drole} : le CSV porte un montant`).toBe(false);
      // la ligne RESTE : qui, quand, le motif, le modus
      const k = s.find((e) => e.aktion === "eintrag_richtiggestellt");
      expect(k.grund).toBe("Betrag falsch erfasst");
      expect(k.akteur).toBe("Adele Admin");
      expect(JSON.parse(k.vorher).modus).toBe("fix");
    }
  });

  it("le profil qui a le droit lit tout — rien ne lui est retiré", async () => {
    const orig = await fixgehaltGesetzt();
    await verlaufRepository.richtigstellen({ original: orig, grund: "Betrag falsch erfasst", richtig: "Fixgehalt 2800" });
    const log = await verlaufListe();
    for (const drole of MIT_RECHT) {
      const s = sicht(log, drole);
      const o = s.find((e) => e.id === orig.id);
      expect(JSON.parse(o.vorher).fixgehalt).toBe(2400);
      expect(JSON.parse(o.nachher).fixgehalt).toBe(2600);
      expect(o.ueberholt).toBe(true);
      const k = s.find((e) => e.aktion === "eintrag_richtiggestellt");
      expect(k.nachher, "le « après » tapé par l'Administrator").toBe("Fixgehalt 2800");
    }
  });

  it("ce qui est ÉCRIT ne porte pas le montant recopié, et les cloches non plus", async () => {
    const orig = await fixgehaltGesetzt();
    await verlaufRepository.richtigstellen({ original: orig, grund: "Betrag falsch erfasst", richtig: "Fixgehalt 2800" });
    const k = (await verlaufListe()).find((e) => e.aktion === "eintrag_richtiggestellt");
    expect(String(k.vorher).includes("2600"), "le serveur ne masque que par action : le montant ne doit pas être dans la correction").toBe(false);
    expect(JSON.parse(k.vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    const texte = await glockenTexte();
    expect(texte.length).toBeGreaterThanOrEqual(2);
    for (const t of texte) {
      expect(/2400|2600|2800/.test(t), t).toBe(false);
      expect(t).toContain("Betrag falsch erfasst");
    }
  });

  it("une correction DÉJÀ écrite (forme d'avant, montant en clair) est masquée à la lecture", () => {
    const alt = { id: "k1", aktion: "eintrag_richtiggestellt", domaene: "lohn", akteur: "Adele Admin", grund: "falsch",
      ref: { korrigiert: "e1" }, vorher: JSON.stringify({ modus: "fix", fixgehalt: 2600 }), nachher: "2800 €",
      details: { art: "korrektur", korrigiert: "e1", richtig: "2800 €", vorher: { aktion: "buero_kondition", text: null, ts: "2026-11-02T08:00:00.000Z" } } };
    expect(korrigiertGehalt(alt)).toBe(true);
    for (const drole of OHNE_RECHT) {
      const m = gehaltMaskieren(alt, drole);
      expect(JSON.stringify(m).includes("2600")).toBe(false);
      expect(JSON.stringify(m).includes("2800")).toBe(false);
      expect(m.grund).toBe("falsch");
      expect(istKorrektur(m)).toEqual({ korrektur: true, korrigiert: "e1" });
    }
    for (const drole of MIT_RECHT) expect(gehaltMaskieren(alt, drole)).toBe(alt);
    expect(alt.nachher, "l'entrée reçue n'est jamais modifiée").toBe("2800 €");
  });

  it("la correction d'une AUTRE ligne n'est pas touchée", () => {
    const x = { id: "k2", aktion: "eintrag_richtiggestellt", vorher: "akzeptiert", nachher: "2600",
      details: { art: "korrektur", korrigiert: "e2", vorher: { aktion: "ist_akzeptiert" } } };
    expect(gehaltMaskieren(x, "teamleiter")).toBe(x);
    expect(korrigiertGehalt({ aktion: "eintrag_richtiggestellt", details: null })).toBe(false);
    expect(korrigiertGehalt({ aktion: "eintrag_richtiggestellt", details: "kaputt" })).toBe(false);
  });
});

describe("② un montant NU se tait aussi — comme au serveur (verlauf_ohne_fixgehalt)", () => {
  const e = (v) => ({ aktion: "buero_kondition", vorher: v, nachher: v });
  it("scalaire JSON : nombre, chaîne, booléen", () => {
    for (const v of ["3500", '"3500 €"', "3500.50", "true", 3500]) {
      expect(gehaltMaskieren(e(v), "teamleiter").vorher, String(v)).toBe("—");
      expect(gehaltMaskieren(e(v), "lohn").vorher).toBe(v);
    }
  });
  it("`null` JSON et l'absence restent ce qu'ils sont", () => {
    expect(gehaltMaskieren(e("null"), "teamleiter").vorher).toBe("null");
    expect(gehaltMaskieren(e(null), "teamleiter").vorher).toBe(null);
  });
});

describe("③ pièce médicale : la correction porte la marque que le serveur lit", () => {
  const medizinisch = () => logEreignis({ domaene: "verwaltung", aktion: "dokument_geloescht", akteur: "Vera Verwaltung",
    rolle: "verwaltung", ref: "dok-9", vorher: "2027-03-01", nachher: null,
    details: { mitarbeiterId: "ma-3", typId: "typ-g25", kategorie: "medizinisch" } });

  it("`details.kategorie = medizinisch` et les identifiants de la pièce sont hérités", async () => {
    const orig = await medizinisch();
    const r = await verlaufRepository.richtigstellen({ original: orig, grund: "falsches Stück gelöscht", richtig: "" });
    expect(r.ok, r.fehler || "").toBe(true);
    const k = (await verlaufListe()).find((e) => e.aktion === "eintrag_richtiggestellt");
    expect(k.details.kategorie).toBe("medizinisch");
    expect(k.details.dokumentId).toBe("dok-9");
    expect(k.details.typId).toBe("typ-g25");
    expect(k.details.mitarbeiterId).toBe("ma-3");
    expect(istKorrektur(k)).toEqual({ korrektur: true, korrigiert: orig.id });
  });

  it("la cloche dit l'acte et le motif, pas l'échéance", async () => {
    const orig = await medizinisch();
    await verlaufRepository.richtigstellen({ original: orig, grund: "falsches Stück gelöscht", richtig: "2027-09-01" });
    const texte = await glockenTexte();
    expect(texte.length).toBeGreaterThanOrEqual(1);
    for (const t of texte) {
      expect(/2027-03-01|2027-09-01/.test(t), t).toBe(false);
      expect(t).toContain("falsches Stück gelöscht");
    }
  });

  it("`medizinisch_geoeffnet` (référence en objet) : même héritage", () => {
    const h = heikleZeile({ aktion: "medizinisch_geoeffnet", ref: { dokumentId: "dok-4", mitarbeiterId: "ma-8" },
      details: { dokumentId: "dok-4", mitarbeiterId: "ma-8", kategorie: "medizinisch" } });
    expect(h.erbe).toEqual({ kategorie: "medizinisch", dokumentId: "dok-4", mitarbeiterId: "ma-8" });
    expect(h.still).toBe(true);
  });

  it("une pièce NON médicale n'hérite rien — on ne nomme pas la personne sur une ligne que rien ne cache", () => {
    const h = heikleZeile({ aktion: "dokument_geloescht", ref: "dok-2",
      details: { mitarbeiterId: "ma-3", typId: "typ-fs", kategorie: "qualifikation" } });
    expect(h.erbe).toEqual({});
    expect(h.medizin).toBe(false);
    expect(h.still, "la cloche tait quand même la valeur d'une pièce").toBe(true);
    expect(heikleZeile(null)).toEqual({ gehalt: false, satz: false, medizin: false, still: false, erbe: {} });   // n° 26 (rev-verlauf) : + `satz`, faux tant que l'interrupteur verlauf:lohnsatz_maske est AUS
    expect(heikleZeile({ aktion: "x", details: "kaputt", ref: 7 }).erbe).toEqual({});
  });
});

describe("④ une ligne ordinaire garde sa correction d'avant, au mot près", () => {
  it("avant → après dans l'entrée et dans la cloche ; l'acte s'y lit en allemand, pas en code", async () => {
    const orig = await logEreignis({ domaene: "durchfuehrung", aktion: "ist_akzeptiert", akteur: "Karl Beispiel",
      rolle: "einsatzleiter", grund: "Verspätung Bauzug", vorher: "13:00–23:40", nachher: "akzeptiert",
      ref: { datum: "2026-09-10", baustelle: "BS-ERFUNDEN" } });
    await verlaufRepository.richtigstellen({ original: orig, grund: "Akteur falsch", richtig: "akteur=Nora Muster" });
    const k = (await verlaufListe()).find((e) => e.aktion === "eintrag_richtiggestellt");
    expect(k.vorher).toBe("akzeptiert");
    expect(k.nachher).toBe("akteur=Nora Muster");
    expect(Object.keys(k.details).sort()).toEqual(["art", "korrigiert", "richtig", "vorher"]);
    const texte = await glockenTexte();
    expect(texte.length).toBeGreaterThanOrEqual(2);
    for (const t of texte) {
      expect(t).toContain("akzeptiert → akteur=Nora Muster");
      expect(t.startsWith(aktionLabel("ist_akzeptiert") + " · ")).toBe(true);
      expect(t.includes("ist_akzeptiert"), "le code brut de l'action dans une cloche").toBe(false);
    }
  });
});
