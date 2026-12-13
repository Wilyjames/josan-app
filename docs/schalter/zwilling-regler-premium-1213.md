# zwilling:regler_premium_1213

**Clé** : `read_from["zwilling:regler_premium_1213"] = "an"` (AUS par défaut). Z1, HOTFIX 3 (13.12.2026), plainte de la
propriétaire sur l'écran « Regler & Simulation » (entrée de menu « Regler »). Clé **client** seulement (aucune migration,
aucune porte serveur neuve) : fiche seule, pas d'ETAT-CIBLE.

**Dépend de** : `zwilling:regler_1213` (la page). La chaîne dans « Ziele » demande aussi `zwilling:stundenkette_1213` ;
sa mesure est celle de HF1 (`ketteBerechnen`, `kettePremium/wahrheit.js`), juste sous `fix:stundenkette_wahrheit_1213`.

**AN** : les huit onglets premium (`src/modules/zwillingRegler/reglerPremium/`), dans le cadre du kit commun de D1 (`<Zp>`, `premium/Teile.jsx` + `premium/stil.js`, partagé avec HF4) et des pièces Leitstand/Regler (`premium/leitstand*.js*`) :
- **Ziele** : l'objectif général en tête (une phrase, un chiffre fort : part des heures beauftragées sans perte, écart au
  Soll en heures) ; la chaîne en flux continu (Ist vs Soll par maillon, perte entre maillons, écart en heures, goulot
  encadré) ; un maillon non mesuré ou pas encore saisi n'est jamais « 0 % » ni « Engpass » ; les objectifs d'Ablauf triés
  par écart (Ist, Soll, tendance 12 semaines, « Was hilft? », lien « Stellschrauben ») ; ceux sans activité repliés en UNE
  ligne dépliable. Détail d'un objectif : 12 semaines contre le Soll, chaque Frist et l'effet rejoué de ses variantes,
  avant / après côte à côte.
- **Szenarien** : Ersatz-Simulation en avant / après (lignes sans destinataire, charge par profil) ; deux scénarios
  enregistrés côte à côte (A / B, chacun rejoué sur ses entrées). Aucune heure inventée : l'unité du simulateur.
- **Selbstständigkeit** : répartition sur les 5 niveaux, échelle de 5 marches par ligne, ce qui manque pour monter.
- **Übersicht** : chiffres clés et tableau premium ; **Verlauf** : chronologie par jour, filtres, état vide élégant.
- **Glieder** (avec `zwilling:leitstand_voll_1213`) : le maillon qui freine le plus parmi les maillons mesurés, l'action
  « Jetzt zuerst » (son levier le plus fort), la chaîne d'un coup d'œil (`ZpKette`), chaque maillon Ist / Soll (source) /
  Erreichbar, tendance, et ses Stellschrauben avec la valeur en vigueur → onglet Fristen.
- **Fristen** (avec `zwilling:fristen_wirken_1213`) : « n von 11 eingestellt », les réglées d'abord, filtre par sorte ;
  formulaire en boutons segmentés à côté (écran large) ; un bouton gelé dit pourquoi, en clair.
- **Vergleich** (avec `zwilling:leitstand_voll_1213`) : A et B côte à côte, « Beide durchspielen », un verdict en une
  phrase, chaque mesure Heute | A | B avec l'écart et « besser ».
- **Q6** (contre-audit, ch. 15 « Regler ») dans Glieder : le **Soll général** saisi comme objectif (carte « Gesamtziel » :
  Ist bis le dernier maillon mesuré, Soll de la Leitung, atteignable ; la Leitung le pose → `zwilling_leitstand_soll_setzen`,
  ziel « gesamt ») ; les **effets croisés calculés** sur les 4 dernières semaines mesurées (« +1 Pkt. hier bringt … »).
- Selbstständigkeit reprend aussi l'échelle unique du Netz de fix2 (« Gilt: Stufe n · von der Leitung · Netz … »).
- Chargement et échec du panneau : squelette et état d'échec premium.
- Écrans : 2560 × 1080 (l'essentiel tient dans 1080 px), 1920 × 1080, 1440, 390 ; clair et sombre.

**AUS** : les onglets d'aujourd'hui (et ceux de fix2), mêmes props, même HTML (branchement `Wahl`, une ligne par onglet dans
`etape7/ReglerSeite.jsx`).

**Bancs** : `src/modules/zwillingRegler/__tests__/hotfix-regler-1213.test.jsx` (chiffres de la capture) et `hotfix-regler-1213-voll.test.jsx` (Glieder, Fristen, Vergleich). Scène :
`src/modules/zwillingRegler/__tests__/browser/hotfix-regler.html` (`?premium=1`, `?tab=ziele|glieder|fristen|szenarien|vergleich|autonomie|uebersicht|verlauf|ziel`, `?dark=1`, `?leer=1`, `?fehler=1`).

**Retour** : retirer la clé de `read_from`. Rien à défaire côté serveur.
