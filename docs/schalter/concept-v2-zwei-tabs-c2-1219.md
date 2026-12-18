# concept:v2_zwei_tabs_c2_1219 — V2 · deux onglets sur les écritures du compte 2 (compte 2, fenêtre C2-ZWEI-TABS-C2, lot F44)

**Clé** : `read_from["concept:v2_zwei_tabs_c2_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/kanal/zweiTabs.js` (`zweiTabsAn`), appelée par `src/modules/v2/kanal/chatEreignis.js` (`chatEreignisMelden`).
**Empfehlung: an** — elle n'ajoute aucune écriture : elle EMPÊCHE qu'un onglet efface sans message ce qu'un autre onglet vient d'écrire. Elle n'agit qu'avec `zwilling:chat_ereignis_1219` et `zwilling:ein_zustand_1213` allumées.

**Rückweg** : clé absente ou ≠ "an" → app identique : `chatEreignisMelden` fait exactement l'appel d'hier (même RPC, mêmes arguments, même réponse), sans lire ni écrire le stockage du navigateur, sans verrou (banc `src/modules/v2/kanal/__tests__/zwei-tabs-c2-1219.test.js` ①). Ce qui reste : dans le navigateur, une petite entrée `localStorage` par Baustelle signalée (`v2:zwei_tabs_c2_1219:chat_problem|baustelle|<hachage>` = la dernière date envoyée, jamais un texte ni un nom) ; elle n'est plus lue clé AUS et peut être effacée sans effet. Aucune migration, aucune donnée en base.

**Profil** : jedes Büro-Profil, das Problem-Meldungen aus dem Baustellen-Chat sieht (wie `zwilling:chat_ereignis_1219`); keine neue Ansicht, nur der Schutz gegen das stille Überschreiben zwischen zwei Tabs desselben Browsers.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La paie n'est pas lue (zweiTabs.js n'importe que `lib/schalterKarte.js`, banc ④) ; aucun projet, Auftrag, Nachtrag ni Angebot n'est touché.

## Le constat (recette `scripts/recette-c2-zwei-tabs-1219/zwei-tabs-c2.mjs`, méthode « deux onglets » de `scripts/recette-r7-1218`)
Chromium réel, le VRAI `chatEreignis.js` servi par vite, serveur PGlite (arbre entier des migrations), 0 hôte réel.
| Cas | Clé AUS | Clé AN |
|---|---|---|
| deux onglets : A écrit le 18.12, B (autre semaine) écrit le 11.12 sans relire | PERTE (la base garde le 11.12) | vert (B relit, n'envoie rien) |
| deux onglets : A écrit, le bureau ferme le fait, B écrit | PERTE (fait rouvert au 11.12) | vert (reste fermé) |
| hors ligne puis en ligne (B échoue, A écrit, B réessaie) | PERTE | vert |
| au même instant (A puis B 5 ms après) | PERTE | vert (Web Locks : l'un après l'autre) |
| double clic | vert (1 appel) | vert (1 appel) |
| deux appareils (deux contextes) | PERTE | PERTE — porte serveur, BESOIN COMPTE 1 |

## Ce que la clé fait
Pour l'appel `zwilling_ereignis_melden` seulement : un verrou par fait (`navigator.locks`, même nom dans tous les onglets), puis relecture de la dernière date envoyée avec succès (localStorage) ; une date qui n'est pas plus récente n'est pas envoyée (réponse `null`, comme « déjà fait »). Une date plus récente part toujours. Navigateur sans verrous ni stockage : l'appel d'hier.

## Valeurs par défaut posées (§2bis) et leur source
| Valeur | Défaut | Source |
|---|---|---|
| Ordre de deux dates | jour AAAA-MM-JJ (le plus récent gagne) ; sans date après une date : rien de plus récent | la frist de `chatEreignisse` = le jour du dernier message (`chatEreignis.js`) |
| Portée du verrou | un fait (`art|objektArt|objektRef`) | l'identifiant du fait du serveur (`ereignis:<art>:<objekt_art>:<ref>`, 20261213730700) |
| Durée de la mémoire | sans limite (une entrée par Baustelle signalée) | une date plus récente part toujours ; rien n'est bloqué à tort (banc ②) |

## Signal
Aucun signal créé : la clé n'émet rien de plus, elle retient seulement l'écriture qui ferait reculer la date.

## Les autres écrans du compte 2 (recensement)
- `ReelModi.jsx`, `V2Zwilling.jsx` : la marque « seit deinem letzten Besuch » (localStorage) — chaque onglet écrit ce qu'il AFFICHE ; le dernier affiché gagne par dessein : aucune perte (une différence déjà vue peut être remontrée une fois, jamais cachée).
- `BueroEcht.jsx`, `ReelModi.jsx` (serveur) : lecture seule (`zwilling_buero_offen_lesen`, tout autre RPC refusé).
- dossier, pilote, stamm-qualität, choix, inverse, terrain, Lage, Wochenplan-Band, Krise, Vergleich : lecture seule (`kopie: true`, `schreibt: false`).

## BESOIN COMPTE 1
`zwilling_ereignis_melden` (20261213730700, porte du compte 1, non redéfinie ici) : `frist = greatest(z.frist, excluded.frist)` et rouvrir seulement si la frist AVANCE. Banc `src/modules/v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js` (2 `it.fails` à passer en `it` après le correctif).
