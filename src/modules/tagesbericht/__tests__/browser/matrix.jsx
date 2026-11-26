/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  TAGESBERICHT · SCÈNE DU BANC NAVIGATEUR de la MonatsMatrix (design-matrix-browser.test.js).
//  Le VRAI composant, la VRAIE feuille de l'app (styles.js → css), des chiffres INVENTÉS, aucun réseau.
//  ?design=1  le cadre porte .tb-modul[data-design] (clé tagesbericht:design AN) ; absent : la clé AUS.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import MonatsMatrix from "../../components/MonatsMatrix.jsx";

const q = new URLSearchParams(location.search);
const design = q.get("design") === "1";

const LABEL = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov"];
const monate = LABEL.map((label, i) => ({ jahr: 2026, monat: i + 1, label }));
const k = (erfasst) => ({ erfasst, soll: 21, offen: 21 - erfasst, quote: erfasst / 21, stunden: erfasst * 8, schnitt: 8, einsatz: erfasst });
const zeilen = ["Person Eins", "Person Zwei", "Person Drei"].map((name, p) => ({
  profil_id: "bank-" + p, name,
  proMonat: monate.map((_, i) => k((i * 3 + p * 5) % 22)),
  gesamt: k(10 + p),
}));
const summe = { proMonat: monate.map((_, i) => k(((i * 3) % 22) * 3)), gesamt: k(33) };

const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-design={design ? "ja" : undefined}>
      <MonatsMatrix titel="Erfasste Tage je Monat" art="tage" monate={monate} zeilen={zeilen} summe={summe} />
      <MonatsMatrix titel="Arbeitsstunden je Monat" art="stunden" monate={monate} zeilen={zeilen} summe={summe} />
    </div>
  </main>,
);
