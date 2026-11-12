// ============================================================
//  R11 · BATTERIE V10 — A6 (LA REPETITION) + A7 (LA PANNE) + A14 (LE
//  POIDS) + LE TRANSVERSAL DU LIEU (concurrence, integrite, panne,
//  repetition)                                          · 03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III et IV) :
//   A6  — « Le double scan (UNE ecriture) ; le double storno ; F5 en
//         pleine remise. »
//   A7  — « Le scan pendant une coupure ; la remise interrompue ne solde
//         rien a moitie ; la camera refusee se dit (frontiere R24). »
//   A14 — « Cent articles, mille unites, le radar et la Verfolgung restent
//         vifs. »
//   IV  — « Concurrence : deux comptoirs sur la meme position (le plafond
//         draussen tient sous la course) ; un scan pendant un storno.
//         Integrite : le comptoir, le journal et l'inventaire disent le
//         meme nombre apres chaque geste. Panne : la remise interrompue.
//         Repetition : le double scan. »
//
//  LA COURSE SE JOUE POUR DE VRAI : deux appels concurrents partent
//  ensemble par `Promise.allSettled` sur la MEME position. Le magasin est
//  serialise (`seriellesRepository`) — c'est precisement ce que ce banc
//  verifie : un seul des deux passe, et le refus de l'autre porte son mot.
//
//  LA PANNE NE SE SIMULE PAS EN PENSEE : on coupe le magasin en memoire
//  (le seul etat que le repository lise) au milieu d'un geste, et on relit
//  l'etat apres. Rien de moitie, ou le banc rougit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import {
  artikelStand, lagerInventar, offeneRueckgaben, echtzeitUebersicht,
  verfolgungKennzahlen, materialVorschlaege, einheitSaldo,
} from "../logic.js";

const ID = "p-r11-kegel";
const BAU = "P-R11-BAU";
const MA = "Alex Nguefack";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11 Leitkegel", kategorie: "absperrung",
      einheit: "Stück", bestand: 10, mindest: 0, preis: 12.5, qrAnzahl: 10 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const artikel = () => state().inventar.find((a) => a.id === ID);
const bew = () => state().bewegungen;

describe("R11 · A6 + T-repetition — un geste repete reste UN fait", () => {
  it("le double scan de la MEME sortie est refuse nommement, et le magasin n'a qu'une ecriture", async () => {
    const gemeinsam = { artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack" };
    await materialRepository.bewegungBuchen(gemeinsam);
    await expect(materialRepository.bewegungBuchen({ ...gemeinsam }))
      .rejects.toThrow("Doppelter Scan erkannt");
    expect(bew()).toHaveLength(1);
    expect(artikelStand(artikel(), bew()).draussen, "un double appui ne sort pas 4").toBe(2);
  });

  it("le double storno est idempotent : la deuxieme fois ne rend rien de plus", async () => {
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    await materialRepository.ausgabeStornieren(aus.id, "Anna", "Schicht abgesagt", { rolle: "material" });
    const nachEins = artikelStand(artikel(), bew());
    const wieder = await materialRepository.ausgabeStornieren(aus.id, "Anna", "nochmal", { rolle: "material" });
    expect(wieder.storniert, "la porte rend l'ecriture deja stornee, sans rien ecrire").toBe(true);
    expect(bew().filter((b) => b.quelle === "storno"), "UNE compensation, pas deux").toHaveLength(1);
    expect(artikelStand(artikel(), bew())).toEqual(nachEins);
    expect((await verlaufListe("material")).filter((e) => e.aktion === "ausgabe_storniert"))
      .toHaveLength(1);
  });

  it("F5 en pleine remise : la decision rejouee ne decharge pas deux fois", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 4,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 4, maId: "alex-nguefack", maName: MA,
      fotoId: "file:demo-mat-rueckgabe-foto",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Anna" });
    const nachEins = artikelStand(artikel(), bew());
    // L'ecran est recharge, le bouton reclique : la porte ne rejoue rien.
    const wieder = await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Anna" });
    expect(wieder.status).toBe("akzeptiert");
    expect(bew().filter((b) => b.quelle === "rueckgabe_pruefung"), "UNE decharge").toHaveLength(1);
    expect(artikelStand(artikel(), bew())).toEqual(nachEins);
    expect((await verlaufListe("material")).filter((e) => e.aktion === "rueckgabe_freigegeben"))
      .toHaveLength(1);
  });

  it("le double scan d'une UNITE : le solde de l'objet reste 1, jamais 2", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, einheitNr: 4,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: "P-R11-BAU-2", einheitNr: 4,
      wer: "Lager", empfaenger: "Dorian Hellmann",
    })).rejects.toThrow("Diese QR-Einheit ist bereits ausgegeben");
    expect(einheitSaldo(ID, 4, bew())).toBe(1);
  });
});

describe("R11 · T-concurrence — deux comptoirs sur la meme position", () => {
  it("le plafond du Lager tient sous la course : deux sorties de 6 ne font jamais 12 dehors", async () => {
    const geste = (empfaenger) => materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 6,
      wer: "Lager", empfaenger, empfaengerId: empfaenger.toLowerCase(),
    });
    const ergebnis = await Promise.allSettled([geste(MA), geste("Dorian Hellmann")]);
    const durch = ergebnis.filter((r) => r.status === "fulfilled");
    const abgelehnt = ergebnis.filter((r) => r.status === "rejected");
    expect(durch, "un seul comptoir passe").toHaveLength(1);
    expect(abgelehnt, "l'autre est refuse — et il sait pourquoi").toHaveLength(1);
    expect(String(abgelehnt[0].reason.message)).toBe("Diese Menge ist nicht im Lager verfügbar");
    const st = artikelStand(artikel(), bew());
    expect(st.draussen).toBe(6);
    expect(st.imLager, "jamais negatif, jamais 12 dehors sur 10 possedes").toBe(4);
  });

  it("un retour et un storno lances ensemble ne rendent jamais plus que ce qui est dehors", async () => {
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    const ergebnis = await Promise.allSettled([
      materialRepository.bewegungBuchen({ artikelId: ID, typ: "rueckgabe", baustelle: BAU, menge: 3, wer: "Lager" }),
      materialRepository.ausgabeStornieren(aus.id, "Anna", "Schicht abgesagt", { rolle: "material" }),
    ]);
    // Peu importe l'ordre gagnant : le comptoir revient a 10, jamais 13.
    const st = artikelStand(artikel(), bew());
    expect(st.draussen).toBe(0);
    expect(st.imLager).toBe(10);
    expect(st.bestand).toBe(10);
    const gebucht = bew().filter((b) => b.typ === "rueckgabe").reduce((s, b) => s + b.menge, 0);
    expect(gebucht, "on ne rend jamais plus que les 3 sortis").toBeLessThanOrEqual(3);
    expect(ergebnis.filter((r) => r.status === "fulfilled").length).toBeGreaterThan(0);
  });
});

describe("R11 · A7 + T-panne — rien ne se solde a moitie", () => {
  it("un transfert refuse au dernier garde n'ecrit NI le retour NI la sortie", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 4,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    const vorher = JSON.stringify(bew());
    await expect(materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-VERSCHWUNDEN", menge: 4,
      wer: "Lager", grund: "Kolonne umgesetzt", empfaenger: "Dorian Hellmann",
      gueltigeBaustellen: [BAU, "P-R11-BAU-2"],
    })).rejects.toThrow("Ziel-Baustelle existiert nicht mehr in der Einsatzplanung");
    expect(JSON.stringify(bew()), "le transfert est TOUT ou RIEN").toBe(vorher);
    expect(artikelStand(artikel(), bew()).jeBaustelle).toEqual({ [BAU]: 4 });
  });

  it("un scan pendant une coupure du magasin ne laisse ni ecriture ni demi-etat", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    const heil = JSON.parse(JSON.stringify(state()));
    // LA COUPURE : l'article disparait de l'etat entre deux gestes (le cas
    // reel d'un client resté ouvert pendant qu'un autre poste supprime).
    MEM[MATERIAL_KEY] = { ...state(), inventar: [] };
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 1,
      wer: "Lager", empfaenger: MA,
    })).rejects.toThrow("Artikel nicht gefunden");
    expect(state().bewegungen, "aucune ecriture pendant la coupure")
      .toEqual(heil.bewegungen);
    // Le courant revient : l'etat d'avant est intact, le geste repasse.
    MEM[MATERIAL_KEY] = heil;
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 1,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    });
    expect(artikelStand(artikel(), bew()).draussen).toBe(3);
  });

  it("une remise interrompue : le controle refuse plutot que de rendre deux fois", async () => {
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 3, maId: "alex-nguefack", maName: MA,
      fotoId: "file:demo-mat-rueckgabe-foto",
    });
    // PREMIERE CEINTURE (n394) : tant que la Pruefung reserve la quantite,
    // le comptoir ne peut pas booker le meme retour a la main.
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "rueckgabe", baustelle: BAU, menge: 3, wer: "Lager",
    })).rejects.toThrow("Für diese Menge läuft bereits eine Rückgabe-Prüfung");
    // LA VRAIE INTERRUPTION : le storno, lui, ne consulte pas la Pruefung —
    // la sortie est annulee et la marchandise rentre pendant que le dossier
    // dort encore.
    await materialRepository.ausgabeStornieren(aus.id, "Anna", "Schicht abgesagt", { rolle: "material" });
    // La Freigabe qui suit ne peut plus rendre : elle le DIT, et n'ecrit rien.
    await expect(materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Anna" }))
      .rejects.toThrow("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen");
    expect(artikelStand(artikel(), bew()).imLager, "jamais 13 sur 10 possedes").toBe(10);
    expect(state().rueckgaben[0].status, "le dossier reste ouvert, il ne se perd pas").toBe("pruefung");
    // Et la sortie proposee par la porte fonctionne.
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "abgelehnt", wer: "Anna", notiz: "schon gebucht" });
    expect(state().rueckgaben[0].status).toBe("abgelehnt");
    expect(artikelStand(artikel(), bew()).imLager).toBe(10);
  });
});

describe("R11 · T-integrite — le comptoir, le journal et l'inventaire disent le meme nombre", () => {
  it("apres CHAQUE geste (sortie, transfert, retour, storno), les trois lecteurs concordent", async () => {
    const pruefe = async (etikett) => {
      const st = artikelStand(artikel(), bew());
      const zeile = lagerInventar(state().inventar, [], { bewegungen: bew() })[0];
      expect(zeile.verfuegbar, etikett + " — tableau vs comptoir").toBe(st.imLager);
      expect(zeile.draussen, etikett + " — draussen").toBe(st.draussen);
      const offen = offeneRueckgaben(state().inventar, bew(), [], new Date(), state().rueckgaben);
      expect(offen.reduce((s, o) => s + o.menge, 0), etikett + " — radar vs comptoir").toBe(st.draussen);
      expect(verfolgungKennzahlen(state().inventar, bew(), [], new Date(), state().rueckgaben).mengeDraussen,
        etikett + " — KPI").toBe(st.draussen);
      const summeEcht = echtzeitUebersicht({ inventar: state().inventar, bewegungen: bew(),
        weeks: [], rueckgaben: state().rueckgaben })
        .filter((z) => z.baustelle && z.baustelle !== "—" && z.letzteBewegung !== "Plan (Mosaik)")
        .reduce((s, z) => s + (z.menge || 0), 0);
      expect(summeEcht, etikett + " — apercu temps reel, jamais deux fois (n264)").toBe(st.draussen);
    };
    await pruefe("depart");
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 5,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    await pruefe("apres la sortie");
    await materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-R11-BAU-2", menge: 2,
      wer: "Lager", grund: "Kolonne umgesetzt", empfaenger: "Dorian Hellmann",
      empfaengerId: "dorian-hellmann",
    });
    await pruefe("apres le transfert");
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "rueckgabe", baustelle: "P-R11-BAU-2", menge: 2, wer: "Lager",
    });
    await pruefe("apres le retour");
    await materialRepository.ausgabeStornieren(aus.id, "Anna", "Schicht abgesagt", { rolle: "material" });
    await pruefe("apres le storno");
    expect(artikelStand(artikel(), bew()).imLager, "tout est rentre").toBe(10);
  });
});

describe("R11 · A14 — le poids : cent articles, mille unites", () => {
  it("le radar, l'apercu et les Vorschlaege restent vifs sur cent articles et mille positions", () => {
    const jetzt = new Date("2026-09-03T09:00:00.000Z");
    const inventar = [];
    const bewegungen = [];
    for (let i = 0; i < 100; i++) {
      const id = "last-" + i;
      inventar.push({ id, name: "P-LAST Artikel " + i, kategorie: "absperrung",
        einheit: "Stück", bestand: 50, mindest: 5, preis: 9.9, qrAnzahl: 10 });
      for (let j = 0; j < 10; j++) {
        bewegungen.push({ id: `b-${i}-${j}`, artikelId: id, typ: "ausgabe", menge: 1,
          baustelle: "P-LAST-BAU-" + (j % 5), wer: "Lager",
          empfaenger: "MA " + (j % 7), empfaengerId: "ma-" + (j % 7),
          einheitNr: j + 1, ts: new Date(jetzt.getTime() - (j + 8) * 86400000).toISOString() });
      }
    }
    expect(bewegungen).toHaveLength(1000);

    const t0 = Date.now();
    const offen = offeneRueckgaben(inventar, bewegungen, [], jetzt, []);
    const kpi = verfolgungKennzahlen(inventar, bewegungen, [], jetzt, []);
    const echt = echtzeitUebersicht({ inventar, bewegungen, weeks: [], rueckgaben: [] });
    const vor = materialVorschlaege(inventar, bewegungen, [], { now: jetzt });
    const dauer = Date.now() - t0;

    // Les nombres restent JUSTES sous la charge — c'est le premier critere.
    expect(offen, "100 articles x 5 chantiers").toHaveLength(500);
    expect(kpi.mengeDraussen).toBe(1000);
    expect(kpi.artikelDraussen).toBe(100);
    expect(offen.every((o) => o.ueberfaellig), "toutes ces sorties ont plus de 7 jours").toBe(true);
    expect(vor).toHaveLength(500);
    expect(echt.length).toBeGreaterThan(0);
    // Et « vif » veut dire un ecran qui s'ouvre, pas une minute de calcul.
    expect(dauer, `les quatre lecteurs ont mis ${dauer} ms`).toBeLessThan(8000);
  });
});
