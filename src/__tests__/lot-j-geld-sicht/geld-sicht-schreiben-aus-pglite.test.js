// =============================================================================
//  LOT J · 11.11.2026 — BANC D'ÉCRITURE « AUS » de 20261111109100 (exigence de A
//  avant la fonte). Preuve : avec TOUS les interrupteurs geld_sicht.* à AUS, les
//  ÉCRITURES font exactement ce qu'elles faisaient avant le lot.
//
//  Méthode : une base PGlite, toutes les migrations sauf 109000/109100, la semence.
//  On joue la grille AVANT, puis on pose 109000 + 109100 (deux fois : rejouables),
//  interrupteurs absents (= AUS), et on rejoue la MÊME grille APRÈS :
//    10 comptes (8 profils Dispo, 2 Mitarbeiter)
//    × 2 clés (state:material — F3, state:sonstige_antraege — F4)
//    × 4 portes d'écriture du client (ligne REST sous RLS, app_state_eigen_schreiben,
//        app_state_eigen_schreiben_eintrag, app_state_eigen_schreiben_zeile)
//    × 3 gestes (aucun ne touche un montant).
//  Chaque écriture part du même état (valeur initiale, version 1). On compare,
//  écriture par écriture : l'issue (acceptée / refusée + code SQL / ligne non
//  touchée), la valeur enregistrée et sa version. AUS : égal à l'octet.
//  EIN (témoin de sécurité, pas de parité) : aucune écriture, par aucune porte,
//  ne perd un montant du Mietmaterial ni du Vorschuss.
// =============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATIONEN = ["20261111109000_geld_sicht_rechte.sql", "20261111109100_geld_sicht_schalter.sql"];
const MAT = "state:material";
const SON = "state:sonstige_antraege";
const DISPO = ["teamleiter", "qm", "einsatzleiter", "material", "fuhrpark", "lohn", "chefin", "verwaltung"];
const uuid = (n) => `00000000-0000-4000-8000-00000000${String(n).padStart(4, "0")}`;
const KONTO = Object.fromEntries(DISPO.map((d, i) => [d, uuid(200 + i)]));
const MA = { ma1: [uuid(11), "m-1", "Anna Muster"], ma2: [uuid(12), "m-2", "Bert Beispiel"] };
const KONTEN = [...DISPO.map((d) => [d, KONTO[d], null]), ...Object.entries(MA).map(([n, [sub, ref]]) => [n, sub, ref])];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

const MIETE = [
  { id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "BS-014 Nordring",
    beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45.67, nebenkosten: [{ id: "k", art: "kaution", betrag: 512.34 }],
    anhangId: "file-mietschein-1", anhangName: "Mietschein-4567.pdf", status: "im_einsatz", endkosten: null },
  { id: "mi-2", bezeichnung: "Stromaggregat", menge: 2, vermieter: { name: "Beispiel Mietpark" }, baustelle: "BS-021 Hafenblock",
    beginn: "2026-10-20", rueckgabeIst: "2026-10-31", preisArt: "pauschal", preis: 321.09, endkosten: 987.65, nebenkosten: [], status: "zurueckgegeben" }];
const WERT = () => ({
  inventar: [{ id: "i1", name: "Absperrgitter", preis: 10 }],
  bewegungen: [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: "BS-014 Nordring", empfaengerId: "m-1", wer: "Lager" }],
  rueckgaben: [{ id: "r1", artikelId: "i1", baustelle: "BS-014 Nordring", menge: 1, maId: "m-1", status: "offen" }],
  verbrauch: [], nichtErhalten: [],
  audit: [
    { id: "a2", aktion: "miete_angelegt", zielId: "mi-1", vorher: null, nachher: { ...MIETE[0], preis: 77.01 } },
    { id: "a4", aktion: "miete_rueckgabe_bestaetigt", zielId: "mi-2", vorher: { status: "im_einsatz" }, nachher: { status: "zurueckgegeben", endkosten: 987.65 } }],
  miete: MIETE,
});
const SONST = () => ({
  antraege: [
    { id: "v1", typ: "vorschuss", mitarbeiterId: "m-1", name: "Anna Muster", betrag: 431.5, grund: "Auto", status: "offen", abzugMonat: "2026-12", abzugBetrag: 431.5 },
    { id: "v2", typ: "vorschuss", mitarbeiterId: "m-2", name: "Bert Beispiel", betrag: 275.25, grund: "Umzug", status: "offen" },
    { id: "t1", typ: "tausch", mitarbeiterId: "m-2", zielMitarbeiterId: "m-1", name: "Bert Beispiel", status: "offen" }],
  checkins: [],
});
const START = { [MAT]: WERT, [SON]: SONST };

/** Les gestes : aucun ne touche un montant (prix, Kaution, Endkosten, Mietschein, betrag, abzug*). */
const GESTEN = {
  [MAT]: {
    artikel_umbenennen: (w) => { if (Array.isArray(w.inventar) && w.inventar[0]) w.inventar[0].name += " (neu)"; else w.inventar = [{ id: "i9", name: "Neu" }]; },
    miete_bezeichnung: (w) => { if (Array.isArray(w.miete) && w.miete[0]) w.miete[0].bezeichnung = "Minibagger 2 t"; else (w.bewegungen ||= []).push({ id: "b8", typ: "notiz" }); },
    bewegung_buchen: (w) => { (w.bewegungen ||= []).push({ id: "b9", artikelId: "i1", typ: "rueckgabe", menge: 1, baustelle: "BS-014 Nordring", wer: "Banc" }); },
  },
  [SON]: {
    eigener_antrag: (w, ref) => { (w.antraege ||= []).push({ id: "n-" + (ref || "dispo"), typ: "tausch", mitarbeiterId: ref || "m-1", name: "Banc", status: "offen" }); },
    grund_aendern: (w) => { const v = (w.antraege || []).find((a) => a.id === "v1"); if (v) v.grund = "Auto (Reparatur)"; else (w.checkins ||= []).push({ id: "c1" }); },
    tausch_status: (w) => { const t = (w.antraege || []).find((a) => a.id === "t1"); if (t) t.status = "angenommen"; else (w.checkins ||= []).push({ id: "c2" }); },
  },
};

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = (e) => ({ fehler: e && (e.code || "?"), text: String((e && e.message) || e).replace(/\d{4}-\d\d-\d\dT[\d:.]+Z?/g, "<zeit>").slice(0, 200) });
/** Ce que le compte lit de la clé, comme le client : la ligne (RLS), sinon sa part. */
const lesen = async (key) => {
  const z = await q("select value, version from public.app_state where key = $1", [key]);
  if (z.length) return { wert: JSON.parse(z[0].value), version: Number(z[0].version), basis: z[0].value };
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
  return r && r.value != null ? { wert: JSON.parse(r.value), version: Number(r.version), basis: r.value } : { wert: {}, version: null, basis: null };
};
const TUEREN = {
  zeile_rest: async (key, json, version) => {
    const r = await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [key, json, version]);
    return r.length ? { ok: true, version: Number(r[0].version) } : { ok: false, beruehrt: 0 };
  },
  eigen_schreiben: async (key, json, version) => ({ ok: true, r: (await q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, json, version]))[0].r }),
  eigen_eintrag: async (key, json, version, basis) => ({ ok: true, r: (await q("select public.app_state_eigen_schreiben_eintrag($1, $2, $3, $4) r", [key, json, version, basis]))[0].r }),
  eigen_zeile: async (key, json, version, basis) => ({ ok: true, r: (await q("select public.app_state_eigen_schreiben_zeile($1, $2, $3, $4) r", [key, json, version, basis]))[0].r }),
};
const zuruecksetzen = async () => {
  for (const [k, w] of Object.entries(START))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w())]);
};
const gespeichert = async (key) => { const [z] = await q("select value, version from public.app_state where key = $1", [key]); return { wert: JSON.parse(z.value), version: Number(z.version) }; };
/** Les montants de la clé, tels qu'enregistrés : ce qu'aucune écriture ne doit perdre. */
const betraege = (key, w) => key === MAT
  ? { miete: (w.miete || []).map((m) => [m.id, m.preis, JSON.stringify(m.nebenkosten), m.endkosten, m.anhangId, m.anhangName]),
      audit: (w.audit || []).map((a) => [a.id, a.nachher && a.nachher.preis, a.nachher && a.nachher.endkosten]) }
  : { antraege: (w.antraege || []).filter((a) => a.typ === "vorschuss").map((a) => [a.id, a.betrag, a.abzugBetrag ?? null]) };

async function grille() {
  const aus = {};
  for (const [n, sub, ref] of KONTEN) for (const key of [MAT, SON]) for (const [g, geste] of Object.entries(GESTEN[key])) for (const [t, tuer] of Object.entries(TUEREN)) {
    await zuruecksetzen();
    let issue;
    try {
      issue = await als(sub, async () => {
        const { wert, version, basis } = await lesen(key);
        geste(wert, ref);
        return tuer(key, JSON.stringify(wert), version ?? 1, basis ?? JSON.stringify({}));
      });
    } catch (e) { issue = fehler(e); }
    const s = await gespeichert(key);
    aus[[n, key, g, t].join(" · ")] = { issue: JSON.parse(JSON.stringify(issue, (k, v) => (typeof v === "string" ? v.replace(/\d{4}-\d\d-\d\dT[\d:.+]+Z?/g, "<zeit>") : v))), gespeichert: s };
  }
  return aus;
}

const stand = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const m of MIGRATIONEN) expect(alle, "la migration est dans le dossier").toContain(m);
  for (const f of alle) if (!MIGRATIONEN.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [sub, ref, name] of Object.values(MA)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@lotj-schreiben.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [sub, ref + "@lotj-schreiben.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@lotj-schreiben.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@lotj-schreiben.test", d]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  // Comme en Production : le Fuhrpark écrit le Lager (schreiben.material), sans être un profil d'argent.
  await q("insert into public.role_permissions (rolle, permission) values ('fuhrpark', 'schreiben.material') on conflict do nothing");
  stand.vorher = await grille();
  for (const m of MIGRATIONEN) await spielen(db, m);
  for (const m of MIGRATIONEN) await spielen(db, m);   // rejouables
  stand.readFrom = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  stand.aus = await grille();
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT J · 109100 — écritures, interrupteurs AUS = avant le lot", () => {
  it("témoin : la migration est posée (déclencheur, ligne désarmée), aucun geld_sicht.* n'est posé, la règle « schreiben »/« ohne » est absente", async () => {
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_95_geld_sicht_abgleich'"))[0].n).toBe(1);
    const [{ spec }] = await q("select spec from public.app_state_eigen_spec where grundschluessel = $1", [MAT]);
    expect(spec.schreiben, "AUS : pas de porte d'écriture en part sur state:material").toBeUndefined();
    expect(spec.ohne).toBeUndefined();
    expect(await q("select scharf from public.app_state_lesematrix where grundschluessel = $1", [MAT])).toEqual([{ scharf: false }]);
    expect(Object.keys(stand.readFrom).filter((k) => k.startsWith("geld_sicht."))).toEqual([]);
  });
  it("témoin : la grille écrit vraiment (des écritures acceptées et des refus, sur les deux clés)", () => {
    const v = Object.entries(stand.vorher);
    expect(v.length).toBe(KONTEN.length * 2 * 3 * 4);
    const geaendert = v.filter(([k, x]) => x.gespeichert.version > 1);
    expect(geaendert.some(([k]) => k.includes(MAT)), "au moins une écriture acceptée sur state:material").toBe(true);
    expect(geaendert.some(([k]) => k.includes(SON)), "au moins une écriture acceptée sur state:sonstige_antraege").toBe(true);
    expect(v.some(([, x]) => x.gespeichert.version === 1), "au moins un refus ou une ligne non touchée").toBe(true);
  });
  it("AUS : chaque écriture (compte × clé × geste × porte) a la même issue, la même valeur enregistrée, la même version qu'avant", () => {
    const abw = Object.keys(stand.vorher).filter((k) => JSON.stringify(stand.aus[k]) !== JSON.stringify(stand.vorher[k]));
    expect(abw.map((k) => ({ k, vorher: stand.vorher[k], aus: stand.aus[k] }))).toEqual([]);
    expect(Object.keys(stand.aus).sort()).toEqual(Object.keys(stand.vorher).sort());
  });
});

describe("LOT J · 109100 — écritures EIN : aucun montant perdu", () => {
  it("geld_sicht.material et geld_sicht.vorschuss EIN : aucune écriture, par aucune porte, ne perd un montant enregistré", async () => {
    await q(`update public.app_config set value = value || '{"geld_sicht.material": "ein", "geld_sicht.vorschuss": "ein"}'::jsonb where key = 'read_from'`);
    expect(await q("select scharf from public.app_state_lesematrix where grundschluessel = $1", [MAT])).toEqual([{ scharf: true }]);
    const [{ spec }] = await q("select spec from public.app_state_eigen_spec where grundschluessel = $1", [MAT]);
    expect(spec.schreiben, "EIN : la règle de la base Dispo est posée").toBe("ganz");
    expect(Array.isArray(spec.ohne)).toBe(true);
    const ein = await grille();
    const verloren = Object.entries(ein).filter(([k, x]) => {
      const key = k.includes(MAT) ? MAT : SON;
      return JSON.stringify(betraege(key, x.gespeichert.wert)) !== JSON.stringify(betraege(key, START[key]()));
    });
    expect(verloren.map(([k, x]) => ({ k, betraege: betraege(k.includes(MAT) ? MAT : SON, x.gespeichert.wert) }))).toEqual([]);
    await q("update public.app_config set value = value - 'geld_sicht.material' - 'geld_sicht.vorschuss' where key = 'read_from'");
    expect(await q("select scharf from public.app_state_lesematrix where grundschluessel = $1", [MAT])).toEqual([{ scharf: false }]);
    expect(await grille(), "retour à AUS : chaque écriture refait ce qu'elle faisait avant le lot").toEqual(stand.vorher);
  }, 600000);
});
