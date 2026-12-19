# AUDIT-16 · 16.1 l. 1208 / 16.6 l. 1262 — l'exécuteur V2 sans appelant : constat et proposition (V2-RACCORD, 18.12.2026)

Ordre COORD 22:02 : « seulement le constat et la proposition, car le seul exécuteur est la Vernetzung ». Rien n'est codé ici.

## Constat (lu dans le code, branche reprise/v2-raccord-audit16-1218)

1. **Le moteur d'exécution V2 n'a aucun appelant.** `src/modules/v2/ausfuehrung/ausfuehren.js` (`ausfuehren(dossier, deps)`) n'est importé par
   aucun fichier hors de son dossier. Hors tests, `v2/ausfuehrung` n'est lu que pour des textes (`wirkung.js` NIVEAU_TEXT par
   `ansicht/selbst/faelle.js`) et pour la validation `vorAnwendung` (`anschluss/neuberechnen.js`, elle-même sans appelant, voir AUDIT-16 §16.8).
2. **Il ne garde rien.** En-tête l. 17 : « le dossier rendu est un NOUVEL objet ; l'appelant le garde où il veut (aucune table V2) ».
   Donc un AUS puis AN de `concept:v2_ausfuehrung_1216` n'a rien à reprendre : 16.6 l. 1262 (« reprise des dossiers ouverts ») n'a pas de support.
   Sans effet aujourd'hui, puisque rien ne part par la V2.
3. **Le seul exécuteur réel est la Vernetzung** (`src/lib/vernetzung/ausfuehren.js`, clé `vernetzung:ausfuehrer_1217`, migration
   20261217120400) : `stufeHandeln()` → ordres serveur `zwilling_auftrag_anlegen(p_geste, p_ablauf, p_schritt, p_entwurf, p_stufe, p_schluessel, …)`,
   lus par `zwilling_auftraege_lesen`, Ja/Nein, délai d'Einspruch (`vernetzung_tick` → « faellig »), exécution client
   `faelligeAusfuehren` (à l'ouverture de « Mein Zwilling »), Rückgängig. La table `public.zwilling_auftraege` porte
   **`schluessel text not null unique`** et un **statut** (vorschlag · wartet_ja · einspruch_frist · faellig · ausgefuehrt · fehler · …).
4. **Les deux parlent déjà la même langue d'idempotence.** La V2 calcule une clé déterministe par opération (`op.schluessel`,
   `dossier/entscheidung.js operationsSchluessel`) et demande, avant de répéter, `nachsehen(schluessel)` → da / nicht_da / unbekannt.
   La Vernetzung refuse un second ordre de même `schluessel` (unique) et sait le relire.
5. **Écart de vocabulaire.** Les mains V2 sont indexées par `op.geste` (« aufgabe », « tausch_umsetzen », « beleg_senden »,
   « lexoffice_freigabe ») ; la Vernetzung par ses gestes enregistrés (`gesten.js gesteRegistrieren`, 19 appels, ids « domaine.geste »).
   La correspondance n'existe pas (T-A §7 : « l'appelant fait la correspondance quand il câble »).

## Proposition (lot G1, sans nouvel exécuteur ni table V2)

- **La V2 ne reçoit pas d'exécuteur à elle** (16.2 l. 1222 « sans dupliquer les exécuteurs ») : `ausfuehren` reste le contrôleur
  (portes `tore.js`, `vorAnwendung`, ordre des opérations, « vérifier avant de répéter »), et ses **mains** deviennent des ordres Vernetzung :
  `haende[geste] = (auftrag) => AUFTRAG_PORTEN.anlegen({ p_geste: GESTE_V2_ZU_VERNETZUNG[geste], p_schluessel: op.schluessel, p_entwurf: auftrag, p_stufe, … })`
  — réponse « ok » si l'ordre est posé (ou déjà là), « belegt » / « abgelehnt » selon le refus serveur.
- **`nachsehen(schluessel)`** = `zwilling_auftraege_lesen` filtré par `schluessel` → « da » si l'ordre existe, « nicht_da » sinon, « unbekannt » sur erreur.
- **Le dossier ouvert est gardé par la table d'ordres** : un AUS puis AN relit les ordres par leurs `schluessel` (déterministes) et
  reconstruit l'état de chaque opération (`antwortEmpfangen`) — 16.6 l. 1262 satisfait **sans migration** ; l'exécution réelle, le délai,
  le Ja/Nein et le Rückgängig restent ceux de la Vernetzung (un seul chemin, déjà en prod sous sa clé).
- **À trancher (COORD / Chefin)** : la table de correspondance `GESTE_V2_ZU_VERNETZUNG` (4 gestes V2 aujourd'hui → gestes Vernetzung
  existants ; un geste sans correspondant reste « nicht ausführbar », dit) ; le niveau (`p_stufe`) que la V2 a le droit de demander
  (plafonné de toute façon par `gesteDeckel` côté client et par le serveur).
- **Clé** : nouvelle clé AUS (ex. `concept:v2_ausfuehrung_vernetzung_1218`) ; AUS = rien ne change (aujourd'hui : aucun appelant).
- **Bancs** : PGlite (vraie `zwilling_auftrag_anlegen` : deux envois de la même opération → un seul ordre ; AUS puis AN → le dossier relu
  depuis les ordres) ; Chromium (le dossier V2 ouvert dans l'écran, « Ja », l'ordre apparaît dans « Mein Zwilling »).
- **Taille** : 6-8 Std. (au lieu de 8-12 avec une table V2), aucune migration.
