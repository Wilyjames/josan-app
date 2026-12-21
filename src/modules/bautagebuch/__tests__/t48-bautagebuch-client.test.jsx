// ============================================================
//  T48 · BAUTAGEBUCH DE CHANTIER — le client (sans navigateur : vitest, rendu statique, client RPC
//  du banc). Rouge sans le correctif (module absent), vert avec.
//   ① AUS : Heute et Dokumentation inchangés — le bouton et l'écran du bureau ne rendent rien,
//     le livre de l'Einsatzleitung est identique à celui d'aujourd'hui, le lecteur ne requête pas
//   ② saisie HORS LIGNE puis envoi à la reconnexion (modèle K1-OFFLINE : la photo n'attend pas)
//   ③ un refus du serveur au rejeu n'est pas avalé : « abgelehnt », avec son motif
//   ④ une Behinderung fait partir 1 Meldung à l'Einsatzleitung, pas deux au rejeu
//   ⑤ un élément non libéré est absent du PDF client ; le libéré y est ; l'interne porte tout
//   ⑥ les mots de l'écran sont ceux du serveur
//  (« un autre Sakra ne lit pas cette Baustelle » : t48-bautagebuch-pglite ③, au serveur.)
//  Données inventées.
// ============================================================
import "../../../__tests__/_ln-abgleich-aus.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { periodeSpanne, abteilungVon } from "../../dokumentation/logic.js";
import { buchZuDokument } from "../../dokumentation/buch.js";
import { schwellen } from "../../dokumentation/regeln.js";
import { bautagebuch } from "../../dokumentation/buecher/einsatzleitung.js";

const TUNNEL = () => new TypeError("Failed to fetch");
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
/** Le client RPC du banc : `netz=false` → la requête ne part pas (TypeError), comme dans un Funkloch. */
function bancClient() {
  const c = { netz: true, rufe: [], antwort: null, fehler: null };
  c.rpc = async (name, args) => {
    c.rufe.push({ name, args });
    if (!c.netz) throw TUNNEL();
    if (c.fehler) return { data: null, error: c.fehler };
    return { data: typeof c.antwort === "function" ? c.antwort(name, args) : c.antwort, error: null };
  };
  return c;
}

const SCHICHT = { weekTag: "KW46-T48", block: 0, tag: 2, baustelle: "Bahnhof Probe", binSakra: true, funktion: "SAKRA",
  team: [{ name: "Ben Bauer", funktion: "BUE" }], dd: new Date(2026, 10, 11) };
const EINTRAG = {
  wetter: "Regen", temperatur: 7.5, leistung: "Gleis 4 km 12,3–12,8 gestopft",
  behinderungen: [{ id: "b1", art: "zug_verspaetet", text: "Bauzug 40 min später" }],
  maengel: [{ id: "m1", text: "Schwelle 12,41 gerissen" }],
  fotos: [], personal: [{ name: "Anna Arndt", funktion: "SAKRA" }],
};
const serverAntwort = (neue) => ({ id: "00000000-0000-4000-8000-000000004801", baustelle: "Bahnhof Probe", tag: "2026-11-11", ...EINTRAG, neue_behinderungen: neue });

let R, N, client;
beforeEach(async () => {
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.resetModules();
  R = await import("../repository.js");
  N = await import("../../notifications/repository.js");
  client = bancClient();
  R._bancClientSetzen(client);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("T48 · Bautagebuch, le client", () => {
  it("① AUS : bouton et écran du bureau absents ; le lecteur ne requête pas ; le livre est celui d'aujourd'hui", async () => {
    const { default: Knopf } = await import("../components/BautagebuchKnopf.jsx");
    const { default: Buero } = await import("../components/BautagebuchBuero.jsx");
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} />), "schalter absent = AUS").toBe("");
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} an={false} />)).toBe("");
    expect(renderToStaticMarkup(<Buero spanne={{ von: "2026-11-11", bis: "2026-11-11" }} />)).toBe("");
    expect(await R.eintraegeFuerDoku({ von: "2026-11-11", bis: "2026-11-11" })).toEqual([]);
    expect(client.rufe, "AUS : aucune requête").toEqual([]);
    const ohne = bautagebuch(welt(), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    const leer = bautagebuch({ ...welt(), bautagebuchEintraege: [] }, { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    expect(JSON.stringify(leer.buch)).toBe(JSON.stringify(ohne.buch));
    // EIN : le Sakra voit le bouton ; un MA simple et la vue viewAs non
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} />)).toContain("Bautagebuch");
    expect(renderToStaticMarkup(<Knopf schicht={{ ...SCHICHT, binSakra: false }} an={true} />)).toBe("");
    expect(renderToStaticMarkup(<Knopf schicht={SCHICHT} an={true} nurLesen />)).toBe("");
  });

  it("② hors ligne : l'entrée reste sur l'appareil, puis part à la reconnexion — une seule fois", async () => {
    client.netz = false;
    const r = await R.bautagebuchRepository.speichern({ id: "id-1", ...SCHICHT, eintrag: EINTRAG });
    expect(r).toEqual({ gespeichert: false, wartet: true });
    expect(R.ausstehend().map((x) => [x.weekTag, x.block, x.tag, x.eintrag.leistung])).toEqual([["KW46-T48", 0, 2, EINTRAG.leistung]]);
    // une seconde saisie hors ligne du même jour remplace la première (le dernier état part)
    await R.bautagebuchRepository.speichern({ id: "id-1", ...SCHICHT, eintrag: { ...EINTRAG, leistung: "bis km 12,9" } });
    expect(R.ausstehend().length).toBe(1);
    expect(R.ausstehend()[0].eintrag.leistung).toBe("bis km 12,9");
    // le réseau revient
    client.netz = true; client.rufe = []; client.antwort = serverAntwort([]);
    const s = await R.bautagebuchRepository.ausstehendeSenden();
    expect(s).toEqual({ gesendet: 1, abgelehnt: 0, offen: 0 });
    expect(client.rufe.map((x) => x.name)).toEqual(["bautagebuch_schreiben"]);
    expect(client.rufe[0].args).toMatchObject({ p_id: "id-1", p_week: "KW46-T48", p_bi: 0, p_d: 2 });
    expect(client.rufe[0].args.p_eintrag.leistung).toBe("bis km 12,9");
    expect(R.ausstehend()).toEqual([]);
    expect((await R.bautagebuchRepository.ausstehendeSenden()).gesendet, "rien à renvoyer").toBe(0);
  });

  it("② bis la photo sans réseau n'attend pas en file (n°416) : « Fotos nachreichen »", async () => {
    const S = await import("../../../lib/storage.js");
    const L = await import("../logic.js");
    S.setDemo(false);
    vi.stubGlobal("window", { storage: { async get() { throw TUNNEL(); }, async set() { throw TUNNEL(); }, sitzungBeenden() {}, subscribe() { return () => {}; } } });
    const F = await import("../../../lib/files.js");
    const an = await F.anhangOderOhneNetz("bautagebuch-x", { name: "km12.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA" });
    expect(an).toEqual({ gespeichert: false, ohneNetz: true });
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual([]);
    expect(L.FOTOS_NACHREICHEN_TEXT).toMatch(/nachreichen/);
  });

  it("③ un refus du serveur au rejeu n'est pas avalé : « abgelehnt », avec son motif", async () => {
    client.netz = false;
    await R.bautagebuchRepository.speichern({ id: "id-2", ...SCHICHT, eintrag: EINTRAG });
    client.netz = true;
    client.fehler = { code: "42501", message: "Keine Berechtigung — das Bautagebuch schreibt der Sakra dieser Schicht oder die Einsatzleitung" };
    const s = await R.bautagebuchRepository.ausstehendeSenden();
    expect(s).toEqual({ gesendet: 0, abgelehnt: 1, offen: 0 });
    expect(R.abgelehnt()).toEqual([expect.objectContaining({ schluessel: "KW46-T48|0|2", grund: expect.stringMatching(/Sakra dieser Schicht/) })]);
    R.abgelehntVerstanden("KW46-T48|0|2");
    expect(R.abgelehnt()).toEqual([]);
  });

  it("④ une Behinderung fait partir 1 Meldung à l'Einsatzleitung, pas deux au rejeu", async () => {
    const sende = vi.spyOn(N.notificationsRepository, "sende").mockResolvedValue({});
    client.antwort = serverAntwort([EINTRAG.behinderungen[0]]);
    await R.bautagebuchRepository.speichern({ id: "id-3", ...SCHICHT, eintrag: EINTRAG });
    expect(sende).toHaveBeenCalledTimes(1);
    expect(sende.mock.calls[0][0]).toMatchObject({ id: "bautagebuch-behinderung:00000000-0000-4000-8000-000000004801:b1",
      an: "dispo:einsatzleiter", titel: "Behinderung: Zug verspätet", text: "Bahnhof Probe · 11.11.2026 · Bauzug 40 min später" });
    client.antwort = serverAntwort([]);   // le serveur ne la dit plus nouvelle
    await R.bautagebuchRepository.speichern({ id: "id-3", ...SCHICHT, eintrag: EINTRAG });
    expect(sende).toHaveBeenCalledTimes(1);
  });

  it("⑤ un élément non libéré est absent du PDF client ; le libéré y est ; l'interne porte tout", () => {
    const eintrag = {
      id: "e1", baustelle: "Kaiserslautern Hbf", tag: T, wetter: "Regen", temperatur: 7.5, leistung: "INTERN Leistung km 12",
      behinderungen: [{ id: "b1", art: "zug_verspaetet", text: "FREI Bauzug später" }, { id: "b2", art: "material_fehlt", text: "INTERN Schotter fehlt" }],
      maengel: [{ id: "m1", text: "INTERN Schwelle gerissen" }],
      fotos: [{ id: "f1", datei: "bt-f1", name: "FREI-km12.jpg" }, { id: "f2", datei: "bt-f2", name: "INTERN-km13.jpg" }],
      personal: [{ name: "INTERN Anna Arndt", funktion: "SAKRA" }],
      freigaben: ["behinderung:b1", "foto:f1"],
    };
    const w = { ...welt(), bautagebuchEintraege: [eintrag] };
    const k = bautagebuch(w, { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    const dok = JSON.stringify(buchZuDokument(k.buch, { abteilung: abteilungVon("einsatzleitung"), spanne: TAG, optionen: { variante: "kunde" } }));
    expect(dok).toContain("FREI Bauzug später");
    expect(dok).toContain("FREI-km12.jpg");
    expect(dok).not.toMatch(/INTERN/);
    expect(dok).not.toContain("Regen");
    expect(k.buch.bautagebuchFotos.map((a) => a.dateiId), "seule la photo libérée part dans les images du client").toEqual(["bt-f1"]);
    // rien de libéré : la journée n'apparaît pas chez le client
    const nichts = bautagebuch({ ...welt(), bautagebuchEintraege: [{ ...eintrag, freigaben: [] }] }, { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    expect(JSON.stringify(nichts.buch)).not.toContain("Bautagebuch der Baustelle");
    // l'interne porte tout, et ne met pas les photos du Bautagebuch dans buch.anlagen (que le client reçoit en images)
    const i = bautagebuch(w, { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    const it = JSON.stringify(i.buch);
    for (const t of ["INTERN Leistung km 12", "INTERN Schotter fehlt", "INTERN Schwelle gerissen", "INTERN-km13.jpg", "INTERN Anna Arndt", "Regen, 7,5 °C"]) expect(it).toContain(t);
    expect(i.buch.anlagen.some((a) => String(a.dateiId).startsWith("bt-")), "pas par buch.anlagen").toBe(false);
  });

  it("⑥ les mots de l'écran sont ceux du serveur", async () => {
    const L = await import("../logic.js");
    const { readFileSync } = await import("node:fs");
    const sql = readFileSync(new URL("../../../../supabase/migrations/20261113432760_t48_bautagebuch_eintrag.sql", import.meta.url), "utf8");
    const faelle = [{ wetter: "Hagel" }, { temperatur: 99 }, { behinderungen: [{ id: "x", art: "sonstiges", text: " " }] },
      { maengel: [{ id: "x", text: "" }] }, { personal: [{ name: "" }] }, { maengel: [{ id: "x", text: "a" }, { id: "x", text: "b" }] }];
    for (const f of faelle) {
      const m = L.eintragFehler(f);
      expect(m, JSON.stringify(f)).not.toBe("");
      expect(sql, m).toContain(m);
    }
    expect(L.eintragFehler(EINTRAG)).toBe("");
    for (const w of L.WETTER) expect(sql).toContain(`'${w}'`);
    for (const a of L.BEHINDERUNG_ARTEN) expect(sql).toContain(`'${a.k}'`);
    expect(L.personalAusSchicht(SCHICHT, { name: "Anna Arndt" })).toEqual([{ name: "Anna Arndt", funktion: "SAKRA" }, { name: "Ben Bauer", funktion: "BUE" }]);
  });
});

// ---- la semaine du livre (forme de buecher.test.js) ----
function mkPers() { return { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; }
function woche() {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = "Kaiserslautern Hbf";
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", ln: "", re: "" };
  b.pers = [mkPers()];
  b.pers[0].perDay[4] = { funktion: "SAKRA", gemeldet: "Anna Arndt", abgerechnet: "Anna Arndt", auto: "" };
  return { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}
const T = "2026-09-11";
const TAG = periodeSpanne({ art: "tag", datum: T });
const JETZT = new Date(2026, 8, 25, 12);
function welt() {
  return { weeks: [woche()], conf2: {}, durch: {}, ist: {}, lnState: {}, fotos: {}, stellungnahmen: [], tausch: [], materialStore: { bewegungen: [] },
    fuelreq: { anfragen: [] }, tbZuordnung: {}, fahrten: [], chats: {}, verlauf: [] };
}
