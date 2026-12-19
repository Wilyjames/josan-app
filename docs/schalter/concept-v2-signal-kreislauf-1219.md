# `concept:v2_signal_kreislauf_1219` — V2 · Signal-Kreislauf: wer und wann je Zustand, „nicht gelesen“, eine Meldung = eine Zeile (plan 1217, compte 3, fenêtre K-R4)

**Profil** : jedes Profil mit der Ansicht „plan“, das ein V2-Signal bekommt; Büro-Profile sehen den echten Namen, wer gelesen / übernommen / ausgeführt / geprüft hat, ein Mitarbeiter sieht nur „Du“, sonst „eine Person“.

**Clé** : `read_from["concept:v2_signal_kreislauf_1219"] = "an"` — AUS par défaut (absente). Lue par `v2SignalKreislaufAn()`
(`src/modules/v2/anschluss/kreislauf.js`). Effet seulement avec `concept:v2_signal_zustaende_1218` AN (les quatre marques),
`concept:v2_signale_1218` AN et `concept:v2_echte_daten_1217` AN.

**Déjà là (non refait)** : `concept:v2_signal_zustaende_1218` (R4 de V2-RACCORD : table `v2_signal_marken`, quatre marques, lien
« Dossier im Wochenplan V2 », rattachement V1 par identifiant) et `concept:v2_signal_zyklus_1219` (« ausgeführt » / « Ergebnis
geprüft » déduits de la trace). LISTE-RESTE-V2-1218 §E R4 ; concept V2 §12.3 r. 1 et 3, §12.2.

**AN** :
- chaque état du cycle dit **avec qui et quand** : « Gelesen: Anna Muster, 19.12.2026 08:15 · Übernommen: offen · … »
  (`kreislaufSchritte`). « wer » : profil du bureau (15 profils BUERO, `namenSicht.js`) → le vrai nom : fiche Mitarbeiter du
  compte (Stammdaten déjà chargées), sinon le nom du COMPTE tel que Team le montre (RPC existante `team_namen_lesen('dispo_gruppe')`,
  lue par `dispoteam/komm/teamNamen.js`, hors paie, chargée à la demande au bureau seulement ; une adresse n'est jamais un nom) ;
  soi-même → « Du » ; sinon (noms non lus, refus) « eine Person ». Un Mitarbeiter ne reçoit jamais le nom d'un compte. Jamais un identifiant. « wann » : TT.MM.JJJJ hh:mm,
  heure de Berlin ;
- état non lu : **« nicht gelesen »** (au lieu de « neu ») dans « Meine Signale » et dans le dossier ;
- un état posé dont « qui/quand » n'est pas lisible (migration non posée, marque déduite par la trace) : « nicht gelesen »
  (rien d'inventé) ;
- **un fait, une ligne** (12.2) : une seule ligne par dossier dans « Meine Signale » ; l'escalade adressée au même profil rejoint
  la ligne du dossier (« Eskalation an dich ») ; une cloche V1 rattachée PAR IDENTIFIANT et lue compte comme « Gelesen: in der
  Glocke, <date> » (une cloche marquée lue par le jour de référence ne compte pas) — la cloche reste dans la Glocke ;
- le lien vers le dossier (« Dossier im Wochenplan V2 », `ziel`) reste celui de R4.

**Migration** (écrite, JAMAIS appliquée par la fenêtre) : `supabase/migrations/20261219681900_v2_signal_kreislauf_1219.sql`
(inverse : `supabase/rollback/20261219681900_v2_signal_kreislauf_1219_inverse.sql`, ajoutée à la liste NACH de
`src/modules/tagesbericht/__tests__/vertretung-pglite.test.js`). Huit colonnes `<état>_von` (compte) et `<état>_ma`
(profiles.mitarbeiter_id), posées par un déclencheur À PART (`trg_v2_signal_marken_wer`) au premier passage de l'état, jamais réécrites.
Le déclencheur des dates (`v2_signal_marken_vorwaerts`, 20261218595400 F39 B2 : date posée par la BASE) n'est pas touché. Droits de la table inchangés.
Sans la migration, la clé AN lit les colonnes de R4 (repli) et dit « nicht gelesen » pour « wer ».

**Empfehlung: an** (avec `concept:v2_signal_zustaende_1218`, après pose de la migration 20261219681900).

**Rückweg** : clé absente ou ≠ "an" → `kreislaufZeilen` n'est pas appelé, la lecture de la table garde les colonnes de R4,
« Meine Signale » et le dossier identiques à l'octet (banc AUS + contre-épreuve). En base : l'inverse retire le déclencheur
« qui » et les huit colonnes (celui des dates, 595400, reste) (les « qui » par état sont perdus ; dates et marques restent).

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune donnée de paie lue ni montrée ; aucun dossier Geld touché.

## Standardwerte (valeurs par défaut)
Rien à régler par l'utilisateur. Valeurs posées : format « TT.MM.JJJJ hh:mm » heure de Berlin (`kern/zeit.js` `berlinTeile`) ;
profils du bureau = liste BUERO de `namenSicht.js` (15 profils) ; mots « nicht gelesen », « offen », « in der Glocke », « eine Person »
(concept §12.3, règles d'écran du plan 1217).

**Banc** : `src/modules/v2/anschluss/__tests__/kreislauf-k-r4-1219.test.jsx` (UTC + Europe/Berlin, sous surveillant),
`src/modules/v2/anschluss/__tests__/kreislauf-k-r4-1219-pglite.test.js` (migration dans un monde inventé).
