/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « durchfuehrung » (MOD-DF-1111) — la scène du
//  banc navigateur (mod-durchfuehrung-1111-browser.test.js) : le VRAI écran,
//  des données INVENTÉES, aucun réseau (mode démo : tout vit dans l'onglet).
//  ?rolle=…   le profil qui regarde (einsatzleiter par défaut)
//  ?zu=1      le mois de la semaine montrée est clos
//  ?ist=offen une Ist-Zeit déclarée par le salarié, pas encore tranchée
//  ?ist=halb  une Ist-Zeit dont seul le début est saisi
//  ?anw=1     les deux présences sont déjà pointées
//  ?ist=ok    une Ist-Zeit confirmée (st « ok ») pour la première personne
//  ?heute=08:00-10:02  une Schicht AUJOURD'HUI, de cet horaire (semaine en cours)
//  ?ma=1      « Erfundener Eins » a un profil dans les Stammdaten (REV-DF-1111 D4)
//  ?tagstatus=…  le statut du jour (« Ausfallschicht bezahlt » …) — REV-DF-1111
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo, sGet } from "../../../../lib/storage.js";
import { frageHostSetzen } from "../../../../lib/frage.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { isoDay } from "../../../../lib/dates.js";
import { abschlussRepository } from "../../../abschluss/repository.js";
import DurchfuehrungBoard from "../../components/DurchfuehrungBoard.jsx";

setDemo(true);   // AUCUN réseau : tout dans la mémoire de l'onglet

const q = new URLSearchParams(location.search);
const rolle = q.get("rolle") || "einsatzleiter";

// La semaine d'AVANT : ses Schichten sont finies, quel que soit le jour du banc.
const montag = new Date(); montag.setHours(12, 0, 0, 0);
montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7) - (q.get("heute") ? 0 : 7));   // ?heute=1 : la semaine EN COURS (REV-DF-1111 D2)
const WOCHE_TAG = "BANK-KW";
const leer = () => ({ gemeldet: "", abgerechnet: "", funktion: "" });
const T0 = q.get("heute") ? (new Date().getDay() + 6) % 7 : 0;   // ?heute=1 : la Schicht est AUJOURD'HUI
const zeile = (name) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === T0
  ? { gemeldet: name, abgerechnet: "", funktion: "150 SA" } : leer())) });
const tage = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
tage[T0] = { uhrzeit: q.get("heute") || "07:00-15:00", kunde: "Erfundene Bahn", anr: "A-0001", status: q.get("tagstatus") || "" };
const titel = Array(7).fill(""); titel[T0] = "BS-BANK-EINS";
const week = { tag: WOCHE_TAG, monday: montag.toISOString(),   // la forme sous laquelle `monday` dort dans le magasin
  blocks: [{ titles: titel, days: tage, pers: [zeile("Erfundener Eins"), zeile("Erfundene Zwei")] }] };
const ID = (pi) => `${WOCHE_TAG}_0_0_${pi}`;

const istStart = q.get("ist") === "offen" ? { [ID(0)]: { von: "07:00", bis: "15:40", st: "offen" } }
  : q.get("ist") === "halb" ? { [ID(0)]: { von: "07:00", bis: "" } }
  : q.get("ist") === "ok" ? { [ID(0)]: { von: "07:00", bis: "15:00", st: "ok" } } : {};
const anwStart = q.get("anw") ? Object.fromEntries([0, 1].map((pi) =>
  [ID(pi), { st: "anwesend", ts: new Date().toISOString(), name: "Bank" }])) : {};

window.__bank = { toasts: [], fragen: [], istRufe: [], anwRufe: [], id: ID,
  verlauf: async () => (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung"),
  lies: (key, fb = null) => sGet(key, fb),
  // La boîte de `frage()` : la scène la retient, le banc répond.
  antworte: (ja, text = "") => { const f = window.__bank.fragen.shift(); if (f) f.aufloesen(ja, text); return !!f; } };
frageHostSetzen((eintrag) => { window.__bank.fragen.push(eintrag); });
setVerlaufAkteur({ name: "Bank Leitung", rolle });

if (q.get("zu")) {
  await abschlussRepository.schliessen({ rolle: "master", monat: isoDay(montag).slice(0, 7),
    akteur: "Bank Lohn", schnappschuss: { lohn: { brutto: 1 } } });
}

function Buehne() {
  const [ist, setIstS] = useState(istStart);
  const [anwesen, setAnwesenS] = useState(anwStart);
  const setIst = (neu, opt) => { window.__bank.istRufe.push({ neu, opt: opt || null }); setIstS(neu); return Promise.resolve(true); };
  const mutiereAnwesen = async (pk, wert) => { window.__bank.anwRufe.push({ pk, wert }); setAnwesenS((a) => ({ ...a, [pk]: wert })); return true; };
  return (<DurchfuehrungBoard week={week} data={{ stammdaten: q.get("ma") ? { mitarbeiter: [{ id: "MA-BANK-1", name: "Erfundener Eins" }] } : {} }} drole={rolle}
    toast={(text, art) => window.__bank.toasts.push({ text: String(text), art: art || "ok" })}
    ist={ist} anwesen={anwesen} setIst={setIst} setAnwesen={setAnwesenS} mutiereAnwesen={mutiereAnwesen} />);
}

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
