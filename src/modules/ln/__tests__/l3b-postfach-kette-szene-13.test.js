// ============================================================
//  CHAÎNE · L3b — LES PORTES DU RADAR ET DE LA FILE, ET LA SCÈNE DU §13,
//  CONTRE LE VRAI `storage.js` EN MÉMOIRE.
//
//  Ce que ce banc prouve, et que l'unité ne peut pas prouver : que les
//  portes neuves du magasin `state:ln_postfach` (confirmer une attente, la
//  retirer, nommer une exception, changer une priorité) écrivent, refusent en
//  NOMMANT et ne s'écrivent pas deux fois ; et que la scène du concept
//  (§13), rejouée sur un monde inventé, se lit comme le concept la raconte —
//  dans les deux Postfächer, sur les trois axes, avec UN seul LN au total,
//  jusqu'à la réaffectation qui ne réécrit pas la preuve.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : aucun clic,
//  aucun pixel. Les recettes de l'écran sont écrites au registre
//  (`scripts/v10/register-schirme-p5.mjs`, lnp-r6 à lnp-r9).
//
//  FIXTURES INVENTÉES : « Baustelle Muster A », « Baustelle Beispiel B »,
//  « Muster Manager ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE.
await import("../../../lib/dokument/ablage.js");
await import("../postfachRepository.js");
await import("../postfachLage.js");
vi.resetModules();

beforeEach(() => { GLOCKE.lots.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); });

function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

// LE PLAN INVENTÉ : la semaine du 27.09 au 03.10.2026, deux Kästen.
const WOCHE = {
  tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [
    { titles: ["Baustelle Muster A"], days: [0, 1, 2, 3, 4].map(() => ({ kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00-15:00" })) },
    { titles: ["Baustelle Beispiel B"], days: [0, 1].map(() => ({ kunde: "Kunde Beispiel", anr: "A-108", uhrzeit: "07:00-15:00" })) },
  ],
};
const A = "27.09-03.10.26|0";
const B = "27.09-03.10.26|1";

/** La lecture complète, telle que l'écran ET la file du cockpit la font. */
async function lesen() {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const { lnPostfachRepository } = await import("../postfachRepository.js");
  const { postfachRechnen } = await import("../postfachLage.js");
  return postfachRechnen({
    dokumente: await dokumentAblage.liste(), lnState: {}, weeks: [WOCHE],
    stand: await lnPostfachRepository.stand(), zeiger: [], einsaetzeVon: () => [],
  });
}

// ============================================================
//  LES PORTES DU RADAR (§7) ET DE LA FILE (§8).
// ============================================================
describe("CHAÎNE · L3b — confirmer une attente, la retirer, et jamais deux fois", () => {
  it("sans Schicht ou sans motif : refus nommé ; puis l'écriture, puis le second clic refusé", async () => {
    const W = welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    expect((await lnPostfachRepository.erwartungBestaetigen({ grund: "x" })).refus.code).toBe("erwartung_ohne_schicht");
    expect((await lnPostfachRepository.erwartungBestaetigen({ sid: "s-muster-1" })).refus.code).toBe("erwartung_ohne_grund");

    const r = await lnPostfachRepository.erwartungBestaetigen({
      sid: "s-muster-1", datum: "2026-09-28", baustelleKey: A, von: "Muster Manager", grund: "Leistung telefonisch bestätigt" });
    expect(r.refus).toBeUndefined();
    expect(r.erwartung).toMatchObject({ sid: "s-muster-1", art: "bestaetigt", von: "Muster Manager" });
    expect(W.lies("state:ln_postfach").erwartungen).toHaveLength(1);
    // La cloche porte une PHRASE allemande, et son id est déterministe.
    const glocken = GLOCKE.lots.flat();
    expect(glocken.length).toBeGreaterThan(0);
    for (const g of glocken) {
      expect(g.text).toBe("Eine Leistung ist bestätigt: für sie wird ein Leistungsnachweis erwartet.");
      expect(g.id).toMatch(/^ln-erwartung:s-muster-1:/);
    }

    const zwei = await lnPostfachRepository.erwartungBestaetigen({ sid: "s-muster-1", grund: "nochmal" });
    expect(zwei.refus.code).toBe("erwartung_schon_bestaetigt");
    expect(W.lies("state:ln_postfach").erwartungen).toHaveLength(1);

    const z = await lnPostfachRepository.erwartungZuruecknehmen({ sid: "s-muster-1", von: "Muster Manager", grund: "Irrtum" });
    expect(z.erwartung.art).toBe("zurueckgenommen");
    // Le retrait s'AJOUTE : la confirmation reste lisible derrière lui.
    expect(W.lies("state:ln_postfach").erwartungen.map((e) => e.art)).toEqual(["bestaetigt", "zurueckgenommen"]);
    expect((await lnPostfachRepository.erwartungZuruecknehmen({ sid: "s-muster-1", grund: "x" })).refus.code)
      .toBe("erwartung_nicht_bestaetigt");
  });

  it("une exception se nomme avec son motif, une seule à la fois, et son retrait la garde inscrite", async () => {
    const W = welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    expect((await lnPostfachRepository.ausnahmeSetzen({ sid: "s-muster-2" })).refus.code).toBe("ausnahme_ohne_grund");
    await lnPostfachRepository.ausnahmeSetzen({ sid: "s-muster-2", von: "Muster Manager", grund: "Kunde verzichtet schriftlich" });
    expect((await lnPostfachRepository.ausnahmeSetzen({ sid: "s-muster-2", grund: "doppelt" })).refus.code)
      .toBe("ausnahme_schon_gesetzt");
    expect((await lnPostfachRepository.stand()).ausnahmen.map((a) => a.sid)).toEqual(["s-muster-2"]);
    await lnPostfachRepository.ausnahmeZuruecknehmen({ sid: "s-muster-2", von: "Muster Manager", grund: "Verzicht widerrufen" });
    expect((await lnPostfachRepository.stand()).ausnahmen).toEqual([]);
    expect(W.lies("state:ln_postfach").ausnahmen[0]).toMatchObject({ zurueckgenommenGrund: "Verzicht widerrufen" });
  });

  it("une priorité se change avec un motif, en un mot connu, et le même mot ne s'écrit pas deux fois", async () => {
    welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    const id = "ln_scan_ohne_zuordnung:dok-muster";
    expect((await lnPostfachRepository.prioritaetSetzen({ aufgabeId: id, stufe: "dringend", grund: "x" })).refus.code)
      .toBe("prioritaet_unbekannt");
    expect((await lnPostfachRepository.prioritaetSetzen({ aufgabeId: id, stufe: "hoch" })).refus.code).toBe("prioritaet_ohne_grund");
    await lnPostfachRepository.prioritaetSetzen({ aufgabeId: id, stufe: "hoch", von: "Muster Manager", grund: "Kunde wartet" });
    expect((await lnPostfachRepository.prioritaetSetzen({ aufgabeId: id, stufe: "hoch", grund: "nochmal" })).refus.code)
      .toBe("prioritaet_unveraendert");
    expect((await lnPostfachRepository.stand()).prioritaeten[id]).toMatchObject({ stufe: "hoch", grund: "Kunde wartet" });
  });
});

// ============================================================
//  §13 — LA SCÈNE QUI RÉSUME LE PARCOURS, REJOUÉE.
// ============================================================
describe("CHAÎNE · §13 — la scène du concept, sur un monde inventé", () => {
  it("du scan non rangé à la réaffectation qui ne réécrit pas la preuve", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    const { fuerBaustelle, nachZeitraum, ERWARTUNG_STAND, FORTSETZUNG_MARKE } = await import("../postfach.js");
    const { postfachAufgaben, pruefHinweise, anfrageEntwurf } = await import("../postfachFile.js");

    // « le 30 septembre, un scan arrive pour une prestation du 27 septembre
    // au 1er octobre. Il n'est pas affecté : il apparaît sous sa réception et
    // dans « Nicht zugeordnet ». »
    const p = await dokumentAblage.papierLnAnlegen({
      datei: { name: "scan-muster.pdf", data: "data:application/pdf;base64,JVBERi0=" },
      herkunft: "Scan im Büro", empfangAm: "2026-09-30T09:00:00.000Z", von: "Muster Manager",
    });
    const dokId = p.dokument.id;
    const pdf = p.dokument.rueckgabe.dateiId;
    let r = await lesen();
    let d = r.lesung.dossiers.find((x) => x.dokumentId === dokId);
    expect(d.lageTeile.map((t) => t.code)).toEqual(expect.arrayContaining(["zeitraum_unklar", "nicht_zugeordnet"]));
    const tag0 = nachZeitraum(r.lesung.dossiers, "tag");
    expect(tag0.gruppen.map((g) => g.schluessel)).toEqual(["2026-09-30"]);
    expect(tag0.gruppen[0].eintraege[0].nachEmpfang).toBe(true);
    let auf = postfachAufgaben({ lesung: r.lesung, deckungsStand: r.deck, prioritaeten: r.stand.prioritaeten });
    expect(auf.aufgaben.map((a) => a.id)).toContain(`ln_scan_ohne_zuordnung:${d.id}`);

    // Une prestation de A est confirmée par le manager (la Durchführung n'a
    // rien constaté) : l'attente naît, motivée.
    const sidA = r.schichten.find((s) => s.baustelleKey === A && s.datum === "2026-09-28").sid;
    await lnPostfachRepository.erwartungBestaetigen({ sid: sidA, datum: "2026-09-28", baustelleKey: A,
      von: "Muster Manager", grund: "Leistung vor Ort bestätigt" });

    // « Le manager confirme le chantier A-104, le modèle InfraGO et la période. »
    const z = await dokumentAblage.zuordnen(dokId, {
      baustelle: A, zeitraum: { von: "2026-09-27", bis: "2026-10-01" }, kunde: "Kunde Muster",
      modell: "InfraGO", grund: "Scan dem Bau A zugeordnet", von: "Muster Manager", schirm: "ln-postfach" });
    expect(z.refus).toBeUndefined();
    r = await lesen();
    d = r.lesung.dossiers.find((x) => x.dokumentId === dokId);

    // « Le même dossier apparaît dans le Baustellen-Postfach A-104 »
    expect(fuerBaustelle(r.lesung, A).dossiers.map((x) => x.id)).toEqual([d.id]);
    // « sous chacun des cinq jours en lecture Tag »
    const tag = nachZeitraum(r.lesung.dossiers, "tag");
    expect(tag.gruppen.map((g) => g.schluessel)).toEqual(["2026-09-27", "2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01"]);
    expect(tag.gruppen.map((g) => g.eintraege[0].imGruppe.beginnt)).toEqual([true, false, false, false, false]);
    // « sous KW 39 avec « bis KW 40 » en lecture Woche » — et, décision 30,
    // une référence marquée dans la KW 40.
    const woche = nachZeitraum(r.lesung.dossiers, "woche");
    expect(woche.gruppen[0]).toMatchObject({ schluessel: "2026-KW39" });
    expect(woche.gruppen[0].eintraege[0].bis).toBe("2026-KW40");
    expect(woche.gruppen[1].eintraege[0].fortsetzungMarke.text).toBe(FORTSETZUNG_MARKE.woche);
    // « et sous septembre avec « bis Oktober » en lecture Monat »
    const monat = nachZeitraum(r.lesung.dossiers, "monat");
    expect(monat.gruppen[0].eintraege[0].bis).toBe("2026-10");
    expect(monat.gruppen[1].eintraege[0].fortsetzungMarke.text).toBe(FORTSETZUNG_MARKE.monat);
    // « Le total transversal reste un LN. »
    for (const t of [tag, woche, monat]) {
      expect(t.zaehler.gesamt).toBe(1);
      expect(t.gruppen.reduce((n, g) => n + g.zaehler.gesamt, 0)).toBe(1);
    }

    // « La ligne dit « Papier reçu — signature Sakra à vérifier / compléter »,
    // selon le constat réel. » L'app ne lit pas le scan : elle dit papier
    // reçu, les zones qu'elle n'a pas vues, et « à vérifier ».
    expect(d.lageTeile.map((t) => t.code)).toEqual(expect.arrayContaining(["papier_erhalten", "zone_offen", "kontrolle_offen"]));
    expect(pruefHinweise(d, { kaesten: r.kaesten }).hinweise.map((h) => h.code)).toContain("papier_zu_sichten");
    // « La tâche demande cette preuve au responsable admissible. »
    auf = postfachAufgaben({ lesung: r.lesung, deckungsStand: r.deck, prioritaeten: r.stand.prioritaeten });
    const t = auf.aufgaben.find((a) => a.ref.id === d.id);
    // QCM K10.4b (Inhaber, 30.10.2026) : un retour papier se VÉRIFIE d'abord
    // (« Prüfen ») — la tâche est le contrôle du retour, pas une demande de signature.
    expect(t.regel).toBe("ln_ruecklauf_zu_pruefen");
    expect(t.verantwortlich).toMatchObject({ profil: "lnb", person: null });
    expect(anfrageEntwurf(d).manko.map((m) => m.code)).toContain("unterschrift_offen");
    // L'attente de A est couverte, mais pas encore acceptée.
    expect(r.deck.erwartungen.find((e) => e.sid === sidA).stand).toBe(ERWARTUNG_STAND.PRUEFUNG_ERWARTET);

    // « Après réception et contrôle de toutes les obligations, le manager
    // accepte la version ; la couverture des Schichten associées peut alors
    // être considérée complète. »
    expect((await dokumentAblage.akzeptieren(dokId, { von: "Muster Manager", grund: "Papier vollständig geprüft" })).refus).toBeUndefined();
    r = await lesen();
    expect(r.deck.erwartungen.find((e) => e.sid === sidA).stand).toBe(ERWARTUNG_STAND.GEDECKT);
    expect(postfachAufgaben({ lesung: r.lesung, deckungsStand: r.deck, prioritaeten: {} }).aufgaben
      .filter((a) => a.ref.id === d.id)).toEqual([]);

    // « Si le rangement est ensuite changé vers A-108, le PDF A-104 reste
    // conservé. Les deux Postfächer suivent la nouvelle Zuordnung ; l'écart de
    // contenu et le réexamen de l'acceptation restent visibles. Les attentes
    // des deux chantiers sont recalculées. Aucun déplacement ne réécrit la
    // preuve. »
    const u = await dokumentAblage.zuordnen(dokId, { baustelle: B, kunde: "Kunde Beispiel",
      grund: "Falsche Baustelle erkannt", von: "Muster Manager", schirm: "baustellen-postfach" });
    expect(u.refus).toBeUndefined();
    r = await lesen();
    d = r.lesung.dossiers.find((x) => x.dokumentId === dokId);
    const roh = (await dokumentAblage.liste()).find((x) => x.id === dokId);
    expect(roh.rueckgabe.dateiId).toBe(pdf);
    expect(roh.entscheidungen.filter((e) => e.art === "angenommen")).toHaveLength(1);
    expect(fuerBaustelle(r.lesung, A).dossiers).toEqual([]);
    expect(fuerBaustelle(r.lesung, B).dossiers.map((x) => x.id)).toEqual([d.id]);
    expect(d.neuPruefen).toMatchObject({ grund: "zuordnung_nach_annahme" });
    expect(d.lageTeile.map((x) => x.code)).toContain("neu_pruefen");
    // L'attente de A n'a plus de LN ; la file la réclame, et elle bloque la
    // semaine (priorité haute, fait nommé).
    expect(r.deck.erwartungen.find((e) => e.sid === sidA).stand).toBe(ERWARTUNG_STAND.LN_FEHLT);
    auf = postfachAufgaben({ lesung: r.lesung, deckungsStand: r.deck, prioritaeten: {} });
    expect(auf.aufgaben.find((a) => a.id === `ln_fehlt:${sidA}`).prioritaet.stufe).toBe("hoch");
    expect(auf.aufgaben.find((a) => a.ref.id === d.id).regel).toBe("ln_zuordnung_abweichung");
  });
});
