# Interrupteur `glocke:absage_zurueckziehen_1124` — cloche « zurückgezogen » pour une ABSAGE (n°1065e, 24.11.2026)

**Où :**
- `public.app_config`, ligne `key = 'read_from'`, entrée `"glocke:absage_zurueckziehen_1124"`.
- Seule la valeur `"an"` allume. Clé absente, toute autre valeur (`"ein"`, `"aus"`, …) ou carte illisible : AUS.
- Interrupteur CLIENT (lu par `schalterAn`, cache de 5 minutes). Aucune migration, aucune fonction serveur ne le lit :
  il n'entre donc pas dans `docs/schalter/ETAT-CIBLE.json`.
- Code : `src/modules/notifications/absageZurueck1124.js`, appelé par le 🗑 de `src/modules/maTeamB1/DispoFaden.jsx`.

## Pourquoi
Décision du propriétaire (22.11 20:04Z, par délégation, `DECISIONS-PROPRIETAIRE.md:14`) : « cloche "zurückgezogen"
pour une ABSAGE : OUI, lot ». Question posée par M3 le 22.11 16:31Z (verdict n°20) : faut-il une cloche
« zurückgezogen » quand le Mitarbeiter retire son ABSAGE ?

Le défaut : « ✋ Kann nicht — Einsatzleitung informieren » écrit une ligne `✋ ABSAGE · …` dans `state:msgs` et
sonne l'Einsatzleitung (une cloche `ma-meldung:<msgId>:dispo:<rolle>`, type `ma_absage`, par profil qui écrit le
plan). Le Mitarbeiter peut supprimer ce message pendant 30 minutes (Team › fil Disposition, 🗑). La ligne quittait
le fil, mais la cloche « ✋ Absage einer Schicht » restait chez l'Einsatzleitung.

## AUS / `"an"`
| AUS (aujourd'hui) | `"an"` |
|---|---|
| L'Absage supprimée garde sa cloche chez l'Einsatzleitung. Aucun appel nouveau ; `setMsgs` est passé tel quel. | Après la suppression ÉCRITE (verdict de `setMsgs` différent de `false`), les cloches de CETTE Absage passent par le retrait existant : `notificationsRepository.zurueckziehenAlle` → RPC `glocke_zurueckziehen` → `zurueckgezogen_am` posé chez tous les destinataires ; elles quittent la cloche de la Disposition. |

Ce qui ne change pas, même `"an"` :
- le **Notfall** supprimé garde sa cloche (alerte de sécurité, voulu — M3 22.11) ; un message ordinaire non plus n'est
  pas concerné ;
- une suppression refusée par le serveur (verdict `false`) laisse la cloche ;
- le serveur ne bouge pas : une session Mitarbeiter ne retire que ce qu'elle a émise (règle de `glocke_zurueckziehen`) ;
- pas de résurrection : le retrait oublie la file d'envoi locale, et `glocke_senden` laisse retirée une cloche
  réémise à l'identique sous `glocke:keine_auferstehung_1064` = `"an"` ;
- aucun texte nouveau à l'écran, aucune nouvelle cloche (la cloche est retirée, pas remplacée).

Hors paie (aucun Lohn / Urlaub / Stunden touché).

## Allumer (M6 seule ; staging d'abord, puis prod)
```sql
update public.app_config set value = value || '{"glocke:absage_zurueckziehen_1124": "an"}'::jsonb where key = 'read_from';
```

## Retour
Mettre la clé à `"aus"` par UPDATE. Ne jamais retirer la clé, jamais de DELETE :
```sql
update public.app_config set value = value || '{"glocke:absage_zurueckziehen_1124": "aus"}'::jsonb where key = 'read_from';
```
Les cloches déjà retirées pendant que la clé était `"an"` restent retirées (aucune donnée n'est réécrite).

## Bancs
- `src/__tests__/m8-1124/absage-glocke-zurueck.test.jsx` : le vrai geste 🗑 joué ; clé absente / autre valeur = aucun
  retrait ; `"an"` = retrait des seules cloches de l'Absage ; Notfall et message ordinaire intacts ; verdict `false`
  = rien. Rouge sur la base 4eba7f908f, vert après.
- `src/__tests__/m8-1124/absage-glocke-zurueck-pglite.test.js` : PGlite, toutes les migrations, vrais RPC, session du
  Mitarbeiter ; retrait chez tous les destinataires, cloches voisines intactes, pas de résurrection sous la garde 1064.
