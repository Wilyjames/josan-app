// ============================================================
//  DROITS-FUITES B2 (06.11.2026) — LES PIÈCES MÉDICALES DE state:verwaltung,
//  ET LE OUI / NON DU SERVEUR (décision de Wilfrid, option 3).
//
//  Base de bout en bout (toutes les migrations, droits de PRODUCTION,
//  interrupteurs de prod, miroirs KV allumés comme en prod). DF_ROT=1 : la base
//  sans 20261106120500 (le banc rouge).
//   ① la fuite : en Lohn, Einsatzleitung, Teamleiter, QM — et tout profil sans
//     dokumente.medizinisch.select — aucune pièce médicale lisible : ni dans
//     state:verwaltung (REST, part), ni dans ma_dokumente, ni dans
//     ma_dokumente_meta, ni dans les miroirs ;
//   ② ce qui reste : le reste du dossier (congés, coûts, pièces ordinaires) ;
//     les titulaires du droit lisent la ligne entière ;
//   ③ l'écriture par la part : le reste s'écrit, le médical ne bouge pas ;
//     le réécrire, l'effacer ou reclasser son type : 42501 ;
//   ④ planbar_medizinisch : contrôle de rôle ; ÉQUIVALENCE avec
//     verwaltung/logic.js maPlanbar dans les deux régimes (pièce périmée,
//     manquante, valide, non contrôlée, renouvelée, date limite) ; la réponse
//     ne nomme ni type ni échéance ;
//   ⑤ le client : maPlanbar d'un profil sans le droit (dossier projeté +
//     serveur) = maPlanbar avec le dossier complet ; avant la réponse, ou hors
//     ligne : « Prüfung nicht möglich », jamais planbar ; les trois écrans
//     (porte du plan, nichtPlanbar du Teamleiter, Lohnsperren je Baustelle).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import process from "node:process";
import { basisAufbauen, als, code, KONTEN, DF } from "./_basis.js";
import { teilAendern } from "./_teil-schreiben.js";
import { maPlanbar, nichtPlanbar, voraussetzungsFunktionen, funktionsSchluessel } from "../../modules/verwaltung/logic.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinAbwarten, medizinZuruecksetzen, medizinVerdeckt, serverTyp, lokalerTag }
  from "../../modules/verwaltung/medizinUrteil.js";
import { darfEingeplantWerden, planungsKontext } from "../../modules/einsatzsteuerung/logic.js";
import { lohnSperrenBaustelle } from "../../modules/lohn/lohnSperrenBaustelle.js";

const ROT = process.env.DF_ROT === "1";
const VK = "state:verwaltung";
const ALT = "2026-01-15T08:00:00.000Z";     // avant le Stichtag du contrôle : « geprüft » (Bestand)
const NEU = "2026-09-01T08:00:00.000Z";     // après : « ungeprueft » sans contrôle
const TYPEN = [
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["HIB"] },
  { id: "t-ohne", name: "Altbestand ohne Kategorie", kategorie: "", voraussetzungFuerFunktionen: ["SIPO"] },
  { id: "t-null", name: "Medizinisch ohne Funktion", kategorie: "medizinisch", pflicht: 0, voraussetzungFuerFunktionen: [] },
  { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["SIPO"] },
  { id: "t-eh", name: "Erste Hilfe", kategorie: "sonstiges" },
];
const D = (id, ma, typ, x = {}) => ({ id, mitarbeiterId: ma, typId: typ, createdAt: ALT, ...x });
const DOKS = [
  // anna : G25 valable jusqu'au 01.01.2027 ; Psy périmée puis renouvelée mais « unklar »
  D("med-anna-g25", "anna-a", "t-g25", { ablaufAm: "2027-01-01" }),
  D("med-anna-psy1", "anna-a", "t-psy", { ablaufAm: "2026-10-01" }),
  D("med-anna-psy2", "anna-a", "t-psy", { ablaufAm: "2027-06-30", pruefung: { status: "unklar" } }),
  D("frei-anna-sipo", "anna-a", "t-sipo", { ablaufAm: "2027-03-01", notiz: "ordinaire" }),
  // bert : G25 périmée le 30.09.2026
  D("med-bert-g25", "bert-b", "t-g25", { ablaufAm: "2026-09-30" }),
  // carl : rien (fehlt dans le régime strict)
  D("frei-carl-eh", "carl-c", "t-eh", { ablaufAm: "2027-01-01" }),
  // dora : G25 sans échéance, saisie après le Stichtag, jamais contrôlée ; pièce sans catégorie : instant UTC (Berlin : 01.01.2027)
  D("med-dora-g25", "dora-d", "t-g25", { createdAt: NEU }),
  D("med-dora-ohne", "dora-d", "t-ohne", { ablaufAm: "2026-12-31T23:30:00Z" }),
  // emil : G25 supprimée (périmée) + G25 contrôlée ; Psy à une heure locale sans fuseau
  D("med-emil-g25a", "emil-e", "t-g25", { ablaufAm: "2025-01-01", deletedAt: "2026-02-01" }),
  D("med-emil-g25b", "emil-e", "t-g25", { ablaufAm: "2028-01-01", createdAt: NEU, pruefung: { status: "geprueft" } }),
  D("med-emil-psy", "emil-e", "t-psy", { ablaufAm: "2027-01-01T00:30:00" }),
  D("med-emil-null", "emil-e", "t-null", { ablaufAm: "2020-01-01" }),
  // fritz : pièce d'un type inconnu (cachée aussi, comme « non classée »)
  D("med-fritz-x", "fritz-f", "t-weg", { ablaufAm: "2020-01-01" }),
];
const MED_IDS = DOKS.filter((d) => d.id.startsWith("med-")).map((d) => d.id);
const FREI_IDS = DOKS.filter((d) => d.id.startsWith("frei-")).map((d) => d.id);
const VERWALTUNG = {
  dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: { "anna-a": ["SIPO", "HIB"] },
  urlaubKonto: { "anna-a": { anspruch: 30 } }, kostenPositionen: [{ id: "k1", betrag: 10 }],
  schulungen: [], medizinischZugriffe: [{ id: "z1", dokumentId: "med-anna-g25", akteur: "Verwaltung" }],
};
const LEUTE = ["anna-a", "bert-b", "carl-c", "dora-d", "emil-e", "fritz-f"];
const STAMM = (regel) => ({ mitarbeiter: LEUTE.map((id) => ({ id, name: id })), ...(regel ? { dokumentRegel: regel } : {}) });

const UUID = { tmed: "c0000000-0000-4000-8000-0000000000e1", tfrei: "c0000000-0000-4000-8000-0000000000e2",
  dmed: "d0000000-0000-4000-8000-0000000000f1", dfrei: "d0000000-0000-4000-8000-0000000000f2", ma: "a0000000-0000-4000-8000-000000000001" };

const NICHT_MED = Object.keys(KONTEN).filter((n) => !["master", "chefin", "verwaltung", "ma"].includes(n));
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const voll = async () => JSON.parse((await q("select value from public.app_state where key = $1", [VK]))[0].value);
const enthaeltMed = (text) => MED_IDS.filter((id) => String(text || "").includes(id));

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? [DF.B2] : [] });
  await setzen("app:stammdaten", STAMM(null));
  // les miroirs de prod (kv_spiegel verwaltung + verwaltung_dokumente = an)
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ verwaltung: "an", verwaltung_dokumente: "an" })]);
  await setzen(VK, VERWALTUNG);
  await q("select public.kv_spiegel_angleichen('verwaltung', true)").catch(() => null);
  // la table ma_dokumente : une pièce médicale, une ordinaire
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name) values ($1, 'anna') on conflict do nothing", [UUID.ma]);
  await q("insert into public.dokument_typen (id, name, kategorie) values ($1, 'G25 (Tabelle)', 'medizinisch'), ($2, 'Erste Hilfe (Tabelle)', 'sonstiges') on conflict do nothing", [UUID.tmed, UUID.tfrei]);
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $3, $4, current_date + 90), ($2, $3, $5, current_date + 90) on conflict do nothing",
    [UUID.dmed, UUID.dfrei, UUID.ma, UUID.tmed, UUID.tfrei]);
  await db.exec("set session_replication_role = origin");
}, 1800000);
afterAll(async () => { medizinZuruecksetzen(); if (db) await db.close(); });

describe("B2 · ① plus aucune pièce médicale pour qui n'a pas dokumente.medizinisch.select", () => {
  it("le décor n'est pas vide : la ligne, la table et (s'il est armé) le miroir portent les pièces médicales", async () => {
    expect(enthaeltMed(JSON.stringify(await voll()))).toEqual(MED_IDS);
    expect((await q("select count(*)::int n from public.ma_dokumente where id = $1", [UUID.dmed]))[0].n).toBe(1);
  });
  for (const n of NICHT_MED) {
    it(`${n} : ni la ligne REST, ni la part, ni ma_dokumente, ni ma_dokumente_meta, ni un miroir`, async () => {
      const r = await als(db, n, async () => {
        const rest = await q("select value from public.app_state where key = $1", [VK]);
        const teil = (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r;
        const tab = await q("select to_jsonb(d)::text t from public.ma_dokumente d");
        const meta = await q("select to_jsonb(m)::text t from public.ma_dokumente_meta m").catch(() => []);
        const spiegel = [];
        for (const { t } of await q("select table_name t from information_schema.tables where table_schema = 'public' and (table_name like 'kvs%verwaltung%' or table_name like '%_kv_%verwaltung%')")) {
          spiegel.push(...(await q(`select to_jsonb(x)::text t from public.${t} x`).catch(() => [])).map((z) => z.t));
        }
        return { rest: rest.map((x) => x.value).join(""), teil: teil ? teil.value : "", tab, meta, spiegel };
      });
      expect(enthaeltMed(r.rest), "REST").toEqual([]);
      expect(enthaeltMed(r.teil), "part").toEqual([]);
      expect(r.tab.filter((x) => x.t.includes(UUID.dmed)), "ma_dokumente").toEqual([]);
      expect(r.meta.filter((x) => x.t.includes(UUID.dmed)), "ma_dokumente_meta").toEqual([]);
      expect(r.spiegel.filter((t) => enthaeltMed(t).length || t.includes(UUID.dmed)), "miroirs").toEqual([]);
      expect(r.teil, "ni le journal des accès médicaux").not.toContain("medizinischZugriffe");
    });
  }
});

describe("B2 · ② aucune lecture légitime perdue", () => {
  it("Verwaltung, Administrator, GF : la ligne entière, pièces médicales comprises", async () => {
    for (const n of ["verwaltung", "master", "chefin"]) {
      const t = await als(db, n, async () => (await q("select value from public.app_state where key = $1", [VK])).map((x) => x.value).join(""));
      expect(enthaeltMed(t), n).toEqual(MED_IDS);
    }
  });
  it("Lohn, EL, TL, QM : le reste du dossier — pièces ordinaires, congés, coûts, catalogue complet des types", async () => {
    for (const n of ["lohn", "einsatzleiter", "teamleiter", "qm"]) {
      const r = await als(db, n, async () => (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r);
      const v = JSON.parse(r.value);
      expect(v.maDokumente.map((d) => d.id).sort(), n).toEqual(FREI_IDS.sort());
      expect(v.maDokumente.find((d) => d.id === "frei-anna-sipo").notiz, `${n} : la note d'une pièce ordinaire`).toBe("ordinaire");
      expect(v.urlaubKonto, n).toEqual(VERWALTUNG.urlaubKonto);
      expect(v.kostenPositionen, n).toEqual(VERWALTUNG.kostenPositionen);
      expect(v.dokumentTypen, `${n} : les types (sans personne) restent — la question se pose sur eux`).toEqual(TYPEN);
    }
  });
});

describe("B2 · ③ l'écriture par la part : le reste s'écrit, le médical ne bouge pas", () => {
  const el = (fn) => als(db, "einsatzleiter", fn);
  it("l'Einsatzleitung ajoute une pièce ordinaire et touche un compte de congés : écrit, les pièces médicales identiques", async () => {
    const vorher = (await voll()).maDokumente.filter((d) => MED_IDS.includes(d.id));
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, urlaubKonto: { ...v.urlaubKonto, "anna-a": { anspruch: 31 } },
      maDokumente: [...v.maDokumente, D("frei-bert-eh", "bert-b", "t-eh", { ablaufAm: "2027-02-01" })] }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const nach = await voll();
    expect(nach.urlaubKonto["anna-a"].anspruch).toBe(31);
    expect(nach.maDokumente.some((d) => d.id === "frei-bert-eh")).toBe(true);
    expect(nach.maDokumente.filter((d) => MED_IDS.includes(d.id))).toEqual(vorher);
    expect(nach.medizinischZugriffe).toEqual(VERWALTUNG.medizinischZugriffe);
  });
  it("réécrire une pièce médicale par son id : 42501, rien n'est écrit", async () => {
    const vorher = await voll();
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, maDokumente: [...v.maDokumente, D("med-bert-g25", "bert-b", "t-g25", { ablaufAm: "2030-01-01" })] }));
    expect(r.code, JSON.stringify(r)).toBe("42501");
    expect(await voll()).toEqual(vorher);
  });
  it("reclasser un type médical (il rendrait ses pièces lisibles) : 42501", async () => {
    const vorher = await voll();
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, dokumentTypen: v.dokumentTypen.map((t) => (t.id === "t-g25" ? { ...t, kategorie: "schein" } : t)) }));
    expect(r.code, JSON.stringify(r)).toBe("42501");
    expect(await voll()).toEqual(vorher);
  });
  it("retirer une pièce ordinaire qu'elle voit : écrit ; le médical reste", async () => {
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, maDokumente: v.maDokumente.filter((d) => d.id !== "frei-bert-eh") }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const nach = await voll();
    expect(nach.maDokumente.some((d) => d.id === "frei-bert-eh")).toBe(false);
    expect(enthaeltMed(JSON.stringify(nach.maDokumente))).toEqual(MED_IDS);
  });
  it("le QM (sans verwaltung.write) n'écrit pas ; la Verwaltung écrit la ligne entière comme avant", async () => {
    const vorher = await voll();
    const r = await teilAendern(db, (fn) => als(db, "qm", fn), VK, (v) => ({ ...v, urlaubKonto: {} }));
    expect(r.code, JSON.stringify(r)).toBe("42501");
    expect(await voll()).toEqual(vorher);
    const n = await als(db, "verwaltung", async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version",
      [VK, JSON.stringify({ ...(await voll()), schulungen: [{ id: "s1", thema: "Neu" }] })])).length);
    expect(n).toBe(1);
    expect((await voll()).schulungen).toEqual([{ id: "s1", thema: "Neu" }]);
  });
  it("la porte des lignes (kv_zeilen_setzen) ne s'ouvre pas à une ligne lue en part", async () => {
    const r = await als(db, "einsatzleiter", async () => code(q("select public.kv_zeilen_setzen($1, $2::jsonb) r",
      [VK, JSON.stringify([{ teil: "maDokumente", id: "med-bert-g25", alt: null, neu: { id: "med-bert-g25" } }])]).then((x) => {
      const o = x[0].r;
      if (o && o.ok) throw Object.assign(new Error("geschrieben"), { code: "OFFEN" });
    })));
    expect(r, "jamais un ok de la porte des lignes").not.toBe("OFFEN");
    expect(enthaeltMed(JSON.stringify(await voll()))).toEqual(MED_IDS);
  });
});

// ---- ④ et ⑤ : le oui / non ---------------------------------------------------
const typSchluessel = Object.fromEntries(TYPEN.filter(serverTyp).map((t) => [t.id, voraussetzungsFunktionen(t)]));
const FUNKTIONEN = [null, [], ["SIPO"], ["HIB"], ["SIPO", "HIB"], ["Helfer"]];
const TAGE = ["2025-06-01", "2026-09-30", "2026-10-01", "2026-11-06", "2026-12-31", "2027-01-01", "2027-01-02", "2027-07-01"];
const docsVon = (ma, docs = DOKS) => docs.filter((d) => d.mitarbeiterId === ma);
const kurz = (g) => `${g.fehlt ? "fehlt" : g.pruef ? "ungeprueft" : "abgelaufen"}|${(g.funktionen || []).join(",")}`;
const regelSetzen = (r) => setzen("app:stammdaten", STAMM(r));
const fragenAls = (name, fragen, ts = typSchluessel) => als(db, name, async () => (await q("select public.planbar_medizinisch($1::jsonb, $2::jsonb) r",
  [JSON.stringify(fragen), JSON.stringify(ts)]))[0].r);

describe("B2 · ④ planbar_medizinisch", () => {
  it("contrôle de rôle : le Mitarbeiter non ; un profil Dispo oui", async () => {
    const f = [{ maId: "anna-a", datum: "2026-11-06", funktionen: null }];
    expect(await als(db, "ma", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(f)])))).toBe("42501");
    expect(await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(f)])))).toBe("ok");
  });
  for (const regel of ["nur_abgelaufen", "auch_fehlend"]) {
    it(`ÉQUIVALENCE (${regel}) : chaque personne × jour × fonctions — le serveur rend ce que maPlanbar calcule sur les pièces médicales`, async () => {
      await regelSetzen(regel);
      const faelle = [];
      for (const ma of LEUTE) for (const tag of TAGE) for (const fn of FUNKTIONEN) faelle.push({ ma, tag, fn });
      const antworten = await fragenAls("lohn", faelle.map((f) => ({ maId: f.ma, datum: lokalerTag(f.tag), funktionen: f.fn == null ? null : funktionsSchluessel(f.fn) })));
      expect(antworten.length).toBe(faelle.length);
      const ab = [];
      faelle.forEach((f, i) => {
        const lokal = maPlanbar(docsVon(f.ma), TYPEN.filter(serverTyp), f.fn, f.tag, { dokumentRegel: regel }, { lokal: true });
        const s = antworten[i];
        const soll = { planbar: lokal.planbar, gruende: [...new Set(lokal.gruende.map(kurz))].sort() };
        const ist = { planbar: s.planbar, gruende: s.gruende.map((g) => `${g.motiv}|${g.funktionen.join(",")}`).sort() };
        if (JSON.stringify(soll) !== JSON.stringify(ist)) ab.push({ ...f, soll, ist });
      });
      expect(ab, JSON.stringify(ab.slice(0, 5))).toEqual([]);
      // le jeu couvre bien les cas : planbar et non, chacun des trois motifs
      const alle = antworten.flatMap((a) => a.gruende.map((g) => g.motiv));
      expect(antworten.some((a) => a.planbar) && antworten.some((a) => !a.planbar)).toBe(true);
      expect(new Set(alle)).toEqual(new Set(regel === "auch_fehlend" ? ["abgelaufen", "ungeprueft", "fehlt"] : ["abgelaufen", "ungeprueft"]));
    });
  }
  it("la réponse ne nomme ni type de visite ni échéance", async () => {
    const a = await fragenAls("teamleiter", LEUTE.map((m) => ({ maId: m, datum: "2027-01-02", funktionen: null })));
    const t = JSON.stringify(a);
    for (const typ of TYPEN) { expect(t).not.toContain(typ.id); expect(t).not.toContain(typ.name); }
    for (const d of DOKS) { expect(t).not.toContain(d.id); if (d.ablaufAm) expect(t).not.toContain(String(d.ablaufAm).slice(0, 10)); }
    for (const x of a) expect(Object.keys(x).sort()).toEqual(["datum", "gruende", "maId", "planbar"]);
  });
});

describe("B2 · ⑤ le client : le dossier projeté plus le serveur = le dossier complet ; fail-closed", () => {
  let projiziert;
  beforeAll(async () => {
    await regelSetzen("auch_fehlend");
    const r = await als(db, "lohn", async () => (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r);
    projiziert = JSON.parse(r.value);
  });
  afterEach(() => { medizinZuruecksetzen(); });
  const anbinden = (name) => medizinRpcSetzen((fragen, ts) => fragenAls(name, fragen, ts));

  it("le profil Lohn est « verdeckt », la Verwaltung non", () => {
    medizinProfilSetzen("lohn"); expect(medizinVerdeckt()).toBe(true);
    medizinProfilSetzen("verwaltung"); expect(medizinVerdeckt()).toBe(false);
  });
  it("avant la réponse : « Prüfung nicht möglich », pas planbar ; après : le même verdict que le dossier complet", async () => {
    const sd = STAMM("auch_fehlend");
    const ab = [];
    for (const name of ["lohn", "einsatzleiter", "teamleiter", "qm"]) {
      medizinZuruecksetzen(); medizinProfilSetzen(name); anbinden(name);
      const erst = maPlanbar(docsVon("emil-e", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], "2026-11-06", sd, { maId: "emil-e" });
      expect(erst.planbar, `${name} : fail-closed`).toBe(false);
      expect(erst.gruende.some((g) => g.nichtMoeglich)).toBe(true);
      await medizinAbwarten();
      for (const ma of LEUTE) for (const tag of TAGE) for (const fn of FUNKTIONEN) {
        maPlanbar(docsVon(ma, projiziert.maDokumente), projiziert.dokumentTypen, fn, tag, sd, { maId: ma });   // les questions partent
      }
      await medizinAbwarten();
      for (const ma of LEUTE) for (const tag of TAGE) for (const fn of FUNKTIONEN) {
        const soll = maPlanbar(docsVon(ma), TYPEN, fn, tag, sd, { lokal: true });
        const ist = maPlanbar(docsVon(ma, projiziert.maDokumente), projiziert.dokumentTypen, fn, tag, sd, { maId: ma });
        const a = { p: soll.planbar, alle: soll.alleFunktionen, fn: [...soll.gesperrteFunktionen].sort() };
        const b = { p: ist.planbar, alle: ist.alleFunktionen, fn: [...ist.gesperrteFunktionen].sort() };
        if (JSON.stringify(a) !== JSON.stringify(b)) ab.push({ name, ma, tag, fn, a, b });
        if (ist.gruende.some((g) => g.nichtMoeglich)) ab.push({ name, ma, tag, fn, offen: true });
        for (const g of ist.gruende.filter((x) => x.maskiert)) if (g.typId || g.dokumentId || g.ablaufAm) ab.push({ name, ma, leck: g });
      }
    }
    expect(ab, JSON.stringify(ab.slice(0, 5))).toEqual([]);
  });
  it("hors ligne (le serveur ne répond pas) : « Prüfung nicht möglich », jamais planbar", async () => {
    medizinProfilSetzen("lohn");
    medizinRpcSetzen(() => Promise.reject(new Error("offline")));
    maPlanbar(docsVon("anna-a", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], "2026-11-06", STAMM(null), { maId: "anna-a" });
    await medizinAbwarten();
    const p = maPlanbar(docsVon("anna-a", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], "2026-11-06", STAMM(null), { maId: "anna-a" });
    expect(p.planbar).toBe(false);
    expect(p.gruende.find((g) => g.nichtMoeglich)).toMatchObject({ typName: "Pflichtnachweis", pruef: "Prüfung nicht möglich" });
  });
  it("les trois écrans : la porte du plan, nichtPlanbar du Teamleiter, Lohnsperren je Baustelle — comme avec le dossier complet", async () => {
    await regelSetzen("nur_abgelaufen");
    const sd = STAMM("nur_abgelaufen");
    const komplett = { maDokumente: DOKS, dokumentTypen: TYPEN };
    const schirme = (vw) => ({
      tuer: LEUTE.map((id) => darfEingeplantWerden({ id, name: id }, { datum: "2026-11-06", funktion: "SIPO" },
        planungsKontext({ stammdaten: sd, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen })).erlaubt),
      tl: nichtPlanbar(sd.mitarbeiter, vw.maDokumente, vw.dokumentTypen, {}, new Date("2026-11-06T10:00:00"), sd).map((x) => x.id),
      lohn: lohnSperrenBaustelle({ einsaetze: LEUTE.map((id) => ({ name: id, maId: id, funktion: "SIPO", datum: "2026-11-06" })), sd,
        maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, jetzt: new Date("2026-11-06T10:00:00") }).map((x) => x.name),
    });
    const soll = schirme(komplett);
    for (const name of ["lohn", "teamleiter", "einsatzleiter"]) {
      medizinZuruecksetzen(); medizinProfilSetzen(name); anbinden(name);
      const erst = schirme(projiziert);
      expect(erst.tuer.every((x) => x === false), `${name} : la porte ferme tant que le serveur n'a pas répondu`).toBe(true);
      await medizinAbwarten();
      expect(schirme(projiziert), name).toEqual(soll);
    }
    expect(soll.tuer.some(Boolean) && soll.tuer.some((x) => !x), "le jeu a des planbar et des bloqués").toBe(true);
  });
});
