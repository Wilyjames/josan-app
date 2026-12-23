// ============================================================
//  C2-BLOCKADEN (23.12.2026) — 20261223140000 à 143200, et 144200, dans le monde PGlite (toutes les migrations).
//  L'ÉPREUVE : aucun ordre, fait, étape ou cloche ne peut attendre sans personne d'actif et sans moyen d'être fermé.
//   A ordres : doublon, fait disparu, fait revenu, Vorschlag pris, erreur reprise, plus de 200 ordres lus ; la paie et la main d'une personne intactes
//   B profil sans compte : un remplaçant voit le fait et reçoit l'étape ; jamais la paie, jamais un fait protégé
//   C contrôle : chaque cause est comptée une fois, la direction seule la lit, une cloche par jour, retirée quand tout avance
//   D clés AUS : rien n'est écrit ; droits ; inverses puis re-aller. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const NAMEN = ["20261223140000_zwilling_auftrag_pflege_1223", "20261223141000_zwilling_niemand_ohne_person_1223", "20261223142000_zwilling_stau_waechter_1223", "20261223143000_zwilling_frist_und_altes_1223", "20261223143100_zwilling_stau_pakete_1223", "20261223143200_zwilling_meldungen_erledigt_1223", "20261223144200_zwilling_auskunft_alt_1223"];
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const HIN = NAMEN.map((n) => lies(`supabase/migrations/${n}.sql`)), ZURUECK = NAMEN.map((n) => lies(`supabase/rollback/${n}_inverse.sql`));
const AUF = "zwilling:selbst_aufraeumen_1223", JA = "zwilling:vorschlag_ja_1223", ERSATZ = "zwilling:ersatz_person_1223", WARUM = "zwilling:warum_stau_1223";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0].r;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const rufe = async (wer, sql, p) => (await als(W, wer, () => W.query(`select ${sql} r`, p))).rows[0].r;
const auftrag = async (schluessel, { geste = "st.feldAendern", stufe = 2, status = stufe === 2 ? "vorschlag" : "wartet_ja", tage = 0, ablauf = "D9.probe", mehr = {} } = {}) =>
  (await q(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, erstellt_am, entschieden_am, ausgefuehrt_am, ergebnis)
    values ($1, $2, $3, $4, $5, now() - make_interval(days => $6), $7, $8, $9::jsonb) returning id`,
  [schluessel, geste, ablauf, stufe, status, tage, mehr.entschieden || null, mehr.ausgefuehrt || null, mehr.ergebnis ? JSON.stringify(mehr.ergebnis) : null]))[0].id;
const stand = (id) => q("select status, grund, ergebnis, entschieden_von from public.zwilling_auftraege where id = $1", [id]).then((r) => r[0]);
const sicht = (id, tage) => q("insert into public.zwilling_auftrag_sicht (auftrag_id, erste_am, zuletzt_am) values ($1, now() - interval '30 days', now() - make_interval(days => $2)) on conflict (auftrag_id) do update set zuletzt_am = excluded.zuletzt_am, erste_am = excluded.erste_am", [id, tage]);
const leer = async () => { for (const t of ["zwilling_auftrag_sicht", "zwilling_auftraege", "zwilling_stau_tage", "zwilling_fakt_klingel", "zwilling_fakten", "netz_motor_aktionen", "netz_motor_vorgaenge"]) await q(`delete from public.${t}`); await q("delete from public.notifications"); };
const fakt = (id, { quelle = "kompass", inhaber = [], tage = 0, schutz = false, daten = {}, herkunft = "probe", regel = "probe" } = {}) =>
  q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, inhaber, geschuetzt, daten, erste_am, letzte_am) values ($1, $2, $3, $4, 'Probe', $5::text[], $6, $7::jsonb, now() - make_interval(days => $8), now() - make_interval(days => $8))",
    [id, quelle, herkunft, regel, inhaber, schutz, JSON.stringify(daten), tage]);
const glocke = async (wer, { id, an = "dispo:chefin", prio = "wichtig", tage = 0, typ = "probe_blockade" } = {}) =>
  q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id, created_at) values ($1, $2, $3, $4::public.notification_prioritaet, 'Probe', $5, now() - make_interval(days => $6))", [KONTEN[wer].sub, an, typ, prio, id, tage]);
const ursachen = async () => Object.fromEntries((await eins("select public.zwilling_stau_rechnen(now()) r")).map((u) => [u.id, u.anzahl]));
const ALLE_AN = { [AUF]: "an", [JA]: "an", [ERSATZ]: "an", [WARUM]: "an" };
const alleAus = () => schalter({ [AUF]: "aus", [JA]: "aus", [ERSATZ]: "aus", [WARUM]: "aus" });

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:katalog_verteilung_1213": "an", "fix:nur_hauptprofil_1213": "an" });
  await q("alter table auth.users add column if not exists last_sign_in_at timestamptz"); await q("update auth.users set last_sign_in_at = now()");
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.probe', 'alle', 1)");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("A · les ordres", () => {
  it("clé AUS : rien n'est rangé, rien n'est pris", async () => {
    await leer(); await alleAus();
    const a = await auftrag("st.feldAendern:m1:adresse", { tage: 60 });
    expect(await eins("select public.zwilling_stau_ticken(now()) r")).toMatchObject({ aus: true, aufgeraeumt: { aus: true } });
    expect((await stand(a)).status).toBe("vorschlag");
    expect(await code(rufe("chefin", "public.zwilling_auftrag_vorschlag_ja($1)", [a]))).toBe("55000");
    expect(await code(rufe("chefin", "public.zwilling_stau_lesen()"))).toBe("55000");
  });
  it("le doublon d'une même chose est retiré, avec la raison ; une autre personne et une autre sorte de geste restent", async () => {
    await leer(); await schalter(ALLE_AN);
    const alt = await auftrag("st.feldAendern:m1:adresse", { tage: 3 }), neu = await auftrag("st.feldAendern:m1:adresse+iban", { tage: 1 });
    const andere = await auftrag("st.feldAendern:m2:adresse", { tage: 3 }), k1 = await auftrag("st.wochenkontingent:m1", { geste: "st.wochenkontingent" }), k2 = await auftrag("st.wochenkontingent:m2", { geste: "st.wochenkontingent" });
    expect(await ursachen()).toMatchObject({ auftrag_doppelt: 1 });
    expect(await eins("select public.zwilling_auftrag_aufraeumen(now()) r")).toEqual({ ersetzt: 1, fakt_weg: 0 });
    expect(await stand(alt)).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "ersetzt" }, entschieden_von: null, grund: expect.stringMatching(/^Automatisch zurückgezogen/) });
    for (const x of [neu, andere, k1, k2]) expect((await stand(x)).status).toBe("vorschlag");
  });
  it("le fait disparaît : retiré après 5 jours si le geste vit encore, 14 sinon ; jamais sans app ouverte ; la paie, un dossier et le niveau 4 restent", async () => {
    await leer();
    const lebt = await auftrag("st.wochenkontingent:m1", { geste: "st.wochenkontingent", tage: 20 }), weg = await auftrag("st.wochenkontingent:m2", { geste: "st.wochenkontingent", tage: 20 }), kurz = await auftrag("st.wochenkontingent:m3", { geste: "st.wochenkontingent", tage: 20 });
    const dossier = await auftrag("v2dossier:a:b", { geste: "st.wochenkontingent", stufe: 3, tage: 40 }), suite = await auftrag("ereignis:a:b:c", { geste: "st.wochenkontingent", tage: 40 });
    const lohn = await auftrag("lohn:1", { geste: "st.wochenkontingent", ablauf: "D1.lohn.probe", tage: 40 }), vier = await auftrag("vier:1", { geste: "st.wochenkontingent", stufe: 4, status: "einspruch_frist", tage: 40 });
    const letzter = await auftrag("dok:1", { geste: "dok.archivieren", tage: 20 });
    await sicht(lebt, 3); await sicht(weg, 9); await sicht(kurz, 4); await sicht(letzter, 9);
    expect(await eins("select public.zwilling_auftrag_aufraeumen(now()) r")).toEqual({ ersetzt: 0, fakt_weg: 0 });   // personne n'a ouvert l'app depuis 48 h
    await sicht(lebt, 0);
    expect(await eins("select public.zwilling_auftrag_aufraeumen(now()) r")).toEqual({ ersetzt: 0, fakt_weg: 1 });
    expect(await stand(weg)).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "fakt_weg" } });
    for (const x of [lebt, kurz, dossier, suite, lohn, letzter]) expect(["vorschlag", "wartet_ja"]).toContain((await stand(x)).status);
    expect((await stand(vier)).status).toBe("einspruch_frist");
    await sicht(letzter, 15);
    expect(await eins("select public.zwilling_auftrag_aufraeumen(now()) r")).toEqual({ ersetzt: 0, fakt_weg: 1 });
    // le fait revient : l'ordre attend de nouveau ; un refus d'une personne, jamais
    expect(await rufe("verwaltung", "public.zwilling_auftraege_gesehen($1::text[])", [["st.wochenkontingent:m2", "st.wochenkontingent:m1"]])).toMatchObject({ zurueck: 1 });
    expect(await stand(weg)).toMatchObject({ status: "vorschlag", grund: null, ergebnis: null });
    await rufe("chefin", "public.zwilling_auftrag_nein($1, 'nein')", [weg]);
    expect(await rufe("verwaltung", "public.zwilling_auftraege_gesehen($1::text[])", [["st.wochenkontingent:m2"]])).toMatchObject({ zurueck: 0 });
    expect(await stand(weg)).toMatchObject({ status: "verworfen", grund: "nein" });
  });
  it("une personne prend un Vorschlag ; une erreur se reprend ou se retire ; « unklar », la paie et un Bereich à 0 : refusés", async () => {
    await leer();
    const v = await auftrag("a"), f1 = await auftrag("b", { status: "fehler", mehr: { ausgefuehrt: "2026-12-01" } }), f2 = await auftrag("c", { status: "fehler" });
    const u = await auftrag("d", { status: "fehler", mehr: { ergebnis: { fehler: "unklar" } } }), l = await auftrag("e", { ablauf: "D1.lohn.probe" }), zu = await auftrag("f", { ablauf: "D9.unbekannt" });
    expect(await rufe("verwaltung", "public.zwilling_auftrag_vorschlag_ja($1)", [v])).toMatchObject({ status: "faellig" });
    expect((await stand(v)).entschieden_von).toBe(KONTEN.verwaltung.sub);
    expect(await code(rufe("chefin", "public.zwilling_auftrag_vorschlag_ja($1)", [v]))).toBe("22023");
    expect(await code(rufe("chefin", "public.zwilling_auftrag_vorschlag_ja($1)", [l]))).toBe("42501");
    expect(await code(rufe("chefin", "public.zwilling_auftrag_vorschlag_ja($1)", [zu]))).toBe("55000");
    expect(await code(rufe("ma", "public.zwilling_auftrag_vorschlag_ja($1)", [f1]))).toBe("42501");
    expect(await rufe("chefin", "public.zwilling_auftrag_fehler_klaeren($1, 'noch_einmal')", [f1])).toMatchObject({ status: "faellig" });
    expect(await rufe("chefin", "public.zwilling_auftrag_fehler_klaeren($1, 'verwerfen')", [f2])).toMatchObject({ status: "verworfen" });
    expect(await code(rufe("chefin", "public.zwilling_auftrag_fehler_klaeren($1, 'noch_einmal')", [u]))).toBe("22023");
  });
  it("331 ordres ouverts : tous lus avec un filtre, 200 sans", async () => {
    await leer();
    await q("insert into public.zwilling_auftraege (schluessel, geste, stufe, status) select 'viel:' || i, 'x', 2, 'vorschlag' from generate_series(1, 331) i");
    expect(await rufe("chefin", "jsonb_array_length(public.zwilling_auftraege_lesen(array['vorschlag', 'wartet_ja']))")).toBe(331);
    expect(await rufe("chefin", "jsonb_array_length(public.zwilling_auftraege_lesen())")).toBe(200);
  });
});

describe("B · un profil sans compte actif", () => {
  const zu = (d, aktiv) => q("update public.profiles set aktiv = $2 where id = $1", [KONTEN[d].sub, aktiv]);
  it("chaque profil du bureau a une personne ou un remplaçant ; la paie n'en a pas", async () => {
    await leer(); await schalter(ALLE_AN);
    for (const d of DROLES) {
      expect(await eins("select public.zwilling_ersatz_profil($1) r", [d])).toBe(d);
      if (["master", "chefin"].includes(d)) continue;
      await zu(d, false);
      const r = await eins("select public.zwilling_ersatz_profil($1) r", [d]);
      if (d === "lohn") expect(r).toBeNull(); else { expect(r, d).toBeTruthy(); expect(r).not.toBe(d); }
      await zu(d, true);
    }
    await q("insert into public.zwilling_vertretung (profil, vertretung) values ('unterkunft', 'verwaltung') on conflict (profil) do update set vertretung = 'verwaltung'");
    await zu("unterkunft", false);
    expect(await eins("select public.zwilling_ersatz_profil('unterkunft') r")).toBe("verwaltung");
    await zu("verwaltung", false);
    expect(await eins("select public.zwilling_ersatz_profil('unterkunft') r")).toBe("einsatzleiter");
    await zu("verwaltung", true); await zu("unterkunft", true);
  });
  it("le fait d'un profil vide se voit chez le remplaçant, jamais un fait protégé ni la paie ; clé AUS : personne, et le contrôle le dit", async () => {
    await leer();
    await q("update public.zwilling_vertretung set vertretung = null where profil in ('kraftstoff', 'lohn')");
    await fakt("kompass:probe:1", { inhaber: ["kraftstoff"] }); await fakt("kompass:probe:2", { inhaber: ["kraftstoff"], schutz: true }); await fakt("kompass:probe:3", { inhaber: ["lohn"] });
    await zu("kraftstoff", false); await zu("lohn", false);
    const sehen = async (wer) => (await rufe(wer, "public.zwilling_fakten_lesen()")).fakten.map((f) => f.id);
    expect(await sehen("einsatzleiter")).toEqual(["kompass:probe:1"]);
    expect(await sehen("verwaltung")).toEqual([]);
    expect(await ursachen()).toEqual({ fakt_ohne_person: 1 });   // la paie seule n'a pas de remplaçant : dite, jamais détournée
    await schalter({ [ERSATZ]: "aus" });
    expect(await sehen("einsatzleiter")).toEqual([]);
    expect(await ursachen()).toEqual({ fakt_ohne_person: 2 });
    await schalter({ [ERSATZ]: "an" }); await zu("kraftstoff", true); await zu("lohn", true);
    expect(await ursachen()).toEqual({});
  });
  it("un compte actif mais jamais ouvert ne compte pas comme quelqu'un : ni porteur, ni remplaçant ; il garde ce qu'il voyait", async () => {
    await leer(); const auf = (d, am) => q("update auth.users set last_sign_in_at = $2 where id = $1", [KONTEN[d].sub, am]);
    await q("insert into public.zwilling_vertretung (profil, vertretung) values ('unterkunft', 'verwaltung') on conflict (profil) do update set vertretung = 'verwaltung'");
    await fakt("kompass:probe:1", { inhaber: ["unterkunft"] }); await auf("unterkunft", null); await auf("verwaltung", null);
    expect(await eins("select public.zwilling_ersatz_profil('unterkunft') r")).toBe("einsatzleiter");
    const sehen = async (wer) => (await rufe(wer, "public.zwilling_fakten_lesen()")).fakten.map((f) => f.id);
    expect(await sehen("einsatzleiter")).toEqual(["kompass:probe:1"]); expect(await sehen("unterkunft")).toEqual(["kompass:probe:1"]);
    await q("insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, traeger, frist) values ('probe_ab', 1, 'nie', 'motor', $1, current_date + 5)", [KONTEN.unterkunft.sub]);
    expect(await ursachen()).toEqual({ schritt_ohne_person: 1 });
    expect((await rufe("chefin", "public.zwilling_stau_lesen()")).ohne_konto).toContainEqual({ profil: "unterkunft", ersatz: "einsatzleiter" });
    await auf("unterkunft", "2026-12-01"); await auf("verwaltung", "2026-12-01"); expect(await ursachen()).toEqual({});
  });
  it("une étape d'Ablauf sans porteur va au palier suivant ; clé AUS et paie : la réponse d'hier", async () => {
    const e = (p, f) => eins("select public.netz_motor_empfaenger($1, $2, current_date)::text[] r", [p, f]), basis = (p, f) => eins("select public.netz_motor_empfaenger_basis($1, $2, current_date)::text[] r", [p, f]);
    const gf = await basis(4, "probe_ohne");
    expect(gf.length).toBeGreaterThan(0); expect(await basis(1, "probe_ohne")).toEqual([]);
    for (const p of [1, 2, 3, 4]) expect((await e(p, "probe_ohne")).length, `palier ${p}`).toBeGreaterThan(0);
    expect(await e(1, "lohn_probe")).toEqual(await basis(1, "lohn_probe"));
    await schalter({ [ERSATZ]: "aus" });
    for (const p of [1, 2, 3, 4]) expect(await e(p, "probe_ohne")).toEqual(await basis(p, "probe_ohne"));
    await schalter({ [ERSATZ]: "an" });
  });
});

describe("C · le contrôle", () => {
  it("chaque cause une fois, l'alarme à trois personnes compte une fois, la paie n'y est pas ; la direction seule lit", async () => {
    await leer(); await schalter(ALLE_AN);
    await auftrag("j", { stufe: 3, tage: 3 }); await auftrag("j-lohn", { stufe: 3, tage: 3, ablauf: "D1.lohn.probe" }); await auftrag("v", { tage: 8 }); await auftrag("f", { status: "fehler" }); await auftrag("l", { status: "faellig", tage: 2 });
    await fakt("kompass:alt:1", { tage: 8, inhaber: ["qm"] }); await fakt("ereignis:probe:1", { quelle: "ereignis", tage: 20, inhaber: ["qm"] });
    await q("insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, traeger, frist) values ('probe_ab', 1, 'a1', 'motor', null, current_date), ('probe_ab', 1, 'a2', 'motor', $1, current_date - 5), ('probe_ab', 1, 'a3', 'motor', $1, current_date + 5), ('probe_ab', 1, 'a4', 'motor', $2, current_date + 5)", [KONTEN.qm.sub, KONTEN.inaktiv.sub]);
    await q("insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, erstellt_am) values ('schliessen:probe', 'schliessen', 'probe_ab', 1, 'a2', 1, 'vorgeschlagen', now() - interval '3 days')");
    for (const w of ["chefin", "master", "einsatzleiter"]) await glocke(w, { id: "krit:1", prio: "kritisch", tage: 5, an: `dispo:${w}` });
    await glocke("lohn", { id: "krit:lohn", prio: "kritisch", tage: 5, an: "dispo:lohn" }); await glocke("inaktiv", { id: "zu:1", tage: 2 });
    expect(await ursachen()).toEqual({ schritt_ohne_person: 2, schritt_ueberfaellig: 1, schritt_wartet_ja: 1, auftrag_wartet_ja: 1, auftrag_vorschlag: 1, auftrag_fehler: 1, auftrag_liegt: 1,
      fakt_alt: 1, ereignis_offen: 1, glocke_konto_zu: 1, glocke_kritisch: 1 });
    const r = await rufe("chefin", "public.zwilling_stau_lesen()");
    expect(r.anzahl).toBe(12); expect(r.ursachen[0]).toMatchObject({ id: "schritt_ohne_person", anzahl: 2, profil: "chefin" }); expect(r.ereignisse).toHaveLength(1);
    for (const w of ["einsatzleiter", "verwaltung", "ma", "inaktiv", "anon"]) expect(await code(rufe(w, "public.zwilling_stau_lesen()")), w).toBe("42501");
    for (const f of ["zwilling_stau_ticken(now())", "zwilling_stau_aufraeumen(now())", "zwilling_stau_rechnen(now())", "zwilling_auftrag_aufraeumen(now())"]) expect(await code(rufe("chefin", `public.${f}`)), f).toBe("42501");
  });
  it("chaque cause a un moyen d'être fermée : après les gestes et le passage du serveur, il ne reste rien", async () => {
    const id = async (k) => (await q("select id from public.zwilling_auftraege where schluessel = $1", [k]))[0].id;
    await rufe("chefin", "public.zwilling_auftrag_nein($1)", [await id("j")]); await rufe("chefin", "public.zwilling_auftrag_nein($1)", [await id("v")]);
    await rufe("chefin", "public.zwilling_auftrag_fehler_klaeren($1, 'verwerfen')", [await id("f")]); await rufe("chefin", "public.zwilling_auftrag_erledigt($1, true)", [await id("l")]);
    await rufe("chefin", "public.zwilling_fakt_schliessen('ereignis:probe:1')");
    await als(W, "chefin", () => W.query("update public.notifications set bestaetigt_am = now(), gelesen_am = now() where empfaenger_id = $1 and quelle_id = 'krit:1'", [KONTEN.chefin.sub]));
    expect(await ursachen()).toMatchObject({ glocke_kritisch: 1 });   // les deux autres personnes ne l'ont pas encore vue
    await q("update public.notifications set bestaetigt_am = now() where quelle_id = 'krit:1'");
    await q("update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = 'motor'"); await q("update public.netz_motor_aktionen set zustand = 'ausgefuehrt'");
    expect(await eins("select public.zwilling_stau_aufraeumen(now()) r")).toMatchObject({ fakten: 1, glocken: 1, uebernommen: 1 });
    expect(await q("select ende, offen from public.zwilling_fakten where id = 'kompass:alt:1'")).toEqual([{ ende: "nicht_mehr_gemeldet", offen: false }]);
    // la cloche du compte fermé : retirée avec la raison, reprise par la Geschäftsführung d'aujourd'hui
    expect(await q("select empfaenger_id e, zurueckgezogen_am is not null z, daten ->> 'zurueck_grund' g from public.notifications where quelle_id = 'zu:1' order by z")).toEqual([
      { e: KONTEN.chefin.sub, z: false, g: null }, { e: KONTEN.inaktiv.sub, z: true, g: "konto_inaktiv" }]);
    expect(await ursachen()).toEqual({});
  });
  it("une cloche par jour à la Geschäftsführung, à partir de 7 h de Berlin, une seule ligne ; retirée quand tout avance", async () => {
    await leer(); const f = await auftrag("f", { status: "fehler" });
    const tick = (t) => eins("select public.zwilling_stau_ticken($1::timestamptz) r", [t]), n = () => q("select empfaenger_id e, text, zurueckgezogen_am is null offen from public.notifications where quelle_id = 'zwilling_stau'");
    expect(await tick("2027-01-04T05:30:00Z")).toMatchObject({ anzahl: 1, glocken: 0 });   // 6:30 à Berlin
    expect(await tick("2027-01-04T06:38:00Z")).toMatchObject({ glocken: 1 }); expect(await tick("2027-01-04T07:38:00Z")).toMatchObject({ glocken: 0 });
    expect(await tick("2027-01-05T06:38:00Z")).toMatchObject({ glocken: 1 });
    expect(await n()).toEqual([{ e: KONTEN.chefin.sub, text: "1 Punkt geht nicht weiter (Stand 05.01.2027). Die Gründe stehen in der Zwilling-Steuerung.", offen: true }]);
    await rufe("chefin", "public.zwilling_auftrag_fehler_klaeren($1, 'verwerfen')", [f]);
    expect(await tick("2027-01-05T08:38:00Z")).toMatchObject({ anzahl: 0 }); expect((await n())[0].offen).toBe(false);
    expect(await q("select tag::text t, anzahl from public.zwilling_stau_tage order by tag")).toEqual([{ t: "2027-01-04", anzahl: 1 }, { t: "2027-01-05", anzahl: 0 }]);
  });
});

describe("E · rien n'attend sans fin", () => {
  it("14 jours sans réponse : abgelaufen ; revient après 7 jours si le fait existe encore, avec 14 jours neufs ; la paie, un dossier et le niveau 4 restent", async () => {
    await leer(); await schalter(ALLE_AN);
    const alt = await auftrag("x:1", { tage: 15 }), jung = await auftrag("x:2", { tage: 13 }), lohn = await auftrag("x:3", { tage: 40, ablauf: "D1.lohn.probe" }), dossier = await auftrag("v2dossier:a", { stufe: 3, tage: 40 }), vier = await auftrag("x:4", { stufe: 4, status: "einspruch_frist", tage: 40 });
    expect(await eins("select public.zwilling_auftrag_frist(now()) r")).toBe(1);
    expect(await stand(alt)).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "abgelaufen" }, entschieden_von: null });
    expect([(await stand(jung)).status, (await stand(lohn)).status, (await stand(dossier)).status, (await stand(vier)).status]).toEqual(["vorschlag", "vorschlag", "wartet_ja", "einspruch_frist"]);
    const sehen = () => rufe("chefin", "public.zwilling_auftraege_gesehen($1::text[])", [["x:1"]]);
    expect(await sehen()).toMatchObject({ zurueck: 0 });
    await q("update public.zwilling_auftraege set entschieden_am = now() - interval '8 days' where id = $1", [alt]);
    expect(await sehen()).toMatchObject({ zurueck: 1 }); expect((await stand(alt)).status).toBe("vorschlag");
    expect(await eins("select public.zwilling_auftrag_frist(now()) r")).toBe(0);
    expect(await eins("select public.zwilling_auftrag_frist(now() + interval '14 days 1 hour') r")).toBe(2);
    await schalter({ [AUF]: "aus" }); expect(await eins("select public.zwilling_auftrag_frist(now() + interval '90 days') r")).toBe(0);
  });
  it("une vieille information du bureau est retirée, jamais effacée ; ce qui demande un geste, le Mitarbeiter, le récent et kritisch restent ; clé AUS : rien", async () => {
    await leer(); await schalter(ALLE_AN); const ABL = "zwilling:meldungen_ablegen_1223";
    await glocke("chefin", { id: "a", typ: "zuweisung_status", tage: 20 }); await glocke("chefin", { id: "b", typ: "zuweisung_status", tage: 10 }); await glocke("chefin", { id: "c", typ: "ma_absage", tage: 20 });
    await glocke("chefin", { id: "d", typ: "zuweisung_status", prio: "kritisch", tage: 20 }); await glocke("ma", { id: "e", typ: "antrag_entschieden", tage: 20, an: "ma:1" });
    expect(await eins("select public.zwilling_meldungen_ablegen(now()) r")).toBe(0);
    await schalter({ [ABL]: "an" }); expect(await eins("select public.zwilling_stau_aufraeumen(now()) r")).toMatchObject({ abgelegt: 1, abgelaufen: 0 }); await schalter({ [ABL]: "aus" });
    expect(await q("select quelle_id i, zurueckgezogen_am is not null z, daten ->> 'zurueck_grund' g from public.notifications order by quelle_id")).toEqual([
      { i: "a", z: true, g: "info_abgelegt" }, ...["b", "c", "d", "e"].map((i) => ({ i, z: false, g: null }))]);
  });
  it("450 cloches chez un compte fermé : 400 à ce passage, le reste au suivant ; chacune a sa copie, aucune n'est perdue", async () => {
    await leer(); await schalter(ALLE_AN);
    await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id, created_at) select $1, 'dispo:qm', 'probe_blockade', 'wichtig', 'Probe', 'viel:' || i, now() - interval '2 days' from generate_series(1, 450) i", [KONTEN.inaktiv.sub]);
    const tick = () => eins("select public.zwilling_stau_aufraeumen(now()) r");
    expect(await tick()).toMatchObject({ glocken: 400, uebernommen: 400 }); expect(await tick()).toMatchObject({ glocken: 50, uebernommen: 50 }); expect(await tick()).toMatchObject({ glocken: 0, uebernommen: 0 });
    expect(await q("select count(distinct quelle_id)::int n from public.notifications where zurueckgezogen_am is null and quelle_id like 'viel:%' and empfaenger_id = $1", [KONTEN.qm.sub])).toEqual([{ n: 450 }]);
  });
  it("Bewertung tranchée, Nachweis repris, Absage d'un jour passé : retirés avec la raison ; ce qui attend vraiment reste ; clé AUS ou source illisible : rien", async () => {
    await leer(); await schalter(ALLE_AN); const ABL = "zwilling:meldungen_ablegen_1223";
    const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, v]);
    await setzen("state:notation", JSON.stringify({ notenVorschlaege: [{ id: "n1", status: "angenommen" }, { id: "n2", status: "vorgeschlagen" }] }));
    await setzen("state:verwaltung", JSON.stringify({ maDokumente: [{ id: "dok-q-p1" }] }));
    for (const [typ, id] of [["notenvorschlag_offen", "notenvorschlag:n1"], ["notenvorschlag_offen", "notenvorschlag:n2"], ["notenvorschlag_offen", "notenvorschlag:n9"], ["nachweis_eingereicht", "nachweis-eingereicht:p1"], ["nachweis_eingereicht", "nachweis-eingereicht:p2"]]) await glocke("chefin", { id, typ, tage: 1 });
    const absage = (id, tag) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, created_at) values ($1, 'dispo:chefin', 'ma_absage', 'wichtig', 'Absage', $2, $3, now() - interval '3 days')", [KONTEN.chefin.sub, tag, id]);
    const tagIn = async (n) => eins("select to_char((now() at time zone 'Europe/Berlin')::date + $1::int, 'DD.MM.') r", [n]);
    await absage("a:gestern", `✋ ABSAGE · Übung Nord · Montag ${await tagIn(-1)}: kommt am ${await tagIn(5)} wieder`); await absage("a:heute", `✋ ABSAGE · Übung Nord · Montag ${await tagIn(0)}: Grund`); await absage("a:ohne", "✋ ABSAGE · Übung Nord · Montag: am 01.01.2020 schon");
    expect(await eins("select public.zwilling_meldungen_erledigt(now()) r")).toBe(0);
    await schalter({ [ABL]: "an" }); expect(await eins("select public.zwilling_stau_aufraeumen(now()) r")).toMatchObject({ erledigt: 3 });
    expect(await q("select quelle_id i, daten ->> 'zurueck_grund' g from public.notifications where zurueckgezogen_am is not null order by 1")).toEqual([{ i: "a:gestern", g: "vorbei" }, { i: "nachweis-eingereicht:p1", g: "erledigt" }, { i: "notenvorschlag:n1", g: "erledigt" }]);
    await setzen("state:verwaltung", "kaputt"); expect(await eins("select public.zwilling_meldungen_erledigt(now()) r")).toBe(0); await setzen("state:verwaltung", "{}"); await schalter({ [ABL]: "aus" });
    const tag = (txt, am) => eins("select public.zwilling_absage_tag($1, $2::timestamptz)::text r", [txt, am]);
    expect(await tag("✋ ABSAGE · B · Freitag 02.01.: x", "2026-12-28T10:00:00Z")).toBe("2027-01-02"); expect(await tag("✋ ABSAGE · B · Freitag 31.12.2026: x", "2026-12-28T10:00:00Z")).toBe("2026-12-31"); expect(await tag("✋ ABSAGE · B · Freitag 31.02.: x", "2026-12-28T10:00:00Z")).toBe(null);
  });
  it("les dossiers des Abläufe supprimés : compter, fermer avec la raison, revenir à l'identique ; un dossier d'aujourd'hui et la paie restent", async () => {
    const d = (m) => ({ id: `funktion_folge:${m}:a1`, kette: "funktion_folge", schritte: [], abgebrochen: null, kontext: { folge: { modell: { id: m }, schritte: [{ nr: 1 }] } } });
    const auf = (m, n, status = "offen") => ({ id: `kette:funktion_folge:${m}:a1:folge_${n}`, status, titel: "Probe" });
    const ketten = [d("arbeitsunfall"), d("d9_heute"), d("monatsabschluss_lohn")], koord = { todos: [auf("arbeitsunfall", 1, "erledigt"), auf("arbeitsunfall", 2), auf("d9_heute", 1), { id: "frei", status: "offen" }], rest: { a: 1 } };
    const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
    await setzen("state:ketten", ketten); await setzen("state:koordination", koord);
    const les = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value), nur = async () => [await les("state:ketten"), await les("state:koordination")];
    const vorher = await nur();
    await schalter({ "hotfix:alt_weg_1217": "aus" }); expect(await code(q("select public.zwilling_alte_dossiers_schliessen(true)"))).toBe("55000"); await schalter({ "hotfix:alt_weg_1217": "an" });
    expect(await eins("select public.zwilling_alte_dossiers_schliessen() r")).toEqual({ ausgefuehrt: false, dossiers: 1, aufgaben: 1, offen_vorher: 3 }); expect(await nur()).toEqual(vorher);
    expect(await eins("select public.zwilling_alte_dossiers_schliessen(true) r")).toEqual({ ausgefuehrt: true, dossiers: 1, aufgaben: 1, offen_vorher: 3, offen_nachher: 2 });
    const [k, t] = await nur();
    expect(k[0].abgebrochen).toMatchObject({ grund: "Ablauf entfernt am 17.12.2026" }); expect(k.slice(1)).toEqual(vorher[0].slice(1));
    expect(t.todos.map((x) => x.status)).toEqual(["erledigt", "storniert", "offen", "offen"]); expect(t.rest).toEqual({ a: 1 });
    expect(await eins("select public.zwilling_alte_dossiers_schliessen(true) r")).toMatchObject({ ausgefuehrt: false, dossiers: 0 });
    expect(await eins("select public.zwilling_alte_dossiers_zurueck() r")).toEqual({ dossiers: 1, aufgaben: 1 }); expect(await nur()).toEqual(vorher);
    for (const f of ["zwilling_alte_dossiers_schliessen(true)", "zwilling_alte_dossiers_zurueck()", "zwilling_meldungen_ablegen(now())", "zwilling_auftrag_frist(now())"]) expect(await code(rufe("master", `public.${f}`)), f).toBe("42501");
  });
});

describe("E2 · une vieille information n'est pas un travail (144200)", () => {
  it("même kritisch, plus de 14 jours : retirée avec la raison ; ce qui attend quelqu'un, la paie et un Mitarbeiter restent", async () => {
    const AN = "zwilling:meldungen_ablegen_1223"; await leer(); await q("delete from public.notifications"); await alleAus();
    const K = { prio: "kritisch", tage: 30 }, akt = async (anlass, stand) => { await q("insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, stand, geschlossen_am) values ('probe', 1, $1, 'motor', $2, $3)", [anlass, stand, stand === "offen" ? null : new Date().toISOString()]);
      return "netz:motor:" + (await eins("insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand) values ($1, 'erinnern', 'probe', 1, $2, 1, 'ausgefuehrt') returning id r", ["probe:" + anlass, anlass])); };
    const zu = await akt("an:zu", "geschlossen"), auf = await akt("an:auf", "offen");
    const LISTE = [["recht", { typ: "recht_geaendert", ...K }], ["bau", { typ: "baustelle_geloescht", ...K }], ["prob", { typ: "schicht_problem", ...K }], ["recht-neu", { typ: "recht_geaendert", prio: "kritisch", tage: 13 }],
      ["ae-alt", { typ: "schicht_aenderung", ...K }], ["ae-neu", { typ: "schicht_aenderung", ...K }], ["ae-ohne", { typ: "schicht_aenderung", ...K }], ["lohn", { typ: "recht_geaendert", an: "dispo:lohn", ...K }],
      [zu, { typ: "netz_motor", tage: 2 }], [auf, { typ: "netz_motor", tage: 30 }], ["netz:digest:x:1", { typ: "netz_motor", tage: 30 }], ["netz:digest:x:2", { typ: "netz_motor", tage: 3 }],
      ["aufgabe-zugewiesen:t:1:chefin", { typ: "aufgabe_zugewiesen", ...K }], ["aufgabe-zugewiesen:t2:chefin", { typ: "aufgabe_zugewiesen", ...K }], ["antrag", { typ: "antrag_neu", ...K }], ["not", { typ: "ma_notfall", ...K }], ["nach", { typ: "dispo_nachricht", ...K }]];
    for (const [id, o] of LISTE) await glocke("chefin", { id, ...o }); await glocke("ma", { id: "ma", typ: "schicht_problem", ...K });
    await q("update public.notifications set ziel = '{\"weekTag\":\"26.10-01.11.26\"}' where quelle_id = 'ae-alt'"); await q("update public.notifications set ziel = '{\"weekTag\":\"28.12-03.01.2099\"}' where quelle_id = 'ae-neu'");
    await q("insert into public.app_state (key, value, version) values ('state:koordination', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ todos: [{ id: "t:1", status: "erledigt" }, { id: "t2", status: "offen" }] })]);
    const jetzt = "'2026-12-23T16:00:00Z'::timestamptz"; await q(`update public.notifications set created_at = created_at - (now() - ${jetzt})`);
    expect(await eins(`select public.zwilling_auskunft_ablegen(${jetzt}) r`)).toBe(0);
    await schalter({ [AN]: "an" }); expect(await eins(`select public.zwilling_auskunft_ablegen(${jetzt}) r`)).toBe(7); expect(await eins(`select public.zwilling_auskunft_ablegen(${jetzt}) r`)).toBe(0);
    const weg = Object.fromEntries((await q("select quelle_id, daten ->> 'zurueck_grund' g from public.notifications where zurueckgezogen_am is not null")).map((x) => [x.quelle_id, x.g]));
    expect(weg).toEqual({ recht: "info_abgelegt", bau: "info_abgelegt", prob: "info_abgelegt", "ae-alt": "vorbei", [zu]: "erledigt", "netz:digest:x:1": "info_abgelegt", "aufgabe-zugewiesen:t:1:chefin": "erledigt" });
    expect(await eins("select count(*)::int r from public.notifications")).toBe(LISTE.length + 1);
    await q("update public.app_state set value = '{}' where key = 'state:koordination'"); await schalter({ [AN]: "aus" }); expect(await code(rufe("master", "public.zwilling_auskunft_ablegen(now())"))).toBe("42501");
  });
});

describe("F · la requête de preuve pour COORD2 (blockaden-1223-NACHWEIS.sql)", () => {
  it("se lit avant et après le passage : les nombres tombent où c'est promis, le reste est dit, rien n'est écrit", async () => {
    const SQL = lies("docs/plan-1217/compte2/besoins/blockaden-1223-NACHWEIS.sql"), zahlen = async () => Object.fromEntries((await q(SQL)).map((z) => [z.nr, z.jetzt]));
    const KLEIN = { [AUF]: "an", "zwilling:meldungen_ablegen_1223": "an", "hotfix:alt_weg_1217": "an" };
    await leer(); await alleAus(); await q("delete from public.app_state where key = 'state:ketten'");
    await q("insert into public.app_state (key, value, version) values ('state:ketten', $1, 1)", [JSON.stringify([{ id: "funktion_folge:arbeitsunfall:a1", kette: "funktion_folge", abgebrochen: null, kontext: {} }, { id: "funktion_folge:d9_heute:a1", kette: "funktion_folge", abgebrochen: null }])]);
    await auftrag("st.feldAendern:m1:adresse", { tage: 3 }); await auftrag("st.feldAendern:m1:iban", { tage: 1 }); await auftrag("x:alt", { tage: 20 }); await auftrag("x:lohn", { tage: 20, ablauf: "D1.lohn.probe" });
    for (const [id, o] of [["i", { typ: "zuweisung_status", prio: "info", tage: 20 }], ["j", { typ: "zuweisung_status", prio: "info", tage: 2 }], ["w", {}], ["k", { prio: "kritisch" }]]) await glocke("chefin", { id, ...o });
    await glocke("inaktiv", { id: "zu", tage: 40 }); await fakt("kompass:alt:9", { tage: 9 });
    expect(await zahlen()).toEqual({ 1: 4, 2: 2, 3: 3, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 0, 11: 0 });
    await schalter(KLEIN); await eins("select public.zwilling_stau_aufraeumen(now()) r"); await eins("select public.zwilling_alte_dossiers_schliessen(true) r");
    expect(await zahlen()).toEqual({ 1: 3, 2: 2, 3: 1, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 4, 11: 2 });
    await schalter({ "zwilling:meldungen_ablegen_1223": "aus" });
    expect(SQL.replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|alter|create|grant)\b/i);
  });
});

describe("F2 · ligne 2, quelles sortes (blockaden-1223-ZEILE2.sql)", () => {
  it("compte par sorte ce que la ligne 2 compte, seulement pour le compte le plus chargé", async () => {
    const SQL = lies("docs/plan-1217/compte2/besoins/blockaden-1223-ZEILE2.sql"), NACH = lies("docs/plan-1217/compte2/besoins/blockaden-1223-NACHWEIS.sql"); await leer();
    await q("delete from public.notifications");
    for (const [id, o] of [["a", { typ: "t_eins" }], ["b", { typ: "t_eins", tage: 400 }], ["c", { typ: "t_zwei", prio: "kritisch" }], ["d", { typ: "t_info", prio: "info" }]]) await glocke("chefin", { id, ...o });
    await glocke("master", { id: "m", typ: "t_master" });
    const z = await q(SQL); expect(z.map((x) => [x.typ, x.prioritaet, x.anzahl]).sort()).toEqual([["t_eins", "wichtig", 2], ["t_zwei", "kritisch", 1]]);
    expect(z.reduce((s, x) => s + x.anzahl, 0)).toBe((await q(NACH)).find((x) => x.nr === 2).jetzt);
    expect(SQL.replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|alter|create|grant)\b/i);
  });
});

describe("G · la lecture du registre (blockaden-1223-LECTURE.sql)", () => {
  it("compte les pièces sans rattachement ouvert ; un rattachement clos ne compte pas, une pièce effacée non plus", async () => {
    const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
    await setzen("state:dokumentregister", [["a", "tb"], ["b", "tb"], ["c", "tb"], ["d", null], ["x", "tb", true]].map(([wurzel, modul, geloescht = false]) => ({ wurzel, geloescht, herkunft: { modul } })));
    await setzen("state:dokumentregister_zeiger", [{ wurzel: "a", herkunft: "quelle", geschlossenAm: null }, { wurzel: "b", herkunft: "vorschlag", geschlossenAm: "2026-12-01T00:00:00Z" }]);
    expect(await q(lies("docs/plan-1217/compte2/besoins/blockaden-1223-LECTURE.sql"))).toEqual([{ modul: "tb", im_register: 3, durchsuchbar: 2, je_vorgeschlagen: 1 }, { modul: "ohne Modul", im_register: 1, durchsuchbar: 1, je_vorgeschlagen: 0 }]);
  });
});

describe("D · retour", () => {
  it("inverses dans l'ordre, puis re-aller", async () => {
    const lesen = "select md5(pg_get_functiondef('public.zwilling_fakten_lesen()'::regprocedure)) || md5(pg_get_functiondef('public.netz_motor_empfaenger(integer,text,date)'::regprocedure)) r", mit = await eins(lesen);
    for (const s of [...ZURUECK].reverse()) await W.exec(s);
    expect(await eins("select to_regprocedure('public.zwilling_stau_ticken(timestamptz)') is null and to_regprocedure('public.netz_motor_empfaenger_basis(integer,text,date)') is null r")).toBe(true);
    expect((await eins("select prosrc r from pg_proc where oid = 'public.zwilling_fakten_lesen()'::regprocedure"))).not.toContain("ersetzt");
    for (const s of HIN) await W.exec(s); for (const s of HIN) await W.exec(s);
    expect(await eins(lesen)).toBe(mit);
  });
});
