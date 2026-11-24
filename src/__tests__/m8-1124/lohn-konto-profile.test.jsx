// ============================================================
//  HOTFIX 24.11.2026 (ordre direct du propriétaire) — les écrans de paie jugent sur TOUS les profils du compte.
//  Mesuré : le compte du Lohnmanager porte lohn + verwaltung + teamleiter ; sous « Teamleiter » ou « Verwaltung »
//  l'écran Stundenlöhne mettait DATEV-PNr, Vertrag, StKl. et taux en « Nur lesen » alors que le serveur (union des
//  rôles, rollen_von) les accepte. Fixtures : role_permissions et schreibrechte de la prod au 24.11 (aucun nom).
//  Rouge avant src/lib/lohnKontoProfile.js (les deux premières lignes « KONTO » sortaient GESPERRT).
// ============================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { demoData } from "../../lib/demoData.js";

const mem = {}; globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, clear: () => {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), head: { appendChild() {} }, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {} }, body: { classList: { add() {}, remove() {} } }, querySelector: () => null, querySelectorAll: () => [] };
globalThis.addEventListener = globalThis.addEventListener || (() => {}); globalThis.removeEventListener = globalThis.removeEventListener || (() => {});
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
globalThis.location = globalThis.location || { search: "", hash: "", pathname: "/", href: "http://x/" };

const F = new URL("./fixtures/", import.meta.url);
const { LohnSaetze } = await import("../../legacy/App.jsx");

it("Stundenlöhne : DATEV-PNr, Vertrag, StKl. et taux ouverts sous TOUT profil d'un compte qui porte « lohn » ; fermés pour un compte sans « lohn »", () => {
  setRechteZeilen(JSON.parse(fs.readFileSync(new URL("role-permissions-prod-1124.json", F), "utf8")));
  setSchreibRechteAktuell(JSON.parse(fs.readFileSync(new URL("schreibrechte-prod-1124.json", F), "utf8")));
  const KONTO = ["lohn", "verwaltung", "teamleiter"];
  const faelle = [
    ["lohn", KONTO, true], ["teamleiter", KONTO, true], ["verwaltung", KONTO, true],
    ["teamleiter", ["teamleiter"], false], ["verwaltung", ["verwaltung"], false], ["qm", ["qm"], false],
  ];
  for (const [d, droles, offen] of faelle) {
    setVerlaufAkteur({ name: "T", drole: d, droles });
    const html = renderToStaticMarkup(createElement(LohnSaetze, { data: demoData(), setStammdaten: () => {} }));
    const pnr = (html.match(/<input[^>]*aria-label="DATEV-Personalnummer"[^>]*>/) || [""])[0];
    const gesperrt = /disabled=""/.test(pnr) || /Nur lesen/.test(html) || /🔒/.test(html);
    expect(!gesperrt, `${d} ${droles}`).toBe(offen);
  }
  setVerlaufAkteur(null);
});
