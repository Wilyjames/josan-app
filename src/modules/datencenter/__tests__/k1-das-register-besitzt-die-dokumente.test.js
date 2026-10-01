// ============================================================
//  K1 · 01.10.2026 — LE REGISTRE POSSÈDE LES DOCUMENTS : MODÈLE, PORTES, SEMIS.
//  (Concept Datencenter, clause 267, version 3, §5, §5.1, §7, §12, §13.)
//
//  Wortlaut 267 : « chaque autre abteilung n ont plus a faire des copie
//  particulier mais pointe juste leur zeiger dans le document sur le
//  datencenter ». Ce banc mesure ce que K1 doit tenir :
//
//   · C1, le doublon FABRIQUÉ : deux fiches LN qui portent le même fichier sur
//     deux Kästen deviennent UNE fiche et DEUX Zeiger. Un papier, une identité.
//   · C5, l'identité qui ne glisse plus : la racine se CALCULE (du fichier ou
//     de l'identifiant historique), jamais de la position d'un Kasten ; une
//     pièce dont la source a disparu ne se réunit pas par son fichier.
//   · Le SEMIS rejouable : le relancer ne crée ni document, ni version, ni
//     Zeiger, et il COMPTE ce qu'il a fait (« un échec partiel ne s'annonce pas
//     comme une production intacte »).
//   · Les PORTES : refus nommés, motif obligatoire pour clore, une proposition
//     non confirmée qui ne prouve rien, la trace APRÈS l'écriture et jamais
//     deux traces pour un geste rejoué.
//   · La PASSERELLE : le registre prend la place de sa source, sans doublon, et
//     un registre vide ne change rien du tout.
//
//  DEUX ÉTAGES. UNITÉ : le modèle pur (`lib/dokument/register.js`). CHAÎNE :
//  les vraies portes, le vrai magasin, le vrai journal, et le lecteur commun
//  par dessus.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : aucun écran ne bouge en K1, il n'y a donc
//  rien à voir ici — le bouton du Nachweis-Paket est à la mission S5.
//
//  DONNÉES INVENTÉES : « Beispielstrecke Nord », « AKTE-2026-0001 ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { leseDatencenter } from "../../../lib/dokument/leser.js";
import {
  registerWurzel, zeigerId, ausLeserEintrag, ficheVereinen, zeigerVereinen,
  zeigerSchliessen, verschmelzeMitRegister, normRegisterDokument, normZeiger,
  aktuelleRegisterVersion,
} from "../../../lib/dokument/register.js";
import { registerRepository, REGISTER_KEY, REGISTER_ZEIGER_KEY, VORSCHLAG_GLOCKE, ZEIGER_GLOCKE } from "../registerRepository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { weeks, quellen, K0, K1 as KASTEN1 } from "../../../lib/dokument/__tests__/_k0-welt.js";
import { BACKUP_KEYS, ZUSATZ_BACKUP_KEYS } from "../../../lib/backup.js";
import { KOMPLETT_LEEREN } from "../../demo/global.js";

const JETZT = "2026-10-01T05:00:00.000Z";

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
  // LA FILE DES CLOCHES NE VIT PAS DANS LE MAGASIN : en démonstration, elle
  // est un tableau du module des notifications, que vider `MEM` ne touche pas.
  // Sans ce nettoyage, la cloche d'un cas se compterait dans le suivant (le
  // banc l'a mesuré sur lui-même).
  const reste = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE, ZEIGER_GLOCKE]);
  await notificationsRepository.zurueckziehenAlle(reste.map((m) => m.id));
});

/** Le monde de K0, lu par le lecteur commun : c'est de là que part le semis. */
const gelesen = () => leseDatencenter({ quellen, weeks });

/** Le semis, tel que le script le fera : lire, transformer, écrire. */
async function saeen({ von = "Semis K1", jetzt = JETZT } = {}) {
  const { eintraege } = gelesen();
  const stuecke = eintraege.map((e) => ausLeserEintrag(e, { jetzt, von })).filter(Boolean);
  const fichen = await registerRepository.ablegenViele(stuecke.map((s) => s.fiche), { von, jetzt });
  const zeiger = await registerRepository.zeigerSetzenViele(stuecke.flatMap((s) => s.zeiger), { von, jetzt });
  return { fichen, zeiger, stuecke };
}

// ============================================================
describe("UNITÉ · l'identité se calcule, elle ne glisse pas (C1, C5)", () => {
  it("une pièce déjà nommée garde sa racine : aucune réémission", () => {
    const { eintraege } = gelesen();
    const aus = eintraege.find((e) => e.wurzelArt === "persistent");
    expect(registerWurzel(aus)).toBe(aus.wurzel);
    expect(registerWurzel(aus)).toBe("dok-1");
  });

  it("deux fiches LN qui portent le MÊME fichier ont la MÊME racine : celle du fichier", () => {
    const { eintraege } = gelesen();
    const ln = eintraege.find((e) => e.herkunft.modul === "ln" && e.zusammengefuehrt);
    expect(ln.herkunft.quelleIds.length).toBe(2);
    expect(registerWurzel(ln)).toBe("dr:datei:f-ln");
  });

  it("une pièce dont la source a disparu ne se réunit PAS par son fichier", () => {
    const { eintraege } = gelesen();
    const verloren = eintraege.find((e) => e.herkunft.quelleVerloren);
    expect(verloren).toBeTruthy();
    expect(registerWurzel(verloren)).toMatch(/^dr:q:/);
    expect(registerWurzel(verloren)).not.toMatch(/^dr:datei:/);
  });

  it("deux lectures du même monde rendent les mêmes racines, et un rien à nommer rend null", () => {
    const a = gelesen().eintraege.map(registerWurzel);
    const b = gelesen().eintraege.map(registerWurzel);
    expect(a).toEqual(b);
    expect(registerWurzel(null)).toBe(null);
    expect(registerWurzel({ herkunft: {} })).toBe(null);
  });

  it("l'identifiant d'un Zeiger se calcule, et un morceau manquant rend null", () => {
    expect(zeigerId("dr:datei:f-ln", { art: "kasten", id: K0 }, "decktSchichten"))
      .toBe(`dr:datei:f-ln>kasten:${K0}>decktSchichten`);
    expect(zeigerId("", { art: "kasten", id: K0 }, "betrifft")).toBe(null);
    expect(zeigerId("w", { art: "kasten" }, "betrifft")).toBe(null);
  });
});

describe("UNITÉ · la fiche RANGE, elle ne remplit pas", () => {
  it("une entrée du lecteur donne sa fiche et ses Zeiger, et rien de plus", () => {
    const { eintraege } = gelesen();
    const ln = eintraege.find((e) => e.herkunft.modul === "ln" && e.zusammengefuehrt);
    const s = ausLeserEintrag(ln, { jetzt: JETZT, von: "Semis K1" });
    expect(s.wurzel).toBe("dr:datei:f-ln");
    expect(s.fiche.kategorie).toBe("ln");
    expect(s.fiche.richtung).toBe("eingang");
    expect(s.fiche.herkunft.quelleIds.sort()).toEqual([`ln:${K0}|0`, `ln:${KASTEN1}|0`].sort());
    expect(s.fiche.versionen.length).toBe(1);
    expect(s.fiche.versionen[0].dateien.map((d) => d.dateiId)).toEqual(["f-ln"]);
    // L'autorité métier n'est pas inventée.
    expect(s.fiche.verantwortlich).toBe(null);
    // DEUX Zeiger pour UN papier : le remède de C1, mesuré.
    expect(s.zeiger.length).toBe(2);
    expect(s.zeiger.map((z) => z.ziel.id).sort()).toEqual([K0, KASTEN1].sort());
    expect(s.zeiger.every((z) => z.wurzel === "dr:datei:f-ln")).toBe(true);
    expect(s.zeiger.every((z) => z.rolle === "decktSchichten")).toBe(true);
    // Un rattachement que la source portait DÉJÀ est un fait, donc confirmé.
    expect(s.zeiger.every((z) => z.bestaetigt === true && z.herkunft === "quelle")).toBe(true);
  });

  it("un sens ou une nature d'objet inconnus n'entrent pas, et ne passent pas en silence", () => {
    const s = ausLeserEintrag({
      wurzel: "x:1", herkunft: { modul: "x", quelleIds: ["x:1"] }, dateien: [],
      zeiger: [
        { ziel: { art: "kasten", id: K0 }, rolle: "gehoert_zu" },
        { ziel: { art: "baustelle", id: K0 }, rolle: "betrifft" },
        { ziel: { art: "kasten", id: K0 }, rolle: "betrifft" },
      ],
    }, {});
    expect(s.zeiger.length).toBe(1);
    expect(s.zeiger[0].rolle).toBe("betrifft");
  });

  it("une liste absente reste null, une liste vide reste vide", () => {
    const f = normRegisterDokument({ wurzel: "w" });
    expect(f.versionen).toEqual([]);
    expect(f.aktuelleVersionId).toBe(null);
    expect(f.zustand.objekt).toBe(null);
    expect(f.verantwortlich).toBe(null);
    expect(normZeiger({ wurzel: "w", ziel: { art: "kasten", id: K0 }, rolle: "betrifft" }).sids).toBe(null);
    expect(normZeiger({ wurzel: "w", ziel: { art: "kasten", id: K0 }, rolle: "betrifft", sids: [] }).sids).toEqual([]);
    expect(aktuelleRegisterVersion({ wurzel: "w" })).toBe(null);
  });
});

describe("UNITÉ · la fusion est un AJOUT, jamais un écrasement", () => {
  const fiche = (extra = {}) => normRegisterDokument({
    wurzel: "dr:datei:f-ln", kategorie: "ln", name: "LN KW40.pdf",
    versionen: [{ versionId: "dr:datei:f-ln#v1", version: 1, dateien: [{ dateiId: "f-ln", rolle: "original" }] }],
    herkunft: { modul: "ln", quelleIds: [`ln:${K0}|0`] },
    zustand: { bearbeitung: "neu" }, erstelltAm: JETZT, erstelltVon: "Semis K1", geaendertAm: JETZT, ...extra,
  });

  it("rejouée telle quelle, la fusion ne change RIEN et le dit", () => {
    const erg = ficheVereinen(fiche(), fiche({ geaendertAm: "2026-10-02T00:00:00.000Z" }));
    expect(erg.neu).toBe(false);
    expect(erg.geaendert).toBe(false);
    expect(erg.fiche.geaendertAm).toBe(JETZT);
  });

  it("un identifiant historique de plus s'ajoute ; la première inscription garde sa date et son auteur", () => {
    const erg = ficheVereinen(fiche(), fiche({
      herkunft: { modul: "ln", quelleIds: [`ln:${KASTEN1}|0`] },
      erstelltAm: "2026-10-05T00:00:00.000Z", erstelltVon: "Quelqu'un d'autre",
    }));
    expect(erg.geaendert).toBe(true);
    expect(erg.fiche.herkunft.quelleIds.sort()).toEqual([`ln:${K0}|0`, `ln:${KASTEN1}|0`].sort());
    expect(erg.fiche.erstelltAm).toBe(JETZT);
    expect(erg.fiche.erstelltVon).toBe("Semis K1");
  });

  it("une empreinte ABSENTE se complète ; une empreinte PRÉSENTE ne se remplace pas", () => {
    const avec = fiche({ versionen: [{ versionId: "dr:datei:f-ln#v1", version: 1,
      dateien: [{ dateiId: "f-ln", rolle: "original", sha256: "a".repeat(64) }] }] });
    const complete = ficheVereinen(fiche(), avec);
    expect(complete.geaendert).toBe(true);
    expect(complete.fiche.versionen[0].dateien[0].sha256).toBe("a".repeat(64));
    const autre = fiche({ versionen: [{ versionId: "dr:datei:f-ln#v1", version: 1,
      dateien: [{ dateiId: "f-ln", rolle: "original", sha256: "b".repeat(64) }] }] });
    const garde = ficheVereinen(complete.fiche, autre);
    expect(garde.fiche.versionen[0].dateien[0].sha256, "une divergence n'est pas une mise à jour").toBe("a".repeat(64));
    expect(garde.geaendert).toBe(false);
  });

  it("une version inconnue s'ajoute, une version connue ne se dédouble pas", () => {
    const v2 = fiche({ versionen: [{ versionId: "dr:datei:f-ln#v2", version: 2, vorgaenger: "dr:datei:f-ln#v1", dateien: [] }] });
    const erg = ficheVereinen(fiche(), v2);
    expect(erg.fiche.versionen.map((v) => v.versionId)).toEqual(["dr:datei:f-ln#v1", "dr:datei:f-ln#v2"]);
    const encore = ficheVereinen(erg.fiche, v2);
    expect(encore.geaendert).toBe(false);
    expect(encore.fiche.versionen.length).toBe(2);
  });

  it("deux états de traitement qui ne s'accordent pas se DISENT, l'un n'efface pas l'autre", () => {
    const erg = ficheVereinen(fiche(), fiche({ zustand: { bearbeitung: "bearbeitet" } }));
    expect(erg.fiche.zustand.bearbeitung).toBe("uneinheitlich");
  });

  it("une pièce à la corbeille le reste seulement si les DEUX la disent", () => {
    expect(ficheVereinen(fiche({ geloescht: true }), fiche({ geloescht: false })).fiche.geloescht).toBe(false);
    expect(ficheVereinen(fiche({ geloescht: true }), fiche({ geloescht: true })).fiche.geloescht).toBe(true);
  });
});

describe("UNITÉ · le Zeiger se réunit, se clôt, et ne se réouvre pas", () => {
  const z = (extra = {}) => normZeiger({
    wurzel: "dr:datei:f-ln", ziel: { art: "kasten", id: K0 }, rolle: "decktSchichten",
    sids: ["s1-a0"], stand: "akzeptiert", bestaetigt: true, herkunft: "quelle",
    gesetztAm: JETZT, gesetztVon: "Sakra Muster", ...extra,
  });

  it("deux rattachements du même sens s'additionnent, et deux états se disent « uneinheitlich »", () => {
    const erg = zeigerVereinen(z(), z({ sids: ["s1-a1"], stand: "hochgeladen" }));
    expect(erg.zeiger.sids.sort()).toEqual(["s1-a0", "s1-a1"]);
    expect(erg.zeiger.stand).toBe("uneinheitlich");
    expect(erg.geaendert).toBe(true);
  });

  it("rejoué tel quel, il ne change rien", () => {
    const erg = zeigerVereinen(z(), z());
    expect(erg.neu).toBe(false);
    expect(erg.geaendert).toBe(false);
  });

  it("clore exige son motif, et un lien clos ne se clôt pas deux fois", () => {
    expect(zeigerSchliessen(z(), { jetzt: JETZT, von: "Verwaltung Muster" }).refus.code).toBe("ohne_grund");
    const clos = zeigerSchliessen(z(), { jetzt: JETZT, von: "Verwaltung Muster", grund: "falscher Kasten" });
    expect(clos.zeiger.geschlossenAm).toBe(JETZT);
    expect(clos.zeiger.grund).toBe("falscher Kasten");
    expect(zeigerSchliessen(clos.zeiger, { grund: "noch einmal" }).refus.code).toBe("zeiger_geschlossen");
  });

  it("un lien clos est FIGÉ : un semis ne le réouvre pas et n'y ajoute plus rien", () => {
    const clos = zeigerSchliessen(z(), { jetzt: JETZT, von: "x", grund: "falscher Kasten" }).zeiger;
    const erg = zeigerVereinen(clos, z());
    expect(erg.zeiger.geschlossenAm).toBe(JETZT);
    expect(erg.geaendert).toBe(false);
    // Et surtout : une source qui a changé DEPUIS la clôture ne vient pas
    // réécrire le lien clos. Il est la preuve de ce qu'il ÉTAIT ; lui ajouter
    // une Schicht ou un autre état après coup, ce serait réécrire une preuve.
    const nachher = zeigerVereinen(clos, z({ sids: ["s1-a0", "s1-a2"], stand: "hochgeladen" }));
    expect(nachher.geaendert).toBe(false);
    expect(nachher.zeiger.sids).toEqual(["s1-a0"]);
    expect(nachher.zeiger.stand).toBe("akzeptiert");
    expect(nachher.zeiger.grund).toBe("falscher Kasten");
    const prop = zeigerVereinen(z({ bestaetigt: true }), z({ bestaetigt: false, herkunft: "vorschlag" }));
    expect(prop.zeiger.bestaetigt).toBe(true);
  });
});

describe("UNITÉ · la passerelle : le registre prend la place de sa source", () => {
  it("un registre vide ne change absolument rien", () => {
    const { eintraege } = gelesen();
    expect(verschmelzeMitRegister(eintraege, [], []).length).toBe(eintraege.length);
    expect(verschmelzeMitRegister(eintraege, [], [])).toEqual(eintraege);
  });

  it("une fiche réclame ses sources : une seule entrée, devenue persistante", () => {
    const { eintraege } = gelesen();
    const ln = eintraege.find((e) => e.herkunft.modul === "ln" && e.zusammengefuehrt);
    const s = ausLeserEintrag(ln, { jetzt: JETZT, von: "Semis K1" });
    const aus = verschmelzeMitRegister(eintraege, [s.fiche], s.zeiger);
    expect(aus.length).toBe(eintraege.length);
    const traf = aus.filter((e) => e.wurzel === "dr:datei:f-ln");
    expect(traf.length).toBe(1);
    expect(traf[0].wurzelArt).toBe("persistent");
    expect(traf[0].herkunft.quelle).toBe("register");
    expect(traf[0].zeiger.length).toBe(2);
    // Les sources que personne ne réclame restent telles quelles.
    expect(aus.some((e) => e.wurzel === "tb:b1" && e.wurzelArt === "abgeleitet")).toBe(true);
  });

  it("une fiche que les sources ne montrent plus se rend quand même : le registre en est l'autorité", () => {
    const { eintraege } = gelesen();
    const seule = normRegisterDokument({ wurzel: "dr:q:verschwunden", kategorie: "ln",
      herkunft: { modul: "ln", quelleIds: ["ln:weg|9|0"] } });
    const aus = verschmelzeMitRegister(eintraege, [seule], []);
    expect(aus.length).toBe(eintraege.length + 1);
    const traf = aus.find((e) => e.wurzel === "dr:q:verschwunden");
    // Zeiger JAMAIS lus, ce n'est pas « aucun Zeiger » : null le dit.
    expect(traf.zeiger).toBe(null);
  });
});

// ============================================================
describe("CHAÎNE · les vraies portes, le vrai magasin, le vrai journal", () => {
  it("le semis inscrit le monde de K0, et le RELANCER ne crée rien de plus", async () => {
    const un = await saeen();
    expect(un.fichen.gelesen).toBeGreaterThan(0);
    expect(un.fichen.neu).toBe(un.fichen.gelesen - un.fichen.ergaenzt - un.fichen.unveraendert);
    expect(un.fichen.abgelehnt).toEqual([]);
    expect(un.zeiger.neu).toBeGreaterThan(0);
    expect(un.zeiger.abgelehnt).toEqual([]);

    const fichen = await registerRepository.liste();
    const zeiger = await registerRepository.zeiger();
    expect(fichen.length).toBe(un.fichen.neu);

    const deux = await saeen();
    expect(deux.fichen.neu, "un semis rejoué ne crée aucun document").toBe(0);
    expect(deux.fichen.ergaenzt, "ni aucune version").toBe(0);
    expect(deux.fichen.unveraendert).toBe(deux.fichen.gelesen);
    expect(deux.zeiger.neu, "ni aucun Zeiger").toBe(0);
    expect(deux.zeiger.ergaenzt).toBe(0);
    expect((await registerRepository.liste()).length).toBe(fichen.length);
    expect((await registerRepository.zeiger()).length).toBe(zeiger.length);
    // Aucune racine deux fois dans le magasin.
    const racines = fichen.map((f) => f.wurzel);
    expect(new Set(racines).size).toBe(racines.length);
  });

  it("C1 mesuré : UN papier, UNE fiche, DEUX Zeiger — le doublon fabriqué disparaît", async () => {
    await saeen();
    const fiche = await registerRepository.fuerWurzel("dr:datei:f-ln");
    expect(fiche).toBeTruthy();
    expect(fiche.herkunft.quelleIds.length).toBe(2);
    const zeiger = await registerRepository.zeiger("dr:datei:f-ln");
    expect(zeiger.length).toBe(2);
    expect(zeiger.map((z) => z.ziel.id).sort()).toEqual([K0, KASTEN1].sort());
    // Les anciens liens restent résolus par l'identifiant historique.
    expect((await registerRepository.fuerWurzel(`ln:${KASTEN1}|0`)).wurzel).toBe("dr:datei:f-ln");
    expect(await registerRepository.fuerWurzel("ln:gibt-es-nicht")).toBe(null);
  });

  it("la trace vient après l'écriture, avec son libellé, et un geste rejoué n'en écrit pas une seconde", async () => {
    const eins = ausLeserEintrag(gelesen().eintraege.find((e) => e.herkunft.modul === "ln" && e.zusammengefuehrt),
      { jetzt: JETZT, von: "Verwaltung Muster" });
    const a = await registerRepository.ablegen(eins.fiche, { von: "Verwaltung Muster", jetzt: JETZT });
    expect(a.neu).toBe(true);
    let spuren = await verlaufListe("dateien");
    expect(spuren.map((s) => s.aktion)).toEqual(["dokumentregister_angelegt"]);
    expect(spuren[0].ref).toBe("dr:datei:f-ln");
    expect(spuren[0].akteur).toBe("Verwaltung Muster");
    // Un code d'action EST un libellé (banc k1676).
    for (const s of spuren) expect(AKTION_LABEL[s.aktion], s.aktion).toBeTruthy();

    const b = await registerRepository.ablegen(eins.fiche, { von: "Verwaltung Muster", jetzt: JETZT });
    expect(b.neu).toBe(false);
    expect(b.geaendert).toBe(false);
    spuren = await verlaufListe("dateien");
    expect(spuren.length, "un geste rejoué a écrit une seconde trace").toBe(1);
  });

  it("les six codes du registre ont tous leur libellé", () => {
    for (const code of ["dokumentregister_angelegt", "dokumentregister_ergaenzt",
      "dokumentregister_zeiger_gesetzt", "dokumentregister_zeiger_ergaenzt",
      "dokumentregister_zeiger_bestaetigt", "dokumentregister_zeiger_geschlossen"]) {
      expect(AKTION_LABEL[code], code).toBeTruthy();
    }
  });

  it("la porte du Zeiger refuse en NOMMANT : sens inconnu, nature inconnue, fiche absente", async () => {
    await saeen();
    const base = { wurzel: "dr:datei:f-ln", ziel: { art: "kasten", id: K0 } };
    expect((await registerRepository.zeigerSetzen({ ...base, rolle: "gehoert_zu" })).refus.code).toBe("zeiger_rolle_unbekannt");
    expect((await registerRepository.zeigerSetzen({ wurzel: "dr:datei:f-ln", ziel: { art: "baustelle", id: K0 }, rolle: "betrifft" })).refus.code).toBe("ziel_art_unbekannt");
    expect((await registerRepository.zeigerSetzen({ wurzel: "dr:q:nirgends", ziel: { art: "kasten", id: K0 }, rolle: "betrifft" })).refus.code).toBe("ohne_wurzel");
    expect((await registerRepository.zeigerSetzen({ wurzel: "dr:datei:f-ln", ziel: { art: "kasten" }, rolle: "betrifft" })).refus.code).toBe("ohne_ziel");
    // Chaque refus porte son texte, pas seulement son code.
    const r = await registerRepository.zeigerSetzen({ ...base, rolle: "gehoert_zu" });
    expect(typeof r.refus.text).toBe("string");
    expect(r.refus.text.length).toBeGreaterThan(10);
  });

  it("une PROPOSITION ne prouve rien avant d'être confirmée, et l'écarter exige un motif", async () => {
    await saeen();
    const pose = await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft",
      herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    expect(pose.zeiger.bestaetigt).toBe(false);
    expect(pose.zeiger.herkunft).toBe("vorschlag");

    expect((await registerRepository.vorschlagVerwerfen(pose.id, { von: "Verwaltung Muster" })).refus.code).toBe("ohne_grund");

    const ok = await registerRepository.vorschlagBestaetigen(pose.id, { von: "Verwaltung Muster", jetzt: JETZT });
    expect(ok.zeiger.bestaetigt).toBe(true);
    expect((await verlaufListe("dateien")).some((s) => s.aktion === "dokumentregister_zeiger_bestaetigt")).toBe(true);
    // Confirmer deux fois ne change rien.
    const encore = await registerRepository.vorschlagBestaetigen(pose.id, { von: "Verwaltung Muster" });
    expect(encore.geaendert).toBe(false);
  });

  it("retirer un rattachement le CLÔT avec son motif : il reste lisible, et la couverture le sait", async () => {
    await saeen();
    const id = zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten");
    expect((await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster" })).refus.code).toBe("ohne_grund");
    const clos = await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster", jetzt: JETZT, grund: "falscher Kasten" });
    expect(clos.zeiger.geschlossenAm).toBe(JETZT);
    const alle = await registerRepository.zeiger("dr:datei:f-ln");
    expect(alle.length, "le lien a été effacé au lieu d'être clos").toBe(2);
    expect(alle.filter((z) => !z.geschlossenAm).length).toBe(1);
    const spur = (await verlaufListe("dateien")).find((s) => s.aktion === "dokumentregister_zeiger_geschlossen");
    expect(spur.grund).toBe("falscher Kasten");
  });

  it("une valeur d'une autre forme dans le magasin ne casse rien : la lecture rend `[]` et le stand le dit", async () => {
    await sSet(REGISTER_KEY, { pas: "une liste" });
    expect(await registerRepository.liste()).toEqual([]);
    const s = await registerRepository.stand();
    expect(s.gelesen).toBe(true);
    expect(s.anzahl).toBe(0);
  });

  it("le lecteur commun lit le registre et les sources SANS doublon, et la pièce devient persistante", async () => {
    await saeen();
    const register = await registerRepository.liste();
    const zeiger = await registerRepository.zeiger();
    const avant = gelesen().eintraege;
    const apres = leseDatencenter({ quellen, weeks, register, zeiger }).eintraege;
    expect(apres.length, "une pièce inscrite au registre était lue deux fois").toBe(avant.length);
    const ln = apres.find((e) => e.wurzel === "dr:datei:f-ln");
    expect(ln.wurzelArt).toBe("persistent");
    expect(ln.herkunft.quelle).toBe("register");
    expect(ln.dateien.map((d) => d.dateiId)).toEqual(["f-ln"]);
    expect(ln.zeiger.length).toBe(2);
    // Un Zeiger clos ne se montre plus, et la pièce ne disparaît pas pour autant.
    await registerRepository.zeigerSchliessen(zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten"),
      { von: "Verwaltung Muster", grund: "falscher Kasten" });
    const nach = leseDatencenter({ quellen, weeks, register, zeiger: await registerRepository.zeiger() }).eintraege;
    expect(nach.find((e) => e.wurzel === "dr:datei:f-ln").zeiger.length).toBe(1);
    expect(nach.length).toBe(avant.length);
  });

  it("les deux clés neuves tiennent leurs trois obligations : magasin, sauvegarde, sortie d'usine", async () => {
    await saeen();
    expect(await sGet(REGISTER_KEY, null)).not.toBe(null);
    expect(await sGet(REGISTER_ZEIGER_KEY, null)).not.toBe(null);
    for (const k of [REGISTER_KEY, REGISTER_ZEIGER_KEY]) {
      expect(BACKUP_KEYS, `${k} n'est pas dans la sauvegarde`).toContain(k);
      // Même place que `state:dokumente` (29.09) : la sauvegarde l'emporte, et
      // c'est la sortie d'usine qui la vide, pas le reset des tableaux de bord.
      expect(ZUSATZ_BACKUP_KEYS, `${k}`).toContain(k);
      expect(KOMPLETT_LEEREN, `${k} ne part pas à la sortie d'usine`).toContain(k);
    }
  });
});

describe("CHAÎNE · la porte de retour existe AVANT celle de l'aller", () => {
  it("une fiche que rien n'a jamais utilisée se retire, avec son motif", async () => {
    await registerRepository.ablegen(normRegisterDokument({
      wurzel: "dr:q:probe", kategorie: "ln", herkunft: { modul: "ln", quelleIds: ["ln:probe"] },
    }), { von: "Verwaltung Muster", jetzt: JETZT });
    expect(await registerRepository.fuerWurzel("dr:q:probe")).toBeTruthy();
    // Sans motif, la porte refuse : défaire une inscription est une décision.
    expect((await registerRepository.ficheZuruecknehmen("dr:q:probe", { von: "Verwaltung Muster" })).refus.code).toBe("ohne_grund");
    const r = await registerRepository.ficheZuruecknehmen("dr:q:probe",
      { von: "Verwaltung Muster", grund: "aus der falschen Quelle gelesen" });
    expect(r.zurueckgenommen).toBe(true);
    expect(await registerRepository.fuerWurzel("dr:q:probe")).toBe(null);
    const spur = (await verlaufListe("dateien")).find((x) => x.aktion === "dokumentregister_zurueckgenommen");
    expect(spur.grund).toBe("aus der falschen Quelle gelesen");
    expect(AKTION_LABEL.dokumentregister_zurueckgenommen).toBeTruthy();
  });

  it("une fiche SUR LAQUELLE un Zeiger pointe ne se retire pas, même clos : un usage passé est une preuve", async () => {
    await saeen();
    const r = await registerRepository.ficheZuruecknehmen("dr:datei:f-ln",
      { von: "Verwaltung Muster", grund: "Versuch" });
    expect(r.refus.code).toBe("fiche_in_gebrauch");
    expect(r.refus.text).toMatch(/Zeiger/);
    expect(await registerRepository.fuerWurzel("dr:datei:f-ln")).toBeTruthy();
    // Et même après la clôture du lien : le Zeiger clos reste, donc le refus reste.
    const id = zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten");
    await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster", grund: "falscher Kasten" });
    expect((await registerRepository.ficheZuruecknehmen("dr:datei:f-ln",
      { von: "Verwaltung Muster", grund: "Versuch" })).refus.code).toBe("fiche_in_gebrauch");
  });

  it("un rattachement clos par erreur se rouvre, avec son motif, et retrouve ce qu'il était", async () => {
    await saeen();
    const id = zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten");
    const avant = (await registerRepository.zeiger("dr:datei:f-ln")).find((z) => z.id === id);
    await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster", jetzt: JETZT, grund: "falscher Kasten" });
    expect((await registerRepository.zeigerWiederOeffnen(id, { von: "Verwaltung Muster" })).refus.code).toBe("ohne_grund");
    const r = await registerRepository.zeigerWiederOeffnen(id, { von: "Verwaltung Muster", grund: "Irrtum: der Kasten war richtig" });
    expect(r.zeiger.geschlossenAm).toBe(null);
    expect(r.zeiger.grund).toBe(null);
    // Rien n'est fabriqué : l'auteur et la date d'origine sont intacts.
    expect(r.zeiger.gesetztVon).toBe(avant.gesetztVon);
    expect(r.zeiger.gesetztAm).toBe(avant.gesetztAm);
    expect(r.zeiger.sids).toEqual(avant.sids);
    const spur = (await verlaufListe("dateien")).find((x) => x.aktion === "dokumentregister_zeiger_wieder_geoeffnet");
    expect(spur.grund).toBe("Irrtum: der Kasten war richtig");
    expect(AKTION_LABEL.dokumentregister_zeiger_wieder_geoeffnet).toBeTruthy();
    // Un lien déjà ouvert ne se rouvre pas : rien ne change, et rien n'est refusé.
    const encore = await registerRepository.zeigerWiederOeffnen(id, { von: "Verwaltung Muster", grund: "noch einmal" });
    expect(encore.geaendert).toBe(false);
  });

  it("un semis laisse UNE ligne par passage avec son compte, pas une par pièce", async () => {
    const b = await saeen();
    const lignes = (await verlaufListe("dateien")).filter((x) => x.aktion === "dokumentregister_saat");
    expect(lignes.length).toBe(2); // les fiches, puis les Zeiger
    const dok = lignes.find((x) => x.details.was === "dokumente");
    expect(dok.details.neu).toBe(b.fichen.neu);
    expect(dok.details.gelesen).toBe(b.fichen.gelesen);
    expect(AKTION_LABEL.dokumentregister_saat).toBeTruthy();
    // Rejoué, le semis n'écrit rien : il ne raconte donc rien de plus.
    await saeen();
    expect((await verlaufListe("dateien")).filter((x) => x.aktion === "dokumentregister_saat").length).toBe(2);
  });
});

describe("CHAÎNE · la file de confirmation : une proposition est une question", () => {
  it("une proposition sonne une fois, et la même proposition ne sonne pas deux fois", async () => {
    await saeen();
    const pose = await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft", herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    expect(pose.zeiger.bestaetigt).toBe(false);
    let glocken = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
    expect(glocken.length).toBe(1);
    expect(glocken[0].id).toBe(`${VORSCHLAG_GLOCKE}:${pose.id}`);
    await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft", herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    glocken = await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE]);
    expect(glocken.length, "la même question a sonné deux fois").toBe(1);
  });

  it("un rattachement POSÉ par un humain ne sonne pas : il n'y a pas de question", async () => {
    await saeen();
    await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft",
    }, { von: "Verwaltung Muster", jetzt: JETZT });
    expect(await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).toEqual([]);
  });

  it("la réponse RETIRE la question : confirmer comme écarter", async () => {
    await saeen();
    const a = await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "akte", id: "AKTE-2026-0001" }, rolle: "betrifft", herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    await registerRepository.vorschlagBestaetigen(a.id, { von: "Verwaltung Muster", jetzt: JETZT });
    expect(await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).toEqual([]);

    const b = await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    expect((await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).length).toBe(1);
    await registerRepository.vorschlagVerwerfen(b.id, { von: "Verwaltung Muster", grund: "falsche Person" });
    expect(await notificationsRepository.meldungenVomTyp([VORSCHLAG_GLOCKE])).toEqual([]);
  });

  it("retirer un rattachement CONFIRMÉ le dit à celui qui l'avait posé ; un lien jamais confirmé ne sonne pas", async () => {
    await saeen();
    const id = zeigerId("dr:datei:f-ln", { art: "kasten", id: KASTEN1 }, "decktSchichten");
    await registerRepository.zeigerSchliessen(id, { von: "Verwaltung Muster", jetzt: JETZT, grund: "falscher Kasten" });
    const glocken = await notificationsRepository.meldungenVomTyp([ZEIGER_GLOCKE]);
    expect(glocken.length).toBe(1);
    expect(glocken[0].prioritaet).toBe("wichtig");
    expect(glocken[0].text).toMatch(/falscher Kasten/);

    const prop = await registerRepository.zeigerSetzen({
      wurzel: "dr:datei:f-ln", ziel: { art: "person", id: "ma-7" }, rolle: "betrifft", herkunft: "vorschlag",
    }, { von: "App", jetzt: JETZT });
    await registerRepository.zeigerSchliessen(prop.id, { von: "Verwaltung Muster", grund: "falsche Person" });
    expect((await notificationsRepository.meldungenVomTyp([ZEIGER_GLOCKE])).length,
      "un lien que personne n'avait confirmé a sonné").toBe(1);
  });
});
