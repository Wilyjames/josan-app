# Interrupteur `lohn:monat_zu_antraege_1118` — le mois clos fermé au serveur pour les absences (state:antraege) (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_zu_antraege_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_monat_zu_antraege_an()` (migration `20261118160000_lohn_monat_zu_antraege.sql`). Interrupteur SERVEUR.
**Seul M6 allume.** Ordre : migration posée (AUS : rien ne change), staging, puis prod.

## Pourquoi
Ticket M3 (a), 18.11.2026 : la garde de mois clos des Anträge n'existait qu'à l'écran (`abwesenheitMonatsWache`). Avec « Korrektur mit Grund », ou par une écriture directe sous des claims de compte, une absence (Urlaub/Krank) d'un mois clos pouvait être approuvée, annulée ou déplacée ; la paie la lit. Décision M3 : une absence d'un mois clos passe par la RÉOUVERTURE du mois, comme `state:conf2` (`20261118140000`).

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Aucune garde de mois sur `state:antraege` au serveur. | Déclencheur `trg_19z_lohn_monat_antraege` (BEFORE INSERT OR UPDATE sur `app_state`, clés `state:antraege` et `demo:state:antraege` ; il tire après les gardes existantes de la clé, un refus d'aujourd'hui garde son code) : pour une session de COMPTE (claims, rôle ≠ service_role), un Antrag `urlaub`/`krank` « genehmigt » et sans `deletedAt`, avant OU après l'écriture, dont le TUPLE DE PAIE change — `status`, `deletedAt`, `typ`, `art`, `von`, `bis`, `name`, `fileId`, `auVorhanden` (M3.paie) — ou qui disparaît, et dont l'ancienne ou la nouvelle période touche un mois clos (`lohnmonat_geschlossen`) → 42501 « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ». Passent : demande déposée ou refusée sans approbation, commentaire, réécriture identique, autre type, mois rouvert, service_role et SQL. Dates (M3.paie shjg, arbitrage M6 18.11 22:39Z) : une date de forme AAAA-MM-JJ impossible devient la date valide qui se TRIE au même endroit, comme la paie (jour 00 → 01, jour > fin du mois → dernier jour, mois 00 → 01-01, mois > 12 → 12-31) ; une valeur sans forme de date (« irgendwann », vide) → null ; puis `von := coalesce(von, bis)`, `bis := coalesce(bis, von)` (R-x5/R-x4) ; les mois de von..bis, ancienne et nouvelle valeur, sont jugés. Jamais 22008. Un Antrag sans `id` est jugé par son contenu (sans jumeau identique de l'autre côté : né ou disparu). | écriture refusée (serveur) — aucun calcul ne change | `lohn-1118/monat-zu-antraege-pglite` |

## Règle texte de la paie (M3.paie 7gno, M3 nki6, 19.11)
La paie (`lohn/nachweis.js` jeTag) compare des TEXTES : `start = max(von, M-01)`, `ende = min(bis || von, M-31)`. Une valeur NON VIDE sans forme de date est donc comptée par la paie : « 2026-1-5 » ou « 2026-10 » en von se trient avant `M-01`, et « irgendwann » en bis se trie après tout. La conversion shjg les mettait à null et ne jugeait pas le mois clos.
En plus de la conversion shjg (union, plus strict), pour chaque mois clos M (clés de `state:monatsabschluss`, et `monatsabschluesse` baustelle, passées par `lohnmonat_geschlossen`), une absence en vigueur touche M si :
- von est non vide ;
- ET `greatest(von, M-01) <= least(coalesce(nullif(bis,''), von), M-31)`, collate "C" ;
- ancienne ET nouvelle valeur.
« irgendwann » en von ne touche aucun mois : il se corrige, se storne et va à la corbeille sans impasse.
Bancs : les 5 cas de 7gno → 42501 (rouges sur 644dc2c895) ; contrôles irgendwann → ok ; cas shjg inchangés.
CTRL 0jbx : trois formes qui se trient AVANT les chiffres, que la paie compte (octobre et les mois d'avant) : von « ␠2026-10-15 » (espace en tête), « 0000-01-01 », « 2026-1-05 » (bis 2026-11-20). Nouvelle absence genehmigt, storno et correction → 42501.
Témoins (bis vide, la paie ne compte rien) → ok : « irgendwann », vide, « 26-10-15 », « 2026/10/15 », « 2026-10-5 ». « 2026-10-15T08:00:00 » → 42501, accepté (plus strict).

## L'AU apportée en retard
Une AU (`fileId`, `auVorhanden`) apportée après la clôture du mois sur une Krankmeldung genehmigt de ce mois change le tuple de paie : elle exige la RÉOUVERTURE du mois (« wieder öffnen »), puis la clôture à nouveau.

## Avant de basculer (lecture seule)
```sql
select value ? 'lohn:monat_zu_antraege_1118' as schon_da from public.app_config where key = 'read_from';
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:monat_zu_antraege_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, compte décideur) : un Urlaub de novembre s'approuve ; le même en mois clos → message « Monat … ist abgeschlossen » et rien d'écrit ; le mois rouvert → il s'approuve.
Retour en arrière : supprimer l'entrée.
