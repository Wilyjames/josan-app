# `planung:plan_ersetzt_ungelesen_1225` — « Plan senden » remplace le plan que la personne n'a pas encore lu

**Clé** : `read_from["planung:plan_ersetzt_ungelesen_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune clé de données neuve.

**Pourquoi** : demande du Chef, 25.12. : aucune fonction sans écran. `src/lib/planMitteilung.js` attendait depuis le 06.11.2026.

**Pourquoi c'était tombé le 06.11.** (Revert `2af9051c6c6`) : les messages remplacés devaient aller dans un magasin neuf, `state:msgs_archiv`, que le verrou des droits refuse à un profil de la Disposition. **La raison ne tient plus** : l'ancien plan reste dans le nouveau message (`vorher` : heure et texte), dans le même magasin, avec les mêmes droits.

| Avant | AN |
|---|---|
| Un plan changé trois fois = trois messages non lus, l'un sous l'autre | un seul message, le dernier plan |
| — | sous ce message, au bureau : « Ersetzt 2 frühere Pläne, die noch nicht gelesen waren » ; un clic montre l'heure et le texte de chacun |

Remplacé seulement si : même personne, même semaine, envoyé par « Plan senden », pas encore lu. Un plan lu, un mot écrit à la main, une réponse, un message d'avant la clé : jamais touchés. La cloche et la confirmation ne changent pas.

**Écrans** : Team, fil d'un Mitarbeiter ; Mitteilungen. Chez le Mitarbeiter : un message au lieu de plusieurs.

**Rückweg** : `update public.app_config set value = value - 'planung:plan_ersetzt_ungelesen_1225' where key = 'read_from';` Les messages déjà remplacés gardent leurs anciens textes.

**Banc** : `src/__tests__/lenteur-0611/plan-ersetzt-1225.test.jsx`, `src/__tests__/lenteur-0611/l5a-plan-ersetzt.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
