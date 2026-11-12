// ============================================================
//  M2.s-chantier (11.11.2026) — DOKUMENTATION côté serveur : l'archive
//  (state:dokumentationen), son miroir en lignes (public.dokumentationen), sa
//  numérotation. Constats pd-01 … pd-04 ; chaque faute : un test qui CONSTATE
//  (chiffres nus) puis un `it.fails` qui affirme le comportement juste.
//  DONNÉES INVENTÉES. Un monde pour le fichier.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES, KONTEN } from "../droits-fuites/_basis.js";
import { archivEintragBauen, normArchiv } from "../../modules/dokumentation/archiv.js";
import { BUECHER } from "../../modules/dokumentation/repository.js";
import { siehtLohnJePerson } from "../../lib/roles.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
const MIT_BETRAEGE = ["master", "chefin", "lohn"];                       // lohn.betraege_lesen (prod)
const OHNE_BETRAEGE = DROLES.filter((d) => !MIT_BETRAEGE.includes(d));    // 12 profils
const KEY = "state:dokumentationen";
const LINIE = "mitarbeiter|monat|2026-10|bert probe|";
const E = (o) => ({ art: "monat", schluessel: "2026-10", fokus: "Bert Probe", variante: "", stand: "vorlaeufig", titel: "Mitarbeiter-Chronik Bert Probe",
  erstelltAm: "2026-11-01T10:00:00.000Z", von: "Erfundene Chefin", rolle: "Geschäftsführung", abteilungId: "mitarbeiter", schluesselLinie: LINIE, ...o });

/** Une transaction jetée : rien ne reste (ni ligne, ni rôle, ni claims). */
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
/** Dans une transaction de `probe` : la session de `wer`, sous un point de reprise — un refus ne casse pas la
 *  transaction. Rend "ok" (ou ce que rend fn s'il rend autre chose que undefined), sinon le SQLSTATE. */
async function kode(wer, fn) {
  await db.exec("savepoint pd");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { const x = await fn(); r = x === undefined ? "ok" : x; await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint pd"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const still = (p) => p.then(() => undefined);
const spiegelAn = () => q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumentationen\":\"an\"}') on conflict (key) do update set value = public.app_config.value || excluded.value");
/** Un interrupteur read_from à « an », dans la transaction de `probe` (donc annulé avec elle). */
const schalterAn = (k) => q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an')) on conflict (key) do update set value = public.app_config.value || excluded.value", [k]);
/** La variante que l'app donne à la pièce, règle de repository.js#erstellen (S-CHANTIER-11, l.1295) : la Fassung sans montants a sa lignée. */
const appVariante = (drole, abteilungId) => (drole && !siehtLohnJePerson(drole) && BUECHER[abteilungId] && BUECHER[abteilungId].zusammengesetzt) ? "ohneBetraege" : "";
const kvSetzen = (wert) => als(db, "chefin", () => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [KEY, JSON.stringify(wert)]));
const teilLesen = async (wer) => { const v = await als(db, wer, async () => (await q("select public.app_state_eigen_lesen($1) v", [KEY]))[0].v); return v ? { wert: JSON.parse(v.value), version: v.version } : null; };
const kvVoll = async () => JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);

beforeAll(async () => { db = await basisAufbauen(); }, 120000);
afterAll(async () => { if (db) await db.close(); });

const ARCHIV = { zaehler: { "2026|MI": 1, "2026|FP": 1 }, eintraege: [
  E({ id: "DOK-2026-MI-0001-v1", nummer: "DOK-2026-MI-0001", version: 1, fingerprint: "aaaaaaaa", betraege: true, dateiId: "doku-pd-geheim", titel: "Chronik MIT BETRAEGEN Bert Probe" }),
  E({ id: "DOK-2026-FP-0001-v1", nummer: "DOK-2026-FP-0001", version: 1, fingerprint: "bbbbbbbb", betraege: false, dateiId: "doku-pd-offen", titel: "Fuhrparkbuch", abteilungId: "fuhrpark", fokus: "", schluesselLinie: "fuhrpark|monat|2026-10||" })] };

describe("pd-01 · public.dokumentationen (miroir) rend les entrées « avec montants » que D-3 a fermées au KV", () => {
  it("témoin : miroir ÉTEINT (état du décor) → la table est vide, le banc doku-mineurs/d3 « tabelle » passe à vide", async () => {
    const r = await probe(async () => { await kvSetzen(ARCHIV); return (await q("select count(*)::int n from public.dokumentationen"))[0].n; });
    expect(r).toBe(0);
  });
  it("constat : miroir ALLUMÉ (app_config.kv_spiegel.dokumentationen = an) → 12 profils sans lohn.betraege_lesen lisent titre, Fokus et dateiId", async () => {
    const r = await probe(async () => {
      await spiegelAn(); await kvSetzen(ARCHIV);
      const out = {};
      for (const d of ALLE) out[d] = await als(db, d, async () => ({
        kv: (await q("select 1 from public.app_state where key = $1", [KEY])).length,
        geheim: (await q("select daten ->> 'dateiId' f, fokus, titel from public.dokumentationen where (daten ->> 'betraege') = 'true'")).length }));
      return out;
    });
    console.log("[pd-01] lignes « betraege » lues par profil (kv = ligne KV entière lisible) :", JSON.stringify(r));
    for (const d of MIT_BETRAEGE) expect(r[d]).toEqual({ kv: 1, geheim: 1 });
    for (const d of OHNE_BETRAEGE) expect(r[d]).toEqual({ kv: 0, geheim: 1 });   // LA FUITE : KV fermé, miroir ouvert
    expect(r.ma).toEqual({ kv: 0, geheim: 0 });
  });
  it("S-CHANTIER pd-01 (corrigé : S-CHANTIER-04, 20261111421500, sous read_from[\"chantier:spiegel_lesen_wie_kv\"] = an) : miroir allumé, aucun profil sans lohn.betraege_lesen ne lit une ligne « avec montants » de public.dokumentationen", async () => {
    const r = await probe(async () => {
      await schalterAn("chantier:spiegel_lesen_wie_kv"); await spiegelAn(); await kvSetzen(ARCHIV);
      const out = {};
      for (const d of OHNE_BETRAEGE) out[d] = await als(db, d, async () => (await q("select 1 from public.dokumentationen where (daten ->> 'betraege') = 'true'")).length);
      return out;
    });
    expect(r).toEqual(Object.fromEntries(OHNE_BETRAEGE.map((d) => [d, 0])));
  });
});

describe("pd-02 · le miroir public.dokumentationen s'écrit en direct (REST), hors des règles du KV (kein_weg, nur_neu)", () => {
  it("constat : unterkunft (dokumentation.write) modifie et supprime les lignes d'archive des autres ; par le KV il est refusé", async () => {
    const r = await probe(async () => {
      await spiegelAn(); await kvSetzen(ARCHIV);
      const upd = await als(db, "unterkunft", async () => (await q("update public.dokumentationen set titel = 'GEFAELSCHT', daten = daten || '{\"titel\":\"GEFAELSCHT\"}' returning kv_id")).length);
      const del = await als(db, "unterkunft", async () => (await q("delete from public.dokumentationen returning kv_id")).length);
      const kv = await kode("unterkunft", async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [KEY, JSON.stringify({ zaehler: {}, eintraege: [] })])).length);
      const v = (await q("select version from public.app_state where key = $1", [KEY]))[0].version;
      const teil = await kode("unterkunft", () => still(q("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify({ zaehler: ARCHIV.zaehler, eintraege: [] }), v])));
      return { upd, del, kv, teil };
    });
    console.log("[pd-02] unterkunft sur le miroir :", JSON.stringify(r));
    expect(r.upd).toBe(2); expect(r.del).toBe(2);
    expect(r.kv).toBe(0);            // la ligne KV ne lui est pas visible : 0 ligne touchée
    expect(r.teil).toBe("42501");    // par sa part : « fremder Eintrag wird nicht entfernt »
  });
  it("S-CHANTIER pd-02 (corrigé : S-CHANTIER-03, 20261111421300, sous read_from[\"chantier:spiegel_fest\"] = an) : une session authenticated n'écrit pas public.dokumentationen en direct (seul le miroir du KV l'écrit)", async () => {
    const r = await probe(async () => {
      await schalterAn("chantier:spiegel_fest"); await spiegelAn(); await kvSetzen(ARCHIV);
      return await als(db, "unterkunft", async () => (await q("delete from public.dokumentationen returning kv_id")).length);
    });
    expect(r).toBe(0);
  });
});

describe("pd-03 · la lignée d'une pièce cachée : deux « Version 1 », deux numéros, ou un refus mal nommé", () => {
  // La Chefin a archivé la Chronik de Bert Probe (octobre) AVEC montants. Le Teamleiter (profil de l'Abteilung
  // « mitarbeiter ») archive la sienne : même lignée (variante "", repository.js#erstellen), mais sa part ne
  // montre pas l'entrée cachée → archivEintragBauen ouvre un numéro NEUF en Version 1.
  const nurGeheim = { zaehler: { "2026|MI": 1 }, eintraege: [ARCHIV.eintraege[0]] };
  const tlArchiviert = async (variante = "") => {   // variante "" = l'appel d'AVANT S-CHANTIER-11 (les constats)
    const t = await teilLesen("teamleiter");
    const bau = archivEintragBauen(normArchiv(t.wert), { abteilungId: "mitarbeiter", art: "monat", schluessel: "2026-10", fokus: "Bert Probe", variante,
      dok: { titel: "Mitarbeiter-Chronik Bert Probe (ohne Beträge)", bloecke: [], meta: [] }, erstelltVon: { name: "Erfundener TL", rolle: "Teamleiter" }, jetzt: new Date("2026-11-11T08:00:00Z"), betraege: false });
    const c = await kode("teamleiter", () => still(q("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(bau.archiv), t.version])));
    return { sichtbar: t.wert.eintraege.length, eintrag: bau.eintrag, c };
  };
  it("constat A : le serveur accepte ; le KV porte 2 entrées Version 1 sur UNE lignée (2 numéros) ; le miroir en perd une (23505)", async () => {
    const r = await probe(async () => {
      await spiegelAn(); await kvSetzen(nurGeheim);
      const a = await tlArchiviert();
      const voll = await kvVoll();
      return { sichtbar: a.sichtbar, neu: a.eintrag.id, c: a.c,
        v1: voll.eintraege.filter((e) => e.schluesselLinie === LINIE && e.version === 1).map((e) => e.nummer).sort(),
        spiegel: (await q("select count(*)::int n from public.dokumentationen where schluessel_linie = $1", [LINIE]))[0].n,
        fehler: (await q("select sqlstate, meldung from public.kv_spiegel_fehler where domaene = 'dokumentationen'")).map((f) => f.sqlstate + " " + /"([^"]+)"/.exec(f.meldung)?.[1]) };
    });
    console.log("[pd-03 A]", JSON.stringify(r));
    expect(r.sichtbar).toBe(0);
    expect(r.c).toBe("ok");
    expect(r.v1).toEqual(["DOK-2026-MI-0001", "DOK-2026-MI-0002"]);
    expect(r.spiegel).toBe(1);
    expect(r.fehler).toEqual(["23505 dokumentation_version_je_linie"]);
  });
  it("S-CHANTIER pd-03 A (corrigé : 20261112418580 ③, read_from[\"chantier:doku_linie_einmal\"] = an) : une lignée ne porte jamais deux fois la même version (KV), quel que soit le profil qui archive", async () => {
    const r = await probe(async () => {
      await schalterAn("chantier:doku_linie_einmal");
      await kvSetzen(nurGeheim); const a = await tlArchiviert();   // même appel qu'au constat A : la variante "" d'avant S-CHANTIER-11
      expect(a.c).toBe("PT409");   // le filet serveur refuse la 2ᵉ « Version 1 » de la lignée
      return (await kvVoll()).eintraege.filter((e) => e.schluesselLinie === LINIE && e.version === 1).length;
    });
    expect(r).toBe(1);
  });
  it("constat B : v1 visible + v2 cachée → la v2 du Teamleiter porte l'id de la cachée ; refus 42501 « fremder Eintrag wird nicht verändert »", async () => {
    const r = await probe(async () => {
      await kvSetzen({ zaehler: { "2026|MI": 1 }, eintraege: [
        E({ id: "DOK-2026-MI-0001-v1", nummer: "DOK-2026-MI-0001", version: 1, fingerprint: "cccccccc", betraege: false, dateiId: "doku-pd-v1" }),
        E({ id: "DOK-2026-MI-0001-v2", nummer: "DOK-2026-MI-0001", version: 2, fingerprint: "aaaaaaaa", betraege: true, dateiId: "doku-pd-geheim" })] });
      const a = await tlArchiviert();
      return { sichtbar: a.sichtbar, neu: a.eintrag.id, c: a.c };
    });
    console.log("[pd-03 B]", JSON.stringify(r));
    expect(r).toEqual({ sichtbar: 1, neu: "DOK-2026-MI-0001-v2", c: "42501" });
  });
  it("S-CHANTIER pd-03 B (corrigé côté app : S-CHANTIER-11, repository.js#erstellen l.1295, la lignée « ohneBetraege ») : le Teamleiter archive sa Chronik même quand la lignée porte une version cachée (pas de 42501)", async () => {
    const r = await probe(async () => {
      await kvSetzen({ zaehler: { "2026|MI": 1 }, eintraege: [
        E({ id: "DOK-2026-MI-0001-v1", nummer: "DOK-2026-MI-0001", version: 1, fingerprint: "cccccccc", betraege: false, dateiId: "doku-pd-v1" }),
        E({ id: "DOK-2026-MI-0001-v2", nummer: "DOK-2026-MI-0001", version: 2, fingerprint: "aaaaaaaa", betraege: true, dateiId: "doku-pd-geheim" })] });
      return (await tlArchiviert(appVariante("teamleiter", "mitarbeiter"))).c;
    });
    expect(r).toBe("ok");
  });
});

describe("trouvé JUSTE · numérotation, rejeu, compteur d'usine", () => {
  it("rejeu de la même écriture en part (même version) : PT409, rien en double ; version périmée d'un second profil : PT409", async () => {
    const r = await probe(async () => {
      await kvSetzen({ zaehler: { "2026|FP": 1 }, eintraege: [ARCHIV.eintraege[1]] });
      const t = await teilLesen("fuhrpark"), u = await teilLesen("unterkunft");
      const neu = (id, linie) => E({ id, nummer: id.slice(0, -3), version: 1, fingerprint: id, betraege: false, abteilungId: "fuhrpark", fokus: "", schluesselLinie: linie, dateiId: "doku-" + id });
      const w1 = { zaehler: { "2026|FP": 2 }, eintraege: [...t.wert.eintraege, neu("DOK-2026-FP-0002-v1", "fuhrpark|woche|2026-W45||")] };
      const w2 = { zaehler: { "2026|FP": 2 }, eintraege: [...u.wert.eintraege, neu("DOK-2026-FP-0002-v1", "fuhrpark|woche|2026-W44||")] };
      const s = (wer, w, v) => kode(wer, () => still(q("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), v])));
      const a = await s("fuhrpark", w1, t.version), b = await s("fuhrpark", w1, t.version), c = await s("unterkunft", w2, u.version);
      return { a, b, c, n: (await kvVoll()).eintraege.filter((e) => e.nummer === "DOK-2026-FP-0002").length };
    });
    expect(r).toEqual({ a: "ok", b: "PT409", c: "PT409", n: 1 });
  });
  it("dokumentation_nummernkreise : RLS sans policy = fermée aux 16 rôles ; dokumentation_naechste_nummer non exécutable (l'app numérote dans le KV)", async () => {
    await q("insert into public.dokumentation_nummernkreise (jahr, kuerzel, stand) values (2026, 'XX', 7)");
    const out = {};
    for (const d of ALLE) out[d] = [
      await als(db, d, async () => (await q("select 1 from public.dokumentation_nummernkreise")).length),
      await als(db, d, () => code(q("select public.dokumentation_naechste_nummer(2026, 'XX')"))),
      await als(db, d, () => code(q("insert into public.dokumentation_nummernkreise (jahr, kuerzel, stand) values (2027, 'XX', 1)")))].join("/");
    await q("delete from public.dokumentation_nummernkreise where kuerzel = 'XX'");
    expect(out).toEqual(Object.fromEntries(ALLE.map((d) => [d, "0/42501/42501"])));
  });
  it("Mitarbeiter : ni ligne, ni part, ni écriture de state:dokumentationen / state:dokumentation_regeln", async () => {
    const r = await probe(async () => {
      await kvSetzen(ARCHIV);
      return [await teilLesen("ma"),
        await als(db, "ma", async () => (await q("select 1 from public.app_state where key in ($1, 'state:dokumentation_regeln')", [KEY])).length),
        await kode("ma", () => still(q("select public.app_state_eigen_schreiben($1, $2, 1)", [KEY, JSON.stringify(ARCHIV)])))];
    });
    expect(r).toEqual([null, 0, "42501"]);
  });
  it("state:dokumentation_regeln : écrite par master et chefin seulement (sonder.doku_schwellen), lue par les 15 profils Dispo", async () => {
    await q("insert into public.app_state (key, value, version) values ('state:dokumentation_regeln', '{\"schwellen\":{}}', 1) on conflict (key) do nothing");
    const out = {};
    for (const d of ALLE) out[d] = await probe(async () => [
      await als(db, d, async () => (await q("select 1 from public.app_state where key = 'state:dokumentation_regeln'")).length),
      await kode(d, async () => (await q("update public.app_state set value = '{\"schwellen\":{\"x\":1}}', version = version + 1 where key = 'state:dokumentation_regeln' returning key")).length)].join("/"));
    console.log("[juste] dokumentation_regeln lire/écrire :", JSON.stringify(out));
    for (const d of DROLES) expect(out[d].startsWith("1/")).toBe(true);
    expect(out.ma.startsWith("0/")).toBe(true);
    expect(Object.keys(out).filter((d) => out[d] === "1/1").sort()).toEqual(["chefin", "master"]);
  });
});
