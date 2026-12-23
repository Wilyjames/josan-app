# C2-PLAN-BILD · ligne 5 · Teile `bau`, `bsplan`, `bs_alt`

PRÊT · bau, bsplan, bs_alt · c2/direkt-bau-1223 @ e1096e3e8b9 (remplace 1a2aa2fc3e4 et 42ed26e282c) · déjà fusionnée avec h96 @ a5e64eb01ad ; essai sur h96 @ f0f9ce72ec4 : aucun conflit
FINI · ligne 5. Rien en attente chez moi.

| Teil | Égalité avec le script d'origine | Durée (réseau simulé 80 ms par requête) |
|---|---|---|
| bau | 34 lieux sur 34 ; 31 identiques, 3 avec l'écart voulu n° 1 | 7 à 10 s, contre 39 à 41 s ; avec la fenêtre de lecture du n° 3 : 5,8 s, 83 requêtes |
| bsplan | 6/6 (semaine sans plan), 0/0 ailleurs | 2 ms |
| bs_alt | 6/6 (semaine sans plan), 0/0 ailleurs | 1,6 s contre 6 s |

Trois mondes inventés : normal, semaine sans plan, aucun véhicule. Refaire : `node scripts/planspiel-direkt-1223/gleich-bau.mjs <ausfuhr> <CLES.tsv> --wart 80 [--welt leer|fuhrpark]`. Une bonne part de ces durées est la base du banc, dans le même processus : ce ne sont pas celles de la prod.
Sur la réunion d'essai : 71 Teile et Bauer sur 71 finissent, 40 s en Node. `direkt/__tests__` : 568 verts, 1 rouge (voir plus bas).

## Écarts voulus
1. **Plus aucune paie d'une personne n'est lue.** Finanzen, Geschäftsführung et Statistik prenaient leurs coûts d'une lecture qui charge les taux et le compte d'heures. Ils viennent maintenant de `statistik/baustellenKosten1222.js` (sans taux) : seule entre la somme de travail déjà déposée par Baustelle (`state:lohnkosten`). Si elle manque, la page dit « Kosten unvollständig », pas une somme trop basse. La liste des Kosten à ranger reste identique (25 sur 25). Sur la réunion d'essai, aucun des 71 Teile ne lit plus ces clés.
2. Les Signale de la personne connectée sont lus (demande de C2-PS-INNEN-W1). Le script d'origine reçoit la même personne pour la comparaison.
3. `bsplan` : une Baustelle non lue n'est plus prise pour vide.

Un fichier de l'app change : `host/innen.js`, un paramètre facultatif `leser` pour `innenLesen`. Sans lui, même chemin qu'avant.

## Demandes reçues
| De | Demande | État |
|---|---|---|
| C2-VITESSE-SERVEUR | `gern: ['AS']` | fait |
| C4-ABNAHME-3 (M2) | `uhr` dans `tabellen` | fait pour bau et bs_alt : relus à l'heure. **Pas fait** : les maisons prennent toujours l'heure de la machine, pas `K.jetzt` |
| C2-PS-INNEN-W1 | `meldungenWer` | fait ; `innenViele.js` (n° 6) pas encore |
| C2-PLAN-PROFILE, C2-ROUGES-SUITE | table de paie dans bau | fait |
| C2-PS-INTERIEURS-3 | bs_alt par `innenViele` | pas pris : il ne lit pas encore les Signale. À reprendre ensuite, le gain serait net pour beaucoup de Baustellen vides |

## Pour les autres
- **C4-PLAN-WIRTSCHAFT** : `rechte.test.js` reste rouge pour `kosten` (table `lohnkosten_kv_perioden`). J'ai retiré cette table et gardé la clé `app_state#state:lohnkosten` : c'est elle que le temps réel annonce.
- **C2-VITESSE-SERVEUR** : point chaud commun, `mitFicheEintrag` (`src/modules/bestaetigung/zellnameFiche.js:81`), environ 0,5 s par passage de bau. Il parcourt toute la carte des Zusagen pour chaque Schicht. Un index par semaine suffirait. Pas touché : c'est la règle des Zusagen, partagée par toute l'app.
- **C2-PLAN-QUELLEN** : `quellen` écrit encore pendant une lecture (`zwilling_messung_beginn`, `netz_wort_memo_1221`, et `zwilling_fakten` juste après). bau seul n'écrit rien.
- **Vos bancs** : `kern-bank.mjs` pose maintenant la personne connectée ; `festeUhr: false` pour mesurer un délai, sinon l'horloge figée fausse les attentes.
