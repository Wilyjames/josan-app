// ============================================================
//  LE CHARGEMENT À LA DEMANDE, AVEC UN FILET.
//
//  `faul()` fabrique un écran qui se télécharge au premier affichage
//  (Wortlaut 58/79 — le shell démarre léger). Ce qui manquait : ce qui
//  se passe quand le téléchargement ÉCHOUE.
//
//  Sans barrière d'erreur, `React.lazy` fait remonter l'échec jusqu'à la
//  racine et React démonte l'application entière : écran blanc, aucun
//  message, aucune issue sinon deviner qu'il faut recharger. Vu en
//  production le 08.08.2026 après un déploiement (voir `chunkFehler.js`).
//
//  Ici, trois comportements, dans cet ordre :
//   ① fichier disparu + en ligne + pas de rechargement récent
//        → on recharge, l'utilisateur ne voit qu'un clignotement ;
//   ② même cas mais on vient de recharger (build vraiment cassé)
//        → un message clair et un bouton, PAS une boucle ;
//   ③ toute autre erreur de l'écran
//        → le message, le reste de l'app reste debout.
// ============================================================
import React from "react";
import { tt } from "../i18n.js";
import { istVeralteterChunk, darfNeuLaden } from "../lib/chunkFehler.js";
// S88 — la saisie en cours passe avant le rechargement automatique.
import { saisieLaeuftIrgendwo } from "../modules/pwa/neue-version.js";

const MARKE = "diag:neuladen";

const zuletztGeladen = () => {
  try { return +sessionStorage.getItem(MARKE) || 0; } catch { return 0; }
};
const merkeNeuladen = (t) => {
  try { sessionStorage.setItem(MARKE, String(t)); } catch { /* mode privé */ }
};

/** Le rechargement, isolé pour que le banc puisse l'observer. */
export function versucheNeuLaden(fehler, jetzt = Date.now()) {
  if (!istVeralteterChunk(fehler)) return false;
  // S88 — ① ne recharge PAS par-dessus une saisie. L'écran cassé est déjà
  // remplacé, ici même, par le message et son bouton (branche ②) : la
  // personne rechargera quand elle aura fini. Trois champs tapés valent
  // plus qu'un clignotement épargné.
  try { if (saisieLaeuftIrgendwo()) return false; } catch { /* pas de DOM */ }
  const online = typeof navigator === "undefined" ? true : navigator.onLine;
  if (!darfNeuLaden({ zuletzt: zuletztGeladen(), jetzt, online })) return false;
  merkeNeuladen(jetzt);
  try { location.reload(); } catch { return false; }
  return true;
}

class Grenze extends React.Component {
  constructor(props) {
    super(props);
    this.state = { fehler: null };
  }
  static getDerivedStateFromError(fehler) {
    return { fehler };
  }
  componentDidCatch(fehler) {
    // Le rechargement se décide ICI, pas au rendu : `getDerivedStateFromError`
    // doit rester pur (React l'appelle deux fois en mode strict).
    versucheNeuLaden(fehler);
  }
  render() {
    const { fehler } = this.state;
    if (!fehler) return this.props.children;
    const veraltet = istVeralteterChunk(fehler);
    return (
      <div className="hint" style={{ padding: 16, lineHeight: 1.6 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>
          {veraltet
            ? tt("Neue Version verfügbar — dieser Bereich muss neu geladen werden.")
            : tt("Dieser Bereich konnte nicht geladen werden.")}
        </div>
        <div style={{ opacity: 0.75, marginBottom: 10 }}>
          {veraltet
            ? tt("Die App wurde soeben aktualisiert, während dieses Fenster offen war. Nichts ist verloren.")
            : String((fehler && fehler.message) || fehler)}
        </div>
        <button className="btn-prim" onClick={() => location.reload()}>
          {tt("Neu laden")}
        </button>
      </div>
    );
  }
}

/** Un écran chargé à la demande, protégé. */
export function faul(lade) {
  const L = React.lazy(lade);
  const F = (props) => (
    <Grenze>
      <React.Suspense fallback={<div className="hint">{tt("Wird geladen …")}</div>}>
        <L {...props} />
      </React.Suspense>
    </Grenze>
  );
  return F;
}

export default faul;
