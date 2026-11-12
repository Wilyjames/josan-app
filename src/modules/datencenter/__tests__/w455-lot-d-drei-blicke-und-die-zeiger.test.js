// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LES TROIS REGARDS DU DATENCENTER, LA
//  FILE DES ZEIGER À CONFIRMER, LA RECHERCHE DANS LE TEXTE, LA FICHE.
//  (Concept docs/KONZEPT-DATENCENTER-2026-09-30.md §7, §8, §10, §11.)
//
//  Wortlaut 455 : « Bref tout ce qui manque doit etre programmer..regarde le
//  seitenabdeckung ,le gatesweet et regarde s iö ya pas un ecran manquant qui
//  n a pas ete programmer ». L'inventaire (docs/AUTOPILOT/ABDECKUNG-455)
//  nommait : une seule liste au lieu de trois regards ; aucun écran pour
//  `vorschlagBestaetigen`, `vorschlagVerwerfen` ; la recherche et le texte
//  sans écran ; la fiche sans versions ni « qui s'en sert ».
//
//  DEUX ÉTAGES. UNITÉ : la logique pure des regards (`blicke.js`) et
//  l'adresse. CHAÎNE : les vraies portes du registre, le vrai magasin, le
//  vrai Verlauf, la vraie garde du droit, sous la session d'un profil.
//  Et une garde de SOURCE : l'écran appelle les portes et porte ses ancres.
//
//  DONNÉES INVENTÉES : le monde de K0 (`_k0-welt.js`), « Beispielstrecke ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL, istProfil } from "../../../lib/roles.js";
import { leseDatencenter } from "../../../lib/dokument/leser.js";
import { ausLeserEintrag } from "../../../lib/dokument/register.js";
import { dokumenteSuchen } from "../../../lib/dokument/suche.js";
import { textIndexNeu, textSetzen, textIndexFassade, TEXT_METHODE } from "../../../lib/dokument/textIndex.js";
import { registerRepository, VORSCHLAG_GLOCKE, ZEIGER_GLOCKE } from "../registerRepository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { adresseBauen, adresseLesen, adresseNormal, objektLesen, empreinte } from "../../../lib/navigation/adresse.js";
import {
  BLICKE, blickNormal, zielNamen, dossiersAus, situationenAus, suchTrefferZeilen, textStandAnzeige,
  ficheAus, eintragZurZeile, abgedeckteAnforderungen, istSystemErzeugt,
} from "../blicke.js";
import { DC_BLICK_ANKER } from "../anker.js";
import { weeks, quellen, K0 } from "../../../lib/dokument/__tests__/_k0-welt.js";

const JETZT = "2026-10-01T05:00:00.000Z";
const gelesen = (extra = {}) => leseDatencenter({ quellen, weeks, ...extra });
const namen = zielNamen({ personen: quellen.mitarbeiter, weeks });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
  const reste = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE, ZEIGER_GLOCKE]);
  await notificationsRepository.zurueckziehenAlle(reste.map((m) => m.id));
});

// ============================================================
describe("UNITÉ · les trois regards (§11)", () => {
  it("trois regards dans l'ordre du concept, et un regard inconnu revient aux documents", () => {
    expect(BLICKE).toEqual(["dokumente", "dossiers", "situationen"]);
    expect(blickNormal("situationen")).toBe("situationen");
    expect(blickNormal("irgendwas")).toBe("dokumente");
  });

  it("les noms des objets se lisent dans leurs sources, jamais devinés", () => {
    expect(namen({ art: "person", id: "ma-7" })).toBe("Mitarbeiter Beispiel");
    expect(namen({ art: "kasten", id: K0 })).toBe("Beispielstrecke Nord");
    expect(namen({ art: "person", id: "inconnu" })).toBe(null);
    expect(namen({ art: "unterkunft", id: "u1" })).toBe(null);
  });

  it("un dossier par objet visé, la personne d'abord, et la couverture non mesurée se dit null", () => {
    const { eintraege } = gelesen();
    const d = dossiersAus(eintraege, { zielName: namen, lage: null });
    const person = d.gruppen.find((g) => g.art === "person" && g.id === "ma-7");
    expect(person).toBeTruthy();
    expect(person.name).toBe("Mitarbeiter Beispiel");
    expect(person.deckung).toBe(null);                    // non mesurée, pas « zéro lacune »
    expect(d.gruppen[0].art).toBe("person");
    const kasten = d.gruppen.find((g) => g.art === "kasten" && g.id === K0);
    expect(kasten.name).toBe("Beispielstrecke Nord");
    expect(kasten.deckung).toBe(undefined);               // pas jugée ici, et rien n'est prétendu
    expect(d.deckungGemessen).toBe(false);
  });

  it("la lage mesurée entre au dossier, et une personne sans pièce mais avec une lacune reçoit le sien", () => {
    const { eintraege } = gelesen();
    const lage = { stand: { fehlendeQuellen: [] }, faelle: [
      { id: "f1", maId: "ma-9", person: "Person Ohne Stück", code: "G25", bezeichnung: "G25", ergebnis: "fehlt",
        blockierend: true, ersteSchicht: { tag: "2026-10-02", baustelle: "Beispielstrecke Nord" }, schichten: [{ tag: "2026-10-02" }] },
    ] };
    const d = dossiersAus(eintraege, { zielName: namen, lage });
    const neu = d.gruppen.find((g) => g.id === "ma-9");
    expect(neu.eintraege).toEqual([]);
    expect(neu.deckung.map((f) => f.code)).toEqual(["G25"]);
    expect(neu.name).toBe("Person Ohne Stück");
    expect(d.gruppen.find((g) => g.id === "ma-7").deckung).toEqual([]);  // mesurée, et rien d'ouvert
    // Le dossier qui manque une pièce passe devant les autres personnes.
    expect(d.gruppen[0].id).toBe("ma-9");
  });

  it("une proposition range la pièce mais se compte à part ; clause 451 : le système à sa rubrique", () => {
    const { eintraege } = gelesen();
    const e = eintraege.find((x) => x.herkunft.modul === "md");
    const mitVorschlag = { ...e, zeiger: [{ id: "z-v", wurzel: e.wurzel, ziel: { art: "akte", id: "AKTE-2026-0009" },
      rolle: "betrifft", bestaetigt: false, geschlossenAm: null }] };
    const sys = { ...eintraege[0], wurzel: "sys-1", kategorie: "systemerzeugt", zeiger: [] };
    const ohne = { ...eintraege[0], wurzel: "ohne-1", zeiger: [] };
    const d = dossiersAus([mitVorschlag, sys, ohne], { zielName: namen });
    const akte = d.gruppen.find((g) => g.art === "akte");
    expect(akte.vorgeschlagen).toBe(1);
    expect(akte.eintraege[0].bestaetigt).toBe(false);
    expect(d.systemErzeugt.map((x) => x.wurzel)).toEqual(["sys-1"]);
    expect(istSystemErzeugt(sys)).toBe(true);
    // Une pièce du système n'entre dans AUCUN dossier, et ne disparaît pas.
    expect(d.gruppen.some((g) => g.eintraege.some((x) => x.eintrag.wurzel === "sys-1"))).toBe(false);
    expect(d.ohneZeiger.map((x) => x.wurzel)).toEqual(["ohne-1"]);
  });
});

// ============================================================
describe("UNITÉ · le regard « Zu klären » (§7, §10)", () => {
  it("registre non lu : la file est null (« nicht gemessen »), jamais vide", () => {
    const s = situationenAus({ eintraege: gelesen().eintraege, zeiger: null, lage: null, stand: null });
    expect(s.vorschlaege).toBe(null);
    expect(s.deckung).toBe(null);
    expect(s.fehlendeQuellen).toBe(null);
  });

  it("seules les propositions ouvertes et non confirmées attendent, la plus récente d'abord", () => {
    const z = [
      { id: "a", wurzel: "w", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", bestaetigt: false, gesetztAm: "2026-10-01" },
      { id: "b", wurzel: "w", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", bestaetigt: false, gesetztAm: "2026-10-03" },
      { id: "c", wurzel: "w", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", bestaetigt: true },
      { id: "d", wurzel: "w", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", bestaetigt: false, geschlossenAm: "2026-10-02" },
    ];
    const s = situationenAus({ eintraege: [], zeiger: z, lage: { faelle: [] }, stand: { fehlendeQuellen: [] } });
    expect(s.vorschlaege.map((v) => v.zeiger.id)).toEqual(["b", "a"]);
    expect(s.vorschlaege[0].eintrag).toBe(null);        // pièce absente : dite absente, pas inventée
    expect(s.deckung).toEqual([]);
    expect(s.anzahl).toBe(2);
  });

  it("les pièces du registre que rien ne vise sont nommées ; une pièce lue chez sa source n'y est pas", () => {
    const base = gelesen().eintraege[0];
    const reg = { ...base, wurzel: "r1", wurzelArt: "persistent", zeiger: [] };
    const abg = { ...base, wurzel: "a1", wurzelArt: "abgeleitet", zeiger: [] };
    const s = situationenAus({ eintraege: [reg, abg], zeiger: [], lage: null, stand: { fehlendeQuellen: ["state:qualis"] } });
    expect(s.ohneZeiger.map((e) => e.wurzel)).toEqual(["r1"]);
    expect(s.fehlendeQuellen).toEqual(["state:qualis"]);
  });
});

// ============================================================
describe("UNITÉ · la recherche avec les mots de la maison et le texte (§10)", () => {
  it("chaque ligne trouvée dit pourquoi, et le pont passe par les identifiants des lignes", () => {
    const { eintraege } = gelesen();
    const r = dokumenteSuchen(eintraege, "AKTE-2026-0001", { personen: quellen.mitarbeiter });
    const m = suchTrefferZeilen(r);
    expect(m.size).toBeGreaterThan(0);
    const [id, gruende] = [...m.entries()][0];
    expect(eintragZurZeile(eintraege, id)).toBeTruthy();
    expect(gruende[0]).toMatchObject({ art: "akte", feld: "zeiger.akte" });
  });

  it("un texte jamais lu se dit « nicht gelesen », un texte lu se compte, une question sans texte ne dit rien", () => {
    const { eintraege } = gelesen();
    const sans = dokumenteSuchen(eintraege, "Muster", {});
    expect(textStandAnzeige(sans.stand)).toEqual({ gelesen: false, frisch: 0, anzahl: null });
    const idx = textIndexNeu();
    textSetzen(idx, { dateiId: "f-md", text: "Bescheinigung Muster", methode: TEXT_METHODE.PDF_TEXT, am: JETZT });
    const mit = dokumenteSuchen(eintraege, "bescheinigung", { textIndex: textIndexFassade(idx, ["f-md", "f-ln"]) });
    const st = textStandAnzeige(mit.stand);
    expect(st.frisch).toBe(1);
    expect(st.anzahl).toBe(2);
    expect(mit.treffer.some((t) => t.gruende.some((g) => g.feld === "text"))).toBe(true);
    expect(textStandAnzeige(dokumenteSuchen(eintraege, "KW 40", {}).stand)).toBe(null);
  });
});

// ============================================================
describe("UNITÉ · la fiche d'une pièce (§11)", () => {
  it("versions, « qui s'en sert », liens clos ; une pièce sans chaîne le dit (null), pas « aucune version »", () => {
    const { eintraege } = gelesen();
    const aus = eintraege.find((e) => e.herkunft.modul === "ausgangsdokument");
    const f = ficheAus({ eintraege, zeilenId: aus.herkunft.quelleIds[0], quellen, zeigerAlle: [
      { id: "zz", wurzel: aus.wurzel, ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft", geschlossenAm: "2026-10-01", grund: "falsche Akte" },
    ] });
    expect(f.versionen.map((v) => v.version)).toEqual([1, 2]);
    expect(f.verwendetVon.length).toBeGreaterThan(0);
    expect(f.geschlossen.map((z) => z.grund)).toEqual(["falsche Akte"]);
    const md = eintraege.find((e) => e.herkunft.modul === "md");
    const g = ficheAus({ eintraege, zeilenId: md.herkunft.quelleIds[0], quellen, zeigerAlle: null });
    expect(g.versionen).toBe(null);
    expect(g.geschlossen).toEqual([]);                  // lue chez sa source : aucun lien clos possible
    expect(ficheAus({ eintraege, zeilenId: "gibt-es-nicht" })).toBe(null);
  });

  it("les exigences couvertes : null sans Verwaltung lue, [] sans personne visée, jamais inventées", () => {
    const { eintraege, stand } = gelesen();
    const md = eintraege.find((e) => e.herkunft.modul === "md");
    expect(abgedeckteAnforderungen({ eintraege, stand, verwaltung: null, eintrag: md, stichtag: "2026-10-01" })).toBe(null);
    const ln = eintraege.find((e) => e.herkunft.modul === "ln");
    expect(abgedeckteAnforderungen({ eintraege, stand, verwaltung: quellen.verwaltung, eintrag: ln, stichtag: "2026-10-01" })).toEqual([]);
    // Un catalogue vide n'a aucune exigence : la pièce n'en couvre aucune.
    expect(abgedeckteAnforderungen({ eintraege, stand, verwaltung: quellen.verwaltung, eintrag: md, stichtag: "2026-10-01" })).toEqual([]);
  });
});

// ============================================================
describe("UNITÉ · l'adresse du regard et de la fiche (clause 407, N1)", () => {
  it("le regard et la fiche s'écrivent dans le chemin par empreinte, et se relisent", () => {
    expect(adresseBauen({ view: "datencenter", objekt: { art: "datencenter", blick: "dossiers" } })).toBe("/datencenter/dc-dossiers");
    expect(adresseBauen({ view: "datencenter", objekt: { art: "datencenter", blick: "dokumente" } })).toBe("/datencenter");
    const pfad = adresseBauen({ view: "datencenter", objekt: { art: "datencenter", blick: "situationen", dok: "md:m1" } });
    expect(pfad).toBe(`/datencenter/dc-dok-${empreinte("md:m1")}`);
    expect(pfad).not.toContain("m1");
    const a = adresseLesen(pfad);
    expect(a.objekt).toEqual({ art: "datencenter", blick: "dokumente", empreinte: empreinte("md:m1") });
    expect(adresseNormal(a)).toBe(pfad);
    expect(objektLesen("dc-situationen")).toEqual({ art: "datencenter", blick: "situationen" });
    expect(adresseNormal(adresseLesen("/datencenter/dc-situationen"))).toBe("/datencenter/dc-situationen");
    expect(objektLesen("dc-irgendwas")).toBe(null);
  });
});

// ============================================================
describe("CHAÎNE · confirmer et écarter passent par les portes, avec droit, motif et trace (§7)", () => {
  async function vorschlagPosten() {
    const md = gelesen().eintraege.find((e) => e.herkunft.modul === "md");
    const s = ausLeserEintrag(md, { jetzt: JETZT, von: "Semis" });
    await registerRepository.ablegen(s.fiche, { von: "Semis", jetzt: JETZT });
    const r = await registerRepository.zeigerSetzen({ wurzel: s.fiche.wurzel, ziel: { art: "akte", id: "AKTE-2026-0001" },
      rolle: "betrifft", herkunft: "vorschlag", indizien: [{ art: "klausel19", text: "Gleiche A-Nummer auf dem Dokument, im Einsatzzeitraum des Kastens" }] },
    { von: "Josan", jetzt: JETZT });
    return r.zeiger;
  }

  it("confirmer : le Zeiger devient preuve, la trace suit, la question quitte la file", async () => {
    const z = await vorschlagPosten();
    expect(situationenAus({ zeiger: await registerRepository.zeiger(), eintraege: [] }).vorschlaege.length).toBe(1);
    setVerlaufAkteur({ name: "le propriétaire", drole: "master" });
    const r = await registerRepository.vorschlagBestaetigen(z.id, { von: "le propriétaire" });
    expect(r.refus).toBeUndefined();
    const nachher = await registerRepository.zeiger();
    expect(nachher.find((x) => x.id === z.id).bestaetigt).toBe(true);
    expect(situationenAus({ zeiger: nachher, eintraege: [] }).vorschlaege).toEqual([]);
    const spuren = await verlaufListe("dateien");
    expect(spuren.some((s) => s.aktion === "dokumentregister_zeiger_bestaetigt")).toBe(true);
  });

  it("écarter sans motif est refusé par son nom ; avec motif, le lien se clôt et ne s'efface pas", async () => {
    const z = await vorschlagPosten();
    setVerlaufAkteur({ name: "le propriétaire", drole: "master" });
    const ohne = await registerRepository.vorschlagVerwerfen(z.id, { von: "le propriétaire", grund: "  " });
    expect(ohne.refus.code).toBe("ohne_grund");
    expect(ohne.refus.text).toBeTruthy();
    const mit = await registerRepository.vorschlagVerwerfen(z.id, { von: "le propriétaire", grund: "Gehört zu einer anderen Akte" });
    expect(mit.zeiger.geschlossenAm).toBeTruthy();
    const alle = await registerRepository.zeiger();
    expect(alle.find((x) => x.id === z.id).grund).toBe("Gehört zu einer anderen Akte");
    // La fiche relit le lien clos avec son motif : un retrait clôt, il n'efface pas.
    const zeile = gelesen().eintraege.find((e) => e.herkunft.modul === "md").herkunft.quelleIds[0];
    const mitRegister = gelesen({ register: await registerRepository.liste(), zeiger: alle }).eintraege;
    const f = ficheAus({ eintraege: mitRegister, zeilenId: zeile, quellen, zeigerAlle: alle });
    expect(f.wurzelArt).toBe("persistent");
    expect(f.geschlossen.map((x) => x.grund)).toContain("Gehört zu einer anderen Akte");
  });

  it("un profil hors du domaine « dateien » est refusé à la porte, avec son motif, et rien n'est écrit", async () => {
    const fremd = Object.keys(DROLE_LABEL).find((r) => istProfil(r) && !darfSchreiben("dateien", r, schreibRechteAktuell()));
    expect(fremd).toBeTruthy();
    const z = await vorschlagPosten();
    setVerlaufAkteur({ name: "Profil Fremd", drole: fremd });
    await expect(registerRepository.vorschlagBestaetigen(z.id, { von: "Profil Fremd" })).rejects.toThrow(/Keine Berechtigung/);
    await expect(registerRepository.vorschlagVerwerfen(z.id, { von: "Profil Fremd", grund: "x" })).rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur(null);
    expect((await registerRepository.zeiger()).find((x) => x.id === z.id).bestaetigt).toBe(false);
  });
});

// ============================================================
describe("SOURCE · l'écran appelle les portes et porte ses ancres", () => {
  const dir = join(process.cwd(), "src", "modules", "datencenter", "components");
  const quelle = ["DatencenterView.jsx", "DatencenterSituationen.jsx", "DatencenterDossiers.jsx", "DokumentFiche.jsx"]
    .map((f) => readFileSync(join(dir, f), "utf8")).join("\n");

  it("chaque ancre déclarée est posée", () => {
    for (const a of DC_BLICK_ANKER) {
      // Les trois onglets portent leur prise par la propriété `anker`.
      const direkt = quelle.includes(`data-anker="${a}"`) || quelle.includes(`anker="${a}"`);
      expect(direkt, a).toBe(true);
    }
  });

  it("confirmer et écarter appellent LES portes nommées, écarter exige son motif", () => {
    expect(quelle).toContain("registerRepository.vorschlagBestaetigen(");
    expect(quelle).toContain("registerRepository.vorschlagVerwerfen(");
    expect(quelle).toMatch(/eingabe: \{ label: tt\("Grund \(Pflicht\)"\), pflicht: true/);
    expect(quelle).toContain("vorschlaegeErzeugen(");
    expect(quelle).toContain("textFuerEintraege(");
    expect(quelle).toContain("dokumenteSuchen(");
  });

  it("l'hôte passe l'adresse à l'écran", () => {
    const app = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    expect(app).toContain("<DatencenterView data={data} toast={props.toast} drole={drole} ziel={dcZiel}/>");
    expect(app).toContain('o.art==="datencenter"');
  });
});
