# B5.4 — Lohn : les vrais clics (A5-MITTEILUNGEN, 24.12.2026)

App montée, vrai menu, vraie base d'essai, personnes et montants inventés. Aucun push, aucun mail, aucune mise en ligne.
Chaque geste a été joué deux fois : les sept clés `lohn:…_1223` éteintes (« avant »), puis allumées (« après »), au banc seulement.

| Geste | Avant (clés éteintes) | Après (clés allumées) | Verdict |
|---|---|---|---|
| Vorschuss : demandé au téléphone, accordé par la Geschäftsführung, retiré par le Lohn. Décembre déjà validé, janvier ne porte que 144 € | 450 € retirés de janvier (paie négative) | 144 € retirés en janvier, 306 € repris en février, dit à l'écran | juste |
| Sammel-PDF | 25 pages | 25 pages, le total de chaque page est celui de l'écran | juste |
| Une personne part, deux jours de Krank dans son dernier mois | les deux jours ne sont plus payés (1.792 €) | ils restent payés (2.048 €) ; pas le Feiertag d'après la sortie | juste |
| DATEV, Krank à cheval sur les quatre premières semaines | 24 h pour 128 € | 8 h pour 128 € ; la somme du fichier est celle de l'écran | juste |
| Excel, CSV, Gesamt | — | mêmes lignes et même somme que l'écran | juste |

Refus vérifiés : DATEV ne sort pas tant qu'un numéro de personnel manque, et mène à l'écran où le saisir ; une personne sans pièce valable reste fermée.

## Deux défauts trouvés et réparés (sans clé), branche c4/lohn-rouges-1223
1. **« Lohn freigeben » partait trop tôt.** Pendant que les absences se lisaient encore, le bouton était actif et proposait 128 € au lieu de 640 €. Le montant libéré ne correspondait alors plus, et la personne recevait quand même sa cloche. Maintenant le geste attend et le dit. Même porte pour « Alle prüfbaren freigeben », PDF, Excel, CSV, DATEV et Gesamt.
2. **Le PDF du mois coupait les mots** (« Einsätz-e », « Aufstockun-g », des noms). Il sort maintenant en largeur.

## À savoir
- Une personne partie qui n'a jamais eu un seul Einsatz n'a plus de ligne, clés éteintes ou allumées : c'est écrit ainsi dans la fiche de la clé.
- La clé `lohn:nach_austritt_unbezahlt_1223` ne se joue pas au clic pour le chantier : l'écran n'a pas de champ « Austritt » pour lui, seulement « Entfernen ».
- La bibliothèque Excel du banc n'est pas celle de la production : le contenu est vérifié, pas l'aspect chez le Steuerberater.
- Quand une lecture tombe en panne, l'écran fermait l'export mais laissait la Freigabe ouverte. Décidé par COORD4 le 24.12 et fait (9844c5790fa) : la Freigabe se ferme aussi, un bandeau nomme la source, garde les montants connus avec leur heure et propose « Noch einmal laden » (`freigabe-zu-bei-panne.jpg`).

Captures : `docs/plan-1217/compte4/captures/a5-b54-lohn-1224/`.

## À deux, réseau coupé, mois clos entre-temps (24.12, vrais clics, données inventées)

| Cas | Avant | Après |
|---|---|---|
| Deux personnes, « Alle prüfbaren » en même temps | 25 écrites une seule fois ; la deuxième lit « 0 Löhne freigegeben » | « 0 Löhne freigegeben · 25 inzwischen schon von jemand anderem freigegeben » |
| Le montant change pendant la question (640 → 256 €) | 640 écrit, « Lohn freigegeben », puis la ligne se rouvre sans un mot | rien d'écrit, « Inzwischen geändert: … 640,00 € → 256,00 € » |
| Serveur en panne pendant le Ja | « 25 Löhne freigegeben », lignes au vert, 0 au serveur | « wird gesendet », hors du DATEV, cloches après l'accord du serveur |
| Mois clos pendant l'attente | la Freigabe est refusée par le serveur, l'écran la montre au vert (déduit du code, pas rejoué avant la correction) | « nicht angenommen », aucune cloche |
| Mois clos pendant la question | refus clair (déjà juste) | inchangé |
| Freigabe reprise pendant la question DATEV | la ligne part dans le fichier | pas de fichier, la personne est nommée |
| Mois clos pendant la question DATEV | le fichier part sans la mention « geschlossen » | pas de fichier, la phrase le dit ; au second clic, le fichier porte « geschlossen » |

Non rejoué : une vraie coupure du téléphone (le banc garde la page servie) ; la panne est jouée par des réponses 503.
Captures : `zu-zweit-wird-gesendet.jpg`, `zu-zweit-nicht-angenommen.jpg`.

## Le serveur tombe à l'instant du « Ja » : les autres décisions (24.12, vrais clics, données inventées, réponses 503)

| Décision | Avant | Après |
|---|---|---|
| Urlaub genehmigen | « Antrag genehmigt », « 2 Urlaubstag(e) gezählt » ; rien au serveur | « Noch nicht beim Server: „Antrag genehmigt“. Es wird gesendet, sobald er wieder antwortet. » ; la carte porte « ⏳ noch nicht beim Server » |
| Vorschuss | « ✓ Antrag bearbeitet » et la petite fenêtre « Vorschuss genehmigt » | même phrase, même marque ; la petite fenêtre vient après l'accord du serveur |
| Rückgabe freigeben | une erreur à l'écran, carte inchangée, mais la décision partait quand même | même phrase, même marque ; la décision et sa ligne au Verlauf partent ensemble |
| Verlust buchen | non rejoué avant | même phrase |
| LN « Annehmen » | non rejoué avant | même phrase ; pas de marque sur la carte, elle quitte « Zu tun » |
| Rechnung « Bestätigen & RE setzen » | une erreur, la Rechnung partait quand même, la RE au plan jamais, la direction recevait la cloche | « Rechnung nicht zugeordnet — der Plan wurde nicht gespeichert », tout est repris, la cloche aussi |
| Rechnung « bezahlt » | non rejoué avant | même phrase, même marque |
| Plan « an alle senden » | « Plan gesendet, aber die Sendekopie wurde nicht gespeichert » | « Der Plan ist noch nicht gesendet, und die Sendekopie wurde nicht gespeichert » |

- **Mois clos pendant l'attente** : l'écran dit « Der Monat ist abgeschlossen », plus « keine Berechtigung ». Un vrai refus de droit garde son mot.
- **Verlauf** : sous « Lohn freigegeben » vient « Lohn-Freigabe vom Server nicht angenommen » avec la raison, une ligne par personne. Si elle passe plus tard : « Lohn-Freigabe jetzt beim Server ». Rien n'est effacé.
- **Où** : une seule règle pour tous les messages verts de l'app (`src/lib/ehrlicherToast1224.js`), la marque (`src/components/WartetAufNetz.jsx`, déjà là pour le téléphone), et le journal qui attend aussi quand le serveur est en panne (`src/lib/verlauf.js`). Aucune bande en ligne : ordre du propriétaire.
- **À savoir** : si beaucoup de documents s'écrivent en même temps au retour du serveur, l'acceptation d'un LN peut être retenue. La bande dit alors « jemand anderes hat diesen Eintrag geändert » et « Erneut versuchen » la fait passer. **Corrigé le même jour, voir plus bas.**

Captures : `ja-503-*.jpg`, `monat-zu-danach.jpg`.

## Une seule tête : la paie et les décisions (24.12, c4/h98-paie-alles-1224 @ f635f80735f)

| Cas, vrais clics, données inventées | Résultat |
|---|---|
| Panne au « Ja » pour 25 personnes, déconnexion, reconnexion | les 25 attendent encore ; au retour du serveur : 25 Freigaben, 25 cloches, chacune une fois |
| Deux personnes en même temps | la Freigabe déjà au serveur reste (« 🔒 schon freigegeben von … »), les 24 autres partent, 25 cloches |
| Mois fermé pendant l'attente, puis rouvert | « ⚠ nicht angenommen » avec la raison ; après réouverture et « Erneut versuchen » : 25 Freigaben, 25 cloches |
| 300 mois inventés (1050 lignes), serveur là, en panne, à deux | mêmes montants au centime (banc) |

**LN « Annehmen » pendant une panne : repart seule.** Après une panne, la file renvoyait toute la liste des documents, une fiche après l'autre
(983 dans ce monde), et se gênait elle-même ; l'acceptation restait retenue. Maintenant seuls les documents touchés pendant la panne partent.
Si d'autres documents s'écrivent en même temps, la file relit et renvoie ; si cela ne se calme pas, elle recommence plus tard, sans geste.
Au clic : version 53 → 54, une seule écriture, l'acceptation est au serveur dès son retour. Un document changé par quelqu'un d'autre reste retenu.
Banc : `src/__tests__/k4/a5-annahme-geht-allein-1224-pglite.test.js` (rouge avant, vert après). Correction : `src/lib/storage.js`.

**Pas joué au clic** : « Freigabe des LN » (envoi pour signature), aucun document de ce type dans le monde d'essai.

## Une décision qui attend n'est plus remplacée par la suivante (24.12, c4/h98-paie-alles-1224 @ 8e4372f40db)

Perte trouvée au banc, plus ancienne que ce lot : un document décidé pendant la panne attendait ; le serveur revenait, ou quelqu'un changeait un
autre document, et la personne décidait un deuxième document avant que la file ne reparte. La première décision disparaissait sans un mot.

| Cas | Résultat |
|---|---|
| Deux LN acceptés dans la même panne, un autre document changé entre les deux (vrais clics) | les deux acceptations arrivent seules ; le document de l'autre reste |
| Deuxième décision au retour du serveur, avant la file (banc) | les deux arrivent |
| Document créé pendant la panne puis changé (banc) | une fois au serveur, dernier état |
| Suppression pendant la panne (banc) | l'erreur est dite, rien n'est mis en attente (comme avant) ; un document supprimé ne revient pas |
| Deux pannes, une partie arrivée entre les deux ; app fermée puis rouverte ; réponse du serveur perdue (banc) | chaque décision une fois, rien deux fois |
| Quelqu'un change LE MÊME document (banc) | sa version reste, la décision reste visible, les autres partent |

Règle : `src/lib/storage.js`, fin du fichier, seulement pour `state:dokumente`. Reste comme avant : si le serveur refuse une décision (droits),
une autre décision en attente va avec elle au Papierkorb ; elle y est visible et peut être reprise.

Captures : `zwei-ln-panne.jpg`, `zwei-ln-danach.jpg`.
