# urlaub:op_gedaechtnis_1122 — M3.w7 (mesure 1008b de M8)

- **Défaut : AUS.** Lue par le client seul (`luAn` → `schalterAn(...) === true`, repli false). Pas d'entrée dans ETAT-CIBLE.json. N'agit que si `urlaub:op_id_einmal` est AN (sans jeton d'opération, rien à garder).
- **Défaut corrigé :** la mémoire des opérations (`urlaubOps`) ne garde que les 20 derniers jetons. Un envoi A rejoué (file hors ligne) APRÈS au moins 21 corrections du même compte n'était plus reconnu et ré-appliquait sa différence (ex. +2 jours pris ou +2 jours de droit).
- **AUS :** le code d'aujourd'hui. Aucun champ neuf écrit, `urlaubOpMerken` inchangé, la limite de 20 reste (banc : genommen 5 dans le scénario de M8).
- **AN :** option (b) « version du compte », champ neuf car aucun n'existait :
  - le compte porte `urlaubOpsNr` (+1 à chaque jeton retenu) ;
  - l'écran Verwaltung › Urlaub et la saisie de la fiche envoient le numéro LU dans `basis.opsNr` ;
  - jeton INCONNU préparé avant plus de 20 opérations (`urlaubOpsNr − basis.opsNr > 20`) → **refus** « Urlaubskonto veraltet, bitte neu laden » (toast rouge), rien n'est écrit, aucune ligne de Verlauf ;
  - jeton inconnu SANS numéro (écran chargé avant la clé) et mémoire pleine (20) → même refus prudent ;
  - jeton connu → `schonGetan` comme avant ; jeton neuf ≤ 20 opérations → appliqué comme avant.
- **Envoi normal :** aucun compteur ne change (banc : même anspruch/genommen/uebertrag/mémoire/Verlauf AUS vs AN sur 33 envois).
- **Risque :**
  - un formulaire laissé ouvert pendant 21 corrections du même compte est refusé ; il faut recharger (refus voulu, rien n'est perdu) ;
  - un écran chargé avant l'allumage, sur un compte à mémoire pleine, est refusé jusqu'au rechargement ;
  - si la clé est éteinte puis rallumée, les opérations faites pendant AUS ne sont pas comptées : le seuil devient moins sensible pour les envois préparés avant. Éviter le va-et-vient ; sinon, recharger les écrans.
- **Retour arrière :** mettre la clé à AUS (ou la retirer) dans la carte. Effet immédiat, sans redéploiement. Le champ `urlaubOpsNr` reste sur les comptes, inerte sous AUS. Aucune correction par SQL : la paie se corrige par l'app.
- Fichiers : `src/modules/verwaltung/urlaubOp.js` (`urlaubOpVeraltet`, `urlaubOpMerkenNr`), `src/modules/verwaltung/repository.js` (`urlaubSpeichern`), `src/modules/abwesenheit/luSchalter.js`, `src/modules/verwaltung/components/VerwaltungBereich.jsx`, `src/modules/verwaltung/urlaubSaisieFest.js`.
- Banc : `src/__tests__/m3-w7-urlaub-op-gedaechtnis/urlaub-op-gedaechtnis.test.js` (rouge sur 444f0ee967, vert avec le correctif).
- Écran à contrôler (staging, local seulement, clés op_id_einmal + op_gedaechtnis AN) : un envoi normal s'enregistre ; une fiche ouverte puis 21 corrections ailleurs → « Urlaubskonto veraltet, bitte neu laden ».
