// ============================================================
//  M3 t42p (29.11.2026) — LE FILTRE von/bis DU PROTOCOLE STELLVERTRETEND (kontrolleFiltern) compte au JOUR DE BERLIN.
//  Hier, `String(z.am).slice(0, 10)` prenait le jour UTC de l'instant. Entre minuit et 1 h (2 h l'été) à Berlin, une ligne
//  AFFICHÉE au 29.11 (toLocaleString, l. 170 de BelegStellvertretend.jsx) était filtrée au 28.11. Aujourd'hui, c'est le même
//  instantTag que l'aperçu et la porte 901700 : `(am::timestamptz at time zone 'Europe/Berlin')::date`.
//   ① hiver, été, nuit du changement d'heure : la ligne passe « von » et « bis » au jour de Berlin, et plus au jour UTC ;
//   ② les formes de `am` que rend le serveur (Z, +00:00, microsecondes) donnent le même jour ;
//   ③ le jour filtré est celui que l'écran affiche (navigateur à Berlin) ;
//   ④ un `am` illisible ne passe ni « von » ni « bis » ; sans von/bis, rien ne change ; les autres filtres ne bougent pas.
//  Le banc vaut sous TZ=UTC comme sous TZ=Europe/Berlin : le filtre ne lit pas le fuseau de la machine.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrolleFiltern } from "../belegStellvertretend.js";

const ids = (z, f) => kontrolleFiltern(z, f).map((x) => x.id);
/** Ce que l'écran affiche, comme la l. 170 (toLocaleString), avec un navigateur à Berlin. */
const angezeigterTag = (am) => new Date(am).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });

const FAELLE = [
  { name: "hiver, 00:30 à Berlin", am: "2026-11-28T23:30:00Z", utc: "2026-11-28", berlin: "2026-11-29" },
  { name: "été, 00:30 à Berlin", am: "2026-07-14T22:30:00Z", utc: "2026-07-14", berlin: "2026-07-15" },
  { name: "nuit du 25.10 (CEST), 00:30 à Berlin", am: "2026-10-24T22:30:00Z", utc: "2026-10-24", berlin: "2026-10-25" },
  { name: "hiver, 23:30 à Berlin (même jour des deux côtés)", am: "2026-11-29T22:30:00Z", utc: "2026-11-29", berlin: "2026-11-29" },
];

describe("① von/bis au jour de Berlin", () => {
  for (const f of FAELLE) {
    it(f.name, () => {
      expect(f.am.slice(0, 10), "le jour UTC du cas").toBe(f.utc);
      const z = [{ id: 1, am: f.am }];
      expect(ids(z, { von: f.berlin }), "von = le jour de Berlin : la ligne passe").toEqual([1]);
      expect(ids(z, { bis: f.berlin }), "bis = le jour de Berlin : la ligne passe").toEqual([1]);
      expect(ids(z, { von: f.berlin, bis: f.berlin }), "von = bis = le jour de Berlin").toEqual([1]);
      const morgen = new Date(Date.parse(f.berlin + "T12:00:00Z") + 86400000).toISOString().slice(0, 10);   // M3 t44p
      expect(ids(z, { von: morgen }), "von = le lendemain (Berlin) : la ligne n'y est pas").toEqual([]);
      if (f.utc !== f.berlin) {
        expect(ids(z, { von: f.utc, bis: f.utc }), "le jour UTC seul ne la prend plus").toEqual([]);
        expect(ids(z, { bis: f.utc }), "bis = la veille : la ligne n'y est pas").toEqual([]);
      }
    });
  }
});

describe("② les formes de `am` du serveur", () => {
  it("Z, +00:00, +01:00, microsecondes : même jour de Berlin", () => {
    const z = [
      { id: 1, am: "2026-11-28T23:30:00Z" },
      { id: 2, am: "2026-11-28T23:30:00+00:00" },
      { id: 3, am: "2026-11-29T00:30:00+01:00" },
      { id: 4, am: "2026-11-28T23:30:00.123456+00:00" },
    ];
    expect(ids(z, { von: "2026-11-29", bis: "2026-11-29" })).toEqual([1, 2, 3, 4]);
    expect(ids(z, { bis: "2026-11-28" })).toEqual([]);
  });
});

describe("③ le jour filtré est le jour affiché", () => {
  it("pour chaque cas, le filtre au jour affiché garde la ligne", () => {
    for (const f of FAELLE) {
      const tag = angezeigterTag(f.am);
      expect(tag, f.name).toBe(f.berlin);
      expect(ids([{ id: 1, am: f.am }], { von: tag, bis: tag }), f.name).toEqual([1]);
    }
  });
});

describe("④ bords et autres filtres", () => {
  const z = [
    { id: 1, akteur: "u1", mitarbeiter_id: "ma-a", am: "2026-11-20T10:00:00Z", abweichung: false },
    { id: 2, akteur: "u2", mitarbeiter_id: "ma-b", am: "2026-11-26T10:00:00Z", abweichung: true },
    { id: 3, akteur: "u1", mitarbeiter_id: "ma-a", am: null, abweichung: false },
    { id: 4, akteur: "u2", mitarbeiter_id: "ma-b", am: "kaputt", abweichung: false },
  ];
  it("sans von/bis : toutes les lignes, même illisibles", () => {
    expect(ids(z, {})).toEqual([1, 2, 3, 4]);
  });
  it("un `am` illisible ne passe ni von ni bis", () => {
    expect(ids(z, { von: "2026-01-01" })).toEqual([1, 2]);
    expect(ids(z, { bis: "2099-12-31" })).toEqual([1, 2]);
  });
  it("les autres filtres ne changent pas", () => {
    expect(ids(z, { akteur: "u1" })).toEqual([1, 3]);
    expect(ids(z, { mitarbeiter: "ma-b" })).toEqual([2, 4]);
    expect(ids(z, { abweichung: "true" })).toEqual([2]);
    expect(ids(z, { akteur: "u2", von: "2026-11-25" })).toEqual([2]);
  });
});
