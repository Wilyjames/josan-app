# Interrupteur `read_from["gf:kachel_nicht_gemessen"] = "an"` (GF-07 K23.16, GF-08 K23.17 · train 41, C1a)

14.11.2026, M2.a2-durch. Clé validée par M5 (…1cjp). Source : fix/cockpit-k23-kachel-luecke @2892a16e9c, réécrite sur la tête du gel 39.
Aucune migration, aucune écriture neuve, aucun droit touché. Lecteur : `kachelNichtGemessenAn()` (src/modules/koordination/components/GfCockpit.jsx, via `schalterAn` de src/data/backendFlag.js), valeur **"an"** ; absent ou toute autre valeur = AUS.
État : **AUS partout** (aucune entrée). Bancs : `src/modules/koordination/__tests__/gf07-kachel-nicht-gemessen.test.jsx`.

## AUS (défaut)
Le Zahlen-Cockpit rend l'écran d'aujourd'hui : `abteilungsKacheln` ne reçoit jamais `nichtGemessen`, les Kacheln en euro gardent leur montant même quand l'argent n'a pas été mesuré, la Kachel Einsatzleitung compte comme avant.

## EIN (`"an"`)
- GF-07 (K23.16) : une semaine pas encore lue → la Kachel Einsatzleitung dit « nicht gemessen », en gris (au lieu de « 0 Schichten » et d'un « nicht bestätigt: 0 » vert) ; quand l'argent n'a pas été mesuré (`geldFehler`), les Kacheln Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung et Statistiker disent « nicht gemessen » au lieu de « 0,00 € », comme la Gesamtlage.
- GF-08 (K23.17) : la Kachel Einsatzleitung compte les Schichten **prévues** (base « geplant », comme le Wochenbericht), et non plus seulement celles qui comptent déjà : plus de « 0 Schichten » à côté de « nicht bestätigt: 36 ».

## Contrôle avant allumage
Écran GF-Cockpit (profil chefin) à 390 et 1280 : Kacheln en gris « nicht gemessen » réseau coupé ; Kachel Einsatzleitung sur une semaine planifiée non confirmée.

## Allumer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"gf:kachel_nicht_gemessen": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'gf:kachel_nicht_gemessen' where key = 'read_from';
```
