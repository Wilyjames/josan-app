// ============================================================
//  L6 · 01.10.2026 : LE LN DIGITAL HORS LIGNE. Concept LN digital v1 §8,
//  entreprise vivante v1 §13 ; conception docs/AUTOPILOT/PHASE-L/
//  L6-STOCKAGE-LOCAL-HORS-LIGNE.md.
//
//  TROIS ÉTAGES.
//    UNITÉ  : les règles de l'appareil (lib/unterwegs-mappe.js) et le jugement
//             d'un geste au retour du réseau (`gesteUrteil`), chaque refus
//             nommé, les trois états, les six langues.
//    CHAÎNE : le VRAI storage.js, la VRAIE porte (`dokumentAblage`) et la VRAIE
//             synchronisation, contre un faux serveur dont le réseau TOMBE puis
//             REVIENT : lecture sans réseau depuis la copie, geste en file,
//             appareil fermé puis rouvert, synchronisation propre, conflit
//             nommé et jamais appliqué, file P8 qui retient, verrou unique,
//             aucun geste d'un autre compte.
//    RENDU  : UnterwegsLeiste et SakraMappe par react-dom/server.
//
//  CE QUE CE BANC NE PROUVE PAS. UN BANC N'EST PAS UN NAVIGATEUR : le passage
//  réel en mode avion, l'événement `online` d'un téléphone, le cache du
//  Service Worker et le toast à l'écran se prouvent par les recettes uw-r1 à
//  uw-r6 du registre, sur staging. La Mappe de la CHAÎNE est construite à la
//  forme que `sakraMappe` rend (son propre banc, d5-die-sakra-mappe, la tient) ;
//  ce banc ne recompose pas un plan entier.
//
//  DONNÉES INVENTÉES : « Musterstadt », « Berta Muster » (Sakra, 150 SA),
//  « Cem Muster » (100 SI), « Frida Muster » (Einsatzleitung), A-Nummer
//  « A-MUSTER-L6 ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { return liste; },
    async sende(n) { return n; },
  },
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE (jspdf, les écrans).
await import("../dokument/ablage.js");
await import("../dokument/unterwegs-sync.js");
await import("../../components/SakraMappe.jsx");
vi.resetModules();

const AUTO = (await import("../../i18n.auto.js")).default;

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAAABJRU5ErkJggg==";
const HEUTE = new Date("2026-10-06T06:00:00.000Z");
const GESTE_AM = "2026-10-06T07:12:00.000Z";
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-L6" };
const e = (o) => ({
  id: `${o.datum}-${o.name}`, datum: o.datum, name: o.name,
  funktion: o.funktion || "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null,
});
const EINS = () => [
  e({ datum: "2026-10-05", name: "Berta Muster", funktion: "150 SA" }),
  e({ datum: "2026-10-05", name: "Cem Muster" }),
  e({ datum: "2026-10-06", name: "Berta Muster", funktion: "150 SA" }),
  e({ datum: "2026-10-06", name: "Cem Muster" }),
];

beforeEach(() => { setPausenregel(PAUSE_DEF()); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

/** Un localStorage en mémoire, qui peut se dire plein. */
function magasin() {
  const m = new Map();
  const s = {
    voll: false,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (s.voll) { const f = new Error("QuotaExceededError"); f.name = "QuotaExceededError"; throw f; } m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    roh: m,
  };
  return s;
}

/** Une Mappe à la forme que `sakraMappe` rend : une Schicht, ses documents. */
const mappeMit = (ids, { gemessen = true } = {}) => ({
  tag: "2026-10-06", gemessen: true,
  schichten: [{
    einsatz: { id: "e1", baustelle: "Musterstadt", uhrzeit: "07:00-15:30", treffpunkt: "Bahnhof Musterstadt", anr: "A-MUSTER-L6" },
    kontakte: { gemessen: true, liste: [{ name: "Frida Muster", telefon: "0000 000" }] },
    hinweise: { gemessen: true, liste: [] },
    dokumente: gemessen ? { gemessen: true, liste: ids.map((id) => ({ id })) } : { gemessen: false },
  }],
});

// ============================================================
//  UNITÉ
// ============================================================
describe("UNITÉ · ce que l'écran montre : quatre réponses, jamais « aucun document » sur une lecture absente", () => {
  it("lecture en cours, lecture fraîche, copie de l'appareil, rien : quatre états distincts", async () => {
    vi.stubGlobal("localStorage", magasin());
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    expect(M.anzeigeDokumente({ live: undefined }).quelle).toBe("laedt");
    expect(M.anzeigeDokumente({ live: undefined }).dokumente).toBeNull();
    const live = M.anzeigeDokumente({ live: [], frisch: true, jetzt: HEUTE });
    expect(live).toMatchObject({ quelle: "live", dokumente: [] });
    const keine = M.anzeigeDokumente({ live: [{ id: "x" }], frisch: false, jetzt: HEUTE });
    expect(keine.quelle).toBe("keine");
    expect(keine.dokumente, "une lecture tombée sans copie n'est pas une liste vide").toBeNull();
    expect(keine.grund).toBe("keine");
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }, { id: "d2" }], konto: "k-berta", jetzt: HEUTE, revision: { v: 7 } });
    const geraet = M.anzeigeDokumente({ live: [{ id: "fremd-1" }, { id: "fremd-2" }], frisch: false, konto: "k-berta", jetzt: HEUTE });
    expect(geraet.quelle).toBe("geraet");
    expect(geraet.gelesenAm).toBe(HEUTE.toISOString());
    expect(geraet.dokumente.map((d) => d.id), "le miroir P8 (toute la maison) est écarté").toEqual(["d1"]);
  });

  it("la copie ne garde que les documents de la Mappe ; plan non lu, section non mesurée, disque plein : chacun nommé", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    const r = M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }, { id: "d-autre-schicht" }], konto: "k", jetzt: HEUTE, revision: 3 });
    expect(r.gespeichert).toBe(true);
    expect(r.mappe.dokumente.map((d) => d.id)).toEqual(["d1"]);
    expect(r.mappe.revision).toBe(3);
    expect(M.mappeVorbereiten({ mappe: { gemessen: false }, dokumente: [] })).toEqual({ gespeichert: false, grund: "mappe_nicht_gemessen" });
    expect(M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: null })).toEqual({ gespeichert: false, grund: "dokumente_nicht_gelesen" });
    const stumm = M.mappeVorbereiten({ mappe: mappeMit([], { gemessen: false }), dokumente: [{ id: "d1" }], jetzt: HEUTE });
    expect(stumm.mappe.schichten[0].dokumentIds, "section non mesurée : null, pas []").toBeNull();
    ls.voll = true;
    expect(M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], jetzt: HEUTE })).toEqual({ gespeichert: false, grund: "speicher_voll" });
  });

  it("une copie d'hier ou d'un autre compte est EFFACÉE à la lecture ; une copie illisible est dite, pas effacée", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: new Date("2026-10-05T10:00:00Z") });
    expect(M.mappeLesen({ konto: "k-a", jetzt: HEUTE })).toEqual({ mappe: null, grund: "anderer_tag" });
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k-a", jetzt: HEUTE });
    expect(M.mappeLesen({ konto: "k-b", jetzt: HEUTE })).toEqual({ mappe: null, grund: "anderes_konto" });
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    ls.setItem(M.UNTERWEGS_MAPPE_KEY, "{kaputt");
    expect(M.mappeLesen({ konto: "k-a", jetzt: HEUTE }).grund).toBe("unlesbar");
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBe("{kaputt");
  });

  it("la déconnexion efface la copie, JAMAIS la file des gestes (doctrine B)", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    M.mappeVorbereiten({ mappe: mappeMit(["d1"]), dokumente: [{ id: "d1" }], konto: "k", jetzt: HEUTE });
    M.gesteErfassen({ art: "zurueck", dokumentId: "d1", gesteAm: GESTE_AM, konto: "k", unterschriftenZahl: 1 });
    M.mappeVerwerfen();
    expect(ls.getItem(M.UNTERWEGS_MAPPE_KEY)).toBeNull();
    expect(M.gestenLesen({ konto: "k" }).length).toBe(1);
  });
});

describe("UNITÉ · la file des gestes : refus nommés, idempotence, compte, disque", () => {
  it("chaque refus porte son code et sa phrase ; rien n'est écrit", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    expect(M.gesteErfassen({ art: "unterschreiben", dokumentId: "d1", gesteAm: GESTE_AM }).refus.code).toBe("geste_unvollstaendig");
    expect(M.gesteErfassen({ art: "unterschreiben", dokumentId: "d1", zone: "sakra" }).refus.code).toBe("geste_unvollstaendig");
    expect(M.gesteErfassen({ art: "loeschen", dokumentId: "d1", gesteAm: GESTE_AM }).refus.code).toBe("geste_unvollstaendig");
    const ohne = M.gesteErfassen({ art: "unterschreiben", dokumentId: "d1", zone: "sakra", gesteAm: GESTE_AM });
    expect(ohne.refus.code).toBe("geste_ohne_strich");
    expect(ohne.refus.text).toBe(M.UNTERWEGS_REFUS.geste_ohne_strich);
    expect(ls.getItem(M.UNTERWEGS_GESTEN_KEY)).toBeNull();
  });

  it("même identifiant : le même geste rendu ; même zone en attente : refus nommé ; l'heure est celle du geste", async () => {
    vi.stubGlobal("localStorage", magasin());
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    const g = { art: "unterschreiben", dokumentId: "d1", zone: "sakra", bild: STRICH, gesteAm: GESTE_AM, konto: "k", ereignisId: "unt-1", person: BERTA };
    const a = M.gesteErfassen(g);
    expect(a.geste).toMatchObject({ status: "ausstehend", gesteAm: GESTE_AM, statusAm: GESTE_AM, konto: "k" });
    expect(M.gesteErfassen(g).wiederholung).toBe(true);
    expect(M.gesteErfassen({ ...g, ereignisId: "unt-2" }).refus.code).toBe("zone_schon_lokal_erfasst");
    expect(M.gestenLesen({ konto: "k" }).length).toBe(1);
  });

  it("disque plein : le geste se REFUSE (geste_nicht_gespeichert) et n'existe nulle part", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    ls.voll = true;
    const r = M.gesteErfassen({ art: "zurueck", dokumentId: "d1", gesteAm: GESTE_AM, konto: "k" });
    expect(r.refus.code).toBe("geste_nicht_gespeichert");
    ls.voll = false;
    expect(M.gestenLesen({ konto: "k" })).toEqual([]);
  });

  it("une file illisible n'est jamais écrasée : lecture `null`, écriture refusée", async () => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    ls.setItem(M.UNTERWEGS_GESTEN_KEY, "{pas du json");
    expect(M.gestenLesen({ konto: "k" })).toBeNull();
    expect(M.gesteErfassen({ art: "zurueck", dokumentId: "d1", gesteAm: GESTE_AM }).refus.code).toBe("gesten_unlesbar");
    expect(ls.getItem(M.UNTERWEGS_GESTEN_KEY)).toBe("{pas du json");
  });

  it("le compte : un geste d'un autre compte n'est ni montré ni écartable ici, mais son existence se compte", async () => {
    vi.stubGlobal("localStorage", magasin());
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    M.gesteErfassen({ art: "zurueck", dokumentId: "d1", gesteAm: GESTE_AM, konto: "k-a", ereignisId: "unt-a" });
    expect(M.gestenLesen({ konto: "k-b" })).toEqual([]);
    expect(M.fremdeGestenZahl({ konto: "k-b" })).toBe(1);
    expect(M.gesteVerwerfen("unt-a", { konto: "k-b", grund: "x" }).refus.code).toBe("geste_anderes_konto");
  });

  it("écarter exige un motif, va au panier, et le geste en revient `ausstehend`", async () => {
    vi.stubGlobal("localStorage", magasin());
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    M.gesteErfassen({ art: "zurueck", dokumentId: "d1", gesteAm: GESTE_AM, konto: "k", ereignisId: "unt-v" });
    M.gesteSetzen("unt-v", { status: "reexamen", grund: "inhalt_geaendert" });
    expect(M.gesteVerwerfen("unt-v", { konto: "k", grund: "  " }).refus.code).toBe("verwerfen_ohne_grund");
    const v = M.gesteVerwerfen("unt-v", { konto: "k", von: "Berta Muster", grund: "Neu unterschrieben auf Papier", am: GESTE_AM });
    expect(v.eintrag.verworfen).toEqual({ von: "Berta Muster", am: GESTE_AM, grund: "Neu unterschrieben auf Papier" });
    expect(M.gestenLesen({ konto: "k" })).toEqual([]);
    expect(M.verworfeneGesten({ konto: "k" }).length).toBe(1);
    const w = M.gesteWiederherstellen("unt-v", { konto: "k" });
    expect(w.geste.status).toBe("ausstehend");
    expect(w.geste.grund).toBeNull();
    expect(M.verworfeneGesten({ konto: "k" })).toEqual([]);
    expect(M.gesteVerwerfen("unbekannt", { konto: "k", grund: "x" }).refus.code).toBe("geste_unbekannt");
  });

  it("la phrase de l'écran : `true` attend, `false` seul vaut « gespeichert », `null` n'a pas été mesuré", async () => {
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    expect(M.gesteMeldung({ ausstehend: true }, "unterschreiben", "Unterschrift gespeichert.")).toEqual({ text: M.LOKAL_ERFASST_SATZ.unterschreiben, art: "warn" });
    expect(M.gesteMeldung({ ausstehend: true }, "zurueck", "")).toEqual({ text: M.LOKAL_ERFASST_SATZ.zurueck, art: "warn" });
    expect(M.gesteMeldung({ ausstehend: false }, "unterschreiben", "Unterschrift gespeichert.").text).toBe("Unterschrift gespeichert.");
    expect(M.gesteMeldung({ ausstehend: null }, "unterschreiben", "Unterschrift gespeichert.").text).toBe(M.UEBERGEBEN_NICHT_GEMESSEN);
    expect(M.gesteMeldung({}, "unterschreiben", "Unterschrift gespeichert.").text, "un hôte qui ne mesure rien garde sa phrase").toBe("Unterschrift gespeichert.");
  });

  it("le geste part en file dès que l'appareil SAIT qu'il n'est pas en ligne", async () => {
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    expect(M.gesteGehtInDieFile({ quelle: "live", frisch: true, online: true })).toBe(false);
    expect(M.gesteGehtInDieFile({ quelle: "geraet", frisch: true, online: true })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: "keine" })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: "live", frisch: false })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: "live", frisch: true, online: false })).toBe(true);
    expect(M.gesteGehtInDieFile({ quelle: null, frisch: true, online: true })).toBe(false);
  });
});

describe("UNITÉ · le jugement au retour du réseau : confirmer, envoyer, ou nommer le réexamen", () => {
  const basis = async () => {
    vi.resetModules();
    const S = await import("../dokument/unterwegs-sync.js");
    const dok = {
      id: "d1", wurzel: "d1", version: 1, vorlage: "lnw-infrago", zustand: "Entwurf",
      felder: { baustelle: "Musterstadt" }, tabellen: null, zuErgaenzen: null, unterschriften: [], entscheidungen: [],
    };
    const g = {
      ereignisId: "unt-1", art: "unterschreiben", dokumentId: "d1", wurzel: "d1", version: 1, zone: "sakra",
      revision: 5, inhaltSchluessel: S.inhaltSchluessel(dok), pdfEmpreinte: null, person: BERTA, gesteAm: GESTE_AM,
    };
    return { S, dok, g };
  };

  it("la fiche porte déjà cet identifiant : confirmé, avec l'heure de réception de la porte", async () => {
    const { S, dok, g } = await basis();
    const mit = { ...dok, unterschriften: [{ zone: "sakra", name: "Berta Muster", ereignisId: "unt-1", empfangAm: "2026-10-06T09:00:00.000Z", zeit: GESTE_AM, bild: STRICH }] };
    expect(S.gesteUrteil(g, { dokumente: [mit], revision: { v: 9 } })).toEqual({ art: "bestaetigt", empfangAm: "2026-10-06T09:00:00.000Z" });
  });

  it("révision inchangée : envoyer ; révision montée sans changement du document (une AUTRE zone signée) : envoyer", async () => {
    const { S, dok, g } = await basis();
    expect(S.gesteUrteil(g, { dokumente: [dok], revision: { v: 5 } }).art).toBe("senden");
    const andere = { ...dok, unterschriften: [{ zone: "sa", name: "Cem Muster", ereignisId: "x", zeit: GESTE_AM, bild: STRICH }] };
    expect(S.gesteUrteil(g, { dokumente: [andere, { id: "d-autre", wurzel: "d-autre" }], revision: { v: 8 } }).art).toBe("senden");
  });

  it("L'ENSEMBLE des motifs du réexamen, chacun déclenché par son changement", async () => {
    const { S, dok, g } = await basis();
    const R = (dokumente) => S.gesteUrteil(g, { dokumente, revision: { v: 6 } });
    expect(R([])).toEqual({ art: "reexamen", grund: "dokument_nicht_mehr_da" });
    expect(R([dok, { ...dok, id: "d2", wurzel: "d1", vorgaenger: "d1", version: 2 }]).grund).toBe("neue_version");
    expect(R([{ ...dok, unterschriften: [{ zone: "sakra", name: "Jemand", ereignisId: "fremd", zeit: GESTE_AM, bild: STRICH }] }]).grund).toBe("zone_inzwischen_unterschrieben");
    expect(R([{ ...dok, zustand: "archiviert" }]).grund).toBe("nicht_mehr_unterschreibbar");
    expect(R([{ ...dok, felder: { baustelle: "Beispielort" } }]).grund).toBe("inhalt_geaendert");
    expect(R([{ ...dok, ausgabe: { empreinte: "abc123" } }]).grund).toBe("freigabe_geaendert");
    expect(Object.keys(S.REEXAMEN_GRUND).sort()).toEqual([
      "dokument_nicht_mehr_da", "freigabe_geaendert", "inhalt_geaendert", "neue_version",
      "nicht_mehr_unterschreibbar", "zone_inzwischen_unterschrieben",
    ]);
  });

  it("le retour au manager se confirme par un retour qui couvre les signatures vues", async () => {
    const { S, dok } = await basis();
    const z = { ereignisId: "unt-z", art: "zurueck", dokumentId: "d1", wurzel: "d1", revision: 1, unterschriftenZahl: 2, person: BERTA, gesteAm: GESTE_AM };
    const rm = (n) => ({ ...dok, rueckmeldung: { dateiId: "f1", version: 1, unterschriften: n, am: "2026-10-06T10:00:00.000Z" } });
    expect(S.gesteUrteil(z, { dokumente: [rm(2)], revision: { v: 3 } })).toEqual({ art: "bestaetigt", empfangAm: "2026-10-06T10:00:00.000Z" });
    expect(S.gesteUrteil(z, { dokumente: [rm(1)], revision: { v: 1 } }).art).toBe("senden");
  });

  it("la cloche du réexamen : une par profil, id déterministe, phrase allemande sans trait ni code", async () => {
    const { S, g } = await basis();
    const m = S.reexamenMeldungen({ ...g, bild: STRICH, zoneLabel: "Sachlich richtig durch SAKRA" }, "inhalt_geaendert", { drolen: ["lnb", "chefin"], betreff: "LN · Musterstadt" });
    expect(m.map((x) => x.id)).toEqual(["ln-unterwegs-reexamen-unt-1-lnb", "ln-unterwegs-reexamen-unt-1-chefin"]);
    expect(m[0]).toMatchObject({ an: "dispo:lnb", typ: "ln_unterwegs_reexamen", titel: "LN · Musterstadt", dokumentId: "d1", ziel: { view: "ln" } });
    expect(m[0].text).toContain("Berta Muster");
    expect(m[0].text).toContain("Sachlich richtig durch SAKRA");
    expect(m[0].text).toContain("06.10.2026");
    expect(m[0].text).toContain(S.REEXAMEN_GRUND.inhalt_geaendert);
    expect(m[0].text).not.toContain("data:image");
    expect(m[0].text).not.toContain("inhalt_geaendert");
    expect(S.reexamenMeldungen(g, "neue_version", { drolen: [] })).toEqual([]);
  });
});

describe("UNITÉ · six langues pour chaque phrase neuve", () => {
  it("chaque phrase des tables et de l'écran est traduite, et le roumain porte ses diacritiques", async () => {
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    const S = await import("../dokument/unterwegs-sync.js");
    const A = (await import("../../modules/verlauf/aktionen.js")).AKTION_LABEL;
    const alle = [...new Set([
      ...Object.values(M.GESTE_STATUS_TEXT), ...Object.values(M.GESTE_STATUS_CHIP), ...Object.values(M.GESTE_ART_LABEL),
      ...Object.values(M.LOKAL_ERFASST_SATZ), ...Object.values(M.UNTERWEGS_REFUS), ...Object.values(M.MAPPE_GRUND_TEXT),
      M.UEBERGEBEN_NICHT_GEMESSEN, ...Object.values(S.REEXAMEN_GRUND), S.REEXAMEN_AUSWEG,
      ...Object.values(S.SYNC_GRUND), ...Object.values(S.WARTET_TEXT), S.SYNC_OHNE_VORLAGE,
      A.ln_unterwegs_geste_reexamen, A.ln_unterwegs_geste_verworfen, A.ln_unterwegs_geste_wiederhergestellt,
    ])];
    expect(alle.length).toBeGreaterThan(40);
    expect(alle.every((s) => typeof s === "string" && s && !s.includes("—")), "une phrase vide ou un tiret cadratin").toBe(true);
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const ohne = alle.filter((s) => !AUTO[l][s]);
      expect(ohne, `sans ${l}`).toEqual([]);
    }
    expect(alle.some((s) => /[ăâîșț]/.test(AUTO.ro[s]))).toBe(true);
  });
});

// ============================================================
//  CHAÎNE — le VRAI storage.js, la VRAIE porte, la VRAIE synchronisation.
// ============================================================
function welt() {
  const tisch = new Map();
  const netz = { lesen: true, schreiben: true };
  const konto = { id: "konto-berta" };
  const ls = magasin();
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("window", {
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      kontoId: () => konto.id,
      async get(key) {
        if (!netz.lesen) throw new TypeError("Failed to fetch");
        const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (!netz.schreiben) throw new TypeError("Failed to fetch");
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
  return {
    netz, konto, ls, tisch,
    dok: (id) => { const r = tisch.get("state:dokumente"); const l = r ? JSON.parse(r.value) : []; return l.find((x) => x.id === id) || null; },
    /** UN AUTRE APPAREIL écrit dans le magasin pendant notre coupure. */
    anderesGeraet: (fn) => {
      const r = tisch.get("state:dokumente");
      const neu = fn(JSON.parse(r.value));
      tisch.set("state:dokumente", { value: JSON.stringify(neu), version: r.version + 1 });
    },
  };
}

async function module() {
  const { dokumentAblage, DOKUMENTE_KEY } = await import("../dokument/ablage.js");
  const storage = await import("../storage.js");
  const M = await import("../unterwegs-mappe.js");
  const S = await import("../dokument/unterwegs-sync.js");
  const { gabaritFuerDokument } = await import("../dokument/gabarite.js");
  return { dokumentAblage, DOKUMENTE_KEY, storage, M, S, gabaritFuerDokument };
}

/** Le monde d'avant la coupure : un LN InfraGO rangé par la Disposition, lu
 *  frais par la Sakra, et sa Mappe du jour gardée sur l'appareil. */
async function vorDerFahrt() {
  const W = welt();
  vi.resetModules();
  const m = await module();
  const { lnwEntwurf, lnwPerioden } = await import("../lnw.js");
  const { normKunde, LNW_INFRAGO } = await import("../kunden.js");
  const r = lnwEntwurf({
    kunde: normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
    periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: KOPF,
  });
  const a = await m.dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Frida Muster" });
  expect(a.refus, "la porte range le brouillon").toBeUndefined();
  const liste = await m.dokumentAblage.liste();
  expect(m.storage.frischGelesen(m.DOKUMENTE_KEY)).toBe(true);
  const kopie = m.M.mappeVorbereiten({
    mappe: mappeMit([a.dokument.id]), dokumente: liste, konto: W.konto.id, name: "Berta Muster",
    jetzt: HEUTE, revision: m.storage.gelesenVersion(m.DOKUMENTE_KEY),
  });
  expect(kopie.gespeichert).toBe(true);
  return { W, m, dokId: a.dokument.id };
}

/** Ce que MaDokument fait au geste sans réseau : il lit la copie, compose la
 *  base du geste (la même que `gesteBasis`) et le confie à la file. */
async function gesteOhneNetz(W, m, dokId, { zone = "sakra", ereignisId = "unt-chaine-1" } = {}) {
  const anz = m.M.anzeigeDokumente({ live: await m.dokumentAblage.liste(), frisch: m.storage.frischGelesen(m.DOKUMENTE_KEY), konto: W.konto.id, jetzt: HEUTE });
  expect(anz.quelle, "sans réseau, la lecture vient de l'appareil").toBe("geraet");
  const d = anz.dokumente.find((x) => x.id === dokId);
  expect(m.gabaritFuerDokument(d), "le modèle se reconstruit depuis la copie").toBeTruthy();
  const { praesentierteEmpreinte } = await import("../dokument/ablage.js");
  return m.M.gesteErfassen({
    art: "unterschreiben", konto: m.storage.kontoAktuell(), dokumentId: d.id, wurzel: d.wurzel, version: d.version,
    inhaltSchluessel: m.S.inhaltSchluessel(d), pdfEmpreinte: praesentierteEmpreinte(d), revision: anz.mappe.revision,
    person: BERTA, einsaetze: EINS(), betreff: "LN · Musterstadt", gesteAm: GESTE_AM,
    zone, zoneLabel: zone, bild: STRICH, ereignisId,
  });
}

const fang = () => {
  const cloches = [], spuren = [];
  return { cloches, spuren, melden: async (l) => { cloches.push(...l); return l; }, logEreignis: async (ev) => { spuren.push(ev); }, drolen: () => ["lnb", "chefin"] };
};

describe("CHAÎNE · le réseau tombe, le geste attend, l'appareil se ferme, le réseau revient", () => {
  it("lecture sans réseau depuis la copie, geste en file, rien d'envoyé sans réseau, relu après fermeture, confirmé au retour", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    const g = await gesteOhneNetz(W, m, dokId);
    expect(g.refus).toBeUndefined();
    expect(g.geste.status).toBe("ausstehend");

    const f = fang();
    const ohne = await m.S.synchronisieren({ konto: W.konto.id, ...f });
    expect(ohne).toMatchObject({ gelaufen: false, grund: "nicht_frisch_gelesen" });
    expect(W.dok(dokId).unterschriften.length, "rien n'a atteint le serveur").toBe(0);

    // L'APPAREIL SE FERME : la mémoire du module disparaît, le disque reste.
    vi.resetModules();
    const m2 = await module();
    const relu = m2.M.gestenLesen({ konto: W.konto.id });
    expect(relu.map((x) => [x.ereignisId, x.status, x.gesteAm])).toEqual([["unt-chaine-1", "ausstehend", GESTE_AM]]);

    W.netz.lesen = true; W.netz.schreiben = true;
    const r = await m2.S.synchronisieren({ konto: W.konto.id, ...f });
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 1, reexamen: 0, abgelehnt: 0, offen: 0 });
    const u = W.dok(dokId).unterschriften;
    expect(u.length).toBe(1);
    expect(u[0]).toMatchObject({ zone: "sakra", name: "Berta Muster", ereignisId: "unt-chaine-1", zeit: GESTE_AM });
    expect(u[0].empfangAm, "l'heure de réception est distincte de celle du geste").not.toBe(GESTE_AM);
    const nach = m2.M.gestenLesen({ konto: W.konto.id })[0];
    expect(nach.status).toBe("bestaetigt");
    expect(nach.empfangAm).toBe(u[0].empfangAm);
    expect(f.cloches).toEqual([]);

    // Un second passage ne renvoie rien et ne double rien.
    const zweit = await m2.S.synchronisieren({ konto: W.konto.id, ...f });
    expect(zweit).toMatchObject({ gelaufen: false, offen: 0 });
    expect(W.dok(dokId).unterschriften.length).toBe(1);
  });

  it("CONFLIT : le contenu a changé ailleurs pendant la coupure ; réexamen nommé, RIEN d'appliqué, cloche et Verlauf une seule fois", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.anderesGeraet((l) => l.map((d) => (d.id === dokId ? { ...d, felder: { ...d.felder, baustelle: "Beispielort" } } : d)));
    W.netz.lesen = true; W.netz.schreiben = true;
    const f = fang();
    const r = await m.S.synchronisieren({ konto: W.konto.id, ...f });
    expect(r).toMatchObject({ gelaufen: true, bestaetigt: 0, reexamen: 1 });
    expect(W.dok(dokId).unterschriften, "un conflit n'est jamais appliqué en silence").toEqual([]);
    const g = m.M.gestenLesen({ konto: W.konto.id })[0];
    expect(g).toMatchObject({ status: "reexamen", grund: "inhalt_geaendert", gemeldet: 2 });
    expect(f.cloches.map((c) => c.id)).toEqual(["ln-unterwegs-reexamen-unt-chaine-1-lnb", "ln-unterwegs-reexamen-unt-chaine-1-chefin"]);
    expect(f.spuren).toHaveLength(1);
    expect(f.spuren[0]).toMatchObject({ aktion: "ln_unterwegs_geste_reexamen", akteur: "Berta Muster", vorher: "lokal erfasst", nachher: "erneut prüfen" });
    expect(JSON.stringify(f.spuren[0])).not.toContain("data:image");
    await m.S.synchronisieren({ konto: W.konto.id, ...f });
    expect(f.cloches.length, "un second passage ne sonne pas une seconde fois").toBe(2);
  });

  it("CONFLIT : la même zone signée par un autre appareil pendant la coupure ; réexamen, la signature de l'autre reste", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.anderesGeraet((l) => l.map((d) => (d.id === dokId ? { ...d, unterschriften: [{ zone: "sakra", name: "Jemand Beispiel", ereignisId: "fremd-1", zeit: GESTE_AM, bild: STRICH }] } : d)));
    W.netz.lesen = true; W.netz.schreiben = true;
    const r = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(r.reexamen).toBe(1);
    expect(m.M.gestenLesen({ konto: W.konto.id })[0].grund).toBe("zone_inzwischen_unterschrieben");
    expect(W.dok(dokId).unterschriften.map((u) => u.name)).toEqual(["Jemand Beispiel"]);
  });

  it("une écriture d'un autre appareil AILLEURS dans le magasin (révision montée) ne met pas le geste en réexamen", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.anderesGeraet((l) => [...l, { id: "d-voisin", wurzel: "d-voisin", version: 1, vorlage: "kontrolle", zustand: "Entwurf" }]);
    W.netz.lesen = true; W.netz.schreiben = true;
    const r = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(r).toMatchObject({ bestaetigt: 1, reexamen: 0 });
    expect(W.dok(dokId).unterschriften.length).toBe(1);
    expect(W.dok("d-voisin"), "le voisin écrit pendant la coupure survit").toBeTruthy();
  });

  it("le réseau lâche ENTRE la lecture et l'écriture : la file P8 retient, rien n'est confirmé ; le passage suivant attend P8, puis confirme par l'identifiant", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.netz.lesen = true; W.netz.schreiben = false;
    const r = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(r.bestaetigt).toBe(0);
    const g = m.M.gestenLesen({ konto: W.konto.id })[0];
    expect(g).toMatchObject({ status: "ausstehend", wartet: "netz_unterwegs" });
    const halt = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(halt).toMatchObject({ gelaufen: false, grund: "warteschlange_haelt_dokumente" });
    W.netz.schreiben = true;
    await m.storage.ausstandSenden();
    const fertig = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(fertig).toMatchObject({ gelaufen: true, bestaetigt: 1 });
    expect(W.dok(dokId).unterschriften.filter((u) => u.ereignisId === "unt-chaine-1").length).toBe(1);
  });

  it("le geste d'un autre compte n'est ni envoyé ni montré sous celui-ci", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.konto.id = "konto-cem";
    W.netz.lesen = true; W.netz.schreiben = true;
    const r = await m.S.synchronisieren({ konto: W.konto.id, ...fang() });
    expect(r).toMatchObject({ gelaufen: false, offen: 0 });
    expect(W.dok(dokId).unterschriften).toEqual([]);
    expect(m.M.fremdeGestenZahl({ konto: "konto-cem" })).toBe(1);
  });

  it("deux passages lancés ensemble : un seul travaille, l'autre reçoit son résultat", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.netz.lesen = false; W.netz.schreiben = false;
    expect((await gesteOhneNetz(W, m, dokId)).refus).toBeUndefined();
    W.netz.lesen = true; W.netz.schreiben = true;
    let aufrufe = 0;
    const ablage = { ...m.dokumentAblage, unterschreiben: (...a) => { aufrufe += 1; return m.dokumentAblage.unterschreiben(...a); } };
    const [a, b] = await Promise.all([
      m.S.synchronisieren({ konto: W.konto.id, ablage, ...fang() }),
      m.S.synchronisieren({ konto: W.konto.id, ablage, ...fang() }),
    ]);
    expect(aufrufe).toBe(1);
    expect([a.schonUnterwegs === true, b.schonUnterwegs === true].sort()).toEqual([false, true]);
    expect(W.dok(dokId).unterschriften.length).toBe(1);
  });

  it("aucune donnée d'un autre Mitarbeiter : la copie ne porte que les documents de la Mappe de la personne", async () => {
    const { W, m, dokId } = await vorDerFahrt();
    W.anderesGeraet((l) => [...l, { id: "d-autre-equipe", wurzel: "d-autre-equipe", version: 1, vorlage: "lnw-fwd", zustand: "Entwurf", baustelle: "x|9" }]);
    const liste = await m.dokumentAblage.liste();
    expect(liste.some((d) => d.id === "d-autre-equipe")).toBe(true);
    m.M.mappeVorbereiten({ mappe: mappeMit([dokId]), dokumente: liste, konto: W.konto.id, jetzt: HEUTE });
    const roh = JSON.parse(W.ls.getItem(m.M.UNTERWEGS_MAPPE_KEY));
    expect(roh.dokumente.map((d) => d.id)).toEqual([dokId]);
  });
});

// ============================================================
//  RENDU — la bande, par react-dom/server.
// ============================================================
describe("RENDU · UnterwegsLeiste et SakraMappe", () => {
  const rendu = async (props, vorher = () => {}) => {
    const ls = magasin();
    vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    const M = await import("../unterwegs-mappe.js");
    vorher(M);
    const L = (await import("../../components/UnterwegsLeiste.jsx")).default;
    return { html: renderToStaticMarkup(createElement(L, props)), M };
  };

  it("rien à dire : rien de rendu", async () => {
    const { html } = await rendu({ unterwegs: null });
    expect(html).toBe("");
  });

  it("copie de l'appareil : « gelesen am » et l'heure ; aucune copie : « nicht gelesen » et la cause, jamais « kein Dokument »", async () => {
    const g = await rendu({ unterwegs: { quelle: "geraet", dokumente: [], gelesenAm: "2026-10-06T05:30:00.000Z", mappe: { schichten: [], dokumente: [] } } });
    expect(g.html).toContain('data-anker="ln-unterwegs-gelesen-am"');
    expect(g.html).toContain("gelesen am");
    expect(g.html).toContain("06.10.2026");
    const k = await rendu({ unterwegs: { quelle: "keine", dokumente: null, grund: "keine" } });
    expect(k.html).toContain('data-anker="ln-unterwegs-nicht-gelesen"');
    expect(k.html).toContain(k.M.MAPPE_GRUND_TEXT.keine);
    expect(k.html).not.toContain("kein Dokument");
  });

  it("un geste en file : la pastille « lokal erfasst, nicht bestätigt » et l'heure du geste ; jamais « gespeichert »", async () => {
    const { html } = await rendu({ unterwegs: null }, (M) => {
      M.gesteErfassen({ art: "unterschreiben", dokumentId: "d1", zone: "sakra", zoneLabel: "Sakra", bild: STRICH, gesteAm: GESTE_AM, konto: null, person: BERTA });
    });
    expect(html).toContain('data-anker="ln-unterwegs-geste"');
    expect(html).toContain("lokal erfasst, nicht bestätigt");
    expect(html).toContain("06.10.2026, 09:12");
    expect(html).not.toContain("gespeichert<");
  });

  it("SakraMappe monte la bande, plan lu ou non lu", async () => {
    vi.stubGlobal("localStorage", magasin());
    vi.resetModules();
    const SM = (await import("../../components/SakraMappe.jsx")).default;
    const unterwegs = { quelle: "keine", dokumente: null, grund: "anderer_tag" };
    const ungelesen = renderToStaticMarkup(createElement(SM, { mappe: null, name: "Berta Muster", unterwegs }));
    expect(ungelesen).toContain('data-anker="ln-unterwegs"');
    const gelesen = renderToStaticMarkup(createElement(SM, { mappe: { tag: "2026-10-06", gemessen: true, schichten: [] }, name: "Berta Muster", unterwegs }));
    expect(gelesen).toContain('data-anker="ln-unterwegs-nicht-gelesen"');
    expect(gelesen).toContain("Die Mappe auf diesem Gerät war von einem anderen Tag und wurde gelöscht.");
  });
});

// ============================================================
//  SOURCE (un banc de source, qui le dit) — les trois chemins du geste dans
//  MaDokument passent par la file quand l'appareil est hors ligne. Le rendu
//  de MaDokument demande un QueryClient et la porte du PDF ; la logique est
//  jouée en CHAÎNE au-dessus, ce bloc garde seulement le câblage.
// ============================================================
describe("SOURCE · MaDokument confie les trois gestes à la file hors ligne", () => {
  it("signer, rendre au manager, le mode client : chacun a sa branche `inDieFile()` vers `gesteErfassen`", async () => {
    const fs = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const src = fs.readFileSync(fileURLToPath(new URL("../../components/MaDokument.jsx", import.meta.url)), "utf8");
    // 08.10.2026 · 513 : le geste direct du Bauüberwacher (`kundenDirekt`) a
    // sa propre branche hors ligne, la quatrième, vers la même file.
    expect((src.match(/if \(inDieFile\(\)\)/g) || []).length).toBe(4);
    expect((src.match(/gesteErfassen\(\{/g) || []).length).toBe(4);
    expect(src).toContain("ausstehend: wartetAufNetz(ausstehendeSchreibungen(), DOKUMENTE_KEY)");
  });
});
