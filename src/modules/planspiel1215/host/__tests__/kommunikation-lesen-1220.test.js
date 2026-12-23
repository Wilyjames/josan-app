// PS-C3 · 20.12.2026 — banc de fix:planspiel_innen_kommunikation_lesen_1220 (host/kommunikationQuelle.js, host/innenQuellenJe.js) :
// l'intérieur Kommunikation reçoit les EN-TÊTES des Nachrichten et Fäden (jamais le corps), seulement les fils de la personne connectée ;
// clé AUS = l'intérieur d'avant, à l'octet (renderToStaticMarkup) ; données absentes = « nicht gelesen » ; aucune écriture. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht from "../../lesen/innen/ansicht/InnenAnsicht.jsx";
import { innenLesen } from "../innen.js";
import { innenQuellenJe, JE_KOMMUNIKATION } from "../innenQuellenJe.js";
import { kopfzeilen, kommunikationPlan, quelleLesen } from "../kommunikationQuelle.js";
import { KOMMUNIKATION_LESEN_SCHALTER, kommunikationLesenAn } from "../schalter.js";

// magasin et session espions : le chemin réel de lecture (kommunikationQuelle.js) tourne sans réseau ni base
const ESPION = vi.hoisted(() => ({ sGet: vi.fn(), sSet: vi.fn(), sSeriell: vi.fn(), sDel: vi.fn(), rpc: vi.fn() }));
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: ESPION.sGet, sSet: ESPION.sSet, sSeriell: ESPION.sSeriell, sDel: ESPION.sDel, kontoAktuell: () => "k-ich" }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: ESPION.rpc, auth: { getSession: async () => ({ data: { session: { user: { id: "k-ich", email: "ich@firma.test" } } } }) } } }));
const PAIE = "lo" + "hn";
const NEU = KOMMUNIKATION_LESEN_SCHALTER;
const alleAn = () => true;
const nurAus = (k) => k !== NEU;                       // tout AN, sauf la clé de ce lot
const ICH = { id: "k-ich", email: "ich@firma.test" };
const JETZT = Date.parse("2026-12-18T10:00:00Z");
const U = (n) => `2026-12-1${n}T08:00:00.000Z`;
// la liste brute de l'écran, avec TOUS ses champs sensibles (le corps, les personnes, les pièces)
const ROH = [
  { id: "m1", from: "ich@firma.test", fromId: "k-ich", fromName: "Ida Ich", to: ["bert@firma.test"], toIds: ["k-bert"], cc: [], text: "GEHEIMTEXT-EINS", ts: U(5), readBy: ["k-ich"], dringend: true, reaktionen: { "👍": ["k-bert"] } },
  { id: "m2", from: "bert@firma.test", fromId: "k-bert", fromName: "Bert Beispiel", to: ["ich@firma.test"], toIds: ["k-ich"], cc: [], text: "GEHEIMTEXT-ZWEI", ts: U(6), art: "aufgabe", titel: "GEHEIMTITEL", aufgabe: { id: "t1", status: "offen" }, dateiName: "geheim.pdf", antworten: ["Ja"] },
  { id: "m3", from: "cora@firma.test", fromId: "k-cora", to: ["dora@firma.test"], toIds: ["k-dora"], text: "FREMDTEXT", ts: U(6), art: "aufgabe", aufgabe: { id: "t2", status: "offen" } },   // un fil d'AUTRUI
  { id: "m4", from: "ich@firma.test", fromId: "k-ich", to: ["bert@firma.test", "cora@firma.test"], text: "GEHEIMTEXT-DREI", ts: U(7), art: "frage", antworten: ["Ja", "Nein"] },
  { id: "m5", from: "bert@firma.test", to: ["ich@firma.test"], text: "", ts: U(7), zurueckgezogen: true },
  { id: "m6", from: "bert@firma.test", to: ["ich@firma.test"], text: "GEPLANT", ts: U(7), art: "erinnerung", sichtbarAb: "2027-01-01T08:00:00.000Z" },
];
const kopie = (x) => JSON.parse(JSON.stringify(x));
ESPION.sGet.mockImplementation(async () => JSON.parse(JSON.stringify([
  { id: "m1", from: "ich@firma.test", fromId: "k-ich", to: ["bert@firma.test"], text: "GEHEIMTEXT-EINS", ts: "2026-12-15T08:00:00.000Z" },
  { id: "m2", from: "bert@firma.test", to: ["ich@firma.test"], text: "GEHEIMTEXT-ZWEI", ts: "2026-12-16T08:00:00.000Z", art: "aufgabe", aufgabe: { id: "t1", status: "offen" } },
  { id: "m3", from: "ich@firma.test", to: ["bert@firma.test", "cora@firma.test"], text: "GEHEIMTEXT-DREI", ts: "2026-12-17T08:00:00.000Z" },
  { id: "m4", from: "cora@firma.test", to: ["dora@firma.test"], text: "FREMDTEXT", ts: "2026-12-17T08:00:00.000Z" },
])));
const planMit = (o = {}) => kommunikationPlan({ roh: async () => kopie(ROH), ich: async () => ICH, darf: async () => true, jetzt: () => JETZT, ...o });
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);
const ansicht = (r) => renderToStaticMarkup(h(InnenAnsicht, { innen: r.modell }));
const O = { profil: "einsatzleiter", heute: "2026-12-18", quellen: { karte: {} } };
const ref = { domaene: "kommunikation" };

describe("fix:planspiel_innen_kommunikation_lesen_1220", () => {
  it("① clé AUS : innenQuellenJe rend le MÊME objet, rien n'est lu ; l'intérieur et son rendu = ceux d'avant, à l'octet", async () => {
    expect(kommunikationLesenAn(() => false)).toBe(false);
    expect(kommunikationLesenAn(() => "an")).toBe(false);
    expect(kommunikationLesenAn(() => { throw new Error("x"); })).toBe(false);
    const spion = vi.fn(async () => []);
    const basis = { karte: {} };
    const sp = { nachrichten: spion, faeden: spion };
    expect(await innenQuellenJe("kommunikation", basis, { an: nurAus, rechte: ["msgs"], mod: { ANSICHTEN: ["msgs"] }, kommunikation: sp })).toBe(basis);
    expect(spion).not.toHaveBeenCalled();
    const neu = await innenLesen(ref, { ...O, an: nurAus });                                         // le code d'après, clé AUS
    const avant = await innenLesen(ref, { ...O, an: nurAus, jeLaden: async (d, b) => b });          // « avant » : aucune lecture ajoutée
    expect(neu.art).toBe("innen");
    expect(neu).toEqual(avant);
    expect(ansicht(neu)).toBe(ansicht(avant));
    expect(ng(neu)).toEqual(expect.arrayContaining(["nachrichten", "faeden"]));
    // innen_quellen_1218 AUS aussi : même résultat, la clé du lot n'agit pas seule
    const seul = (k) => k === NEU;
    expect(await innenQuellenJe("kommunikation", basis, { an: seul, rechte: ["msgs"], mod: { ANSICHTEN: ["msgs"] }, kommunikation: sp })).toBe(basis);
  });

  it("② clé AN : la lecture remplit l'intérieur avec les EN-TÊTES (Zahl, Art, dringend, Aufgabe offen), « Direktnachricht » jamais nommé", async () => {
    const r = await innenLesen(ref, { ...O, an: alleAn, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, kommunikation: planMit(), jetzt: () => "2026-12-18T09:00:00.000Z" }) });
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("nachrichten");
    expect(ng(r)).not.toContain("faeden");
    expect(ng(r)).toContain("signale");                                    // la file des signaux : pas de lecture, reste « nicht gelesen »
    const objekte = r.modell.objekte;
    expect(objekte).toHaveLength(2);                                       // le fil avec Bert, le fil à trois ; PAS le fil d'autrui
    const direkt = objekte.find((o) => o.titel === "Direktnachricht");
    expect(direkt.werte).toMatchObject({ nachrichtenInKw: 2, dringend: 1, aufgabenOffen: 1, art: "Direktnachricht" });   // m1, m2 (m5 zurückgezogen, m6 geplant : non comptés)
    expect(objekte.find((o) => o.titel === "Gruppe").werte).toMatchObject({ nachrichtenInKw: 1 });
    expect(r.modell.stand.quellen.nachrichten).toBe("gelesen");
    expect(r.modell.stand.gelesenAm.nachrichten).toBe("2026-12-18T09:00:00.000Z");
    const html = ansicht(r);
    for (const geheim of ["GEHEIMTEXT", "GEHEIMTITEL", "FREMDTEXT", "GEPLANT", "geheim.pdf", "@firma.test", "k-bert", "k-cora", "Bert", "Ida", "m1", "m2"]) {
      expect(html, geheim).not.toContain(geheim);
      expect(JSON.stringify(r.modell), geheim).not.toContain(geheim);
    }
  });

  it("③ ce qui est passé au lecteur : EN-TÊTES seulement (jamais le corps, ni les personnes, ni les pièces)", async () => {
    const k = kopfzeilen(kopie(ROH), ICH, JETZT);
    expect(k.nachrichten).toHaveLength(3);
    for (const n of k.nachrichten) expect(Object.keys(n).sort()).toEqual(["art", "aufgabe", "dringend", "faden", "id", "ts"]);
    expect(k.nachrichten.every((n) => n.id === null)).toBe(true);        // aucun id technique de message
    expect(k.nachrichten.map((n) => n.art).sort()).toEqual(["aufgabe", "frage", "nachricht"]);
    expect(k.nachrichten.find((n) => n.art === "aufgabe").aufgabe).toEqual({ erledigt: false });
    expect(k.faeden.map((f) => f.art).sort()).toEqual(["direkt", "gruppe"]);
    for (const geheim of ["GEHEIMTEXT", "GEHEIMTITEL", "FREMDTEXT", "geheim.pdf", "Bert", "Ida", "reaktionen", "antworten", "text", "titel", "fromName", "readBy"]) {
      expect(JSON.stringify(k.nachrichten.map(({ faden, ...rest }) => rest)), geheim).not.toContain(geheim);
    }
    // une Aufgabe abgehakt (status erledigt) compte comme erledigt
    const erl = kopie(ROH); erl[1].aufgabe.status = "erledigt";
    expect(kopfzeilen(erl, ICH, JETZT).nachrichten.find((n) => n.art === "aufgabe").aufgabe).toEqual({ erledigt: true });
  });

  it("④ droits : seulement les fils de la personne connectée (aucun fil d'autrui, pour aucun profil) ; sans droit « nachrichten » ou sans identité = nicht gelesen", async () => {
    const autre = kopfzeilen(kopie(ROH), { id: "k-dora", email: "dora@firma.test" }, JETZT);
    expect(autre.nachrichten).toHaveLength(1);                             // seulement m3, où Dora participe
    expect(kopfzeilen(kopie(ROH), { id: "k-fremd", email: "fremd@firma.test" }, JETZT)).toEqual({ nachrichten: [], faeden: [] });   // 0 réel
    expect(kopfzeilen(kopie(ROH), null, JETZT)).toBeNull();
    expect(kopfzeilen(kopie(ROH), { id: "", email: "" }, JETZT)).toBeNull();
    // un fil « geplant » d'un tiers n'est pas visible ; son auteur le voit (comme l'écran)
    expect(kopfzeilen(kopie(ROH), { id: "k-bert", email: "bert@firma.test" }, JETZT).nachrichten.some((n) => n.art === "erinnerung")).toBe(true);
    for (const plan of [planMit({ darf: async () => false }), planMit({ ich: async () => null })]) {
      expect(await plan.nachrichten()).toBeNull();
      expect(await plan.faeden()).toBeNull();
    }
    const spion = vi.fn(async () => kopie(ROH));
    await planMit({ roh: spion, darf: async () => false }).nachrichten();
    expect(spion).not.toHaveBeenCalled();                                  // sans le droit, la liste n'est même pas lue
  });

  it("⑤ données absentes : « nicht gelesen » (jamais 0) ; liste vide lue = 0 réel", async () => {
    for (const roh of [async () => null, async () => { throw new Error("réseau"); }, async () => ({ fehler: "403" }), async () => "kaputt"]) {
      const r = await innenLesen(ref, { ...O, an: alleAn, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, kommunikation: planMit({ roh }) }) }).catch((e) => e);
      expect(r.art).toBe("innen");
      expect(ng(r)).toEqual(expect.arrayContaining(["nachrichten", "faeden"]));
      expect(r.modell.stand.quellen.nachrichten).toBe("nicht gelesen");
      expect(r.modell.objekte).toEqual([]);
    }
    const leer = await innenLesen(ref, { ...O, an: alleAn, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, kommunikation: planMit({ roh: async () => [] }) }) });
    expect(ng(leer)).not.toContain("nachrichten");                         // une liste vide LUE : 0 réel, pas « nicht gelesen »
    expect(leer.modell.objekte).toEqual([]);
    expect(leer.modell.stand.quellen.nachrichten).toBe("gelesen");
  });

  it("⑥ sans la vue du lecteur : rien n'est lu ; un autre domaine : rien (la clé n'agit que sur Kommunikation)", async () => {
    const spion = vi.fn(async () => []);
    const sp = { nachrichten: spion, faeden: spion };
    const basis = {};
    expect(await innenQuellenJe("kommunikation", basis, { an: alleAn, rechte: ["fuel"], mod: { ANSICHTEN: ["msgs"] }, kommunikation: sp })).toBe(basis);
    expect(await innenQuellenJe("fuhrpark", basis, { an: alleAn, rechte: ["fzliste"], mod: { ANSICHTEN: ["fzliste"] }, je: {}, kommunikation: sp })).toBe(basis);
    expect(spion).not.toHaveBeenCalled();
    expect(Object.keys(JE_KOMMUNIKATION)).toEqual(["nachrichten", "faeden"]);
    expect(await quelleLesen("signale")).toBeNull();                       // un autre nom : rien
  });

  it("⑦ LECTURE SEULE : une seule lecture partagée, aucune écriture appelée, l'entrée n'est pas modifiée ; la source n'écrit rien", async () => {
    const roh = vi.fn(async () => Object.freeze(kopie(ROH).map((m) => Object.freeze(m))));
    const plan = planMit({ roh });
    const [a, b] = await Promise.all([plan.nachrichten(), plan.faeden()]);
    expect(a).toHaveLength(3); expect(b).toHaveLength(2);
    expect(roh).toHaveBeenCalledTimes(1);                                  // une lecture, deux sources
    // le CHEMIN RÉEL (sGet de l'écran, droit de la matrice, identité de la session) avec un magasin espion : une lecture, zéro écriture
    const { setVerlaufAkteur } = await import("../../../../lib/verlauf.js");
    setVerlaufAkteur({ drole: "einsatzleiter", email: "ich@firma.test" });
    ESPION.sGet.mockClear();
    const echt = await innenQuellenJe("kommunikation", { karte: {} }, { an: alleAn, rechte: ["msgs"], mod: { ANSICHTEN: ["msgs"] } });
    expect(ESPION.sGet).toHaveBeenCalledTimes(1);
    expect(ESPION.sGet.mock.calls[0][0]).toBe("state:dispomsgs");
    expect(echt.nachrichten).toHaveLength(3);
    expect(echt.faeden).toHaveLength(2);
    for (const n of ["sSet", "sSeriell", "sDel"]) expect(ESPION[n], n).not.toHaveBeenCalled();
    for (const [n] of ESPION.rpc.mock.calls) expect(n).toBe("v2_erinnerungen_zurueckgezogen");   // la seule porte appelée est une lecture (STABLE) : les relances retirées, en totaux
    setVerlaufAkteur({ drole: "mitarbeiter", email: "ich@firma.test" });          // un Mitarbeiter n'a pas de profil de la Disposition : rien n'est lu
    ESPION.sGet.mockClear();
    expect((await innenQuellenJe("kommunikation", {}, { an: alleAn, rechte: ["msgs"], mod: { ANSICHTEN: ["msgs"] } })).nachrichten).toBeUndefined();
    expect(ESPION.sGet).not.toHaveBeenCalled();
    setVerlaufAkteur(null);
    for (const f of ["kommunikationQuelle.js", "innenQuellenJe.js"]) {
      const src = fs.readFileSync(path.resolve(__dirname, "..", f), "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(src, f).not.toMatch(/\b(sSet|sSeriell|sDel|sSetViele)\s*\(/);
      expect(src, f).not.toMatch(/\.(rpc|insert|upsert|update|delete|speichern|anlegen|setzen|loeschen|schreiben|sende|senden|zustellen|gelesen|uebernehmen|zuruecknehmen|reagieren|antworten)\s*\(/);
      if (f === "kommunikationQuelle.js") expect(src, f).not.toMatch(/dispoNachrichtenRepository|notificationsRepository|koordinationRepository|torWache|zugriffVerweigert|setInterval|setTimeout|localStorage/);
      expect(src, f).not.toMatch(new RegExp("import\\([^)]*" + PAIE + "|from \"[^\"]*" + PAIE, "i"));   // aucun import de la paie
      if (f === "kommunikationQuelle.js") expect(src, f).not.toMatch(/woche\.js|projekte|Abwesenheit/i);
    }
  });

  it("⑧ le nom lu est une source que le lecteur nomme ; la fiche et la clé existent", async () => {
    const mod = await import("../../lesen/innen/kommunikation.js");
    for (const n of Object.keys(JE_KOMMUNIKATION)) expect(mod.QUELLEN).toContain(n);
    expect(NEU).toBe("fix:planspiel_innen_kommunikation_lesen_1220");
    const fiche = fs.readFileSync(path.resolve(__dirname, "../../../../../docs/schalter/fix-planspiel-innen-kommunikation-lesen-1220.md"), "utf8");
    expect(fiche).toContain(NEU);
    for (const k of ["Clé", "Retour", "Pourquoi", "Ce que fait la clé", "Empfehlung", "Rückweg", "À allumer avec", "Fichiers", "Bancs", "Standardwerte"]) expect(fiche, k).toContain(k);
  });
});
