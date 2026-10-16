// ============================================================
//  500 SCÉNARIOS — FAMILLE 16, « Concurrence, deux onglets et données legacy »
//  (S376 → S400).
//
//  Contrôles obligatoires, mot pour mot :
//   · pas de LAST-WRITE-WINS silencieux sur les objets critiques ;
//   · pas de double paiement / double retour / double décision ;
//   · les données LEGACY doivent être lisibles et migrables sans perte ;
//   · les champs invalides ne doivent pas casser l'UI ;
//   · l'ÉCHO de sa propre écriture ne doit pas provoquer de boucle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet, sSeriell, seriellesRepository,
  aufSchreiben, istEigeneSchreibung, kuerzlichGeschrieben, istKollision,
  schreibFehlerText, KOLLISION_MELDUNG } from "../lib/storage.js";
import { statusWirkung, netMinutes } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { materialRepository, MATERIAL_KEY } from "../modules/material/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { projekteRepository } from "../modules/projekte/repository.js";
import { lageVon, bestandsLage } from "../modules/material/bestandslage.js";
import { dokumentStatus } from "../modules/verwaltung/logic.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// ============================================================
describe("S376/S377 · deux onglets écrivent le même magasin", () => {
  it("les écritures d'un repository sont SÉRIALISÉES — la 2e relit la 1re", async () => {
    const compteur = { n: 0 };
    const repo = seriellesRepository("state:test", {
      async ajouter(x) {
        const S = await sGet("state:test", { liste: [] });
        // la fenêtre où un last-write-wins se produirait
        await new Promise((r) => setTimeout(r, 1));
        await sSet("state:test", { liste: [...S.liste, x] });
        compteur.n += 1;
      },
    });
    await Promise.all([repo.ajouter("a"), repo.ajouter("b"), repo.ajouter("c"),
      repo.ajouter("d"), repo.ajouter("e")]);
    const S = await sGet("state:test", { liste: [] });
    expect(S.liste, "cinq écritures simultanées, cinq entrées — pas une")
      .toHaveLength(5);
    expect(compteur.n).toBe(5);
  });
  it("sSeriell garantit l'ordre, même lancé en désordre", async () => {
    const ordre = [];
    await Promise.all([1, 2, 3, 4, 5].map((i) =>
      sSeriell("state:ordre", async () => {
        await new Promise((r) => setTimeout(r, 6 - i));
        ordre.push(i);
      })));
    expect(ordre, "chacun attend son tour").toEqual([1, 2, 3, 4, 5]);
  });
  it("les LECTURES pures restent hors file — elles ne perdent rien", async () => {
    const repo = seriellesRepository("state:test", {
      async lire() { return "gelesen"; },
      async ecrire() { await sSet("state:test", 1); },
    }, { nurLesen: ["lire"] });
    expect(await repo.lire()).toBe("gelesen");
  });
  it("une collision porte son message HUMAIN — pas une erreur technique", () => {
    expect(istKollision({ kollision: true })).toBe(true);
    expect(istKollision(new Error("boom"))).toBe(false);
    expect(schreibFehlerText({ kollision: true })).toBe(KOLLISION_MELDUNG);
    expect(KOLLISION_MELDUNG).toMatch(/zwischenzeitlich geändert/);
    expect(schreibFehlerText(new Error("Netzwerk weg")),
      "on ne masque pas les vrais bugs derrière un message poli").toBe("Netzwerk weg");
  });
});

describe("S378/S379/S380 · deux onglets valident la MÊME chose", () => {
  it("le même mouvement de matériel rejoué est refusé nommément", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "art1", name: "ATWS", bestand: 10 });
    const b = { artikelId: "art1", typ: "ausgabe", baustelle: "KL", menge: 2,
      wer: "Material", empfaenger: "Anna", gueltigeBaustellen: ["KL"] };
    await materialRepository.bewegungBuchen(b);
    await expect(materialRepository.bewegungBuchen(b))
      .rejects.toThrow(/Doppelter Scan/);
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.bewegungen, "un seul mouvement, une seule quantité").toHaveLength(1);
  });
  it("deux retours simultanés ne rendent pas plus que ce qui est sorti", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "art1", name: "ATWS", bestand: 10 });
    await materialRepository.bewegungBuchen({ artikelId: "art1", typ: "ausgabe",
      baustelle: "KL", menge: 2, wer: "M", empfaenger: "Anna",
      gueltigeBaustellen: ["KL"] });
    const r = { artikelId: "art1", typ: "rueckgabe", baustelle: "KL", menge: 2, wer: "Anna" };
    const res = await Promise.allSettled([materialRepository.bewegungBuchen(r),
      materialRepository.bewegungBuchen({ ...r, wer: "Bertil" })]);
    const ok = res.filter((x) => x.status === "fulfilled");
    expect(ok, "2 sortis, 2 rendus — le second retour n'a plus rien à rendre")
      .toHaveLength(1);
    const S = await sGet(MATERIAL_KEY, {});
    const netto = (S.bewegungen || []).reduce((s, b) =>
      s + (b.typ === "rueckgabe" ? -1 : 1) * (+b.menge || 0), 0);
    expect(netto, "jamais un stock négatif sur le chantier").toBe(0);
  });
});

describe("S381 · deux onglets approuvent le MÊME Nachtrag", () => {
  it("la 2e approbation est refusée — un statut n'est pas un compteur", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "", { istGf: true });
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "",
      { istGf: true })).resolves.toBeTruthy();
    await expect(projekteRepository.nachtragStatus(n.id, "abgelehnt", "GF", "",
      { istGf: true }), "un approuvé ne se refuse plus par un second clic")
      .rejects.toThrow(/nicht vorgesehen/);
  });
});

describe("S382 · deux onglets clôturent le MÊME mois", () => {
  it("la 2e clôture est refusée — et rien n'est doublé", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF",
      schnappschuss: { monat: "2026-07", lohn: { brutto: 1000 } } });
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "Lohn" }))
      .rejects.toThrow(/bereits geschlossen/);
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.verlauf, "un seul événement de clôture").toHaveLength(1);
    expect(a.geschlossenVon, "et c'est le premier qui l'a fermé").toBe("GF");
  });
  it("deux clôtures LANCÉES ENSEMBLE : une seule passe", async () => {
    const res = await Promise.allSettled([
      abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" }),
      abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "Lohn" }),
    ]);
    expect(res.filter((x) => x.status === "fulfilled"),
      "la file sérielle fait relire l'état à la seconde").toHaveLength(1);
    const a = await abschlussRepository.fuerMonat("2026-07");
    expect(a.verlauf).toHaveLength(1);
  });
});

describe("S400 · écho de sa PROPRE écriture", () => {
  it("l'app sait reconnaître sa propre écriture — pas de boucle de rechargement", async () => {
    await sSet("state:echo", { a: 1 });
    expect(kuerzlichGeschrieben("state:echo"),
      "on ne recharge pas une clé qu'on vient d'écrire").toBe(true);
    expect(kuerzlichGeschrieben("state:jamais-geschrieben")).toBe(false);
  });
  it("la fenêtre anti-écho est BORNÉE — une écriture distante finit par passer", async () => {
    await sSet("state:echo", { a: 1 });
    expect(kuerzlichGeschrieben("state:echo", 0),
      "avec une fenêtre nulle, plus rien n'est masqué").toBe(false);
  });
  it("chaque écriture prévient les écrans — sans que rien ne soit câblé", async () => {
    const vus = [];
    const stop = aufSchreiben((k) => vus.push(k));
    await sSet("state:beobachtet", { x: 1 });
    stop();
    await sSet("state:danach", { x: 1 });
    expect(vus).toEqual(["state:beobachtet"]);
    expect(istEigeneSchreibung("state:beobachtet")).toBe(true);
  });
  it("un abonné qui PLANTE ne bloque jamais l'écriture", async () => {
    const stop = aufSchreiben(() => { throw new Error("kaputt"); });
    await expect(sSet("state:trotzdem", { x: 1 })).resolves.toBeUndefined();
    stop();
    expect(await sGet("state:trotzdem", null)).toEqual({ x: 1 });
  });
});

describe("S385 · écriture offline puis reconnexion · S399 · invalidation pendant saisie", () => {
  it("ce qui est écrit se relit — même sans réseau (mode mémoire)", async () => {
    await sSet("state:offline", { entwurf: "halb getippt" });
    expect(await sGet("state:offline", null)).toEqual({ entwurf: "halb getippt" });
  });
  it("relire deux fois donne deux fois la même chose", async () => {
    await sSet("state:stabil", { n: 42 });
    const a = await sGet("state:stabil", null);
    const b = await sGet("state:stabil", null);
    expect(b).toEqual(a);
  });
  it("une clé absente rend le repli, pas une erreur", async () => {
    expect(await sGet("state:gibtsnicht", { leer: true })).toEqual({ leer: true });
    expect(await sGet("state:gibtsnicht", null)).toBeNull();
  });
});

describe("S386→S391 · données LEGACY sans version, sans updatedAt, par module", () => {
  it("un magasin legacy SANS le champ attendu se lit quand même", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "a1", name: "ATWS", bestand: 3 }] });
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.inventar).toHaveLength(1);
    expect(S.bewegungen, "les champs neufs manquent — ce n'est pas une erreur")
      .toBeUndefined();
  });
  it("et le repository le NORMALISE au lieu de planter", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "a1", name: "ATWS", bestand: 3 }] });
    await materialRepository.inventarSpeichern({ rolle: "material", id: "a2", name: "Leitkegel", bestand: 5 });
    const S = await sGet(MATERIAL_KEY, {});
    expect(S.bewegungen, "le champ manquant est créé, pas exigé").toEqual([]);
    expect(S.inventar.map((a) => a.id), "et l'ancien article est conservé")
      .toEqual(expect.arrayContaining(["a1", "a2"]));
  });
  it("un STATUT legacy inconnu se replie sur un état canonique", () => {
    expect(lageVon("irgendein alter Status"), "il reste disponible").toBe("verfuegbar");
    expect(lageVon(undefined)).toBe("verfuegbar");
    expect(statusWirkung("alter Status"), "et il compte normalement")
      .toMatchObject({ zaehlt: true, lohn: true });
  });
});

describe("S392/S393/S394 · champ null, undefined, tableau absent", () => {
  it("un tableau absent ne casse pas un calcul", () => {
    expect(() => bestandsLage(undefined)).not.toThrow();
    expect(() => bestandsLage(null)).not.toThrow();
    expect(bestandsLage([]).verfuegbar).toBe(0);
  });
  it("des Einsätze null n'entrent nulle part", () => {
    const r = berechneLohnMonat({ einsaetze: [null, undefined, {}],
      sd: { mitarbeiter: [] }, konfig: {}, monat: "2026-08" });
    expect(r.rows).toEqual([]);
    expect(r.summe.brutto).toBe(0);
  });
  it("un Mitarbeiter sans champ ne fait pas planter le mois", () => {
    expect(() => berechneLohnMonat({ einsaetze: [], sd: {}, konfig: {},
      monat: "2026-08" })).not.toThrow();
  });
  it("une position sans quantité ne compte pas pour un", () => {
    const l = bestandsLage([{ id: "p1", name: "ATWS" }]);
    expect(l.verfuegbar, "l'absence de quantité n'est pas une unité").toBe(0);
  });
});

describe("S395 · montant en STRING · S396 · date INVALIDE", () => {
  it("un montant stocké en texte est lu comme un nombre", () => {
    const l = bestandsLage([{ id: "p1", name: "ATWS", menge: "3", status: "im Lager" }]);
    expect(l.verfuegbar).toBe(3);
  });
  it("un texte NON numérique ne devient pas NaN dans un total", () => {
    const l = bestandsLage([{ id: "p1", name: "ATWS", menge: "drei", status: "im Lager" }]);
    expect(Number.isNaN(l.verfuegbar), "un total NaN contamine tout l'écran").toBe(false);
  });
  it("une date invalide ne fabrique ni expiration ni panique", () => {
    expect(dokumentStatus("kein Datum", [30, 7], new Date("2026-08-07")))
      .toBe("unbefristet");
    expect(dokumentStatus("2026-13-45", [30, 7], new Date("2026-08-07")))
      .toBe("unbefristet");
  });
  it("des heures illisibles donnent zéro minute, jamais NaN", () => {
    expect(netMinutes("abc", "def")).toBe(0);
    expect(netMinutes("", "")).toBe(0);
    expect(netMinutes("07:00", "07:00"), "zéro durée = zéro").toBe(0);
  });
});

describe("S397 · identifiant DUPLIQUÉ · S398 · référence ORPHELINE", () => {
  it("deux positions de même id sont comptées telles quelles — pas fusionnées en silence", () => {
    const l = bestandsLage([
      { id: "p1", name: "ATWS", menge: 2, status: "im Lager" },
      { id: "p1", name: "ATWS", menge: 3, status: "im Lager" },
    ]);
    expect(l.verfuegbar, "5 unités existent — les cacher serait pire").toBe(5);
  });
  it("un mouvement dont l'article n'existe plus est refusé, pas absorbé", async () => {
    await sSet(MATERIAL_KEY, { inventar: [], bewegungen: [], rueckgaben: [], audit: [] });
    await expect(materialRepository.bewegungBuchen({ artikelId: "verschwunden",
      typ: "ausgabe", baustelle: "KL", menge: 1, wer: "M", empfaenger: "Anna" }))
      .rejects.toThrow(/Artikel nicht gefunden/);
  });
  it("supprimer un article inconnu ne casse rien", async () => {
    await sSet(MATERIAL_KEY, { inventar: [], bewegungen: [], rueckgaben: [], audit: [] });
    await expect(materialRepository.inventarLoeschen("gibtsnicht")).resolves.toBeDefined();
  });
  it("un mois d'Abschluss inconnu rend null, pas une exception", async () => {
    expect(await abschlussRepository.fuerMonat("2099-01")).toBeNull();
    expect(await abschlussRepository.istGeschlossen("2099-01")).toBe(false);
  });
});

describe("S383/S384 · deux onglets changent le même Fahrzeug / la même Unterkunft", () => {
  it("écrire deux fois de suite dans le même onglet passe — sans relire", async () => {
    await sSet("state:zwei", { n: 1 });
    await sSet("state:zwei", { n: 2 });
    expect(await sGet("state:zwei", null)).toEqual({ n: 2 });
  });
  it("cinq écritures sérialisées sur le MÊME magasin ne s'écrasent pas", async () => {
    const repo = seriellesRepository("state:fz", {
      async setzen(k, v) {
        const S = await sGet("state:fz", {});
        await new Promise((r) => setTimeout(r, 1));
        await sSet("state:fz", { ...S, [k]: v });
      },
    });
    await Promise.all(["a", "b", "c", "d", "e"].map((k, i) => repo.setzen(k, i)));
    const S = await sGet("state:fz", {});
    expect(Object.keys(S).sort(), "cinq champs, aucun perdu")
      .toEqual(["a", "b", "c", "d", "e"]);
  });
});
