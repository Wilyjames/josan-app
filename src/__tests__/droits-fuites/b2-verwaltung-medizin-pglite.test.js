// ============================================================
//  DROITS-FUITES B2 (06.11.2026) — LES PIÈCES MÉDICALES DE state:verwaltung,
//  ET LE OUI / NON DU SERVEUR (décision de Proprietaire, option 3).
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
import { maPlanbar, nichtPlanbar, funktionsSchluessel, veralteteAblaufMeldungen } from "../../modules/verwaltung/logic.js";
import { normSd } from "../../lib/lohn.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinAbwarten, medizinZuruecksetzen, medizinVerdeckt, serverTyp, lokalerTag, medizinVorab }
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
// Tour 2 (③b) : le serveur ne répond que dans l'horizon utile (paie du mois précédent → + 62 j) ;
// les échéances se posent donc AUTOUR D'AUJOURD'HUI, jour local (le banc tourne en Europe/Berlin).
const P = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return lokalerTag(d); };
const DOKS = [
  // anna : G25 valable jusqu'à J+56 ; Psy périmée (J−36) puis renouvelée mais « unklar »
  D("med-anna-g25", "anna-a", "t-g25", { ablaufAm: P(56) }),
  D("med-anna-psy1", "anna-a", "t-psy", { ablaufAm: P(-36) }),
  D("med-anna-psy2", "anna-a", "t-psy", { ablaufAm: P(236), pruefung: { status: "unklar" } }),
  D("frei-anna-sipo", "anna-a", "t-sipo", { ablaufAm: P(115), notiz: "ordinaire" }),
  // bert : G25 périmée à J−37
  D("med-bert-g25", "bert-b", "t-g25", { ablaufAm: P(-37) }),
  // carl : rien (fehlt dans le régime strict)
  D("frei-carl-eh", "carl-c", "t-eh", { ablaufAm: P(56) }),
  // dora : G25 sans échéance, saisie après le Stichtag, jamais contrôlée ; pièce sans catégorie : instant UTC (Berlin : J+56)
  D("med-dora-g25", "dora-d", "t-g25", { createdAt: NEU }),
  D("med-dora-ohne", "dora-d", "t-ohne", { ablaufAm: lokalUmUtc(56, 0, 30) }),   // M9 (01.12) : l'instant UTC de 00:30 locale à J+56 — sous Berlin (hiver) le même texte qu'hier, sous UTC le client ne lit plus J+55 là où le serveur (Berlin) lit J+56 (hier : `${P(55)}T23:30:00Z`)
  // emil : G25 supprimée (périmée) + G25 contrôlée ; Psy à une heure locale sans fuseau
  D("med-emil-g25a", "emil-e", "t-g25", { ablaufAm: "2025-01-01", deletedAt: "2026-02-01" }),
  D("med-emil-g25b", "emil-e", "t-g25", { ablaufAm: "2028-01-01", createdAt: NEU, pruefung: { status: "geprueft" } }),
  D("med-emil-psy", "emil-e", "t-psy", { ablaufAm: `${P(56)}T00:30:00` }),
  D("med-emil-null", "emil-e", "t-null", { ablaufAm: "2020-01-01" }),
  // fritz : pièce d'un type inconnu (cachée aussi, comme « non classée »)
  D("med-fritz-x", "fritz-f", "t-weg", { ablaufAm: "2020-01-01" }),
  // gus (tour 2, ⑧ — le mutant M8 survivait) : la SEULE G25 valable est SUPPRIMÉE, la restante est périmée ;
  // sa seule Psy est supprimée (régime strict : « fehlt »). Sans le filtre deletedAt, le serveur dirait planbar.
  D("med-gus-g25-weg", "gus-g", "t-g25", { ablaufAm: "2028-01-01", deletedAt: "2026-10-01" }),
  D("med-gus-g25-alt", "gus-g", "t-g25", { ablaufAm: P(-30) }),
  D("med-gus-psy-weg", "gus-g", "t-psy", { ablaufAm: "2028-01-01", deletedAt: "2026-10-01" }),
];
const MED_IDS = DOKS.filter((d) => d.id.startsWith("med-")).map((d) => d.id);
const FREI_IDS = DOKS.filter((d) => d.id.startsWith("frei-")).map((d) => d.id);
const VERWALTUNG = {
  dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: { "anna-a": ["SIPO", "HIB"] },
  urlaubKonto: { "anna-a": { anspruch: 30 } }, kostenPositionen: [{ id: "k1", betrag: 10 }],
  schulungen: [], medizinischZugriffe: [{ id: "z1", dokumentId: "med-anna-g25", akteur: "Verwaltung" }],
};
const LEUTE = ["anna-a", "bert-b", "carl-c", "dora-d", "emil-e", "fritz-f", "gus-g"];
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
      expect(v.dokumentTypen, `${n} : les types (sans personne) restent — la question se pose sur eux`)
        // 24.12.2026 (20261223674000, ordre COORD4) : sans dokumente.medizinisch.select, le NOM d'un type médical est « Pflichtuntersuchung » ; tout le reste du type est là.
        .toEqual(TYPEN.map((t) => (!t.kategorie || t.kategorie === "medizinisch" ? { ...t, name: "Pflichtuntersuchung" } : t)));   // sans catégorie : traité comme médical, règle de 20261106120500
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
const FUNKTIONEN = [null, [], ["SIPO"], ["HIB"], ["SIPO", "HIB"], ["Helfer"], ["100 SI"], ["HIBA"]];
const TAGE = [P(-44), P(-37), P(-36), P(-30), P(0), P(55), P(56), P(57), P(60)];
const docsVon = (ma, docs = DOKS) => docs.filter((d) => d.mitarbeiterId === ma);
const kurz = (g) => `${g.fehlt ? "fehlt" : g.pruef ? "ungeprueft" : "abgelaufen"}|${(g.funktionen || []).join(",")}`;
const regelSetzen = (r) => setzen("app:stammdaten", STAMM(r));
const fragenAls = (name, fragen) => als(db, name, async () => (await q("select public.planbar_medizinisch($1::jsonb) r",
  [JSON.stringify(fragen)]))[0].r);

describe("B2 · ④ planbar_medizinisch", () => {
  it("contrôle de rôle : le Mitarbeiter non ; un profil qui libère la paie oui", async () => {
    const f = [{ maId: "anna-a", datum: P(0) }];
    expect(await als(db, "ma", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(f)])))).toBe("42501");
    expect(await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(f)])))).toBe("ok");
  });
  for (const regel of ["nur_abgelaufen", "auch_fehlend"]) {
    it(`ÉQUIVALENCE (${regel}) : chaque personne × jour — le serveur rend ce que maPlanbar calcule « pour quelqu'un » sur les pièces médicales`, async () => {
      await regelSetzen(regel);
      const faelle = [];
      for (const ma of LEUTE) for (const tag of TAGE) faelle.push({ ma, tag });
      const antworten = await fragenAls("lohn", faelle.map((f) => ({ maId: f.ma, datum: f.tag })));
      expect(antworten.length).toBe(faelle.length);
      const ab = [];
      faelle.forEach((f, i) => {
        const lokal = maPlanbar(docsVon(f.ma), TYPEN.filter(serverTyp), null, f.tag, { dokumentRegel: regel }, { lokal: true });
        const s = antworten[i];
        const soll = { planbar: lokal.planbar, gruende: [...new Set(lokal.gruende.map(kurz))].sort() };
        const ist = { planbar: s.planbar, gruende: s.gruende.map((g) => `${g.motiv}|${g.funktionen.join(",")}`).sort() };
        if (JSON.stringify(soll) !== JSON.stringify(ist)) ab.push({ ...f, soll, ist });
      });
      expect(ab, JSON.stringify(ab.slice(0, 5))).toEqual([]);
      // le jeu couvre bien les cas : planbar et non, chacun des trois motifs
      const alle = antworten.flatMap((a) => a.gruende.map((g) => g.motiv));
      // « pour quelqu'un », le régime strict ferme tout le monde (chacun manque une pièce) ; le régime souple non
      expect(antworten.some((a) => !a.planbar) && (regel === "auch_fehlend" || antworten.some((a) => a.planbar))).toBe(true);
      expect(new Set(alle)).toEqual(new Set(regel === "auch_fehlend" ? ["abgelaufen", "ungeprueft", "fehlt"] : ["abgelaufen", "ungeprueft"]));
    });
  }
  it("tour 3 (d) : le régime est celui de la maison — un « regel » dans la question n'y change rien", async () => {
    await regelSetzen("nur_abgelaufen");
    const [a, b] = await fragenAls("lohn", [{ maId: "carl-c", datum: P(0) }, { maId: "carl-c", datum: P(0), regel: "auch_fehlend" }]);
    expect(a.planbar).toBe(true);
    expect(b).toEqual(a);   // avant (tour 2) : « fehlt » — le client révélait une pièce Pflicht absente en régime nur_abgelaufen
    await regelSetzen("auch_fehlend");
    const [c] = await fragenAls("lohn", [{ maId: "carl-c", datum: P(0), regel: "nur_abgelaufen" }]);
    expect(c.planbar).toBe(false);
    expect(c.gruende.map((g) => g.motiv)).toContain("fehlt");
  });
  it("⑧ une pièce SUPPRIMÉE ne rend pas planbar (gus : sa seule G25 valable est supprimée ; sa seule Psy aussi)", async () => {
    await regelSetzen("auch_fehlend");
    const [g] = await fragenAls("lohn", [{ maId: "gus-g", datum: P(0) }]);
    expect(g.planbar).toBe(false);
    // clés du catalogue serveur : HIB → 375, SIPO → 100 ; la G25 restante est périmée (Pflicht : aucune fonction nommée)
    expect(g.gruende.map((x) => `${x.motiv}|${x.funktionen.join(",")}`).sort()).toEqual(["abgelaufen|", "fehlt|100", "fehlt|375"]);
    await regelSetzen("nur_abgelaufen");
    const [h] = await fragenAls("lohn", [{ maId: "gus-g", datum: P(0) }]);
    expect(h.gruende.map((x) => `${x.motiv}|${x.funktionen.join(",")}`)).toEqual(["abgelaufen|"]);
  });
  it("la réponse ne nomme ni type de visite ni échéance", async () => {
    const a = await fragenAls("teamleiter", LEUTE.map((m) => ({ maId: m, datum: P(57) })));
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
  const anbinden = (name) => medizinRpcSetzen((fragen) => fragenAls(name, fragen));

  it("le profil Lohn est « verdeckt », la Verwaltung non", () => {
    medizinProfilSetzen("lohn"); expect(medizinVerdeckt()).toBe(true);
    medizinProfilSetzen("verwaltung"); expect(medizinVerdeckt()).toBe(false);
  });
  it("avant la réponse : « Prüfung nicht möglich », pas planbar ; après : le même verdict que le dossier complet", async () => {
    const sd = STAMM("auch_fehlend");
    const ab = [];
    for (const name of ["lohn", "einsatzleiter", "teamleiter", "qm"]) {
      medizinZuruecksetzen(); medizinProfilSetzen(name); anbinden(name);
      const erst = maPlanbar(docsVon("emil-e", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], P(0), sd, { maId: "emil-e" });
      expect(erst.planbar, `${name} : fail-closed`).toBe(false);
      expect(erst.gruende.find((g) => g.nichtMoeglich), `${name} : en route, l'écran dit « wird geprüft »`).toMatchObject({ pruef: "wird geprüft", ausstehend: true });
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
    maPlanbar(docsVon("anna-a", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], P(0), STAMM(null), { maId: "anna-a" });
    await medizinAbwarten();
    const p = maPlanbar(docsVon("anna-a", projiziert.maDokumente), projiziert.dokumentTypen, ["SIPO"], P(0), STAMM(null), { maId: "anna-a" });
    expect(p.planbar).toBe(false);
    expect(p.gruende.find((g) => g.nichtMoeglich)).toMatchObject({ typName: "Pflichtnachweis", pruef: "Prüfung nicht möglich" });
  });
  it("les trois écrans : la porte du plan, nichtPlanbar du Teamleiter, Lohnsperren je Baustelle — comme avec le dossier complet", async () => {
    await regelSetzen("nur_abgelaufen");
    const sd = STAMM("nur_abgelaufen");
    const komplett = { maDokumente: DOKS, dokumentTypen: TYPEN };
    const schirme = (vw) => ({
      tuer: LEUTE.map((id) => darfEingeplantWerden({ id, name: id }, { datum: P(0), funktion: "SIPO" },
        planungsKontext({ stammdaten: sd, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen })).erlaubt),
      tl: nichtPlanbar(sd.mitarbeiter, vw.maDokumente, vw.dokumentTypen, {}, new Date(`${P(0)}T10:00:00`), sd).map((x) => x.id),
      lohn: lohnSperrenBaustelle({ einsaetze: LEUTE.map((id) => ({ name: id, maId: id, funktion: "SIPO", datum: P(0) })), sd,
        maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, jetzt: new Date(`${P(0)}T10:00:00`) }).map((x) => x.name),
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

// =============================================================================
//  TOUR 2 (relecture B2, 06.11.2026) — chaque point : rouge (DF_ROT=1 ou mutant), vert.
// =============================================================================

describe("B2 tour 2 · ③a la table type → fonctions est calculée AU SERVEUR (parité avec le client)", () => {
  const EIGENE = [{ code: "510", kuerzel: "FLAPO", name: "Flaggenposten" }, { code: "511", kuerzel: "SA W", name: "Doublon de sigle" },
    { code: "175", kuerzel: "XX", name: "intégré : refusé" }, { code: "51", kuerzel: "KURZ" }, { code: "520", kuerzel: "" }];
  const KOMBI = [{ code: "302", erste: "300", zweite: "250" }, { code: "303", erste: "SAS", zweite: "HIB" }, { code: "510", erste: "100", zweite: "150" }];
  const KORPUS = ["100", "100 SI", "SIPO", " sipo ", "Sipo ", "ASP", "150 SA", "Sakra", "SA W", "175 SA W", "Helfer", "200 HELFER", "ARB",
    "arbeiter", "ARB W", "BE", "BAE", "250 BE", "MO LF", "Lf", "SAS", "302 SAS/BAE", "302", "303 X", "303", "BÜP", "büp", "BUEP",
    "HBÜP", "HIB", "HIBA", "375 HIB", "ATWS", "ATWS-B", "atws bed", "WS HFE", "HFE", "HELFER FA", "SA-UV", "KOORDINATOR", "FLAPO",
    "510 FLAPO", "510", "511", "flapo", "999 FLAPO", "999", "Fremd", "fremd  funktion", "", "   ", "Straße", "1000", "100x", "100-SI"];
  it("app_state_fn_schluessel = fnSchluessel du client, sur tout le catalogue, les fonctions maison et les combinaisons", async () => {
    const ab = [];
    for (const sd of [{}, { funktionen: EIGENE }, { funktionen: EIGENE, kombinationen: KOMBI }, { kombinationen: [] }]) {
      normSd(sd);
      const ktx = (await q("select public.app_state_fn_kontext($1::jsonb) k", [JSON.stringify(sd)]))[0].k;
      const server = (await q("select x, public.app_state_fn_schluessel(x, $2::jsonb) k from unnest($1::text[]) x", [KORPUS, JSON.stringify(ktx)]));
      for (const r of server) {
        const client = funktionsSchluessel([r.x])[0] ?? null;
        if (client !== r.k) ab.push({ sd: Object.keys(sd), x: r.x, client, server: r.k });
      }
    }
    normSd({});
    expect(ab).toEqual([]);
  });
  it("le client n'envoie plus de table : un second argument est refusé, des fonctions dans la question sont ignorées", async () => {
    expect(await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb, '{}'::jsonb) r", [JSON.stringify([{ maId: "anna-a", datum: P(0) }])])))).toBe("42883");
    await regelSetzen("nur_abgelaufen");
    const [a, b] = await fragenAls("lohn", [{ maId: "anna-a", datum: P(0) }, { maId: "anna-a", datum: P(0), funktionen: ["NICHTS"] }]);
    expect(b).toEqual(a);
    // la Psy d'anna (HIB) : la clé vient du catalogue serveur — « HIB » → 375
    expect(a.gruende.flatMap((g) => g.funktionen)).toContain("375");
  });
});

describe("B2 tour 2 · ③b les dates sont bornées à l'horizon utile", () => {
  it("dans l'horizon : réponse ; hors horizon (passé lointain, futur lointain) : 22023, l'appel entier", async () => {
    expect(await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify([{ maId: "anna-a", datum: PB(-44) }, { maId: "anna-a", datum: PB(61) }])])))).toBe("ok");   // M9 (01.12) : bornes en jour de BERLIN, celui du serveur (hier : P, jour local — sous UTC entre 23 h et minuit, P(63) tombait sur la borne du serveur)
    for (const d of [PB(-70), PB(63), "2030-01-01", "2025-01-01"]) {   // M9 (01.12) : idem (hier : P(-70), P(63))
      expect(await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify([{ maId: "anna-a", datum: P(0) }, { maId: "anna-a", datum: d }])]))), d).toBe("22023");
    }
  });
  it("le client ne pose pas une question hors horizon : « Prüfung nicht möglich » sur-le-champ, aucun appel", async () => {
    medizinZuruecksetzen(); medizinProfilSetzen("lohn");
    let n = 0; medizinRpcSetzen(async () => { n += 1; return []; });
    const p = maPlanbar([], TYPEN, ["SIPO"], P(90), STAMM(null), { maId: "anna-a" });
    await medizinAbwarten();
    expect(n).toBe(0);
    expect(p.gruende.find((g) => g.nichtMoeglich)).toMatchObject({ pruef: "Prüfung nicht möglich" });
    medizinZuruecksetzen();
  });
});

describe("B2 tour 2 · ③c seuls les profils qui planifient ou libèrent la paie peuvent demander", () => {
  const ERLAUBT = ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "qm"];
  it(`après : ${ERLAUBT.join(", ")} ; les autres (fuhrpark compris) et le Mitarbeiter : 42501`, async () => {
    const f = JSON.stringify([{ maId: "anna-a", datum: P(0) }]);
    const ist = {};
    for (const name of Object.keys(KONTEN)) ist[name] = await als(db, name, () => code(q("select public.planbar_medizinisch($1::jsonb) r", [f])));
    const soll = Object.fromEntries(Object.keys(KONTEN).map((n) => [n, ERLAUBT.includes(n) ? "ok" : "42501"]));
    expect(ist).toEqual(soll);
  });
});

describe("B2 tour 2 · ④ ⑤ l'écriture ne rend pas visible ce qui est caché, et ne reclasse rien", () => {
  const el = (fn) => als(db, "einsatzleiter", fn);
  const tl = (fn) => als(db, "teamleiter", fn);
  it("④ recataloguer le type introuvable d'une pièce cachée (t-weg → sonstiges) : 42501 ; l'EL ne lit toujours pas med-fritz-x", async () => {
    const vorher = await voll();
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, dokumentTypen: [...v.dokumentTypen, { id: "t-weg", name: "wieder da", kategorie: "sonstiges" }] }));
    expect(r.code, JSON.stringify(r)).toBe("42501");
    expect(await voll()).toEqual(vorher);
    const sicht = await el(async () => (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r);
    expect(String(sicht.value)).not.toContain("med-fritz-x");
  });
  it("④ rendre depuis le Papierkorb, sous une catégorie ordinaire, un type porté par des pièces cachées : 42501", async () => {
    const mitKorb = { ...(await voll()), dokumentTypenPapierkorb: [{ id: "t-weg", name: "Alte Untersuchung", kategorie: "medizinisch", geloescht: true }] };
    await setzen(VK, mitKorb);
    const r = await teilAendern(db, el, VK, (v) => ({ ...v, dokumentTypenPapierkorb: [],
      dokumentTypen: [...v.dokumentTypen, { id: "t-weg", name: "Alte Untersuchung", kategorie: "schein" }] }));
    expect(r.code, JSON.stringify(r)).toBe("42501");
    // le rendre TEL QUEL (médical) reste permis : rien ne devient lisible
    const ok = await teilAendern(db, el, VK, (v) => ({ ...v, dokumentTypenPapierkorb: [],
      dokumentTypen: [...v.dokumentTypen, { id: "t-weg", name: "Alte Untersuchung", kategorie: "medizinisch" }] }));
    expect(ok, JSON.stringify(ok)).toMatchObject({ ok: true });
    await setzen(VK, { ...mitKorb, dokumentTypenPapierkorb: [] });
    const sicht = await el(async () => (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r);
    expect(String(sicht.value)).not.toContain("med-fritz-x");
  });
  it("⑤ un profil non médical ne change la catégorie d'AUCUN type existant, dans aucun sens", async () => {
    for (const [id, k] of [["t-eh", "medizinisch"], ["t-sipo", "sonstiges"], ["t-eh", ""]]) {
      const vorher = await voll();
      const r = await teilAendern(db, tl, VK, (v) => ({ ...v, dokumentTypen: v.dokumentTypen.map((t) => (t.id === id ? { ...t, kategorie: k } : t)) }));
      expect(r.code, `${id} → ${k} : ${JSON.stringify(r)}`).toBe("42501");
      expect(await voll()).toEqual(vorher);
    }
    // un type NEUF, même médical, et un changement de nom : permis
    const r = await teilAendern(db, tl, VK, (v) => ({ ...v, dokumentTypen: [...v.dokumentTypen.map((t) => (t.id === "t-eh" ? { ...t, name: "Erste Hilfe (neu)" } : t)),
      { id: "t-neu", name: "Neue Untersuchung", kategorie: "medizinisch" }] }));
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    await setzen(VK, { ...(await voll()), dokumentTypen: TYPEN });
  });
});

describe("B2 tour 2 · ② ⑥a les cloches d'échéance d'une pièce médicale", () => {
  const SUB = (n) => KONTEN[n].sub;
  const ID = { med: `dok-ablauf:med-bert-g25:${P(-37)}:abgelaufen`, frei: `dok-ablauf:frei-anna-sipo:${P(115)}:30`,
    maMed: `dok-ablauf-ma:med-anna-g25:${P(56)}:30`, maFremd: `dok-ablauf-ma:med-bert-g25:${P(-37)}:abgelaufen` };
  beforeAll(async () => {
    await setzen(VK, VERWALTUNG);
    await db.exec("set session_replication_role = replica");
    const ein = (emp, an, qid, titel) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id)
      values ($1, $2, 'dokument_ablauf', 'wichtig', $4, $4, $3, $5)`, [emp, an, qid, titel, SUB("verwaltung")]);
    await ein(SUB("verwaltung"), "dispo:verwaltung", ID.med, "bert-b · G25-Untersuchung — seit … abgelaufen");
    await ein(SUB("verwaltung"), "dispo:verwaltung", ID.frei, "anna-a · SiPo-Schein — bis …");
    await ein(SUB("ma"), "ma:anna-a", ID.maMed, "G25-Untersuchung — gültig bis …");
    await ein(SUB("verwaltung"), "ma:bert-b", ID.maFremd, "G25-Untersuchung — abgelaufen seit …");
    await db.exec("set session_replication_role = origin");
  });
  const lesen = (name) => als(db, name, async () => (await q("select quelle_id from public.glocke_meldungen(array['dokument_ablauf'])")).map((r) => r.quelle_id).sort());
  it("⑥a glocke_meldungen : un profil non médical lit la cloche d'une pièce ordinaire, jamais celle d'une pièce médicale", async () => {
    for (const name of ["lohn", "teamleiter", "einsatzleiter", "qm"]) {
      const l = await lesen(name);
      expect(l, name).toContain(ID.frei);
      for (const x of [ID.med, ID.maMed, ID.maFremd]) expect(l, name).not.toContain(x);
    }
  });
  it("⑥a la Verwaltung lit tout ; la porteuse lit SA cloche, pas celle d'un autre", async () => {
    expect(await lesen("verwaltung")).toEqual(Object.values(ID).sort());
    const ma = await lesen("ma");
    if (ma.length) {   // la MA lit-elle la table des cloches ? alors : la sienne, et pas celle de Bert
      expect(ma).toContain(ID.maMed);
      expect(ma).not.toContain(ID.maFremd);
      expect(ma).not.toContain(ID.med);
    }
  });
  it("② glocke_zurueckziehen : Lohn retire la cloche d'une pièce ordinaire, PAS celle d'une pièce médicale ; la Verwaltung, si", async () => {
    const n = await als(db, "lohn", async () => (await q("select public.glocke_zurueckziehen($1::text[]) n", [[ID.med, ID.maFremd, ID.frei]]))[0].n);
    expect(n).toBe(1);
    const offen = (await q("select quelle_id from public.notifications where zurueckgezogen_am is null and typ = 'dokument_ablauf'")).map((r) => r.quelle_id);
    expect(offen).toEqual(expect.arrayContaining([ID.med, ID.maFremd, ID.maMed]));
    expect(offen).not.toContain(ID.frei);
    const v = await als(db, "verwaltung", async () => (await q("select public.glocke_zurueckziehen($1::text[]) n", [[ID.med]]))[0].n);
    expect(v).toBe(1);
  });
  it("② le client : sans le médical, une pièce ABSENTE n'est pas « disparue » — sa cloche ne part pas ; une pièce vue et changée, si", () => {
    const ids = [ID.med, ID.frei.replace(P(115), "2020-01-01")];
    const projiziert = DOKS.filter((d) => d.id.startsWith("frei-"));
    expect(veralteteAblaufMeldungen(ids, projiziert).map((x) => x.id)).toEqual(ids);                        // avant : les deux partaient
    expect(veralteteAblaufMeldungen(ids, projiziert, { unbekanntBleibt: true }).map((x) => x.id)).toEqual([ids[1]]);
  });
});

describe("B2 tour 2 · ⑥b le journal ne livre pas une pièce médicale aux profils non médicaux", () => {
  beforeAll(async () => {
    await setzen(VK, VERWALTUNG);
    await db.exec("set session_replication_role = replica");
    const ein = (aktion, ref, details) => q(`insert into public.event_log (am, typ, domaene, aktion, ref_text, payload, quelle_key)
      values (now(), 'verlauf', 'verwaltung', $1, $2, $3::jsonb, 'verlauf')`, [aktion, ref, JSON.stringify({ id: `t2-${ref}-${aktion}`, details })]);
    await ein("dokument_erfasst", "med-bert-g25", { mitarbeiterId: "bert-b", typId: "t-g25" });              // ancienne forme
    await ein("dokument_erfasst", "med-neu-1", { mitarbeiterId: "bert-b", medizinisch: true, datei: "keine" }); // forme du tour 2
    await ein("medizinisch_geoeffnet", "z9", { dokumentId: "med-anna-psy2", mitarbeiterId: "anna-a" });
    await ein("dokument_erfasst", "frei-anna-sipo", { mitarbeiterId: "anna-a", typId: "t-sipo" });
    await db.exec("set session_replication_role = origin");
  });
  const MED = ["med-bert-g25", "med-neu-1", "z9"];
  const seite = (name) => als(db, name, async () => (await q("select ref from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500)")).map((r) => r.ref));
  const direkt = (name) => als(db, name, async () => (await q("select ref_text from public.event_log where quelle_key = 'verlauf' and am > now() - interval '1 day'")).map((r) => r.ref_text));
  it("verlauf_seite (TL, Lohn, QM) : la pièce ordinaire oui, les lignes médicales non ; la Verwaltung : tout", async () => {
    for (const name of ["teamleiter", "lohn", "qm"]) {
      const l = await seite(name);
      expect(l, name).toContain("frei-anna-sipo");
      for (const m of MED) expect(l, name).not.toContain(m);
    }
    expect(await seite("verwaltung")).toEqual(expect.arrayContaining([...MED, "frei-anna-sipo"]));
  });
  it("event_log en lecture directe (TL, QM) : même règle", async () => {
    for (const name of ["teamleiter", "qm"]) {
      const l = await direkt(name);
      if (!l.length) continue;   // sans verlauf.select : rien du tout, rien à masquer
      expect(l, name).toContain("frei-anna-sipo");
      for (const m of MED) expect(l, name).not.toContain(m);
    }
    expect((await direkt("teamleiter")).length, "le TL lit le journal en direct (sinon le banc ne prouve rien)").toBeGreaterThan(0);
  });
  it("la porteuse lit la ligne de SA pièce", async () => {
    const l = await seite("ma");
    expect(l).toContain("z9");
    expect(l).not.toContain("med-bert-g25");
  });
});

describe("B2 tour 2 · ⑦ juger APRÈS les réponses : la proposition et l'assistant ne bloquent plus tout le monde au premier clic", () => {
  afterEach(() => { medizinZuruecksetzen(); });
  it("medizinVorab rend le verdict du serveur ; le premier passage seul aurait tout fermé (« wird geprüft »)", async () => {
    await regelSetzen("nur_abgelaufen");
    await setzen(VK, VERWALTUNG);
    const projiziert = JSON.parse((await als(db, "teamleiter", async () => (await q("select public.app_state_eigen_lesen($1) r", [VK]))[0].r)).value);
    const sd = STAMM("nur_abgelaufen");
    const tuer = (vw) => LEUTE.map((id) => darfEingeplantWerden({ id, name: id }, { datum: P(0), funktion: "SIPO" },
      planungsKontext({ stammdaten: sd, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen })).erlaubt);
    const soll = tuer({ maDokumente: DOKS, dokumentTypen: TYPEN });
    expect(soll.some(Boolean)).toBe(true);
    medizinProfilSetzen("teamleiter"); medizinRpcSetzen((fragen) => fragenAls("teamleiter", fragen));
    expect(tuer(projiziert).every((x) => x === false), "sans attendre : tout est fermé").toBe(true);
    medizinZuruecksetzen(); medizinProfilSetzen("teamleiter"); medizinRpcSetzen((fragen) => fragenAls("teamleiter", fragen));
    expect(await medizinVorab(() => tuer(projiziert))).toEqual(soll);
  });
});

/** M9 (01.12) : l'instant UTC (« AAAA-MM-JJTHH:MM:00Z ») d'une heure murale locale à J+n — le jour local de P(n). */
function lokalUmUtc(n, h, m) {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0);
  return `${d.toISOString().slice(0, 16)}:00Z`;
}

/** M9 (01.12) : le jour de Berlin (celui du serveur) à J+n, « AAAA-MM-JJ » — sous TZ=Europe/Berlin, le même que P(n). */
function PB(n) {
  const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
