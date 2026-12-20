# concept:v2_wiederaufnahme_1220 — V2 · Ausführung : Wiederaufnahme eines gescheiterten Auftrags und ausdrückliche Korrektur (concept 14.4, l. 1043 et l. 1045)

**Clé** : `read_from["concept:v2_wiederaufnahme_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`wiederaufnahmeAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → `wiederZeilen` rend [] : l'écran est celui d'avant : arbre, texte et appels identiques à l'écran rendu clé absente,
avant et après « Rückgängig … » (banc). Aucune migration, aucune écriture, aucun envoi.

**Pourquoi** : le concept 14.4 dit : « Conserver la confirmation de la voiture, suspendre les actions dépendant du logement et proposer un autre lit » (l. 1043), et
« Certaines actions, comme un message déjà reçu, nécessitent une correction explicite » (l. 1045). Jusqu'ici, un ordre tombé ne montrait que le texte
« Neu entscheiden », et `wasRueckgaengig` (ausfuehrung/wiederaufnahme.js) n'était relié à aucun écran.

## Ce que fait la clé
- **Reprise partielle** (dossier dont l'ordre est tombé : Fehler, Nein, Einspruch) : une ligne « Wiederaufnahme — Behalten: … · Aussetzen: … · Vorschlag: … ».
  Le stockage réel porte UN ordre par dossier : les dossiers du **même objet** sont lus comme les parties d'une même exécution.
  - Behalten : les ordres exécutés du même objet (option choisie, date d'exécution TT.MM.JJJJ HH:MM, heure de Berlin) ; sinon « kein ausgeführter Auftrag zum selben Objekt ».
  - Aussetzen : les ordres du même objet qui attendent encore ; leur dépendance à la partie tombée n'est pas stockée → « Abhängigkeit nicht gelesen ». Rien n'est suspendu en base.
  - Vorschlag : les autres options du dossier tombé (« andere Option: … ») ou « keine andere Option im Dossier », puis la suite de `teilStand`.
- **Correction explicite** (jamais un retrait silencieux) — l'écran MONTRE la correction à envoyer, il ne l'envoie pas :
  - ordre exécuté dont le geste ne se défait pas : « Nicht umkehrbar: nur eine Korrektur ist möglich… · Zu senden (Josan sendet nichts selbst): Korrektur: „<geste>“ vom <date> gilt nicht mehr. » ;
  - à l'ouverture de « Rückgängig … » : « Schon empfangen: nicht gelesen — Rückgängig zieht nichts still zurück… » + la correction à envoyer ;
  - ordre déjà rückgängig : « Zurückgenommen; schon empfangen: nicht gelesen — … » + la correction à envoyer.
  - geste illisible : « Korrektur: nicht gelesen ».

## Empfehlung
**an** — lecture seule des champs déjà reçus (dossiers stockés, registre des gestes) ; aucun envoi, aucune écriture.

## À allumer avec
`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218` (déjà an en prod). Indépendante de `concept:v2_ausfuehrung_basis_1220`.

## Ce que la clé ne fait PAS (manque : MIGRATION, non écrite)
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Suspendre réellement une partie d'ordre, lier un ordre à celui dont il dépend, savoir si un message a été REÇU : rien de cela n'est stocké. Il faudrait une
  migration (dépendance entre ordres et état « ausgesetzt » dans zwilling_auftraege / zwilling_entscheidungen, accusé de réception) — signalée à COORD3, non écrite.
- Le coût et l'autorisation d'une annulation (l. 1043, 2e phrase) : autre lot (`concept:v2_storno_bedingungen_1220`).

## Fichiers
`src/modules/v2/ausfuehrung/wiederaufnahme1220.js` (neu, voisin : `operationAusDossier`, `teilStandAusDossiers`, `korrekturStattRueckzug`, sur `teilStand` et `wasRueckgaengig` de wiederaufnahme.js, qui ne change pas — ausfuehrung/index.js garde exactement ses exports) ·
`src/modules/v2/ansicht/ausfuehrung/wieder1220.js` (neu) · `schalter.js` (+ clé) · `V2Ausfuehrung.jsx` (2 lignes AJOUTÉES, marquées `/*wieder1220*/`, 0 ligne retirée) ·
`src/modules/v2/pilot/plan.js` (1 ligne). V2MeinZwilling.jsx et MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-wiederaufnahme-1220.test.jsx` (8) : pur ; AUS = écran rendu clé ABSENTE dans le même processus,
identique aux variantes « aus », « AUS », « », « AN », « true », une valeur illisible et un lecteur qui lève ; le texte de V2Ausfuehrung.jsx ne porte que 2 lignes marquées (lu, rien écrit) ; AN : reprise, correction montrée, aucun appel de plus, aucun id.

## Standardwerte
Dates en heure de Berlin, TT.MM.JJJJ HH:MM ; « même objet » = égalité exacte du champ objekt du dossier ; aucune valeur figée.
