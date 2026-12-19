# VERDICTS DES CLÉS — V2-RACCORD (19.12, ordre COORD 02:35Z « toutes les clés allumées avec vérification préalable du CSS »)

Base : prod c9992ec3b3 (reprise/pose-1219-wenn). Périmètre : LIVRAISON-COMPLETE §B, moins planspiel:*, innen:*, concept:v2_*, et moins les
exclues d'office (autopilot:*, autopilot_terrain_1214:meldung_gf, clés de banc, clés verrouillées tagesbericht:datenschutz /
aufbewahrung_loeschen / netz:testmodus_1201 / netz:qe_saisie_1202, fix:ma_suche_ersatz_1218, perf:lauf_worker_1218, perf:tout_neuf) → **40 entrées**.

Méthode : chaque entrée cherchée dans le code de prod (hors bancs, hors fichiers de paie) ; seule une valeur de la carte
`app_config.read_from` lue par `schalterAn` / la mémoire `v2:schalter_gemerkt` est une clé qu'on peut allumer. Une entrée qui
n'est qu'un nom de stockage de l'appareil, un nom d'événement, un élément de délai ou une donnée de banc n'est PAS une clé :
écrire `"an"` dans read_from ne changerait rien → NON (pas une clé), rien à allumer.
Rendu : banc `src/__tests__/raccord-verdicts-1219/verdicts-cles-1219-browser.test.js` (branche reprise/raccord-verdicts-cles-1219),
Chromium + vraie feuille (`css` de styles.js), aucun réseau, données inventées ; 360/390/414/1280 × clair/sombre ; AN contre AUS :
défilement horizontal, texte tronqué, chevauchement de textes visibles, contraste < 4,5, cibles < 2,75rem, erreurs de page —
AN pire que AUS sur aucun point, et ce que la clé ajoute passe seul. Captures : scratchpad V2-RACCORD `captures-cles/` (hors git).

| clé | verdict | raison / preuve |
|---|---|---|
| fix:planungspanel_1218 | **ALLUMER** | PlanungsPanel (bureau). 5 profils (chefin, master, teamleiter, einsatzleiter, verwaltung) × 4 largeurs × clair/sombre : AN = AUS sur tous les points ; la ligne « Angehalten: 1 / 3 übernommen. Nicht eingetragen: … 150 SA → Person B … » (classe existante `pa2-leer`) contraste ≥ 4,5, ni débord ni troncature, 0 défilement horizontal, 0 erreur de page. Bancs UTC + Berlin verts. Le MA ne voit pas ce panneau. |
| fix:zeit_berlin_ma_1218 | **ALLUMER** | Heute du MA (vor / laeuft / frei) × 4 largeurs × clair/sombre : appareil à l'heure de Berlin → AN = AUS **mot pour mot** ; appareil à New York → seule l'heure change (heure de Berlin), aucun défaut nouveau. MA : « Du », aucun Planspiel ; aucun montant/motif/ville ajouté par la clé (le texte est celui d'hier). 0 erreur de page. Lecture seule, aucune écriture. |
| netz:app_config_wache | **ALLUMER** | Aucun écran : garde réseau. Sans session, `app_config` reçoit le 401 local au lieu d'un GET refusé par le serveur (42501, err24). Le serveur refusait déjà ces requêtes : personne ne perd rien. Effet sur un appareil seulement après sa prochaine lecture connectée de la carte (mémoire `v2:schalter_gemerkt`). Banc t44-appconfig. |
| v2:lohn_seg | NON | Paie (fiche lohn-segment-merken) — hors de mon périmètre, fichiers de paie non lus. |
| zwilling:material_klassement_1213 | NON | Clé retirée : plus lue (vorschlagEffekt.js lit `zwilling:q3_konzept_1213`, déjà AN en prod). |
| netz:erinnerung, netz:vertretung, netz:leitung, netz:gf | NON (pas une clé) | Éléments de délai de relance (`fristenWirken.js` `element`), pas des interrupteurs. |
| netz:0, netz:1, netz:a1, netz:x, netz:z, netz:unbekannt | NON (pas une clé) | Données de banc seulement (aucune lecture hors __tests__/fixtures). |
| tagesbericht:heute, tagesbericht:irgendwas, tagesbericht:p1, tagesbericht:p2 | NON (pas une clé) | Données de banc seulement. |
| tagesbericht:ansicht, tagesbericht:schrift, tagesbericht:schriftgroesse | NON (pas une clé) | Préférences de l'appareil (localStorage : vue, police, taille du lecteur). |
| v2:befund_glocke_ohne_betrag | NON (pas une clé) | localStorage de l'appareil (« 1 »), réglage de la propriétaire ; non lu dans read_from. |
| v2:boot_auto_neu_laden | NON (pas une clé) | Mémoire de l'appareil de `boot_auto_neu_laden` (déjà AN en prod). |
| v2:ma_schlank | NON (pas une clé) | Surcharge localStorage sur le seul hôte staging ; la prod décide par l'hôte (déjà AN). |
| v2:outbox_idb | NON (pas une clé) | localStorage de l'appareil (« 1 ») ; change où vit la file des saisies hors ligne — pas une clé de carte. |
| v2:read_from, v2:read_from_lokal, v2:write_to | NON (pas une clé) | Surcharges locales de recette (lecture/écriture) ; `v2:read_from` est même effacée au démarrage. Jamais à poser. |
| v2:schalter_gemerkt | NON (pas une clé) | Nom de la mémoire des interrupteurs de l'appareil. |
| v2:schreib_quittung | NON (pas une clé) | Surcharge localStorage ; la clé de la carte est `schreib_quittung` (hors liste §B). |
| v2:s1, v2fall:1 | NON (pas une clé) | Banc / préfixe d'identifiant (warum/modell.js). |
| zwilling:netz_reiter, zwilling:projekt_vorlage, zwilling:sim_absicht | NON (pas une clé) | Tiroirs sessionStorage / nom d'événement, lus une fois. |
| zwilling:q1_regelschleife | NON (pas une clé) | localStorage de la boucle Q1 (état, pas interrupteur). |
| zwilling:neuer_auftrag, zwilling:q2_konzept_1213x | NON (pas une clé) | Données de banc seulement. |
| zwilling_zeile_profile:157 | NON (pas une clé) | Identifiant de ligne du catalogue Planspiel (planspiel.gen.js). |

Résultats (UTC et Europe/Berlin, un fichier à la fois) : banc de rendu verdicts-cles-1219-browser 16/16 et 16/16
(reprise/raccord-verdicts-cles-1219 @95265d8b45, 128 captures) ; bancs propres des clés sur c9992ec3b3 : planungspanel-1218 17/17,
zeit-berlin-ma 23/23, t44 app-config-ohne-sitzung 8/8.

Bilan : **3 ALLUMER** (fix:planungspanel_1218, fix:zeit_berlin_ma_1218, netz:app_config_wache), **0 CORRIGER**, 2 NON (paie,
clé retirée), 35 entrées qui ne sont pas des clés (à retirer du relevé §B, rien à allumer).
