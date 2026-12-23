# Interrupteur `perf:wochen_nachlesen_1223` — au retour du réseau, les semaines du plan se relisent par vagues

23.12.2026, K11 (compte 4), « retour du réseau avec 40 appareils ». Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
Après plus d'une minute de coupure, chaque appareil relit ses semaines une par une, en deux appels chacune. Au banc, un téléphone avec 26 semaines envoie 53 appels en moins d'une seconde pour elles seules. Quand le serveur revient, tous les appareils font cela en même temps.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur) : comme aujourd'hui.
- AN, dès quatre semaines : lecture par vingt, comme au démarrage de l'app, et plus de lecture isolée juste avant.
- Une vague qui tombe : semaine par semaine, comme aujourd'hui.
- Une semaine relue au serveur n'est plus marquée « copie de l'appareil » : sans cela, elle serait redemandée toutes les 20 s.
- Une semaine en cours de frappe n'est pas remplacée ; les gardes ne changent pas.

## Mesuré au banc (données inventées, 26 semaines, un passage de chaque côté)
| Retour après | Appareil | Appels en 40 s | dont semaines | Au plus dense, en 600 ms |
|---|---|---|---|---|
| 70 s | téléphone | 82 → 53 | 54 → 14 | 40 → 17 |
| 130 s | téléphone | 88 → 43 | 54 → 8 | 41 → 16 |
| 70 s | bureau | 112 → 61 | 55 → 7 | 33 → 16 |
| 130 s | bureau | 168 → 125 | 83 → 22 | 51 → 28 |

Après 8 s de coupure, rien ne change.

## Allumer
```sql
update public.app_config set value = value || '{"perf:wochen_nachlesen_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée.

Code : `src/lib/wochenNachlesen1223.js`. Banc : `src/lib/__tests__/wochen-nachlesen-1223.test.js`.
