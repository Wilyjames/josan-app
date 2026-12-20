// ============================================================
//  W4 « RLS-Lesen » (27.10.2026) — ce que chaque profil LIT des clés
//  personnelles, par la porte REST (rôle authenticated, RLS active).
//  Migrations 20261027040010 … 040300. Le banc mesure D'ABORD l'état d'avant
//  (le Mitarbeiter lit tout : le rouge), puis pose les quatre fichiers :
//   ① les quinze profils Dispo lisent toujours les quatre clés ENTIÈRES
//     (fuelreq : par leur part depuis 040780, sans les € des autres) ;
//   ② le Mitarbeiter ne lit plus la ligne, et sa part par
//     app_state_eigen_lesen — rien d'un collègue (ni id, ni nom) ;
//   ③ il écrit sa part par app_state_eigen_schreiben : ce qu'il ne voit pas
//     reste, ce qui n'est pas à lui lève 42501, une version périmée PT409 ;
//   ④ le blob entier ne s'écrit plus par lui (REST) ;
//   ⑤ backup:* : config.write ; excel-import plan.write ; vor_monat_oeffnen
//     abschluss.write ;
//   ⑥ les miroirs suivent (fahrzeuge reste ouverte : choix du véhicule) ; ⑦ verlauf_seite ne rend au
//     Mitarbeiter que ce qui le regarde ; ⑧ state:eventlog* reste désarmée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
const MIG = new URL("../../../supabase/migrations/", import.meta.url); // 27.10.2026 — lire le corps des migrations W4

const ERSTE = "20261027040010";
const U = (n) => `00000000-0000-4000-8000-0000000w4${String(n).padStart(3, "0")}`.replace("w", "a");
const MA1 = U(1), MA2 = U(2);
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const SCHLUESSEL = ["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const liest = (sub, key) => als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);

const WERTE = {
  "state:fuelreq": {
    anfragen: [
      { id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-10-01" },
      { id: "a2", maId: "ma-2", name: "Bert Beispiel", status: "eingereicht", createdAt: "2026-10-02" },
      { id: "a3", name: "Anna Muster", status: "eingereicht", createdAt: "2026-09-01" },
    ],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 40 }, { id: "t2", anfrageId: "a2", betrag: 30 }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }, { id: "b2", transaktionId: "t2", status: "eingereicht" }],
    chats: [{ id: "c1", transaktionId: "t1", von: "kraftstoff", text: "Beleg?" }, { id: "c2", transaktionId: "t2", von: "ma", text: "Bert hier" }],
    bewegungen: [{ id: "m1", maId: "ma-1", betrag: -2 }, { id: "m2", maId: "ma-2", betrag: -5 }],
    lohnabzuege: [{ id: "l2", maId: "ma-2", maName: "Bert Beispiel", betrag: 5 }],
    rueckzahlungen: [], konten: { "ma-1": { saldo: -2 }, "ma-2": { saldo: -5 } },
    verbrauchRegeln: { wegToleranzProzent: 5 }, belegverluste: [{ id: "v2", maId: "ma-2" }],
  },
  "state:notation": {
    bewertungEreignisse: [{ id: "e1", mitarbeiterId: "ma-1", delta: -5 }, { id: "e2", mitarbeiterId: "ma-2", delta: -3 }],
    stellungnahmen: [
      { id: "s1", betreff: "Verspätung", baustelle: "B-1", text: "Bert sagt, Anna kam zu spät", verursacher: ["ma-1", "ma-2"],
        schuldfrage: { ma2: "offen" }, status: "offen", createdAt: "2026-10-10", antworten: { "ma-2": { text: "Ich war da." } } },
      { id: "s2", betreff: "Nur Bert", verursacher: ["ma-2"], status: "offen", antworten: {} },
      { id: "s3", betreff: "Nur Anna", verursacher: ["ma-1"], status: "offen", antworten: {} },
    ],
    notenVorschlaege: [{ id: "n2", mitarbeiterId: "ma-2", quelle: "puenktlichkeit", status: "angenommen", delta: -1 }],
    regeln: { puenktlich: 1 },
  },
  "state:fuhrpark": {
    fahrzeuge: [{ id: "f1", kennzeichen: "K-AA 1", mitarbeiterId: "ma-2" }, { id: "f2", kennzeichen: "K-AA 2", mitarbeiterId: null }],
    zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-2", mitarbeiterName: "Bert Beispiel", von: "2026-10-01", bis: null }],
    protokolle: [{ id: "p1", fahrzeugId: "f1", maId: "ma-2", maName: "Bert Beispiel", art: "uebernahme", km: 1000, unterschriftId: "sig-b" }],
    fuehrerscheine: { "ma-1": { klasse: "B" }, "ma-2": { klasse: "C", entzug: true } },
    versicherungen: [{ id: "v1", fahrzeugId: "f1" }], kfzKosten: [{ id: "k1", betrag: 900 }],
    ereignisse: [{ id: "r2", fahrzeugId: "f1", meldungMaId: "ma-2", meldungVon: "Bert Beispiel" }],
    dokumente: [], fahrzeugAnfragen: [{ id: "q2", maId: "ma-2", maName: "Bert Beispiel", grund: "privat" }],
    einstellungen: { verbrauchAuto: 7 },
  },
  "state:verwaltung": {
    maDokumente: [{ id: "d1", mitarbeiterId: "ma-1", typId: "fs" }, { id: "d2", mitarbeiterId: "ma-2", typId: "au" }],
    dokumentTypen: [{ id: "fs", name: "Führerschein" }],
    urlaubKonto: { "ma-1": { anspruch: 30 }, "ma-2": { anspruch: 24, genommen: 20 } },
    urlaubFreigaben: { x: { maId: "ma-2", maName: "Bert Beispiel" } },
    schulungen: [{ id: "u1", mitarbeiterId: "ma-1", thema: "Gleis" }, { id: "u2", mitarbeiterId: "ma-2", thema: "Bert Spezial" },
      { id: "u3", thema: "Gruppe alle" }],
    kostenPositionen: [{ id: "kp", mitarbeiterId: "ma-2", betrag: 50 }], urlaubVorlage: { fileId: "f-v" },
  },
};
const BACKUPS = ["backup:woche-ersetzen:2026-10-24T10-41-56-023Z", "backup:wiederherstellung_abbruch",
  "backup:excel-import:latest", "backup:vor_monat_oeffnen:latest", "backup:admin_reset:latest"];

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@w4.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@w4.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4.test", d]);
  }
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  for (const k of [...BACKUPS, "state:eventlog"])
    await q("insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing", [k]);
  await q(`insert into public.fahrzeuge (source_key, kennzeichen, aktueller_mitarbeiter_id)
           select 'w4-f1', 'K-W4 1', id from public.mitarbeiter where source_key = 'ma-2'
           union all select 'w4-f2', 'K-W4 2', id from public.mitarbeiter where source_key = 'ma-1'`);
  await q(`insert into public.kraftstoff_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:fuelreq', 'anfragen', 'a2', '{"maId":"ma-2"}')`);

  vorher.maLiest = {};
  for (const k of SCHLUESSEL) vorher.maLiest[k] = await liest(MA1, k);
  vorher.maBackup = await liest(MA1, BACKUPS[0]);
  vorher.maSpiegel = (await als(MA1, () => q("select 1 from public.kraftstoff_kv_eintraege"))).length;

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · lecture des clés personnelles", () => {
  it("le rouge d'avant : un Mitarbeiter lisait les quatre clés, les sauvegardes, les miroirs", () => {
    for (const k of SCHLUESSEL) expect(vorher.maLiest[k], k).toBe(true);
    expect(vorher.maBackup).toBe(true);
    expect(vorher.maSpiegel).toBe(1);
  });

  it("① les quinze profils Dispo lisent toujours les quatre clés entières", async () => {
    // 27.10.2026 (040780) — state:fuelreq : la ligne au Leitstand et à la paie ;
    // les autres profils la lisent entière par leur part (ganz_mit), sans les € des autres.
    const LEITSTAND = ["master", "chefin", "kraftstoff", "lohn"];
    // r35 (27.10.2026, 20261029180500, Koordination A4) : notation/fuhrpark/verwaltung ENTIER pour qui porte
    // *.daten_lesen — désormais les porteurs du menu (+ master, chefin) — ou une exception nommée de la ligne
    // (schreiben.abschluss ; notation : schreiben.durchfuehrung) ; les autres lisent la projection Dispo (non nulle).
    const RECHT = { "state:notation": "notation.daten_lesen", "state:fuhrpark": "fuhrpark.daten_lesen", "state:verwaltung": "verwaltung.daten_lesen" };
    for (const d of DISPO) for (const k of SCHLUESSEL) {
      // DROITS-FUITES B2 (06.11.2026, décision de Proprietaire) : state:verwaltung ENTIÈRE seulement avec dokumente.medizinisch.select.
      const rechte = k === "state:notation" ? [RECHT[k], "schreiben.abschluss", "schreiben.durchfuehrung"]
        : k === "state:verwaltung" ? ["dokumente.medizinisch.select"] : [RECHT[k], "schreiben.abschluss"];
      const soll = k === "state:fuelreq" ? LEITSTAND.includes(d)
        : (await q("select 1 from public.role_permissions where rolle::text = public.rolle_v2($1) and permission = any($2)", [d, rechte])).length > 0;
      expect(await liest(DU[d], k), `${d} ${k}`).toBe(soll);
      if (!soll && k !== "state:fuelreq") expect(await eigen(DU[d], k), `${d} ${k} : projection Dispo`).not.toBeNull();
    }
    expect(await liest(DU.kraftstoff, "state:notation"), "r35 : kraftstoff sans menu Notation").toBe(false);
    const voll = WERTE["state:fuelreq"];
    for (const d of DISPO.filter((x) => !LEITSTAND.includes(x))) {
      const v = (await eigen(DU[d], "state:fuelreq")).value;
      for (const t of ["anfragen", "transaktionen", "belege", "chats"]) expect(v[t], `${d} ${t}`).toEqual(voll[t]);
    }
  });

  it("② le Mitarbeiter ne lit plus la ligne ; sa part ne porte rien d'un collègue", async () => {
    for (const k of SCHLUESSEL) {
      expect(await liest(MA1, k), k).toBe(false);
      const p = await eigen(MA1, k);
      expect(p, k).not.toBeNull();
      expect(p.version).toBe(1);
      const t = JSON.stringify(p.value);
      expect(t, k).not.toMatch(/ma-2|Bert/);
    }
    const f = (await eigen(MA1, "state:fuelreq")).value;
    expect(f.anfragen.map((a) => a.id)).toEqual(["a1", "a3"]);   // a3 : sans id, par le nom
    expect(f.transaktionen.map((x) => x.id)).toEqual(["t1"]);
    expect(f.belege.map((x) => x.id)).toEqual(["b1"]);
    expect(f.chats.map((x) => x.id)).toEqual(["c1"]);
    expect(f.konten).toEqual({ "ma-1": { saldo: -2 } });
    expect(f.verbrauchRegeln).toEqual({ wegToleranzProzent: 5 });
    expect(f.belegverluste).toBeUndefined();

    const n = (await eigen(MA1, "state:notation")).value;
    expect(n.bewertungEreignisse).toBeUndefined();
    expect(n.stellungnahmen.map((s) => s.id)).toEqual(["s1", "s3"]);
    expect(n.stellungnahmen[0]).toEqual({ id: "s1", betreff: "Verspätung", baustelle: "B-1", createdAt: "2026-10-10",
      status: "offen", verursacher: ["ma-1"], antworten: {} });
    // notation-brett 07.11.2026 (20261107132500, N-3 Wortlaut 32) : le barème ne descend plus au MA.
    expect(n.regeln).toBeUndefined();

    const fp = (await eigen(MA1, "state:fuhrpark")).value;
    expect(fp.fahrzeuge.map((x) => x.id)).toEqual(["f1", "f2"]);
    expect(fp.fuehrerscheine).toEqual({ "ma-1": { klasse: "B" } });
    expect(fp.versicherungen).toBeUndefined();
    expect(fp.kfzKosten).toBeUndefined();
    expect(fp.zuordnungen).toEqual([{ id: "z1", fahrzeugId: "f1", von: "2026-10-01", bis: null }]);
    expect(fp.protokolle[0]).toEqual({ id: "p1", fahrzeugId: "f1", art: "uebernahme", km: 1000 });

    const v = (await eigen(MA1, "state:verwaltung")).value;
    expect(v.maDokumente.map((x) => x.id)).toEqual(["d1"]);
    expect(v.urlaubKonto).toEqual({ "ma-1": { anspruch: 30 } });
    expect(v.schulungen.map((x) => x.id)).toEqual(["u1", "u3"]);
    expect(v.urlaubVorlage).toEqual({ fileId: "f-v" });
    expect(v.kostenPositionen).toBeUndefined();
    expect(v.urlaubFreigaben).toBeUndefined();
  });

  it("③ Kraftstoff : sa nouvelle Anfrage passe, rien d'un autre ne bouge, le montant validé reste", async () => {
    const p = await eigen(MA1, "state:fuelreq");
    const neu = { ...p.value,
      anfragen: [...p.value.anfragen.map((a) => (a.id === "a1" ? { ...a, status: "beleg_erhalten", betragFreigegeben: 999 } : a)),
        { id: "a9", maId: "ma-1", name: "Anna Muster", status: "eingereicht" }],
      // 27.10.2026 — un Beleg ne se retire pas (W4 RLS-Schreiben, kein_weg) : le statut change sur place.
      belege: [...p.value.belege.map((b) => (b.transaktionId === "t1" ? { ...b, status: "eingereicht" } : b)), { id: "b9", transaktionId: "t1", status: "eingereicht" }],
      bewegungen: [...p.value.bewegungen, { id: "m9", maId: "ma-1", grund: "korrektur", betrag: -1 }],
      chats: [...p.value.chats, { id: "c9", transaktionId: "t1", von: "ma", text: "anbei" }] };
    await schreibt(MA1, "state:fuelreq", neu, p.version);
    const s = await voll("state:fuelreq");
    expect(s.anfragen.map((a) => a.id)).toEqual(["a1", "a2", "a3", "a9"]);
    expect(s.anfragen[0]).toMatchObject({ status: "beleg_erhalten", betragFreigegeben: 40 });
    expect(s.belege.map((b) => b.id).sort()).toEqual(["b1", "b2", "b9"]);
    expect(s.belege.find((b) => b.id === "b1").status).toBe("eingereicht");
    expect(s.chats.map((c) => c.id)).toEqual(["c1", "c2", "c9"]);
    expect(s.lohnabzuege).toEqual(WERTE["state:fuelreq"].lohnabzuege);
    expect(s.belegverluste).toEqual(WERTE["state:fuelreq"].belegverluste);
    expect(await version("state:fuelreq")).toBe(2);

    const p2 = await eigen(MA1, "state:fuelreq");
    const fremd = await fehler(schreibt(MA1, "state:fuelreq",
      { ...p2.value, anfragen: [...p2.value.anfragen, { id: "a10", maId: "ma-2", name: "Bert Beispiel" }] }, p2.version));
    expect(fremd && fremd.code).toBe("42501");
    const chatFremd = await fehler(schreibt(MA1, "state:fuelreq",
      { ...p2.value, chats: [...p2.value.chats, { id: "c10", transaktionId: "t2", von: "ma", text: "x" }] }, p2.version));
    expect(chatFremd && chatFremd.code).toBe("42501");
    const tx = await fehler(schreibt(MA1, "state:fuelreq",
      { ...p2.value, transaktionen: [...p2.value.transaktionen, { id: "t9", anfrageId: "a9", betrag: 1 }] }, p2.version));
    expect(tx && tx.code).toBe("42501");
    const alt = await fehler(schreibt(MA1, "state:fuelreq", p2.value, 1));
    expect(alt && alt.code).toBe("PT409");
  });

  it("③ notation : sa réponse entre, celle de l'autre reste, le dossier se ferme quand tous ont répondu", async () => {
    const p = await eigen(MA1, "state:notation");
    const neu = { ...p.value, bewertungEreignisse: [],
      stellungnahmen: p.value.stellungnahmen.map((s) => (s.id === "s1"
        ? { ...s, text: "gefälscht", status: "erledigt", antworten: { ...s.antworten, "ma-1": { text: "Stau." }, "ma-2": { text: "überschrieben" } } }
        : s)) };
    await schreibt(MA1, "state:notation", neu, p.version);
    const s = await voll("state:notation");
    const s1 = s.stellungnahmen.find((x) => x.id === "s1");
    expect(s1.text).toBe("Bert sagt, Anna kam zu spät");
    expect(s1.verursacher).toEqual(["ma-1", "ma-2"]);
    expect(s1.antworten).toEqual({ "ma-2": { text: "Ich war da." }, "ma-1": { text: "Stau." } });
    expect(s1.status).toBe("erledigt");
    expect(s.bewertungEreignisse).toHaveLength(2);
    expect(s.notenVorschlaege.map((x) => x.id)).toEqual(["n2"]);

    const p2 = await eigen(MA1, "state:notation");
    // notation-brett 07.11.2026 (20261107132500, N-2) : une proposition sans check-in à lui ne se dépose plus
    // (le chemin du check-in : src/__tests__/notation-brett/notation-ma-vorschlag-legitim-pglite.test.js).
    const ohneCheckin = await fehler(schreibt(MA1, "state:notation", { ...p2.value,
      notenVorschlaege: [...p2.value.notenVorschlaege, { id: "n9", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen", delta: 1 }] }, p2.version));
    expect(ohneCheckin && ohneCheckin.code).toBe("42501");
    const zuGut = await fehler(schreibt(MA1, "state:notation", { ...p2.value,
      notenVorschlaege: [...p2.value.notenVorschlaege, { id: "n10", mitarbeiterId: "ma-1", quelle: "manuell", status: "angenommen", delta: 9 }] }, p2.version));
    expect(zuGut && zuGut.code).toBe("42501");
  });

  it("③ Fuhrpark : il reprend un véhicule et ferme la période d'avant, pas au nom d'un autre", async () => {
    const p = await eigen(MA1, "state:fuhrpark");
    const jetzt = "2026-10-27T08:00:00.000Z";
    const neu = { ...p.value,
      fahrzeuge: p.value.fahrzeuge.map((f) => (f.id === "f1" ? { ...f, mitarbeiterId: "ma-1" } : f)),
      zuordnungen: [...p.value.zuordnungen.map((z) => (z.fahrzeugId === "f1" && !z.bis ? { ...z, bis: jetzt, beendetAm: jetzt } : z)),
        { id: "z9", fahrzeugId: "f1", mitarbeiterId: "ma-1", mitarbeiterName: "Anna Muster", von: jetzt, bis: null }],
      protokolle: [...p.value.protokolle, { id: "p9", fahrzeugId: "f1", maId: "ma-1", art: "uebernahme", km: 1100, unterschriftId: "sig-9" }] };   // train52 : PV neuf signé (audit L6 160000/161400 — « Unterschrift auf dem Telefon ist Pflicht »)
    await schreibt(MA1, "state:fuhrpark", neu, p.version);
    const s = await voll("state:fuhrpark");
    expect(s.fahrzeuge[0].mitarbeiterId).toBe("ma-1");
    expect(s.zuordnungen[0]).toMatchObject({ id: "z1", mitarbeiterName: "Bert Beispiel", bis: jetzt });
    expect(s.zuordnungen[1].id).toBe("z9");
    expect(s.protokolle[0].unterschriftId).toBe("sig-b");
    expect(s.versicherungen).toHaveLength(1);
    expect(s.fuehrerscheine["ma-2"]).toEqual({ klasse: "C", entzug: true });

    const p2 = await eigen(MA1, "state:fuhrpark");
    const anDenAnderen = await fehler(schreibt(MA1, "state:fuhrpark", { ...p2.value,
      fahrzeuge: p2.value.fahrzeuge.map((f) => (f.id === "f2" ? { ...f, mitarbeiterId: "ma-2" } : f)) }, p2.version));
    expect(anDenAnderen && anDenAnderen.code).toBe("42501");
    const fs2 = await fehler(schreibt(MA1, "state:fuhrpark", { ...p2.value,
      fuehrerscheine: { ...p2.value.fuehrerscheine, "ma-1": { klasse: "CE" } } }, p2.version));
    expect(fs2).toBeNull();   // lecture seule : ignoré, pas levé
    expect((await voll("state:fuhrpark")).fuehrerscheine["ma-1"]).toEqual({ klasse: "B" });
  });

  it("③ Verwaltung : lecture seule ; une pièce neuve lève", async () => {
    const p = await eigen(MA1, "state:verwaltung");
    const e = await fehler(schreibt(MA1, "state:verwaltung",
      { ...p.value, maDokumente: [...p.value.maDokumente, { id: "d9", mitarbeiterId: "ma-1" }] }, p.version));
    expect(e && e.code).toBe("42501");
  });

  it("④ le Mitarbeiter n'écrit plus le blob entier par REST", async () => {
    for (const k of SCHLUESSEL) {
      const r = await als(MA1, () => q("select public.app_state_schreibbar($1) s", [k]));
      expect(r[0].s, k).toBe(false);
    }
    for (const d of ["master", "chefin", "fuhrpark"]) {
      const r = await als(DU[d], () => q("select public.app_state_schreibbar('state:fuhrpark') s"));
      expect(r[0].s, d).toBe(true);
    }
  });

  it("⑤ backup:* : config.write ; excel-import plan.write ; vor_monat_oeffnen abschluss.write", async () => {
    for (const d of ["master", "chefin"]) for (const k of BACKUPS) expect(await liest(DU[d], k), `${d} ${k}`).toBe(true);
    for (const d of ["teamleiter", "lohn", "verwaltung", "qm"]) {
      expect(await liest(DU[d], BACKUPS[0]), d).toBe(false);
      expect(await liest(DU[d], BACKUPS[1]), d).toBe(false);
    }
    expect(await liest(MA1, BACKUPS[0])).toBe(false);
    expect(await liest(DU.einsatzleiter, "backup:excel-import:latest")).toBe(true);
    expect(await liest(DU.lohn, "backup:excel-import:latest")).toBe(false);
    expect(await liest(DU.lohn, "backup:vor_monat_oeffnen:latest")).toBe(true);
    expect(await liest(DU.einsatzleiter, "backup:vor_monat_oeffnen:latest")).toBe(false);
    expect(await liest(DU.lohn, "backup:admin_reset:latest")).toBe(false);
  });

  it("⑥ les miroirs suivent la clé ; fahrzeuge reste ouverte", async () => {
    expect((await als(MA1, () => q("select 1 from public.kraftstoff_kv_eintraege"))).length).toBe(0);
    expect((await als(DU.kraftstoff, () => q("select 1 from public.kraftstoff_kv_eintraege"))).length).toBe(1);
    // fahrzeuge reste lisible de tous : le choix du véhicule (invariant db-test)
    expect(await als(MA1, () => q("select source_key from public.fahrzeuge where source_key like 'w4-%'"))).toHaveLength(2);
  });

  it("⑦ verlauf_seite : le Mitarbeiter ne reçoit que ce qui le regarde ; la Dispo tout", async () => {
    const ein = (sub, eintraege) => als(sub, () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(eintraege)]));
    await ein(DU.kraftstoff, [
      { id: "w4ev0001", aktion: "anfrage_angenommen", domaene: "kraftstoff", ref: "a1", details: { maId: "ma-1" } },
      { id: "w4ev0002", aktion: "anfrage_angenommen", domaene: "kraftstoff", ref: "a2", details: { maId: "ma-2", name: "Bert Beispiel" } },
      { id: "w4ev0003", aktion: "meldung", domaene: "notifications", ref: "ma:ma-1", details: {} }]);
    await ein(MA1, [{ id: "w4ev0004", aktion: "antrag_eingereicht", domaene: "antraege", details: {} }]);
    const sieht = async (sub) => (await als(sub, () => q("select id from public.verlauf_seite() where id like 'w4ev%' order by id"))).map((r) => r.id);
    expect(await sieht(MA1)).toEqual(["w4ev0001", "w4ev0003", "w4ev0004"]);
    expect(await sieht(MA2)).toEqual(["w4ev0002"]);
    expect(await sieht(DU.teamleiter)).toEqual(["w4ev0001", "w4ev0002", "w4ev0003", "w4ev0004"]);
  });

  it("⑧ state:eventlog* est posée désarmée ; les autres clés ne bougent pas", async () => {
    // S1 (03.11.2026) : 20261103180290 (EIN) arme la ligne et ferme le journal KV au MA (verlauf = tables).
    const ein = (await q("select lesen_scharf from public.app_state_ma_schalter"))[0]?.lesen_scharf === true;
    expect(await liest(MA1, "state:eventlog")).toBe(!ein);
    const z = (await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:eventlog*'"))[0];
    // r35 (27.10.2026, 20261029180400) : la ligne exige le MENU (ansicht.verlauf) — verlauf.alle_lesen
    // est porté par les 15 profils Dispo (040150). Toujours désarmée (docs/BETRIEB-VERLAUF-TABELLE.md, étape 3).
    expect(z).toEqual({ permission: "ansicht.verlauf", scharf: ein });
    expect((await q("select public.app_state_lese_urteil('state:material') u"))[0].u).toBeNull();
    expect((await q("select permission from public.app_state_lesematrix where grundschluessel = 'state:azkkorrektur'"))[0].permission).toBe("lohn.select");
  });
  // 27.10.2026 — règle du Inhaber : tout droit se règle dans l'app. Retirer
  // une ligne de role_permissions suffit ; aucune liste de rôles côté serveur.
  it("⑨ les droits sont nommés : retirer notation.daten_lesen au qm → sa part seule", async () => {
    const korpus = ["20261027040010", "20261027040200", "20261027040300"]
      .map((v) => fs.readFileSync(new URL(migrationsListe().find((f) => f.startsWith(v)), MIG), "utf8")).join("\n");
    expect(korpus).not.toMatch(/@dispo|<> 'mitarbeiter'/);
    // r35 (27.10.2026) : le teamleiter lit notation aussi par l'exception nommée schreiben.durchfuehrung —
    // la sonde prend qm (menu Notation, aucune exception).
    expect(await liest(DU.qm, "state:notation")).toBe(true);
    await q("delete from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = 'notation.daten_lesen'");
    try {
      expect(await liest(DU.qm, "state:notation")).toBe(false);
      // DROITS-FUITES B2 : state:verwaltung entière seulement avec dokumente.medizinisch.select — le qm lit sa part
      expect(await liest(DU.qm, "state:verwaltung")).toBe(false);
      expect(await eigen(DU.qm, "state:verwaltung")).not.toBeNull();
    } finally {
      await q("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'notation.daten_lesen')");
    }
    expect(await liest(DU.qm, "state:notation")).toBe(true);
  });
});
