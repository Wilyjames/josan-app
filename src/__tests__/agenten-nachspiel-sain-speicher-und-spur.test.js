// ============================================================
//  03.09.2026 — NACHSPIEL DES « SAINS » (SPEICHER ⑯ ⑱ · SPUR A10/A13).
//
//  POURQUOI CE BANC EXISTE. Quatre entrées de la campagne du 02-03.09 ont été
//  classées SAINES ici, et TROIS d'entre elles l'ont été en LISANT le code ou
//  le TEXTE des sources — deux d'entre elles réparent même le banc plutôt que
//  l'app (« c'est le BANC qui lisait la mauvaise fonction »). le propriétaire n'accepte
//  plus ces verdicts-là. Chacun est rejoué ici par les portes RÉELLES :
//   · SPUR A10 — `fuhrparkRepository.loeschen` : on FABRIQUE un véhicule et ses
//     collections liées avec les vraies portes du module, on supprime, et on
//     relit le VRAI Verlauf (state:eventlog). Aucune assertion ne lit du texte.
//   · SPUR A13 — `verwaltungRepository.psaBestellungLoeschen` : même méthode,
//     article + commande + livraison + suppression, Verlauf relu.
//   · SPEICHER ⑯ — la restauration coupée : `backupWiederherstellen` contre un
//     magasin qui refuse UNE clé (403/RLS), sur trois points de coupure.
//   · SPEICHER ⑱ — `BACKUP_VERSION` relu à la porte, poussé sur les formes
//     qu'un fichier étranger peut vraiment porter.
//
//  CE QUI EN EST SORTI : les quatre tiennent. Un cinquième fait, jamais mesuré
//  jusqu'ici, a été épinglé au bloc ⑯c : la façade `fuhrpark.loeschen(id)`
//  PERDAIT le second argument `akteur` de l'implémentation `kv.loeschen(id,
//  akteur)` — le procès-verbal de la suppression signait « System » alors que
//  l'appelant nommait quelqu'un.
//
//  03.09 (15 h 30) : R12 a réparé la façade (fuhrpark/repository.js l.939,
//  `async loeschen(id, akteur) { return kv.loeschen(id, akteur); }`). Le banc
//  mesure la règle d'aujourd'hui : l'acteur passé à la façade ARRIVE au Verlauf,
//  et le repli « System » ne joue plus que quand personne n'est nommé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ------------------------------------------------------------
//  PARTIE A — SPUR : les deux suppressions « muettes » rejouées par les portes.
// ------------------------------------------------------------
describe("SPUR · rejeu FONCTIONNEL — les suppressions écrivent-elles vraiment ?", () => {
  let MEM, setDemo, sGet, EVENTLOG_KEY;

  beforeEach(async () => {
    vi.resetModules();
    const st = await import("../lib/storage.js");
    MEM = st.MEM; setDemo = st.setDemo; sGet = st.sGet;
    ({ EVENTLOG_KEY } = await import("../lib/verlauf.js"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
  });

  it("SAIN — `fuhrpark.loeschen` inventorie ce que sa cascade emporte, et le DIT au Verlauf", async () => {
    const { fuhrparkRepository } = await import("../modules/fuhrpark/repository.js");

    const fz = await fuhrparkRepository.speichern({
      kennzeichen: "HH-JO-123", marke: "MAN", modell: "TGE", typ: "auto" });
    expect(fz && fz.id, "le véhicule est bien né par la porte").toBeTruthy();

    // Les collections liées, chacune par SA porte réelle.
    await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: fz.id, typ: "unfall",
      datum: "2026-08-10", beschreibung: "Parkschaden", kosten: 120 });
    await fuhrparkRepository.kfzKostenSpeichern({ art: "reparatur", fahrzeugId: fz.id,
      bezeichnung: "Stoßstange", betrag: 340, datum: "2026-08-11" });
    await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: fz.id,
      versicherungsnummer: "V-4711", von: "2026-01-01", bis: "2026-12-31", beitrag: 900 });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: fz.id, art: "schein",
      titel: "Fahrzeugschein", dateiId: "file:fzs-1", dateiName: "schein.pdf", wer: "le propriétaire" });

    const avant = (await sGet(EVENTLOG_KEY, [])).length;
    const res = await fuhrparkRepository.loeschen(fz.id, null, { grund: "Banc: geprüfte Löschung" });
    expect(res.geloescht, "la cascade rend son inventaire à l'appelant").toBeTruthy();

    const log = await sGet(EVENTLOG_KEY, []);
    const ligne = log.find((e) => e && e.domaene === "fuhrpark"
      && e.aktion === "fahrzeug_geloescht" && e.ref === fz.id);
    expect(ligne, "la suppression n'est PAS muette : elle a sa ligne").toBeTruthy();
    expect(log.length, "et elle est écrite après coup, pas avant").toBeGreaterThan(avant);
    expect(ligne.vorher, "elle nomme ce qui disparaît").toBe("HH-JO-123");
    expect(ligne.nachher).toBe(null);

    // L'INVENTAIRE — le fait que la refutation avançait sans l'avoir joué.
    const inv = ligne.details && ligne.details.geloescht;
    expect(inv, "l'inventaire est joint à la trace").toBeTruthy();
    expect(inv.kennzeichen).toBe("HH-JO-123");
    expect(inv.fahrzeuge).toBe(1);
    // F1-2 (fuhrpark-f1, 06.11.2026, audit-kosten ; train 24) : l'ARGENT reste — l'Ereignis chiffré
    //  (120 €), la Kfz-Kosten et la police ne partent plus avec le véhicule, la fiche est archivée.
    //  La cascade n'en emporte donc AUCUN, et l'inventaire le dit à zéro.
    expect(inv.ereignisse, "l'événement chiffré n'est pas emporté (F1-2)").toBe(0);
    expect(inv.kfzKosten, "le coût n'est pas emporté (F1-2)").toBe(0);
    expect(inv.versicherungen, "l'assurance n'est pas emportée (F1-2)").toBe(0);
    expect(inv.dokumente, "le document emporté est compté").toBe(1);
    // les sept collections de la cascade sont toutes nommées, même à zéro
    for (const k of ["zuordnungen", "ereignisse", "kfzKosten", "versicherungen",
      "dokumente", "protokolle"])
      expect(Object.prototype.hasOwnProperty.call(inv, k), `${k} est nommée`).toBe(true);

    // …et le magasin a bel et bien été vidé de tout cela.
    const S = await sGet("state:fuhrpark", {});
    expect((S.fahrzeuge || []).some((f) => f.id === fz.id)).toBe(false);
    // F1-2 : l'argent reste au magasin, et le véhicule se relit dans fahrzeugeArchiv.
    expect((S.ereignisse || []).some((e) => e.fahrzeugId === fz.id), "l'Ereignis chiffré reste").toBe(true);
    expect((S.kfzKosten || []).some((k) => k.fahrzeugId === fz.id), "la Kfz-Kosten reste").toBe(true);
    expect((S.versicherungen || []).some((v) => v.fahrzeugId === fz.id), "la police reste").toBe(true);
    expect((S.fahrzeugeArchiv || []).some((f) => f.id === fz.id), "la fiche est archivée").toBe(true);
    expect((S.dokumente || []).some((d) => d.fahrzeugId === fz.id)).toBe(false);
  });

  // ⑯c — LE FAIT NEUF, mesuré et non lu, PUIS RÉPARÉ.
  // 03.09 (15 h 30) : R12 a réparé la façade, le banc mesure la règle
  // d'aujourd'hui. La mesure d'origine fixait `toBe("System")` : le second
  // argument n'atteignait jamais `kv.loeschen(id, akteur)`, et le procès-verbal
  // d'une suppression qui emporte un véhicule, son assurance et ses constats
  // signait « System » quel que soit le nom donné (n°129 : la suppression NOMME).
  // La façade transmet désormais (fuhrpark/repository.js l.939).
  it("RÉPARÉ — la façade `loeschen(id, akteur)` transmet l'acteur jusqu'à la trace", async () => {
    const { fuhrparkRepository } = await import("../modules/fuhrpark/repository.js");
    const { setVerlaufAkteur } = await import("../lib/verlauf.js");
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "HH-JO-999", typ: "auto" });
    // Aucun acteur de SESSION : ce qui arrive dans la case ne peut venir que du
    // second argument — sans quoi la mesure prouverait le repli, pas la façade.
    setVerlaufAkteur(null);
    try {
      await fuhrparkRepository.loeschen(fz.id, "le propriétaire", { grund: "Banc: geprüfte Löschung" });
      const ligne = (await sGet(EVENTLOG_KEY, []))
        .find((e) => e && e.aktion === "fahrzeug_geloescht" && e.ref === fz.id);
      expect(ligne, "la trace existe").toBeTruthy();
      expect(ligne.akteur, "l'acteur passé à la façade arrive au Verlauf").toBe("le propriétaire");
    } finally { setVerlaufAkteur(null); }
  });

  // …et le repli n'a pas été perdu au passage : personne de nommé, personne en
  // session → « System », jamais un nom inventé (verlauf.js l.122).
  it("RÉPARÉ — sans acteur nommé ni acteur de session, la trace signe « System »", async () => {
    const { fuhrparkRepository } = await import("../modules/fuhrpark/repository.js");
    const { setVerlaufAkteur } = await import("../lib/verlauf.js");
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "HH-JO-888", typ: "auto" });
    setVerlaufAkteur(null);
    try {
      await fuhrparkRepository.loeschen(fz.id, null, { grund: "Banc: geprüfte Löschung" });
      const ligne = (await sGet(EVENTLOG_KEY, []))
        .find((e) => e && e.aktion === "fahrzeug_geloescht" && e.ref === fz.id);
      expect(ligne, "la trace existe aussi sans nom").toBeTruthy();
      expect(ligne.akteur).toBe("System");
    } finally { setVerlaufAkteur(null); }
  });

  it("SAIN — `psaBestellungLoeschen` écrit sa ligne, et elle dit ce qu'elle défait", async () => {
    const { verwaltungRepository } = await import("../modules/verwaltung/repository.js");

    const art = await verwaltungRepository.psaArtikelSpeichern({
      name: "Sicherheitsschuhe", groesse: "44", einheit: "Paar", bestand: 0, mindest: 2 });
    const best = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: art.id, artikelName: art.name, menge: 10, lieferant: "Engelbert",
      betrag: 624, datum: "2026-08-20", status: "offen" });
    await verwaltungRepository.psaBestellungLiefern(best.id);

    const avant = (await sGet(EVENTLOG_KEY, [])).length;
    await verwaltungRepository.psaBestellungLoeschen(best.id, { grund: "Banc: geprüfte Löschung" });

    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.length).toBeGreaterThan(avant);
    const ligne = log.find((e) => e && e.domaene === "verwaltung"
      && e.aktion === "psa_bestellung_geloescht" && e.ref === best.id);
    expect(ligne, "la seizième « suppression muette » n'est pas muette").toBeTruthy();
    expect(ligne.vorher, "elle nomme la commande qu'elle emporte").toBe("Sicherheitsschuhe");
    expect(ligne.nachher).toBe(null);
    expect(ligne.details.menge).toBe(10);
    expect(ligne.details.betrag).toBe(624);
    // Q52 : la suppression défait AUSSI le stock qu'une livraison avait posé.
    expect(ligne.details.bestandZurueck, "le stock rendu est dit").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  PARTIE B — SPEICHER : la restauration coupée et la version relue.
//
//  Le magasin, tel que `supabase.js` le sert, avec le seul fait de chantier
//  dont ce banc a besoin : un serveur qui dit NON (403/RLS) sur UNE clé.
// ------------------------------------------------------------
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { verweigertAuf: null };
  const geschrieben = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  const pruefen = (key) => {
    if (zustand.verweigertAuf && zustand.verweigertAuf.has(key)) {
      const v = new Error("permission denied for table app_state");
      v.status = 403; v.code = "42501"; throw v;
    }
  };
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        pruefen(key);
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value) {
        pruefen(key);
        geschrieben.push(key);
        const r = tisch.get(key);
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, zustand, geschrieben,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

describe("SPEICHER · rejeu FONCTIONNEL — la restauration coupée en deux", () => {
  let U;
  beforeEach(() => { vi.resetModules(); U = welt(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  const photo = (keys) => ({ app: "josan-cockpit", typ: "backup", version: 2,
    erstelltAm: "2026-09-02T20:00:00.000Z", keys });

  // ⑯a — LA COUPURE SUR LE BINAIRE. Le point du n°416 : jamais une carte de
  // document sans le fichier derrière. `schreibOrdnung` met les blobs en rang 0.
  it("SAIN — coupée sur le binaire, RIEN n'est écrit et l'index n'est jamais parti", async () => {
    const { backupWiederherstellen } = await import("../lib/backup.js");
    U.zustand.verweigertAuf = new Set(["file:F1"]);
    const p = photo({ "file:F1": { d: "xxx" }, "state:fileindex": [{ id: "F1" }],
      "state:antraege": [{ id: "a1" }], "plan:index": ["03.08-09.08.26"] });

    let err = null;
    try { await backupWiederherstellen(p, { rolle: "master", ohneRueckweg: true }); } catch (e) { err = e; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(err, "elle jette : elle ne se tait pas").toBeTruthy();
    expect(err.geschrieben, "0 clé posée avant la coupure").toBe(0);
    expect(err.fehlgeschlagen, "et elle NOMME la clé qui a cassé").toBe("file:F1");
    expect(err.verbleibend).toBe(4);
    expect(err.keys).toEqual([]);
    expect(String(err.message)).toContain("file:F1");
    expect(U.lies("state:fileindex"), "aucune carte sans son fichier").toBe(null);
    expect(U.lies("plan:index")).toBe(null);
  });

  // ⑯b — LA COUPURE AU MILIEU : ce qui reste doit être un fichier SANS sa
  // carte (invisible, rattrapable), jamais une carte sans son fichier.
  it("SAIN — coupée au milieu, elle dit combien et sur quoi, et l'orphelin va dans le bon sens", async () => {
    const { backupWiederherstellen } = await import("../lib/backup.js");
    U.zustand.verweigertAuf = new Set(["state:antraege"]);
    const p = photo({ "file:F1": { d: "xxx" }, "state:antraege": [{ id: "a1" }],
      "state:fileindex": [{ id: "F1" }] });

    let err = null;
    try { await backupWiederherstellen(p, { rolle: "master", ohneRueckweg: true }); } catch (e) { err = e; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(err).toBeTruthy();
    expect(err.geschrieben).toBe(1);
    expect(err.keys).toEqual(["file:F1"]);
    expect(err.fehlgeschlagen).toBe("state:antraege");
    expect(err.verbleibend).toBe(2);
    expect(U.lies("file:F1"), "le fichier est là").toBeTruthy();
    expect(U.lies("state:fileindex"), "sa carte, elle, n'est pas encore posée").toBe(null);
  });

  // ⑯c — BORD NEUF, jamais joué : la coupure sur la DERNIÈRE clé écrite,
  // `plan:index` (rang 4). C'est le moment où le plus de choses ont bougé.
  // Ce qu'on cherche : le KV reste-t-il lisible, et la coupure se DIT-elle ?
  it("SAIN — coupée sur la toute dernière clé, la restauration le dit encore, chiffres à l'appui", async () => {
    const { backupWiederherstellen } = await import("../lib/backup.js");
    U.saeen("plan:index", ["alt"]);
    U.saeen("plan:week:alt", { tag: "alt" });
    U.zustand.verweigertAuf = new Set(["plan:index"]);
    const p = photo({ "plan:week:neu": { tag: "neu" }, "plan:index": ["neu"] });

    let err = null;
    try { await backupWiederherstellen(p, { rolle: "master", ohneRueckweg: true }); } catch (e) { err = e; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(err, "elle jette encore").toBeTruthy();
    expect(err.fehlgeschlagen).toBe("plan:index");
    expect(err.geschrieben, "les semaines, elles, sont passées").toBeGreaterThan(0);
    expect(err.verbleibend).toBe(1);
    expect(U.lies("plan:week:neu"), "la semaine neuve est là").toBeTruthy();
    // L'ancien index survit ET l'ancienne semaine a été retirée : c'est le KV
    // mixte que le dossier nommait. La restauration ne le CACHE pas — elle
    // jette, nomme la clé et donne le compte pour reprendre. C'est le contrat
    // écrit dans backup.js l.396-398, et il est tenu jusqu'à la dernière clé.
    expect(err.keys).toContain("plan:week:neu");
    expect(String(err.message)).toContain("plan:index");
  });

  // ⑱ — LA VERSION RELUE À LA PORTE, poussée sur les formes qu'un fichier
  // étranger porte vraiment (absente, 1, 3, texte, et la bonne).
  it("SAIN — une photo d'un autre format est refusée AVANT la première écriture", async () => {
    const { backupWiederherstellen, backupPruefen } = await import("../lib/backup.js");
    U.saeen("state:wa", { avant: true });

    const formes = [
      [undefined, /Versionsnummer/],
      [1, /Backup-Version 1, erwartet 2/],
      [3, /Backup-Version 3, erwartet 2/],
      ["zwei", /Backup-Version zwei, erwartet 2/],
    ];
    for (const [v, motif] of formes) {
      const p = { app: "josan-cockpit", typ: "backup", keys: { "state:wa": { nach: true } } };
      if (v !== undefined) p.version = v;
      expect(backupPruefen(p), `version ${String(v)} : la porte a un motif`).toMatch(motif);
      let err = null;
      try { await backupWiederherstellen(p, { rolle: "master", ohneRueckweg: true }); } catch (e) { err = e; }   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
      expect(err, `version ${String(v)} : le refus est JETÉ, pas avalé`).toBeTruthy();
      expect(String(err.message)).toMatch(motif);
      expect(U.lies("state:wa"), "et le magasin n'a pas bougé d'une clé")
        .toEqual({ avant: true });
    }

    // …et la bonne version, elle, entre.
    const bonne = { app: "josan-cockpit", typ: "backup", version: 2,
      keys: { "state:wa": { nach: true } } };
    expect(backupPruefen(bonne)).toBe(null);
    const r = await backupWiederherstellen(bonne, { rolle: "master", ohneRueckweg: true });   // H3 (06.11.2026) : ce faux magasin ne lit pas par préfixe, le filet ne se pose jamais — sans la seconde confirmation, la restauration s'arrêterait avant ce que ce banc mesure
    expect(r.geschrieben).toBe(1);
    expect(U.lies("state:wa")).toEqual({ nach: true });
  });
});
