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
const ki = () => new Promise((r) => { loesen = r; });
const WELT = { jetzt: new Date(2026, 10, 11, 9), data: { stammdaten: { mitarbeiter: [{ name: "Testperson Eins" }], kunden: ["Kunde A"] }, weeks: [] } };
const rolle = new URLSearchParams(location.search).get("rolle") || "einsatzleiter";
const KONTEXT = { drole: rolle, schreibRechte: {}, person: { name: "Testperson Eins" } };
window.__gesendet = 0;
const tueren = { sende: async () => { window.__gesendet += 1; await new Promise((r) => setTimeout(r, 50)); return { id: "n" + window.__gesendet }; }, logEreignis: async () => {} };
createRoot(document.getElementById("root")).render(createElement(AssistentFrage, {
  welt: WELT, kontext: KONTEXT, sprache: "de", gross: true, ki, tueren, jetzt: WELT.jetzt, speicher: null,
}));
