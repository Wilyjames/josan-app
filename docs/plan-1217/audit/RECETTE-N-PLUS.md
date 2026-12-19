# RECETTE-N-PLUS — recette visuelle de la pose n enrichie du compte 2 (lot interne I54, COORDINATION 2)

19.12.2026. Fenêtre C2-RECETTE-N-PLUS. Branche `reprise/c2-recette-n-plus-1219`. Elle part de `reprise/c2-essai-n-plus-1219` @ `d0fb2150d5`.
Elle ne contient que ce rapport et ses captures (`recette-n-plus/`, 31 PNG, 64 couleurs, deviceScaleFactor 1).
Aucun fichier de paie n'a été ouvert. Aucun épinglé n'a été touché. Rien n'a tourné en prod ni en staging : la scène est le build
du banc (rolldown dans Chromium), toute requête réseau est coupée et comptée comme défaut, et aucune clé read_from n'est posée.

## Ce qui a été testé

**Arbre** : la pose n enrichie, c'est-à-dire ESSAI-N-PLUS ①→⑧ (integration, rouges-base, recette-an, pilot-p3, 168-appelant,
kontinuitaet-experte, zugang-c1, rouges-pose-n). F55 (r10-503600-n) n'y est pas : elle n'était pas poussée au moment de l'essai.

**Ordre d'allumage** : `docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`, absent de l'essai ; lu sur `reprise/c2-allumage-pose-n-1219`
@ `4131c4860a`. 47 clés.

**Écrans** : les 7 hôtes V2 du banc C2-RECETTE-POSE-N (Lage, Terrain · Leitung, Wochenplan, Vergleich, Krise, Pilot, Terrain · MA).

**Profils** :

| Profil demandé | `drole` |
|---|---|
| Geschäftsführer | `chefin` |
| Disposition | `einsatzleiter` |
| Bürokraft | `verwaltung` |
| Mitarbeiter | `mitarbeiter` |

« Bürokraft/Disponent » n'a pas de `drole` unique : les deux lectures ont été jouées.

**Largeurs** : 390 (téléphone, tactile) et 1440 (bureau). Contrôles en clair ; le banc d'origine joue en plus le sombre.

### A. Recette d'origine
`c2-recette-pose-n-1219-chromium.test.jsx` (de `reprise/c2-recette-pose-n-1219` @ `becdfdeb28`), posé dans l'arbre sans commit.

| Lancement | Résultat | Lecture |
|---|---|---|
| TZ=UTC | 25/26 | seul rouge : « constat R1 encore présent ». **R1 est corrigé** (fusion ③ recette-an : « (Berliner Zeit) ») |
| TZ=Europe/Berlin | 25/26 | idem |
| C2_ROUGE=1, UTC | 19/26 | Lage ×3 profils = R2, Vergleich ×3 profils = R3, plus la ligne R1 corrigée. Rien d'autre. |

→ Pour C2-ESSAI-N-PLUS / B : retirer la ligne R1 de `BEKANNT` dans ce banc quand il entrera dans la pose.

### B. Nouveau banc : les deux passes demandées
Source : `recette-n-plus/banc-c2-recette-n-plus-1219.jsx.txt`. Pour le rejouer, le copier en
`src/modules/v2/ansicht/__tests__/c2-recette-n-plus-1219-chromium.test.jsx`.

- **Passe 1 « AUS »** : carte vide.
- **Passe 2 « ORDRE »** : un socle, puis les 47 clés allumées **une par une**, avec une mesure après chaque clé (48 étapes × 7 hôtes
  × 4 profils × 2 largeurs = 2 688 rendus). Chaque défaut est rattaché à la première étape où il apparaît.
  - Le socle : les prérequis de la colonne « Prérequis », les clés d'écran des listes d'avant et la pose m. Il exclut les clés
    « Ne PAS allumer » (`v2_modell_1218`, `v2_ergebnis_1218`), EN ATTENTE (`v2_zwilling_echt_1218`, `v2_krise_voll_1218`) et
    « Pas à poser », ainsi que le pont. Un test du banc le vérifie.
- **Contrôles** : ceux du banc d'origine, plus 4 nouveaux.
  - Ceux d'origine : undefined/NaN, 0 sans dénominateur, ville, motif d'absence, montant de paie, français, anglais, autre
    personne vue par un MA, zone de direction pour un MA, 0 dans un élément `data-gemessen/gelesen="nein"`, erreurs console,
    réseau.
  - Ajoutés : « h » au lieu de « Std. », texte coupé (ellipse, overflow caché, line-clamp), date AAAA-MM-JJ, et bouton mort.
    Un bouton mort est un bouton actif, autre qu'une bascule déjà sélectionnée, dont le clic ne change ni le DOM, ni le réseau, ni
    un rappel de la scène.

| Lancement | Résultat |
|---|---|
| TZ=UTC | 53/53 (captures sautées) |
| TZ=Europe/Berlin, avec captures | 54/54, mêmes constats qu'en UTC (comparaison des clés de constats : identiques) |
| Étapes 0 et 47 après ajout du contrôle de date, UTC et Berlin | EXIT 0 |

Le banc **relève** les constats sans les faire échouer : c'est un banc d'inventaire. Le banc d'origine, lui, échoue sur tout
constat non déclaré.

## Constats, écran par écran

**Passe AUS** : 0 constat sur 56 rendus. Aucun hôte V2 ne se monte sans clé : c'est l'app d'avant (capture `aus-lage-chefin-390.png`).

**Passe ORDRE, étape 47** :

| # | Écran | Profils / largeurs | Constat | Première étape | Origine |
|---|---|---|---|---|---|
| R2 | Lage (et Terrain · Leitung, même hôte) | 4 profils, 390 et 1440 | « Ausführung nicht gemessen · **Nachweise 0 Std.** · Freigabe nicht gelesen » : 0 sans dénominateur ni « nicht gemessen » ; la Kette de la même carte marque ce maillon comme mesuré | 0 (socle) | **compte 1**, QUELLEN L1 `8cb263ddd4` / `afb3b1e699` (`concept:v2_lage_kopf_details_1218`, pose m) |
| N1 | Lage, Terrain · Leitung | 4 profils, 390 et 1440 | « Stand: **2026-12-19** » : date AAAA-MM-JJ dans l'interface allemande (maquette : TT.MM.JJJJ) | 0 (socle) | **compte 1**, V2-TERRAIN LOT 3 `80e7c451c1` (`concept:v2_ecran_lage_voll_1218`) |
| R3 | Vergleich | 3 profils, 390 | deux tableaux plus larges que l'écran (416 et 357 de large) ; ils défilent dans `.v2e-scroll`, donc rien ne déborde de la page, mais la colonne de droite est cachée sans indice | pose m (banc d'origine) | **compte 1**, QUELLEN K4 `9b206245ab` (`concept:v2_vergleich_tranche_1218`) |

**Aucune des 47 clés c2 n'apporte de constat** : aucun défaut n'apparaît après l'étape 0.

| Contrôle | Résultat sur tous les écrans × 4 profils × 2 largeurs × 48 étapes |
|---|---|
| montant de paie | 0 |
| motif d'absence | 0 |
| ville | 0 |
| un MA voit une autre personne (E-*, V-*, H-*, MA-A/B/X) | 0 (Terrain · MA et Pilot ; le MA ne voit que « MA-T », lui-même) |
| zone de direction (Strategie, Nutzen, Pilot je Profil) montée pour un MA | 0 |
| « h » au lieu de « Std. » | 0 |
| texte coupé | 0 |
| débordement de page à 390 | 0 (hors R3, qui défile dans son cadre) |
| undefined / NaN / français / anglais / erreur console / réseau | 0 |

**Pilot** : il se tait pour einsatzleiter, verwaltung et mitarbeiter (aucune ancre c2, aucune erreur). C'est attendu : la
population du pilote est GF et Administrator (`pilotHost.jsx`, n° 38 et 46 de l'ordre).

**Boutons** : 40 au plus par écran, profil et largeur 390, à l'étape 47.
- Un premier passage en signalait beaucoup comme morts. Ce n'étaient pas des défauts :
  - les rappels de la scène (`onGehZu`, `onTab`, `onChat`) : désormais enregistrés ;
  - des bascules déjà sélectionnées (`aria-pressed="true"` : Prognose, Unternehmen, Liste, Jetzt, 30 Tage, Fuhrpark gelesen,
    Reserve vor Kosten).
- Il reste un seul candidat, « **Erneut prüfen** » (Terrain · MA, 4 profils). Le source montre qu'il n'est **pas mort** : il
  appelle `b0.refresh(); b1.refresh()` (`ansicht/terrain/V2TerrainMa.jsx:117`). Sans réseau, la relecture ne change rien à l'écran.
  Remarque UX, pas un défaut : aucun retour « wird geprüft… » pendant la relecture.

Vérifié aussi à l'œil sur les captures, sans constat :
- Vergleich : « Mehr Dienst möglich 0 Std. » pour Einstellung et Langzeitmiete est un résultat calculé (« Verfügbar ab » est
  après la fin du Zeitraum, le 18.01.2027).
- Lage : « Überfällige · 0 » est lu (`offen.gelesen`, « davon fällig: 100 % »).
- Krise : « Rechte nicht gelesen », « Nachweis aus echten Daten: nicht gelesen », « Fristen und Fragilität · nicht gelesen ».

## Correctifs

**Aucun constat ne vient du compte 2.** Il n'y a donc aucun correctif c2 à pousser, et aucune branche d'origine n'a été modifiée.

## BESOIN COMPTE 1

- **R2** : `src/modules/v2/ansicht/lagekopf/modell.js:33` (`folgeText` : rend `g.wert` « 0 Std. » tel quel), affiché par
  `lagekopf/LageKopfDetails.jsx:17`. Dire « Nachweise nicht gemessen », ou porter le dénominateur comme la Kette.
  Clé `concept:v2_lage_kopf_details_1218`.
- **N1** : `src/modules/v2/ansicht/lage/V2LageVoll.jsx:56` (`{tt("Stand")}: {q.stand}`), où `q.stand` vaut `l.kopf.datum` brut
  (`:153`). À formater en TT.MM.JJJJ. Clé `concept:v2_ecran_lage_voll_1218`.
- **R3** : `src/modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx:20` et `:30` (tableaux de 416 et 357 de large à 390).
  Clé `concept:v2_vergleich_tranche_1218`.

## Captures (`recette-n-plus/`, 31)

`aus-*` : passe AUS. `an-*` : étape 47 (socle et 47 clés). Le nom donne `<passe>-<hôte>-<profil>-<largeur>[-dunkel]`.
- chefin à 390 et 1440 pour les 7 hôtes ;
- mitarbeiter à 390 pour les 7 hôtes ;
- verwaltung à 390 pour Lage, Wochenplan, Vergleich et Krise ;
- einsatzleiter à 390 pour Vergleich et Pilot ;
- sombre à 390 pour Lage, Vergleich et Krise ;
- une seule capture AUS : les autres étaient identiques, une page vide.

Aucune capture ne montre de montant de paie, de motif d'absence ou de ville : contrôle automatique à 0, plus relecture à l'œil
de Krise, Terrain · MA, Vergleich et Lage. Rien n'a été flouté ni retiré pour ces raisons.
