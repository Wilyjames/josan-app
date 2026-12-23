# Ordre du Chef, 18:59 : le Leitwerk du Quality Manager (QM)

> « Le Quality Manager doit avoir dans le Planspiel tout ce qui lui est nécessaire pour pouvoir s'arranger à ce que tout soit fait normalement. »
> « Son Planspiel doit être optimisé pour qu'il puisse faire son travail facilement. »

Pour le compte 4 (ordre 164 : rien de neuf dans le compte 2). Je propose une fenêtre à elle seule (« QM »), qui touche l'app et la page. Base : `reprise/c2-h98-1223` @ ddf6e4d22f1 et `seite/` du bus.

## Ce qu'il voit aujourd'hui (production, 19:00, regardé à 360 × 780, profil QM)
- Titre cassé pendant la lecture : « Was auf dich wartet, ist wird gelesen ».
- « Zuerst bei dir » : **une seule ligne**, « Neue Meldung 2 », et c'est un document à signer du LN-Management, pas un sujet de qualité.
- « Meldungen zu prüfen 2 · 0 Maßnahmen laufen », « Nachweise zu klären 14 », « Baustellen heute 5 », puis des nombres qui ne sont pas son travail (Fahrzeuge unterwegs, Schichten ohne Fahrt).
- Le bâtiment QM est vide.

## Pourquoi c'est vide, alors que tout n'est pas en ordre
Le bâtiment est construit sur les Abweichungen **saisies à la main**, et personne n'en a saisi : `state:nichtkonformitaeten` est vide, aucune Auditmappe, aucune Schulung, aucun article PSA (seulement 19 Kontrollen).
Pendant ce temps, le Zwilling a déjà ouvert **≈ 165 cas dont le QM est responsable** (`zwilling_fakten`, `offen`, `inhaber` contient `qm`) et la ville ne les lui montre pas :

| Règle | Ouverts | Échus |
|---|---|---|
| rechnung_fehlt | 60 | 43 |
| pflicht_vor_einsatz (Nachweis manque avant une Schicht) | 15 | 11 |
| ln_ruecklauf_zu_pruefen | 14 | 0 |
| traeger_ohne_recht | 11 | 0 |
| frist_droht | 9 | 8 |
| dokument_auffaelligkeit | 8 | 0 |
| fahrzeug_tuev_laeuft_ab | 7 | 1 |
| stunden_ohne_lv, fahrzeug_bedarf | 5 et 5 | 0 et 5 |
| material_nicht_bereit, ln_zeitbefund_offen | 4 et 3 | 4 et 3 |
| nachweis_laeuft_ab, ma_nicht_planbar, beleg_fehlt, abwesenheit_offen, schicht_unbestaetigt, kraftstoff_offen | 1 chacun | |
| *ln_fehlt (47 ouverts, 46 échus) : le QM n'est responsable que d'un seul* | | |

**Donc : son travail se calcule à partir de ce que l'app sait déjà. La saisie à la main vient en plus, elle n'est pas la condition.**

## Ce qu'il doit avoir. Une question en tête : « Läuft alles so, wie es soll? »
Une réponse en une phrase (« Nein: 3 Schichten morgen dürfen so nicht starten »), puis sept parties. Chaque nombre ouvre sa liste ; chaque ligne dit **quoi, où, depuis quand, qui doit agir, jusqu'à quand, ce qui arrive sinon**, avec UN bouton principal.

| # | Partie (allemand, telle quelle) | Contenu réel | Source dans l'app | Geste principal |
|---|---|---|---|---|
| 1 | **Zuerst: Sicherheit** | qui, sur quelle Schicht d'aujourd'hui, de demain et de la semaine, n'a pas ce qu'il faut : Nachweis, Einweisung, PSA, Führerschein, TÜV, Ruhezeit | pflicht_vor_einsatz, ma_nicht_planbar, einweisung_fehlt, fahrzeug_tuev, zwilling_fakten + Plan | « Einsatzleitung informieren », « Ersatz ansehen » |
| 2 | **Wo wird vom Ablauf abgewichen?** | pour chacun des Abläufe : combien de fois comme prévu, en retard, pas sauté, bloqué ; à quel pas et chez quel profil ; la semaine d'avant à côté ; les cinq points faibles d'abord | zwilling_auftraege, Ketten, Ablaufkatalog, zwilling_messung | « Bei … nachfassen », « Ablauf ansehen » |
| 3 | **Abweichungen und Maßnahmen** | le chemin Festgestellt → Bewertet → Maßnahme → Wirkung → Geschlossen, les Maßnahmen échues, **les répétitions** (« dritte gleiche Abweichung in 30 Tagen auf dieser Baustelle ») | state:nichtkonformitaeten + faits | **« Als Abweichung festhalten »** sur n'importe quelle ligne, Schicht, Baustelle, véhicule ou LN de la ville : la feuille de l'app s'ouvre déjà remplie |
| 4 | **Kontrollen auf der Baustelle** | quelle Baustelle n'a pas été contrôlée et depuis combien de jours, la prochaine proposée (risque, distance, équipe neuve), les résultats | einsatz_kontrollen, state:elkontrolle | « Kontrolle planen », et au téléphone « Kontrolle jetzt machen » : Checkliste, photo, écart, fini |
| 5 | **Nachweise und Dokumente** | échus, 30/60/90 jours, manquants, non vérifiés ; LN sans signature, retours à vérifier ; Vorlagen qui attendent sa Freigabe ; fausses pièces du Dokumentregister | ma_nachweise, dokument_auffaelligkeit, ln_* , qm_freigabe | « Prüfen », « Freigeben », « Anfordern » |
| 6 | **Audit bereit?** | pour une Baustelle ou une période : quelles preuves sont là, lesquelles manquent, en liste ; tirage d'une Probe | auditmappe, audit-probe | « Audit-Mappe vorbereiten », « Probe ziehen » |
| 7 | **Diese Woche in Zahlen** (für die Geschäftsführung) | écarts ouverts, fermés, jours moyens jusqu'à la fermeture, répétitions, heures non facturables à cause d'une preuve manquante | mêmes sources | « Wochenbericht erstellen » |

Arbeitsunfälle : date, Baustelle et pas encore dû (la Meldefrist de trois jours), jamais la personne ni la blessure.

## La ville pour lui
- Les bâtiments et les Baustellen prennent la couleur de la conformité : vert = comme prévu (lu en entier), jaune = en retard, rouge = sécurité. Gris = « nicht gelesen », jamais vert par défaut.
- Un écart se voit partir de l'endroit où il naît, passer au bâtiment QM, aller chez celui qui agit, revenir pour le contrôle de l'effet.
- Verlauf : filtre « Nur Abweichungen ». Vorschau : ce qui échoit dans 7, 30 et 90 jours (Nachweise, TÜV, Kontrollen).
- Les neuf moteurs dans ses mots : but « alle Leistungsnachweise in 48 Stunden », conséquences d'un Nachweis échu, meilleure tournée de Kontrollen, l'unique personne avec un Schein qui manque, prévision des échéances, coût d'une preuve manquante, « was hat beim letzten Mal geholfen », et l'Autopilot qui rappelle et prépare l'Abweichung (une personne dit Ja).

## Facile
Deux touchers entre l'ouverture et le geste. Au téléphone d'abord : il est sur les Baustellen. Première liste visible en moins de trois secondes. Les nombres de l'entreprise qui ne sont pas son travail passent derrière « Mehr vom Betrieb ».

## Droits (tranché, délégation du Chef)
Il garde ses gestes de l'app (Abweichung, Maßnahme, Wirksamkeit, Abschluss, Kontrolle, QM-Freigabe, Audit-Mappe, Nachfassen) **depuis la ville aussi** ; « nur ansehen » du Leitwerk ne doit pas les cacher. `planspiel.simulieren` : oui pour qm par défaut (il essaie, il n'enregistre rien ; l'Administrator peut le retirer dans la Freigabe). Einstellen, Soll, Abläufe et moteurs : Administrator, comme pour les autres. Paie d'une personne, pièces médicales, motifs : fermés comme aujourd'hui.

## Aussi, dans l'app
« QM-Übersicht » (`src/modules/audit/qmLage.js`, six Räume) et « Mein digitaler Zwilling » du QM montrent **les mêmes cas, les mêmes nombres, le même ordre**. ABNAHME-3 a déjà vu « Pflichten » 2 chez le QM et 56 chez la Direction : même famille. Un seul calcul pour les trois écrans.

## Fini quand
1. Les ≈ 165 cas du tableau sont chez lui, rangés, avec les mêmes nombres dans la ville, la QM-Übersicht et Mein digitaler Zwilling.
2. Sept parties, aucune vide sans une phrase qui dit pourquoi et ce qu'il peut faire (« Noch keine Kontrolle geplant. Erste Kontrolle planen »).
3. « Als Abweichung festhalten » marche depuis une Schicht, une Baustelle, un véhicule, un LN : joué avec données inventées, rien d'écrit sans son Ja.
4. Joué à 360 × 780 et 1440 × 900, compte QM, processeur ralenti quatre fois.
Lot 1 (le plus vite) : le titre réparé, la question, les parties 1, 2, 3 et 5 avec les cas existants. Lot 2 : 4, 6, 7, les couleurs de la ville. Je pose chaque lot dès qu'il est vert.
