# Interrupteur `read_from["gf:abteilung_steuerung_1119"] = "an"` (T45.5 · train 45)

19.11.2026, M6.a2-droits. Branche m6/t45-gf-abteilung-1119, base e27d61b295 ; reprise sur asm/hf-1119-cand3b (f406d4fdea) : branche m6/t45-gf-abteilung-2-1119.
Besoin (propriétaire, 16.11 ~17:44Z, DECISIONS-PROPRIETAIRE l.1290) : chaque menu de la Geschäftsführung donne des outils de pilotage **par Abteilung**, pour toutes les Abteilungen sauf **Disposition** et **Kommunikation** — **sans retirer les menus**.
Aucune écriture, un seul droit NEUF (`sonder.gf_abteilung_steuerung`, standard chefin, aucun droit existant touché), aucune entrée de menu ajoutée ou retirée. Une migration ÉCRITE, non posée : `supabase/migrations/20261119191000_t45_5_gf_abteilung_steuerung_recht.sql` (voir plus bas). Lecteur : `gfAbteilungSteuerungAn()` (src/modules/koordination/gfAbteilungSteuerung.js, via `schalterAn`), valeur **"an"** ; absent ou toute autre valeur = AUS.
Les trois clés GF refusées par le propriétaire le 16.11 17:46Z ne sont ni lues ni réutilisées (banc t45-5 : seule gf:abteilung_steuerung_1119 est lue).
État : **AUS partout** (aucune entrée). Banc : `src/modules/koordination/__tests__/t45-5-gf-abteilung-steuerung.test.jsx`.

## AUS (défaut)
`<GfAbteilungLeiste>` (App.jsx, même ligne que `<DispoTeamLeiste>`) rend `null` avant tout hook de lecture : aucun écran, aucune requête de plus. Le menu est celui d'aujourd'hui (empreinte du bloc NAVG épinglée dans le banc).
L'écran des droits est aussi celui d'aujourd'hui : le droit vit dans `SONDERRECHTE_HINTER_SCHALTER` (src/lib/rechteKatalog.js), derrière cette même clé. Sous AUS, `rechteKatalog()` ne le contient pas, et `RechteMatrix` tait la ligne lue du serveur (`rechtImSchirm`). Même forme que `sonder.vertrag_kontingent_freigabe` (hotfix 19.11, migration 20261119142000).

## Le droit et sa migration (écrite, NON posée)
`supabase/migrations/20261119191000_t45_5_gf_abteilung_steuerung_recht.sql` :
- inserts seulement, `on conflict do nothing`, rejouable ;
- `rechte_katalog` : `('sonder.gf_abteilung_steuerung', 'sonder', 'Rechte', …, array['chefin'], array['master'])` — même texte que le code ;
- `role_permissions` : `('geschaeftsfuehrung', 'sonder.gf_abteilung_steuerung')` seulement, et seulement au PREMIER passage (droit absent du catalogue avant) ;
- aucune clé `read_from` touchée : AUS reste AUS ;
- `scripts/w4/rechte-saat.mjs` : le droit est dans `NACH_W4` (la W4 jouée ne le sème pas ; `saatFehlt` trouve sa ligne dans 191000).

Poser (après OUI, staging d'abord) : la migration seule, par la voie habituelle des migrations. Elle ne change rien à l'écran tant que la clé est AUS.

ROLLBACK de la migration (jamais joué, écrit pour mémoire) :
```sql
delete from public.role_permissions where permission = 'sonder.gf_abteilung_steuerung';
delete from public.rechte_katalog where recht = 'sonder.gf_abteilung_steuerung';
```

## EIN (`"an"`), pour qui porte le droit `sonder.gf_abteilung_steuerung` (catalogue, standard chefin ; tant que le serveur ne le connaît pas, `rechtOderStandard` retombe sur ce standard)
En tête de chaque écran d'un groupe de menu d'Abteilung, une « Steuerung — <Abteilung> » :
- **Lage** : Ampel, chiffre principal, métriques et alarmes ⚠ — la tuile du Zahlen-Cockpit (`gfAbteilungsKontrolle`, mêmes calculs) ;
- **Aufgaben** de l'Abteilung : offen / überfällig / blockiert ;
- **Ziele** : offen / zu prüfen (gemeldet) ;
- **Berichte** neufs de l'Abteilung ;
- gestes : Aufgaben ansehen, Ziele ansehen, Berichte lesen, Entscheidungen (écrans existants, filtrés par l'allow).
Non lu = « nicht gemessen », jamais 0.

| Groupe de menu | Abteilung |
|---|---|
| KOORDINATION | Koordination (teamleiter) |
| STATISTIK | Statistik (statistiker) |
| FUHRPARK | Fuhrpark |
| PERSONAL & KOSTEN | Verwaltung |
| LOHN | Lohnbuchhaltung |
| VERWALTUNG | Verwaltung |
| PROJEKTMANAGEMENT | Projektmanagement (tuile seulement si les LV-Lose sont lus) |
| QUALITÄT | Qualitätsmanagement |

Rien pour : PLANUNG, MATERIAL, KRAFTSTOFF, UNTERKUNFT & FAHRTEN (= Disposition, PLAN gf38 l.18), KOMMUNIKATION ; ni pour SMART, GESCHÄFTSFÜHRUNG, STEUERUNG, MEINE AUFGABEN, PROTOKOLL, SYSTEM, TEAM (pas des Abteilungen).
Point ouvert pour le propriétaire : FUHRPARK est traité comme Abteilung (hors Disposition) — la question « FUHRPARK dedans ou non ? » du PLAN gf38 n'a pas de réponse écrite.

## Contrôle avant allumage
Captures chefin à 390 et 1280 sur un écran de chaque groupe outillé (hors dépôt), **montrées au propriétaire AVANT tout allumage** ; puis staging, R9, carte CTRL.

## Allumer (A seul, staging d'abord, après OUI du propriétaire sur la capture)
```sql
update public.app_config set value = value || '{"gf:abteilung_steuerung_1119": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'gf:abteilung_steuerung_1119' where key = 'read_from';
```
