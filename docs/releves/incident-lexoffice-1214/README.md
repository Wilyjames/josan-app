# INCIDENT 14.12 21:49Z — Lexoffice jamais automatique (20261214160200) — captures

Données inventées (TB-0xa1b2c3d4), échelle 2, police Inter, faites le 15.12. Scène du VRAI KraftstoffLeitstand › Lexoffice,
clés autopilot:geld_1214 + zwilling:autopilot_1214 + hotfix:lexoffice_vorschau_1214 AN, réponse serveur de 160200
(`lexoffice_nie_automatisch: true`). Captures RECADRÉES sur l'onglet Lexoffice seul (titre → groupe « Bereit zum
Senden ») : l'en-tête du module dans la scène du banc n'est pas celui de l'app, il est donc laissé hors champ.

| Fichier | Contenu |
|---|---|
| `vorher-<390|1440>-<hell|dunkel>-tab.png` | AVANT = front en prod (7d2fdad49a) devant 160200 : bloc bleu nuit, compteurs, seconde liste |
| `nachher-<390|1440>-<hell|dunkel>-tab.png` | APRÈS : UNE ligne discrète (icône info) « Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben. », papier de l'en-tête de groupe ; ni compteurs ni seconde liste, la liste « Bereit zum Senden » de l'onglet dessous |

APRÈS : `src/__tests__/auto-geld-1214/geld-lexoffice-nie-automatisch-browser.test.js` (BANC_BILDER). AVANT : le même
banc, joué hors dépôt sur un worktree de 7d2fdad49a (scène ?geld=1 copiée), capture seule.
