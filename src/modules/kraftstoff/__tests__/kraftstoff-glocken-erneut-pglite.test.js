// ============================================================
//  M3 · 28.11.2026 — audit KV. LES RELANCES « BELEG FEHLT » QUI N'ARRIVENT PAS.
//  glocke_senden (prod) ne réécrit une cloche existante que si son CONTENU change (typ, prio, titel, text, ziel,
//  daten, deadline), et — clé glocke:keine_auferstehung_1064 = "an" (prod) — ne ressuscite pas une cloche retirée
//  réémise à l'identique. Trois cloches du circuit Tank se réémettaient à l'identique sous le même id :
//   ① la relance manuelle `erinnern` (« beleg-fehlt:<Beleg> ») : la 2e, la 3e relance ne redonnaient rien au MA
//      (mesuré en prod, lecture seule : un Beleg au cran 4, une seule cloche, du 26.11) — le cran, lui, monte ;
//   ② après un REFUS (kraftstoff:beleg_ablehnen), les Mahnungen « ks-beleg-mahnung:<Beleg>:<étage> » retirées au
//      dépôt restaient retirées : ni le MA ni le manager (14 j) n'étaient relancés ;
//   ③ après un refus, le nouveau dépôt au même montant (« unleserlich » : même ticket) ne sonnait pas chez le
//      manager (« tankbeleg-eingereicht:<Beleg> », retirée par le refus).
//  Correctif : le fait neuf voyage dans la cloche (`stufe`, `abgelehntAm`, `eingereichtAm` → colonne daten).
//  Ce banc joue le VRAI glocke_senden (migrations rejouées) avec les cloches que fabriquent les VRAIES fonctions.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { tankbelegMahnungen } from "../logic.js";

const MA = KONTEN.ma.maId;
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const rpc = (fn, args) => als(db, "kraftstoff", async () => (await q(`select public.${fn}($1::${fn === "glocke_senden" ? "jsonb" : "text[]"}) r`, [fn === "glocke_senden" ? JSON.stringify(args) : args]))[0].r);
const senden = (liste) => rpc("glocke_senden", liste);
const zurueck = (id) => rpc("glocke_zurueckziehen", [id]);
const zeile = async (id) => (await q("select gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1 and an like 'ma:%'", [id]))[0];
const lesen = (id) => q("update public.notifications set gelesen_am = now() where quelle_id = $1", [id]);
const alleZeilen = async (id) => q("select gelesen_am, zurueckgezogen_am from public.notifications where quelle_id = $1", [id]);

/** la cloche de `erinnern` (repository.js), telle qu'elle part — `stufe` = le cran posé par CETTE relance */
const erinnerung = (belegId, stufe) => ({ an: "ma:" + MA, typ: "tankbeleg_fehlt", prioritaet: "wichtig", id: "beleg-fehlt:" + belegId,
  titel: "Tankbeleg fehlt — bitte einreichen", text: "Für die Zahlung von 40,00 € fehlt noch der Beleg. Bitte Foto + Betrag einreichen.",
  ziel: { tab: "antr" }, ...(stufe == null ? {} : { stufe }) });
const anfrage = (belegId, beleg = {}) => ({ id: "an-" + belegId, maId: MA, name: "Probe B", status: "angenommen", betragFreigegeben: 40,
  transaktion: { id: "tx-" + belegId, betrag: 40, gesendetAm: "2026-11-01T08:00:00.000Z" }, beleg: { id: belegId, status: "fehlt", ...beleg } });
const JETZT = new Date("2026-11-28T10:00:00.000Z");

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.app_config set value = value || '{\"glocke:keine_auferstehung_1064\": \"an\"}'::jsonb where key = 'read_from'");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① la relance manuelle : chaque cran redonne la cloche, le rejeu non", () => {
  it("TÉMOIN (cloche d'avant, sans cran) : la 2e relance, lue la 1re, ne redonne RIEN", async () => {
    await senden([erinnerung("b-t")]); await lesen("beleg-fehlt:b-t");
    await senden([erinnerung("b-t")]);
    expect((await zeile("beleg-fehlt:b-t")).gelesen_am, "toujours « lue » : la relance n'est pas arrivée").not.toBeNull();
  });
  it("avec le cran : la 2e relance repart non lue ; son rejeu (même cran) ne touche rien", async () => {
    await senden([erinnerung("b-1", 2)]); await lesen("beleg-fehlt:b-1");
    await senden([erinnerung("b-1", 3)]);
    expect((await zeile("beleg-fehlt:b-1")).gelesen_am).toBeNull();
    await lesen("beleg-fehlt:b-1");
    const d = await senden([erinnerung("b-1", 3)]);
    expect(d).toMatchObject({ geschrieben: 0 });
    expect((await zeile("beleg-fehlt:b-1")).gelesen_am).not.toBeNull();
  });
});

describe("② après un refus, la Mahnung du même Beleg revient", () => {
  const ma = (a) => tankbelegMahnungen([a], JETZT).meldungen;
  it("sans refus : la cloche est celle d'avant (aucun champ neuf)", () => {
    for (const m of ma(anfrage("b-2"))) expect(m).not.toHaveProperty("abgelehntAm");
  });
  it("TÉMOIN : retirée au dépôt, réémise à l'identique après le refus → reste retirée", async () => {
    const vor = ma(anfrage("b-2"));
    await senden(vor); for (const m of vor) await zurueck(m.id);
    await senden(ma(anfrage("b-2")));
    for (const m of vor) for (const z of await alleZeilen(m.id)) expect(z.zurueckgezogen_am).not.toBeNull();
  });
  it("avec la date du refus : la Mahnung (MA et manager à 14 j) se rallume", async () => {
    const vor = ma(anfrage("b-3"));
    await senden(vor); for (const m of vor) await zurueck(m.id);
    const nach = ma(anfrage("b-3", { ablehnungen: [{ protokollId: "p-1", grund: "unleserlich", am: "2026-11-27T09:00:00.000Z" }] }));
    expect(nach.map((m) => m.id)).toEqual(vor.map((m) => m.id));
    expect(nach.every((m) => m.abgelehntAm === "2026-11-27T09:00:00.000Z")).toBe(true);
    await senden(nach);
    for (const m of nach) { const zz = await alleZeilen(m.id); expect(zz.length).toBeGreaterThan(0); for (const z of zz) expect(z.zurueckgezogen_am).toBeNull(); }
  });
});

describe("③ après un refus, le nouveau dépôt au même montant sonne chez le manager", () => {
  const eingang = (extra = {}) => [{ id: "tankbeleg-eingereicht:b-4", an: "ma:" + MA, typ: "tankbeleg_eingereicht", prioritaet: "info",
    titel: "Tankbeleg eingereicht — bitte prüfen", text: "Beleg 40,00 € (gesendet 40,00 €).", ziel: { view: "fuel" }, ...extra }];
  it("TÉMOIN : même texte, retirée par le refus → reste retirée ; avec la date du dépôt → se rallume", async () => {
    await senden(eingang()); await zurueck("tankbeleg-eingereicht:b-4");
    await senden(eingang());
    expect((await zeile("tankbeleg-eingereicht:b-4")).zurueckgezogen_am).not.toBeNull();
    await senden(eingang({ eingereichtAm: "2026-11-28T09:00:00.000Z" }));
    expect((await zeile("tankbeleg-eingereicht:b-4")).zurueckgezogen_am).toBeNull();
  });
});
