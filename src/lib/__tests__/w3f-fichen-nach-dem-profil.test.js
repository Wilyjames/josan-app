// ============================================================
//  W3f · 27.10.2026 — LE 403 `stammdaten_fichen_lesen` REVENAIT SUR LE STAGING.
//
//  W3e gardait l'appel par le profil de l'acteur (`verlaufAkteur().drole`),
//  mais l'app lit les Stammdaten au DÉMARRAGE, avant la connexion : sans
//  profil, la garde laissait passer — un 403 par session pour lohn,
//  einsatzleiter, fuhrpark et un Mitarbeiter (mesure du coordinateur, bundle
//  106cb2bac). L'app annonce maintenant la session (`akteurErwarten`) ; le
//  rapprochement attend le profil, et ne part que pour qui peut lire.
//  Montage repris de w3-fichen-lesen-nur-mit-recht (même faux serveur).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { setVerlaufAkteur, akteurErwarten } from "../verlauf.js";
import { MITARBEITER_WRITE_SERVER, fichenServerLesbar } from "../roles.js";

const faux = vi.hoisted(() => ({ zeilen: [], aufrufe: [], antwort: null, fehler: null, lesenFehler: null }));

vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") };
});

function anfrage(tabelle) {
  const filter = [];
  const b = {
    select() { return b; },
    in(spalte, werte) { filter.push([spalte, werte]); return b; },
    then(ok, nein) {
      const rows = tabelle === "mitarbeiter"
        ? faux.zeilen.filter((r) => filter.every(([s, w]) => w.includes(String(r[s])))) : [];
      faux.aufrufe.push({ art: "from", tabelle, filter: filter.slice() });
      return Promise.resolve({ data: rows, error: null }).then(ok, nein);
    },
  };
  return b;
}
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => anfrage(t),
    rpc: async (nom, args) => {
      // Comme le vrai : la fiche entière ne se lit QUE par la fonction serveur
      // (droits de colonne de `mitarbeiter`, 20260718400000).
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        if (faux.lesenFehler) return { data: null, error: faux.lesenFehler };
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args, blobVorher: JSON.parse(JSON.stringify(MEM["app:stammdaten"] || null)) });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: faux.antwort || { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** La ligne telle que la reprise la pose pour une fiche du bloc. */
const zeileVon = (f, version = 3) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, funktionen: f.funktionen || [], aktiv: true, gesperrte_funktionen: [],
  getragene_felder: Object.keys(f).filter((k) => ["name", "tel", "funktionen"].includes(k)), weitere: null });
const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"] };
const BERND = { id: "b1", name: "Bernd Muster", tel: "0171 1", funktionen: ["100 SI"] };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }, { ...BERND }], dokumentRegel: "nur_abgelaufen" });
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = () => faux.aufrufe.filter((x) => x.art === "rpc");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null; faux.lesenFehler = null;
  MEM[STAMMDATEN_KEY] = BLOB(); MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); akteurErwarten(false); setVerlaufAkteur(null); });

const lesen = () => faux.aufrufe.filter((x) => x.art === "lesen").length;

const warte = () => new Promise((r) => setTimeout(r, 0));

describe("W3f · la lecture du démarrage précède le profil (ordre réel de l'app)", () => {
  it("session annoncée, profil pas encore là : AUCUNE demande au serveur", async () => {
    akteurErwarten(); setVerlaufAkteur(null);
    await stammdatenLesen();
    expect(lesen()).toBe(0);
  });
  for (const r of ["lohn", "einsatzleiter", "fuhrpark", "mitarbeiter"]) {
    it(`le profil « ${r} » arrive ensuite : toujours aucune demande`, async () => {
      akteurErwarten(); setVerlaufAkteur(null);
      await stammdatenLesen();
      setVerlaufAkteur({ name: "Test", rolle: r, drole: r });
      await warte(); await warte();
      expect(lesen(), r).toBe(0);
    });
  }
  for (const r of MITARBEITER_WRITE_SERVER) {
    it(`le profil « ${r} » arrive ensuite : le rapprochement part, une fois`, async () => {
      akteurErwarten(); setVerlaufAkteur(null);
      await stammdatenLesen();
      expect(lesen()).toBe(0);
      setVerlaufAkteur({ name: "Test", rolle: r, drole: r });
      await warte(); await warte();
      expect(lesen(), r).toBe(1);
      setVerlaufAkteur({ name: "Test", rolle: r, drole: r });   // un second acteur ne rejoue pas
      await warte();
      expect(lesen(), r).toBe(1);
    });
  }
  // W3f · Union (coordinateur, 27.10) : le serveur juge sur TOUS les rôles du
  // compte (authorize(), A03). Production : un compte drole=lohn,
  // droles={lohn,verwaltung,teamleiter} peut lire — et ne demandait jamais.
  it("l'union drole + droles : lohn porté avec verwaltung/teamleiter demande, une fois", async () => {
    akteurErwarten(); setVerlaufAkteur(null);
    await stammdatenLesen();
    setVerlaufAkteur({ name: "Test", rolle: "lohn", drole: "lohn", droles: ["lohn", "verwaltung", "teamleiter"] });
    await warte(); await warte();
    expect(lesen()).toBe(1);
  });
  it("lohn seul, même avec sa liste (droles={lohn}) : aucune demande", async () => {
    akteurErwarten(); setVerlaufAkteur(null);
    await stammdatenLesen();
    setVerlaufAkteur({ name: "Test", rolle: "lohn", drole: "lohn", droles: ["lohn"] });
    await warte(); await warte();
    expect(lesen()).toBe(0);
  });
  it("le miroir lit l'union", () => {
    expect(fichenServerLesbar("lohn", ["lohn", "verwaltung"])).toBe(true);
    expect(fichenServerLesbar("lohn", ["lohn", "fuhrpark"])).toBe(false);
    expect(fichenServerLesbar("lohn", null)).toBe(false);
    expect(fichenServerLesbar("", ["teamleiter"])).toBe(true);
    expect(fichenServerLesbar("", [])).toBe(true);   // aucun rôle connu : le serveur reste juge (hors app)
  });
  it("l'app donne à l'acteur TOUS les rôles du compte", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    // R3.3 : plus l'e-mail du compte (Signatur je Person, Anschläge).
    //
    // RECALAGE MOTIVÉ — T44 · 41 C8 (décision M6 du 16.11.2026, 17:37Z).
    // L'appel porte un champ de plus, le `maId` de l'acteur, derrière la clé
    // `verlauf:akteur_ma_id` (livrée ÉTEINTE). L'assertion d'avant épinglait le
    // TEXTE EXACT jusqu'au `});` final : tout champ ajouté la cassait, même un
    // champ éteint qui ne pose rien. Elle est RECALÉE, pas affaiblie —
    // comparez ligne à ligne :
    //  · les trois rôles sont toujours vérifiés, dans le même ordre (①) ;
    //  · l'e-mail aussi, et toujours ACCROCHÉ à `droles:droleList,` : il ne
    //    peut pas avoir glissé ailleurs dans le fichier (②) ;
    //  · le `});` final est toujours épinglé, avec ce qui le précède
    //    désormais vraiment (③) — donc un champ ajouté en SILENCE casse
    //    encore ce banc, exactement comme avant. Rien n'est devenu permis.
    // Ce que ce banc ne peut pas dire, parce qu'il LIT le source sans
    // l'exécuter : que le champ reste absent sous AUS et n'apparaît que sous
    // AN. Cela est mesuré là où ça s'exécute —
    // src/__tests__/u-app3-f-1111/verlauf-akteur-buero-maid.test.js, qui
    // évalue CETTE ligne d'App.jsx avec la clé éteinte puis allumée.
    expect(APP).toContain('rolle:session.drole||"dispo",drole:session.drole||"",droles:droleList,');   // ①
    expect(APP).toContain('droles:droleList,email:account?.email||""');   // ②
    expect(APP).toContain('email:account?.email||"",...(akteurMaIdAn()?{maId:account?.mitarbeiter_id||""}:{})});');   // ③
  });
  it("hors app (rien d'annoncé) : sans profil, le serveur reste juge, comme avant", async () => {
    setVerlaufAkteur(null);
    await stammdatenLesen();
    expect(lesen()).toBe(1);
  });
  it("l'app annonce la session au démarrage, hors démo", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    // 05.11.2026 (fix(ui) 8fb1e16b3) : la branche DEMO pose aussi l'affichage de l'appareil avant setLoaded —
    // on épingle l'INTENTION : hors démo, l'effet de démarrage annonce la session (akteurErwarten) avant la vague.
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(DEMO\)\{(?:(?!return;)[\s\S]){0,200}?setLoaded\(true\);return;\}akteurErwarten\(\);\(async\(\)=>\{/);
  });
});
