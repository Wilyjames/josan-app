// ============================================================
//  PR-verw-c-08 — LE BANC DE CHEF-PROFILS-2, TEL QUEL, SOUS EIN.
//  `verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js` (m2/p-verw-c-1112) ne pose aucun interrupteur : sous
//  AUS (le standard) il reste rouge, c'est la porte d'hier. Ce fichier allume
//  les interrupteurs de PR-verw-c, puis charge le banc SANS EN CHANGER UN
//  OCTET : son `describe` tourne ici et doit être vert. Un fichier par banc
//  (leurs `beforeEach` vident chacun tout le magasin).
//  Aucun réseau, aucun navigateur.
// ============================================================
import { _readFromFuerBank } from "../../data/backendFlag.js";

_readFromFuerBank({ "material.fiche_fassung": "ein", "material.ausgabe_lot": "ein", "fuhrpark.fiche_fassung": "ein" });
await import("../profils-1111/verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.constat.js");
