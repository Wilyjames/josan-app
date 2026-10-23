// ============================================================
//  SCÉNARIO 8 — MATERIAL (docs/SZENARIEN.md)
//
//  A : « La gestion du stock, d'un bout à l'autre » — 15 étapes, seul.
//  B : « Le matériel qui ne revient pas » — 14 étapes.
//
//  Le risque propre à ce profil : le stock est une SOMME. Une écriture en
//  double, un retour validé deux fois, une perte oubliée — et le chiffre
//  affiché ne correspond plus à ce qu'il y a dans le dépôt. Personne ne s'en
//  aperçoit avant le jour où le matériel manque sur un chantier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";
import { materialRepository } from "../modules/material/repository.js";
import {
  artikelStand, meinMaterial, offeneRueckgaben, normName,
} from "../modules/material/logic.js";
import { notationRepository } from "../modules/notation/repository.js";
import { postfachMaterial } from "../modules/dateien/logic.js";
import { matDeepLink } from "../lib/qr.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MW = "Materialwirtschaft";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "3", status: "geplant", standort: "Lager" }];
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? ANNA.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const standVon = async (artikelId) => {
  const u = await materialRepository.uebersicht();
  const a = u.inventar.find((x) => x.id === artikelId);
  return artikelStand(a, u.bewegungen);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « La gestion du stock, d'un bout à l'autre »
// ============================================================
describe("Szenario 8A — Material : le stock d'un bout à l'autre, seul", () => {
  it("les 15 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ① dix articles avec seuils. Le module fournit un inventaire de base :
    // on compte donc CE QU'ON AJOUTE, pas un total absolu.
    const basis = (await materialRepository.uebersicht()).inventar.length;
    const artikel = [];
    for (let i = 0; i < 10; i++) {
      artikel.push(await materialRepository.inventarSpeichern({ rolle: "material",
        name: `Artikel ${i}`, bestand: 20, kategorie: i < 2 ? "ATWS" : "Sonstiges", minBestand: 5,
      }));
    }
    const atws = artikel[0];
    let u = await materialRepository.uebersicht();
    expect(u.inventar.length - basis, "① dix articles ajoutés").toBe(10);

    // ② QR par unité pour deux catégories, et le lien qu'il encode
    await materialRepository.qrEinzelKategorieSetzen("ATWS", true, MW);
    u = await materialRepository.uebersicht();
    expect(u.qrEinzelKategorien && u.qrEinzelKategorien.ATWS, "② le suivi par unité est actif").toBe(true);
    const link = matDeepLink(atws.id, "https://josan-cockpit.de", 3);
    expect(link, "le QR encode l'article…").toContain(atws.id);
    expect(link, "…et l'unité précise").toContain("3");

    // ③ le matériel planifié par l'Einsatzleiter est visible
    expect(postfachMaterial(week, 0), "③ la demande du chantier est là").toHaveLength(1);
    expect(postfachMaterial(week, 0)[0].name).toBe("ATWS-Signalgeber");

    // ⑤ six sorties vers quatre chantiers
    const ziele = ["Speyer Bf", "Karlsruhe Gbf", "Homburg", "Speyer Bf", "Karlsruhe Gbf", "Homburg"];
    for (let i = 0; i < 6; i++) {
      await materialRepository.bewegungBuchen({
        artikelId: artikel[i % 3].id, typ: "ausgabe", baustelle: ziele[i], menge: 2,
        wer: MW, empfaenger: ANNA.name, empfaengerId: ANNA.id,
      });
    }
    let stand = await standVon(atws.id);
    expect(stand.imLager, "⑤ 20 − 2 sorties de 2 = 16").toBe(16);

    // ⑥ un article passe sous le seuil → il apparaît au radar
    await materialRepository.bewegungBuchen({
      artikelId: artikel[3].id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 16,
      wer: MW, empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const standNiedrig = await standVon(artikel[3].id);
    expect(standNiedrig.imLager, "⑥ il ne reste que 4 au dépôt").toBe(4);
    expect(standNiedrig.imLager < 5, "…soit sous le seuil de 5").toBe(true);
    const nMw = await glockeDispo("material");
    expect(nMw.some((x) => /Bestand|Artikel 3/i.test(txt(x))),
      "…et le service est prévenu, sans avoir à surveiller l'écran").toBe(true);

    // ⑧⑨ propositions du plan : une acceptée, une refusée
    const vorschlagOk = {
      key: "v-ok",
      aktion: { typ: "ausgabe", artikelId: atws.id, baustelle: "Speyer Bf", menge: 3 },
    };
    await materialRepository.vorschlagEntscheiden({
      vorschlag: vorschlagOk, status: "akzeptiert", wer: MW,
      empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    stand = await standVon(atws.id);
    expect(stand.imLager, "⑧ la proposition acceptée SORT vraiment le matériel").toBe(13);

    await materialRepository.vorschlagEntscheiden({
      vorschlag: { key: "v-nein", aktion: { typ: "ausgabe", artikelId: artikel[4].id, baustelle: "Homburg", menge: 5 } },
      status: "abgelehnt", wer: MW, notiz: "nicht verfügbar",
    });
    stand = await standVon(artikel[4].id);
    expect(stand.imLager, "⑨ la proposition refusée ne bouge RIEN").toBe(20);

    // ⑩ trois retours : deux acceptés, un refusé
    const r1 = await materialRepository.rueckgabeEinreichen({
      artikelId: atws.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f1",
    });
    const r2 = await materialRepository.rueckgabeEinreichen({
      artikelId: artikel[1].id, baustelle: "Karlsruhe Gbf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f2",
    });
    const r3 = await materialRepository.rueckgabeEinreichen({
      artikelId: artikel[2].id, baustelle: "Homburg", menge: 2, maId: ANNA.id, maName: ANNA.name,
      fotoId: "f3", zustand: "beschaedigt",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r1.id, status: "akzeptiert", wer: MW });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r2.id, status: "akzeptiert", wer: MW });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r3.id, status: "abgelehnt", wer: MW, notiz: "beschädigt" });

    stand = await standVon(atws.id);
    expect(stand.imLager, "⑩ deux unités reviennent : 13 + 2").toBe(15);
    const standAbgelehnt = await standVon(artikel[2].id);
    // Cet article est sorti DEUX fois vers Homburg (2 + 2). Le retour de 2 a
    // été refusé : les 4 restent dehors, au compte du Mitarbeiter.
    expect(standAbgelehnt.jeBaustelle["Homburg"],
      "un retour REFUSÉ ne décharge personne").toBe(4);

    // ⑪ valider deux fois le même retour ne double PAS l'écriture
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r1.id, status: "akzeptiert", wer: MW });
    stand = await standVon(atws.id);
    expect(stand.imLager, "⑪ toujours 15 — pas de seconde reprise").toBe(15);

    // ⑫ correction directe d'une quantité
    await materialRepository.inventarFeld(artikel[5].id, "bestand", 30);
    u = await materialRepository.uebersicht();
    expect(u.inventar.find((a) => a.id === artikel[5].id).bestand, "⑫ la correction est prise").toBe(30);

    // ⑬ suppression d'un mouvement erroné, avec motif
    const falsch = await materialRepository.bewegungBuchen({
      artikelId: artikel[6].id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 4,
      wer: MW, empfaenger: BERND.name, empfaengerId: BERND.id,
    });
    let standVorher = await standVon(artikel[6].id);
    expect(standVorher.imLager).toBe(16);
    await materialRepository.bewegungLoeschen(falsch.id, MW, "Falscheingabe");
    const standNachher = await standVon(artikel[6].id);
    expect(standNachher.imLager, "⑬ le stock revient à son état").toBe(20);
    u = await materialRepository.uebersicht();
    expect(u.audit.some((a) => /geloescht|bewegung/i.test(a.aktion || "")),
      "…et la suppression laisse une trace").toBe(true);

    // ⑭ une perte, puis un article obsolète supprimé
    await materialRepository.inventarFeld(artikel[7].id, "bestand", 19); // 1 perdu
    await materialRepository.inventarLoeschen(artikel[8].id, "Artikel wird nicht mehr geführt");
    u = await materialRepository.uebersicht();
    expect(u.inventar.map((a) => a.id), "⑭ l'article obsolète est parti").not.toContain(artikel[8].id);
    expect(u.inventar.length - basis, "…il en reste neuf des miens").toBe(9);

    // ---- BILAN DE VÉRITÉ ----
    // le stock = initial − sorties + retours acceptés, à l'unité près
    stand = await standVon(atws.id);
    const bewATWS = u.bewegungen.filter((b) => b.artikelId === atws.id);
    const raus = bewATWS.filter((b) => b.typ === "ausgabe").reduce((s, b) => s + Number(b.menge), 0);
    const rein = bewATWS.filter((b) => b.typ === "rueckgabe").reduce((s, b) => s + Number(b.menge), 0);
    expect(stand.imLager, "le calcul du stock est exact").toBe(20 - raus + rein);
    // une seule reprise pour r1, malgré la double validation
    expect(bewATWS.filter((b) => b.typ === "rueckgabe"), "aucune écriture en double").toHaveLength(1);
  });
});

// ============================================================
//  B — « Le matériel qui ne revient pas »
// ============================================================
describe("Szenario 8B — Material × Mitarbeiter : ce qui ne revient pas", () => {
  it("les 14 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ①② trois ATWS remis à Anna → elle est notifiée, elle en répond
    const atws = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "ATWS-Signalgeber", bestand: 10, kategorie: "ATWS", minBestand: 2,
    });
    _resetDemo();
    const bew = await materialRepository.bewegungBuchen({
      artikelId: atws.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
      wer: MW, empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot",
    });
    let nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /material|ATWS|Übergabe/i.test(txt(x))),
      "② elle apprend qu'elle en est responsable").toBe(true);
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });

    // ④ le chantier est fini, le matériel est encore dehors
    let u = await materialRepository.uebersicht();
    const draussen = meinMaterial(u.inventar, u.bewegungen, ANNA.name);
    expect(draussen.some((x) => x.artikelId === atws.id), "④ trois unités toujours dehors").toBe(true);
    const offen = offeneRueckgaben(u.inventar, u.bewegungen, [week], new Date("2026-08-01"), u.rueckgaben);
    expect(offen.length, "⑤ le digest le voit").toBeGreaterThan(0);

    // ⑥ relance du MA
    _resetDemo();
    await notificationsRepository.sende({
      an: "ma:" + ANNA.id, typ: "material_rueckgabe_faellig", prioritaet: "wichtig",
      id: "mat-relance:" + atws.id, titel: "Material-Rückgabe fällig",
      text: "ATWS-Signalgeber · 3 Stück · Speyer Bf", ziel: { tab: "material" },
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => x.id === "mat-relance:" + atws.id), "⑥ la relance arrive").toBe(true);

    // ⑦⑧ elle rend 2 unités ; en rendre 4 est REFUSÉ
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: atws.id, baustelle: "Speyer Bf", menge: 4, maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    }), "⑧ on ne rend pas plus qu'on n'a pris").rejects.toThrow();

    _resetDemo();
    const rueck = await materialRepository.rueckgabeEinreichen({
      artikelId: atws.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name,
      fotoId: "f-rueck", notiz: "Einsatz beendet",
    });
    const nMw = await glockeDispo("material");
    expect(nMw.some((x) => /rückgabe|ATWS/i.test(txt(x))), "⑦ la demande atteint le dépôt").toBe(true);

    // ⑨ le dépôt accepte → il reste exactement UNE unité dehors
    _resetDemo();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: rueck.id, status: "akzeptiert", wer: MW, notiz: "im Lager verbucht",
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /rückgabe|akzeptiert|verbucht/i.test(txt(x))),
      "⑨ elle sait qu'elle est déchargée de 2").toBe(true);
    u = await materialRepository.uebersicht();
    const stand = artikelStand(u.inventar.find((a) => a.id === atws.id), u.bewegungen);
    expect(stand.jeBaustelle["Speyer Bf"], "⑨ il reste UNE unité dehors").toBe(1);
    expect(stand.imLager, "…et 9 au dépôt").toBe(9);

    // ⑩⑪ la troisième est déclarée perdue, son coût est saisi
    await materialRepository.bewegungBuchen({
      artikelId: atws.id, typ: "rueckgabe", baustelle: "Speyer Bf", menge: 1,
      wer: MW, notiz: "Verlust — abgeschrieben", zustand: "defekt",
    });
    await materialRepository.inventarFeld(atws.id, "bestand", 9); // l'unité perdue sort du parc
    u = await materialRepository.uebersicht();
    const standEnde = artikelStand(u.inventar.find((a) => a.id === atws.id), u.bewegungen);
    expect(standEnde.jeBaustelle["Speyer Bf"] || 0, "⑩ plus rien dehors").toBe(0);

    // ⑬⑭ une Stellungnahme est ouverte pour Anna → elle doit s'expliquer
    _resetDemo();
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Verlust ATWS-Signalgeber",
      text: "Bitte um Stellungnahme.", verursacher: [ANNA.id], erstelltVon: MW,
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /Stellungnahme|Verlust/i.test(txt(x))), "⑭ elle est prévenue").toBe(true);
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /Verlust ATWS/i.test(txt(x))),
      "…et ce n'est PAS l'affaire de Bernd").toBe(false);

    // ---- BILAN DE VÉRITÉ ----
    const no = await notationRepository.uebersicht();
    expect(no.stellungnahmen.filter((s) => normName(s.baustelle) === normName("Speyer Bf")),
      "l'affaire est dans le dossier de SON chantier").toHaveLength(1);
    // le journal raconte toute l'histoire : sortie, retour, perte
    const journal = u.bewegungen.filter((b) => b.artikelId === atws.id);
    expect(journal.filter((b) => b.typ === "ausgabe")).toHaveLength(1);
    expect(journal.filter((b) => b.typ === "rueckgabe"), "un retour accepté + la perte").toHaveLength(2);
  });
});
