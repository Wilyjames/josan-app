# L7 P-V2-QUARTIERE-TEAM — résultat par partie (K-PS-QUARTIERE, compte 3, 21.12.2026, ordre n°138)

Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0). Branche du lot : `c3/planspiel-quartiere-team-1221`, partie de la prod 173df27d63, prod 5dbcd8167e fusionnée en avant.
Clé : `planspiel:v2_quartiere_team_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-quartiere-team-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`). Profil : qui ouvre « Quartiere » (bureau) ; postes et ressources avec le droit Plan / du domaine.
Captures 390 : `docs/plan-1217/compte3/captures-planspiel-quartiere-team-1221/` (banc `scripts/planspiel-lots-1221/lot-390.mjs --lot=quartiere-team`, scène de la carte + état INVENTÉ des bancs V2 `?stand=echt` : KW 51/2026, personnes « Person MA-0x »).

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Clés dont la partie dépend (les siennes, inchangées) | Captures |
|---|---|---|---|---|---|
| 3.2 | Cinq raisons (essais 2 et 3 : équipe simultanée, nuitées) | **FAISABLE** | Planspiel › en-tête › « Quartiere » › bouton « Team · Posten · Ressourcen ↓ » › « Neue Baustelle: Team, Termin, Nächte » : choisir les personnes → jours communs à toute l'équipe, Std. prêtes sur Std. demandées, nuits-personnes | concept:v2_team_ecran_1219 (état en prod non lu), concept:v2_team_unterkunft_1219 (AN, ordre n°109), concept:v2_echte_daten_1217 ; droit Plan | nachher-3.2-7.2-team, nachher-3.2-naechte |
| 7.2 | Construction d'une solution (une équipe) | **FAISABLE** | même carte : équipe choisie, date fixe ou négociable, jours indissociables, Std. par jour → « équipe complète oui/non », premier manque | idem | nachher-3.2-7.2-team |
| 7.6 | Preuve qu'une équipe existe (besoin par poste, priorité contractuelle) | **FAISABLE** | « Quartiere » › « Posten nach vertraglicher Priorität » : chaque poste de la semaine (fonction · Platz, Schicht) rangé par priorité | concept:v2_vertrag_prioritaet_1220 (AN, ordre n°135) ; droit Plan. L'app ne lit encore aucun Auftrag avec priorité : chaque poste dit « Vertragliche Priorität nicht hinterlegt » (vrai, rien d'inventé) | nachher-7.6-posten |
| 7.8 | Logement, matériel, mobilité (lit, matériel, véhicule, double retrait) | **FAISABLE** | « Quartiere » › « Bett, Material, Fahrzeug je Schicht » (verdict de chaque domaine par Schicht) › « Doppelt entnommen oder belegt » | concept:v2_ressourcen_1216 (AN) ; droits Unterkunft / Material / Fuhrpark (sinon « nicht freigegeben ») | nachher-7.8-ressourcen |

Écarts déclarés :
1. La carte « Neue Baustelle » montrait déjà les nuits (§3.2) dans Mein Zwilling ; elle est montée TELLE QUELLE (mêmes clés, mêmes droits, mêmes noms : le bureau voit les noms, comme dans Mein Zwilling). Les parties ② et ③, elles, n'affichent aucun nom (fonctions, jours, Baustellen).
2. La carte affiche le prix simulé par nuit (décision D3) : dans les captures seulement, la ligne qui porte un montant est remplacée par « Betrag in der Aufnahme ausgeblendet » (règle : aucun montant dans les captures ni dans texte.json).
3. Scène : Unterkünfte, Material et Fahrzeuge ne sont pas servis → la capture 7.8 montre « nicht geprüft (… nicht gelesen) » ; le banc prouve les verdicts et le double retrait sur données inventées (BETT_DOPPELT, MAT_DOPPELT…).
4. Banc `v2/pilot/__tests__/pilot-173-174.test.js` : la liste exacte `HORS_V2` reçoit la fiche de la clé (comme L6) — à la fusion avec L6, unir les deux entrées (conflit d'une ligne).
5. Résultats écrits dans ce fichier, pas dans la carte.
6. Bancs à liste exacte : le calcul et la vue V2 sont dans `src/modules/v2/ansicht/planspiel1221/` (quartiereTeam.js, QuartiereTeamBlock.jsx) pour que le Planspiel ne lise la V2 que par un écran (lot6-konvergenz) ; `src/modules/v2/zeit/__tests__/zeit.test.js` V2_HOSTS nomme l'hôte neuf (host/quartiereTeamTor1221.jsx → ansicht/planspiel1221/QuartiereTeamBlock.jsx) et une cible de plus pour host/innenMotor.jsx (ansicht/planspiel1221/quartiereTeam.js) — même voie que les « CORRIGÉ-BANC inter-lots » de cette liste.
7. Banc `v2/teamUnterkunft1219/__tests__/team-unterkunft-1219.test.js` (un seul importeur admis du moteur des nuits, l'écran Team) : rouge au premier passage des voisins larges, corrigé dans le code (commit e985491d6a) — le bloc lit la clé `concept:v2_team_unterkunft_1219` par son littéral et ne nomme plus le dossier ; le banc n'est pas touché.
8. `v2/ansicht/__tests__/wochenplan-v2-unten-1220-browser.test.js` (mesure 390 au navigateur) a rougi une fois pendant le passage large, machine chargée ; rejoué seul sur cette branche : vert. Le lot ne touche pas le Wochenplan.

Banc : `src/modules/planspiel1215/host/__tests__/quartiere-team-1221.test.jsx` 10/10 en UTC et en Europe/Berlin (avec zeit.test et lot6-konvergenz : 54/54).
Voisins larges (toute la V2 `src/modules/v2`, le Planspiel `src/modules/planspiel1215`, `src/lib/assistent`, les deux manifestes), après la correction 7 : en UTC, exactement les 174 rouges de la prod 5dbcd8167e ; en Europe/Berlin, exactement la liste de la prod rejouée en Berlin (les mêmes + `wochenplan-v2-unten-1220-browser`, rouge aussi sur la prod). 0 nouveau rouge.
Générés : `--pruefen` 0.

## Correctif K-PS-QUART2 (21.12.2026) — garde zeit V2_HOSTS, prod ebbec784f9 fusionnée en avant

La liste V2_HOSTS ne change pas (COORD2 n°146) : `git diff ebbec784f9 -- src/modules/v2/zeit/__tests__/zeit.test.js` est vide. Les deux fichiers V2 du lot (`v2/ansicht/planspiel1221/quartiereTeam.js`, `QuartiereTeamBlock.jsx`) sont retirés ; le calcul et la vue vivent dans `planspiel1215/host/` (`quartiereTeam1221.js`, `QuartiereTeamBlock1221.jsx`) sans aucun import de la V2. `host/innenMotor.jsx` garde ses cibles V2 d'hier (le banc le tient) ; seul le câblage du lot y reste, vers `./quartiereTeam1221.js`.

| § | Partie | Résultat après correctif | Cause |
|---|---|---|---|
| 3.2 | Cinq raisons (équipe simultanée, nuitées) | **BLOQUÉ** — « Hier nicht verfügbar. » | `NeueBaustelleKarte` n'est montée que par `v2/anschluss/EchtAnsicht.jsx` ; aucun hôte inscrit ne l'expose seule |
| 7.2 | Construction d'une solution | **BLOQUÉ** | idem |
| 7.6 | Postes par priorité contractuelle | **BLOQUÉ** — « Hier nicht verfügbar. » | `postenNachPrioritaet` (v2/modell/auftrag.js) : pas de voie hors V2 |
| 7.8 | Bett, Material, Fahrzeug je Schicht, double retrait | **FAISABLE** | les verdicts de `echt.lauf`, lus par `MONTAGE_LESER.quartiere` (hôte inscrit innenMotor.jsx) ; mots du double retrait recopiés des moteurs, égalité tenue par le banc |

Banc `quartiere-team-1221` : les tests §7.6 et de la carte sont remplacés par le contrat BLOQUÉ (assertions strictes) ; + un test « aucun import de src/modules/v2 » (calcul, vue, porte, montageAnsichten) et « innenMotor garde ses 4 cibles V2 ». Captures après correctif : `captures-planspiel-quartiere-team-1221/fix-*.jpg`.
