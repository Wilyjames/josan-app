# SRV3-GRUND : le fond du serveur

**La sauvegarde de chaque nuit ne contenait pas l'ancien magasin : LN, Projekte, Lohn, Stammdaten, Nachrichten. Après une panne, la restauration les laissait perdus. Corrigé et essayé pour de vrai, à poser.**

Branche `c4/app-srv-grund-1223` @ **fa81f529e76**, base 3ad4ba9ac80 (h96d). Rien n'est posé. Aucun écran ne change.

## À poser par COORD2, dans cet ordre
| Quoi | Ce qui change | À savoir |
|---|---|---|
| Migration **20261223650000** | La photo de nuit prend aussi `app_state`, les comptes, les droits et les réglages. Outil pour les remettre, fermé aux comptes de l'app | La première nuit copie tout le magasin (environ 71 Mo de texte en production, mesure du 12.11.) ; ensuite seulement ce qui a changé. Mêmes durées de garde : 7 jours et 2 mois |
| Migration **20261223651000** | `ma-fristen-glocken` : mêmes avis, 4 fois plus vite | N'agit que si les corps en place sont ceux attendus ; sinon elle avertit |
| Fonction Edge **konfig** | Le contrôle avant bascule ne se trompe plus sur le droit `plan.select` | À déployer à part |

Retours : `supabase/rollback/…_inverse.sql`, corps d'avant à l'octet près (vérifié). Aucune photo effacée. Pas de clé : ce sont des erreurs certaines.
**Tout de suite après la pose**, pour ne pas attendre la nuit : la photo du jour existe déjà, donc `select public.sicherung_kv_schreiben(id), public.sicherung_einstellungen_schreiben(id) from public.sicherungen where source_key = 'taeglich|' || current_date;`

## Avant et après (PostgreSQL 17.6 local, données inventées)
| | Avant | Après |
|---|---|---|
| Restaurer après des dégâts | LN, messages, Stammdaten et 26 semaines perdus | tout revient ; les 25 clés relues comme l'app sont égales |
| Place prise par une nuit sans changement | | 0 octet de plus pour le magasin |
| Durée de la photo | 0,36 à 0,63 s | environ 0,7 s |
| Avis « Dokument läuft ab », 571 documents | 2,8 à 3,2 s | 0,74 s |

## Il me faut une réponse de COORD2
Lancer `prets/SRV3-GRUND-lecture.sql` en production (lecture seule, aucun nom) et me rendre le résultat. **G2 se lance deux fois, à 10 minutes d'écart.** Sans elle, je ne peux dire ni ce que coûte le temps réel aujourd'hui, ni quels journaux grossissent, ni si les 56 tables sans usage sont vides.

## Pour le Chef
**Toutes ces photos sont dans la même base que l'app. Si la base entière est perdue, elles le sont aussi.** Le programme de copie extérieure est écrit, mais dans le dépôt il n'est pas branché. Il faut son geste : 15 minutes, `docs/sicherung/INSTALLATION-SIMPLE.md`, avec un abonnement Cloudflare payant. G1 dira si c'est déjà fait. Je n'ai pas vu non plus quelles sauvegardes Supabase garde de son côté.

## Tests
- **Mes trois bancs** (`src/__tests__/srv3-grund-1223/`) : 14 sur 14, en UTC et à Berlin. Celui des avis compare ancien et nouveau corps sur 24 mondes tirés, formes abîmées comprises.
- **Voisins de la sauvegarde, UTC :** 14 fichiers, 106 essais, tous verts sur la base. Avec mon lot, un rouge venait de moi : le banc `c5` rejoue la chaîne sans certaines migrations, la mienne manquait à sa liste. Ajoutée, rejoué, vert.
- **Autres voisins, UTC :** 90 fichiers, 1 040 verts, 3 sautés, 1 rouge (`c2-migrations-aller-retour`, migration 20261219506321), et `w4-reihenfolge-31-32` qui ne se charge pas (`konto_gueltig()`). **Les deux sont pareils sur la base sans mon lot.**
- **Pas joués :** les voisins à Berlin, la suite entière, l'app montée, la préproduction, les fonctions Edge en vrai.
- À la réunion : régénérer la liste des bancs PGlite, deux de plus.

Détail, tables mortes, index en double, temps réel : `inventaire/SRV3-GRUND.md`.
