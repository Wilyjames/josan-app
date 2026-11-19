# Interrupteur `read_from["gf:abteilung_steuerung_1119"] = "an"` (T45.5 · train 45)

19.11.2026, M6.a2-droits. Branche m6/t45-gf-abteilung-1119, base e27d61b295.
Besoin (propriétaire, 16.11 ~17:44Z, DECISIONS-PROPRIETAIRE l.1290) : chaque menu de la Geschäftsführung donne des outils de pilotage **par Abteilung**, pour toutes les Abteilungen sauf **Disposition** et **Kommunikation** — **sans retirer les menus**.
Aucune migration, aucune écriture, un seul droit NEUF au catalogue (`sonder.gf_abteilung_steuerung`, standard chefin, aucun droit existant touché), aucune entrée de menu ajoutée ou retirée. Lecteur : `gfAbteilungSteuerungAn()` (src/modules/koordination/gfAbteilungSteuerung.js, via `schalterAn`), valeur **"an"** ; absent ou toute autre valeur = AUS.
Les clés gf:profil_v2, gf:kachel_nicht_gemessen, gf:cockpit_periode (interdites le 16.11 17:46Z) ne sont ni lues ni réutilisées.
État : **AUS partout** (aucune entrée). Banc : `src/modules/koordination/__tests__/t45-5-gf-abteilung-steuerung.test.jsx`.

## AUS (défaut)
`<GfAbteilungLeiste>` (App.jsx, même ligne que `<DispoTeamLeiste>`) rend `null` avant tout hook de lecture : aucun écran, aucune requête de plus. Le menu est celui d'aujourd'hui (empreinte du bloc NAVG épinglée dans le banc).

## EIN (`"an"`), pour qui porte le droit `sonder.gf_abteilung_steuerung` (catalogue, standard chefin ; droit NEUF sans migration : tant que le serveur ne le connaît pas, `rechtOderStandard` retombe sur ce standard)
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
