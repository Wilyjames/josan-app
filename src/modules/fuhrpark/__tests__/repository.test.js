// Tests du repository fuhrpark (backend kv sur la mémoire — même code que
// la démo/recette) : CRUD véhicule, Zuordnung historisée (miroir du trigger
// fahrzeug_zuordnung_sync), Einstellungen Verbrauch Auto & Bus, seed démo
// cohérent avec les Anfragen Kraftstoff, et intégration : le Stepper ④ /
// Leitstand lisent la MÊME liste via kraftstoffRepository.fahrzeuge().
import { describe, it, expect, beforeEach } from "vitest";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";   // BA-05 / FZ-04 : la fenêtre de minuit
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository, fuhrparkBackend, seedeDemoFuhrpark, FUHRPARK_KEY } from "../repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { tuevInfo } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(fuhrparkBackend()).toBe("kv");
  });
});

describe("speichern — ajout & édition", () => {
  it("ajoute un véhicule, Kennzeichen normalisé en MAJUSCULES", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: " gg-js 42 ", typ: "auto", verbrauch: "7.2" });
    expect(f.kennzeichen).toBe("GG-JS 42");
    expect(f.verbrauch).toBe(7.2);
    expect(f.status).toBe("verfuegbar");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(1);
  });

  it("refuse un Kennzeichen déjà pris (insensible casse), soi-même exclu", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto" });
    await expect(fuhrparkRepository.speichern({ kennzeichen: "gg-js  42", typ: "bus" }))
      .rejects.toThrow(/bereits vergeben/);
    // édition de soi-même : ok, et la Zuordnung existante est conservée
    // P1-033 (décision Proprietaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    const f2 = await fuhrparkRepository.speichern({ id: f.id, kennzeichen: "GG-JS 42", typ: "auto", name: "Caddy" });
    expect(f2.name).toBe("Caddy");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m1");
  });

  it("Verbrauch vide = null (le véhicule suit Einstellung/Standard)", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "B 1", typ: "bus", verbrauch: "" });
    expect(f.verbrauch).toBe(null);
  });
});

describe("zuordnen — Zuordnung HISTORISÉE (miroir du trigger serveur)", () => {
  it("assigne, réassigne (période close + nouvelle ouverte), libère", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 7", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "Dorian" });
    let u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m1");
    expect(u.zuordnungen).toHaveLength(1);
    expect(u.zuordnungen[0].bis).toBe(null);

    await fuhrparkRepository.fuehrerscheinSetzen("m2", { nummer: "B-" + String("m2"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m2", mitarbeiterName: "Timon" });
    u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen).toHaveLength(2);
    expect(u.zuordnungen.find((z) => z.mitarbeiterId === "m1").bis).not.toBe(null);
    expect(u.zuordnungen.find((z) => z.mitarbeiterId === "m2").bis).toBe(null);

    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: null });
    u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
    expect(u.zuordnungen.every((z) => z.bis)).toBe(true); // tout est clos
  });

  it("même MA → no-op (comme le trigger) ; véhicule inconnu → erreur", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 8", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen).toHaveLength(1);
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "nix", mitarbeiterId: "m1" }))
      .rejects.toThrow(/nicht gefunden/);
  });
});

describe("zuordnungPeriode — Zuordnung par période précise (Wortlaut §126)", () => {
  // JOSAN-P1-033 : la Zuordnung contrôle désormais le permis (Wortlaut 23.07 :
  // « contrôle AVANT Zuordnung d'un véhicule »). Ces tests portent sur la
  // mécanique des PÉRIODES ; leurs conducteurs ont donc un permis valable —
  // sans quoi ils éprouveraient le mauvais garde-fou.
  const mitSchein = async (...ids) => {
    for (const id of ids)
      await fuhrparkRepository.fuehrerscheinSetzen(id,
        { nummer: "B-" + id, klassen: "B", gueltigBis: "2030-12-31" });
  };
  // BUGS-947 S137-8 : la releve part du jour de la passation, pas d une date
  // ANTERIEURE a l ouverture de la periode courante. `zuordnen` horodate m1 a
  // MAINTENANT ; un `von` fixe au 01.08.2026 faisait donc remonter m2 avant le
  // debut de m1 — l ancienne periode etait alors fermee a son propre `von` et
  // les deux se recouvraient sur ce jour-la. La porte demande maintenant un
  // motif pour une correction d historique ; la releve ordinaire, qui est tout
  // l objet de cette clause, se mesure sur une date qui suit.
  it("période OUVERTE : ferme la courante, devient le conducteur courant", async () => {
    await mitSchein("m1", "m2");
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 20", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    await fuhrparkRepository.fuehrerscheinSetzen("m2", { nummer: "B-" + String("m2"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "m2", mitarbeiterName: "M2", von: berlinTag(new Date()), bis: null });  // jour de Berlin, comme `zuordnen` (bancs datés, A.q-waechter)
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m2");        // nouveau courant
    expect(u.zuordnungen.filter((z) => !z.bis)).toHaveLength(1);
    expect(u.zuordnungen.find((z) => !z.bis).mitarbeiterId).toBe("m2");
  });
  it("période BORNÉE : ajoutée à l'historique, ne change pas le courant", async () => {
    await mitSchein("m1", "m9");
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 21", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    await fuhrparkRepository.fuehrerscheinSetzen("m9", { nummer: "B-" + String("m9"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "m9", mitarbeiterName: "M9", von: "2025-01-01", bis: "2025-06-01" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("m1");        // courant intact
    expect(u.zuordnungen).toHaveLength(2);
    expect(u.zuordnungen.some((z) => z.mitarbeiterId === "m9" && z.bis)).toBe(true);
  });
  it("validation : MA manquant → erreur", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 22", typ: "auto" });
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, von: "2026-08-01" }))
      .rejects.toThrow(/Mitarbeiter/);
  });
  it("bearbeiten : ajouter un bis à la période ouverte libère le conducteur courant", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 23", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    let u = await fuhrparkRepository.uebersicht();
    const offen = u.zuordnungen.find((z) => !z.bis);
    // Le bis se CALCULE : ecrit en dur ("2026-09-01"), il est passe DERRIERE le von
    // (= aujourd hui) le 2 septembre, et la regle « Bis muss nach Von liegen » a
    // refuse a juste titre. Le test etait faux, pas la regle.
    const morgen = berlinTagPlus(berlinTag(new Date()), 1);
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: offen.id, bis: morgen });
    u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.find((z) => z.id === offen.id).bis).toBeTruthy();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
  });
  it("löschen d'une période ouverte libère le conducteur courant", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 24", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B-" + String("m1"), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "m1", mitarbeiterName: "M1" });
    let u = await fuhrparkRepository.uebersicht();
    const offen = u.zuordnungen.find((z) => !z.bis);
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: offen.id, grund: "Banc: geprüfte Löschung" });
    u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.some((z) => z.id === offen.id)).toBe(false);
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
  });
});

describe("einstellungen — Verbrauch Auto & Bus programmables (Wortlaut 17.07)", () => {
  it("enregistre et relit ; null = Standard", async () => {
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 7.9, verbrauchBus: 12.5 });
    expect(await fuhrparkRepository.einstellungen()).toEqual({ verbrauchAuto: 7.9, verbrauchBus: 12.5 });
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: null, verbrauchBus: 12.5 });
    expect((await fuhrparkRepository.einstellungen()).verbrauchAuto).toBe(null);
  });

  it("0 ou négatif refusé", async () => {
    await expect(fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 0 }))
      .rejects.toThrow(/größer 0/);
  });

  it("la liste d'Anfrage reflète l'Einstellung pour les véhicules sans valeur propre", async () => {
    await fuhrparkRepository.speichern({ kennzeichen: "B 9", typ: "bus" });
    await fuhrparkRepository.speichern({ kennzeichen: "A 9", typ: "auto" });
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 7.5, verbrauchBus: 11.8 });
    const l = await fuhrparkRepository.liste();
    expect(l.find((f) => f.typ === "bus").verbrauch).toBe(11.8);
    expect(l.find((f) => f.typ === "auto").verbrauch).toBe(7.5);
  });
});

describe("compat — ancien seed en tableau nu (étapes 1-3)", () => {
  it("un tableau nu est normalisé, rien ne casse", async () => {
    MEM[FUHRPARK_KEY] = [{ id: "alt", kennzeichen: "GG-JS 1", typ: "auto", verbrauch: 6.8, mitarbeiterId: null }];
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(1);
    expect(u.zuordnungen).toEqual([]);
    const l = await fuhrparkRepository.liste();
    expect(l[0].verbrauch).toBe(6.8);
  });
});

describe("seed démo — le banc de recette", () => {
  it("4 véhicules (2 Autos, 2 Busse), 1 TÜV proche (orange), 1 Werkstatt", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge).toHaveLength(4);
    expect(u.fahrzeuge.filter((f) => f.typ === "auto")).toHaveLength(2);
    expect(u.fahrzeuge.filter((f) => f.typ === "bus")).toHaveLength(2);
    const corsa = u.fahrzeuge.find((f) => f.id === "fz-corsa");
    expect(tuevInfo(corsa.tuevBis)).toMatchObject({ stufe: "bald", farbe: "orange" });
    const sprinter = u.fahrzeuge.find((f) => f.id === "fz-sprinter");
    expect(sprinter.status).toBe("werkstatt");
    expect(sprinter.notiz).toMatch(/Werkstatt/);
  });

  it("Zuordnungen historisées : 3 ouvertes + 1 close (la Corsa était chez Milan)", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.filter((z) => !z.bis)).toHaveLength(3);
    const alt = u.zuordnungen.find((z) => z.bis);
    expect(alt).toMatchObject({ fahrzeugId: "fz-corsa", mitarbeiterId: "sverre-morgental" });
  });

  it("le Crafter (Bus SANS Verbrauch propre) lit l'Einstellung 12,5 l/100 km", async () => {
    seedeDemoFuhrpark();
    const l = await fuhrparkRepository.liste();
    const crafter = l.find((f) => f.id === "fz-crafter");
    expect(crafter.verbrauch).toBe(12.5);
    expect(crafter.verbrauchQuelle).toBe("einstellung");
  });

  it("INTÉGRATION : Stepper ④ / Leitstand (kraftstoffRepository.fahrzeuge) lisent la même liste", async () => {
    seedeDemoFuhrpark();
    const l = await kraftstoffRepository.fahrzeuge();
    // les fahrzeug_id des Anfragen seedées des étapes 2-3 existent tous
    for (const id of ["fz-caddy", "fz-corsa", "fz-crafter"])
      expect(l.some((f) => f.id === id)).toBe(true);
    // le véhicule zugeordnet du MA démo est proposé d'office au Stepper
    expect(l.find((f) => f.id === "fz-caddy").mitarbeiterId).toBe("enno-sandmark");
    // la liste est identique à celle du repository fuhrpark
    expect(l).toEqual(await fuhrparkRepository.liste());
  });
});

describe("Ereignisse — CRUD (P5)", () => {
  it("ajoute, valide, édite et supprime un Ereignis", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 50", typ: "auto" });
    await expect(fuhrparkRepository.ereignisSpeichern({ typ: "panne", datum: "2026-07-01", beschreibung: "x" }))
      .rejects.toThrow(/Fahrzeug/);
    const e = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: f.id, typ: "unfall", datum: "2026-07-01", beschreibung: " Parkschaden ", kosten: "680",
    });
    expect(e.id).toBeTruthy();
    expect(e.beschreibung).toBe("Parkschaden"); // clean()
    expect(e.kosten).toBe(680);
    let u = await fuhrparkRepository.uebersicht();
    expect(u.ereignisse).toHaveLength(1);
    const e2 = await fuhrparkRepository.ereignisSpeichern({ id: e.id, fahrzeugId: f.id, typ: "wartung", datum: "2026-07-02", beschreibung: "Inspektion" });
    expect(e2.typ).toBe("wartung");
    u = await fuhrparkRepository.uebersicht();
    expect(u.ereignisse).toHaveLength(1); // édition, pas ajout
    await fuhrparkRepository.ereignisLoeschen({ id: e.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).ereignisse).toHaveLength(0);
  });
  it("Kosten vide = 0", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 51", typ: "auto" });
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: f.id, typ: "tuev", datum: "2026-07-01", beschreibung: "HU-Termin" });
    expect(e.kosten).toBe(0);
  });
});

describe("Kfz-Kosten — CRUD (P5)", () => {
  it("ajoute (art valide + Betrag), édite, supprime", async () => {
    await expect(fuhrparkRepository.kfzKostenSpeichern({ art: "xx", betrag: 10 })).rejects.toThrow(/Kostenart/);
    await expect(fuhrparkRepository.kfzKostenSpeichern({ art: "leasing" })).rejects.toThrow(/Betrag/);
    const k = await fuhrparkRepository.kfzKostenSpeichern({ art: "kfz_steuer", fahrzeugId: "fz-caddy", betrag: "168", bezeichnung: " Steuer " });
    expect(k.betrag).toBe(168);
    expect(k.bezeichnung).toBe("Steuer");
    expect(k.datum).toBeTruthy(); // défaut = aujourd'hui
    let u = await fuhrparkRepository.uebersicht();
    expect(u.kfzKosten).toHaveLength(1);
    const k2 = await fuhrparkRepository.kfzKostenSpeichern({ id: k.id, art: "reparatur", betrag: 210 });
    expect(k2.art).toBe("reparatur");
    u = await fuhrparkRepository.uebersicht();
    expect(u.kfzKosten).toHaveLength(1);
    await fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).kfzKosten).toHaveLength(0);
  });
});

describe("Versicherung — CRUD und Fahrzeug-Kaskade", () => {
  it("speichert, aktualisiert und löscht einen Versicherungsvertrag", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-AB 1000", typ: "auto" });
    const v = await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: f.id, versicherungsnummer: "68-123", beitrag: "120.50", beitragBisJanuar: "360",
      von: "2025-10-01", bis: "2026-01-01",
    });
    expect(v).toMatchObject({ fahrzeugId: f.id, versicherungsnummer: "68-123", beitrag: 120.5, beitragBisJanuar: 360 });
    expect((await fuhrparkRepository.uebersicht()).versicherungen).toHaveLength(1);
    await fuhrparkRepository.versicherungSpeichern({ ...v, beitrag: 130 });
    expect((await fuhrparkRepository.uebersicht()).versicherungen[0].beitrag).toBe(130);
    await fuhrparkRepository.versicherungLoeschen({ id: v.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).versicherungen).toEqual([]);
  });

  it("supprime les données liées quand l'admin supprime le véhicule", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "DA-AB 2000", typ: "auto" });
    await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: f.id, versicherungsnummer: "68-200", beitrag: 99 });
    await fuhrparkRepository.loeschen(f.id, null, { grund: "Banc: geprüfte Löschung" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.some((x) => x.id === f.id)).toBe(false);
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    expect(u.versicherungen.some((x) => x.fahrzeugId === f.id)).toBe(true);
  });
});

describe("seed démo P5 — Ereignisse & Kfz-Kosten", () => {
  it("seede des Ereignisse (dont le Getriebeschaden du Sprinter, un Unfall)", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.ereignisse.length).toBeGreaterThanOrEqual(4);
    const sprinter = u.ereignisse.find((e) => e.fahrzeugId === "fz-sprinter");
    expect(sprinter).toBeTruthy();
    expect(sprinter.beschreibung).toMatch(/Getriebe/);
    expect(sprinter.kosten).toBeGreaterThan(0);
    expect(u.ereignisse.some((e) => e.typ === "unfall")).toBe(true);
  });
  it("seede les 4 arten de Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur)", async () => {
    seedeDemoFuhrpark();
    const u = await fuhrparkRepository.uebersicht();
    const arten = new Set(u.kfzKosten.map((k) => k.art));
    for (const a of ["kfz_steuer", "versicherung", "leasing", "reparatur"]) expect(arten.has(a)).toBe(true);
    // chaque position est rattachée à un véhicule connu
    const ids = new Set(u.fahrzeuge.map((f) => f.id));
    expect(u.kfzKosten.every((k) => !k.fahrzeugId || ids.has(k.fahrzeugId))).toBe(true);
  });
  it("compat : l'ancien seed sans ereignisse/kfzKosten reste lisible (tableaux vides)", async () => {
    MEM[FUHRPARK_KEY] = { fahrzeuge: [{ id: "x", kennzeichen: "A 1", typ: "auto" }], zuordnungen: [], einstellungen: {} };
    const u = await fuhrparkRepository.uebersicht();
    expect(u.ereignisse).toEqual([]);
    expect(u.kfzKosten).toEqual([]);
  });
});
