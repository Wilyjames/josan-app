// ============================================================
//  LOT 55 (18.12.2026, B) — LA PREUVE DE BOUT EN BOUT de l'objectif de la Chefin : « le jumeau détecte un événement et lance
//  l'Ablauf correspondant selon le niveau réglé ; quand on paramètre, ça doit fonctionner, même la paie ».
//  Monde PGlite : TOUTES les migrations de la pose k (+ 202400 de ce lot) ; read_from = la carte de prod du banc
//  (carte-prod-entlasten-aus-plus5.json) + les clés _1217 AN en prod (REPRISE §00.6) + celles de la pose k.
//  Pour chacun des 11 domaines : un événement typique (fin d'un Ablauf du catalogue, signal V7 ; verw : la détection réelle
//  d'un déclencheur) → Ablauf suivant du catalogue → niveau réglé PAR LA PORTE DU PUPITRE (zwilling_ablauf_stufe_setzen) :
//  1 signal · 2 Vorschlag · 3 attend le Ja, puis la porte du module · 4 délai d'Einspruch, tick, la porte, puis Rückgängig ;
//  Stopp du domaine (sa clé AUS : le serveur refuse, rien ne part) ; niveau 0 (rien). Traces : zwilling_auftraege,
//  vernetzung_ereignis, zwilling_regler_verlauf. Paie : jamais au-delà de 3, jamais d'écriture sans Ja, aucun calcul touché.
//  Les portes des MODULES sont des enregistreurs (aucun stockage de l'app ici) ; tout le reste est le code réel : lanceur,
//  lecteur du niveau, exécuteurs communs, gestes et exécuteurs des domaines, fonctions serveur.
//  Données inventées. Rejoué en UTC et Europe/Berlin. Rapport : docs/plan-1217/B55-bout-en-bout.md.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
const { R, rec } = vi.hoisted(() => {
  const R = { rufe: [] };
  const rec = (praefix, extra = {}) => new Proxy({}, { get: (t, name) => (typeof name !== "string" || name === "then" ? undefined
    : extra[name] || (async (...a) => { R.rufe.push([`${praefix}.${name}`, ...a]); return { id: `${praefix}-ok` }; })) });
  return { R, rec };
});
vi.mock("../../modules/datencenter/registerRepository.js", async (orig) => ({ ...(await orig()), registerRepository: rec("reg", {
  zeiger: async () => [{ id: "Z-1", bestaetigt: false, herkunft: "vorschlag", indizien: [{ art: "name" }, { art: "datum" }] }] }) }));
vi.mock("../../modules/koordination/repository.js", async (orig) => ({ ...(await orig()), koordinationRepository: rec("koord", {
  // 24.12 (JUMEAU-2, koordRueck1224.js) : le geste passe par la porte de toujours À TRAVERS mitRueckweg, qui garde l'image d'avant ; l'enregistreur note la vraie porte
  mitRueckweg: async ({ id, tuer, args }) => { R.rufe.push([`koord.${tuer}`, ...args]); return { ergebnis: { id }, bild: { id, organisationStatus: null } }; },
  zurueckstellen: async (x) => { R.rufe.push(["koord.zurueckstellen", x]); return { id: x.id }; } }) }));
vi.mock("../../modules/projekte/qmFreigabe.js", async (orig) => ({ ...(await orig()), qmFreigabeRepository: rec("qm") }));
vi.mock("../../modules/kraftstoff/repository.js", async (orig) => ({ ...(await orig()), kraftstoffRepository: rec("kr") }));
vi.mock("../../modules/statistik/repository.js", async (orig) => ({ ...(await orig()), statistikRepository: rec("st") }));
vi.mock("../../modules/ln/managementRepository.js", async (orig) => ({ ...(await orig()), lnManagementRepository: rec("lnm") }));
vi.mock("../../modules/bautagebuch/repository.js", async (orig) => ({ ...(await orig()), bautagebuchRepository: rec("btb") }));
vi.mock("../../modules/notation/repository.js", async (orig) => ({ ...(await orig()), notationRepository: rec("nt") }));
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { wirkungKarteSetzen, wirkungLaden, ausloeserAlle, laufQuellen, _bancLaufLeeren } from "../../lib/vernetzung/lauf.js";
import { vernetzungLeserKarteSetzen, vernetzungRpcSetzen, ablaufStufenLaden, ablaufStufenSetzen } from "../../lib/vernetzung/leser.js";
import { gestenAlle, gesteVon, gesteDeckel, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { stufeHandeln, jaSagen, faelligeAusfuehren, rueckgaengigMachen, neinSagen } from "../../lib/vernetzung/ausfuehren.js";
import { ereignisMelden } from "../../lib/vernetzung/ereignis.js";
import { _bancLohnMonat } from "../../lib/vernetzung/wirkung/paieMonat1223.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { ABLAUF_DOMAENE } from "../../lib/vernetzung/domaenen.gen.js";
import { FOLGEN_ROH } from "../../lib/vernetzung/ereignisse.gen.js";

// le poste a la même session que le serveur (rpc : KONTEN.chefin) : la paie demande qui dit Ja (wirkung/paieMonat1223.js#darfLohn)
const SITZUNG = { name: "Probe Leitung", drole: "chefin", droles: ["chefin"], email: "leitung@probe.invalid" }; let sitzung = SITZUNG; akteurLeserSetzen(() => sitzung);
const W = process.cwd();
const J = (x) => JSON.stringify(x);
const PROD = JSON.parse(fs.readFileSync(path.join(W, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const DOMAENEN = ["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation", "lohn"];
// REPRISE §00.6 (clés _1217 AN en prod, 17.12 soir) + la pose k
const AN_1217 = ["concept:vernetzung_1217", "zwilling:regler_1213", "zwilling:einheitlich_ensemble_1217",
  ...["admin_tuer", "ausfuehrer", "auto_max", "autonomie_beleg", "entwurf_objekt", "ereignis", "frist_einheit", "ich", "kette", "leser", "schutz_regler"].map((k) => `vernetzung:${k}_1217`),
  ...DOMAENEN.filter((d) => d !== "lohn").map((d) => `vernetzung:luecken_${d}_1217`),
  ...DOMAENEN.map((d) => `vernetzung:wirkung_${d}_1217`),
  "hotfix:signal_trous_1217", "planspiel:pupitre_1217"];
const KARTE = { ...PROD, ...Object.fromEntries(AN_1217.map((k) => [k, "an"])) };
const MIGRATION = "supabase/migrations/20261217202400_vernetzung_paie_setzen.sql";

let db; let karte = { ...KARTE };
const q = async (sql, p) => (await db.query(sql, p)).rows;
const karteSchreiben = () => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(karte)]);
const lies = (k) => karte[k] === "an";
async function schalter(k, an) { karte = { ...karte, [k]: an ? "an" : "aus" }; await karteSchreiben(); }
/** Un appel RPC comme la Geschäftsführung (porte authenticated, garde zwilling_regler_garde). */
async function rpc(name, args = {}) {
  const namen = Object.keys(args); const werte = namen.map((n) => args[n]);
  const typ = (v) => (Array.isArray(v) ? "::text[]" : v && typeof v === "object" ? "::jsonb" : "");
  const sql = `select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}${typ(werte[i])}`).join(", ")}) r`;
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, werte.map((v) => (v && typeof v === "object" && !Array.isArray(v) ? J(v) : v))))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return { fehler: true, code: String(e.code || "") }; }
}
const PORTEN = Object.freeze({
  anlegen: (a) => rpc("zwilling_auftrag_anlegen", a), lesen: (a = {}) => rpc("zwilling_auftraege_lesen", a), ja: (a) => rpc("zwilling_auftrag_ja", a),
  nein: (a) => rpc("zwilling_auftrag_nein", a), erledigt: (a) => rpc("zwilling_auftrag_erledigt", a), rueckgaengig: (a) => rpc("zwilling_auftrag_rueckgaengig", a),
});
const JOURNAL = (a) => rpc("vernetzung_ereignis_melden", a);
const pupitre = (ablauf, stufe) => rpc("zwilling_ablauf_stufe_setzen", { p_ablauf: ablauf, p_stufe: stufe, p_grund: "Banc LOT 55" });
const tick = async () => { await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where status = 'einspruch_frist'"); return (await q("select public.vernetzung_tick() n"))[0].n; };
const zeile = async (schluessel) => (await q("select status, stufe, geste, ablauf from public.zwilling_auftraege where schluessel = $1", [schluessel]))[0] || null;
const auftrag = async (schluessel) => { const l = await PORTEN.lesen({}); return (Array.isArray(l) ? l : []).find((a) => a.schluessel === schluessel) || null; };
const rufe = (praefix) => R.rufe.filter((r) => r[0].startsWith(praefix));

// domaine → [Ablauf qui finit (événement), Ablauf suivant, geste, objet de l'événement, porte, porte inverse, champ attendu]
const FALL = {
  plan: ["D1.koordination.organisationAkzeptieren", "D1.koordination.organisationVorschlagen", "pl.koordination.organisationVorschlagen.organisationVorschlagen", { id: "TODO-1", organisationDeadline: "2026-12-21" }, "koord.todoOrganisation", "koord.zurueckstellen", { id: "TODO-1" }],
  terrain: ["D4.phasec.checklistePruefen", "D4.phasec.kontrolle", "te.phasec.kontrolle.qmFreigabeErteilen", { vorlage: "VORLAGE-1", version: "2" }, "qm.freigabeErteilen", "qm.freigabeZurueckziehen", { vorlage: "VORLAGE-1" }],
  res: ["kraftstoff.ablauf.papierkorb", "kraftstoff.ablauf.leitstandPruefung", "rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen", { belegId: "BELEG-1", betragFinal: "42,5" }, "kr.belegPruefen", "kr.pruefungWiederOeffnen", { belegId: "BELEG-1" }],
  komm: ["D4.todo.aufgabeZuweisen", "D4.todo.zugewieseneAufgabeBearbeiten", "km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen", { id: "TODO-2", organisationDeadline: "2026-12-22" }, "koord.todoOrganisation", "koord.zurueckstellen", { id: "TODO-2" }],
  geld: ["D4.statistik.eigeneKosten", "D4.statistik.kostenZuordnung", "gd.statistik.kostenZuordnung.kostenmodellSetzen", { kategorie: "miete", wirkung: "fix", monat: "2026-12" }, "st.kostenmodellSetzen", "st.kostenmodellZuruecksetzen", { kategorie: "miete" }],
  ln: ["D2.ln.selbstHochladen", "D2.ln.zeitraum", "ln.ln.zeitraum.boxAkzeptieren", { tag: "2026-12-14", bi: "0", von: "08:00", bis: "16:00", baustelle: "BS-1", lnId: "LN-1" }, "lnm.boxAkzeptieren", "lnm.boxZuordnungAufheben", { tag: "2026-12-14" }],
  projekte: ["D2.bautagebuch.eintrag", "D2.bautagebuch.freigabe", "pj.bautagebuch.freigabe.freigeben", { id: "EINTRAG-1", schluessel: "foto-1" }, "btb.freigeben", "btb.freigeben", null],
  notation: ["D2.notation.puenktlichkeitVorschlag", "D2.notation.vorschlagEntscheiden", "nt.notation.vorschlagEntscheiden.faktVorschlagen", { mitarbeiterId: "MA-1", quelle: "puenktlichkeit", refId: "REF-1" }, "nt.faktVorschlagen", null, { mitarbeiterId: "MA-1" }],
  lohn: ["kraftstoff.ablauf.rueckforderung", "DL.lohn.kraftstoffAbzugEntscheiden", "lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugBestaetigen", { id: "ABZUG-1", monat: "2026-12" }, "kr.lohnabzugBestaetigen", "kr.lohnabzugStornieren", { id: "ABZUG-1" }],
};
const BERICHT = {};
const notiere = (d, schritt, wert) => { (BERICHT[d] ||= {})[schritt] = wert; };
let nr = 0;
/** L'événement : l'Ablauf `von` vient de finir sur l'objet → la suite `nach` (V7). → { folge, schluessel } */
async function ereignis(d) {
  const [von, nach, , objekt] = FALL[d]; nr += 1;
  const ref = `b55-${d}-${nr}`;
  const r = await ereignisMelden({ art: "ablauf_ende", ref, ablauf: von, objekt }, PORTEN, JOURNAL);
  const folge = r && r.folgen ? r.folgen.find((f) => f.folge === nach) : null;
  return { folge, schluessel: `ereignis:${von}:${ref}:${nach}`, r };
}
const stufenNeu = () => ablaufStufenLaden((name, args) => rpc(name, args));

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261217202400_vernetzung_paie_setzen.sql"] });
  await karteSchreiben();
  await db.exec(__anwenden(() => fs.readFileSync(path.join(W, MIGRATION), "utf8")));
  wirkungKarteSetzen(lies); vernetzungLeserKarteSetzen(lies); vernetzungRpcSetzen((n, a) => rpc(n, a));
  _bancGestenLeeren(); _bancLaufLeeren();
  expect((await wirkungLaden()).sort()).toEqual([...DOMAENEN].sort());
}, 1_800_000);
afterAll(async () => {
  if (process.env.B55_BERICHT) fs.writeFileSync(process.env.B55_BERICHT, JSON.stringify(BERICHT, null, 1));   // hors du dépôt
  wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); vernetzungRpcSetzen(null); ablaufStufenSetzen(null); _bancGestenLeeren(); _bancLaufLeeren();
  if (db) await db.close();
});

describe("LOT 55 · le monde de la pose k", () => {
  it("11 domaines branchés, 2 lectures : clés de la carte = celles du serveur", async () => {
    for (const d of DOMAENEN) expect((await q("select public.vernetzung_wirkung_an($1) a", [d]))[0].a, d).toBe(true);
    expect(gestenAlle().length).toBeGreaterThan(1000);
    // V2-SELBST (18.12) : aucun exécuteur ne lit autopilot:ln_1214, et la prod ne l'a pas. Les pas LN partent par la VERNETZUNG
    // (vernetzung:wirkung_ln_1217) : le niveau 4 de « ln » ci-dessous passe SANS cette clé.
    expect(karte["autopilot:ln_1214"]).toBeUndefined();
  });
});

for (const d of ["plan", "terrain", "res", "komm", "geld", "ln", "projekte", "notation"]) {
  describe(`LOT 55 · ${d} : événement → Ablauf → niveau réglé`, () => {
    const [von, nach, geste, objekt, hin, zurueck, erwartet] = FALL[d];
    const kreis = (FOLGEN_ROH[von] || []).some(([n, , , k]) => n === nach && k === 1);
    it("le pas a son geste ; le pupitre règle le niveau", async () => {
      expect(gesteVon(geste), geste).toBeTruthy();
      expect(ABLAUF_DOMAENE[nach]).toBe(d);
      notiere(d, "geste", "OK");
    });
    it("1 : signal, aucun ordre", async () => {
      expect(await pupitre(nach, 1)).toMatchObject({ stufe: 1 }); await stufenNeu();
      const { folge, schluessel } = await ereignis(d);
      expect(folge).toMatchObject({ tun: "signal", stufe: 1 }); expect(await zeile(schluessel)).toBe(null);
      notiere(d, "1", "OK");
    }, 300000);
    it("2 : Vorschlag (ordre « vorschlag »), la porte n'est pas appelée", async () => {
      await pupitre(nach, 2); await stufenNeu(); R.rufe = [];
      const { folge, schluessel } = await ereignis(d);
      expect(folge).toMatchObject({ tun: "vorschlagen", stufe: 2 }); expect(await zeile(schluessel)).toMatchObject({ status: "vorschlag", stufe: 2 });
      expect(rufe(hin.split(".")[0] + ".")).toEqual([]);
      notiere(d, "2", "OK");
    }, 300000);
    it("3 : attend le Ja ; Nein → rien ; Ja → la porte du module, avec l'objet de l'événement", async () => {
      await pupitre(nach, 3); await stufenNeu(); R.rufe = [];
      let { folge, schluessel } = await ereignis(d);
      const pd = gesteDeckel(gesteVon(geste), objekt);   // LOT projekte-deckel (18.12) : un pas plafonné à 2 (projets) reste un brouillon, même réglé à 3
      if (pd < 3) {
        expect(folge).toMatchObject({ tun: "vorschlagen", stufe: pd }); expect(rufe(hin)).toEqual([]);
        notiere(d, "3", `plafond ${pd} (${gesteVon(geste).deckelGrund})`);
        return;
      }
      expect(folge).toMatchObject({ tun: "fragen", stufe: 3 });
      expect(rufe(hin)).toEqual([]);
      expect(await neinSagen(await auftrag(schluessel), "Banc", PORTEN)).toMatchObject({ lief: true, status: "abgelehnt" });
      expect(rufe(hin)).toEqual([]);
      ({ folge, schluessel } = await ereignis(d));
      const r = await jaSagen(await auftrag(schluessel), {}, PORTEN);
      expect(r).toMatchObject({ lief: true, status: "ausgefuehrt" });
      expect(rufe(hin).length).toBe(1);
      if (erwartet) expect(rufe(hin)[0][1]).toMatchObject(erwartet);
      notiere(d, "3", "OK");
    }, 300000);
    it("4 : délai d'Einspruch, puis seul ; Rückgängig défait (ou le plafond du pas tient)", async () => {
      const g = gesteVon(geste);
      const deckel = Math.min(kreis || !g.rueckgaengig ? 3 : g.deckel != null ? Math.min(4, g.deckel) : 4, gesteDeckel(g, objekt));   // LOT projekte-deckel : le plafond du geste
      await pupitre(nach, 4); await stufenNeu(); R.rufe = [];
      const { folge, schluessel } = await ereignis(d);
      if (deckel < 4) {
        expect(folge).toMatchObject(deckel < 3 ? { tun: "vorschlagen", stufe: deckel } : { tun: "fragen", stufe: 3 });   // le pas ne va pas plus haut que ce que sa porte permet
        expect(rufe(hin)).toEqual([]);
        notiere(d, "4", `plafond ${deckel} (${kreis ? "kreis : la suite revient vers son déclencheur, un Ja casse la boucle" : g.deckelGrund || "kein Rückgängig"})`);
        return;
      }
      expect(folge).toMatchObject({ tun: "starten", stufe: 4 });
      expect(await zeile(schluessel)).toMatchObject({ status: "einspruch_frist", stufe: 4 });
      expect(rufe(hin)).toEqual([]);
      expect(await tick()).toBeGreaterThanOrEqual(1);
      expect(await faelligeAusfuehren({}, PORTEN)).toMatchObject({ ausgefuehrt: 1, fehler: 0 });
      expect(rufe(hin).length).toBe(1);
      const a = await auftrag(schluessel);
      expect(a.status).toBe("ausgefuehrt");
      const n = R.rufe.length;
      expect(await rueckgaengigMachen(a, {}, PORTEN)).toMatchObject({ lief: true, status: "rueckgaengig" });
      expect(R.rufe.length).toBe(n + 1); expect(R.rufe.at(-1)[0]).toBe(zurueck);
      notiere(d, "4", "OK");
    }, 300000);
    it("Stopp du domaine : rien ne part ; niveau 0 : rien", async () => {
      await schalter(`vernetzung:wirkung_${d}_1217`, false); R.rufe = [];
      const { folge, schluessel } = await ereignis(d);
      expect(folge.tun).toMatch(/^nicht:/); expect(await zeile(schluessel)).toBe(null); expect(R.rufe).toEqual([]);
      await schalter(`vernetzung:wirkung_${d}_1217`, true);
      await pupitre(nach, 0); await stufenNeu();
      const z = await ereignis(d);
      expect(z.folge).toMatchObject({ tun: "nichts" }); expect(await zeile(z.schluessel)).toBe(null);
      notiere(d, "stopp", "OK");
    }, 300000);
  });
}

describe("LOT 55 · verw : la détection réelle d'un déclencheur (Datencenter, deux indices)", () => {
  it("1 → 4, Rückgängig ; Stopp", async () => {
    const A = "D4.datencenter.vorschlagKlaeren";
    const aus = ausloeserAlle().find((x) => x.id === "dc.vorschlagBestaetigen");
    const lauf = async () => { const f = await aus.finden(new Map()); expect(f.length).toBe(1); nr += 1;
      return { h: await stufeHandeln({ geste: aus.geste, schluessel: `${f[0].schluessel}:${nr}`, ctx: f[0].ctx }, laufQuellen(), PORTEN), s: `${f[0].schluessel}:${nr}` }; };
    await pupitre(A, 1); await stufenNeu(); expect((await lauf()).h).toMatchObject({ effekt: "signal" });
    await pupitre(A, 2); await stufenNeu(); expect((await lauf()).h).toMatchObject({ effekt: "vorschlag" });
    await pupitre(A, 3); await stufenNeu(); R.rufe = [];
    const drei = await lauf(); expect(drei.h).toMatchObject({ effekt: "wartet_ja" }); expect(R.rufe).toEqual([]);
    expect(await jaSagen(await auftrag(drei.s), {}, PORTEN)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.rufe.map((r) => r[0])).toEqual(["reg.vorschlagBestaetigen"]); expect(R.rufe[0][1]).toBe("Z-1");
    await pupitre(A, 4); await stufenNeu(); R.rufe = [];
    const vier = await lauf(); expect(vier.h).toMatchObject({ effekt: "einspruch_frist" });
    await tick(); expect(await faelligeAusfuehren({}, PORTEN)).toMatchObject({ ausgefuehrt: 1 });
    const a = await auftrag(vier.s);
    expect(await rueckgaengigMachen(a, {}, PORTEN)).toMatchObject({ status: "rueckgaengig" });
    expect(R.rufe.map((r) => r[0])).toEqual(["reg.vorschlagBestaetigen", "reg.zeigerSchliessen"]);
    await schalter("vernetzung:wirkung_verw_1217", false);
    expect((await lauf()).h).toMatchObject({ lief: false, grund: "server", code: "55000" });
    await schalter("vernetzung:wirkung_verw_1217", true);
    for (const k of ["geste", "1", "2", "3", "4", "stopp"]) notiere("verw", k, "OK");
  }, 600000);
});

describe("LOT 55 · netz : branché, mais aucun pas exécutable (par conception)", () => {
  it("niveau 4 réglé → signal seulement (plafond 1, raison dite)", async () => {
    const g = gestenAlle().find((x) => ABLAUF_DOMAENE[x.ablauf] === "netz");
    expect(await pupitre(g.ablauf, 4)).toMatchObject({ stufe: 4 }); await stufenNeu();
    const h = await stufeHandeln({ geste: g.id, schluessel: "b55-netz" }, laufQuellen(), PORTEN);
    expect(h).toMatchObject({ lief: true, effekt: "signal" });
    expect(g.deckelGrund).toBeTruthy();
    notiere("netz", "geste", "OK"); notiere("netz", "1", "OK");
    for (const k of ["2", "3", "4"]) notiere("netz", k, `plafond 1 : ${g.deckelGrund}`);
    notiere("netz", "stopp", "OK (rien ne part déjà)");
  }, 300000);
});

describe("LOT 55 · lohn : paramétrable, jamais au-delà du Ja, aucun calcul touché", () => {
  const [, nach, geste, , hin, zurueck] = FALL.lohn;
  it("clé lohn AUS : le pupitre refuse (0A000), la suite de paie ne part pas", async () => {
    await schalter("vernetzung:wirkung_lohn_1217", false);
    expect(await pupitre(nach, 3)).toMatchObject({ fehler: true, code: "0A000" });
    const { folge } = await ereignis("lohn");
    expect(folge).toMatchObject({ tun: "paie" });
    await schalter("vernetzung:wirkung_lohn_1217", true);
    notiere("lohn", "stopp", "OK (clé AUS : 0A000, « paie »)");
  }, 300000);
  it("1, 2 ; 3 attend le Ja (Nein → aucune écriture) ; Ja → la porte du Kraftstoff, Rückgängig → storniert", async () => {
    expect(gesteVon(geste)).toBeTruthy(); notiere("lohn", "geste", "OK");
    await pupitre(nach, 1); await stufenNeu();
    expect((await ereignis("lohn")).folge).toMatchObject({ tun: "signal" }); notiere("lohn", "1", "OK");
    await pupitre(nach, 2); await stufenNeu(); R.rufe = [];
    expect((await ereignis("lohn")).folge).toMatchObject({ tun: "vorschlagen" }); expect(R.rufe).toEqual([]); notiere("lohn", "2", "OK");
    await pupitre(nach, 3); await stufenNeu(); R.rufe = [];
    let e = await ereignis("lohn"); expect(e.folge).toMatchObject({ tun: "fragen", stufe: 3 });
    expect(await neinSagen(await auftrag(e.schluessel), "Banc", PORTEN)).toMatchObject({ status: "abgelehnt" });
    expect(R.rufe).toEqual([]);
    e = await ereignis("lohn");
    // Z4 23.12 : la paie demande l'écran Lohn, et que cet appareil ait montré qui et combien (la chaîne du mois) ; sinon l'ordre reste ouvert et rien ne s'écrit
    const D = { darf: true, jePerson: true, monat: "2026-12", kraftstoffOffen: [{ id: "ABZUG-1", maName: "Muster 1", betrag: 45 }], fuhrparkOffen: [], klaerungen: [], vorschuesseOffen: [] };
    _bancLohnMonat(async () => ({ lesen: async () => D, kette: () => ({ monat: "2026-12", schritte: [] }), ...(await import("../../modules/lohn/kette1223/vorbereiten.js")) }));
    sitzung = { ...SITZUNG, drole: "qm" }; expect(await jaSagen(await auftrag(e.schluessel), {}, PORTEN)).toEqual({ lief: false, grund: "kein_recht" }); sitzung = SITZUNG;
    expect(await jaSagen(await auftrag(e.schluessel), {}, PORTEN)).toMatchObject({ lief: false, grund: "nicht_gelesen" }); expect(R.rufe).toEqual([]);
    expect(await gesteVon(geste).worauf((await auftrag(e.schluessel)).entwurf)).toContain("Muster 1");
    expect(await jaSagen(await auftrag(e.schluessel), {}, PORTEN)).toMatchObject({ status: "ausgefuehrt" });
    expect(R.rufe.map((r) => r[0])).toEqual([hin]); expect(R.rufe[0][1]).toMatchObject({ id: "ABZUG-1", monat: "2026-12", bearbeiter: SITZUNG.name });
    expect(await rueckgaengigMachen(await auftrag(e.schluessel), {}, PORTEN)).toMatchObject({ status: "rueckgaengig" });
    expect(R.rufe.at(-1)[0]).toBe(zurueck);
    notiere("lohn", "3", "OK");
  }, 600000);
  it("4 demandé au pupitre : le serveur le ramène à 3 (« gedeckelt ») ; l'ordre attend toujours le Ja", async () => {
    expect(await pupitre(nach, 4)).toMatchObject({ stufe: 3, gedeckelt: true, gewuenscht: 4 });
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [nach]))[0].stufe).toBe(3);
    await stufenNeu(); R.rufe = [];
    const e = await ereignis("lohn");
    expect(e.folge).toMatchObject({ tun: "fragen", stufe: 3 }); expect(R.rufe).toEqual([]);
    expect(await rpc("zwilling_auftrag_anlegen", { p_geste: geste, p_ablauf: nach, p_schritt: "kraftstoff.lohnabzugBestaetigen", p_entwurf: {}, p_stufe: 4, p_schluessel: "b55-lohn-direkt-4" })).toMatchObject({ fehler: true, code: "22023" });
    notiere("lohn", "4", "plafond 3 (serveur + geste : argent, nur nach Ja)");
  }, 300000);
  it("traces : ordres, journal V7, Verlauf du pupitre", async () => {
    const st = await q("select status, count(*)::int n from public.zwilling_auftraege group by 1 order by 1");
    expect(st.map((r) => r.status)).toEqual(expect.arrayContaining(["abgelehnt", "ausgefuehrt", "rueckgaengig", "vorschlag"]));
    expect((await q("select count(*)::int n from public.vernetzung_ereignis"))[0].n).toBeGreaterThan(30);
    expect((await q("select count(*)::int n from public.zwilling_regler_verlauf where grund = 'Banc LOT 55'"))[0].n).toBeGreaterThan(40);
    for (const d of DOMAENEN) notiere(d, "trace", "OK");
  }, 300000);
});
