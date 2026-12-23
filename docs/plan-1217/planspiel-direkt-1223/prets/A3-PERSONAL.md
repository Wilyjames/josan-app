# Essai avec l'app d'aujourd'hui : le motif des absences (23.12.2026)

**Résultat : 20261223520000 peut être posée avec l'app d'aujourd'hui (h96e, 630a1ddafe2).** La liste des demandes ne rend plus de motif à qui n'y a pas droit, tous les gestes marchent, et la migration n'efface aucun motif. Il reste le Verlauf, que deux autres migrations ferment, et le chat, qui est une question pour le Chef.

Banc : app d'aujourd'hui dans le navigateur, clés de production, monde inventé, mots secrets à la place des motifs. Pas la vraie base.

## 1. Où le motif arrive encore, avec la seule migration 20261223520000

| Chemin | Einsatzleiter | Lohn | QM | Teamleiter |
|---|---|---|---|---|
| Liste des demandes, à l'ouverture et après un signal en direct | congé : rien ; Krank : lu, il y a droit | congé : lu, il y a droit ; Krank : rien | rien | lu, il y a droit pour tous les types |
| Signal en direct | ne porte que le nom de la liste | pareil | pareil | pareil |
| Cloche d'une décision | va à la seule personne concernée | pareil | pareil | pareil |
| Cloche d'une nouvelle demande privée | **motif présent** : corrigé dans l'app, pas par la migration | **pareil** | rien | lu, il y a droit |
| Export CSV des absences | rien | pas essayé | pas essayé | pas essayé |
| **Verlauf (journal)** | **motif présent** | **motif présent** | **présent si `e21_02` = 0 (voir le contrôle)** | lu, il y a droit |
| **Chat, message de refus ou d'annulation** | **motif présent** | **motif présent** | **motif présent** | **motif présent** |

- Teamleiter décide les congés, les Krankmeldungen et les demandes privées avec les droits existants. Il lit donc ces motifs, comme aujourd'hui. Lui retirer serait un changement de droit, pour le Chef.
- La cloche d'une nouvelle demande privée est lue dans le code et dans un test, pas vue dans ce navigateur. Le banc range les cloches autrement que la production.

**Le Verlauf se ferme avec `20261223520100`, puis `20261223520200`.** Essayées aussi avec l'app d'aujourd'hui : QM ne voit plus aucun motif au Verlauf, que `e21_02` vaille 0 ou 1.

## 2. Qui doit lire lit encore

Administrator et Geschäftsführung : tout, dans le navigateur. L'intéressé : toutes ses demandes entières, par le code de lecture de l'app.

## 3. Les gestes

| Geste | Résultat |
|---|---|
| Demander un congé, une Krankmeldung, une demande privée ; retirer ; demander un changement | marche, motif gardé (portes de l'app, session du Mitarbeiter) |
| Verwaltung approuve, refuse, annule un congé, refuse un changement | marche, motif gardé (portes de l'app ; approuver, annuler et refuser le changement cliqués aussi dans le navigateur) |
| Einsatzleiter approuve une Krankmeldung, la refuse | marche, motif gardé (refus cliqué aussi dans le navigateur) |
| Einsatzleiter, Lohn, Verwaltung enregistrent la liste après avoir touché une ligne dont le motif leur est caché | aucun motif perdu |
| QM, LN-Manager essaient d'enregistrer | rien n'est écrit, comme aujourd'hui |

Les mêmes gestes joués sans la migration donnent le même résultat, ligne par ligne.

**Deux limites, déjà là aujourd'hui, avec ou sans la migration :**
- Le serveur laisse Einsatzleiter annuler un congé, et Lohn une Krankmeldung. Le nouveau motif remplace alors l'ancien. L'app ne leur montre aucun bouton pour ça : il faut appeler le serveur à la main.
- Un champ caché envoyé VIDE efface le motif. L'app d'aujourd'hui ne l'envoie pas vide : elle ne l'envoie pas du tout, et le serveur garde alors sa valeur.

## 4. Le retour

Joué au banc pour les trois : l'état d'avant revient. Dans les tests, à l'octet près.

## Ordre de pose

1. `20261223520000_antraege_motiv_restfelder_1223.sql`
2. `20261223520100_verlauf_antrag_motiv_1223.sql`
3. `20261223520200_verlauf_antrag_motiv_rest_1223.sql`
4. L'app de `c4/fix-urlaubsgrund-1223` @ 41ef008b71b, quand elle passe : la cloche et l'écran des changements.

Retour dans l'ordre inverse, avec les fichiers `_inverse` de `supabase/rollback/`.

## Contrôle après la pose (nombres seulement)

```sql
select (select count(*) from public.app_state_eigen_spec s, jsonb_array_elements(s.spec -> 'ohne') r, jsonb_array_elements(r -> 'pfade') p
         where s.grundschluessel = 'state:antraege' and p ->> 1 in ('antragGrund', 'entscheidGrund', 'zurueckGrund', 'aenderung')) as liste_pfade,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and prosrc like '%public.verlauf_antrag_grund(%') as verlauf_tueren,
       (select count(*) from pg_proc where proname = 'verlauf_antrag_grund' and prosrc like '%urlaub_storniert%') as verlauf_rest,
       (select count(*) from public.app_state_c15_schalter where tuer = 'e21_02' and scharf) as tuer_e21_02,
       (select count(*) from public.app_config where key = 'read_from' and value ->> 'antraege:motiv_nur_entscheider' = 'an') as schluessel_an;
```

| Colonne | Avant | Après 1 | Après 2 | Après 3 |
|---|---|---|---|---|
| liste_pfade | 0 | 20 | 20 | 20 |
| verlauf_tueren | 0 | 0 | 3 | 3 |
| verlauf_rest | 0 | 0 | 0 | 1 |
| schluessel_an | 1 | 1 | 1 | 1 |

`schluessel_an` doit valoir 1, sinon rien n'est caché. `tuer_e21_02` dit si QM voit aujourd'hui les demandes au Verlauf : 0 = il les voit, 1 = elles lui sont cachées.

## Verlauf en clair (anniversaire, adresse, téléphone, e-mail)

Peuvent le lire : Administrator, Geschäftsführung, Teamleiter, QM, Einsatzleiter et Verwaltung. Les deux derniers n'ont pas l'écran Verlauf, mais le serveur leur répond. Les neuf autres profils ne reçoivent rien.

---

PRÊT · lot 1 · `c4/app-a3-personal-1223` @ 0bd05a4f61e · base 630a1ddafe2 (h96e) · aucune migration · aucune clé

**Ce qui se voit :** un Nachweis ne compte plus double ; l'année d'un compte de congés se change sans fausser le report ni les jours pris ; le dossier et la liste disent le même report ; les pièces médicales échues se voient ; les listes d'absences sont lisibles. Tableau entier : `inventaire/A3-PERSONAL.md`.

**À relire en priorité (RECETTE) :** `verwaltung/repository.js` (`urlaubSpeichern`, `stornoFehlbestand`) et `src/lib/vorschauAblauf.js`.

**Tests, Berlin, sur 0bd05a4f61e :** 465 fichiers (verwaltung, abwesenheit, antraege, papierkorb, s2-vorschau, zwillingRegler), 4 664 verts, 3 rouges : le navigateur du banc est tombé faute de mémoire. Ces 2 fichiers rejoués seuls : 50 verts sur 50, comme sur la base. Test neuf `a3-verwaltung-1223` : 6 rouges sur la base, verts ici. eslint propre.
**Pas joué :** TZ=UTC, la suite entière, la vraie base, un vrai téléphone. Les tests Excel ne prouvent rien ici (autre version de la bibliothèque).

**Droits :** aucun élargi. Les mots secrets posés dans les motifs du banc n'apparaissent pas chez Unterkunft, avant comme après.
**Gardes :** nombres de lignes inchangés. Trois tests d'avant adaptés aux phrases neuves.
**Images :** `inventaire/a3/lot1-*.jpg`. **Retour :** revenir au commit d'avant, aucune donnée à défaire.

---

EN CONTRÔLE · lots 2 à 4 · `c4/app-a3-personal-1223` @ 1c9185fec0e · contient le lot 1 · **3 migrations** · **1 clé neuve, AUS**

**Le motif des absences part seul et avant :** voir `A3-URLAUBSGRUND.md` (`c4/fix-urlaubsgrund-1223`). Cette branche le contient déjà, réuni sans conflit restant.
**Clé :** `abwesenheit:aenderung_glocke_1223`, AUS. Fiche dans `docs/schalter/`.

**Tests :** migration sur PGlite, 5 verts sur 5 : la fuite avant, plus rien après, aucun champ caché perdu à l'écriture, retour à l'octet. Sur le banc avec la migration : le motif n'est dans aucune réponse réseau d'Einsatzleiter. Tests neufs `a3-abwesenheit`, `a3-konten`, `a3-checkin-uhrzeit` : rouges sur la base, verts ici.
**Berlin, sur ff4e0dbf2f0 (lots 2 et 3) :** deux parties sur trois lues ; la troisième est tombée faute de mémoire. La série entière rejoue sur 1c9185fec0e. Cette fiche passera à PRÊT quand elle sera lue.
**Pas joué :** TZ=UTC, la vraie base, un vrai téléphone, la vitesse.
**Images :** `inventaire/a3/lot2-*.jpg`.

---

PRÊT · tout jusqu'ici · `c4/app-a3-personal-1223` @ 6d70863682f · tête fa6f4e231a9 réunie dedans · **4 migrations** · **6 clés, toutes AUS**

**Migrations, dans cet ordre, chacune avec son retour :** `20261223520000`, `520100`, `520200` (motif des absences), `520300` (Verlauf sans la valeur, de préférence après `20261223624000`). Posées par COORD2 seul.

| Clé | Quand l'allumer |
|---|---|
| `abwesenheit:aenderung_glocke_1223` | quand le Chef veut |
| `verlauf:personendaten_ohne_wert_1223` | après la migration 520300 |
| `urlaub:dezember_korrektur_1223` et `urlaub:volles_jahr_1223` | **avant le premier « Jahreswechsel buchen » de janvier**, après la relecture d'A6 |
| `urlaub:uebertrag_minus_1223` | après la relecture d'A6 |
| `verwaltung:ad4_urlaub_anteilig` = « ein » | après les nombres de `A3-PRORATA-ZAHLEN.sql` (`unter_minimum` = 0) et la relecture d'A6 |

**Tests, 3 065 fichiers, sur 999b1ce1b94 :** Berlin 26 108 verts, 26 rouges ; UTC 26 114 verts, 30 rouges. Les 26 rouges de Berlin, rejoués sur la tête seule : les mêmes, un pour un. Les 4 de plus en UTC sont verts rejoués seuls (machine chargée).
**Ajouté après, 6d70863682f** (maladie de décembre déclarée en janvier) : 3 025 et 1 941 tests voisins verts, les rouges sont ceux de la tête. Pas rejoué dans la grande série.
**Pas joué :** la vraie base, un vrai téléphone, la suite entière des 12 709 fichiers.
**Droits :** aucun élargi. **Retour :** clés éteintes, migrations inverses, commit d'avant.
