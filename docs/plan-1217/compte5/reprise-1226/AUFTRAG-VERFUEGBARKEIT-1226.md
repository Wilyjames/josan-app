# Wer ist diese Woche wirklich da? (ordre du Chef, 26.12. 17:15, PRIORITÉ)

**Ses mots :** « Sur la liste des Mitarbeiter qui sont là, certains ne sont pas disponibles, même s'ils ne l'ont pas dit dans leur application. Il faudrait une plateforme où l'Einsatzleiter peut, pour chaque semaine, dire qui est disponible ou pas. Il y en a beaucoup qui sont là, mais qui ne sont pas disponibles, qui ne travaillent plus dans l'entreprise. Il faut vraiment un système de suivi. Pour que le Zwilling travaille bien, il doit travailler à partir de cette fiche de disponibilité, que l'Einsatzleiter doit pflegen, peut-être chaque semaine. Ça doit être simple. »

## Ce que dit la production (26.12., nombres seulement)
- 107 Mitarbeiter actifs. 8 ont déjà dit une disponibilité dans leur app (160 jours en tout).
- Avec une Schicht dans `schicht_bestaetigungen` : 34 dans les 14 derniers jours, 39 dans les 28, 53 dans les 56, 59 depuis toujours. Donc 48 actifs sans aucune (dont peut-être du bureau : à séparer).
- Existe : `ma_verfuegbarkeit` (un jour, « ja » ou « nein », écrit par le Mitarbeiter ; miroir de l'app). L'Einsatzleiter la lit, mais n'a pas `presence.write` : il ne peut rien y dire.
- Existe : `mitarbeiter.aktiv` et `austritt` (Verwaltung et Administrator, `personal.write`).

## Ce que l'Einsatzleiter doit voir : une seule feuille, en deux minutes
1. **Dans le Wochenplan**, un bouton « Wer ist da? » dans le contenu (ni entête, ni menu, ni navigation). La semaine en haut, celle du plan.
2. **Une ligne par personne, deux gros choix : « Verfügbar » / « Nicht verfügbar ».** Un appui, c'est enregistré, avec « Rückgängig ». Un second appui, facultatif : seulement certains jours, ou « bis » une date, et un mot (Schule, privat, anderer Job …).
3. **« Arbeitet nicht mehr hier »** : la personne sort tout de suite des propositions ; la Verwaltung reçoit la tâche d'inscrire l'Austritt. Rien n'est effacé, le compte et la paie ne changent pas par ce geste.
4. **La semaine suivante part de la précédente** : il ne touche que ce qui change, puis « Woche geprüft » (qui, quand).
5. **En haut, ceux qui demandent un regard :** « Seit 4 Wochen keine Schicht. Noch da? », « hat selbst Nein gesagt », Urlaub et krank (déjà lus, rien à saisir une seconde fois).
6. Recherche par nom, filtre « nicht geprüft », le compte : « 41 verfügbar · 12 nicht · 54 nicht geprüft ».
7. Téléphone d'abord (390 et 360), puis 1440. Allemand simple. Premium.

## La règle unique, lue par tous
Une seule fonction dit pour une personne et un jour : `ja` / `nein` / `nicht geprüft`, et pourquoi. Dans l'ordre : Austritt ou « nicht mehr hier », Urlaub ou krank, mot de l'Einsatzleiter, mot du Mitarbeiter, sinon « nicht geprüft ». Si les deux mots se contredisent, celui de l'Einsatzleiter compte et la feuille montre l'autre.
- **Zwilling, Smart, Wily, Ersatzsuche, « Ein Ziel, drei Pläne », calculs de nuit au serveur** : ils proposent `ja` et ceux que la liste des Mitarbeiter donne (voir le deuxième ajout) ; `nein` jamais.
- **À la main, rien n'est bloqué** : l'Einsatzleiter peut placer quelqu'un quand même, l'app le dit seulement.
- Le nombre de personnes disponibles est le même partout.
- Rien ne se planifie tout seul. Aucun message ne part seul.

## Ajout du Chef, 17:18 : il manque du monde
**Ses mots :** « Pour que le Zwilling travaille bien, il doit avoir accès à cette liste actualisée, car en ce moment on a une pénurie de Mitarbeiter. »
- Le Zwilling lit la liste **à chaque calcul** et de nouveau dès qu'une ligne change, sans recharger.
- Il dit le manque vrai, par semaine et par Funktion : « Bedarf 48 · verfügbar 34 · es fehlen 14 (9 Sakra, 5 Sicherungsposten) » (exemple). Jamais un plan qui paraît couvert avec des gens qui ne sont pas là.
- Quand il manque du monde : quelles Schichten d'abord, qui pourrait encore (« nicht geprüft », Resttage, autre Qualifikation), ce que coûte chaque choix. Une proposition, jamais un acte.
- Si la semaine n'est pas encore « geprüft », il le dit à côté du nombre : « 54 Personen nicht geprüft ». Il calcule quand même.

## Deuxième ajout du Chef, 17:23 (remplace ce qui dit le contraire plus haut)
**Ses mots :** « À l'ordinateur, on doit pouvoir scroller cette page. Si cette page n'est pas gepflegt, c'est donc l'autre liste des Mitarbeiter qui fait loi. »
1. **Ordinateur :** la page défile, avec la souris, le pavé et le clavier, jusqu'à la dernière personne (essai avec 120 personnes, à 1440 × 900 et 1280 × 720). « Woche geprüft » et la semaine restent atteignables.
2. **Pas gepflegt = la liste des Mitarbeiter fait loi, comme aujourd'hui.** Personne sans mot de l'Einsatzleiter : actif dans la liste = compte comme verfügbar, moins Austritt, Urlaub, krank et son propre « Nein ». Il n'est PAS mis après les autres et PAS retiré. Semaine jamais ouverte : les propositions et les nombres sont exactement ceux d'aujourd'hui.
3. Dès que l'Einsatzleiter a dit quelque chose pour une personne, c'est son mot qui compte pour elle.
4. « nicht geprüft » reste un mot à lire sur la feuille et à côté du nombre (« laut Mitarbeiterliste »), sans effet sur le calcul.

## Qui fait quoi
| Fenêtre | Travail |
|---|---|
| **A4 (mène)** | La feuille « Wer ist da? », bureau et téléphone ; première image à COORD dès qu'elle tient debout, avant le détail. Réunit le tout en un sha. |
| **Z4** | Migration `20261226011500_verfuegbarkeit_woche_1226` : une table à part (personne, semaine, jours, mot, qui, quand, geprüft), jamais dans `ma_verfuegbarkeit` ; écrire : Einsatzleiter, Geschäftsführung, Administrator, Verwaltung ; lire : qui lit déjà le plan ; le Mitarbeiter lit la sienne ; trace dans le Verlauf ; temps réel. Essai PGlite avec chaque rôle. COORD la pose au TEST puis en production. |
| **SMART-2** | La règle unique (navigateur et serveur, un seul fichier), branchée dans Smart, Wily et les nombres |
| **JUMEAU-2** | Zwilling, Ersatzsuche, « drei Pläne », zwilling-nacht et zwilling-ersatz lisent la règle |
| **A1** | Wily : « Bruno ist diese Woche nicht da », « Wer ist nächste Woche verfügbar? », « Falk arbeitet nicht mehr hier » ; carte, « Ja », Rückgängig |
| **Z3** | Le banc : un « Nicht verfügbar » change les propositions partout en quelques secondes, aussi sans réseau |

Clé : `plan:verfuegbarkeit_woche_1226`, une seule pour tout. Un train à elle seule, sans attendre les autres. Ce travail passe devant le reste chez ces six fenêtres ; finir seulement un essai déjà lancé.

## Troisième ajout du Chef, 26.12. 18:19

Mot pour mot : « Le zwilling doit avoir acces a cette liste la..si cette liste n es pas gepflegt..elle doit prendre la liste par defaut ».

1. Fiche remplie : le Zwilling la suit, partout (Empfehlung, Ersatzsuche, trois plans, « Woche vorschlagen », ville, zwilling-nacht, zwilling-ersatz), et Wily et Smart aussi.
2. Semaine jamais remplie : la Mitarbeiterliste, exactement comme aujourd'hui.
3. Remplie à moitié : la fiche pour ceux qui ont une réponse, la Mitarbeiterliste pour les autres.

C'est la condition de pose. Juge : le banc de Z3.
