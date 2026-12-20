// BA01-APP-3 (M1.ba-01, hotfix express 33a). Une Krankmeldung envoyée hors ligne était annoncée « Krankmeldung
// gesendet — gute Besserung! » alors qu'elle n'était que dans la file (state:antraege, rejouée au retour du réseau).
// Ce banc EXÉCUTE la vraie fin de l'envoi d'un Antrag dans App.jsx (le chemin AU-ohne-Netz, puis le toast).
import { describe, it, expect } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";

const i = APP.findIndex((l) => l.includes('"Krankmeldung gesendet — gute Besserung!"'));
const vorher = APP[i - 1];
const ende = vorher.slice(vorher.indexOf("if(auOhneNetz)return toast("));
const toastZeile = APP[i].replace(/\/\*.*\*\/\s*$/, "");

function senden({ typ, offline, auOhneNetz = false }) {
  const toasts = [], gefragt = [];
  ausfuehren(`${ende}\n${toastZeile}`, {
    typ, auOhneNetz, toast: (t, k) => toasts.push([t, k]),
    KRANK_AU_OHNE_NETZ_TEXT: "AU-ohne-Netz",
    wartetInSchlange: (k) => { gefragt.push(k); return offline; }, WARTET_TEXT,
    // 10.12 : f62359f0df (ma-audit-fix-1208 G2, pièce facultative) ajoute le chemin dokOhneNetz et le verdict {ok:true} ;
    // 6528f3dd26 (app:fix_tranche4_1208) lit FIX4. Injectés : pas de pièce en attente, clé ÉTEINTE — le toast d'avant.
    dokOhneNetz: false, ANHANG_OHNE_NETZ_TEXT: "Anhang-ohne-Netz", FIX4: () => false, tt: (x) => x,
  });
  return { toasts, gefragt };
}

describe("BA01-APP-3 — hors ligne, l'Antrag n'est pas « gesendet »", () => {
  it("le chemin AU-ohne-Netz précède le toast (inchangé)", () => {
    expect(ende.startsWith('if(auOhneNetz)return toast(KRANK_AU_OHNE_NETZ_TEXT,"warn"),{ok:true};')).toBe(true);   // 10.12 : f62359f0df — le même toast, suivi du verdict
  });
  it("Krank hors ligne → WARTET_TEXT, pas « gesendet » ; la file interrogée est state:antraege", () => {
    const { toasts, gefragt } = senden({ typ: "krank", offline: true });
    expect(toasts).toEqual([[WARTET_TEXT, undefined]]);
    expect(gefragt).toEqual(["state:antraege"]);
  });
  it("Urlaub hors ligne → WARTET_TEXT", () => {
    expect(senden({ typ: "urlaub", offline: true }).toasts).toEqual([[WARTET_TEXT, undefined]]);
  });
  it("Krank en ligne → texte inchangé", () => {
    expect(senden({ typ: "krank", offline: false }).toasts).toEqual([["Krankmeldung gesendet — gute Besserung!", undefined]]);
  });
  it("Urlaub en ligne → « Antrag gesendet » inchangé", () => {
    expect(senden({ typ: "urlaub", offline: false }).toasts).toEqual([["Antrag gesendet", undefined]]);
  });
  it("AU ohne Netz : son propre avis, rien d'autre (inchangé)", () => {
    const { toasts } = senden({ typ: "krank", offline: true, auOhneNetz: true });
    expect(toasts).toEqual([["AU-ohne-Netz", "warn"]]);
  });
});
