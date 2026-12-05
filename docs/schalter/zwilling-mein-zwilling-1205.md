# zwilling:mein_zwilling_1205 — « Mein digitaler Zwilling » (lot de la propriétaire, 05.12)

Demande : M10 → M40, 05.12 09:37Z et 09:38Z (décision du 30.11, CONCEPT-JUMEAU-INTEGRAL.md « Qui voit quoi ») ; mission
M3 → R17 11:25Z ; arbitrages M3 11:40Z. Clé **serveur et client**. AUS (absente, « aus », toute autre valeur) = l'app d'hier.

## Ce que fait la clé (`"an"`, avec `tagesbericht:modul`)
| Où | AN | AUS |
|---|---|---|
| Menu (tagesbericht/schalter.js) | vue `mein_zwilling` pour **tout profil Büro** (Leitung comprise), entrée « Mein digitaler Zwilling » dans le groupe TAGESBERICHT, après « Mein Tagesbericht » | le même tableau qu'hier, aucune entrée |
| Écran `MeinZwilling.jsx` (monté dans App.jsx par le morceau index.js, couche MEINZWILLING l.719 et 6129, arbitrage M3 13:20Z) | 4 cartes : Meine Schritte, Meine Aufträge, Meine Signale, Meine Vertretung ; sans fonction : un état vide propre | jamais monté |
| Serveur `tagesbericht_mein_zwilling_lesen()` (20261205112300) | la part de auth.uid(), filtrée ici | 42501 pour qui n'est ni Büro ni Leitung (garde du module d'abord), puis 55000 |

## Le filtre (serveur seulement, juges existants)
- Fonctions du jour : `tagesbericht_auftrag_traeger` — titulaire (haupt) ou remplaçant que D1 désigne ce jour.
- **Meine Schritte** : étapes ouvertes de ces fonctions (tâche posée, ni faite ni annulée, dossier non interrompu), **sans les étapes classées paie ou geld** (juge `netz_schutz_klasse_von`, Ablauf parent compris, et la classe enregistrée telle quelle). Gestes : ceux d'aujourd'hui (`ablaufGesten.weitergeben` → statut du todo sous la garde e18_01, `tagesbericht_ablauf_weitergabe_eintragen`).
- **Meine Aufträge** : `tagesbericht_auftrag_sicht` (règle G1), sous `tagesbericht:auftrag`. Geste : `tagesbericht_auftrag_uebernehmen`.
- **Meine Signale** : signaux actifs de mes fonctions, sans ceux de Lohn (`tagesbericht_vorrat_ist_lohn`) ni ceux classés paie/geld.
- **Meine Vertretung** (sous `tagesbericht:vertretung`) : qui je remplace (14 jours : fonction, jour, **nom affiché du titulaire** seul) ; qui me remplace (rang, nom affiché, « heute »).
- Jamais : réglages, Tagesberichte, uuid ou donnée d'une autre personne (hors noms affichés ci-dessus), argent, paie. **Aucune table de paie n'est lue** (banc ⑦ : analyse statique + appel avec toutes les tables de paie retirées).
- Garde commun du module d'abord (`tagesbericht_konto()`, Audit H) : Mitarbeiter, inactif, sans profil, anonyme, module éteint → 42501, clé ou pas. Un compte Büro ou Leitung sans fonction ce jour : listes vides.

## Reste à faire (hors lot, M3 11:40Z)
- Rien dans l'app Mitarbeiter (src/ma) pour ce lot : M3 le dit à la propriétaire.

**Allumer** (après la pose, GO M3 et accord de la propriétaire) :
`update public.app_config set value = value || '{"zwilling:mein_zwilling_1205":"an"}'::jsonb where key = 'read_from';`
**Zurück** : `update public.app_config set value = value - 'zwilling:mein_zwilling_1205' where key = 'read_from';`
Inverse de la migration : `supabase/rollback/20261205112300_tagesbericht_mein_zwilling_inverse.sql` (55000 sous la clé).

**Bancs.**
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-pglite.test.js` (droits par rôle, paie, inverse ; MZ_ROT=1 = rouge sans la migration) ;
- `src/modules/tagesbericht/__tests__/mein-zwilling-1205.test.jsx` (menu AUS/AN, écran) ;
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-browser.test.js` (Chromium, 3 profils × 390/1280 × clair/sombre, gestes).
