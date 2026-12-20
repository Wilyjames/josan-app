# concept:v2_ausfuehrung_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_ausfuehrung_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → les portes de `src/modules/v2/ausfuehrung/tore.js` rendent `aus` pour toute opération ; aucun
écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre l'exécution sous contrôle V2 (lot T-A vague 2, concept V2 ch. 14) : portes Autopilot par
opération (paie interdite à tout niveau, Lexoffice/geld/externe → humain), revérification juste avant d'agir
(`vorpruefung`), exécution idempotente par les portes existantes (`ausfuehren`), reprise après échec partiel
(`wiederaufnahme`), « action ≠ résultat » (`wirkung`). Rien n'est exécuté sans main injectée par l'appelant.

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-A.md`.

## Voreinstellung (§2bis, C2-EINSTELLEN-B, lot 23, 18.12.2026)

**Empfehlung: an.** Fichier voisin `src/modules/v2/ausfuehrung/voreinstellung.js` (ajout seulement ; tore.js inchangé) :
- niveau par domaine non lu → **2** (« Josan schlägt vor ») : `STANDARD_STUFE` (`autonomie/zulaessigkeit.js:40`), le même que le serveur
  (`zwilling_selbst_stufe_mit`, coalesce(…, 2)). Un défaut ne donne jamais plus d'autonomie : le mode reste « vorschlag » ;
- délai d'opposition 24 Std. : `EINSPRUCH_MINUTEN` (`tore.js:35`), déjà posé ; au plus 25 gestes par passage (`tore.js:37`).

Banc : `src/modules/v2/__tests__/einstellen-b-1219.test.js` (même sortie qu'avant, paie toujours « verboten »).
Lohn/Projekte : manuell, auf Wunsch des Chefs (paie verboten, Geld/Lexoffice/externe → Mensch).
