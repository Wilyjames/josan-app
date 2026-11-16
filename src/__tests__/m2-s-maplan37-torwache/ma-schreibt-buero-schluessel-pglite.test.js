// ============================================================
//  M2.s-maplan37-torwache (13.11.2026) — remarque d'audit « ba-16 (b) ».
//  torWache (src/lib/torwache.js:62-80) se tait devant drole « mitarbeiter »
//  (istProfil faux, l.77) : les portes du BUREAU restent ouvertes à une session
//  MA par la console. QUESTION : qu'est-ce qui est ouvert AUJOURD'HUI CÔTÉ
//  SERVEUR pour une session MA ?
//
//  Hypothèse mesurée : « une session MA écrit toute clé app_state qu'elle lit »
//  (app_state_schreibbar retombe sur app_state_lesbar hors profil Dispo,
//  20261103180000_s1_lesen_schreiben_schliessen.sql:488-497).
//
//  Les deux portes REST d'un MA, comme le client (src/supabase.js:397-412) :
//   · TABLE : update … where key and version (CAS), rôle authenticated, RLS ;
//   · PART  : app_state_eigen_lesen → geste → app_state_eigen_schreiben (RPC,
//     SECURITY DEFINER), que trg_15_app_state_ma_eigene juge ensuite.
//  Le profil Dispo passe par la TABLE (sa porte).
//  Banc de CONSTAT : faute = constat (chiffres nus) + `it.fails` (comportement juste).
//  Chaque geste dans une transaction ANNULÉE. DONNÉES INVENTÉES (« MA Eins », « MA Zwei »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
const version = async (k) => Number((await q("select version from public.app_state where key = $1", [k]))[0].version);
const wert = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);

/** Porte TABLE (CAS du client) dans une transaction annulée : "ok:<lignes>" ou le SQLSTATE. */
async function tisch(rolle, k, neu) {
  const v = await version(k);
  return als(db, rolle, async () => {
    await db.exec("begin");
    try {
      const r = await db.query("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3", [k, JSON.stringify(neu), v]);
      return "ok:" + (r.affectedRows ?? 0);
    } catch (e) { return e.code; } finally { await db.exec("rollback"); }
  });
}
/** Porte PART du MA : il lit SA part, y fait le geste, la renvoie. "42501" | "unveraendert" | "ok"
 *  (+ `danach` = la valeur ENTIÈRE après le geste, lue hors session, avant l'annulation). */
async function teil(k, geste) {
  const v = await version(k);
  return als(db, "ma", async () => {
    await db.exec("begin");
    try {
      const l = (await db.query("select public.app_state_eigen_lesen($1) j", [k])).rows[0].j;
      const sicht = l ? JSON.parse(l.value) : null;
      const r = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) j", [k, JSON.stringify(geste(sicht)), l ? Number(l.version) : v])).rows[0].j;
      await db.exec("reset role");
      const danach = JSON.parse((await db.query("select value from public.app_state where key = $1", [k])).rows[0].value);
      return { wie: r && r.unveraendert ? "unveraendert" : "ok", danach };
    } catch (e) { return { wie: e.code }; } finally { await db.exec("rollback"); }
  });
}
async function mitReadFrom(schluessel, fn) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'ein'))
                  on conflict (key) do update set value = public.app_config.value || excluded.value`, [schluessel]);
  try { return await fn(); } finally { await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [schluessel]); }
}

// --- les magasins du bureau (valeurs inventées) ---
const B1 = { id: "b-1", typ: "ausgabe", artikelId: "art-1", menge: 2, empfaengerId: "ma-eins", empfaenger: "MA Eins", wer: "Lager", ts: "2026-11-02T08:00:00Z" };
const B2 = { id: "b-2", typ: "ausgabe", artikelId: "art-1", menge: 1, empfaengerId: "ma-zwei", empfaenger: "MA Zwei", wer: "Lager", ts: "2026-11-02T08:00:00Z" };
const MAT = { inventar: [{ id: "art-1", name: "Helm", bestand: 5 }], bewegungen: [B1, B2], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
const ANT = [{ id: "a-1", name: "MA Eins", maId: "ma-eins", typ: "Urlaub", von: "2026-12-01", bis: "2026-12-03", status: "beantragt" }];
const FUEL = { anfragen: [{ id: "f-1", maId: "ma-eins", status: "eingereicht", betrag: 40, motiv: "Baustelle" }], belege: [], chats: [], bewegungen: [], doppelVersuche: [], doppelFreigaben: [] };
const FP = { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-0001" }], zuordnungen: [], ereignisse: [], protokolle: [], fahrzeugAnfragen: [] };
const NOT = { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [] };
const NK = [{ id: "nk-1", titel: "Abweichung", status: "offen", erfasstVon: "Dispo", ergaenzungen: [], erklaerungen: [] }];
const VERW = { maDokumente: [{ id: "d-1", mitarbeiterId: "ma-eins", typ: "Ersthelfer" }] };
const ABS = { "2026-10": { status: "offen" } };
const mapListe = (l, id, patch) => (Array.isArray(l) ? l.map((x) => (x && x.id === id ? { ...x, ...patch } : x)) : l);

/** Les portes du BUREAU dont la clé a une règle d'écriture MA (app_state_ma_schreibregel) :
 *  [porte (fichier:ligne, garde), clé, valeur, geste bureau (valeur entière), geste MA (sur sa part),
 *   profil Dispo SANS le droit, BON profil]. MESURÉ (ERWARTET) : [part sur SA vue, part avec la valeur
 *   BRUTE du bureau, refus du profil sans droit] — « unveraendert » = la RPC n'écrit rien. */
const ERWARTET = {
  "material.bewegungenLeeren": ["42501", "42501", "ok:0"],
  "material.vorschlagEntscheiden": ["42501", "42501", "ok:0"],
  "abwesenheitTor.entscheiden": ["42501", "42501", "ok:0"],
  "kraftstoff.annehmen": ["42501", "42501", "ok:0"],
  "fuhrpark.speichern": ["42501", "42501", "ok:0"],
  "notation.bewertungHinzufuegen": ["unveraendert", "unveraendert", "ok:0"],
  "nichtkonformitaeten.wirksamkeitPruefen": ["unveraendert", "42501", "42501"],
  "verwaltung.dokumentPruefen": ["unveraendert", "unveraendert", "ok:0"],
  "abschluss.schliessen": ["42501", "42501", "ok:0"],
};
const MIT_REGEL = {
  "material.bewegungenLeeren (material/repository.js:1195, wache :2905)": ["state:material", MAT,
    (s) => ({ ...s, bewegungen: [], rueckgaben: [], vorschlagEntscheidungen: {} }), (s) => ({ ...s, bewegungen: [], rueckgaben: [] }), "lohn", "material"],
  "material.vorschlagEntscheiden (material/repository.js:1071)": ["state:material", MAT,
    (s) => ({ ...s, vorschlagEntscheidungen: { "v-1": { entscheid: "angenommen", wer: "Lager" } } }),
    (s) => ({ ...s, vorschlagEntscheidungen: { "v-1": { entscheid: "angenommen", wer: "MA Eins" } } }), "lohn", "material"],
  "abwesenheitTor.entscheiden (abwesenheit/repository.js:161, wache :316)": ["state:antraege", ANT,
    (s) => mapListe(s, "a-1", { status: "genehmigt" }), (s) => mapListe(s, "a-1", { status: "genehmigt" }), "material", "chefin"],
  "kraftstoff.annehmen (kraftstoff/repository.js:1257, wache :2990)": ["state:fuelreq", FUEL,
    (s) => ({ ...s, anfragen: mapListe(s.anfragen, "f-1", { status: "angenommen", betragFreigegeben: 40 }) }),
    (s) => ({ ...s, anfragen: mapListe(s.anfragen, "f-1", { status: "angenommen", betragFreigegeben: 40 }) }), "fuhrpark", "kraftstoff"],
  "fuhrpark.speichern (fuhrpark/repository.js:243, wache :1726)": ["state:fuhrpark", FP,
    (s) => ({ ...s, fahrzeuge: [...s.fahrzeuge, { id: "fz-2", kennzeichen: "XX-0002" }] }),
    (s) => ({ ...s, fahrzeuge: [...(s.fahrzeuge || []), { id: "fz-2", kennzeichen: "XX-0002" }] }), "material", "fuhrpark"],
  "notation.bewertungHinzufuegen (notation/repository.js:264, wache :1148)": ["state:notation", NOT,
    (s) => ({ ...s, bewertungEreignisse: [{ id: "e-1", mitarbeiterId: "ma-eins", delta: 5 }] }),
    (s) => ({ ...s, bewertungEreignisse: [{ id: "e-1", mitarbeiterId: "ma-eins", delta: 5 }] }), "material", "teamleiter"],
  "nichtkonformitaeten.wirksamkeitPruefen (lib/audit/nichtkonformitaeten.js:849, wache :1130)": ["state:nichtkonformitaeten", NK,
    (s) => mapListe(s, "nk-1", { status: "geschlossen" }), (s) => mapListe(s, "nk-1", { status: "geschlossen" }), "material", "chefin"],
  "verwaltung.dokumentPruefen (verwaltung/repository.js:1277, wache :3607)": ["state:verwaltung", VERW,
    (s) => ({ ...s, maDokumente: mapListe(s.maDokumente, "d-1", { pruefung: { status: "geprueft", wer: "Büro" } }) }),
    (s) => ({ ...s, maDokumente: mapListe((s && s.maDokumente) || [], "d-1", { pruefung: { status: "geprueft", wer: "MA Eins" } }) }), "teamleiter", "verwaltung"],
  "abschluss.schliessen (abschluss/repository.js:197, wache :406)": ["state:monatsabschluss", ABS,
    (s) => ({ ...s, "2026-10": { status: "geschlossen" } }), (s) => ({ ...(s || {}), "2026-10": { status: "geschlossen" } }), "teamleiter", "lohn"],
};
/** Les portes du BUREAU dont la clé n'a AUCUNE règle d'écriture MA :
 *  [clé, profil sans droit (null = aucun : les 15 écrivent state:koordination), son refus mesuré, bon profil]. */
const OHNE_REGEL = {
  "koordination (koordination/repository.js:247, wache :2051)": ["state:koordination", null, null, "teamleiter"],
  "einsatzsteuerung bareme (einsatzsteuerung/repository.js:75, wache :127)": ["state:bareme", "teamleiter", "ok:0", "einsatzleiter"],
  "unterkunft (unterkunft/repository.js, wache :887)": ["state:unterkunft", "fahrgemeinschaft", "ok:0", "unterkunft"],
  "projekte (projekte/repository.js, mitWache :741)": ["state:projekte", "lohn", "ok:0", "projektmanager"],
  "statistik.kostenmodellSetzen (statistik/repository.js:192, wache :987)": ["state:statistik", "teamleiter", "42501", "statistiker"],
  "dossier (smart/dossierRepository.js:297)": ["state:dossiers", "qm", "ok:0", "statistiker"],
  "lohn konfig (lohn/repository.js, wache :1046)": ["state:lohnkonfig", "teamleiter", "ok:0", "lohn"],
  "lohn buero (lohn/buero.js, wache :904)": ["state:buero", "teamleiter", "ok:0", "lohn"],
  "ketten (lib/ketten/repository.js, wache :1200)": ["state:ketten", "lohn", "ok:0", "teamleiter"],
  "anschlaege (anschlaege/repository.js, wache :537)": ["state:anschlaege", "lohn", "ok:0", "verwaltung"],
  "dokumentation (dokumentation/repository.js:1221, mitWache :1610)": ["state:dokumentationen", "teamleiter", "ok:0", "chefin"],
  "planung.writeIndex (data/repositories/planung.js:199, mitWache :1179)": ["plan:index", "verwaltung", "ok:0", "teamleiter"],
};

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.profiles set mitarbeiter_id = 'ma-eins', name = 'MA Eins' where id = $1", [KONTEN.ma.sub]);
  await setzen("app:stammdaten", { firma: "J", mitarbeiter: [{ id: "ma-eins", name: "MA Eins" }, { id: "ma-zwei", name: "MA Zwei" }] });
  for (const [k, alt] of Object.values(MIT_REGEL)) await setzen(k, alt);
  for (const [k] of Object.values(OHNE_REGEL)) await setzen(k, { alt: 1 });
  await setzen("state:abschluss", { alt: 1 });
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("l'hypothèse : « le MA écrit toute clé qu'il lit »", () => {
  it("CONSTAT : au niveau de la POLICY, oui — pour le MA, app_state_schreibbar(k) = app_state_lesbar(k) sur toutes les clés mesurées", async () => {
    const keys = ["state:abschluss", "plan:index", ...Object.values(MIT_REGEL).map((x) => x[0]), ...Object.values(OHNE_REGEL).map((x) => x[0])];
    const paare = await als(db, "ma", async () => {
      const o = {}; for (const k of keys) o[k] = (await q("select public.app_state_schreibbar($1) s, public.app_state_lesbar($1) l", [k]))[0]; return o;
    });
    for (const k of keys) expect(paare[k].s, k).toBe(paare[k].l);
    expect(paare["state:abschluss"]).toEqual({ s: true, l: true });   // leseliste « offen »
    expect(paare["plan:index"]).toEqual({ s: true, l: true });        // leseliste « offen »
  });
  it("CONSTAT : mais NON en fait — state:abschluss et plan:index (lisibles, policy ouverte) : 42501 par trg_15_app_state_ma_eigene (aucune règle, unbekannt_sperren)", async () => {
    expect(await tisch("ma", "state:abschluss", { alt: 1, neu: 2 })).toBe("42501");
    expect(await tisch("ma", "plan:index", { alt: 1, neu: 2 })).toBe("42501");
  });
  it("CONSTAT : ce verrou est le SEUL — interrupteur app_state_ma_schalter.unbekannt_sperren = false : le MA écrit state:abschluss (1 ligne)", async () => {
    await db.exec("begin");
    try {
      await db.exec("update public.app_state_ma_schalter set unbekannt_sperren = false");
      const v = await version("state:abschluss");
      const n = await als(db, "ma", async () => (await db.query("update public.app_state set value = '{\"neu\":2}', version = $1 + 1 where key = 'state:abschluss' and version = $1", [v])).affectedRows);
      expect(n).toBe(1);
    } finally { await db.exec("rollback"); }
  });
});

describe("portes du bureau sur une clé SANS règle d'écriture MA", () => {
  for (const [porte, [k, ohne, ohneCode, mit]] of Object.entries(OHNE_REGEL)) {
    it(`JUSTE : ${k} — ${porte} : MA refusé (table ${k === "plan:index" ? "42501" : "0 ligne"}, part 42501) ; ${ohne || "aucun profil"} refusé ; ${mit} écrit`, async () => {
      const neu = { alt: 1, neu: 2 };
      expect(await tisch("ma", k, neu)).toBe(k === "plan:index" ? "42501" : "ok:0");
      expect((await teil(k, () => neu)).wie).toBe("42501");
      if (ohne) expect(await tisch(ohne, k, neu)).toBe(ohneCode);
      expect(await tisch(mit, k, neu)).toBe("ok:1");
    });
  }
});

describe("portes du bureau sur une clé AVEC règle d'écriture MA (le MA y écrit sa part)", () => {
  for (const [porte, [k, , buero, ma, ohne, mit]] of Object.entries(MIT_REGEL)) {
    const [eTeil, eBrut, eOhne] = ERWARTET[porte.split(" ")[0]];
    it(`JUSTE : ${porte} — ${k} : MA table 0 ligne, part ${eTeil} / brute ${eBrut} ; ${ohne} ${eOhne === "ok:0" ? "0 ligne" : eOhne} ; ${mit} écrit`, async () => {
      const alt = await wert(k);
      expect(await tisch("ma", k, buero(alt))).toBe("ok:0");
      expect((await teil(k, ma)).wie).toBe(eTeil);
      expect((await teil(k, () => buero(alt))).wie).toBe(eBrut);
      expect(await wert(k)).toEqual(alt);
      expect(await tisch(ohne, k, buero(alt))).toBe(eOhne);
      expect(await tisch(mit, k, buero(alt))).toBe("ok:1");
    });
  }
});

describe("LA BRÈCHE : material.bewegungMengeKorrigieren (material/repository.js:2129) — la quantité d'une Ausgabe", () => {
  const korr = (s) => ({ ...s, bewegungen: mapListe(s.bewegungen, "b-1", { menge: 0 }) });
  it("CONSTAT : la session MA corrige la quantité de SA propre Ausgabe par la part (2 → 0), interrupteur AUS", async () => {
    const t = await teil("state:material", korr);
    expect(t.wie).toBe("ok");
    expect(t.danach.bewegungen.find((b) => b.id === "b-1").menge).toBe(0);
    expect(t.danach.bewegungen.find((b) => b.id === "b-2").menge).toBe(1);   // celle d'un autre : intacte
  });
  it("CONSTAT : le bureau — lohn refusé (0 ligne), material écrit (1 ligne)", async () => {
    const alt = await wert("state:material");
    expect(await tisch("lohn", "state:material", korr(alt))).toBe("ok:0");
    expect(await tisch("material", "state:material", korr(alt))).toBe("ok:1");
  });
  it("CONSTAT : le correctif existe — read_from[\"material.ma_bewegungen_eng\"] = ein (20261111429300) : 42501", async () => {
    expect((await mitReadFrom("material.ma_bewegungen_eng", () => teil("state:material", korr))).wie).toBe("42501");
  });
  it.fails("JUSTE : interrupteur de prod (AUS) — le MA ne corrige pas une quantité d'Ausgabe (42501)", async () => {
    expect((await teil("state:material", korr)).wie).toBe("42501");
  });
});
