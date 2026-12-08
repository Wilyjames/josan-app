# Clé `glocke:noetig_1208` — la cloche de la GF, du Teamleiter et de l'Administrator ne porte que le nécessaire (08.12.2026)

**Où :** `public.app_config`, ligne `key = 'read_from'`, entrée `"glocke:noetig_1208"`. Seule la valeur `"an"` allume ; absente, autre valeur ou carte illisible : AUS.
Lue par `glockeNoetigAn()` (`src/modules/notifications/glockeNoetig.js`) dans `glockeSelect(who)`, le `select` de la requête de la cloche (`hooks.js#glockeAbfrage`).
Clé CLIENT : aucune migration, aucun droit, aucune écriture, rien d'effacé.

## Pourquoi
Ordre du propriétaire (08.12) : « la cloche de l'admin GF et tout le reste n'est pas optimisée… 99+ c'est énorme… il ne doit pas tout recevoir… reprends la cloche à partir d'aujourd'hui pour le GF, Teamleiter et l'admin… ils doivent recevoir ce qui est vraiment nécessaire ».
Cause principale du 99+ de l'Administrator : la règle n°59 « l'Admin voit tout » livre dans SA cloche toutes les adresses `dispo:<profil>` (Fuhrpark, Verwaltung…) en plus du tronc commun `dispo` ; la GF et le Teamleiter reçoivent tout le tronc commun (le travail quotidien de la Disposition).

## AUS / AN
| AUS | AN (profils `master`, `chefin`, `teamleiter` seulement) |
|---|---|
| `select` = `alsGelesenVorStichtag` lui-même (même identité de fonction). Octet pour octet. | `alsGelesenVorStichtag`, puis le tri du nécessaire ci-dessous. Les autres profils et les Mitarbeiter : `alsGelesenVorStichtag`, inchangé. |

Sous AN :
1. **À partir du 08.12.2026 00:00 (Berlin).** Ce qui est plus ancien ne se montre plus et ne compte plus, sauf un avis encore ouvert dont l'échéance tombe le 08.12 ou après. Un avis sans date reste.
2. **Adresse personnelle** `konto:<id>` (Netz, Tagesbericht, messages directs) : toujours.
3. **Adresse du profil** `dispo:<profil>` : kritisch/wichtig, ou avec échéance, ou catégorie ≠ betrieb. Une pure info sans échéance ne sonne plus.
4. **Tronc commun** `dispo` :
   - GF : entscheidung, eskalation, recht si kritisch ;
   - Teamleiter : aufgabe, eskalation, recht si kritisch ;
   - Administrator : technik.
5. **Adresses des autres profils** : elles ne sonnent plus chez l'Administrator. Elles restent lisibles par la Postfach-Wahl.
6. **Un sujet, une entrée.** Le sujet = même typ, même élément (`glockeRef`), même titre et même texte, chiffres neutralisés. Seule l'entrée la plus récente reste.

Catégories (`noetigKategorie`, lues sur le `typ`, la première qui correspond gagne) :
- eskalation : `eskal`, `braucht_gf`.
- entscheidung : freigabe, genehmig, entscheiden, antrag_neu, rueckfrage, lohnabzug, vorschuss, kaution…, sauf les résultats (`…entschieden`, `…genehmigt`, `…freigegeben`…).
- recht : unfall, notfall, vertrag_endet, dokument_ablauf, tuev, fuehrerschein, unterweisung, au_fehlt, bussgeld, versicherung, frist.
- aufgabe : `aufgabe_*`, `ziel_*`, team_anforderung.
- technik : backup, werksreset, recht_geaendert, schalter, push_fehlt, konto, kv_spiegel, fehler…
- betrieb : tout le reste.

## Limites (dites)
- Règle de LECTURE seulement : le serveur écrit toujours les mêmes lignes, et le push du téléphone part comme hier. Couper l'émission (`glocke_senden`, `glocke_empfaenger`) serait une migration à part ; elle n'est pas faite ici. Le PUSH suit la même règle sous la clé serveur `glocke:push_noetig_1208` (fiche `glocke-push-noetig-1208.md`, migration 20261208030000) ; les lignes, elles, s'écrivent toujours.
- « Alle als gelesen » marque, comme hier, toutes les lignes du profil, y compris les lignes cachées.
- Le badge et le panneau lisent la même liste : un seul chiffre partout, y compris pour le Dispo-Team (Mitteilungen) de ces profils.

## Paie
Aucune donnée de paie n'est lue. Aucun calcul n'est touché : `lohn.js` et `lohn/logic.js` ne sont pas modifiés. La règle ne lit que les champs de la cloche (`an`, `typ`, `prioritaet`, `titel`, `text`, `ziel`, `deadline`, `created_at`).

## SQL d'allumage
```sql
-- app_config.value est text (jsonb accepté aussi)
do $$ begin
  if (select data_type from information_schema.columns where table_schema='public' and table_name='app_config' and column_name='value') = 'jsonb' then
    execute $q$update public.app_config set value = value::jsonb || '{"glocke:noetig_1208":"an"}'::jsonb where key = 'read_from'$q$;
  else
    execute $q$update public.app_config set value = (value::jsonb || '{"glocke:noetig_1208":"an"}'::jsonb)::text where key = 'read_from'$q$;
  end if;
end $$;
```

## SQL de retour
Même bloc avec `(value::jsonb - 'glocke:noetig_1208')` à la place de `value::jsonb || '{…}'`.

## Comptage à blanc
`zaehlen.sql` (lecture seule) rend, par profil :
- le badge d'aujourd'hui ;
- le détail par catégorie et par forme d'adresse ;
- ce qui reste sous AN.

## Bancs
`src/modules/notifications/__tests__/glocke-noetig-1208.test.js` couvre :
- AUS : même fonction, même md5 ;
- AN, pour chaque profil ;
- la frontière Berlin ;
- le dédoublonnage ;
- aucune écriture.
