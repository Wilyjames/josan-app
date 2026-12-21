# Porte C15 `e19_01` — e19b : le chat d'Abteilung, l'écriture à l'Abteilung (serveur)

17.11.2026, DIAG, décision de M6 : « l'ordre du propriétaire du 17.11 prime sur K1E-03 pour la lecture : e19 RESTE
éteint. Lot neuf e19b : garde d'ÉCRITURE seulement. » Migration
`supabase/migrations/20261117110000_c15_e19_01_chat_abteilung_schreiben.sql`. Porte NEUVE `e19_01` (le format de
`app_state_c15_schalter` n'accepte pas « e19b »). `e19`, `c15_e19_urteil` et `c15_e19_abteilung_rollen` ne sont pas
touchés (la table est seulement LUE).

## Ce que fait la porte
- AUS (défaut, `scharf = false`) : mot pour mot comme aujourd'hui (banc ① : chaque lecture et écriture = celles
  d'avant la migration, à l'octet, 15 profils + MA + un compte à deux profils).
- EIN, sur `chat:konv:a_<abteilung>_*` (et `demo:`), hors session MA :
  - **lecture** : `a_lohn_*`, `a_verwaltung_*`, `a_chefin_*` seulement pour l'Abteilung ou
    `sonder.chat_alle_abteilungen` (administrator, geschaeftsfuehrung) ; les 7 autres Abteilungen
    (einsatzleitung, kraftstoff, material, fuhrpark, ln, unterkunft, fahrgemeinschaft) restent lisibles par tous ;
  - **écriture** (toute écriture de la ligne : message, réaction, Umfrage, Termin, archiver / rouvrir, « lu »,
    création d'un fil) : seulement l'Abteilung ou `sonder.chat_alle_abteilungen`, sinon 42501
    « Keine Berechtigung — in diesem Abteilungs-Chat schreibt nur die Abteilung » ;
  - libres : session MA (sa règle S1), `service_role`, écriture sans claims, `josan.intern = 'on'`.
- Seulement fermer : rien de ce qui était refusé AUS n'est permis EIN (banc ⑤).

## Qui perd quoi en allumant (matrice = `chatAbteilungenFuer` côté client)
| profil | lit encore | écrit encore |
|---|---|---|
| master, chefin | tout | tout |
| einsatzleiter, kraftstoff, material, fuhrpark, lnb, unterkunft, fahrgemeinschaft | les 7 ouvertes | sa boîte |
| lohn, verwaltung | les 7 ouvertes + la sienne | sa boîte |
| teamleiter, statistiker, projektmanager, qm | les 7 ouvertes | rien |
| comptes à plusieurs profils (C14 éteint) | union de ses profils | union de ses profils |

## Avant d'allumer
1. Client d'abord : `chat:abteilung_gesten_eigene` (branche m6/e19b-client-1117) — boutons désactivés au lieu
   d'une erreur. Sans lui, archiver / rouvrir un fil d'une autre Abteilung finit en « Archivieren fehlgeschlagen ».
2. Les lectures prod de M6 (usage réel hors matrice, comptes à plusieurs profils, état de C14).
3. Staging : allumer, parcours un compte par profil (envoi, réponse, archiver, rouvrir, lu, réaction, Termin),
   bancs e19b + c15 + T12, puis mettre la ligne `c15|e19_01` d'ETAT-CIBLE.json à `true` dans le même train.

```sql
update public.app_state_c15_schalter set scharf = true where tuer = 'e19_01';
-- retour (immédiat, aucune donnée) :
update public.app_state_c15_schalter set scharf = false where tuer = 'e19_01';
```

## Limites
- Le chat en tables (`konversationen` / `nachrichten`) n'est pas couvert (comme e19).
- Un écran resté ouvert au moment de l'allumage garde des fils en cache : un geste y finit en refus. Recharger l'app.

## Banc
`src/__tests__/e19b-serveur-1117/e19-01-schreiben-pglite.test.js` — rouge sans la migration (⓪ ② ③ ④).
Le Rechte-Editor : `SERVER_GEPRUEFT_WENN_SCHARF.e19_01` (src/lib/rechteKatalog.js), mesuré par c15-e21.
