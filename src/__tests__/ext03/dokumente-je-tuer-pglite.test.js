// ============================================================
//  EXT-03 · 28.10.2026 — state:dokumente, UNE PART PAR PORTE
//  (migration 20261030030200_ext03_dokumente_teilrecht_je_tuer.sql).
//
//  BANC D'ÉGALITÉ PAR LE GESTE RÉEL : chaque porte de dokumentAblage est jouée
//  pour de vrai (magasin de démo), sa valeur AVANT et APRÈS est relevée, puis
//  rejouée au serveur (PGlite) par chacun des quinze profils Dispo. Passe qui
//  la porte du client admet (torWache « dateien » et ses `je`, les six portes
//  du destinataire ouvertes à tous, kontrolleErfassen = dateien || qm_freigabe),
//  refusé (42501) pour les autres — aucune ablehnung nouvelle sur un geste
//  normal. Puis ce que la règle ferme, et le ROUGE sans la migration.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { emptyBlock } from "../../lib/woche.js";
import { setzen, lesen, aendern, upsert, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const MIGRATION = "20261030030200_ext03_dokumente_teilrecht_je_tuer.sql";
// 28.10.2026 · EXT-19 (3.5.2, Koordinator #20 11:55Z) — RETIRER UNE FICHE PASSE PAR LA GESTE NOMMÉE.
// La Notbremse (trg_19, 20261030250000) refuse toute écriture entière d'un client qui retire une
// fiche ; le DROIT de retirer (dateien sur un document ouvert, config.write) reste le même, jugé par
// trg_16 comme avant, mais par la porte dokumente_entfernen (20261030250100). Mêmes claims que
// `aendern` (_ma-schreiben.js `als`).
async function entfernen(d, wer, ids) {
  const vor = await lesen(d, "state:dokumente");
  await d.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: wer === "dispo" ? "einsatzleiter" : "mitarbeiter", role: "authenticated" })]);
  await d.exec("set role authenticated");
  try {
    const r = (await d.query("select public.dokumente_entfernen('state:dokumente', $1, $2) r", [ids, vor.version])).rows[0].r;
    return r && r.ok ? { ok: true } : { ok: false, code: "0ROWS", message: JSON.stringify(r) };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; } finally {
    await d.exec("reset role");
    await d.query("select set_config('request.jwt.claims', '', false)");
  }
}
const ids = async (d, praed = () => true) => (await lesen(d, "state:dokumente")).value.filter(praed).map((x) => x.id);
const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const C = await import("../../lib/checkliste.js");
const { KONTROLLE_VORLAGE_ID } = await import("../../lib/kontrolle.js");
const { erfassungAnwenden, ERFASSUNG } = await import("../../lib/kontrolleErfassung.js");
const { schreibRollen } = await import("../../lib/roles.js");
await import("jspdf");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const ANR = "A-MUSTER-60";
function wochen() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Nord-Ost";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: ANR, z: { eigentum: { massnahme: "josan" } } };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p()];
  b.pers[0].perDay[0] = { gemeldet: "Berta Muster", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.mat = [{ tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" }];
  return [{ tag: "19.10-25.10.26", monday: new Date(2026, 9, 19).toISOString(), blocks: [b] }];
}
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const LEITUNG = { name: "Egon Muster", maId: "ma-egon", drole: "einsatzleiter" };
const LAGER = { name: "Lina Muster", maId: "ma-lina", drole: "material" };

const ALLE = PROFILE;
const rollen = (...b) => [...new Set(b.flatMap((x) => schreibRollen(x, null)))].filter((p) => PROFILE.includes(p));

/** Les gestes réels : [nom, profils admis par la porte du client, avant, après]. */
const GESTEN = [];
async function geste(name, zugelassen, fn) {
  const vor = structuredClone(await sGet(DOKUMENTE_KEY, []));
  const r = await fn();
  expect(r && r.refus, `${name} : ${JSON.stringify(r && r.refus)}`).toBeFalsy();
  const nach = structuredClone(await sGet(DOKUMENTE_KEY, []));
  expect(nach, `${name} n'a rien écrit`).not.toEqual(vor);
  GESTEN.push({ name, zugelassen, vor, nach });
  return r;
}

let db;
beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Tara Leitung", drole: "teamleiter" });
  // ① la Baustellen-Checkliste : posée, ouverte, descendue, signée zone par zone, archivée
  const weeks = wochen();
  const grappe = { ...C.checklisteGrappen({ weeks })[0], nurAnr: ANR };
  const bund = C.postfachDerGruppe(weeks, grappe, null);
  const e = C.checklisteEntwurf(bund, { akte: "AKTE-2026-0600" });
  const gabarit = C.checklisteGabarit(e.jahr);
  const n = await geste("nachfuehren (poser)", rollen("dateien"),
    () => dokumentAblage.nachfuehren({ ...e, baustellen: ["19.10-25.10.26|0"], von: "Tara Leitung" }));
  const id = n.dokument.id;
  await geste("geoeffnet", ALLE, () => dokumentAblage.geoeffnet(id, { von: "Egon Muster" }));
  await geste("heruntergeladen", ALLE, () => dokumentAblage.heruntergeladen(id, { von: "Egon Muster" }));
  await geste("unterschreiben sa", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "sa", bild: STRICH, person: BERTA, einsaetze: bund.einsaetze }));
  await geste("unterschreiben einsatzleitung", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "einsatzleitung", bild: STRICH, person: LEITUNG, einsaetze: bund.einsaetze }));
  const z = await geste("unterschreiben lagerist (gelé)", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "lagerist", bild: STRICH, person: LAGER, einsaetze: bund.einsaetze }));
  expect(z.dokument.zustand).toBe("unterschrieben");
  setVerlaufAkteur({ name: "Gerd Führung", drole: "chefin" });
  await geste("archivieren (gelé)", rollen("dokument_archivieren"), () => dokumentAblage.archivieren(id, { grund: "Akte abgeschlossen", von: "Gerd Führung" }));
  // ② le Kontrollbogen : posé, puis saisi « In der App » (dateien || qm_freigabe)
  setVerlaufAkteur({ name: "Tara Leitung", drole: "teamleiter" });
  const k = await geste("entwurfAnlegen (Kontrolle)", rollen("dateien"), () => dokumentAblage.entwurfAnlegen({
    vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", baustelle: "26.10-01.11.26|0",
    zeitraum: { von: "2026-10-27", bis: "2026-10-27" },
    felder: { baustelle: { wert: "Musterstrecke Nord", schicht: "plan", herkunft: "Wochenplan" } },
    tabellen: { personal: [{ name: "Anna Muster", funktion: "150 SA" }], massnahmen: [], kontakte: [] },
    zuErgaenzen: [], von: "Tara Leitung" }));
  setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
  const erfasst = erfassungAnwenden(k.dokument, { modus: ERFASSUNG.APP, bemerkungen: { bemerkung_3: "Plan liegt vor" },
    bewertungen: { bewertung_3: "in_ordnung" }, kraefte: [], maengel: [] }, { am: "2026-10-27T09:00:00.000Z", von: "Quentin Prüfer" });
  await geste("kontrolleErfassen", rollen("dateien", "qm_freigabe"), () => dokumentAblage.kontrolleErfassen(erfasst, { von: "Quentin Prüfer" }));
  setDemo(false);
  db = await r32Base();
}, 300000);
afterAll(async () => { if (db) await db.close(); setDemo(false); });

describe("state:dokumente — chaque geste réel, chaque profil", () => {
  it("prémisse : neuf gestes relevés, chacun a écrit", () => {
    expect(GESTEN.map((g) => g.name)).toHaveLength(9);
  });
  it("chaque geste passe pour qui la porte admet, et pour lui seul", async () => {
    const fehler = [];
    for (const g of GESTEN) {
      for (const p of PROFILE) {
        await setzen(db, "state:dokumente", g.vor);
        const r = await aendern(db, p, "state:dokumente", () => g.nach);
        const soll = g.zugelassen.includes(p);
        if (soll && !r.ok) fehler.push(`${g.name} · ${p} refusé : ${r.message}`);
        if (!soll && r.ok) fehler.push(`${g.name} · ${p} passé sans la porte`);
        if (!soll && !r.ok && r.code !== "42501" && r.code !== "0ROWS") fehler.push(`${g.name} · ${p} : ${r.code}`);
      }
    }
    expect(fehler).toEqual([]);
  }, 300000);
});

describe("ce que la règle ferme", () => {
  const gelesen = () => GESTEN.find((g) => g.name === "unterschreiben lagerist (gelé)").nach;
  const offen = () => GESTEN.find((g) => g.name === "entwurfAnlegen (Kontrolle)").nach;
  it("le QM retire le document d'un autre : refusé", async () => {
    await setzen(db, "state:dokumente", offen());
    abgewiesen(await aendern(db, "qm", "state:dokumente", () => []), "qm");
    expect((await lesen(db, "state:dokumente")).value).toEqual(offen());
  });
  it("le contenu d'un document signé : refusé au QM, au Teamleiter (dateien), à la Lohn", async () => {
    for (const p of ["qm", "teamleiter", "lohn"]) {
      await setzen(db, "state:dokumente", gelesen());
      abgewiesen(await aendern(db, p, "state:dokumente", (l) => l.map((d) => ({ ...d, felder: { ...d.felder, x: { wert: "geändert" } } }))), p);
      expect((await lesen(db, "state:dokumente")).value).toEqual(gelesen());
    }
  });
  it("une signature retirée ou réécrite : refusée au destinataire", async () => {
    await setzen(db, "state:dokumente", gelesen());
    abgewiesen(await aendern(db, "einsatzleiter", "state:dokumente", (l) => l.map((d) => ({ ...d, unterschriften: d.unterschriften.slice(1) }))), "einsatzleiter");
  });
  it("retirer un document : dateien sur un document ouvert, jamais sur un signé ; la Geschäftsführung (config.write) restaure tout", async () => {
    // 28.10.2026 · EXT-19 : même droit, même jugement (trg_16), par la geste dokumente_entfernen (en-tête)
    await setzen(db, "state:dokumente", offen());
    ok(await entfernen(db, "teamleiter", await ids(db, (d) => d.zustand !== "archiviert")), "teamleiter");
    expect((await lesen(db, "state:dokumente")).value.map((d) => d.zustand)).toEqual(["archiviert"]);
    await setzen(db, "state:dokumente", offen());
    abgewiesen(await entfernen(db, "teamleiter", await ids(db)), "teamleiter");   // l'archivé reste
    await setzen(db, "state:dokumente", gelesen());
    abgewiesen(await entfernen(db, "teamleiter", await ids(db)), "teamleiter");
    ok(await entfernen(db, "chefin", await ids(db)), "chefin");
    // et l'écriture entière qui retire, même pour config.write : la Notbremse (P0001)
    await setzen(db, "state:dokumente", gelesen());
    const r = await upsert(db, "chefin", "state:dokumente", []);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/dokumente_schrumpfen_verboten/);
  });
  it("2000 documents : la garde reste linéaire (R3.4 : le MA signait sous le délai du serveur)", async () => {
    // Mesuré 28.10 (PGlite) : 224 ms sans garde, 346 à 711 ms avec. La borne
    // n'est là que contre un retour quadratique, pas pour chronométrer.
    const L = Array.from({ length: 2000 }, (_, i) => ({ id: "d" + i, vorlage: "lnw", zustand: i % 2 ? "unterschrieben" : "gesendet",
      felder: { a: { wert: "x".repeat(2000) } }, umlauf: [{ id: "u" + i, art: "geoeffnet" }], unterschriften: i % 2 ? [{ zone: "sa", name: "B" }] : [] }));
    await setzen(db, "state:dokumente", L);
    const t0 = Date.now();
    ok(await aendern(db, "teamleiter", "state:dokumente", (l) => l.map((d) => (d.id === "d1999" ? { ...d, umlauf: [...d.umlauf, { id: "neu", art: "geoeffnet" }] } : d))), "teamleiter");
    expect(Date.now() - t0).toBeLessThan(5000);
  }, 60000);
  it("rejouable", async () => {
    const q = "select bereich, recht, regel from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich";
    // 12.11 (M3.ln-ordre) : une migration postérieure (20261112432100 umlauf-natur, 432110 W6) affine ces parts ;
    // « rejouable » = rejouer 030200 deux fois donne la même chose (le premier tour remet sa forme à elle).
    await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    const vor = (await db.query(q)).rows;
    await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await db.query(q)).rows).toEqual(vor);
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261030030200, le QM vide state:dokumente et réécrit un document signé", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      const g = GESTEN.find((x) => x.name === "unterschreiben lagerist (gelé)").nach;
      await setzen(roh, "state:dokumente", g);
      ok(await aendern(roh, "qm", "state:dokumente", (l) => l.map((d) => ({ ...d, felder: {} }))), "qm");
      ok(await entfernen(roh, "qm", await ids(roh)), "qm");   // 28.10.2026 · EXT-19 : retirer par la geste (en-tête)
    } finally { await roh.close(); }
  }, 300000);
});
