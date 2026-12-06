// ============================================================
//  M40-P8 (06.12) lot netz-libelles-alt · SCÈNE DE LA PORTE VISUELLE des libellés des liens plus anciens.
//  Les VRAIS écrans « Vorschläge des Netzes » (NetzVorschlaege, Leitung) — 6 propositions venues de liens d'hier
//  (Meldung S03 / S41, Regel S02, Kette S04, Ereignis S11 / S45) — et « Verbindungen (Stufe) » (ouvert, groupe
//  « Ein Fakt startet einen Ablauf » déplié), sous la VRAIE feuille. Aucune clé : ces liens n'en ont pas.
//  Les modèles d'Ablauf portent un nom de démonstration (table des Abläufe absente du banc) : la CIBLE d'un lien n'est pas
//  l'objet du lot. ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzVorschlaege from "../../components/NetzVorschlaege.jsx";
import NetzVerbindungen from "../../components/NetzVerbindungen.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
schalterLeserSetzen(() => ({}));
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const M = [["abwesenheit_ersatz", "Abwesenheit und Ersatz"], ["schicht_tausch", "Schichttausch"], ["auslagen", "Auslagen"],
  ["einsatz_zur_rechnung", "Einsatz zur Rechnung"], ["eingangsrechnung", "Eingangsrechnung"]].map(([id, name]) =>
  ({ id, name, version: 1, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 2 }] }));
const uuid = (n) => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-4${n}${n}${n}-8${n}${n}${n}-${n.repeat(12)}`;
const V = [
  ["1", "abwesenheit_ersatz", "glocke:ma_absage", "s-lib-1", "S03"],
  ["2", "schicht_tausch", "regel:tausch_offen", "t-lib-1", "S02"],
  ["3", "abwesenheit_ersatz", "kette:abwesenheit", "k-lib-1", "S04"],
  ["4", "auslagen", "ereignis:antrag:auslagen", "a-lib-1", "S11"],
  ["5", "einsatz_zur_rechnung", "glocke:ln_akzeptiert", "ln-lib-1", "S41"],
  ["6", "eingangsrechnung", "ereignis:rechnung:eingang", "re-lib-1", "S45"],
].map(([n, ablauf, quelle, objekt, draht]) => ({ id: uuid(n), tun: "starten", ablauf_id: ablauf, nr: null, anlass: `${quelle.slice(quelle.indexOf(":") + 1)}:${objekt}`,
  quelle, draht_id: draht, stufe: 1, objekt, erstellt_am: "2026-12-05T08:15:00Z" }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => V, entscheiden: async () => ({ ok: true }) };
const vrepo = { lesen: async () => [], setzen: async () => ({ ok: true }) };
createRoot(document.getElementById("root")).render(
  <div className="app-bg">
    <main className="content">
      <div className="tb-modul" data-anker="t15bis.vorschlaege">
        <NetzVorschlaege darfEntscheiden modelle={M} funktionen={F} ich={{ name: "Leitung", drole: "chefin" }} start={V} repo={repo}
          verbindungenRepo={vrepo} jetzt={Date.parse("2026-12-06T10:00:00Z")} />
      </div>
      <div className="tb-modul" data-anker="t15bis.verbindungen">
        <NetzVerbindungen modelle={M} repo={vrepo} start={[]} startOffen startGruppen={["S"]} />
      </div>
    </main>
  </div>
);
