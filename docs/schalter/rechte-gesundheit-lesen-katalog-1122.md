# Schalter `rechte:gesundheit_lesen_katalog_1122` — `personal.gesundheit_lesen` au catalogue du code

M8 · NUIT 22.11.2026 · lot n°998 (E2 de n°826, m4/t41-vw04-maske-v2-1114 ; commit 0e086a6f3a non repris en prod). Client seul, **sans migration, sans changer aucun droit effectif**.

## Befund (prod fd93c08627)

- `personal.gesundheit_lesen` est un droit du serveur : catalogue `20261028030000` l.1268 (art `lesen`), semis `040700` + `030100` ; porteurs en prod (baseline `supabase/baseline/rollenrechte-produktion.json`) : administrator, geschaeftsfuehrung, verwaltung, teamleiter, einsatzleiter.
- Le client le lit (`src/modules/verwaltung/medizinSicht.js` `liestGesundheit`, masque des données de santé), mais `src/lib/rechteKatalog.js` ne le porte pas : `standardRollen()` rend `null`, `rechteVorschau()` (catalogue du code) l'oublie même pour un porteur, l'écran des droits ne le montre que si `rechte_katalog` a été lu, et « Module je Profil » sans catalogue serveur ne connaît pas son standard.

## Pourquoi une clé

Le standard du catalogue nourrit `hatRecht` / `rollenMitRecht` **avant** la lecture de la table (et si elle échoue) : `hatRecht(name, d, repli)` lit la table, sinon `standardRollen(name)`, sinon `repli`. Aujourd'hui `standardRollen("personal.gesundheit_lesen")` = `null`, donc `liestGesundheit` retombe sur `GESUNDHEIT_REPLI` (Administrator, GF, Verwaltung). Avec l'entrée, le repli devient le standard du serveur : **le Teamleiter et l'Einsatzleiter lisent les données de santé en clair pendant la fenêtre « table pas lue »** (ils les lisent déjà une fois la table lue, puisque le serveur leur donne le droit). C'est un droit effectif changé dans cette fenêtre : donc sous clé AUS.

`liestGesundheit` n'est pas touché : le garder strict sous AN (repli ≠ standard) contredirait le banc `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` (« chaque liste de repli = le standard du catalogue »). Décision à prendre à l'allumage : accepter que le repli suive le serveur (5 profils), ou laisser la clé AUS.

## Deux positions

`app_config.read_from["rechte:gesundheit_lesen_katalog_1122"] = "an"` — **seulement `"an"`**. Absent, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS.

| État | Comportement |
|---|---|
| **AUS (défaut)** | catalogue du code d'hier, octet pour octet ; `liestGesundheit` d'hier (table, sinon Administrator, GF, Verwaltung) |
| `"an"` | une entrée de plus en fin de catalogue (`art lesen`, groupe « Personal & Kosten », texte de 030000 l.1268, standard = les 5 porteurs du serveur, `unentziehbar []`) ; `rechteVorschau`, `standardRollen`, la marque « Standard » et « Module je Profil » sans catalogue serveur la voient. Table lue : `liestGesundheit` inchangé ; table pas lue : repli = les 5 porteurs du serveur (+ TL, EL) |

Hors de `RECHT_HINTER_SCHALTER` : RechteMatrix montre déjà la ligne lue du serveur, AUS comme AN (rien n'est caché). `scripts/w4/rechte-saat.mjs` : le droit est dans `NACH_W4` et `SERVER_VORHANDEN` (le bloc W4 de 030000 reste byte-égal sous AN).

## Allumer / revenir

Allumer : `update public.app_config set value = value || '{"rechte:gesundheit_lesen_katalog_1122": "an"}'::jsonb where key = 'read_from';`
Revenir : `update public.app_config set value = value - 'rechte:gesundheit_lesen_katalog_1122' where key = 'read_from';`

Clé client seule : pas d'entrée dans `ETAT-CIBLE.json` (registre des gardes serveur).

## Banc

`src/__tests__/m8-nuit-1122/gesundheit-lesen-katalog/gesundheit-lesen-katalog.test.js` : AUS = aujourd'hui (3 cas), AN = corrigé (9 cas : table lue, aucun droit changé ; table pas lue, seul TL/EL changent, B6). Rouge sur fd93c08627 : 5/12 ; vert après : 12/12.
