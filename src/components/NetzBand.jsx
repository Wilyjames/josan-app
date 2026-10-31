// ============================================================
//  NetzBand — le bandeau de la COQUILLE, avant que l'application existe.
//
//  05.09.2026 · S85 — « Fünf Uhr morgens, kein Netz im Tunnel ».
//
//  MESURÉ à l'écran (S85, `page.setOfflineMode(true)` puis rechargement,
//  session locale valide) : aucun retour au formulaire de connexion, aucun
//  écran blanc — la promesse du S57 tient — mais le corps de la page ne dit
//  QUE « Profil wird geladen … ». La recherche faite sur le texte affiché
//  (offline / hors ligne / kein netz / keine verbindung) ne trouve RIEN.
//
//  Le récit l'exige mot pour mot, à 04:53 : « un bandeau dit clairement :
//  hors ligne, la lecture est du déjà-chargé ». Sans lui, dans le tunnel de
//  Fulda Süd, l'homme ne sait pas s'il attend un serveur lent ou s'il n'a
//  plus de câble. Il attend, puis il retape — c'est le double tap du récit,
//  et il naît du silence de l'écran.
//
//  POURQUOI UN COMPOSANT À PART, ET PAS `OfflineLeiste`. Celle-ci dit la
//  vérité sur la FILE D'ÉCRITURE, et elle vit DANS `App` : à ce moment-là
//  `App` n'est pas monté, le CSS de la maison (`styles.js`, injecté par
//  `App`) n'est pas là non plus, et le mode d'équipe n'est pas encore
//  décidé. Ce bandeau-ci ne sait qu'une chose et ne promet rien d'autre.
//  Le n°117 (« un seul bandeau dit l'état du réseau ») n'est pas entamé :
//  les deux ne sont jamais à l'écran en même temps — dès que `App` est
//  rendu, la coquille ne rend plus rien.
//
//  Le style est INLINE, et complet, pour cette raison exacte : aucune
//  feuille de style n'est garantie avant `App`.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";

/** `navigator.onLine === false` est le SEUL fait retenu — même règle qu'au
 *  `profilWartefrist` du S57 : `undefined` (un navigateur qui ne sait pas)
 *  n'accuse jamais le câble.
 *  Volontairement NON exportée : ce fichier n'exporte qu'un composant (règle
 *  du rafraîchissement à chaud), et le banc la mesure par le rendu — c'est
 *  ce que la personne voit qui compte, pas la valeur intermédiaire. */
function netzWeg() {
  try { return navigator.onLine === false; } catch { return false; }
}

// ============================================================
//  QCM L3 (Inhaber-Entscheid 30.10.2026) — « Panne affichée deux fois :
//  oui, le bandeau se tait. »
//
//  GEMESSEN. `AuthGate.sitzungStilleScreen` sagt die Störung schon selbst,
//  in ganzer Schirmhöhe: 📡, « Keine Verbindung zum Server », dazu die
//  Zeile « Bitte Internet prüfen » und « Erneut versuchen ». Darüber stand
//  bisher ZUSÄTZLICH dieses Band mit « Kein Netz ». Dieselbe Panne, zweimal
//  gesagt, einmal als Band und einmal als Schirm. Wer sie zweimal liest,
//  sucht zwei Ursachen.
//
//  DER ENTSCHEID: das Band schweigt — nicht der Schirm. Der Schirm nennt
//  den Grund genauer (Server statt Kabel) und trägt den Weg hinaus
//  (« Erneut versuchen »); das Band trägt nur den Satz. Wer die Störung
//  schon sagt, setzt `schonGesagt` und bekommt kein Band.
//
//  Wo nur « Lädt … » steht (`loadingScreen`) und an der Anmeldetür bleibt
//  das Band: dort sagt NIEMAND sonst, dass das Kabel fehlt — das war der
//  ganze Sinn des S85, und er wird hier nicht zurückgenommen.
// ============================================================
export default function NetzBand({ schonGesagt = false } = {}) {
  // Un rechargement DÉJÀ hors ligne n'émet AUCUN événement de transition : le
  // premier état vient donc de la LECTURE DIRECTE, ici, au premier rendu — et
  // c'est exactement le cas du S85 (le tunnel, la page rouverte à froid). Le
  // n°166 avait payé ce prix-là pour la file d'attente ; on ne le repaie pas.
  const [weg, setWeg] = useState(netzWeg);

  useEffect(() => {
    // Ensuite, et seulement ensuite, les deux transitions du navigateur : la
    // remontée à la surface à 05:10 doit effacer le bandeau toute seule.
    const ab = () => setWeg(true);
    const auf = () => setWeg(false);
    window.addEventListener("offline", ab);
    window.addEventListener("online", auf);
    return () => {
      window.removeEventListener("offline", ab);
      window.removeEventListener("online", auf);
    };
  }, []);

  // Il ne paraît QUE hors ligne : un bandeau permanent finit par ne plus
  // être lu, et « tu es en ligne » n'apprend rien à personne.
  // QCM L3 : wer die Panne schon sagt, sagt sie allein.
  if (!weg || schonGesagt) return null;

  return (
    // 05.09.2026, coquille premium — LA MATIERE, PAS LE MOT. Trois defauts de
    // forme, aucun de fond : (1) #334155 est un gris FROID etranger a la maison
    // — l'encre de la maison est rgb(26,39,56) (C.ink), et c'est elle qui teinte
    // aussi l'ombre ; (2) sur un telephone a encoche, un bandeau colle a top:0
    // passait SOUS la barre d'etat : le safe-area le pose enfin au bon endroit ;
    // (3) une ombre a deux couches (contact serre + diffusion) pose l'objet au
    // lieu de le decouper, et le filet dore le rattache a la barre demo et au
    // bandeau hors ligne. Les valeurs restent EN LIGNE, et c'est voulu : aucune
    // feuille de style n'est garantie avant que `App` soit monte.
    <div className="netz-band no-print" role="status" aria-live="polite"
      style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9800,
        background: "#1A2738", color: "#fff",
        padding: "8px 14px", paddingTop: "calc(8px + env(safe-area-inset-top))",
        borderBottom: "1px solid rgba(194,154,75,.32)",
        boxShadow: "0 1px 2px rgba(26,39,56,.28), 0 8px 24px rgba(26,39,56,.34)",
        display: "flex", gap: 8, alignItems: "center", justifyContent: "center",
        flexWrap: "wrap", fontSize: "var(--fs-md, 13px)", lineHeight: 1.45,
        fontFamily: "inherit" }}>
      <b style={{ fontWeight: 900 }}>{tt("Kein Netz")}</b>
      <span>{tt("Du siehst zuletzt geladene Daten.")}</span>
    </div>
  );
}
