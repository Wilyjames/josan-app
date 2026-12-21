# `v2:outbox_idb` — die Warteschlange der Eingaben in IndexedDB statt localStorage (EXT-31 P06, 28.10.2026)

**Clé** : PAS dans `read_from` : drapeau LOCAL de l'appareil, `localStorage["v2:outbox_idb"] === "1"` (`src/lib/outboxIdb.js`, `OUTBOX_SCHALTER`,
lu une fois par onglet par `outboxIdbAn()`) ; utilisé par `src/lib/storage.js` (`outboxAnstossen`). Éteint par défaut (décision coordinateur #20, 28.10.2026).
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`).
Source du texte : en-tête de `src/lib/outboxIdb.js`.

**Profil** : jedes Profil auf dem Gerät, auf dem der Schalter gesetzt ist; sichtbar ändert sich nichts, nur der Speicherort der noch nicht gesendeten Eingaben.

**Ce que fait la clé** (en-tête de outboxIdb.js) : la file `ausstand:schreiben` (un objet JSON réécrit en entier à chaque saisie dans localStorage)
passe en IndexedDB, une entrée par clé, une transaction par saisie ; la copie mémoire reste la vérité de l'onglet. Migration au premier départ allumé :
entrées copiées, relues, comparées, puis la clé localStorage devient `ausstand:schreiben:migriert` (sauvegarde, rien n'est effacé).
Repli : IndexedDB absent ou en échec → la file repart en localStorage, entière.

**Rückweg** : retirer le drapeau (`localStorage.removeItem("v2:outbox_idb")`) → au prochain onglet, le chemin inverse (IndexedDB → localStorage, vérifié,
puis la base IndexedDB vidée) ; l'app est identique à celle d'aujourd'hui. Données : la sauvegarde `ausstand:schreiben:migriert` reste ; aucune migration serveur.

## Valeurs par défaut
Aucune valeur à régler : base `josan-outbox`, magasin `ausstand`, marque `ausstand:outbox-idb` (constantes de outboxIdb.js).

**Empfehlung: aus** — reste éteint tant qu'aucune mesure sur appareils réels (Safari iOS, navigation privée) n'est écrite : drapeau par appareil, hors de la carte read_from,
il ne s'allume pas par la console des clés. Ni paie ni projet.
