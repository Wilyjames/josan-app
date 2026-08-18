PROTOCOL=v6
PHASE=P1 → **mode RETEST** (5 lignes `OPEN` : 2×`P2`, 3×`P3`)
CURSOR=**RETEST `P2` — un Kasten qui porte du matériel peut n'avoir AUCUN dossier au Postfach**
STATUS=✅ **TICK_CLOSED — les deux « Storno » sont départagés : celui qui ferme TOUTE la position
  le dit maintenant, et nomme chaque remise qu'il emporte.**
  ① **MESURÉ SUR ARTICLE JETABLE** (`FINALTEST Funkgerät` ; les 6 pièces de `P-TEST40-Kegel`, témoins
  du n°258, n'ont pas bougé) : deux remises sur la MÊME position `T12-B`, à DEUX porteurs — `23:41 ·
  2 · Bertan Bogazkaya`, `23:42 · 1 · Chris Tekoh`. Les deux boîtes au même instant : Übersicht →
  `Ausgabe stornieren?` **(singulier)** · `FINALTEST Funkgerät · 3 · T12-B` ; Journal → `Grund des
  Stornos?` · `… · 2 · T12-B`. **Même forme, deux portées, et aucune ne dit combien de remises
  tombent.** ② **LE GESTE, JOUÉ** : un seul `Stornieren` → les DEUX remises `STORNIERT` +
  deux `STORNO-RÜCKBUCHUNG` (2 + 1). **Le matériel de Bertan Bogazkaya est rentré par un geste qui
  ne l'a nommé nulle part** — la ligne ne dit que `👤 zuletzt bei Chris Tekoh`. ③ **DÉFAUT n°261,
  famille (ii)** : la cible était calculée APRÈS la confirmation ; elle devient une règle du module
  (`material/logic.js#stornoReichweite`) appelée AVANT la question, lue par l'annonce ET par
  l'exécution. **DÉCISION** : les deux branches de la file (nommer la portée / lister les Übergaben)
  prises ENSEMBLE — la décision commence au bouton, et le geste est sans retour par la Prüfung.
  ④ **APRÈS DÉPLOIEMENT** (`index-CdpKXgYp.js`, `script[src]` relu AVANT chaque geste) : `✕ Ganze
  Position stornieren` · boîte `Ganze Position stornieren?` · `3 Stück` · `⚠ Betrifft die GANZE
  Position — nicht nur eine Übergabe` · `2× Ausgabe:` + les deux remises NOMMÉES (`23:58 · 1 · Chris
  Tekoh`, `23:57 · 2 · Bertan Bogazkaya`). Exécuté : **mêmes effets qu'avant**, seule l'annonce a
  changé. **CONTRE-ÉPREUVE** : une position à une seule remise dit `1× Ausgabe`. **VOISIN** re-joué :
  le `↩ Storno` du Journal dit toujours `· 1 ·`, sa ligne seule. ⑤ **SOL RENDU** : `5 im Lager`, KPI
  `1 · 1 · 6 · 0`, `ECHTZEIT (29)`. Banc `n261` **15/15** (rouge-avant **15/15**) · `eslint` 0 ·
  suite **8 015 tests verts** · console **0** · réseau **1 063× `200`, 0 4xx/5xx**.
LAST_CLOSED=**RETEST `P2` deux « Storno »** + **`n261`** + **`P3` Verlauf/TEST 46** · `PASS-JOUE` · `FRESH`
NEXT_DEFECT=**n262** (candidat mesuré, voir OPEN_RETESTS) · LAST_COMMIT=`5d478fc` (poussé) ·
LAST_BUILD=**`index-CdpKXgYp.js`** · Version ID `5d1045b3-9165-4bcd-9b74-10f4f389b25b` ·
AUTH_STATE=**authentifié** (session retrouvée sur disque, Administrator ; aucun re-login)
OPEN_RESERVES=inchangées (`materialOffen` l. 3238 · `P0` paie sous compte non-Lohn · `RESERVE
  (donnée)` `state:lohnabschluss` · `RESERVE(compte)` écriture d'un rôle · TEST 8·10·11·12·15·16·23·
  24·46·56③·57·58 · n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite
  Kraftstoff · `schichtTor` · colonne 🏠) · REOPENED_CHAINS/AXES=aucun
OPEN_RETESTS=**5** : `P2` Kasten porteur de matériel sans dossier · `P2` bundle `index-CdpKXgYp.js`
  (Material-QR déjà relu dessus ; restent Lohn-Monat, Kraftstoff, Wochenplan, Projekte) · `P3`
  `DEFEKT` · `P3` **« par Mitarbeiter » — fait MESURÉ, candidat `n°262`** (deux porteurs → une ligne
  au nom du dernier) · `P3` `planNachricht`. STALE_PASSES=**aucune** · FLAKY_BLOCKERS=**aucun**
NEXT_ACTION=Ouvrir `KW 07 · 15.02-21.02.27` au Wochenplan et lire les jours de `T12-A`/`T12-C`
  (statut, Uhrzeit, Kunde, A-Nr) : vides ⇒ l'absence de dossier est correcte et se documente ;
  planifiés ⇒ du matériel réel est invisible dans le dossier de son chantier. ⚠ À nettoyer en fin
  de campagne : `P-N260-PROJEKT` + son `N-001`.
