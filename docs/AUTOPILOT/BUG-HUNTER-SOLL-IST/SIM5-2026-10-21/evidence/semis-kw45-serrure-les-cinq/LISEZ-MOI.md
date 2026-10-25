# Quel relevé fait foi dans ce dossier — et pourquoi les deux autres sont nuls

Trois passes, dans l'ordre. **Seule la troisième fait foi.** Les deux
premières sont gardées parce qu'elles disent comment on se trompe sur cet
écran, pas parce qu'elles mesurent quelque chose.

| fichier | verdict |
|---|---|
| `serrure-2026-10-25T14-12-39-048Z.json` | **NUL.** Choisissait le salarié par `.w-name` — ce sélecteur n'existe pas sur `/dokumente`. Les cinq choix ont échoué, donc mes « cinq lectures » étaient **la même lecture** (la vue d'ensemble), répétée cinq fois. |
| `uebersicht-2026-10-25T14-13-38-390Z.json` | **NUL, et il aurait pu faire du dégât.** Il compare le nom par `===` à la première cellule — or celle-ci vaut `👤 <nom> GESPERRT`, jamais le nom nu. Résultat : `les_cinq_absents: [les cinq]`, qui se lirait « les cinq salariés du jeu ne sont pas au registre ». **C'est faux.** Vérifié avant d'être rendu : les cinq noms sont bien dans la page, et cinq lignes portent « Muster »/« Beispiel ». |
| `uebersicht-2026-10-25T14-14-59-550Z.json` | **FAIT FOI.** Comparaison par inclusion, cellule brute conservée pour qu'on puisse le vérifier. |

La leçon vaut pour toute ligne qui lira cette matrice : **la première cellule
n'est pas un nom**, c'est `👤 <nom> <état>`. Un `===` n'y trouve personne, et
l'absence qu'il fabrique ressemble à un fait.
