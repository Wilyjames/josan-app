// C2-PS-INTERIEURS-3 · 22.12.2026 — la vue d'un lieu qui a un bâtiment dessiné (clé planspiel:innen_modell_1222, AUS : jamais chargée) : le
// bâtiment d'abord ; sur demande, la vue d'hier du même lieu avec tous ses contenus. Les lieux sans fichier à eux (Autopilot, Quartiere, un
// Ablauf) reçoivent le bâtiment commun (allgemein.js). Un lieu sans rien à dessiner : sa vue d'hier, telle quelle.
import { useMemo, useState } from "react";
import Ansicht1222 from "../lesen/innen/modell1222/bild/Ansicht.jsx";
import { allgemeinWeg } from "../lesen/innen/modell1222/allgemein.js";

/** C2-PS-INNEN-W1 : la fiche d'hier du même lieu dans la ville (ses onglets), depuis « Alle bisherigen Angaben » : rien ne se perd. */
const FICHE = [["was", "Was ist das?"], ["passiert", "Was passiert hier?"], ["wenn", "Was wäre, wenn?"]];
// la fiche d'une seule Baustelle (docs/planspiel-1215/plan/p8) n'a pas « Was wäre, wenn? » : pas de bouton qui ouvre autre chose
const eineBaustelle = (innen) => /^baustelle:/.test((innen && innen.modell1222 && innen.modell1222.ort && innen.modell1222.ort.schluessel) || "");
const fichenKnoepfe = (onFiche, ohneWenn) => FICHE.filter(([r]) => r !== "wenn" || !ohneWenn).map(([r, name]) => <button key={r} type="button" className="pli-kn" data-fiche={r} onClick={() => onFiche(r)}>{name}</button>);

/** `Gestern` = la vue d'hier du lieu (host/innenAnsichten.js). */
export function gebaeudeHuelle(Gestern) {
  return function Modell1222Ansicht(p) {
    const [alles, setAlles] = useState(false), { innen, auswahl, filter, pfad, onAuswahl, onZiel } = p;
    const eigen = !!(innen && innen.modell1222), A = useMemo(() => { try { return eigen ? null : allgemeinWeg(innen, { auswahl, filter }); } catch { return null; } }, [eigen, innen, auswahl, filter]);
    if (!eigen && !A) return <Gestern {...p} />;
    if (alles) return <Gestern {...p} onZurueck={() => setAlles(false)} aktionen={typeof p.onFiche === "function" ? <>{fichenKnoepfe(p.onFiche, eineBaustelle(innen))}{p.aktionen}</> : p.aktionen} />;
    if (eigen) return <Ansicht1222 {...p} gestern={() => setAlles(true)} />;
    // un quartier choisi est un pas de plus dans le fil ; « Stadt › Autopilot » ramène à l'ensemble
    const fil = A.pfad && Array.isArray(pfad) && pfad.length ? [...pfad.slice(0, -1), { ...pfad[pfad.length - 1], ziel: "gesamt1222" }, { titel: A.pfad }] : pfad;
    return <Ansicht1222 key={A.modell1222.ort.schluessel} {...p} innen={{ ...innen, modell1222: A.modell1222 }} pfad={fil} gestern={() => setAlles(true)}
      onZiel={(z) => { if (z === "gesamt1222") { if (typeof onAuswahl === "function") onAuswahl(null); } else if (typeof onZiel === "function") onZiel(z); }} />;
  };
}
