# zwilling:ablauf_kontrolle_1213

**Clé** : `read_from["zwilling:ablauf_kontrolle_1213"] = "an"` (AUS par défaut). Z1, étape 6 du Josan Zwilling
(« Prévoir, détecter, contrôler le déroulé », concept ch. 2 et 5, capacités 2, 3, 4, 5).

**Serveur** (`20261213080000_zwilling_ablauf_kontrolle.sql`, additif : fonctions seulement, aucune table, rien d'écrit) :
`zwilling_ablauf_kontrolle()` compare chaque Ablauf réel (state:ketten, non abandonné) à son modèle :
- `verspaetet` : étape ouverte, Frist passée (jours de retard) ;
- `uebersprungen` : étape sans tâche, ou écartée, alors qu'une étape plus loin existe ;
- `ohne_vertretung` : porteur absent aujourd'hui (fenêtre d'absence du Tagesbericht), aucune Vertretung présente
  (Vertretung du profil — étape 1 — ou Vertretung D1 de la fonction de l'étape).
Chaque écart porte `ursachen` : « Warum? », la chaîne des causes jusqu'au premier événement (Frist, absence, Vertretung,
étape d'avant en retard, début de l'Ablauf). Porteur dit par son profil : aucun nom, aucun courriel, aucun montant.
Visibilité : Geschäftsführung / Administrator tout ; un profil du bureau ses étapes (compte ou profil) et celles des
Abläufe dont la ligne du catalogue nomme un de ses profils. AUS : 55000. Hors bureau : 42501.
Dépend des fonctions de 20261213030000 (étape 1), pas de sa clé.

**Client, AN** : la carte « Ablauf-Kontrolle » dans la Lage, après « Deine Aufgaben » (écarts triés, compteurs,
« Warum? » déplie la chaîne, calme vrai, refus en allemand simple).
Prévoir / détecter : `src/modules/zwillingRegler/etape6/vorausblick.js` relie les briques existantes
(bedarfsprognose → couverture 4 KW ; ablaufVorschau → pièces qui expirent avant une Schicht planifiée ; lvAlarmeTracker →
enveloppes LV ; reiheMessen → l'inhabituel seulement avec assez d'historique, sinon « zu wenig Verlauf »).

**AUS** : à l'octet comme avant (la carte ne rend rien, aucun appel).

**Bancs** : `src/modules/zwillingRegler/etape6/__tests__/ablauf-kontrolle-1213-pglite.test.js` (serveur, arbre entier),
`etape6-1213.test.jsx` (carte, Warum, prévision, détection) ; scène `__tests__/browser/kontrolle.html`.

**Retour** : clé ≠ "an". Inverse (ferme la porte, n'efface rien) : `supabase/rollback/20261213080000_zwilling_ablauf_kontrolle_inverse.sql`.

## Complément (13.12, Z1) — la carte « Vorausblick »

Sous la même clé, la Lage montre une carte « Vorausblick » : la couverture des 4 prochaines KW (bedarfsprognose) et les
Nachweise qui expirent avant un Einsatz planifié (ablaufVorschau). Calcul côté client, une fois après le premier dessin
puis toutes les 5 minutes ; une source non lue est dite « nicht gemessen », jamais un zéro. Les sources viennent de
`Dispo` (App.jsx l.225 et l.5697, couche Z1LUECKEN). Non branchés : LV (`lvBisEnde`) et anomalies (`ungewoehnlich`) —
les projets et le verlauf ne sont pas disponibles dans `Dispo`. Clé AUS : prop `null`, la carte rend `null`.
