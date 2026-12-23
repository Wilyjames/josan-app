# S1 : « krank » seulement avec le droit (correctif pour la production)

- Branche `c4/fix-krank-wort-1223` @ 95f1d4b3a0a, depuis la production h96k @ 58eb38969ba. Aucune clé, aucune migration, App.jsx pas touché.
- Où : Josan, « Wer arbeitet heute? » et « Wer am 24.12.? » (toutes les réponses sur une journée).

| Avant | Maintenant |
|---|---|
| « Krank » ou « Urlaub » à côté du nom | le motif pour qui a `personal.gesundheit_lesen` ou `lohn.betraege_lesen` (les deux droits que le serveur regarde déjà) ; les autres lisent « Abwesend », pour toutes les absences |
| une personne malade comptée « frei » chez qui n'a pas le droit | comptée absente ; même nombre pour tous les profils |
| une Krankmeldung pas encore confirmée laissait la personne « frei » | elle n'est plus « frei ». Un Urlaub seulement demandé ne change rien, comme avant |

**Tests.** `krank-wort-1223` : 33, dont chaque profil qui ouvre le plan. 285 fichiers qui touchent Josan ou les droits, UTC et Berlin : 4280 verts. Un rouge était à moi (`s10` attendait « urlaub » pour un profil sans le droit), attente changée. Après ce changement, seul le dossier `src/lib/assistent` a été rejoué, aux deux heures : vert. Les 13 autres fichiers rouges le sont aussi sur la production sans moi (11 essais, 2 navigateurs qui ne démarrent pas ici).

**Vu dans l’app montée** (360, clés de la production, monde inventé) : Geschäftsführung, Einsatzleiter et Lohn lisent « Krank » et « Urlaub » ; Fuhrpark et QM lisent « Abwesend » cinq fois sur cinq.

**Pas fait.** « Wer ist heute abwesend? » ne dit le motif à personne : règle I150e, clé `fix:assistent_ma_abwesend_1219` allumée. À trancher par COORD4.
