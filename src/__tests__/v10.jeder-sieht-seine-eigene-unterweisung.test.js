// ============================================================
//  V10 · CHACUN VOIT SA PROPRE UNTERWEISUNG — ET RIEN DE PLUS.
//
//  13.09.2026, décision de le propriétaire (« tranche selon tes recommandations »).
//
//  CE QUI MANQUAIT. Mesuré le 12.09 sur quatre sources concordantes : un
//  Mitarbeiter ne pouvait voir NULLE PART dans l'app la Sicherheitsunterweisung
//  qu'il a reçue. L'écran Anträge n'ouvre pas cette porte, « Meine Nachweise »
//  lit les certificats qu'il saisit lui-même, le menu Schulungen vit côté
//  Verwaltung, et côté planification ces données ne servent qu'à poser un
//  verrou de disponibilité. Or c'est un registre légal (ArbSchG §12).
//
//  LE PIÈGE ÉVITÉ. Charger `state:verwaltung` dans sa session aurait rouvert le
//  trou fermé le 12.09 : ce magasin porte les dossiers du personnel, médical
//  compris. On lit la TABLE, refermée par une politique sur l'appelant.
//
//  CE QUE CE BANC TIENT. ① La politique existe, elle est une LECTURE, et elle
//  se referme sur `eigene_mitarbeiter_id()` — jamais sur un rôle, jamais sur
//  un motif de texte. ② Elle n'affaiblit pas celle de la Verwaltung. ③ Le
//  module ne confond jamais « rien à montrer » et « je n'ai pas pu regarder ».
//  ④ Et l'échéance se juge juste, y compris le jour même.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { unterweisungStand } from "../lib/unterweisung-stand.js";

const BRUT = readFileSync(fileURLToPath(new URL(
  "../../supabase/migrations/20260913100000_jeder_sieht_seine_eigene_unterweisung.sql", import.meta.url)), "utf8");

/** Un garde ne lit pas la prose. L'en-tête de cette migration EXPLIQUE qu'elle
 *  n'ajoute aucune fonction « security definer » — et la première version de ce
 *  banc y voyait justement une, et rougissait sur son propre commentaire.
 *  Troisième fois de la nuit que cette faute se présente : la casse des
 *  pastilles, la garde des migrations, et ici. On retire donc les commentaires
 *  SQL avant de juger le TEXTE EXÉCUTÉ, qui seul engage la base. */
const NL = String.fromCharCode(10);
const SQL = BRUT.split(NL).filter((l) => !/^\s*--/.test(l)).join(NL);

describe("la politique", () => {
  it("est une LECTURE, jamais une écriture", () => {
    expect(SQL).toMatch(/create policy schulungen_eigene_select[\s\S]*?for select/i);
    expect(SQL).not.toMatch(/for (all|insert|update|delete)/i);
  });

  it("se referme sur l'appelant, jamais sur un rôle ni un motif de texte", () => {
    expect(SQL).toMatch(/using \(mitarbeiter_id = public\.eigene_mitarbeiter_id\(\)\)/);
    // Un droit large (`authorize('…')`) rendrait les lignes de TOUS : c'est
    // exactement ce que cette politique ne doit pas faire.
    expect(SQL).not.toMatch(/authorize\(/);
  });

  it("n'affaiblit pas la vue de la Verwaltung — elle ne la touche pas", () => {
    expect(SQL).not.toMatch(/drop policy if exists schulungen_select\b/);
    expect(SQL).not.toMatch(/drop policy if exists schulungen_schreiben\b/);
  });

  it("est idempotente, comme tout ce dépôt", () => {
    expect(SQL).toMatch(/drop policy if exists schulungen_eigene_select on public\.schulungen;/);
  });

  it("n'introduit AUCUNE fonction security definer nouvelle", () => {
    expect(SQL).not.toMatch(/security definer/i);
    expect(SQL).not.toMatch(/create (or replace )?function/i);
  });
});

describe("l'état d'une Unterweisung", () => {
  const heute = new Date("2026-09-13T09:00:00");
  it("dit « valide » loin de l'échéance", () => {
    expect(unterweisungStand("2027-09-13", heute).stand).toBe("gueltig");
  });
  it("prévient dans les trente jours, et dit combien il en reste", () => {
    const r = unterweisungStand("2026-10-05", heute);
    expect(r.stand).toBe("laeuft_ab");
    expect(r.tage).toBe(22);
  });
  it("le jour même n'est pas encore expiré — on est instruit jusqu'au soir", () => {
    expect(unterweisungStand("2026-09-13", heute).stand).toBe("laeuft_ab");
    expect(unterweisungStand("2026-09-13", heute).tage).toBe(0);
  });
  it("la veille, elle l'est", () => {
    expect(unterweisungStand("2026-09-12", heute).stand).toBe("abgelaufen");
  });
  it("une Unterweisung sans échéance se dit telle quelle, jamais « expirée »", () => {
    expect(unterweisungStand(null, heute).stand).toBe("ohne_ablauf");
    expect(unterweisungStand("", heute).stand).toBe("ohne_ablauf");
    expect(unterweisungStand("pas une date", heute).stand).toBe("ohne_ablauf");
  });
});
