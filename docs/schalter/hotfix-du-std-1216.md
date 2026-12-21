# `hotfix:du_std_1216` — le « du » partout, « Std. », « Werktage », « Tage » dans la source (clé client)

FIX-COHÉRENCE (audit 4, points 3.2 et 3.3), écrit le 17.12 par C4. Clé client `read_from["hotfix:du_std_1216"]`.
Seul « an » allume ; toute autre valeur ou une carte illisible = AUS. Aucune migration, aucune donnée.

| AUS (défaut) | AN |
|---|---|
| les textes d'hier, à l'octet (« Prüfen Sie », « Ihr „Annehmen“ », « 8 h geplant », « WT », « T ») | 13 phrases au « du » (`DU_SAETZE`) ; « 3,5 h » → « 3,5 Std. » dans les constats du plan et de la période ; « h », « WT », « T » → « Std. », « Werktage », « Tage » dans le comparatif des Stellschrauben |

Code : `src/lib/kohaerenz1216.js` (`duSatz`, `stdSatz`, `stdTief`, `einheitWort`). Sites : NetzSteuerung, NetzVerbindungen,
NetzVorschlaege, NetzLeitstand, `tagesbericht/netzLeitstand.js` et `netzLeitung.js` (accesseurs), `ketten/wortlaut.js`
(accesseur), VerteilungRegler, SollZiele, VergleichPremium, `verhalten/planZwilling.js` et `periodeZwilling.js` (résultat
passé par `stdTief` ; AUS : le même objet).

Allumer : `read_from["hotfix:du_std_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer.

Banc : `src/__tests__/kohaerenz-1216/du-glossar-1216.test.js`. UTC et Europe/Berlin.
