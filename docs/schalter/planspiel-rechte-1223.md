# planspiel:rechte_1223 — « Wer darf was im Planspiel » (compte 2, 23.12.2026)

**Clé** : `read_from["planspiel:rechte_1223"] = "an"` — **livrée AUS** (absente). Lue par le serveur (`planspiel_rechte_an()`) et par l'écran des droits.
**Migration** : `20261223661000_planspiel_rechte_1223.sql`, après `20261223213000` et `20261223659100` (jusqu'au 23.12 au soir : `160000` ; 213000, déjà en production, remplace en entier une fonction que celle-ci complète). Contrat : `RECHTE-PLANSPIEL-1223.md` (bus).
**Profil** : tous. **Retour / Rückweg** : clé absente ou ≠ "an" → le jugement d'hier. SQL : `update public.app_config set value = value - 'planspiel:rechte_1223' where key = 'read_from';` Retour complet : `supabase/rollback/20261223661000_planspiel_rechte_1223_inverse.sql`.

## Les quatre droits (« Rollen & Rechte », groupe Planspiel)
| Droit | Au départ |
|---|---|
| `planspiel.lesen` | les 15 rôles du bureau |
| `planspiel.simulieren` | Administrator, Geschäftsführung, Einsatzleitung |
| `planspiel.einstellen` | Administrator, Geschäftsführung, Einsatzleitung |
| `planspiel.tief` | Administrator ; la base refuse de le donner à une autre rôle |

`planspiel_rechte()` rend `{lesen, simulieren, einstellen, tief}` pour la personne connectée. Sans `lesen`, les deux suivants ne valent pas.

## Avec la clé, le serveur refuse vraiment
- **Soll, Abläufe, Schutzregler, moteurs (50 fonctions)** : Administrator seul. Sinon : « Soll, Abläufe und Motoren stellt nur der Administrator ein. »
- **Fristen, Vertretungen, Zuständigkeiten (5)** : `planspiel.einstellen`. Sinon : « Nur ansehen: … Freigeben kann der Administrator. »
- **Enregistrer, accepter ou reprendre un Szenario (3)** : `planspiel.simulieren`.
- Plusieurs de ces fonctions n'acceptaient que la Geschäftsführung, pas l'Administrator : avec la clé, elles l'acceptent.
- Les marques « darf » des lectures disent la même chose que les gardes : l'écran n'ouvre pas un bouton que le serveur refuse.

## L'écran de l'Administrator
`/planspiel_freigabe` « Planspiel: Wer darf was? » (menu de l'Administrator, sous « Stammdaten » ; migration `20261223661100_planspiel_freigabe_1223.sql`). Une ligne par profil, trois interrupteurs, effet immédiat, trace au Verlauf, « Rückgängig ». Une fois la clé allumée, seul l'Administrator ou le serveur peut l'éteindre.

## Tief ou einfach
`src/modules/planspielFassung/regeln/tiefe.json` : une seule table pour l'app et la page ; le début de la Kennung décide. Un début inconnu compte comme « tief ».

## Ce qui reste comme hier
- Le serveur sans personne connectée (service_role, tâches planifiées) passe.
- **Arrêter** un Bereich reste ouvert à la Geschäftsführung (un arrêt ne fait que freiner) ; le **relancer** est à l'Administrator.
- Les Entwicklungsziele d'une personne restent à la Geschäftsführung et à la personne. Seuls les Ziele d'une Funktion comptent comme Soll.
- Un remplaçant de l'Administrator ne reçoit pas le droit « tief ».

**Empfehlung: an** — avec l'écran `/planspiel_freigabe`.

Bancs : `src/modules/planspielFassung/freigabe/__tests__/rechte-1223.test.jsx` ; app montée : `scripts/c2-rollen16/freigabe-wirklich.mjs` ; serveur : `BANK_TMP=… KARTE=… node scripts/c2-rollen16/planspiel-rechte-bank.mjs` (16 profils × chaque fonction, clé AUS et AN, retour mot pour mot ; données inventées).
