// ============================================================
//  DistanzKorrektur — LE KILOMÈTRE SE CORRIGE À LA MAIN.
//
//  04.09.2026, ronde 7. (SZENARIEN-100-BILDSCHIRME l.64 et l.171 :
//  « `distanzRepository.setzen` (repository.js:175) SANS AUCUN APPELANT :
//  personne ne peut corriger un km à la main, la matrice n'a qu'une source
//  automatique ».)
//
//  CE QUE COÛTAIT L'ABSENCE. La matrice ne se remplissait que par le runner
//  géo, et le runner a un repli déclaré : quand OSRM ne répond pas, la case
//  reçoit la distance à vol d'oiseau ×1,3, marquée `luftlinie`/`geschaetzt`.
//  Un chantier au fond d'une vallée, une adresse mal géocodée, et le nombre
//  est faux de vingt kilomètres — dans les deux sens. Ce nombre-là n'est pas
//  une décoration : il entre dans le Kraftstoff, dans les Fahrtkosten, dans
//  le choix de qui part sur quel chantier. Personne, dans toute la maison,
//  ne pouvait écrire « non, c'est 34 km, je fais ce trajet tous les jours ».
//
//  CE QUE LA CORRECTION DÉCLARE. `DISTANZ_QUELLE.MANUELL` existait déjà, et
//  `DISTANZ_LAGE` le range en `berechnet` : une valeur saisie par quelqu'un
//  qui connaît le trajet vaut mieux qu'une estimation, et moins qu'un relevé
//  sur route. Elle ne se déguise donc pas en `gemessen` — la case porte sa
//  source, comme les deux autres (U4.2).
//
//  LES QUATRE VERROUS DE LA MAISON (règle du 04.09) :
//   · le RÔLE — `darfSchreiben("plan", …)`, le domaine de l'Einsatztabelle
//     que cette matrice sert ; réglable dans les Schreibrechte, jamais une
//     liste recopiée à côté de la porte ;
//   · le MOTIF — Pflicht, le bouton reste inactif tant qu'il est vide ;
//   · la TRACE — `distanz_gesetzt` porte désormais l'ANCIEN km et le nouveau
//     (repository.js), avec le motif ;
//   · le MOIS CLOS — il ne s'applique PAS ici, et on le dit plutôt que de
//     l'imiter : la matrice n'est pas datée par mois. Une case est l'état
//     courant d'un trajet, pas une écriture de septembre. Ce qui est daté —
//     la Fahrt, le Kraftstoff, la Schicht — porte déjà son propre verrou à
//     sa porte. Poser ici un verrou de mois donnerait l'illusion d'une
//     protection sur un objet qui n'a pas de mois.
// ============================================================
import { useState } from "react";
import { distanzRepository } from "../repository.js";
// La lecture des cases est PURE : elle vit dans logic.js, avec la clé qu'elle
// relit — un écran ne détient pas la règle de lecture d'un magasin.
import { zeilenAusMatrix, DISTANZ_QUELLE, DISTANZ_LAGE } from "../logic.js";

export default function DistanzKorrektur({ matrix, darfKorrigieren = false, akteur = null,
  tt = (s) => s, toast, onGeaendert }) {
  const [offen, setOffen] = useState(false);
  const [filter, setFilter] = useState("");
  const [bearb, setBearb] = useState(null); // { schluessel, km, grund }

  // La garde de la maison depuis le n°302 : sans le droit, pas de bouton —
  // on ne montre pas une porte pour la refuser au clic.
  if (!darfKorrigieren) return null;

  const zeilen = zeilenAusMatrix(matrix, filter);

  const speichern = async (z) => {
    if (!bearb || !String(bearb.grund || "").trim()) {
      toast && toast(tt("Grund ist Pflicht"), "warn"); return;
    }
    const km = Number(String(bearb.km).replace(",", "."));
    if (!isFinite(km) || km <= 0) { toast && toast(tt("Bitte eine gültige Kilometerzahl eingeben"), "warn"); return; }
    try {
      await distanzRepository.setzen(
        { art: z.art, von: z.von, nach: z.nach },
        { km: Math.round(km * 10) / 10, quelle: DISTANZ_QUELLE.MANUELL,
          lage: DISTANZ_LAGE[DISTANZ_QUELLE.MANUELL], am: new Date().toISOString() },
        akteur, { grund: bearb.grund });
      setBearb(null);
      toast && toast("✎ " + tt("Entfernung korrigiert"));
      onGeaendert && onGeaendert();
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="dist-korr no-print">
      <button className="linkbtn dist-korr-auf" data-anker="distanz.korrektur-auf" onClick={() => setOffen((o) => !o)}>
        {offen ? "▾" : "▸"} ✎ {tt("Entfernung korrigieren")}
      </button>
      {offen && (
        <div className="dist-korr-b">
          <div className="fns">{tt("Eine von Hand gesetzte Entfernung gilt als „berechnet“ — sie ersetzt keine Messung, sie ersetzt eine Schätzung.")}</div>
          <input className="inp" data-anker="distanz.suche" placeholder={tt("Adresse suchen …")} value={filter}
            onChange={(e) => setFilter(e.target.value)} />
          {zeilen.length === 0 && <div className="fns">{tt("Keine Strecke gefunden")}</div>}
          {zeilen.slice(0, 40).map((z) => (
            <div key={z.schluessel} className="dist-korr-z" data-anker="distanz.strecke" data-id={z.schluessel}>
              <span className="fns dist-korr-s">{z.von} → {z.nach}</span>
              <span className={"wchip" + (z.quelle === DISTANZ_QUELLE.LUFTLINIE ? " amber" : "")}
                title={tt("Quelle")}>{z.km == null ? "—" : z.km} {tt("km")} · {tt(z.quelle || "unbekannt")}</span>
              {bearb && bearb.schluessel === z.schluessel
                ? (
                  <>
                    <input className="inp dist-korr-km" data-anker="distanz.km" inputMode="decimal"
                      value={bearb.km} placeholder="km"
                      onChange={(e) => setBearb({ ...bearb, km: e.target.value })} />
                    {/* Audit des champs 04.09.2026 — le dimensionnement est
                        juste (flex:1;min-width:150) ; ce qui manquait est
                        l'étiquette : le placeholder disparaît à la frappe et
                        le motif obligatoire n'a alors plus de nom. */}
                    <input className="inp dist-korr-g" data-anker="distanz.grund" placeholder={tt("Grund (Pflicht)")}
                      aria-label={tt("Grund (Pflicht)")}
                      value={bearb.grund}
                      onChange={(e) => setBearb({ ...bearb, grund: e.target.value })} />
                    <button className="btn-ghost sm" onClick={() => setBearb(null)}>{tt("Abbrechen")}</button>
                    <button className="btn-prim" data-anker="distanz.speichern" disabled={!String(bearb.grund || "").trim()}
                      title={String(bearb.grund || "").trim() ? "" : tt("Grund ist Pflicht")}
                      onClick={() => speichern(z)}>{tt("Speichern")}</button>
                  </>
                )
                : (
                  <button className="btn-ghost sm" data-anker="distanz.strecke-korrigieren" data-id={z.schluessel}
                    onClick={() => setBearb({ schluessel: z.schluessel, km: z.km == null ? "" : String(z.km), grund: "" })}>
                    ✎ {tt("Korrigieren")}</button>
                )}
            </div>
          ))}
          {zeilen.length > 40 && (
            <div className="fns">{`… +${zeilen.length - 40} ${tt("weitere — bitte suchen")}`}</div>
          )}
        </div>
      )}
    </div>
  );
}
