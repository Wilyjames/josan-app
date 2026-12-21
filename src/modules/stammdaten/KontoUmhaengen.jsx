// ============================================================
//  D9 (04.11.2026) · DÉCISION n°9 DU BUSINESS-AUDIT — « KONTO UMHÄNGEN ».
//
//  « L'écran ne sait pas relier un compte existant à une autre fiche
//  (invitation 409). Décision : écran manquant « Konto umhängen » pour
//  l'Administrator, à corriger par un écran, pas par une écriture en base. »
//
//  Le geste vit sur la ligne de la fiche qui PORTE le compte, à côté de Reset
//  et Löschen (même public : isAdmin). Il propose les fiches SANS compte, et
//  sa confirmation nomme l'ancienne et la nouvelle fiche. Le serveur
//  (admin-accounts, action `kontoUmhaengen`) rejoue chaque garde — droit
//  isAdmin, fiche cible libre, état d'avant — et trace le geste au Verlauf.
//  Aucun rôle ni droit n'est touché : seul le lien compte ↔ fiche change.
// ============================================================
import { useState } from "react"; import { heuteIso } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de <select> natif
import { txt, umhaengZiele, zielLabel, kontoUmhaengenAusfuehren } from "./kontoUmhaengen.js";
import "./stammFelderZiele.css";   // M3.css-cibles-app (12.11.2026, wagon W7) : champs et boutons des Stammdaten ≥ 44 px en tactile

export default function KontoUmhaengen({ konto, von, mitarbeiter, konten, callAdmin, frage, toast, nachher, gesperrt = false, verborgen = false }) {
  const [offen, setOffen] = useState(false);
  const [wahl, setWahl] = useState("");
  const [busy, setBusy] = useState(false);
  if (verborgen || !konto || !konto.id || konto.role !== "mitarbeiter") return null;   // M3 konto-fix 1208 : `verborgen` — compte d'une fiche supprimée (Stammdaten : « Umhängen » direct)
  const heute = heuteIso(); const ziele = offen ? umhaengZiele(mitarbeiter, konten, von && von.id, heute) : [];   // D1 (n°25) : inactives/sorties en fin de liste, nommées
  const ziel = ziele.find((m) => txt(m.id) === wahl) || null;
  if (!offen)
    return (<button className="linkbtn" data-anker="stammdaten.konto-umhaengen" disabled={gesperrt || busy}
      title={tt("Dieses Konto einer anderen Personalakte zuordnen")} onClick={() => setOffen(true)}>{tt("Umhängen")}</button>);
  return (
    <span className="konto-umhaengen" data-anker="stammdaten.konto-umhaengen.wahl" style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      {ziele.length
        ? <JosanWahl className="inp" aria-label={tt("Neue Personalakte")} value={wahl} onChange={(e) => setWahl(e.target.value)}>
            <option value="">{tt("Neue Personalakte wählen …")}</option>
            {ziele.map((m) => <option key={m.id} value={m.id}>{zielLabel(m, heute)}</option>)}
          </JosanWahl>
        : <span className="fns">{tt("Keine Personalakte ohne Konto vorhanden.")}</span>}
      <button className="linkbtn" disabled={!ziel || busy} title={!ziel && !busy ? tt("Zuerst eine neue Personalakte wählen.") : ""} data-anker="stammdaten.konto-umhaengen.ok"
        onClick={async () => {
          setBusy(true);
          try { if (await kontoUmhaengenAusfuehren({ konto, von, ziel, callAdmin, frage, toast, nachher, heute })) { setOffen(false); setWahl(""); } }
          finally { setBusy(false); }
        }}>{busy ? "…" : tt("Umhängen")}</button>
      <button className="linkbtn" disabled={busy} onClick={() => { setOffen(false); setWahl(""); }}>{tt("Abbrechen")}</button>
    </span>
  );
}
