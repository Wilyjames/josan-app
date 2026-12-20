// ============================================================
//  M9 (01.12) rouges-base-5 — LE FUSEAU DE LA MAISON, POSÉ PAR LE BANC LUI-MÊME.
//
//  La maison tourne dans le navigateur de Berlin : un plan range ses semaines
//  au lundi minuit de Berlin, la paie lit ses nuits à l'heure de Berlin. Un banc
//  qui en dépend ne doit pas dépendre du TZ de la machine qui le lance (rouge
//  sous TZ=UTC hier : ln-zeitraum, kommando-menage, r4-paie).
//
//  À importer EN PREMIER : les imports s'évaluent dans l'ordre, donc le fuseau
//  est posé avant que le banc ou les modules ne fabriquent la moindre Date
//  (Node relit process.env.TZ à chaque affectation). Rendu à la fin du fichier.
//  Même règle que d1-gestern-zeitumstellung (beforeAll), mais avant les
//  constantes de module.
// ============================================================
import { afterAll } from "vitest";

const avant = process.env.TZ;
process.env.TZ = "Europe/Berlin";
afterAll(() => { if (avant === undefined) delete process.env.TZ; else process.env.TZ = avant; });
