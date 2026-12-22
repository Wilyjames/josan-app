# `fix:lesung_vollstaendig_1222`

**Clé** : `read_from["fix:lesung_vollstaendig_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucun droit élargi.
**Profil** : tous ceux qui voient la Kette der Stunde (Planspiel, Lage, Leitstand, Mein Zwilling).
**Rückweg** : clé absente, illisible ou ≠ "an" → les lectures rendent le même objet qu'hier. SQL : `update public.app_config set value = value - 'fix:lesung_vollstaendig_1222' where key = 'read_from';`

**Pourquoi** : la même semaine donnait « Bestätigt 82,5 Std. » ou « 75 Std. ». Rejoué dans l'app montée (`scripts/c2-lesung/reihenfolge.mjs`, monde inventé) :
1. **La cause mesurée.** Quelques secondes après l'ouverture, l'app retire elle-même le « bestätigt » d'une personne krank (`abwesenheitAbgleichen`) et l'écrit sur le serveur. La porte en mémoire (`lib/woche.js`) n'en savait rien : la ville ouverte gardait 82,5, la suivante disait 75.
2. **Un second chemin, lu dans le code, pas vu dans l'app montée** : le Leitstand n'attendait pas cette porte. Une lecture revenue avant elle comptait toute Schicht comme bestätigt, et ce résultat restait en mémoire.

**AN** (`src/lib/lesungVollstaendig1222.js`) :
- la lecture n'est rendue qu'avec cet état. Au-delà de 11 s, ou si sa lecture est tombée, le Wochenplan est « nicht gelesen » : aucun chiffre provisoire, et aucune semaine n'est écrite dans l'historique depuis un état incomplet ;
- un état posé sur une lecture tombée (repli vide) n'est jamais pris pour « rien de bestätigt » ;
- ce que l'app écrit elle-même (`abwesenheitAbgleichen`) entre aussitôt dans la porte ;
- une confirmation arrive, ou l'état manquant est lu : les écrans ouverts recalculent d'un coup, toutes les gares ensemble ;
- si une des preuves (Durchführung, Ist, Anwesenheit, LN) est tombée, les gares 4 à 6 disent « nicht gemessen » ensemble, jamais un chiffre partiel ;
- une semaine dont la lecture est tombée est « nicht gelesen », pas « 0 Std. ».

**Fichiers** : `src/lib/{lesungVollstaendig1222,useLesungVollstaendig1222,weltGuete1222}.js`, `host/plan1222/quellen/lesungStadt.js` (neufs) ; `src/lib/{einsatzWelt,leseFehler}.js`, `leitstand/laden.js`, `stundenKetteLaden.js`, `leitstandPremium/modell.js`, `bestaetigung/repository.js`, `host/appDaten.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/lib/__tests__/lesung-vollstaendig-1222.test.js` (toutes les permutations des lectures).
**Standardwerte** : 11 s d'attente ; 0,3 s de regroupement avant de recalculer.
**À allumer avec** : `fix:planspiel_quellen_halten_1222` (la dernière valeur bonne reste avec son heure). Seule, elle marche aussi.
**Reste ouvert** : si le Soll ou l'historique tombe, le Soll revient à sa valeur de départ sans le dire. « Bestätigt » baisse sans dire pourquoi quand l'app retire une confirmation ; le motif est dans les Planungs-Fälle.

## Pose — Empfehlung

**Empfehlung: an.**
