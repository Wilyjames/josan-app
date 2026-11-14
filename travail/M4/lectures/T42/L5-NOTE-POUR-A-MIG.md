# L5 · note pour A.mig — « Letzte Erinnerung » d'emblée après 3 jours (m-R1), côté Team-Anforderungen

Couloir RAPPELS, 14.11.2026. **Je n'écris aucune migration** : ceci est la mesure et la frontière, le SQL est à A.mig via M4.
Cadrage reçu de CTRL (10:42Z) : L5 porte sur les **Team-Anforderungen** (cron `team-anforderung-auto-erinnern`), **pas** sur la Stufe 2 des Schichten.

## 1. Ce qui existe déjà, et qu'il ne faut pas refaire

- `public.team_anforderung_auto_erinnern()` (migration `20261108203000`, l. 493-530) a **deux** étages, chacun une seule fois par destinataire :
  - *avant* la frist : `auto_vor_am`, quand `frist > now()` et `frist <= now() + interval '2 hours'` → cloche « Frist läuft bald ab », clé `anf:<id>:vor:<profil>`, journal `auto_vor_frist` ;
  - *après* la frist : `auto_nach_am`, quand `frist <= now()` → cloche « Frist abgelaufen », clé `anf:<id>:nach:<profil>`, journal `auto_nach_frist`.
- Le rythme est `*/15` (migration `20261108203050`), donc « 2 h avant » tombe entre 2 h et 1 h 45 avant.
- La garde de compte est `public.team_ma_konto(e.profil)` ; les deux étages la passent déjà.
- **Il n'y a AUCUN troisième étage.** Une demande restée ouverte 3 jours après sa frist ne reçoit plus rien : la dernière cloche est celle de `auto_nach_am`, le jour de la frist.

Le mot « Letzte Erinnerung » existe déjà dans la maison, mais **ailleurs** : `20261106120600` (l. 185 et 193) et `20261106150200` (l. 336), pour la **Bestätigung des Schichten**, avec `v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end`. C'est le patron de formulation à reprendre, pas le code à copier : l'objet et les tables sont différents.

## 2. Ce que « d'emblée » veut dire, tel que je le lis

Deux lectures possibles, et elles ne coûtent pas la même chose. **À trancher avant d'écrire** :

- **(a) un troisième étage** : 3 jours après la frist, une dernière cloche « Letzte Erinnerung », une seule fois par destinataire ;
- **(b) « d'emblée » au sens de la Stufe 2 des Schichten** : si, au moment où la cloche *après frist* part, la frist a **déjà** plus de 3 jours, alors cette cloche part directement au texte « Letzte Erinnerung » au lieu de « Frist abgelaufen » — on ne fait pas passer le destinataire par un étage qui n'a plus de sens.

Les deux se tiennent. (b) n'ajoute **aucune** colonne ; (a) en ajoute une. Mon avis, si on me le demande : **(a) et (b) ensemble**, parce qu'une demande ouverte depuis une semaine doit sonner une dernière fois, et qu'une demande découverte tard ne doit pas commencer par un rappel doux. Mais c'est une décision, pas une mesure.

## 3. Ce que la migration devra respecter (quelle que soit la réponse)

1. **Une colonne, pas un compteur deviné.** Pour (a) : `auto_letzte_am timestamptz null` sur `team_anforderung_empfaenger`, de la même forme que `auto_vor_am` / `auto_nach_am`. L'idempotence vient de la colonne (`... and e.auto_letzte_am is null`), comme les deux étages existants — pas de `erinnert_zahl`, qui compte les relances **humaines**.
2. **La contrainte du journal est fermée.** `team_anforderung_verlauf.aktion` a un `check (aktion in ('gestellt', 'beantwortet', 'erinnert', 'auto_vor_frist', 'auto_nach_frist', 'zurueckgezogen'))` (`20261108203000` l. 82). Une action neuve (`auto_letzte_frist`) **exige d'étendre ce check** dans la même migration, sinon la fonction lèvera au premier passage. C'est le piège principal de cet item.
3. **La clé de cloche doit être neuve et stable** : `anf:<id>:letzte:<profil>`, sur le modèle des deux autres. Réutiliser `:nach:` écraserait la cloche précédente par `notification_upsert` au lieu d'en poser une nouvelle.
4. **Les mêmes gardes que les deux étages** : `a.zurueckgezogen_am is null`, `e.status = 'offen'`, `public.team_ma_konto(e.profil)`.
5. **Le `update ... from ... returning` d'abord, la cloche ensuite**, comme les deux boucles existantes : la marque est posée dans la même instruction qui choisit les lignes, donc deux passages du cron ne sonnent pas deux fois.
6. **Pour (b), aucune colonne** : seul le `case` du texte change, `'Letzte Erinnerung: …'` quand `now() - a.frist >= interval '3 days'` au moment de l'envoi.
7. **Aucune réécriture de `20261108203000`** : une migration posée ne se réécrit pas. La fonction se remplace par `create or replace function` dans une migration **neuve**.
8. Rien à allumer : la fonction n'est appelée que par le cron (`service_role`), et le cron existe déjà. Aucun interrupteur client.

## 4. Vérification, avant et après

`travail/M4/lectures/T42/L5-cron-team-anforderung.sql` (lecture seule, lancée par M4). Sa clause ④ est la mesure qui compte : combien de lignes ouvertes la frist est passée **sans** marque, et depuis quand. Après la pose, la même requête, plus un compte des lignes `auto_letzte_am is not null`.

## 5. Ce que je ne fais pas

Aucune migration, aucun appel à `team_anforderung_auto_erinnern()` (l'appeler **écrit** : il pose les marques et envoie les cloches), aucune lecture de la prod par moi, aucun nom de personne dans la requête ni ici.
