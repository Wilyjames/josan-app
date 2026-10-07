// ============================================================
//  L5 · 01.10.2026 — LE MODE CLIENT : le Bauüberwacher signe sur l'appareil
//  du Sakra, et ne voit que le document présenté et sa propre zone.
//  Concept « LN digital » version 1, §3.5, §4, §6.2, §6.3, §8 ; Wortlaut 260
//  (« le client sur l'appareil du Sakra ») et 263 ④ ; décisions 23 et 31.
//
//  TROIS ÉTAGES.
//    UNITÉ  — les fonctions pures : la règle d'ouverture (`kundenModusPruefen`)
//             et ses refus nommés, la session figée, la règle du geste
//             (`kundenModusGesteFehler`) dans la porte pure, l'idempotence,
//             l'écriture du mode (`kundenModusSchreiben`) contre une porte
//             doublée qui compte ses appels, la file mesurée, les six langues.
//    CHAÎNE — la VRAIE porte du magasin (`dokumentAblage.unterschreiben`) contre
//             le VRAI storage.js en mémoire : la signature du client se range
//             sous son nom avec le Sakra nommé à côté, rejouée deux fois elle
//             reste une, un geste hors du mode ne s'écrit pas, et une écriture
//             que le réseau refuse se dit « nicht bestätigt » (doctrine B).
//    RENDU  — KundenModus et DokumentAnsicht par react-dom/server.
//
//  CE QUE CE BANC NE PROUVE PAS. UN BANC N'EST PAS UN NAVIGATEUR : que le
//  voile couvre vraiment le menu et la cloche, que le retour du navigateur
//  soit retenu, que le pad se dessine au doigt et qu'un rechargement retombe
//  sur le verrou, cela se voit à l'écran, par une recette sur staging. Ce
//  banc ne dit « PASS » pour aucun écran.
//
//  DONNÉES INVENTÉES : « Musterstadt », « Berta Muster » (la Sakra, 150 SA),
//  « Cem Muster » (100 SI), « Frida Muster » (Einsatzleitung), « Herr
//  Beispiel, Bauüberwacher », « Beispiel Bahn GmbH », A-Nummer « A-MUSTER-L5 ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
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
await import("../../modules/dateien/components/DokumentAnsicht.jsx");
await import("../../components/KundenModus.jsx");
vi.resetModules();

const O = await import("../dokument/objekt.js");
const U = await import("../dokument/unterschrift.js");
const K = await import("../dokument/kundenmodus.js");
const AUTO = (await import("../../i18n.auto.js")).default;
const { normKunde, LNW_FWD, LNW_INFRAGO } = await import("../kunden.js");
const { lnwEntwurf, lnwPerioden } = await import("../lnw.js");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const JETZT = "2026-10-07T08:00:00.000Z";
const SPAETER = "2026-10-07T09:30:00.000Z";

beforeEach(() => { setPausenregel(PAUSE_DEF()); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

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
const OHNE_SAKRA = () => [e({ datum: "2026-10-05", name: "Cem Muster" })];
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-L5" };
const KUNDEN = {
  [LNW_FWD]: () => normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD }),
  [LNW_INFRAGO]: () => normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }),
};
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const CEM = { name: "Cem Muster", maId: "ma-cem", drole: "mitarbeiter" };
const FRIDA = { name: "Frida Muster", maId: "ma-frida", drole: "einsatzleiter" };
const KUNDE_NAME = "HERR BEISPIEL";

function lnw(typ, id = "lnw-l5") {
  const r = lnwEntwurf({
    kunde: KUNDEN[typ](), periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-06" })[0],
    einsaetze: EINS(), kopf: KOPF,
  });
  expect(r.refus, `lnwEntwurf ${typ}`).toBeUndefined();
  return { gabarit: r.gabarit, dok: O.neuesDokument({ id, ...r.entwurf, jetzt: JETZT }) };
}
const kundenzone = (gabarit) => K.kundenZonen(gabarit)[0];
const sitzungVon = (dok, gabarit, person = BERTA, zone = null) =>
  K.kundenModusSitzung({ dokument: dok, zone: zone || kundenzone(gabarit), person, am: JETZT });

// ============================================================
//  UNITÉ ① — LE MODE PEUT-IL S'OUVRIR ? Chaque refus nomme sa cause.
// ============================================================
describe("UNITÉ · §3.5 — l'ouverture du mode : une zone client, ouverte, sur l'appareil d'un Sakra de ces Schichten", () => {
  it("InfraGO : la Sakra ouvre le mode sur la zone n° 12, et le modèle demande l'organisation", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = K.kundenModusPruefen({ dokument: dok, gabarit, person: BERTA, einsaetze: EINS() });
    expect(r.refus).toBeUndefined();
    expect(r.zone.id).toBe("auftraggeber");
    expect(r.zone.recht.art).toBe("kunde");
    expect(r.felder).toEqual(["organisation"]);
  });

  it("FWD : le modèle ne demande que le nom — `[]`, pas `null`", () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    const r = K.kundenModusPruefen({ dokument: dok, gabarit, person: BERTA, einsaetze: EINS() });
    expect(r.refus).toBeUndefined();
    expect(r.felder).toEqual([]);
  });

  it("des Schichten NON LUES ne se jugent pas comme des Schichten vides : le refus le dit, et nomme le papier", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = K.kundenModusPruefen({ dokument: dok, gabarit, person: BERTA, einsaetze: null });
    expect(r.refus.code).toBe("kundenmodus_schichten_ungelesen");
    expect(r.refus.ausweg).toEqual({ papier: true });
    expect(r.refus.text).toContain("Papier");
  });

  it("un appareil qui n'est pas celui du Sakra de ces Schichten : refus nommé, avec la personne qui tient le droit", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = K.kundenModusPruefen({ dokument: dok, gabarit, person: CEM, einsaetze: EINS() });
    expect(r.refus.code).toBe("nicht_zustaendig");
    expect(r.refus.personen).toEqual(["Berta Muster"]);
  });

  it("décision 23 : personne ne porte 150, 175, 325 ou 350 — la liste ne s'étend PAS, le refus remonte avec son texte", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = K.kundenModusPruefen({ dokument: dok, gabarit, person: BERTA, einsaetze: OHNE_SAKRA() });
    // L'ENSEMBLE des refus attendus : `nicht_zustaendig` aujourd'hui, et
    // `kein_sakra_auf_den_schichten` dès que la branche de la fenêtre 4
    // (3cb8d171) est fusionnée. Aucun des deux n'ouvre le mode.
    expect(["nicht_zustaendig", "kein_sakra_auf_den_schichten"]).toContain(r.refus.code);
    expect(r.zone).toBeUndefined();
    expect(r.refus.text.length).toBeGreaterThan(10);
  });

  it("une zone client déjà signée : refus avec le nom et l'heure déjà là", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const s = U.unterschreiben(dok, U.zonenVon(gabarit), {
      zone: "auftraggeber", person: BERTA, bild: STRICH, kundenName: KUNDE_NAME, zeit: JETZT, einsaetze: EINS(),
    });
    expect(s.refus).toBeUndefined();
    const r = K.kundenModusPruefen({ dokument: s.dokument, gabarit, person: BERTA, einsaetze: EINS() });
    expect(r.refus.code).toBe("zone_schon_unterschrieben");
    expect(r.refus.name).toBe(KUNDE_NAME);
    expect(r.refus.am).toBe(JETZT);
  });

  it("un gabarit sans zone client dit `kein_kundenfeld` ; un gabarit non lu le dit aussi, mais `gelesen: false`", () => {
    const { dok } = lnw(LNW_INFRAGO);
    const ohne = { unterschriften: [{ art: "zone", id: "sa", label: "SA", recht: { art: "funktion", codes: ["150"] } }] };
    const a = K.kundenModusPruefen({ dokument: dok, gabarit: ohne, person: BERTA, einsaetze: EINS() });
    expect(a.refus.code).toBe("kein_kundenfeld");
    expect(a.refus.gelesen).toBe(true);
    const b = K.kundenModusPruefen({ dokument: dok, gabarit: null, person: BERTA, einsaetze: EINS() });
    expect(b.refus.code).toBe("kein_kundenfeld");
    expect(b.refus.gelesen).toBe(false);
    expect(K.kundenZonen(null)).toBeNull();
  });
});

describe("UNITÉ · la session est figée à l'ouverture, et ne s'invente rien", () => {
  it("document, version, zone, hôte et heure d'ouverture ; gelée", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const s = sitzungVon(dok, gabarit);
    expect(s).toMatchObject({ dokumentId: dok.id, version: 1, zone: "auftraggeber", gastgeber: "Berta Muster", gastgeberMaId: "ma-berta", geoeffnetAm: JETZT });
    expect(Object.isFrozen(s)).toBe(true);
  });
  it("sans hôte, pas de session ; sans heure, `null` et pas une heure inventée", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    expect(K.kundenModusSitzung({ dokument: dok, zone: kundenzone(gabarit), person: null, am: JETZT })).toBeNull();
    expect(K.kundenModusSitzung({ dokument: dok, zone: kundenzone(gabarit), person: BERTA }).geoeffnetAm).toBeNull();
  });
  it("la mention de l'appareil est celle de la fiche : « auf dem Gerät des Sakra » + le nom", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    expect(K.geraetHinweis(sitzungVon(dok, gabarit))).toBe(`${U.GERAET_DES_SAKRA} Berta Muster`);
    expect(K.geraetHinweis(null)).toBeNull();
  });
  it("l'identifiant d'événement : préfixé, reproductible quand le banc fixe le hasard, distinct sinon", () => {
    expect(K.ereignisKennungNeu(() => "fest")).toBe("kmo-fest");
    expect(K.ereignisKennungNeu()).not.toBe(K.ereignisKennungNeu());
  });
});

// ============================================================
//  UNITÉ ② — LA PORTE PURE JUGE LE MODE QUAND ELLE LE REÇOIT.
// ============================================================
describe("UNITÉ · §6.3 — dans le mode, la porte pure n'écrit que la zone du client, du document présenté, sur l'appareil de l'hôte", () => {
  const signe = (dok, gabarit, opt = {}) => U.unterschreiben(dok, U.zonenVon(gabarit), {
    zone: "auftraggeber", person: BERTA, bild: STRICH, kundenName: KUNDE_NAME, zeit: JETZT,
    einsaetze: EINS(), empfangAm: SPAETER, ereignisId: "kmo-1", kundenModus: sitzungVon(dok, gabarit), ...opt,
  });

  it("la signature du client porte son nom déclaré, l'hôte nommé à part, l'appareil, et le chemin « kundenmodus »", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, { angaben: { organisation: "Beispiel Bahn GmbH" } });
    expect(r.refus).toBeUndefined();
    const u = r.dokument.unterschriften[0];
    expect(u).toMatchObject({
      zone: "auftraggeber", name: KUNDE_NAME, von: "Berta Muster",
      geraet: `${U.GERAET_DES_SAKRA} Berta Muster`, ereignisId: "kmo-1",
      modus: O.UNTERSCHRIFT_MODUS_KUNDE,
    });
    expect(u.angaben).toMatchObject({ organisation: "Beispiel Bahn GmbH" });
  });

  it("sans identifiant d'événement, le mode refuse : un nouvel essai ne pourrait pas être repris", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, { ereignisId: "" });
    expect(r.refus.code).toBe("ereignis_ohne_kennung");
  });

  it("un autre document que celui présenté : refusé", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const { dok: autre } = lnw(LNW_INFRAGO, "lnw-anderes");
    const r = signe(autre, gabarit, { kundenModus: sitzungVon(dok, gabarit) });
    expect(r.refus.code).toBe("kundenmodus_anderes_dokument");
    expect(r.refus.vorgelegt).toBe(dok.id);
  });

  it("une autre zone que celle du client (la Sakra, n° « sakra ») : refusée, même pour la Sakra qui tient l'appareil", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, { zone: "sakra" });
    expect(r.refus.code).toBe("kundenmodus_nur_kundenzone");
    expect(r.refus.kundenzone).toBe("auftraggeber");
  });

  it("un autre hôte que celui qui a ouvert le mode : refusé", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, { person: FRIDA });
    expect(r.refus.code).toBe("kundenmodus_anderer_gastgeber");
    expect(r.refus.gastgeber).toBe("Berta Muster");
  });

  it("rejoué deux fois avec le même identifiant : UNE signature, et le second rend le même événement", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const a = signe(dok, gabarit);
    const b = signe(a.dokument, gabarit);
    expect(b.refus).toBeUndefined();
    expect(b.wiederholung).toBe(true);
    expect(b.dokument.unterschriften.length).toBe(1);
  });

  it("hors du mode, l'exception d'avant reste, et le chemin n'est PAS marqué « kundenmodus »", () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const r = signe(dok, gabarit, { kundenModus: null, ereignisId: "" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.unterschriften[0].modus).toBeNull();
  });

  it("un `modus` passé à la main ne vaut rien : seule la porte le pose", () => {
    const e1 = O.unterschriftEintrag({ zone: "auftraggeber", name: "X", zeit: JETZT, bild: STRICH, modus: "erfunden" });
    expect(e1.modus).toBeNull();
  });
});

// ============================================================
//  UNITÉ ③ — L'ÉCRITURE DU MODE JUGE AVANT DE TOUCHER LA PORTE.
// ============================================================
describe("UNITÉ · kundenModusSchreiben — la règle du mode d'abord, la porte ensuite, la file mesurée", () => {
  const doublure = (antwort = { dokument: { unterschriften: [] }, vollstaendig: false }) => {
    const aufrufe = [];
    return { aufrufe, async unterschreiben(id, gabarit, opt) { aufrufe.push({ id, opt }); return antwort; } };
  };
  const basis = (dok, gabarit, ablage, extra = {}) => ({
    ablage, dokumentId: dok.id, gabarit, sitzung: sitzungVon(dok, gabarit), person: BERTA, einsaetze: EINS(),
    bild: STRICH, kundenName: KUNDE_NAME, ereignisId: "kmo-1", zeit: JETZT, dokumenteKey: "state:dokumente", ...extra,
  });

  it("un geste valide passe à la porte avec la zone du client et la session ; la file vide dit « parti »", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const A = doublure();
    const r = await K.kundenModusSchreiben(basis(dok, gabarit, A, { warteschlange: () => [] }));
    expect(A.aufrufe.length).toBe(1);
    expect(A.aufrufe[0].opt).toMatchObject({ zone: "auftraggeber", kundenName: KUNDE_NAME, ereignisId: "kmo-1", zeit: JETZT });
    expect(A.aufrufe[0].opt.kundenModus.dokumentId).toBe(dok.id);
    expect(r.ausstehend).toBe(false);
  });

  it("la clé des documents encore en file : « attend » ; aucune file lue : `null`, jamais « parti »", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const a = await K.kundenModusSchreiben(basis(dok, gabarit, doublure(), { warteschlange: () => [{ key: "state:dokumente" }] }));
    expect(a.ausstehend).toBe(true);
    const b = await K.kundenModusSchreiben(basis(dok, gabarit, doublure()));
    expect(b.ausstehend).toBeNull();
  });

  for (const [titel, extra, code] of [
    ["sans identifiant d'événement", { ereignisId: "" }, "ereignis_ohne_kennung"],
    ["un autre hôte", { person: FRIDA }, "kundenmodus_anderer_gastgeber"],
    ["un autre document", { dokumentId: "lnw-anderes" }, "kundenmodus_anderes_dokument"],
    ["sans session", { sitzung: null }, "kundenmodus_anderes_dokument"],
  ]) {
    it(`${titel} : refusé AVANT la porte, qui n'est pas appelée`, async () => {
      const { gabarit, dok } = lnw(LNW_INFRAGO);
      const A = doublure();
      const r = await K.kundenModusSchreiben(basis(dok, gabarit, A, extra));
      expect(r.refus.code).toBe(code);
      expect(A.aufrufe.length, "la porte a été appelée malgré le refus").toBe(0);
    });
  }

  it("une session ouverte sur la zone de la Sakra : refusée avant la porte", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const zSakra = U.zonenVon(gabarit).find((z) => z.id === "sakra");
    const A = doublure();
    const r = await K.kundenModusSchreiben(basis(dok, gabarit, A, { sitzung: sitzungVon(dok, gabarit, BERTA, zSakra) }));
    expect(r.refus.code).toBe("kundenmodus_nur_kundenzone");
    expect(A.aufrufe.length).toBe(0);
  });

  it("wartetAufNetz : trois états distincts", () => {
    expect(K.wartetAufNetz(null, "state:dokumente")).toBeNull();
    expect(K.wartetAufNetz([], "state:dokumente")).toBe(false);
    expect(K.wartetAufNetz([{ key: "t1:state:dokumente" }], "state:dokumente")).toBe(true);
    expect(K.wartetAufNetz([{ key: "state:plan" }], "state:dokumente")).toBe(false);
  });
});

// ============================================================
//  UNITÉ ④ — SIX LANGUES.
// ============================================================
describe("UNITÉ · six langues — aucune phrase du mode client ne reste en allemand", () => {
  const LANGS = ["fr", "en", "tr", "pl", "ro"];
  const quelle = fs.readFileSync(fileURLToPath(new URL("../../components/KundenModus.jsx", import.meta.url)), "utf8");
  // 07.10.2026 · clause 393 : la sortie et le verrou parlent la langue de la
  // Sakra par `ttGeraet` ; le balayage les lit aussi.
  const ausJsx = [...quelle.matchAll(/(?<![A-Za-z_])(?:tt|ttGeraet)\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => m[1]);
  const alle = () => [...new Set([
    ...ausJsx,
    ...["kein_kundenfeld", "kundenmodus_anderes_dokument", "kundenmodus_nur_kundenzone",
      "kundenmodus_anderer_gastgeber", "kundenmodus_schichten_ungelesen", "ereignis_ohne_kennung"].map((c) => O.DOKUMENT_REFUS[c]),
    ...Object.values(K.KUNDENMODUS_AUSGANG_REFUS),
    ...Object.values(K.KUNDEN_ANGABE_LABEL),
    K.KUNDENMODUS_GESTE,
  ])];

  it("le balayage VOIT quelque chose — sinon il rendrait vert sur rien", () => {
    expect(ausJsx.length).toBeGreaterThan(40);
    expect(alle().every((s) => typeof s === "string" && s.length > 0), "un code de refus sans texte").toBe(true);
  });
  for (const l of LANGS) {
    it(`${l} : chaque phrase du mode client est traduite`, () => {
      const ohne = alle().filter((s) => !AUTO[l][s]);
      expect(ohne, `sans ${l} : ${ohne.join(" | ")}`).toEqual([]);
    });
  }
  it("le roumain porte ses diacritiques", () => {
    expect(AUTO.ro["Kundenmodus beenden"]).toBe("Închide modul client");
    expect(AUTO.ro["Vergrößern"]).toBe("Mărește");
  });
});

// ============================================================
//  CHAÎNE — la VRAIE porte, le VRAI storage.js en mémoire.
// ============================================================
function welt({ netzWeg = () => false } = {}) {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        if (netzWeg(key)) throw new TypeError("Failed to fetch");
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
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    dok: (id) => { const r = tisch.get("state:dokumente"); const l = r ? JSON.parse(r.value) : []; return l.find((x) => x.id === id) || null; },
  };
}
async function journalFertig() {
  const { sSeriell } = await import("../storage.js");
  const { EVENTLOG_KEY } = await import("../verlauf.js");
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
}
async function abgelegt(typ = LNW_INFRAGO) {
  const { dokumentAblage, DOKUMENTE_KEY } = await import("../dokument/ablage.js");
  const KM = await import("../dokument/kundenmodus.js");
  const { ausstehendeSchreibungen } = await import("../storage.js");
  const { lnwEntwurf: LE, lnwPerioden: LP } = await import("../lnw.js");
  const { normKunde: NK } = await import("../kunden.js");
  const { gabaritFuerDokument } = await import("../dokument/gabarite.js");
  const kunde = NK({ name: typ === LNW_INFRAGO ? "DB InfraGO AG" : "Beispiel Bahn GmbH", lnwTyp: typ });
  const r = LE({ kunde, periode: LP({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: KOPF });
  const a = await dokumentAblage.entwurfAnlegen({ ...r.entwurf, von: "Frida Muster" });
  expect(a.refus, "la porte range le brouillon").toBeUndefined();
  const gabarit = gabaritFuerDokument(a.dokument);
  const sitzung = KM.kundenModusSitzung({ dokument: a.dokument, zone: KM.kundenZonen(gabarit)[0], person: BERTA, am: JETZT });
  const schreibe = (extra = {}) => KM.kundenModusSchreiben({
    ablage: dokumentAblage, dokumentId: a.dokument.id, gabarit, sitzung, person: BERTA, einsaetze: EINS(),
    bild: STRICH, kundenName: KUNDE_NAME, angaben: { organisation: "Beispiel Bahn GmbH" },
    ereignisId: "kmo-chaine-1", zeit: JETZT,
    warteschlange: ausstehendeSchreibungen, dokumenteKey: DOKUMENTE_KEY, ...extra,
  });
  return { dokumentAblage, dok: a.dokument, gabarit, sitzung, schreibe, KM };
}

// ============================================================
//  CHAÎNE · LES LIGNES ablage.js DU RAPPORT L5 — retirer `.skip` LE JOUR où
//  la fenêtre 1 les pose. Mesuré le 01.10 sur une copie patchée : vert (et
//  k1676, L4, ce banc : 150/150). Tant qu'elles ne sont pas posées, ce bloc
//  est SAUTÉ et le dit : la porte du magasin ne transmet pas `kundenModus`,
//  seule `kundenModusSchreiben` juge le mode, et la trace a pour acteur le
//  compte de la session (le Sakra), le client restant nommé dans `name`.
// ============================================================
describe("CHAÎNE · lignes ablage.js du rapport L5", () => {
  it("la porte du magasin juge le mode, marque le chemin, et la trace nomme le client acteur et le Sakra", async () => {
    const W = welt();
    vi.resetModules();
    const { dok, gabarit, sitzung, schreibe, dokumentAblage } = await abgelegt();
    const direkt = await dokumentAblage.unterschreiben(dok.id, gabarit, {
      zone: "auftraggeber", bild: STRICH, person: FRIDA, kundenName: KUNDE_NAME, einsaetze: EINS(),
      ereignisId: "kmo-x", zeit: JETZT, kundenModus: sitzung,
    });
    expect(direkt.refus.code).toBe("kundenmodus_anderer_gastgeber");
    const r = await schreibe();
    expect(r.refus).toBeUndefined();
    expect(W.dok(dok.id).unterschriften[0].modus).toBe("kundenmodus");
    const k = await dokumentAblage.korrekturAnfordern(dok.id, { von: KUNDE_NAME, art: "papier", grund: "Auf Papier", gabarit, imAuftragVon: "Berta Muster" });
    expect(k.refus).toBeUndefined();
    await journalFertig();
    const log = W.lies("state:eventlog") || [];
    const s = log.find((v) => v.aktion === "ausgangsdokument_unterschrieben");
    expect(s.akteur).toBe(KUNDE_NAME);
    expect(s.rolle).toBe("Kunde");
    expect(s.details).toMatchObject({ imAuftragVon: "Berta Muster", modus: "kundenmodus" });
    const kk = log.find((v) => v.aktion === "ausgangsdokument_korrektur_angefordert");
    expect(kk.akteur).toBe(KUNDE_NAME);
    expect(kk.details.imAuftragVon).toBe("Berta Muster");
  });
});

describe("CHAÎNE · §3.5, §6.2, §6.3 — la vraie porte, sur un monde inventé", () => {
  it("la signature du client se range sous SON nom, le Sakra nommé à côté ; la trace nomme les deux ; rien ne dit « confirmé » à tort", async () => {
    const W = welt();
    vi.resetModules();
    const { dok, schreibe } = await abgelegt();
    const r = await schreibe();
    expect(r.refus).toBeUndefined();
    expect(r.ausstehend, "la clé est partie : la file ne la porte plus").toBe(false);
    const u = W.dok(dok.id).unterschriften;
    expect(u.length).toBe(1);
    expect(u[0]).toMatchObject({
      zone: "auftraggeber", name: KUNDE_NAME, von: "Berta Muster",
      geraet: `${U.GERAET_DES_SAKRA} Berta Muster`, ereignisId: "kmo-chaine-1", zeit: JETZT,
    });
    expect(u[0].angaben).toMatchObject({ organisation: "Beispiel Bahn GmbH" });
    await journalFertig();
    const spur = (W.lies("state:eventlog") || []).find((v) => v.aktion === "ausgangsdokument_unterschrieben");
    expect(spur, "le journal ne porte pas la signature").toBeTruthy();
    expect(spur.details).toMatchObject({ name: KUNDE_NAME, von: "Berta Muster", ereignisId: "kmo-chaine-1" });
    expect(JSON.stringify(spur), "le trait est entré dans le journal").not.toContain("data:image/");
  });

  it("rejoué deux fois (double toucher, réseau) : UNE signature, et le second essai rend le même événement", async () => {
    const W = welt();
    vi.resetModules();
    const { dok, schreibe } = await abgelegt();
    expect((await schreibe()).refus).toBeUndefined();
    const zweite = await schreibe();
    expect(zweite.refus).toBeUndefined();
    expect(zweite.wiederholung).toBe(true);
    expect(W.dok(dok.id).unterschriften.length).toBe(1);
  });

  it("un geste hors du mode (autre hôte, sans identifiant, zone de la Sakra) ne s'écrit PAS", async () => {
    const W = welt();
    vi.resetModules();
    const { dok, gabarit, schreibe, KM } = await abgelegt();
    expect((await schreibe({ person: FRIDA })).refus.code).toBe("kundenmodus_anderer_gastgeber");
    expect((await schreibe({ ereignisId: "" })).refus.code).toBe("ereignis_ohne_kennung");
    const zSakra = U.zonenVon(gabarit).find((z) => z.id === "sakra");
    const fremd = KM.kundenModusSitzung({ dokument: dok, zone: zSakra, person: BERTA, am: JETZT });
    expect((await schreibe({ sitzung: fremd })).refus.code).toBe("kundenmodus_nur_kundenzone");
    expect(W.dok(dok.id).unterschriften.length).toBe(0);
  });

  it("le mode ne peut ouvrir aucun autre document : la session d'un document ne signe pas le voisin", async () => {
    const W = welt();
    vi.resetModules();
    const { dok, schreibe, dokumentAblage, KM } = await abgelegt();
    const { lnwEntwurf: LE, lnwPerioden: LP } = await import("../lnw.js");
    const { normKunde: NK } = await import("../kunden.js");
    const r2 = LE({ kunde: NK({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO }), periode: LP({ von: "2026-10-05", bis: "2026-10-06" })[0], einsaetze: EINS(), kopf: { ...KOPF, anr: "A-MUSTER-L5-2" } });
    const b = await dokumentAblage.entwurfAnlegen({ ...r2.entwurf, von: "Frida Muster" });
    expect(b.refus).toBeUndefined();
    const r = await schreibe({ dokumentId: b.dokument.id });
    expect(r.refus.code).toBe("kundenmodus_anderes_dokument");
    expect(W.dok(b.dokument.id).unterschriften.length).toBe(0);
    expect(W.dok(dok.id).unterschriften.length).toBe(0);
    expect(KM).toBeTruthy();
  });

  it("§8, doctrine B — le réseau refuse l'écriture : la signature attend dans la file avec son heure vraie, et l'écran reçoit « attend »", async () => {
    let weg = false;
    welt({ netzWeg: (key) => weg && String(key).endsWith("state:dokumente") });
    vi.resetModules();
    const { schreibe } = await abgelegt();
    weg = true;
    const r = await schreibe();
    expect(r.refus).toBeUndefined();
    expect(r.ausstehend, "la file porte la clé des documents : rien ne doit dire « gespeichert »").toBe(true);
    const u = r.dokument.unterschriften.find((x) => x.zone === "auftraggeber");
    expect(u.zeit, "l'heure du geste voyage dans la fiche").toBe(JETZT);
  });
});

// ============================================================
//  RENDU — react-dom/server. Un banc de rendu, pas un navigateur.
// ============================================================
describe("RENDU · KundenModus — le document, la zone du client, et rien d'autre", () => {
  const peins = async (props) => {
    const mod = await import("../../components/KundenModus.jsx");
    return renderToStaticMarkup(createElement(mod.default, props));
  };
  const props = (felder = ["organisation"]) => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    return {
      sitzung: sitzungVon(dok, gabarit), dokument: dok, zone: kundenzone(gabarit), felder,
      onAnsehen: () => ({ seiten: [] }), onUnterschreiben: () => ({}), onKorrektur: () => ({}),
      gastgeberPruefen: () => ({ ok: true }), onAbmelden: () => {}, onVerlassen: () => {},
    };
  };

  // 07.10.2026 · CLAUSE 393 — « Allemand d'office » (décision de Wilfrid).
  it("clause 393 : téléphone en turc, le client lit l'allemand ; la sortie reste dans la langue de la Sakra", async () => {
    const I = await import("../../i18n.js");
    I.uebersetzungenEinmischen(AUTO);
    I.setActiveLang("tr");
    try {
      const trName = I.tt("Ihr Name");
      expect(trName, "TÉMOIN : le turc est bien actif sur l'appareil").not.toBe("Ihr Name");
      const html = await peins(props());
      expect(html).toContain('lang="de"');
      expect(html).toContain(">Ihr Name<");
      expect(html).not.toContain(trName);
      expect(html).toContain(">Korrektur anfordern<");
      const mod = await import("../../components/KundenModus.jsx");
      expect(mod.KUNDEN_SPRACHE).toBe("de");
      const aus = renderToStaticMarkup(createElement(mod.KundenModusAusgang, { gastgeber: "Berta Muster" }));
      expect(aus, "la sortie est le geste de la Sakra : sa langue").toContain(I.tt("Kundenmodus beenden"));
      expect(I.tt("Kundenmodus beenden")).not.toBe("Kundenmodus beenden");
    } finally { I.setActiveLang("de"); }
  });

  it("le voile porte le document présenté, l'appareil de l'hôte, le nom en Blockschrift (consigne, décision 31) et les champs du modèle", async () => {
    const html = await peins(props());
    expect(html).toContain('data-anker="kundenmodus"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain(`${U.GERAET_DES_SAKRA} Berta Muster`);
    expect(html).toContain('data-anker="kundenmodus.kundenname"');
    expect(html).toContain('data-anker="kundenmodus.blockschrift-hinweis"');
    expect(html).toContain("Die App prüft die Schreibweise nicht.");
    expect(html).toContain('data-feld="organisation"');
    expect(html).toContain("Firma oder Organisation");
    expect(html).toContain("Musterstadt");
  });

  it("rien d'autre n'est accessible : aucun geste de l'écran du document, aucun autre dossier, aucune cloche", async () => {
    const html = await peins(props());
    expect(html).not.toMatch(/data-anker="dokument\./);
    expect(html).not.toContain("glocke");
    expect(html).not.toContain("zurueck-an-manager");
    const ids = [...html.matchAll(/data-dokument="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids)).toEqual(new Set(["lnw-l5"]));
  });

  it("S38 — sans nom, les trois choix sont grisés ET disent pourquoi", async () => {
    const html = await peins(props());
    for (const a of ["kundenmodus.unterschreiben", "kundenmodus.korrektur", "kundenmodus.papier"]) {
      const b = (html.match(new RegExp(`<button[^>]*data-anker="${a.replace(".", "\\.")}"[^>]*>`)) || [""])[0];
      expect(b, `la balise de ${a}`).not.toBe("");
      expect(b, `${a} est grisé …`).toMatch(/\bdisabled\b/);
      expect(b, "… et son title dit pourquoi").toContain("Zuerst den Namen des Unterzeichners beim Kunden eintragen.");
    }
  });

  it("FWD : aucun champ supplémentaire quand le modèle ne demande que le nom", async () => {
    const html = await peins(props([]));
    expect(html).not.toContain("data-feld=");
  });

  it("le verrou après rechargement : il se monte seulement s'il y a un verrou, et ne sort que par le Sakra", async () => {
    const mod = await import("../../components/KundenModus.jsx");
    expect(renderToStaticMarkup(createElement(mod.KundenModusSperre, { gemerkt: null }))).toBe("");
    const html = renderToStaticMarkup(createElement(mod.KundenModusSperre, {
      gemerkt: { dokumentId: "lnw-l5", gastgeber: "Berta Muster", seit: JETZT },
      gastgeberPruefen: () => ({ ok: true }), onAbmelden: () => {}, onVerlassen: () => {},
    }));
    expect(html).toContain('data-anker="kundenmodus.sperre"');
    expect(html).toContain('data-anker="kundenmodus.passwort"');
    expect(html).toContain('data-anker="kundenmodus.abmelden"');
    const ent = (html.match(/<button[^>]*data-anker="kundenmodus\.entsperren"[^>]*>/) || [""])[0];
    expect(ent).toMatch(/\bdisabled\b/);
    expect(ent).toContain("Zuerst das Passwort des Sakra eintragen.");
  });
});

describe("RENDU · DokumentAnsicht — la zone du client part au mode quand l'hôte l'a câblé", () => {
  const peins = async (extra) => {
    const mod = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    return renderToStaticMarkup(createElement(mod.default, {
      dokument: dok, gabarit, kette: [], darfSchreiben: false, akteur: "Berta Muster", einsaetze: EINS(),
      unterschriftPruefen: (zone, o) => U.darfZoneUnterschreiben(zone, BERTA, dok, EINS(), o),
      onUnterschreiben: () => ({}), ...extra,
    }));
  };
  const zoneLi = (html, id) => (html.match(new RegExp(`<li[^>]*data-zone="${id}"[\\s\\S]*?</li>`)) || [""])[0];

  it("avec le fil : « Bauüberwacher unterschreiben lassen », et plus de pad dans l'écran du document", async () => {
    const li = zoneLi(await peins({ onKundenModus: () => ({}) }), "auftraggeber");
    expect(li).not.toBe("");
    expect(li).toContain('data-anker="dokument.kundenmodus-oeffnen"');
    expect(li).toContain(K.KUNDENMODUS_GESTE);
    expect(li).not.toContain('data-anker="dokument.unterschrift-oeffnen"');
  });

  it("sans le fil (la Disposition) : l'exception d'avant reste", async () => {
    const li = zoneLi(await peins({}), "auftraggeber");
    expect(li).toContain('data-anker="dokument.unterschrift-oeffnen"');
    expect(li).not.toContain('data-anker="dokument.kundenmodus-oeffnen"');
  });

  it("la zone de la Sakra n'est jamais envoyée au mode client", async () => {
    const li = zoneLi(await peins({ onKundenModus: () => ({}) }), "sakra");
    expect(li).not.toBe("");
    expect(li).not.toContain('data-anker="dokument.kundenmodus-oeffnen"');
  });
});

// ============================================================
//  UNITÉ — LA SORTIE DU MODE : la réauthentification de l'hôte, et son secours.
// ============================================================
describe("UNITÉ · §3.5 — quitter le mode exige le Sakra ; chaque refus nomme ce qui reste possible", () => {
  const G = () => import("../kundenmodus-gastgeber.js");
  const auth = (antwort, gesehen = []) => ({
    supabase: {
      auth: {
        async getSession() { return { data: { session: { user: { email: "berta.muster@example.invalid" } } } }; },
        async signInWithPassword(x) { gesehen.push(x); return antwort; },
        async signOut() { throw new Error("signOut ne doit pas être appelé ici"); },
      },
    },
  });

  it("rien tapé, pas de réseau, pas de session : trois refus distincts", async () => {
    const { gastgeberPruefen } = await G();
    expect((await gastgeberPruefen("")).refus.code).toBe("gastgeber_ohne_passwort");
    expect((await gastgeberPruefen("x", { online: false })).refus.code).toBe("gastgeber_ohne_netz");
    expect((await gastgeberPruefen("x", { online: true, laden: () => ({ supabase: null }) })).refus.code).toBe("gastgeber_ohne_anmeldung");
  });

  it("l'adresse vient de la SESSION, jamais d'un champ ; un 400 est un « non », un statut 0 n'en est pas un", async () => {
    const { gastgeberPruefen } = await G();
    const gesehen = [];
    expect((await gastgeberPruefen("geheim", { online: true, laden: () => auth({ data: {} }, gesehen) })).ok).toBe(true);
    expect(gesehen[0]).toEqual({ email: "berta.muster@example.invalid", password: "geheim" });
    expect((await gastgeberPruefen("falsch", { online: true, laden: () => auth({ error: { status: 400 } }) })).refus.code).toBe("gastgeber_nicht_bestaetigt");
    expect((await gastgeberPruefen("x", { online: true, laden: () => auth({ error: { status: 0 } }) })).refus.code).toBe("gastgeber_ohne_netz");
  });

  it("le secours vide la session de CET appareil sans appeler signOut (inventaire ⑬ de la maison)", async () => {
    const { gastgeberAbmelden } = await G();
    const r = await gastgeberAbmelden({ neuLaden: false, laden: () => ({ ...auth({}), sitzungOertlichSchliessen: () => ["sb-x-auth-token"] }) });
    expect(r.ok).toBe(true);
    const ohne = await gastgeberAbmelden({ neuLaden: false, laden: () => ({}) });
    expect(ohne.ok, "rien n'a été vidé : la sortie ne se dit pas réussie").toBe(false);
  });
});

// ============================================================
//  UNITÉ — LE VERROU DE L'APPAREIL (un rechargement ne rend pas le profil).
// ============================================================
describe("UNITÉ · le verrou de l'appareil : posé à l'ouverture, lu par l'hôte au premier rendu, levé par la seule sortie", () => {
  const magasin = () => {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  };
  it("posé, lu, levé — trois états, et `null` quand rien n'est posé", async () => {
    vi.stubGlobal("localStorage", magasin());
    const S = await import("../kundenmodus-sperre.js");
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    expect(S.kundenModusGemerkt()).toBeNull();
    expect(S.kundenModusMerken(sitzungVon(dok, gabarit))).toBe(true);
    expect(S.kundenModusGemerkt()).toEqual({ dokumentId: dok.id, gastgeber: "Berta Muster", seit: JETZT });
    expect(S.kundenModusVergessen()).toBe(true);
    expect(S.kundenModusGemerkt()).toBeNull();
  });
  it("un stockage refusé ne ment pas : `false` à la pose, `null` à la lecture", async () => {
    vi.stubGlobal("localStorage", { getItem() { throw new Error("verweigert"); }, setItem() { throw new Error("verweigert"); }, removeItem() { throw new Error("verweigert"); } });
    const S = await import("../kundenmodus-sperre.js");
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    expect(S.kundenModusMerken(sitzungVon(dok, gabarit))).toBe(false);
    expect(S.kundenModusGemerkt()).toBeNull();
    expect(S.kundenModusVergessen()).toBe(false);
  });
  it("le module que l'hôte charge d'avance n'importe que la clé : il ne tire pas les portes du document au démarrage", () => {
    const src = fs.readFileSync(fileURLToPath(new URL("../kundenmodus-sperre.js", import.meta.url)), "utf8");
    const importe = [...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
    expect(importe).toEqual(["./geraete-schluessel.js"]);
    // Et le mode ré-exporte LE MÊME verrou, pas une copie.
    expect(K.kundenModusGemerkt).toBeTypeOf("function");
  });
});
