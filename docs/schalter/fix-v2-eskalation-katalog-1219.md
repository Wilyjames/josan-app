# `fix:v2_eskalation_katalog_1219` — Ausfall et Schwere Meldung : porteur et escalade depuis le catalogue (fenêtre P, 19.12.2026, audit A13)

**Clé** : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:v2_eskalation_katalog_1219"`. Seule la valeur `"an"` allume ; absente, illisible ou autre = AUS.
Côté CLIENT seulement : aucune fonction serveur, aucune migration, aucune écriture, aucun envoi neuf.
**Rückweg** : clé AUS → `propagation/benachrichtigung.js#signaleBilden` rend exactement ce qu'il rendait hier (banc `propagation/__tests__/audit-1219.test.js` ①). L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Profil** : Erster Empfänger laut Signalkatalog (z. B. Einsatzleitung) handelt bei „Schicht ohne Besetzung“ / „Schwere Meldung“; Eskalation an die Geschäftsführung nach Frist. Kein Lohn. Rechte unverändert.

**Pourquoi** (DOSSIER 12-05, 12-18) : pour « Schicht ohne Besetzung » (`nicht_verfuegbar`, art `ausfall`) et « Schwere Meldung » (`terrain_alarm`, art `arbeitsunfall`), le porteur était le premier profil de la liste copiée du serveur (`SERVER_PROFILE`) : la Geschäftsführung. Or c'est aussi le profil d'escalade, et l'escalade ne part que si ce profil ne réagit pas déjà. L'escalade ne partait donc jamais, et la Einsatzleitung n'était qu'observatrice.

**Ce que fait la clé** (`src/modules/v2/propagation/audit1219.js`, pur) :
- le porteur (« du handelst ») = le premier destinataire du type du catalogue des signaux (`signale1216/signalPlan.js`) : `nicht_verfuegbar` → `schicht_ohne_ersatz`, `terrain_alarm` → `ma_notfall` ; seulement s'il est dans la liste du serveur ;
- le profil d'escalade = le dernier palier de ce type (`paliersVon`) ;
- l'escalade part à l'échéance (frist atteinte, résultat non vérifié), jamais avant ; un dossier de santé est escaladé sans son contenu (`ohneInhalt`), comme hier ;
- la liste des profils qui réagissent n'est pas réduite : chacun garde son signal ;
- aucun nom de rôle dans le code : tout vient du catalogue. Les autres événements : la règle d'hier.

**Lignes complétées, aucune ajoutée** : `benachrichtigung.js` l.28 (import), l.58 (porteur), l.75-76 (escalade).
**Profils** : aucun droit neuf ; le destinataire reste un PROFIL, jamais une personne ; jamais la paie.
**Banc** : `src/modules/v2/propagation/__tests__/audit-1219.test.js` (UTC et Europe/Berlin).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: an** — le porteur et l'escalade viennent du catalogue des signaux au lieu d'une liste copiée ; aucun droit neuf, jamais la paie, canal inchangé.
**À allumer avec** : `concept:v2_signale_1218` (les signaux V2).
**Standardwerte** : aucune valeur à poser (Quelle : `signale1216/signalPlan.js`, le catalogue existant).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
