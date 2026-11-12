// ============================================================
//  BANC HOTFIX-FLOTTE — `src/lib/baustellenOrt.js`.
//
//  L'ORDRE MESURÉ ICI (le propriétaire, 11.11.2026, spec bus …eeih §3) : « Partout
//  (Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, distances), l'adresse
//  du chantier est celle du Treffpunkt de ce chantier … UNE SEULE fonction
//  centrale … Elle prend le Treffpunkt du jour, sinon celui de la Baustelle,
//  sinon l'adresse de base, et marque toujours la source. Cache par lien. »
//
//  AUCUN RÉSEAU. Les deux seuls chemins qui peuvent joindre quelque chose
//  (`kurzLinkPunkt`, `adresseAusPunkt`) sont INJECTÉS ici, et ce banc compte
//  leurs appels — c'est ainsi qu'il prouve le cache, et qu'il prouve aussi
//  qu'un échec n'y entre pas.
//
//  ROUGE AVANT : `src/lib/baustellenOrt.js` n'existait pas (l'import ne se
//  résolvait pas). VERT APRÈS : 13 cas.
//
//  DONNÉES INVENTÉES — « Rheinhafenstraße 4, 68159 Mannheim », « Muster-Bau »,
//  des coordonnées de Darmstadt. Aucun nom de personne, aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { baustellenOrt, ORT_QUELLE, ORT_GRUND, ortCacheLeeren, ortCacheGroesse } from "../../lib/baustellenOrt.js";

const ADRESSE = "Rheinhafenstraße 4, 68159 Mannheim";
const ANDERE = "Bahnhofstraße 12, 64283 Darmstadt";
const BASIS = "Industriestraße 7, 67065 Ludwigshafen";
//  Un vrai lien long de Google Maps : le point exact y est dans `!3d…!4d…`,
//  que `punktAusKartenUrl` préfère au centre de carte `@…` (kartenpunkt.js).
const LANG = "https://www.google.com/maps/place/Luisenplatz/@49.8710,8.6490,17z/data=!3m1!4b1!4m2!3m1!1s0x0:0x0!3d49.8728!4d8.6512";
//  Un lien court : seul le serveur peut le suivre (`istKurzLink`).
const KURZ = "https://maps.app.goo.gl/MusterKurz1";
const PUNKT = { lat: 49.8728, lon: 8.6512 };

/** Les deux chemins, comptés. `adresseAusPunkt` rend la forme de `geo.js` :
 *  `{ adresse: { anzeige, punkt }, punkt, quelle, grund }`. */
function wege({ adresse = ADRESSE, punkt = PUNKT, scheitert = false } = {}) {
  const w = {
    adresseAusPunkt: vi.fn(async (p) => (scheitert
      ? { adresse: null, punkt: null, quelle: null, grund: "offline" }
      : { adresse: { anzeige: adresse, punkt: p }, punkt: p, quelle: "nominatim", grund: null })),
    kurzLinkPunkt: vi.fn(async () => (scheitert ? { punkt: null } : { punkt })),
  };
  return w;
}

/** Un bloc du Wochenplan, dans la forme que `unpackWeek` rend : `addr`,
 *  `titles[7]`, `days[7]` avec un `tp` par jour. */
function block({ addr = "", tps = [] } = {}) {
  return {
    addr,
    titles: Array.from({ length: 7 }, () => "Muster-Bau"),
    days: Array.from({ length: 7 }, (_, d) => ({ tp: tps[d] || "", uhrzeit: "", sid: "s" + d })),
  };
}

beforeEach(() => { ortCacheLeeren(); });

describe("baustellenOrt · le Treffpunkt du jour, sinon celui du chantier, sinon la base", () => {
  it("① le Treffpunkt DU JOUR passe devant celui du chantier et devant la base", async () => {
    const b = { ...block({ addr: BASIS, tps: [ADRESSE] }), tp: ANDERE };
    const r = await baustellenOrt(b, 0, wege());
    expect(r.adresse).toBe(ADRESSE);
    expect(r.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
    // Un texte d'adresse n'a pas de point sans géocodage AVANT : inconnu, et
    // la maison ne confond pas « inconnu » et « connu et vide ».
    expect(r.lat).toBeNull();
    expect(r.lon).toBeNull();
    expect(r.grund).toBeNull();
  });

  it("② sans jour, c'est le Treffpunkt DU CHANTIER", async () => {
    const b = { ...block({ addr: BASIS, tps: [ADRESSE] }), tp: ANDERE };
    const r = await baustellenOrt(b, null, wege());
    expect(r.adresse).toBe(ANDERE);
    expect(r.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
  });

  it("③ un Treffpunkt qui n'est qu'une HEURE ne condamne pas le chantier", async () => {
    // Les 199 cellules « Treffpunkt: 07:00 » relevées par `dispoImport.js`.
    const b = block({ addr: BASIS, tps: ["Treffpunkt: 07:00"] });
    const r = await baustellenOrt(b, 0, wege());
    expect(r.adresse).toBe(BASIS);
    expect(r.quelle).toBe(ORT_QUELLE.BASIS);
    expect(r.lien).toBeNull();
  });

  it("④ le jour se désigne aussi par sa date, son étiquette ou sa cellule", async () => {
    const b = block({ addr: BASIS });
    b.days[2] = { tp: ADRESSE, datum: "2026-11-11", weekTag: "Mi", sid: "s2" };
    for (const tag of [2, "2026-11-11", "Mi", "s2", b.days[2]]) {
      const r = await baustellenOrt(b, tag, wege());
      expect(r.adresse, "tag = " + JSON.stringify(tag)).toBe(ADRESSE);
    }
  });

  it("⑤ un lien LONG : le point est dans le lien, l'adresse vient du géocodage inverse", async () => {
    const w = wege();
    const r = await baustellenOrt(block({ addr: BASIS, tps: [LANG] }), 0, w);
    expect(r.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
    expect(r.adresse).toBe(ADRESSE);
    expect(r.lat).toBeCloseTo(PUNKT.lat, 4);
    expect(r.lon).toBeCloseTo(PUNKT.lon, 4);
    expect(r.lien).toBe(LANG);
    // Le lien long n'a demandé AUCUN serveur de liens courts.
    expect(w.kurzLinkPunkt).not.toHaveBeenCalled();
    expect(w.adresseAusPunkt).toHaveBeenCalledTimes(1);
  });

  it("⑥ un lien COURT passe par le chemin injecté, puis par l'adresse", async () => {
    const w = wege();
    const r = await baustellenOrt(block({ addr: BASIS, tps: [KURZ] }), 0, w);
    expect(r.adresse).toBe(ADRESSE);
    expect(r.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
    expect(r.lat).toBeCloseTo(PUNKT.lat, 4);
    expect(w.kurzLinkPunkt).toHaveBeenCalledTimes(1);
    expect(w.kurzLinkPunkt).toHaveBeenCalledWith(KURZ);
  });

  it("⑦ CACHE PAR LIEN : le second chantier sur le même lien ne redemande rien", async () => {
    const w = wege();
    const a = await baustellenOrt(block({ tps: [KURZ] }), 0, w);
    expect(a.adresse).toBe(ADRESSE);
    expect(ortCacheGroesse()).toBe(1);
    const b = await baustellenOrt(block({ addr: BASIS, tps: [KURZ] }), 0, w);
    expect(b.adresse).toBe(ADRESSE);
    expect(b.lat).toBeCloseTo(PUNKT.lat, 4);
    expect(b.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
    expect(w.kurzLinkPunkt, "le lien court n'est suivi qu'une fois").toHaveBeenCalledTimes(1);
    expect(w.adresseAusPunkt, "et l'adresse n'est cherchée qu'une fois").toHaveBeenCalledTimes(1);
  });

  it("⑧ UN ÉCHEC N'ENTRE PAS DANS LE CACHE : l'essai suivant réussit", async () => {
    const mauvais = wege({ scheitert: true });
    const un = await baustellenOrt(block({ tps: [KURZ] }), 0, mauvais);
    expect(un.adresse).toBeNull();
    expect(un.quelle).toBe(ORT_QUELLE.GESCHAETZT);
    expect(un.lien).toBe(KURZ);
    expect(un.grund).toBeTruthy();
    expect(ortCacheGroesse(), "rien n'est gardé d'un échec").toBe(0);

    const gut = wege();
    const deux = await baustellenOrt(block({ tps: [KURZ] }), 0, gut);
    expect(deux.adresse).toBe(ADRESSE);
    expect(gut.kurzLinkPunkt).toHaveBeenCalledTimes(1);
  });

  it("⑨ SANS CHEMIN INJECTÉ, rien n'est joint — et le motif le dit", async () => {
    // Un lien COURT sans chemin injecté ne donne RIEN : pas d'adresse, pas de
    // point. La source ne peut donc pas être « treffpunkt » — rien n'en est
    // venu — mais le motif reste le vrai : on n'a pas pu le suivre. Dire
    // « ohne_treffpunkt » enverrait le Tank-Manager corriger un champ qui est bon.
    const r = await baustellenOrt(block({ tps: [KURZ] }), 0);
    expect(r.quelle).toBe(ORT_QUELLE.GESCHAETZT);
    expect(r.adresse).toBeNull();
    expect(r.lat).toBeNull();
    expect(r.lien).toBe(KURZ);
    expect(r.grund).toBe(ORT_GRUND.OHNE_WEGE);
    // Un lien LONG garde son point : il n'a demandé personne.
    const l = await baustellenOrt(block({ tps: [LANG] }), 0);
    expect(l.lat).toBeCloseTo(PUNKT.lat, 4);
    expect(l.adresse).toBeNull();
    expect(l.grund).toBe(ORT_GRUND.OHNE_WEGE);
  });

  it("⑩ un POINT sans adresse est tout de même rendu : les distances s'en servent", async () => {
    const w = wege();
    w.adresseAusPunkt = vi.fn(async () => ({ adresse: null, punkt: null, quelle: null, grund: "keine_adresse" }));
    const r = await baustellenOrt(block({ addr: BASIS, tps: [LANG] }), 0, w);
    expect(r.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
    expect(r.adresse).toBeNull();
    expect(r.lat).toBeCloseTo(PUNKT.lat, 4);
    expect(r.lon).toBeCloseTo(PUNKT.lon, 4);
    expect(r.grund).toBe("keine_adresse");
  });

  it("⑪ DEUX Treffpunkte différents ne se tranchent PAS : on descend à la base", async () => {
    // La maison l'a déjà décidé pour `treffpunktFuerBaustelle` : « deux
    // adresses différentes pour un même chantier sont un fait, pas une
    // erreur … l'écran DEMANDE au lieu de choisir ». Choisir l'un des deux
    // changerait une prévision de carburant sans que personne le sache.
    const b = block({ addr: BASIS, tps: ["", ADRESSE, ANDERE] });
    const r = await baustellenOrt(b, null, wege());
    expect(r.adresse).toBe(BASIS);
    expect(r.quelle).toBe(ORT_QUELLE.BASIS);
    // Un SEUL Treffpunkt sur tous les jours, lui, est pris.
    const un = await baustellenOrt(block({ addr: BASIS, tps: ["", ADRESSE, ADRESSE] }), null, wege());
    expect(un.adresse).toBe(ADRESSE);
    expect(un.quelle).toBe(ORT_QUELLE.TREFFPUNKT);
  });

  it("⑫ sans rien du tout : « geschätzt », et le motif est nommé", async () => {
    const r = await baustellenOrt(block({}), 0, wege());
    expect(r.quelle).toBe(ORT_QUELLE.GESCHAETZT);
    expect(r.adresse).toBeNull();
    expect(r.lat).toBeNull();
    expect(r.lien).toBeNull();
    expect(r.grund).toBe(ORT_GRUND.OHNE_ADRESSE);
    for (const rien of [null, undefined, "Muster-Bau", 7]) {
      const x = await baustellenOrt(rien, 0, wege());
      expect(x.quelle).toBe(ORT_QUELLE.GESCHAETZT);
      expect(x.grund).toBe(ORT_GRUND.OHNE_BAUSTELLE);
    }
  });

  it("⑬ la forme rendue est TOUJOURS la même, et la source toujours marquée", async () => {
    const faelle = [
      [block({ addr: BASIS, tps: [ADRESSE] }), 0],
      [block({ addr: BASIS, tps: [LANG] }), 0],
      [block({ addr: BASIS }), 0],
      [block({}), 0],
      [null, null],
    ];
    for (const [b, tag] of faelle) {
      const r = await baustellenOrt(b, tag, wege());
      expect(Object.keys(r).sort()).toEqual(["adresse", "grund", "lat", "lien", "lon", "quelle"]);
      expect(Object.values(ORT_QUELLE)).toContain(r.quelle);
      expect(r.adresse === null || typeof r.adresse === "string").toBe(true);
      expect(r.lat === null || Number.isFinite(r.lat)).toBe(true);
      expect(r.lon === null || Number.isFinite(r.lon)).toBe(true);
      expect(r.lien === null || typeof r.lien === "string").toBe(true);
    }
  });
});
