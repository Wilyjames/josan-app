**ANNULÉ PAR LE CHEF, 25.12. : on n'enlève à personne les droits de son travail.** Fuhrpark attribue ses véhicules, Unterkunft ses lits, Fahrgemeinschaft ses trajets, Material son matériel, Geschäftsführung et Verwaltung comme hier. La clé `planung:hand_nur_einsatzleitung_1225` n'existe pas ; ni code ni migration n'ont été poussés. Le reste de cette page est seulement une trace.

# Planifier à la main : seule l'Einsatzleitung (A5, 25.12.)

Ordre du Chef, 13:18 : « Seul le Einsatzleiter peut planifier, que ce soit le véhicule, le personnel, le matériel, le Unterkunft, le Fahrgemeinschaft ».
Clé `planung:hand_nur_einsatzleitung_1225`, **livrée éteinte**. Éteinte : rien ne change. Le Chef lit ce tableau avant qu'on allume.

Source : `src/lib/roles.js` (écran) et `supabase/baseline/rollenrechte-produktion.json` (serveur, copie des droits de production). L'Administrator garde tout partout.

## Qui perd, qui gagne

| Geste | Peut aujourd'hui | Clé allumée | Perd | Gagne |
|---|---|---|---|---|
| Schichten et personnes dans le plan | Geschäftsführung, Einsatzleitung (le serveur l'accepte encore du Teamleiter, l'écran non depuis le 24.10.) | Einsatzleitung | **Geschäftsführung** ; Teamleiter au serveur seulement | personne |
| Attribuer un véhicule | Fuhrpark ; Geschäftsführung et Einsatzleitung à l'écran, mais la table du serveur leur refuse la copie | Einsatzleitung | **Fuhrpark, Geschäftsführung** | **Einsatzleitung** (au serveur aussi) |
| Fahrgemeinschaft : créer, changer, confirmer, changer le chauffeur, supprimer | Geschäftsführung, Einsatzleitung, Fuhrpark, Fahrgemeinschaft | Einsatzleitung | **Fahrgemeinschaft, Fuhrpark, Geschäftsführung** | personne |
| Unterkunft : donner un lit, déplacer, réserver | Geschäftsführung, Einsatzleitung, Verwaltung, Unterkunft (et LN-Manager selon la matrice) | Einsatzleitung | **Unterkunft, Verwaltung, Geschäftsführung, LN-Manager** | personne |
| Matériel dans le plan : ajouter, enlever, changer la quantité | Geschäftsführung, Einsatzleitung, Materialwirtschaft (et Fuhrpark selon la matrice ; Teamleiter au serveur) | Einsatzleitung | **Materialwirtschaft, Geschäftsführung, Fuhrpark** ; Teamleiter au serveur seulement | personne |

## Ce que chaque métier garde

- **Fuhrpark** : fiche, TÜV, panne, Werkstatt, Führerschein, Übergabe et Rückgabe, coûts, demandes.
- **Fahrgemeinschaft** : préparer des Vorschläge, problèmes, règles, « gefahren » après coup.
- **Unterkunft, Verwaltung** : maison, lits, contrats, paiements, caution, problèmes, départ constaté (aujourd'hui ou passé).
- **Materialwirtschaft** : Lager, Ausgabe, Rückgabe, état et lieu du matériel, location.
- **LN-Manager, Kraftstoff** : leurs colonnes dans la semaine.
- **Mitarbeiter** : leur réponse, leur absence d'un trajet, leur Empfang. Rien ne change pour eux.

À la place du bouton, les autres lisent « Das entscheidet: Einsatzleitung. » et envoient la proposition prête : « Aufgabe an Einsatzleitung ».

## À savoir avant d'allumer

1. **La Geschäftsführung perd les cinq gestes.** C'est la lecture mot pour mot de l'ordre. Si le Chef travaille avec un compte Geschäftsführung et non Administrator, il ne pourra plus planifier lui-même.
2. S'il n'y a pas d'Einsatzleitung présente, seul l'Administrator peut encore donner un lit ou un véhicule.
