# Inventaire Z1-MEIN (lu dans le code de c8df5beecde ; rien n'a encore été regardé dans l'app montée)

| Écran | Code | Qui | Aujourd'hui | État |
|---|---|---|---|---|
| Page « Mein digitaler Zwilling » | `tagesbericht/components/MeinZwilling.jsx` | bureau | quatre rendus possibles selon les clés : Fokus, D1, Premium, premier rendu | MANQUE : les trois parties |
| Autour de la page | `tagesbericht/index.js:19` | bureau | quatre enveloppes : Planspiel, liste commune, « Heute zuerst », bloc V2 | à remplacer sous la clé, sans rien supprimer |
| Les étapes de la personne | `premium/MeinZwillingD1.jsx` | bureau | quatre chiffres, puis étapes, ordres, signaux, suppléance | à passer au deuxième niveau |
| Ordres du Zwilling | `zwillingRegler/vernetzung/ZwillingAuftraege.jsx` | bureau | une ligne par ordre, 200 au plus, le compte dit 200 quand il y en a plus | MANQUE : groupes (calcul écrit, écran non) |
| Fait par le Zwilling, « Rückgängig » | même fichier | bureau | mêlé aux ordres ouverts, sans limite de jour | MANQUE : la partie du jour, par personne |
| Carte dans Heute | `maHeute/components/MeinZwillingPlatz.jsx` | Mitarbeiter | dit que le bureau gère les fonctions ; retirée si `ma:zwilling_einfach_1213` est allumée | MANQUE |
| Page du Mitarbeiter | `zwillingMa/ZwillingMaAnsicht.jsx`, `beiDir1222.js` | Mitarbeiter | une prochaine action, puis la liste ; ni conséquence, ni « pourquoi toi » | EN PARTIE |

**À ne pas casser :** ouvrir la page lance aujourd'hui les ordres arrivés à échéance (`ZwillingAuftraege.jsx`, à l'ouverture). `laufTakt1221.js` fait le même passage toutes les 5 minutes au plus, seulement si `planspiel:ablaeufe_takt_1221` est allumée. Si le nouvel écran ne monte plus la carte et que cette clé est éteinte, ces ordres ne partent plus.
