# AUTO-SYSTÈME 1214 · tout le système tourne seul, von allein, sauf la paie

Ordre de la propriétaire, 14.12.2026 ~07:10 (Berlin), écrit à Z1 :
« Ne te crispe pas juste aux Abläufe… tout le système, tout entier, doit laufen automatiquement. »
Message précédent (07:04) : « tout doit laufe automatiquement partout. Sauf peut-être la paye… Von allein. »

Les RÈGLES COMMUNES sont celles de `travail/Z1/AUTO-1214.md` (section « Règles »). Elles valent pour chaque fenêtre, mot pour mot. Seule la plage de migrations change, voir ci-dessous.

## Le principe (pour chaque domaine)
1. INVENTAIRE : dans ton domaine, liste chaque endroit où le système attend un humain alors qu'il pourrait agir seul : bouton « Vorschlag übernehmen », « Senden », « Bestätigen », « Erinnern », assistant qui propose sans faire, rappel manuel, Frist qui expire sans suite, statut à recopier à la main, tâche créée mais jamais assignée, cloche qui demande un clic. Sources : le code (src/modules/<domaine>, les assistants), docs/ZWILLING-1213/SMART-INVENTAR-1213.md, KONZEPT §6 et §7, et KATALOG-1213.json (art = aktion).
2. AUTOMATISER : chaque élément de cet inventaire qui ne touche pas la paie devient automatique, sous la clé de ton domaine. Le système le fait au bon moment, laisse une trace « automatisch » au Verlauf avec la raison, et prévient le bon PROFIL (jamais les 17 Funktionen, jamais tout le monde, plafonds de cloches respectés).
   - Ce qui est irréversible ou part chez un client : automatique après un délai d'opposition (24 h, ou le délai existant du domaine), annulable pendant ce délai.
   - Ce qui est réversible : tout de suite.
   - S'il existe déjà un moteur (netz_motor, zwilling_autonomie_grenze, assistants du Zwilling), passe par lui. Ne crée pas un deuxième moteur.
3. RESTE HUMAIN, et seulement ceci :
   - tout ce qui calcule, modifie ou valide la paie (Lohn, Stundenzettel validés pour la paie, Abwesenheiten côté paie) ;
   - ce que la loi réserve à une personne (signature, ArbZG interdite à franchir) ;
   - les choix eig=true du catalogue, sauf avis contraire de Z1.
   Chacun de ces cas va à UN profil précis, jamais en masse.
4. ÉCRAN : la carte du domaine dit « Heute automatisch erledigt: n » et ne montre en « wartet auf dich » que le vrai humain. Style premium de la maison, textes en allemand, « Std. ».
5. Clé : `autopilot:<domaine>_1214`. Le serveur ne l'exécute que si `zwilling:autopilot_1214` (clé maîtresse, posée par AUTO) est aussi « an ». Les deux AUS = l'app d'aujourd'hui, bit pour bit.

## Domaines, fenêtres, branches, plages de migrations
| fenêtre | domaine | branche | migrations |
|---|---|---|---|
| AUTO | Abläufe & Netz, autonomie du Zwilling (§14), clé maîtresse, Cockpit/Leitstand | z1/autopilot-1214 | 20261214120000–129999 |
| AUTO-PLAN | Planung, Einsatzsteuerung, Wochenplan, Planungsassistent, Bestätigungen, Tausch, Ersatz bei Ausfall | z1/auto-plan-1214 | 20261214130000–139999 |
| AUTO-TERRAIN | Mitarbeiter-App, Zeiterfassung côté terrain (sans validation de paie), Anfragen, Dokumente des MA | z1/auto-terrain-1214 | 20261214140000–149999 |
| AUTO-LN | LN & Projekte : Leistungsnachweise, LN-Postfach, Abrufe, Nachträge, LV-Tracker, Projektdokumentation (lecture seule de DOK) | z1/auto-ln-1214 | 20261214150000–159999 |
| AUTO-GELD | Geld hors paie : Rechnungen, Auslagen-Belege (pas leur paiement en paie), Kraftstoff-Anfragen, Tankbelege, Mahnungen | z1/auto-geld-1214 | 20261214160000–169999 |
| AUTO-RES | Ressourcen : Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, PSA | z1/auto-res-1214 | 20261214170000–179999 |
| AUTO-VERW | Verwaltung & Konformität : Nachweise/Qualifikationen, Fristen, Dokumente, QM, Audit, Datenschutz (sans clé interdite) | z1/auto-verw-1214 | 20261214180000–189999 |
| AUTO-KOMM | Kommunikation & Smart : Glocken, Chat, Tagesbericht (rappels, Übergabe, Vertretung), Koordination | z1/auto-komm-1214 | 20261214190000–199999 |

Chaque fenêtre ne touche QUE son domaine. Un fichier partagé (vertretung-pglite.test.js, ETAT-CIBLE.json, manifest m02) : ajoute seulement tes lignes. FUSION assemble.

## Rendu à Z1 (send_message, session "@parent")
- Premier lot en ~60 min : l'inventaire du domaine (tableau : endroit, ce qui attend, devient automatique / reste humain et pourquoi), et les 3 à 5 automatismes les plus utiles, codés et verts en UTC et à Berlin, avec le sha.
- Puis le reste, par lots, toujours avec sha et bancs.
- Tu ne déploies pas, tu ne poses rien, tu n'allumes rien.
