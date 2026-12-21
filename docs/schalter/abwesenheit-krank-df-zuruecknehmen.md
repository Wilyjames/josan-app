# Interrupteur · `abwesenheit:krank_df_zuruecknehmen` — le constat corrigé retire sa Krankmeldung (ba04-8, P03c)

M1.a2-ma, gel 39 (ordre M4 via M5). Client seul, **aucune migration**. **Standard AUS.**

## Clé
`app_config.read_from["abwesenheit:krank_df_zuruecknehmen"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/abwesenheit/krankDfSchalter.js` → `krankDfZuruecknehmenAn()` (carte illisible = AUS).

## AUS (défaut) = la prod d'aujourd'hui, mot pour mot
« ↩ Feststellung zurücknehmen » (Durchführung) remet le constat à « offen ». La Krankmeldung `krank-df-…` que le
constat « nicht durchgeführt — krank » avait ouverte reste « eingereicht » (« zu klären ») chez la Verwaltung.

## EIN
Quand un constat « nicht durchgeführt — krank » repasse à « offen » (`durchfuehrungRepository.setzen`), sa
Krankmeldung krank-df **encore ouverte** est retirée par la porte `abwesenheitTor.ausDurchfuehrungErledigen` :
status « storniert », motif « Durchführung korrigiert », qui et quand, ligne de Verlauf `antrag_zurueckgezogen`.
- Une Krankmeldung déjà **accordée** ou **refusée**, ou saisie à la main (sans `quelle: "durchfuehrung"`), ne bouge pas.
- Mois clos ou porte refusée (profil sans `abwesenheit`) : rien n'est retiré, la Verwaltung reçoit une cloche
  « Durchführung korrigiert — Krankmeldung prüfen ».
- Krankmeldung krank-df **absente** (porte refusée à la création, Krankmeldung saisie à la main) : la même cloche,
  motif « keine offene Krankmeldung » (T41, NON paiea39-r …t9ej : sinon aucun avis ne sortait).
- « durchgeführt » → « offen » ne touche à rien.

## Qui perd / gagne quoi
Personne ne perd un droit. EIN évite qu'une Krankmeldung sans objet attende la Verwaltung (et déclenche une Lohnfortzahlung si elle était confirmée par erreur).

## Banc
`src/modules/abwesenheit/__tests__/ba04-8-krank-df-zuruecknehmen-schalter.test.js` (AUS + EIN, par la vraie porte de la Durchführung ; rouge sans l'appel).
Porte elle-même : `ba03-ba04-8-krank-df-zuruecknehmen.test.js` (déjà au gel).

## Écran à vérifier (local, clé EIN)
Durchführung : constater « nicht durchgeführt — Krank gemeldet », puis « ↩ Feststellung zurücknehmen » ; Anträge (Verwaltung) : la Krankmeldung est « storniert ».

## 1 geste = 1 avis (T41)
Avec `durchfuehrung:krank_zurueck_melden` (H3) aussi EIN, le retour à « offen » suit ce seul chemin : H3 ne sonne pas en plus. Banc `src/modules/durchfuehrung/__tests__/ba04-1-geste-1-avis.test.js`.
