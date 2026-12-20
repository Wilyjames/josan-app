# `concept:v2_empfaenger_pruefung_1220` — terrain : contrôler le destinataire réel et son remplaçant AVANT l'exécution (C3, 20.12.2026)

**Clé** : `read_from["concept:v2_empfaenger_pruefung_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement, sur la
carte que les contrôles reçoivent déjà (`src/modules/v2/autonomie/empfaenger1220.js#empfaengerPruefungAn`, « an » strict).
Aucune lecture serveur, aucune migration.

**Profil** : kein eigener Bildschirm — Prüfung im Motor (tore.js, zulaessigkeit.js). Wer heute die Prüfung „Könnte von allein
laufen“ sieht (Geschäftsführung, Bildschirm Selbst), sieht den neuen Grund; ein Mitarbeiter sieht nichts Neues.

**Retour** : concept V2, partie B, §14.5, l. 1059 (RESTE-CONCEPT-1220, ref 14-34), famille Terrain : « Le destinataire réel et son
éventuel remplacement sont à contrôler. » Avec l'ordre de vérification du §14.6 (point 2 : droit, périmètre, délégation, avant
l'exécution). Ordres n°70 point 2 et n°72 de COORD2.

**Pourquoi** : ni `ausfuehrung/` ni `autonomie/` ne contrôlait le destinataire ni son remplaçant avant l'exécution.

**Ce que fait la clé AN**
- Portée : les gestes du terrain (domaine ou module « terrain ») et toute opération qui déclare un champ `empfaenger`.
- Entrée : ce que les lecteurs ont DÉJÀ lu — `empfaenger: { gelesen, abwesend, vertretung?: { gelesen, keine?, abwesend? } }`.
- `ausfuehrung/tore.js#torPruefen` : juste AVANT « allein » (après le Ja, ou au niveau 4–5), sans destinataire lisible →
  `vorschlag`, « Empfänger nicht gelesen: nur Vorschlag. » ; destinataire « Abwesend » → le remplaçant est contrôlé : non lu,
  aucun, ou lui aussi « Abwesend » → `vorschlag` avec la raison ; remplaçant présent → « allein » avec `empfaenger: "vertretung"`.
- `autonomie/zulaessigkeit.js#gesteZulaessig` : même contrôle, en blocage du point 2 (« Recht und Umfang »), ou en hinweis quand le
  remplaçant prend le pas.
- Le contrôle n'AJOUTE qu'un blocage : tout ce que la prod bloque reste bloqué, à l'identique (banc ③).
- Seulement « Abwesend », jamais un motif d'absence ; aucun nom, aucun identifiant dans les textes.

**Empfehlung: an** — il ne fait qu'empêcher une exécution vers un destinataire non vérifié ; rien n'est écrit, envoyé ni affecté.

**À allumer avec** : `concept:v2_ecran_selbst_1217` (écran hôte, AN en prod) ; `concept:v2_ausfuehrung_1216` pour le chemin
`torPruefen`. Tant qu'aucun lecteur ne fournit `empfaenger`, un geste du terrain reste « Empfänger nicht gelesen » : c'est voulu
(l'exécution attend une lecture du destinataire).

**Rückweg** : clé absente, illisible ou ≠ "an" → aucun appel du contrôle : `torPruefen` et `gesteZulaessig` rendent le même JSON
(banc ①, référence calculée dans le même processus). En base : rien n'est écrit, rien à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Les protections propres (paie, Lexoffice, argent, fournisseur externe) passent
avant ce contrôle, inchangées ; Projekte n'est pas touché.

**Fichiers** : `src/modules/v2/autonomie/empfaenger1220.js` (neuf, pur, aucun import) ; `src/modules/v2/ausfuehrung/tore.js` (un
import, le contrôle avant les deux « allein ») ; `src/modules/v2/autonomie/zulaessigkeit.js` (un import, le contrôle « ②bis ») ;
`src/modules/v2/pilot/plan.js` (1 ligne, phase erweiterung).

**Bancs** : `src/modules/v2/autonomie/__tests__/empfaenger-pruefung-1220.test.js` — ① clé AUS = référence (clé absente), à l'octet,
sur une grille des gestes réels de l'inventaire et des gestes connus ; ② clé AN : « Empfänger nicht gelesen », « Abwesend »,
remplaçant ; ③ aucun déblocage ; ④ textes sans motif ni nom, module pur. UTC et Europe/Berlin, sous la wache stricte.

**Standardwerte** : aucun seuil ; portée = domaine ou module « terrain », ou champ `empfaenger` déclaré.
