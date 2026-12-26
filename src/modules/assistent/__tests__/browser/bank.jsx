// ============================================================
//  REVUE 11.11.2026 — LE VRAI ÉCRAN DU JOSAN-ASSISTENT, POUR LE NAVIGATEUR.
//  Monde inventé, aucune donnée réelle, aucun réseau : l'IA est une promesse
//  que le banc résout quand il veut (`window.__kiLoesen`), pour jouer la
//  réponse qui arrive EN RETARD, après que la personne a continué.
//  `?rolle=` choisit le profil (défaut : einsatzleiter).
// ============================================================
import { createRoot } from "react-dom/client";
import { createElement } from "react";
import AssistentFrage from "../../components/AssistentFrage.jsx";

let loesen = null;
window.__kiLoesen = (satz) => { if (loesen) loesen(satz ? { satz, gesendet: satz } : null); loesen = null; };
//  La question en cours, tenue à part : elle se résout plus tard, après une autre.
window.__kiSpaeter = () => { const l = loesen; loesen = null; return (satz) => l(satz ? { satz, gesendet: satz } : null); };
const ki = () => new Promise((r) => { loesen = r; });
const WELT = { jetzt: new Date(2026, 10, 11, 9), data: { stammdaten: { mitarbeiter: [{ name: "Testperson Eins" }], kunden: ["Kunde A"] }, weeks: [] } };
const such = new URLSearchParams(location.search);
const rolle = such.get("rolle") || "einsatzleiter";
//  `?speicher=ja` : un stockage en mémoire, lisible par le banc (`window.__speicher`) ;
//  `?speicher=voll` : un stockage qui LIT mais refuse d'écrire (quota plein, mode privé de Safari).
const daten = new Map();
const speicher = !such.get("speicher") ? null : {
  getItem: (k) => (daten.has(k) ? daten.get(k) : null),
  setItem: (k, v) => { if (such.get("speicher") === "voll") throw new Error("QuotaExceededError"); daten.set(k, String(v)); },
  removeItem: (k) => { daten.delete(k); },
};
window.__speicher = daten;
//  `?diktat=1` : un navigateur qui porte la reconnaissance (elle n'écoute jamais : le banc ne dicte pas).
if (such.get("diktat")) window.webkitSpeechRecognition = function Rek() { this.start = () => {}; this.stop = () => {}; this.abort = () => {}; };
const KONTEXT = { drole: rolle, schreibRechte: {}, person: { name: "Testperson Eins" } };
window.__gesendet = 0;
const tueren = { sende: async () => { window.__gesendet += 1; await new Promise((r) => setTimeout(r, 50)); return { id: "n" + window.__gesendet }; }, logEreignis: async () => {} };
createRoot(document.getElementById("root")).render(createElement(AssistentFrage, {
  welt: WELT, kontext: KONTEXT, sprache: "de", gross: true, ki, tueren, jetzt: WELT.jetzt, speicher,
}));
