# netz:lese_sammler_1225 — une demande pour beaucoup de lectures (LOTS-VILLE, 25.12.2026)

**Clé** : `read_from["netz:lese_sammler_1225"]` — **allumée dès la pose**, sans rien écrire. Seul « aus » exact éteint. Client seulement ; aucune migration, aucune écriture, aucun droit.
Module : `src/data/leseSammler.js`, branché dans `src/supabase.js`, sous toutes les autres couches.
**Empfehlung: an.**

**Retour / Rückweg** : `update public.app_config set value = jsonb_set(value, '{netz:lese_sammler_1225}', '"aus"') where key = 'read_from';` → chaque lecture part seule, comme hier, dès la carte suivante lue.

## Le défaut

Au WLAN faible, l'app demandait 370 à 670 fois par minute. Une lecture groupée qui tombait était redemandée clé par clé, plusieurs fois : la panne fabriquait encore plus de demandes.

## Ce que la clé AN change

- Les lectures demandées au même moment (25 ms) partent ensemble : une demande pour toutes les clés, une pour toutes les semaines. Deux lectures identiques en route n'en font qu'une.
- La liaison est faible (lectures tombées ou très lentes) : la fenêtre passe à 400 ms, une seule demande groupée à la fois par porte, et les petites lectures voyagent à douze.
- Le réseau tombe : tout le groupe est redemandé en groupe. Jamais éclaté. Seule une erreur du serveur propre à une lecture la fait repartir seule.
- La préparation d'avance de la ville attend que la liaison redevienne bonne.

## Ce que la clé ne change pas

Aucune lecture n'est supprimée ; chaque écran reçoit la même réponse. Les droits (même session, mêmes portes). Les écritures ne passent pas par là.

Essai : `src/data/__tests__/lese-sammler-1225.test.js`. Mesure : `node scripts/weniger-anfragen-1225/zaehlen.mjs --dist <dist> --karte <karte.tsv> --verlust 0.12 --verlustms 1500 --kbs 150 --verzug 450`.
