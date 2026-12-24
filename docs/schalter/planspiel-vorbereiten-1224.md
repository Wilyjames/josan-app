# planspiel:vorbereiten_1224 — le premier Öffnen de la ville et de « Mein Überblick » est prêt d'avance (Z1, 24.12.2026)

**Clé** : `read_from["planspiel:vorbereiten_1224"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/vorbereiten/anstoss.js`, appelé par la coque du bureau (`zwillingZustand/laden.js`).

**AUS** : comme hier. Un compte sans lecture gardée attend 12 à 13 s à sa première ouverture.

**AN** : sur n'importe quelle page du bureau, 12 s après le démarrage, l'app visible et au repos : si ce compte n'a encore RIEN de gardé, le calcul se fait
une fois et se range, d'abord « Mein Überblick », ensuite la ville (si ce profil l'ouvre). Quelque chose est déjà gardé, même vieux : rien ne part.
Une ouverture en plein milieu reprend le calcul en route.

Pour qui la ville est ouverte, le catalogue arrive aussi d'avance, en morceaux (`direkt/arbeiter/teileVorab.js`, migration 20261223667000 ; sans elle : rien), au plus une fois par heure, pas en économie de données.

Pour la direction (chefin, master), d'abord deux lectures courtes : la Zwilling-Steuerung et la vue d'ensemble du Leitwerk (les mêmes lectures, le même cache que ces pages), et leur code.
Elles s'ouvrent avec ces chiffres et se relisent aussitôt ; gardé 30 minutes au plus, en mémoire seulement, par compte et par profil. Au banc, durées de la production :
Leitwerk 1,2–1,4 s → 0,25–0,34 s ; Steuerung 0,93 s → 0,13 s (la Steuerung a besoin des 3 lignes de `prets/Z1-STEUERUNG-SOFORT.patch` dans son Host).

**Coût** : un passage de lecture, une seule fois par compte (de nouveau si ses droits ou la forme changent). Dans un Worker : l'écran reste libre.
**Écrit** : la lecture gardée de CE compte, par les deux fonctions existantes (`planspiel_fassung_ablegen`, `zwilling_neu_berechnet_ablegen`), comme à l'ouverture. Rien de la paie.
**Retour** : retirer la clé. **Migration** : aucune. **Droits** : ceux de la session, inchangés.
**Épreuve** : `src/modules/planspielFassung/vorbereiten/__tests__/` (vorbereiten, seiten-1224, leitwerk-1224).

## Empfehlung

**Empfehlung: an** — le premier jour de chaque compte devient aussi rapide que les suivants.
