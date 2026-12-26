// W4 · 27.10.2026 — CHAQUE LISTE DE REPLI DU CODE = LE STANDARD DU CATALOGUE.
// `rechtOderStandard("<droit>", d, <liste>)` retombe sur <liste> tant que la
// table n'est pas lue ; la migration W4 sème le standard du catalogue. Si les
// deux divergent, l'écran sans table et le serveur ne diraient pas la même
// chose : ce banc lit chaque appel dans src et compare.
/* global process */
import { describe, it, expect } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { rechteKatalog, SONDERRECHTE_HINTER_SCHALTER } from "../rechteKatalog.js";
import { GESUNDHEIT_REPLI } from "../../modules/verwaltung/medizinSicht.js";

const SRC = path.resolve(process.cwd(), "src");
const dateien = [];
(function lauf(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "diagnose") lauf(p); }
    else if (/\.(js|jsx)$/.test(e.name)) dateien.push(p);
  }
})(SRC);
const QUELLE = dateien.map((p) => [p, fs.readFileSync(p, "utf8")]);

/** La valeur d'une liste nommée, lue dans le code (spreads et freeze compris). */
function aufloesen(name, tiefe = 0) {
  if (tiefe > 5) throw new Error("zu tief: " + name);
  for (const [, s] of QUELLE) {
    const m = s.match(new RegExp(`(?:const|let)\\s+${name}\\s*=\\s*(?:Object\\.freeze\\()?\\[([^\\]]*)\\]`))
      || s.match(new RegExp(`\\b${name}\\s*=\\s*\\[([^\\]]*)\\]\\s*\\}\\s*=\\s*\\{\\}`));
    if (m) return teile(m[1], tiefe);
    const str = s.match(new RegExp(`const\\s+${name}\\s*=\\s*"([^"]+)"`));
    if (str) return [str[1]];
  }
  throw new Error("Liste nicht gefunden: " + name);
}
function teile(innen, tiefe) {
  const out = [];
  for (const t of innen.split(",").map((x) => x.trim()).filter(Boolean)) {
    if (t.startsWith("...")) out.push(...aufloesen(t.slice(3), tiefe + 1));
    else if (/^"[^"]*"$/.test(t)) out.push(t.slice(1, -1));
    else out.push(...aufloesen(t, tiefe + 1));
  }
  return out;
}

const AUFRUFE = [];
for (const [p, s] of QUELLE)
  for (const m of s.matchAll(/rechtOderStandard\("([a-z_.]+)",\s*[^,]+,\s*(\[[^\]]*\]|[A-Za-z_]+)\)/g))
    AUFRUFE.push({ datei: path.relative(SRC, p), recht: m[1], liste: m[2] });

describe("W4 — die Rückfall-Listen des Codes sind der Standard des Katalogs", () => {
  it("es gibt die Aufrufe", () => { expect(AUFRUFE.length).toBeGreaterThan(30); });
  // 21.11.2026 (M6, T45.5) : un droit caché derrière un interrupteur AUS (SONDERRECHTE_HINTER_SCHALTER) sort de
  // rechteKatalog() sous AUS, mais son standard reste ÉCRIT dans le code et la migration le sème quand même. Le banc
  // compare donc aussi la liste de repli à ce standard, quel que soit l'interrupteur : sans cela, un droit caché
  // tombait en « undefined » au lieu d'être comparé (rouge CTRL vsbm sur sonder.gf_abteilung_steuerung).
  const KAT = new Map([...SONDERRECHTE_HINTER_SCHALTER.map((s) => [s.recht, s.standard]), ...rechteKatalog().map((e) => [e.recht, e.standard])]);
  const SERVER = { "baustellen.write": ["master", "chefin", "teamleiter", "einsatzleiter"] /* LOTS-RESTES, 26.12.2026 : Recht des Servers allein (supabase/seed.sql:65 ; einsatzplaner weg seit 20261031123700) ; der Schirm des Bautagebuchs hält zusätzlich seine eigene, engere Liste */, "woerterbuch.write": ["master"] /* SMART-1, 26.12.2026 : das Wörterbuch schreibt nur der Administrator (Antwort des Chefs vom 07.10.2026) ; das Recht steht in der Tabelle, nicht im Katalog */, "personal.gesundheit_lesen": GESUNDHEIT_REPLI /* 23.12 (A3) : le motif Krank d'une cloche. Tant que la table des droits n'est pas lue, la liste ÉTROITE de medizinSicht.js, exprès plus stricte que le serveur (rechteKatalog.js, GESUNDHEIT_KATALOG_SCHALTER) */, "lohn.saetze_lesen": ["master", "chefin", "lohn"] /* QCM R1 (30.10.2026) : Saat 20261027040600 nach 20261028030300 (ohne EL, ohne QM) */, "schreiben.chat_anheften": ["master", "chefin", "teamleiter"] /* KOMM 08.11.2026 : droit NEUF du serveur seul — Saat 20261108240000 (administrator, geschaeftsfuehrung, teamleiter), rechte_katalog côté SQL */, "anzeige.write": ["master"], "kraftstoff.bearbeiten": ["master", "chefin", "kraftstoff"], "nachtrag.entscheiden": ["master", "chefin"], "funktionen.write": ["master", "chefin", "verwaltung"], "antraege.vorschuss_entscheiden": ["master", "chefin", "lohn"], "sonder.antrag_tausch": ["einsatzleiter", "teamleiter", "chefin", "master"], "sonder.pruefung_aufheben": ["teamleiter", "master"], "lohn.select": ["master", "chefin", "lohn"] /* 24.12.2026 (A4) : droit du SERVEUR seul ; le suivi Lexoffice des Belege le lit (policy kraftstoff_lexoffice_belege_lesen), même liste que lohnGeld.js */, "material.miete_geld": ["master", "chefin", "lohn", "material", "einsatzleiter"] /* LOT J 11.11.2026 : droit NEUF du serveur seul — Saat 20261111109000 (administrator, geschaeftsfuehrung, lohn, materialwirtschaft, einsatzleiter) */, "antraege.vorschuss_betrag_sehen": ["master", "chefin", "lohn"] /* LOT J : Saat 20261111109000 */, "personal.select": ["master", "chefin", "verwaltung"] /* VW-04 · K09.19 (14.11.2026) : droit du SERVEUR seul, aucune entrée au catalogue de l'app — Saat 20260902140000_n403_personalakte.sql:38-40 (verwaltung, geschaeftsfuehrung, administrator), lu par modules/verwaltung/notfallkontakt.js */ };   // droit serveur (20260913110000) : administrator seul · 29.10.2026 K3-FIX-BEISEITE (Koordinator #36 6493013719, Regel ③) : weitere reine Server-Rechte, Rollen = Prod-Abzug 85caef48e
  for (const a of AUFRUFE) {
    it(`${a.recht} in ${a.datei}`, () => {
      const code = a.liste.startsWith("[") ? teile(a.liste.slice(1, -1), 0) : aufloesen(a.liste);
      const std = KAT.get(a.recht) || SERVER[a.recht];
      expect(std, "le droit est au catalogue").toBeTruthy();
      expect([...code].sort()).toEqual([...std].sort());
    });
  }
});
