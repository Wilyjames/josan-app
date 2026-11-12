// ============================================================
//  10.11.2026 · TEAM CONFORT 1 — le client des listes sans photos (chat/bilderSchlank.js).
//  le propriétaire : « Photos de groupe : … la liste les renvoie toutes à chaque rafraîchissement. »
//  ORDRE « lecteur tolérant → écrivain » : le code est en prod AVANT la migration
//  20261110111000. Le banc joue donc LES DEUX ÉTATS du serveur, par les vrais chemins
//  (gruppenServer.meine, dispoGruppeRepository.lesen, alleProfilRepository.lesen) :
//   ÉTAT A — migration absente : PostgREST répond PGRST202 aux fonctions « schlank » ;
//            le client rend EXACTEMENT ce qu'il rendait, et ne redemande pas avant 10 min ;
//   ÉTAT B — migration posée : la liste arrive sans photos ; le client rend LA MÊME FORME
//            (bild rempli), demande les photos UNE fois, ensemble, puis plus jamais tant
//            que l'empreinte ne change pas ; une photo changée = une seule photo relue.
//  Et la mesure : octets reçus par rafraîchissement, avant / après. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ rufe: [], antwort: () => ({ data: null, error: null }) }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { srv.rufe.push([name, args]); return srv.antwort(name, args); } } }));

import { _gruppenRpc } from "../gruppen.js";
import { alleProfilRepository } from "../alleProfil.js";
import { dispoGruppeRepository } from "../../dispoteam/gruppe.js";
import { _bilderZuruecksetzen, schlankRufen, funktionFehlt, bilderEinsetzen, gruppenMeineSchlank, BILDER_LS, BILDER_MAX, SCHLANK_WIEDER_MS } from "../bilderSchlank.js"; import { _gruppeSeitZuruecksetzen } from "../gruppeSeit.js";

const N = 20;
const foto = (i) => "data:image/jpeg;base64," + String(i).padStart(4, "0") + "A".repeat(28_000);
const v = (i) => "v" + String(i).padStart(31, "0");
const ICH = { email: "tom.leiter@t2k.test", id: "u-1", name: "Tom Leiter" };
const octets = (o) => new TextEncoder().encode(JSON.stringify(o)).length;

// Le serveur inventé : N groupes avec photo, un sans ; le groupe Dispo et « Alle » avec photo.
function welt() {
  const w = { fotos: {}, dispo: 901, alle: 902, migration: false };
  for (let i = 0; i < N; i++) w.fotos["g" + i] = i;
  const gruppe = (id, schlank) => ({ id, name: "Gruppe " + id, typ: "allgemein", verwalter: false, mitglieder: 3,
    letzte: { text: "Bis morgen", am: "2026-11-10T08:00:00Z", wer: "Kollege", mein: false }, ungelesen: 0, dringend_ungelesen: 0, offen: 0,
    ...(schlank ? { bild_v: w.fotos[id] == null ? null : v(w.fotos[id]) } : { bild: w.fotos[id] == null ? null : foto(w.fotos[id]) }) });
  const meine = (schlank) => ({ darf_anlegen: true, gruppen: [...Object.keys(w.fotos), "ohne"].map((id) => gruppe(id, schlank)) });
  const dispo = (schlank) => ({ nachrichten: [], vermerke: [], reaktionen: [], mitglieder: [{ id: "u-1", email: ICH.email, name: "Tom Leiter", drole: "teamleiter" }], stumm: false,
    gruppe: { name: "Ganzes Team", beschreibung: null, darf_verwalten: true, ...(schlank ? { bild_v: v(w.dispo) } : { bild: foto(w.dispo) }) } });
  const alle = (schlank) => ({ name: "Alle Mitarbeiter", beschreibung: null, darf_verwalten: false, ...(schlank ? { bild_v: v(w.alle) } : { bild: foto(w.alle) }) });
  const fehlt = (name) => ({ data: null, error: { code: "PGRST202", message: "Could not find the function public." + name + " in the schema cache" } });
  srv.antwort = (name, args) => {
    if (name === "team_gruppen_meine") return { data: meine(false), error: null };
    if (name === "dispo_gruppe_lesen") return { data: dispo(false), error: null };
    if (name === "alle_kanal_profil_lesen") return { data: alle(false), error: null };
    if (!w.migration) return fehlt(name);
    if (name === "team_gruppen_meine_schlank") return { data: meine(true), error: null };
    if (name === "dispo_gruppe_lesen_schlank") return { data: dispo(true), error: null };
    if (name === "alle_kanal_profil_lesen_schlank") return { data: alle(true), error: null };
    if (name === "team_bilder_lesen") {
      const aus = {};
      for (const id of args.p_gruppen || []) if (w.fotos[id] != null) aus["g:" + id] = { v: v(w.fotos[id]), bild: foto(w.fotos[id]) };
      if (args.p_dispo) aus.dispo = { v: v(w.dispo), bild: foto(w.dispo) };
      if (args.p_alle) aus.alle = { v: v(w.alle), bild: foto(w.alle) };
      return { data: aus, error: null };
    }
    return fehlt(name);
  };
  return { w, meine, dispo, alle };
}
const namen = () => srv.rufe.map((r) => r[0]);
const empfangen = () => srv.rufe.reduce((s, [name, args]) => s + octets(srv.antwort(name, args).data), 0);
let lagerInhalt;
beforeEach(() => {
  lagerInhalt = new Map();
  globalThis.localStorage = { getItem: (k) => (lagerInhalt.has(k) ? lagerInhalt.get(k) : null), setItem: (k, x) => { lagerInhalt.set(k, String(x)); }, removeItem: (k) => { lagerInhalt.delete(k); } };
  _bilderZuruecksetzen(); _gruppeSeitZuruecksetzen(); srv.rufe.length = 0;
});

describe("ÉTAT A — la migration n'est pas posée : exactement comme avant", () => {
  it("la liste des groupes : la réponse d'origine, telle quelle, photos comprises", async () => {
    const { meine } = welt();
    expect(await _gruppenRpc.meine()).toEqual(meine(false));
    expect(namen()).toEqual(["team_gruppen_meine_schlank", "team_gruppen_meine"]);
  });
  it("le groupe Dispo et « Alle Mitarbeiter » : nom et photo comme avant", async () => {
    welt();
    const g = await dispoGruppeRepository.lesen(ICH, {});
    expect(g.profil).toMatchObject({ name: "Ganzes Team", bild: foto(901), darfVerwalten: true, vomServer: true });
    expect(await alleProfilRepository.lesen()).toMatchObject({ name: "Alle Mitarbeiter", bild: foto(902), vomServer: true });
    expect(namen()).toEqual(["dispo_gruppe_seit_lesen", "dispo_gruppe_lesen_schlank", "dispo_gruppe_lesen", "alle_kanal_profil_lesen_schlank", "alle_kanal_profil_lesen"]);   // SERVEUR RAPIDE (20261110110900) : la lecture « depuis » d'abord, absente elle aussi
    expect(namen()).not.toContain("team_bilder_lesen");
  });
  it("« la fonction manque » se retient : les rafraîchissements suivants n'essaient plus, puis réessaient après 10 minutes", async () => {
    const { w, meine } = welt();
    await _gruppenRpc.meine(); await _gruppenRpc.meine(); await _gruppenRpc.meine();
    expect(namen()).toEqual(["team_gruppen_meine_schlank", "team_gruppen_meine", "team_gruppen_meine", "team_gruppen_meine"]);
    // dix minutes plus tard, la migration a été posée : le client la trouve seul, sans rechargement
    w.migration = true; srv.rufe.length = 0;
    const rpc = async (name, args) => { srv.rufe.push([name, args]); const { data, error } = srv.antwort(name, args); if (error) { const e = new Error(error.message); e.code = error.code; throw e; } return data; };
    expect(await gruppenMeineSchlank(rpc, Date.now() + SCHLANK_WIEDER_MS - 1000)).toEqual(meine(false));
    expect(namen()).toEqual(["team_gruppen_meine"]);
    expect(await gruppenMeineSchlank(rpc, Date.now() + SCHLANK_WIEDER_MS + 1000)).toEqual(meine(false));
    expect(namen()).toEqual(["team_gruppen_meine", "team_gruppen_meine_schlank", "team_bilder_lesen"]);
  });
  it("une AUTRE erreur (refus, réseau) n'est pas « la fonction manque » : elle remonte, sans repli silencieux", async () => {
    expect(funktionFehlt({ code: "42501", message: "Keine Berechtigung" })).toBe(false);
    expect(funktionFehlt({ code: "PGRST202" })).toBe(true);
    expect(funktionFehlt({ message: "Could not find the function public.x() in the schema cache" })).toBe(true);
    const rufe = [];
    const rpc = async (name) => { rufe.push(name); const e = new Error("Keine Berechtigung"); e.code = "42501"; throw e; };
    await expect(schlankRufen(rpc, "neu", "alt", {})).rejects.toMatchObject({ code: "42501" });
    expect(rufe).toEqual(["neu"]);
  });
});

describe("ÉTAT B — la migration est posée : la même forme, sans le poids", () => {
  it("la liste rend la MÊME chose qu'avant (bild rempli, pas de bild_v) ; les photos sont lues UNE fois, ensemble", async () => {
    const { w, meine } = welt(); w.migration = true;
    expect(await _gruppenRpc.meine()).toEqual(meine(false));
    expect(namen()).toEqual(["team_gruppen_meine_schlank", "team_bilder_lesen"]);
    expect(srv.rufe[1][1]).toEqual({ p_gruppen: Array.from({ length: N }, (_x, i) => "g" + i), p_dispo: false, p_alle: false });   // le groupe sans photo n'est pas demandé
  });
  it("les rafraîchissements suivants : la liste seule, AUCUNE photo ne repasse", async () => {
    const { w, meine } = welt(); w.migration = true;
    await _gruppenRpc.meine(); srv.rufe.length = 0;
    for (let i = 0; i < 5; i++) expect(await _gruppenRpc.meine()).toEqual(meine(false));
    expect(namen()).toEqual(Array(5).fill("team_gruppen_meine_schlank"));
  });
  it("une photo change (une autre retirée, une posée) : seules les empreintes neuves sont relues", async () => {
    const { w, meine } = welt(); w.migration = true;
    await _gruppenRpc.meine(); srv.rufe.length = 0;
    w.fotos.g3 = 333; w.fotos.g4 = null; w.fotos.ohne2 = 444;
    expect(await _gruppenRpc.meine()).toEqual(meine(false));
    expect(srv.rufe[1]).toEqual(["team_bilder_lesen", { p_gruppen: ["g3", "ohne2"], p_dispo: false, p_alle: false }]);
  });
  it("Dispo ouvre Team : la liste, le groupe Dispo et « Alle » partent ensemble → UNE seule lecture de photos", async () => {
    const { w } = welt(); w.migration = true;
    const [l, g, a] = await Promise.all([_gruppenRpc.meine(), dispoGruppeRepository.lesen(ICH, {}), alleProfilRepository.lesen()]);
    expect(l.gruppen[0].bild).toBe(foto(0)); expect(g.profil.bild).toBe(foto(901)); expect(a.bild).toBe(foto(902));
    expect(namen().filter((n) => n === "team_bilder_lesen").length).toBe(1);
    expect(srv.rufe.find((r) => r[0] === "team_bilder_lesen")[1]).toMatchObject({ p_dispo: true, p_alle: true });
  });
  it("la lecture des photos échoue (réseau) : la liste s'affiche quand même (initiales), et la suivante redemande", async () => {
    const { w, meine } = welt(); w.migration = true;
    const gut = srv.antwort; const still = vi.spyOn(console, "warn").mockImplementation(() => {});
    srv.antwort = (name, args) => (name === "team_bilder_lesen" ? { data: null, error: { code: "", message: "Failed to fetch" } } : gut(name, args));
    const r = await _gruppenRpc.meine();
    expect(r.gruppen.map((x) => x.bild)).toEqual(Array(N + 1).fill(null));
    expect(r.gruppen.map((g) => { const x = { ...g }; delete x.bild; return x; })).toEqual(meine(false).gruppen.map((g) => { const x = { ...g }; delete x.bild; return x; }));
    srv.antwort = gut; still.mockRestore();
    expect(await _gruppenRpc.meine()).toEqual(meine(false));
  });
  it("la mémoire survit au rechargement de la page (localStorage), bornée ; un magasin abîmé ne casse rien", async () => {
    const { w, meine } = welt(); w.migration = true;
    await _gruppenRpc.meine();
    expect(Object.keys(JSON.parse(lagerInhalt.get(BILDER_LS))).length).toBe(N);
    _bilderZuruecksetzen({ lagerAuch: false }); srv.rufe.length = 0;            // « rechargement » : la mémoire du module repart de zéro
    expect(await _gruppenRpc.meine()).toEqual(meine(false));
    expect(namen()).toEqual(["team_gruppen_meine_schlank"]);
    for (let i = 0; i < BILDER_MAX + 10; i++) w.fotos["x" + i] = 1000 + i;      // plus de photos que la borne
    await _gruppenRpc.meine();
    expect(Object.keys(JSON.parse(lagerInhalt.get(BILDER_LS))).length).toBe(BILDER_MAX);
    srv.rufe.length = 0; await _gruppenRpc.meine();                             // la MÉMOIRE, elle, les tient toutes : aucune photo relue
    expect(namen()).toEqual(["team_gruppen_meine_schlank"]);
    lagerInhalt.set(BILDER_LS, "{pas du json"); _bilderZuruecksetzen({ lagerAuch: false });
    expect((await _gruppenRpc.meine()).gruppen.length).toBe(N + BILDER_MAX + 10 + 1);
    globalThis.localStorage = { getItem() { throw new Error("interdit"); }, setItem() { throw new Error("plein"); }, removeItem() {} };
    _bilderZuruecksetzen({ lagerAuch: false });
    expect((await _gruppenRpc.meine()).gruppen[0].bild).toBe(foto(0));
  });
  it("seule une image est gardée : une réponse qui n'est pas une data-URL d'image → pas de photo", async () => {
    _bilderZuruecksetzen({ laden: async () => ({ "g:a": { v: "v1", bild: "javascript:alert(1)" }, "g:b": { v: "v2", bild: "data:image/png;base64,AAAA" } }) });
    expect(await bilderEinsetzen([{ ort: "g:a", v: "v1" }, { ort: "g:b", v: "v2" }, { ort: "g:c", v: null }])).toEqual({ "g:a": null, "g:b": "data:image/png;base64,AAAA", "g:c": null });
  });
});

describe("MESURE — octets reçus par le téléphone", () => {
  it(`${N} groupes avec photo, 10 rafraîchissements de la liste : avant / après`, async () => {
    const { w } = welt();
    for (let i = 0; i < 10; i++) await _gruppenRpc.meine();
    const avant = srv.rufe.filter((r) => r[0] === "team_gruppen_meine").reduce((s, r) => s + octets(srv.antwort(r[0], r[1]).data), 0);
    w.migration = true; _bilderZuruecksetzen(); srv.rufe.length = 0;
    for (let i = 0; i < 10; i++) await _gruppenRpc.meine();
    const apres = empfangen();
    const liste = octets(srv.antwort("team_gruppen_meine_schlank").data);
    console.log(`[team confort 1] client, ${N} groupes avec photo, 10 rafraîchissements : ${avant} octets avant → ${apres} octets après (dont les photos, une fois) ; une liste : ${Math.round(avant / 10)} → ${liste} octets`);
    expect(avant).toBeGreaterThan(10 * N * 28_000);
    expect(apres).toBeLessThan(avant / 8);           // les photos une fois, puis neuf listes légères
    expect(liste).toBeLessThan(avant / 10 / 50);
  });
});
