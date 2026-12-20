# concept:v2_zuordnung_bestaetigen_1220 — Dossier: „Zuordnung bestätigen“ (Konzept §12.2, §16.5)

**Clé** : `read_from["concept:v2_zuordnung_bestaetigen_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`propagation/dossier.js` : `dossiersBilden` ajoute `zuBestaetigen` à chaque dossier ; `propagation/sichtbarkeit.js` : `zuordnungFuer` ;
`anschluss/ZuordnungBestaetigen1220.jsx` : le bouton, monté par `anschluss/SignalMarken.jsx` (ligne complétée)). Il faut AUSSI `concept:v2_signal_zustaende_1218` (déjà AN en prod) : sans elle, le bloc de signal n'est pas monté.

**Profil** : Geschäftsführung et Einsatzleitung (die Leitung, § 16.5 — comme `concept:v2_signale_1218`). Autres profils : rien.

**Rückweg** : clé ≠ "an" → les dossiers sont le même tableau qu'hier et le bloc de signal est identique à l'octet (banc : gold = sortie de af681c95c5).
Aucune donnée n'est écrite hors du navigateur : retirer la clé suffit. La marque locale (`localStorage`, `josan:v2:zuordnung-bestaetigt-1220`) reste inerte.

## Pourquoi
§ 12.2 : un rapprochement fondé seulement sur un texte semblable n'est jamais fait, il reste « zu bestätigen ». Le statut était calculé
(`textVorschlaege`) mais personne ne pouvait le confirmer.

## Ce que fait la clé AN
- Chaque dossier porte les propositions qui le touchent (`zuBestaetigen`).
- Dans le dossier d'un signal, la Leitung voit : « Nur ähnlicher Text — Zuordnung bitte bestätigen » et le bouton **Zuordnung bestätigen**.
- Après le geste : « Zuordnung bestätigt ✓ (nur bei dir gemerkt) », bouton grisé. Le geste reste **local** : une marque dans ce navigateur, lue et écrite
  comme les marques du signal (état en mémoire + abonnement), pas de base. Il ne fusionne rien : ni identifiant, ni texte d'événement n'est montré ni écrit.
- Ni nom, ni motif d'absence, ni montant.

## Grenze (déclarée)
Les événements des Schichten et des faits serveur n'ont pas de texte : une proposition « texte semblable » n'existe aujourd'hui que pour des événements
qui en portent (chat, formulaire). Tant qu'aucun n'arrive dans la V2, le bouton ne s'affiche pas : la clé est prête, pas visible. Le partage entre appareils
demanderait un stockage serveur : **BESOIN COORD2** (pas de migration ici).

**Empfehlung: an** — client seul, AUS = octet. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`propagation/dossier.js`, `propagation/sichtbarkeit.js`, `anschluss/SignalMarken.jsx` (2 lignes complétées), `anschluss/ZuordnungBestaetigen1220.jsx` (neuf), ligne dans `pilot/plan.js`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/zuordnung-bestaetigen-1220.test.jsx` (+ `.gold.json`).

## Standardwerte
Aucune valeur à régler.
