// ============================================================
//  M2.chef-serveur-2 · 11.11.2026 — PREUVE AVANT EIN DE 20261111428800
//  (read_from["stammdaten.adresse_nur_recht"]). Demande d'A :
//  (1) qui écrit AUJOURD'HUI (AUS) baustellenAdr / baustellenAdrFelder SANS le
//      droit baustellen.adresse_bearbeiten — par Bereich ou par « ganz » —,
//      calculé par le juge réel (app_state_feld_halt sous la session de chaque
//      rôle), droits de prod tels quels ET avec la ligne du droit retirée ;
//  (2) pour chacun, les chemins client qui écrivent l'adresse (ancres de source
//      vérifiées ici) et s'ils sont atteignables ; ce qui DISPARAÎT en EIN.
//  Monde : w4/_r32.js (15 profils Dispo) + rollenrechte-produktion.json +
//  matrice et projection armées. Écriture = chemin client (w4/_ma-schreiben.js).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { setzen as setzenIn, lesen as lesenIn, aendern as aendernIn, U } from "../w4/_ma-schreiben.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const KEY = "app:stammdaten";
const RECHT = "baustellen.adresse_bearbeiten";
const SCHALTER = "stammdaten.adresse_nur_recht";
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", einsatzleiter: "einsatzleiter", teamleiter: "teamleiter",
  verwaltung: "verwaltung", unterkunft: "unterkunft", lohn: "lohn", lnb: "ln_manager", kraftstoff: "kraftstoff", fuhrpark: "fuhrpark",
  qm: "qualitaetsmanagement", statistiker: "statistiker", projektmanager: "projektmanager", fahrgemeinschaft: "fahrgemeinschaft",
  material: "materialwirtschaft" };
const prodHat = (d, recht) => PROD.zeilen.some(([r, p]) => r === ROLLE[d] && p === recht);

// ---- (1) LA LISTE FIGÉE ---------------------------------------------------------------
/** Avec les droits de prod TELS QUELS : qui tient baustellen_adresse sans le droit. */
const OHNE_RECHT_HEUTE = [];
/** Avec la ligne du droit RETIRÉE (AUS) : qui garde l'écriture de l'adresse, et par quelle porte. */
const BEHAELT_OHNE_RECHT = {
  master: ["bereich", "ganz"],
  chefin: ["bereich", "ganz"],
  einsatzleiter: ["bereich"],
  teamleiter: ["bereich"],
  verwaltung: ["bereich"],
};
/** Détenteur du droit en prod qui le perd vraiment quand on le lui retire (déjà aujourd'hui, AUS). */
const VERLIERT_SCHON_AUS = ["unterkunft"];

// ---- (2) L'INVENTAIRE DES ÉCRIVAINS CLIENT (ancres fichier:ligne, vérifiées) ------------
const W = {
  W1_panel: {
    was: "Stammdaten › Baustellen-Adressen (aussi depuis Unterkunft) — mitBaustellenAdresse / mitKoordinaten",
    anker: [
      ["src/modules/stammdaten/BaustellenAdressenPanel.jsx", 66, /const darf = darfBaustellenAdresseBearbeiten\(drole\)/],
      ["src/modules/stammdaten/BaustellenAdressenPanel.jsx", 69, /if \(!darf\) return;/],
      ["src/modules/stammdaten/BaustellenAdressenPanel.jsx", 71, /mutiereStammdaten\(\(sd\) => \(gemessen \? mitKoordinaten\(.*mitBaustellenAdresse\(/],
      ["src/modules/stammdaten/baustellenAdressen.js", 23, /export const darfBaustellenAdresseBearbeiten = \(drole\) =>/],
      ["src/modules/stammdaten/baustellenAdressen.js", 24, /hatRecht\(BAUSTELLEN_ADRESSE_RECHT/],
      ["src/lib/baustellen-adresse.js", 150, /export function mitBaustellenAdresse\(sd, baustelle, eingabe\)/],
      ["src/legacy/App.jsx", 678, /const BaustellenAdressenPanel=faul/],
      ["src/modules/unterkunft/components/UnterkunftBereich.jsx", 359, /BaustellenAdressenPanel weeks=\{weeks\}/],
    ],
    tor: "hatRecht(baustellen.adresse_bearbeiten)",
  },
  W2_kraftstoff: {
    was: "Kraftstoff › 📍 Adressen (KraftstoffView, legacy) — champ libre, onBlur → setAdr",
    anker: [
      ["src/legacy/App.jsx", 5734, /view==="fuel"&&<KraftstoffFuelView/],
      ["src/legacy/App.jsx", 15017, /if\(!siehtLeitstand\)return<KraftstoffView \{\.\.\.props\}\/>;/],
      ["src/legacy/App.jsx", 15067, /seg==="v1"&&<KraftstoffView/],
      ["src/legacy/App.jsx", 15133, /const setAdr=\(name,val\)=>setStammdaten\(\{\.\.\.sd,baustellenAdr:/],
      ["src/legacy/App.jsx", 15255, /onClick=\{\(\)=>setSeg\("adressen"\)\}/],
      ["src/legacy/App.jsx", 15318, /seg==="adressen"&&<Sec n="📍" t="BAUSTELLEN-ADRESSEN"/],
      ["src/legacy/App.jsx", 15325, /onBlur=\{e=>\{if\(clean\(e\.target\.value\)!==clean\(\(sd\.baustellenAdr\|\|\{\}\)\[b\.name\]\)\)setAdr\(/],
    ],
    tor: "aucun droit d'adresse (vue fuel seule)",
  },
  W3_umbenennen: {
    was: "Plan — renommer un Kasten (setTitle) : l'adresse suit le nom (adresseNachUmbenennen)",
    anker: [
      ["src/legacy/App.jsx", 7565, /const nurLesen=!darfSchreiben\("plan",drole,schreibRechte\);/],
      ["src/legacy/App.jsx", 8727, /const setTitle=\(bi,val\)=>/],
      ["src/legacy/App.jsx", 8771, /if\(!eintrag\|\|nurLesen\)return;/],
      ["src/legacy/App.jsx", 8772, /setStammdaten\(\{\.\.\.data\.stammdaten,baustellenAdr:umzug\.adrBuch\}\)/],
      ["src/lib/adresseUmbenennen.js", 30, /export function adresseNachUmbenennen\(/],
    ],
    tor: "schreiben.plan (nurLesen)",
  },
  W4_kaskade: {
    was: "Supprimer une Baustelle (cascade) : son adresse sort du carnet — Plan, Plan entier, Saat, Diagnose",
    anker: [
      ["src/lib/baustelleCascade.js", 2012, /const baustellenAdr = Object\.fromEntries\(Object\.entries\(stammdaten\?\.baustellenAdr/],
      ["src/lib/baustelleCascade.js", 2026, /await schreibe\("app:stammdaten", ohneLohnTeil\(\{ \.\.\.\(stammdaten \|\| \{\}\), baustellenAdr \}\)\);/],
      ["src/lib/baustelleCascade.js", 794, /async function lotSchreiben\(paare\)/],
      ["src/lib/baustelleCascade.js", 2406, /if \(lotAn && gescheitert\.length\) await zweigFiel\("speicher"/],
      ["src/legacy/App.jsx", 8629, /if\(nurLesen\)return;/],
      ["src/legacy/App.jsx", 8699, /await baustelleSidecarsLoeschen\(plan,\{wer:werLoescht,grund:"Baustelle im Einsatzplan gelöscht"\}\)/],
      ["src/legacy/App.jsx", 2962, /await baustelleSidecarsLoeschen\(plan,\{wer:account\?\.email\|\|"Administration",grund:"Gesamte Einsatzplanung entfernt"\}\)/],
      ["src/modules/einsatzsteuerung/components/SaatPanel.jsx", 273, /const erg = await baustelleSidecarsLoeschen\(plan,/],
      ["src/modules/einsatzsteuerung/saat.js", 694, /rechtOderStandard\("sonder\.werksreset"/],
      ["src/modules/diagnose/components/DiagnoseView.jsx", 970, /await verwaisteBaustellendatenBereinigen\(/],
    ],
    tor: "schreiben.plan (nurLesen) ; Saat : sonder.werksreset ; Diagnose : vue diagnose (master)",
  },
};
/** Toutes les lignes de src/ (hors bancs) qui ÉCRIVENT app:stammdaten avec l'adresse : exactement ces quatre. */
const SCHREIBER_ZEILEN = [
  "src/legacy/App.jsx:15133", "src/legacy/App.jsx:8772", "src/lib/baustelleCascade.js:2026",
  "src/modules/stammdaten/BaustellenAdressenPanel.jsx:71",
];
/** Lecture seule (aucun écrivain) : l'import Excel ne porte plus l'adresse. */
const NUR_LESEN = ["src/lib/excel.js", "src/modules/kraftstoff/hooks.js", "src/modules/kraftstoff/components/KraftstoffNavigationsListe.jsx",
  "src/modules/unterkunft/components/UnterkunftBereich.jsx", "src/modules/fahrgemeinschaft/logic.js", "src/modules/fuhrpark/planBedarf.js"];

/** (2) Le tableau : pour chaque profil de (1), l'écrivain est-il atteignable (prod) ? */
const ERREICHBAR = {
  //            W1 (droit)  W2 fuel   W3 plan  W4 plan/saat/diagnose
  master:        { W1: false, W2: true,  W3: true,  W4: true },
  chefin:        { W1: false, W2: true,  W3: true,  W4: true },
  einsatzleiter: { W1: false, W2: false, W3: true,  W4: true },
  teamleiter:    { W1: false, W2: true,  W3: false, W4: false },
  verwaltung:    { W1: false, W2: false, W3: false, W4: false },
};

// ---- monde -------------------------------------------------------------------------------
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SD = () => ({
  firma: "Musterbau", schreibrechte: {}, kunden: ["Kunde A"], chefTel: "49170000",
  mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", tel: "1" }], austritte: {},
  baustellenAdr: { "Hbf Musterstadt": "Bahnhofplatz 1, 11111 Musterstadt", "Gleis Süd": "Südweg 2, 11111 Musterstadt" },
  baustellenAdrFelder: { "Hbf Musterstadt": { strasse: "Bahnhofplatz 1", plz: "11111", ort: "Musterstadt", land: "Deutschland" } },
});
// les trois gestes (formes exactes des écrivains W2, W3, W4 ; W1 est fermé par le droit)
const GESTE = {
  W2: (s) => ({ ...s, baustellenAdr: { ...s.baustellenAdr, "Hbf Musterstadt": "Bahnhofplatz 3, 11111 Musterstadt" } }),
  W3: (s) => { const b = { ...s.baustellenAdr }; b["Gleis Nord"] = b["Gleis Süd"]; delete b["Gleis Süd"]; return { ...s, baustellenAdr: b }; },
  W4: (s) => { const b = { ...s.baustellenAdr }; delete b["Gleis Süd"]; return { ...s, baustellenAdr: b }; },
};
const sess = async (d, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[d], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const halt = (d) => sess(d, async () => (await q("select public.app_state_feld_halt($1) h", [KEY]))[0].h);
const hatRecht = (d) => sess(d, async () => (await q("select public.authorize($1) a", [RECHT]))[0].a);
const entziehen = (d) => q("delete from public.role_permissions where permission = $1 and rolle = $2::public.rolle", [RECHT, ROLLE[d]]);
const geben = (d) => q("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2) on conflict do nothing", [ROLLE[d], RECHT]);
const schalter = async (w) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (w == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [SCHALTER, w]);
};
/** Porte(s) par lesquelles d tient l'adresse SANS le droit : « bereich » (la ligne sans ganz) et/ou « ganz ». */
const tueren = async (d) => {
  const h = await halt(d), t = [];
  if (h.includes("baustellen_adresse")) t.push("bereich");
  if (h.includes("ganz")) t.push("ganz");
  return t;
};

beforeAll(async () => {
  db = await r32Base();
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(PROD.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  await db.exec("grant execute on function public.app_state_feld_halt(text) to authenticated");
  await schalter(null);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Preuve gf-c-12 — (1) qui écrit l'adresse sans le droit (juge réel, droits de prod)", () => {
  it("① droits de prod TELS QUELS (AUS) : personne ne tient baustellen_adresse sans le droit", async () => {
    const ohne = [];
    for (const d of PROFILE) if ((await halt(d)).includes("baustellen_adresse") && !(await hatRecht(d))) ohne.push(d);
    expect(ohne).toEqual(OHNE_RECHT_HEUTE);
  });

  it("② droit RETIRÉ, AUS : qui garde l'écriture, et par quelle porte", async () => {
    const behaelt = {}, verliert = [];
    for (const d of PROFILE) {
      if (!prodHat(d, RECHT)) continue;
      await entziehen(d);
      expect(await hatRecht(d), `${d} : le droit est bien retiré`).toBe(false);
      const t = await tueren(d);
      if (t.length) behaelt[d] = t; else verliert.push(d);
      await geben(d);
    }
    expect(behaelt).toEqual(BEHAELT_OHNE_RECHT);
    expect(verliert).toEqual(VERLIERT_SCHON_AUS);
  });

  for (const d of Object.keys(BEHAELT_OHNE_RECHT)) {
    it(`③ ${d} sans le droit : AUS écrit (W2, W3, W4) — EIN refuse 42501, le carnet reste`, async () => {
      await entziehen(d);
      try {
        for (const [g, fn] of Object.entries(GESTE)) {
          await schalter(null); await setzenIn(db, KEY, SD());
          const aus = await aendernIn(db, d, KEY, fn);
          expect(aus, `${d} ${g} AUS : ${aus.message}`).toMatchObject({ ok: true });
          expect((await lesenIn(db, KEY)).value.baustellenAdr).toEqual(fn(SD()).baustellenAdr);
          await schalter("ein"); await setzenIn(db, KEY, SD());
          const ein = await aendernIn(db, d, KEY, fn);
          expect(ein.ok, `${d} ${g} EIN`).toBe(false);
          expect(ein.code, `${d} ${g} EIN : ${ein.message}`).toBe("42501");
          expect((await lesenIn(db, KEY)).value).toEqual(SD());
        }
      } finally { await geben(d); await schalter(null); }
    });
  }

  it("④ droit présent : EIN ne retire rien (les mêmes gestes passent pour les cinq)", async () => {
    await schalter("ein");
    try {
      for (const d of Object.keys(BEHAELT_OHNE_RECHT)) for (const [g, fn] of Object.entries(GESTE)) {
        await setzenIn(db, KEY, SD());
        const r = await aendernIn(db, d, KEY, fn);
        expect(r, `${d} ${g} : ${r.message}`).toMatchObject({ ok: true });
      }
    } finally { await schalter(null); }
  });
});

describe("Preuve gf-c-12 — (2) les écrivains client de l'adresse", () => {
  const zeilen = new Map();
  const zeile = (f, n) => { if (!zeilen.has(f)) zeilen.set(f, fs.readFileSync(path.join(process.cwd(), f), "utf8").split("\n")); return zeilen.get(f)[n - 1] || ""; };

  for (const [k, w] of Object.entries(W)) {
    it(`ancres ${k} — ${w.was}`, () => {
      for (const [f, n, re] of w.anker) expect(zeile(f, n), `${f}:${n}`).toMatch(re);
    });
  }

  it("inventaire complet : exactement quatre lignes de src/ écrivent app:stammdaten avec l'adresse", () => {
    const treffer = [];
    const lauf = (dir) => {
      for (const e of fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "demo") lauf(p); continue; }
        if (!/\.(js|jsx)$/.test(e.name) || /\.test\./.test(e.name)) continue;
        fs.readFileSync(path.join(process.cwd(), p), "utf8").split("\n").forEach((l, i) => {
          if (/(setStammdaten\(|mutiereStammdaten\(|schreibe\("app:stammdaten")/.test(l)
            && /(baustellenAdr\b|baustellenAdr:|mitBaustellenAdresse\(|mitKoordinaten\()/.test(l)) treffer.push(`${p}:${i + 1}`);
        });
      }
    };
    lauf("src");
    expect(treffer.sort()).toEqual([...SCHREIBER_ZEILEN].sort());
    for (const f of NUR_LESEN) {
      const t = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(t, f).not.toMatch(/baustellenAdr(Felder)?\s*\[[^\]]*\]\s*=[^=]/);
      expect(t, f).not.toMatch(/(setStammdaten|mutiereStammdaten)\([^)]*baustellenAdr/);
    }
  });

  it("atteignabilité (droits de prod + DISPO_ALLOW) : le tableau ERREICHBAR", () => {
    const ist = {};
    for (const d of Object.keys(BEHAELT_OHNE_RECHT)) {
      const allow = DISPO_ALLOW[d] || [];
      const fuel = allow.includes("fuel") && prodHat(d, "ansicht.fuel");
      const plan = allow.includes("plan") && prodHat(d, "schreiben.plan");
      const saat = prodHat(d, "sonder.werksreset");
      const diagnose = allow.includes("diagnose");
      ist[d] = { W1: false /* sans le droit : darf = false */, W2: fuel, W3: plan, W4: plan || saat || diagnose };
    }
    expect(ist).toEqual(ERREICHBAR);
  });
});
