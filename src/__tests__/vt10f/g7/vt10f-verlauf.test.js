// ============================================================
//  VT10F · G7 — MODULE 27 VERLAUF (audit universel)
//
//  §1 du contrat : « une écriture sans Verlauf est un défaut ; kein
//  Fake-Success : un geste refusé n'écrit pas de succès ». Ce banc audite
//  DEUX chaînes critiques distinctes :
//   ① la chaîne LN (module 17) — chaque dépôt/acceptation laisse une trace
//      lisible, un dépôt refusé n'en laisse AUCUNE ;
//   ② la porte de correction du journal lui-même (`verlaufRepository.
//      richtigstellen`, `modules/verlauf/repository.js`) — la seule
//      écriture qui touche le Verlauf DE L'INTÉRIEUR : droit de lire le
//      journal global = droit de le corriger, correction ≠ suppression
//      (aucune fonction d'effacement n'existe dans ce fichier), avant/après
//      lisibles, cloches au rôle concerné + à l'Administrator, garde du
//      double clic.
//
//  À BLANC : MEM, démo locale, temps piloté.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, alsAkteur } from "../welt/welt.js";
import { lnRepository } from "../../../modules/ln/repository.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import {
  verlaufRepository, darfRichtigstellen, korrigierterWert, glockenZiele,
} from "../../../modules/verlauf/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";

const LNB = { name: "VT10F-LNB · Rita Voss", drole: "lnb" };
const SAKRA = { name: "VT10F-Sakra · Marko Held", drole: "mitarbeiter" };
const MASTER = { name: "VT10F-Master · le propriétaire", drole: "master" };
const TEAMLEITER = { name: "VT10F-Teamleiter · Nadine Roth", drole: "teamleiter" };

let n = 0;
const neueKey = () => `2026-09-22|0|${n++}`;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22), toFake: ["Date"] });
  await weltBauen();
}, 60000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LA CHAÎNE LN, VUE DEPUIS LE VERLAUF — succès tracé, refus muet
// ============================================================
describe("① Verlauf · la chaîne LN laisse une trace exacte — jamais de faux succès", () => {
  it("un dépôt réussi porte domaine/aktion/akteur/ref/vorher/nachher exacts", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-vg1", fname: "n.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    const [entree] = (await verlaufListe("ln")).filter((e) => e.ref === key);
    expect(entree).toBeDefined();
    expect(entree.domaene).toBe("ln");
    expect(entree.aktion).toBe("ln_eingereicht");
    expect(entree.akteur).toBe(SAKRA.name);
    expect(entree.vorher).toBeNull();
    expect(entree.nachher).toBe("hochgeladen");
    expect(typeof entree.ts).toBe("string");
    expect(entree.id).toBeTruthy();
  });

  it("kein Fake-Success : un dépôt refusé (sans fichier) n'écrit STRICTEMENT rien", async () => {
    const key = neueKey();
    const avant = (await verlaufListe("ln")).length;
    const res = await lnRepository.einreichen({ key, fileId: null, dateien: [], wer: SAKRA.name });
    expect(res.verweigert).toBe(true);
    const apres = (await verlaufListe("ln")).length;
    expect(apres, "aucune ligne de plus pour un geste refusé").toBe(avant);
  });

  it("une acceptation puis une reprise non autorisée : la reprise refusée n'écrit rien (double garde)", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-vg2", fname: "n2.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    await alsAkteur(LNB, async () => lnManagementRepository.akzeptieren({
      key, rec: (await lnRepository.list())[key], akteur: LNB.name,
    }));
    const avant = (await verlaufListe("ln")).length;
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec: (await lnRepository.list())[key], grund: "x", akteur: "Imposteur", rolle: "kraftstoff",
    })).rejects.toThrow();
    const apres = (await verlaufListe("ln")).length;
    expect(apres, "kein Fake-Success sur la reprise").toBe(avant);
  });
});

// ============================================================
//  ② LA PORTE DE RICHTIGSTELLUNG — correction ≠ suppression
// ============================================================
describe("② Verlauf · richtigstellen — droit de lire = droit de corriger, jamais de supprimer", () => {
  it("darfRichtigstellen : master/teamleiter (vue 'verlauf') oui, kraftstoff (pas de vue 'verlauf') non", () => {
    expect(darfRichtigstellen("master")).toBe(true);
    expect(darfRichtigstellen("teamleiter")).toBe(true);
    expect(darfRichtigstellen("kraftstoff")).toBe(false);
    expect(darfRichtigstellen("")).toBe(false);
    expect(darfRichtigstellen(null)).toBe(false);
  });

  it("aucune fonction de suppression n'existe sur la porte — la surface EST ['richtigstellen']", () => {
    expect(Object.keys(verlaufRepository)).toEqual(["richtigstellen"]);
  });

  async function originalDeposeEtAccepte() {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-vg3", fname: "n3.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    await alsAkteur(LNB, async () => {
      await lnManagementRepository.akzeptieren({
        key, rec: (await lnRepository.list())[key], akteur: LNB.name,
      });
    });
    const [entree] = (await verlaufListe("ln")).filter((e) => e.ref === key && e.aktion === "ln_akzeptiert");
    return entree;
  }

  it("glockenZiele (fonction pure) : la boîte du rôle de la ligne + Administrator, jamais deux fois la même", () => {
    // Unitaire, décorrélé de la propagation de session : `original.rolle`
    // vient ici en clair, comme le lirait l'écran de Verlauf.
    expect(glockenZiele({ id: "vt10f-syn-1", rolle: "lnb" })).toEqual(["lnb", "master"]);
    // Une ligne déjà tenue par master ne duplique pas la boîte.
    expect(glockenZiele({ id: "vt10f-syn-2", rolle: "master" })).toEqual(["master"]);
    // Un rôle absent de la matrice (pas un vrai profil) ne livre à personne
    // qui n'existe pas — seule l'Administrator reste garantie.
    expect(glockenZiele({ id: "vt10f-syn-3", rolle: "" })).toEqual(["master"]);
  });

  it("correction autorisée (master) : entrée AVANT/APRÈS, et la cloche Administrator sonne toujours", async () => {
    const original = await originalDeposeEtAccepte();
    expect(korrigierterWert(original)).toBe(LNB.name); // 'nachher' absent ici → akteur

    const zielBoxen = glockenZiele(original);
    expect(zielBoxen).toContain("master"); // garanti quel que soit le rôle porté par la ligne
    expect(new Set(zielBoxen).size).toBe(zielBoxen.length); // jamais deux fois la même boîte

    const res = await verlaufRepository.richtigstellen({
      original, grund: "Nom mal orthographié", richtig: "VT10F-LNB · Rita Vosz",
      akteur: MASTER.name, drole: "master",
    });
    expect(res.ok, res.fehler).toBe(true);
    expect(res.eintrag.aktion).toBe("eintrag_richtiggestellt");
    expect(res.eintrag.vorher).toBe(LNB.name);
    expect(res.eintrag.nachher).toBe("VT10F-LNB · Rita Vosz");

    const boiteMaster = await notificationsRepository.list({ art: "dispo", drole: "master" });
    expect(boiteMaster.some((m) => m.typ === "verlauf_richtiggestellt"),
      "l'Administrator est TOUJOURS dans glockenZiele — la cloche doit sonner").toBe(true);
  });

  it("correction refusée pour un rôle sans vue Verlauf — ok:false, AUCUNE entrée écrite", async () => {
    const original = await originalDeposeEtAccepte();
    const avant = (await verlaufListe()).length;
    const res = await verlaufRepository.richtigstellen({
      original, grund: "Tentative", richtig: "X", akteur: "VT10F-Imposteur", drole: "kraftstoff",
    });
    expect(res.ok).toBe(false);
    expect(res.fehler).toBeTruthy();
    const apres = (await verlaufListe()).length;
    expect(apres, "kein Fake-Success : le refus n'écrit rien").toBe(avant);
  });

  it("on ne corrige pas une correction — la ligne d'origine seule se corrige", async () => {
    const original = await originalDeposeEtAccepte();
    const premiere = await verlaufRepository.richtigstellen({
      original, grund: "Premier motif", richtig: "Première correction",
      akteur: MASTER.name, drole: "master",
    });
    expect(premiere.ok).toBe(true);
    const avant = (await verlaufListe()).length;
    const seconde = await verlaufRepository.richtigstellen({
      original: premiere.eintrag, grund: "Re-correction", richtig: "Y",
      akteur: MASTER.name, drole: "master",
    });
    expect(seconde.ok).toBe(false);
    expect((await verlaufListe()).length, "kein Fake-Success").toBe(avant);
  });

  it("double clic (Promise.all, même geste) → UNE seule ligne de correction", async () => {
    const original = await originalDeposeEtAccepte();
    const avant = (await verlaufListe()).length;
    const [a, b] = await Promise.all([
      verlaufRepository.richtigstellen({
        original, grund: "Doublon G7", richtig: "Une seule fois",
        akteur: TEAMLEITER.name, drole: "teamleiter",
      }),
      verlaufRepository.richtigstellen({
        original, grund: "Doublon G7", richtig: "Une seule fois",
        akteur: TEAMLEITER.name, drole: "teamleiter",
      }),
    ]);
    expect(a.ok && b.ok).toBe(true);
    expect(a.doppelt || b.doppelt, "l'un des deux gestes se reconnaît en second").toBe(true);
    const apres = (await verlaufListe()).length;
    expect(apres - avant, "un double clic simultané n'écrit qu'UNE ligne").toBe(1);
  });
});
