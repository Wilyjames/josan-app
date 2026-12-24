# Lire les fichiers dans le stockage : l'essai en base de TEST
SRV2-SCHNELL, 24.12.2026. Seulement la base de test. La production garde `dateien_file` = `dual`. Rien n'est effacé : la base garde chaque fichier.

## À faire d'abord : le lot « stockage muet »
Branche `c4/lot-stockage-muet-1224` (app seule, sans migration). **Ne pas allumer `storage` sans lui.**
Le défaut : quand le stockage refuse ou tombe, l'app lit la base. Mais quand il ne répond pas du tout, elle attendait 30 s puis affichait une erreur, sans relire la base. L'enregistrement a un défaut voisin, aussi en `dual`, donc en production : le fichier est dans la base, mais l'app attend 30 s, le garde « en attente » sur l'appareil et le renvoie sans fin.
Avec le lot : la lecture passe à la base après 5 à 6 s de silence, puis directement pendant une minute ; l'enregistrement attend 10 s au plus et le dépôt est refait plus tard.

## Les pas (COORD2)
| # | Pas | Attendu |
|---|---|---|
| 1 | `SRV2-SCHNELL-sonde-dateien.sql` en base de test (transaction « read only ») ; résultat dans `SRV2-SCHNELL-sonde-dateien-test.txt` | aucun « UNGLEICH », aucun « FEHLER », « ohne objekt » à 0 |
| 2 | Le lot en ligne dans l'app de test | |
| 3 | Depuis la branche du lot : `node scripts/w4-storage/retest-dual.mjs --ref <base de test> --modus storage --konten <comptes de test>` | tout vert ; il n'accepte que la base de test |
| 4 | Clé `dateien_file` = `storage`, base de test seulement (Edge Function `konfig`) | relue `storage` |
| 5 | Pas 1 et 3 encore une fois, puis `select public.kv_dateien_paritaet()` | comme avant ; 0 écart |
| 6 | Dans l'app de test, ouvrir un fichier de chaque sorte (tableau dessous) | il s'ouvre |
| Retour | Clé `dateien_file` = `dual` | effet immédiat |

Le pas 3 écrit un petit fichier d'essai par profil dans la base de test, puis le vide. L'objet vidé reste dans le stockage.

## Pas 6 : une sorte, un profil qui doit voir, un profil qui ne doit pas voir
| Sorte | Où l'ouvrir | Doit voir | Ne doit pas voir |
|---|---|---|---|
| LN | Leistungsnachweise | direction | un Mitarbeiter non concerné |
| Tankbeleg | Kraftstoff | direction, le Mitarbeiter lui-même | un autre Mitarbeiter |
| Krankmeldung | Anträge | qui la voit aujourd'hui | qui ne la voit pas aujourd'hui, et un autre Mitarbeiter |
| Photo | Material ou LN, avec plusieurs vignettes | direction | un autre Mitarbeiter |
| PDF de paie | Lohn | qui la voit aujourd'hui | un autre Mitarbeiter, un profil sans droit Lohn |

Les droits ne changent pas : le stockage pose la même question que la base (`app_state_lesbar`). Le pas 1 le compare, profil par profil.
`dateien_foto` reste comme elle est : les clés `foto:` ne sont pas touchées par cet essai.

**Stockage muet :** le pas 3 l'essaie avec chaque profil qui peut écrire (« Speicher stumm » doit rendre la valeur « aus der Basis »). Aucune panne n'est provoquée.

## Pas 3 à 6 en commandes exactes (24.12., pour COORD). Base de TEST seulement
Le lot « stockage muet » est en ligne depuis 12:05 : le pas 2 est fait. `$W` = un dossier de travail sur la production du moment, avec `node_modules`. `$Q` = votre `outils/qfull.mjs`. `$P` = `docs/plan-1217/planspiel-direkt-1223/prets` dans le bus.
`REF` est la base de test. **Ne jamais y mettre l'autre base** : le script du pas 3 la refuse, le SQL du pas 4 non.

**Préparer (une fois)**
```
REF=sbiwnyrmfroabvnbjslj
KONTEN=<le fichier des comptes de test>        # « e-mail rôle mot-de-passe » par ligne ; ne pas l'afficher
read -rs SUPABASE_ANON_KEY && export SUPABASE_ANON_KEY   # clé publique « anon » de la base de TEST ; rien ne s'affiche
node $Q $REF "select value->>'dateien_file' as datei, value->>'dateien_foto' as foto from public.app_config where key='read_from'"
```
Noter les deux valeurs. Le retour du pas 4 remet `dual`, la valeur attendue ici. Si une autre valeur est lue, s'arrêter et me l'écrire.

**Pas 3 : chaque profil, sans toucher à la clé**
```
cd $W && node scripts/w4-storage/retest-dual.mjs --ref $REF --modus storage --konten $KONTEN; echo "EXIT $?"
```
Bon : dernière ligne « GRÜN », EXIT 0. EXIT 1 : un profil est rouge, ne pas faire le pas 4. EXIT 2 : il manque la clé ou le fichier des comptes.
Un profil sans compte n'est pas essayé : comparer le nombre de « Rollen » de la dernière ligne avec la première.

**Pas 4 : la clé, base de test**
```
node $Q $REF "update public.app_config set value = value || '{\"dateien_file\":\"storage\"}'::jsonb where key='read_from' returning value->>'dateien_file' as datei"
```
Bon : une ligne, `storage`.
**Retour, à tout moment :**
```
node $Q $REF "update public.app_config set value = value || '{\"dateien_file\":\"dual\"}'::jsonb where key='read_from' returning value->>'dateien_file' as datei"
```
Je passe par la table et non par la fonction `konfig` : c'est votre chemin habituel (05-METHODE, § 5), et `konfig` demande le jeton d'une personne.

**Pas 5 : relire**
```
node $Q $REF "$(cat $P/SRV2-SCHNELL-sonde-dateien.sql)"
cd $W && node scripts/w4-storage/retest-dual.mjs --ref $REF --modus storage --konten $KONTEN; echo "EXIT $?"
node $Q $REF "select f.key as familie, f.value->>'kv_zeilen' as zeilen, f.value->>'ohne_stand' as ohne_stand, f.value->>'abweichend' as abweichend, f.value->>'stand_waisen' as waisen, f.value->>'ohne_objekt' as ohne_objekt, f.value->>'objekte_ohne_kv' as objekte_ohne_kv from jsonb_each(public.kv_dateien_paritaet()) f where jsonb_typeof(f.value)='object'"
```
La sonde finit par une erreur voulue : son texte est le rapport. Bon : comme à 09:13, aucun « UNGLEICH ».
Parité, ligne `file` : `ohne_stand`, `abweichend`, `waisen` et `ohne_objekt` à 0. `objekte_ohne_kv` au-dessus de 0 n'arrête pas l'essai (des objets en trop, aucun fichier manquant) : m'écrire le nombre.
La fonction ne rend que des nombres, aucun nom.

**Pas 6 : dans l'app de test**
1. Fermer et rouvrir l'app : elle relit les clés à l'ouverture.
2. En test il n'existe **aucun** fichier Tankbeleg, Lohn, Material ni Chat. En créer un de chaque avec une image ou un PDF inventé, sous un compte de test.
3. Avec un profil qui doit voir puis un qui ne doit pas (tableau plus haut), ouvrir un fichier de chaque sorte : LN, Tankbeleg, Krankmeldung, Photo, PDF de paie.
4. Preuve que le stockage a servi : outils du navigateur, Réseau, filtre `kv-dateien`. Une demande en 200 pour chaque fichier ouvert. Si le filtre reste vide, le fichier vient de la base ou de l'appareil : vider le cache et recommencer.
5. À noter : sorte, profil, « ouvert » ou « refusé », durée. Aucun nom de fichier ni de personne.

**Fin** : jouer le retour, puis relire la clé. La production reste sur `dual`.

**Joué par moi : rien de ces commandes.** Je n'ai ni la base de test ni les comptes. Les options et les codes de sortie sont lus dans `retest-dual.mjs`, les colonnes dans la migration 20261031010000.

## Pas encore prouvé
- Rien n'a tourné contre la vraie base de test : je n'y ai pas accès.
- Ce qu'un téléphone lent gagne ou perd à l'ouverture d'un gros fichier.
