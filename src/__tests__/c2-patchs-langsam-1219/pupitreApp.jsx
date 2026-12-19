// ============================================================
//  C2-PATCHS-LANGSAM (I41, 19.12.2026) — SCÈNE « Steuerpult par le chemin de l'app ». La scène du compte 1
//  (planspiel1215/host/pupitre/__tests__/browser/pupitre.jsx) importe Pupitre ET pupitre.gen.json en statique et passe ses
//  données déjà lues : elle ne peut pas montrer P4. Ici, comme PlanspielTor.jsx#pultLaden, Pupitre.jsx arrive par import() au
//  clic sur le Reiter, et le Steuerpult lit par pupitreDaten.js#pultLesen (le VRAI lecteur, `gen` par défaut) avec des portes
//  de lecture INVENTÉES (en mémoire, aucun serveur). La ville n'est pas chargée (`starten` de banc) : seul le Pult est mesuré.
// ============================================================
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { css } from "../../styles.js";
import { setDemo } from "../../lib/storage.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { mitPlanspiel } from "../../modules/planspiel1215/host/PlanspielTor.jsx";

setDemo(true);
const DOMAENEN = ["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation"];
const karte = { "concept:planspiel_1215": "an", "planspiel:pupitre_1217": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const PROFIL = new URLSearchParams(location.search).get("p") || "chefin";
const motor = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an",
  ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const netz = { stichtag: "2026-12-18", version: 3, einstellungen: { version: 3, werte: { testmodus: true, stufe_max: 2, einspruch_stunden: 24 } },
  stufen: [{ art: "signal", element: "krank_gemeldet", aktion: "alle", stufe: 1 }],
  schutz: { "signal:krank_gemeldet": null, "signal:baustelle_neu": null, "signal:rechnung_offen": "geld", "signal:urlaub_beantragt": null, "signal:lohn_lauf": "paie" } };
// les portes de lecture de pupitreDaten.js (PULT_LESER), inventées
const LESER = {
  karte: () => motor,
  stufen: async () => ({ stufen: {}, darf: PROFIL === "chefin" }),
  autopilot: async () => ({ plan: 2, verw: 3, res: 2 }),
  auftraege: async () => [],
  netzVerlauf: async () => netz,
};
const motorPorten = { kette: async () => ({}), netzJa: async () => ({ version: 4 }), netzZurueck: async () => ({ version: 4 }) };
function PultApp({ profil }) {
  const [P, setP] = useState(null);
  useEffect(() => { let lebt = true;
    Promise.all([import("../../modules/planspiel1215/host/pupitre/Pupitre.jsx"), import("../../modules/planspiel1215/host/pupitre/pupitreDaten.js")])
      .then(([a, b]) => { if (lebt) setP({ C: a.default, lesen: () => b.pultLesen({ profil, leser: LESER }) }); }, () => {});
    return () => { lebt = false; }; }, [profil]);
  return P ? <P.C profil={profil} lesen={P.lesen} motorAn={() => true} motorPorten={motorPorten} /> : null;
}
const Gestern = () => <section className="tb-modul tb-mz" data-anker="mein-zwilling"><h2>Mein digitaler Zwilling</h2></section>;
const starten = (el) => { el.textContent = "Stadt (Bank, nicht geladen)"; window.PL_LAEUFT = true; };
const laden = async () => ({ soll: { soll: [], darf_regeln: true }, regler: { fristen: [], matrix: [], darf_regeln: true }, selbst: { global: 2, bereiche: [], darf: true }, meinZwilling: { schritte: [] } });
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A", drole: PROFIL }), laden, starten, pult: PultApp });
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" data-szene="bereit" style={{ padding: 24 }}><Tor /></main></div>);
