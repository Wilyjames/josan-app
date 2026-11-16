# Interrupteur `durchfuehrung:krank_zurueck_melden` (T41 · P1 P20 = P4 PN-06, part H3)

Lu par `read_from["durchfuehrung:krank_zurueck_melden"]` (`src/modules/durchfuehrung/krankZurueck.js`). **AUS par défaut** : tout reste comme aujourd'hui.

AN : quand un constat « krank » est repris en Durchführung, la Verwaltung en est avertie (cloche), pour que la Krankmeldung déjà posée ne reste pas seule à dire le contraire.

Écran : Durchführung (constat de la Schicht) ; cloche côté Verwaltung.

## 1 geste = 1 avis (T41, décision M4)
Ce geste croise `abwesenheit:krank_df_zuruecknehmen` (ba04-8, gel 39). Règle : jamais deux avis pour un geste.
- ba04-8 EIN, constat krank → « offen » : le chemin ba04-8 seul (retrait de la Krankmeldung, ou sa cloche de repli si la porte refuse ou si la krank-df est absente) ; cette cloche-ci ne sonne pas.
- ba04-8 AUS : cette cloche sous sa propre clé (les deux AUS = le gel, aucun avis).
- krank → « durchgeführt » ou autre motif : ba04-8 n'y touche pas, cette cloche reste l'avis unique.
Banc : `src/modules/durchfuehrung/__tests__/ba04-1-geste-1-avis.test.js` (8 cas, rouge sans la garde ; 2 cas « krank-df absente » rouges sans le retrait de `!zr.fehlt`).
