// ============================================================
//  Q7 · LA MATRICE TABLE × COMPTE, EXÉCUTÉE (PGlite, toutes les migrations, privilèges de la plateforme).
//  Chaque table de public reçoit une ligne FACTICE appartenant au Mitarbeiter ma1 (_q7-fuellen.js) ; puis, pour les
//  15 profils, ma1, ma2 et un compte connecté sans profil (leer), la porte REST tente : lire, changer, effacer,
//  insérer — toujours annulé (_q7-sonde.js). Règles vérifiées :
//   A  leer et ma2 : la ligne de ma1 n'est lisible que dans les catalogues ouverts à tout compte (liste fermée
//      CATALOGUE_OUVERT) ; ils ne changent ni n'effacent AUCUNE ligne de ma1 ; leer n'insère nulle part ; ma2 n'insère
//      que dans `dateien`, et la ligne y est alors à SON nom (le déclencheur l'impose), pas à celui de ma1.
//   B  paie (tables lohn_*) : lecture et écriture seulement master, chefin, lohn ; santé et dossier personnel
//      (medizinisch_zugriffe, personalakte_dokumente) : lecture seulement les porteurs de personal.akte_lesen ou de
//      dokumente.medizinisch.select ; congés (urlaub_konto, urlaub_buchungen) : lecture ⊆ urlaub.select.
//   C  clés KV de la paie et du dossier personnel (app_state_lesbar, que lisent app_state et ses tables miroir) :
//      lohn → master, chefin, lohn (+ personalkosten.select pour state:lohnkosten) ; personalakte → personal.select ;
//      jamais le Mitarbeiter ni le compte sans profil.
//   D  porte e42_40 scharf (état de production) : le compte sans profil ne lit plus aucune ligne, n'écrit nulle part,
//      et la pré-requête PostgREST (konto_vor_anfrage) le refuse en 42501 ; les comptes actifs passent.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { q7Welt, ausBild, porteE4240Scharf, versuch, ALLE, PROFILE, U } from "./_q7.js";
import { fuellen } from "./_q7-fuellen.js";
import { sonde, tabellenListe } from "./_q7-sonde.js";

/** Lisibles par TOUT compte connecté (policy « using (true) » ou clé ouverte) : des catalogues et réglages, mesurés.
 *  Plusieurs se ferment déjà au compte sans profil sous la porte c15 e22_14 (c15_e22_14_zu) ; voir le rapport. */
const CATALOGUE_OUVERT = ["ansicht_rechte", "anzeige_standard", "app_config", "app_state_signal", "divergenz_marken",
  "dokument_typen", "fahrgemeinschaft_regeln", "fahrzeuge", "ln_ablehnungsgruende", "material_inventar", "plan_spalten_rechte",
  "profilbilder", "rechte_katalog", "role_permissions", "statistik_wirtschaftsregeln", "tabellen_klassen", "unterkunft_regeln",
  "verlauf_domaene_recht"];
const LOHN = ["master", "chefin", "lohn"];
const pos = (v) => typeof v === "number" && v > 0;

let bild, tabs, stand;
const matrix = {};
async function traeger(db, recht) {
  const r = [];
  for (const p of PROFILE) { const x = await versuch(db, p, "select public.authorize($1) a", [recht]); if (x.ok && x.rows[0].a) r.push(p); }
  return r;
}
let RECHT = {};

beforeAll(async () => {
  let db = await q7Welt();
  stand = await fuellen(db);
  tabs = await tabellenListe(db);
  for (const r of ["urlaub.select", "personal.select", "personal.akte_lesen", "dokumente.medizinisch.select", "personalkosten.select"]) RECHT[r] = await traeger(db, r);
  bild = await db.dumpDataDir("none");
  await db.close();
  db = null;
  let i = 0;
  for (const { t, erste } of tabs) {
    if (i++ % 15 === 0) { if (db) await db.close(); db = ausBild(bild); }
    matrix[t] = {};
    for (const w of ALLE) matrix[t][w] = await sonde(db, t, erste, w, stand[t]?.ok ? stand[t].insertSql : null);
  }
  if (db) await db.close();
}, 900000);

describe("Q7 · matrice table × compte", () => {
  it("la sonde couvre toutes les tables, et au moins 400 portent la ligne factice de ma1", () => {
    expect(tabs.length).toBeGreaterThanOrEqual(520);
    const gefuellt = tabs.filter(({ t }) => stand[t]?.ok).length;
    expect(gefuellt).toBeGreaterThanOrEqual(400);
  });

  it("A · leer et ma2 : la ligne de ma1 n'est lisible que dans les catalogues ouverts", () => {
    for (const w of ["leer", "ma2"]) {
      const sicht = Object.keys(matrix).filter((t) => pos(matrix[t][w].marke)).sort();
      expect(sicht.filter((t) => !CATALOGUE_OUVERT.includes(t)), `${w} lit la ligne de ma1 dans`).toEqual([]);
    }
  });

  it("A · leer et ma2 ne changent ni n'effacent aucune ligne de ma1 ; leer n'insère nulle part", () => {
    for (const w of ["leer", "ma2"]) {
      const x = Object.keys(matrix).filter((t) => pos(matrix[t][w].aendern) || pos(matrix[t][w].loeschen));
      expect(x, `${w} change/efface dans`).toEqual([]);
    }
    expect(Object.keys(matrix).filter((t) => matrix[t].leer.anlegen === "ok"), "leer insère dans").toEqual([]);
    expect(Object.keys(matrix).filter((t) => matrix[t].ma2.anlegen === "ok"), "ma2 insère dans").toEqual(["dateien"]);
  });

  it("A · ma2 qui insère dans dateien la ligne « de ma1 » : elle est à son nom à lui (created_by = ma2)", async () => {
    const db = ausBild(bild);
    try {
      await db.exec("set session_replication_role = replica; delete from public.dateien; set session_replication_role = origin");   // la copie seulement : la clé de la ligne factice se libère
      const sql = stand.dateien.insertSql + " returning created_by::text c";
      const r = await versuch(db, "ma2", sql);
      expect(r.ok, r.message).toBe(true);
      expect(r.rows[0].c).toBe(U.ma2);
    } finally { await db.close(); }
  }, 120000);

  it("B · paie : chaque table lohn_* n'est lue et écrite que par master, chefin, lohn", () => {
    const lohnTab = Object.keys(matrix).filter((t) => /^lohn_/.test(t) && !/_kv_/.test(t));
    expect(lohnTab.length).toBeGreaterThanOrEqual(12);
    for (const t of lohnTab) {
      for (const w of ALLE) {
        const x = matrix[t][w];
        const liest = pos(x.lesen), schreibt = pos(x.aendern) || pos(x.loeschen) || x.anlegen === "ok";
        if (!LOHN.includes(w)) {
          expect(liest, `${w} lit ${t}`).toBe(false);
          expect(schreibt, `${w} écrit ${t}`).toBe(false);
        }
      }
    }
  });

  it("B · santé et dossier personnel : lecture réservée aux porteurs de personal.akte_lesen / dokumente.medizinisch.select", () => {
    const darf = new Set([...RECHT["personal.akte_lesen"], ...RECHT["dokumente.medizinisch.select"]]);
    for (const t of ["medizinisch_zugriffe", "personalakte_dokumente"]) {
      for (const w of ALLE) if (pos(matrix[t][w].marke)) expect(darf.has(w), `${w} lit ${t}`).toBe(true);
    }
  });

  it("B · congés : urlaub_konto et urlaub_buchungen ne sont lus que par les porteurs de urlaub.select", () => {
    for (const t of ["urlaub_konto", "urlaub_buchungen"]) {
      for (const w of ALLE) if (pos(matrix[t][w].marke)) expect(RECHT["urlaub.select"].includes(w), `${w} lit ${t}`).toBe(true);
    }
  });
});

describe("Q7 · clés KV de la paie et du dossier personnel", () => {
  const LOHN_KEYS = ["state:lohn", "state:lohnsaetze", "state:lohnkosten", "state:lohnmonat", "state:lohnexporte", "state:lohnfreigabe",
    "state:lohnklaerung", "state:lohnkonditionen", "state:lohnkonfig", "state:lohnsonderfall", "state:lohnabrechnung", "state:lohnabschluss",
    "state:nachweis", "state:buero", "state:bueroabschluss", "state:buerokonfig"];
  let db;
  beforeAll(async () => { db = ausBild(bild); }, 120000);
  afterAll(async () => { if (db) await db.close(); });
  const leser = async (k) => {
    const r = [];
    for (const w of ALLE) { const x = await versuch(db, w, "select public.app_state_lesbar($1) b", [k]); if (x.ok && x.rows[0].b) r.push(w); }
    return r;
  };

  it("C · les clés de la paie : master, chefin, lohn (state:lohnkosten : + personalkosten.select) ; jamais ma1, ma2, leer", async () => {
    for (const k of LOHN_KEYS) {
      const darf = new Set([...LOHN, ...(k === "state:lohnkosten" ? RECHT["personalkosten.select"] : [])]);
      const l = await leser(k);
      expect(l.filter((w) => !darf.has(w)), `${k} lu par`).toEqual([]);
      expect(l, `${k} : la paie la lit`).toContain("lohn");
    }
  }, 300000);

  it("C · state:personalakte : seulement les porteurs de personal.select", async () => {
    const l = await leser("state:personalakte");
    expect(l.slice().sort()).toEqual(RECHT["personal.select"].slice().sort());
  }, 120000);
});

describe("Q7 · porte e42_40 scharf (état de production) : le compte sans profil", () => {
  let db;
  beforeAll(async () => { db = ausBild(bild); await porteE4240Scharf(db); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("D · ne lit aucune ligne et n'écrit nulle part, dans aucune table", async () => {
    const lit = [], ecrit = [];
    let i = 0;
    for (const { t, erste } of tabs) {
      if (++i % 60 === 0) { await db.close(); db = ausBild(bild); await porteE4240Scharf(db); }
      const x = await sonde(db, t, erste, "leer", stand[t]?.ok ? stand[t].insertSql : null);
      if (pos(x.lesen)) lit.push(t);
      if (pos(x.aendern) || pos(x.loeschen) || x.anlegen === "ok") ecrit.push(t);
    }
    expect(lit).toEqual([]);
    expect(ecrit).toEqual([]);
  }, 600000);

  it("D · la pré-requête PostgREST refuse le compte sans profil (42501) et laisse passer les comptes actifs", async () => {
    const r = await versuch(db, "leer", "select public.konto_vor_anfrage()");
    expect(r.code).toBe("42501");
    expect(r.message).toBe("Dieses Konto ist deaktiviert.");
    for (const w of ["master", "lohn", "ma1"]) expect((await versuch(db, w, "select public.konto_vor_anfrage()")).ok, w).toBe(true);
  }, 120000);
});
