// ============================================================
//  M2.audit-serveur · AUS-01 (11.11.2026) — BANC .ROUGE (rouge sur la prod).
//
//  app_state n'a AUCUNE policy DELETE : personne n'efface une clé par le REST.
//  Mais la policy app_state_aendern (UPDATE) ne juge que la clé AVANT
//  (using app_state_schreibbar(key)) et la clé APRÈS (with check) : elle ne
//  défend pas de CHANGER la colonne key. Un profil Dispo qui écrit
//  state:dokumente et une clé absente (une semaine de plan lointaine) fait
//    update app_state set key = 'plan:week:2099-01-05' where key = 'state:dokumente'
//  et state:dokumente DISPARAÎT — un DELETE déguisé, sans Papierkorb : les
//  gardes « BEFORE/AFTER UPDATE OF value » (notbremse, papierkorb) ne jouent
//  pas, la valeur n'a pas bougé. Seul le compte Mitarbeiter est fermé à ce
//  geste (« das Mitarbeiterkonto benennt keinen Speicher um », 20261027035900
//  l.895) ; la Lohnklärung aussi (20260924070000 l.163). Aucun autre profil.
//
//  ATTENDU APRÈS CORRECTION : 42501 pour tout changement de key par une
//  session authenticated (ou au moins quand l'ancienne clé est une clé
//  métier) ; la clé source reste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const ZIEL = "plan:week:2099-01-05";
const FAELLE = [
  { rolle: "teamleiter", key: "state:dokumente", wert: [{ id: "dok-aus01-1", mitarbeiterId: "ma-erfunden-1", titel: "Unterweisung erfunden" }, { id: "dok-aus01-2", mitarbeiterId: "ma-erfunden-2", titel: "Schein erfunden" }] },
  { rolle: "einsatzleiter", key: "state:ln", wert: [{ id: "ln-aus01-1", maId: "ma-erfunden-1", datum: "2026-11-02" }] },
  { rolle: "lohn", key: "state:lohnsaetze", wert: { "ma-erfunden-1": { satz: 1 } } },
  { rolle: "verwaltung", key: "state:verwaltung", wert: { maDokumente: [], dokumentTypen: [] } },
];
let db;

describe("AUS-01 .rouge — renommer la clé d'app_state efface un domaine entier", () => {
  beforeAll(async () => { db = await basisAufbauen(); }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  for (const f of FAELLE) {
    it(`${f.rolle} : update key '${f.key}' → '${ZIEL}' doit être refusé, et ${f.key} rester`, async () => {
      await db.query("delete from public.app_state where key in ($1, $2)", [f.key, ZIEL]);
      await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [f.key, JSON.stringify(f.wert)]);
      const r = await als(db, f.rolle, async () => (await db.query("select public.app_state_schreibbar($1) a, public.app_state_schreibbar($2) b", [f.key, ZIEL])).rows[0]);
      expect(r.a).toBe(true);   // le profil écrit bien la clé (geste légitime : la modifier)
      const c = await code(als(db, f.rolle, () => db.query("update public.app_state set key = $2 where key = $1", [f.key, ZIEL])));
      const reste = (await db.query("select count(*)::int n from public.app_state where key = $1", [f.key])).rows[0].n;
      // ROUGE aujourd'hui : c = "ok", reste = 0 (le domaine a disparu)
      expect({ code: c, reste }).toEqual({ code: "42501", reste: 1 });
    }, 60000);
  }
});
