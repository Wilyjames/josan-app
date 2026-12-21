# concept:v2_dossier_vier_sichten_1220 — „Meine Signale“: eine Akte gemeinsamen Ursprungs, jedes Profil sieht seinen Teil (Konzept §12.2, l. 906)

**Clé** : `read_from["concept:v2_dossier_vier_sichten_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/anschluss/dossierSichtenTor1220.js` lit la clé ; `signaleTor.js` `v2MeineSignale` appelle le raccord).
Il faut AUSSI les clés d'hier de « Meine Signale » (`concept:signale_v2_1216`, `concept:v2_signale_1218`, état réel déposé
`concept:v2_echte_daten_1217`) : sans elles, la liste est vide, comme avant.

**Profil** : alle Profile, die V2-Signale in „Meine Signale“ sehen — jedes nur mit dem Teil, den seine Rechte (Verlauf je Domäne,
`sicht.js leserAus`) schon heute öffnen. Ein Mitarbeiter: nichts Neues (ihm ist keine V2-Zeile adressiert ; er sieht nur sich selbst).

**Retour / Rückweg** : clé ≠ "an" → `akteZeileFuer` rend la MÊME ligne (identité) : « Meine Signale » à l'octet (banc : sérialisation
identique clé absente / « aus », pour chaque profil de la table standard, contre-épreuve AN). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.2 l. 906 : « Un empêchement du conducteur peut générer plusieurs faits légitimes. Le collaborateur voit sa mission, le parc voit
le véhicule, la coordination voit le groupe et le projet voit les heures exposées. Le système les relie à une origine commune sans effacer
leurs états propres. » Le moteur faisait un dossier par objet source (`propagation/dossier.js`), sans les relier entre eux à l'écran :
seule « Meine Signale » par profil, une ligne par dossier.

## Ce que fait la clé AN
- **Origine commune** : deux dossiers qui touchent au moins une même Schicht (engagement) forment une Akte (`aktenBilden`). Rien n'est
  fusionné : chaque fait garde son dossier et **son propre état** (celui de ses signaux ; plusieurs signaux : le moins avancé ; aucun
  signal : « nicht gelesen »).
- **Chaque profil voit sa part**, par les MÊMES droits que le Verlauf (aucun droit créé) : Schicht = droit plan (la coordination voit le
  groupe et les heures exposées « betroffen: n Std. ») ; Fahrzeug = droit fuhrpark (le parc voit le véhicule) ; Unterkunft, Material,
  Büro = leurs droits. Un fait d'un domaine que le lecteur ne lit pas est **absent** (pas même son existence).
- La ligne du dossier reçoit : « · Akte: n Fakten gemeinsamen Ursprungs (Fahrzeug: neu; Schicht: übernommen) · betroffen: 8 Std. ».
  Un seul fait lisible : rien n'est ajouté (la ligne d'hier). Le texte passe ensuite par le filtre de la ligne (`signalZeileSicht`).
- Jamais : un lieu, un nom, un id, un motif d'absence (un fait de santé reste « Schicht »), un montant. Ni paie, ni Projekte.
- Rien de neuf n'est lu ni écrit : dossiers et signaux viennent de `v2Signale`, déjà calculé par la porte.

## À allumer avec
`concept:signale_v2_1216` + `concept:v2_echte_daten_1217` + `concept:v2_signale_1218` (déjà AN en prod). Les états propres sont plus
parlants avec `concept:v2_signal_zustaende_1218` (marques lues), mais la clé n'en dépend pas.

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/dossierSichten1220.js` (neuf, pur : `aktenBilden`, `faktZustand`, `akteSicht`, `akteText`, `akteZeile`) ;
`src/modules/v2/anschluss/dossierSichtenTor1220.js` (neuf : clé, raccord) ; `src/modules/v2/anschluss/signaleTor.js` (lignes complétées,
aucune ligne ajoutée) ; ligne dans `src/modules/v2/pilot/plan.js`. `dossier.js` et `sichtbarkeit.js` : inchangés (fichiers voisins neufs).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/dossier-vier-sichten-1220.test.js` : AUS = octet (et identité) pour chaque profil de la table
standard ; AN = Akte, états propres, part par profil, contre-épreuves (droit retiré → fait absent ; Mitarbeiter → rien ; aucun lieu,
nom, id, motif ni montant) ; aucune écriture appelée.

## Standardwerte
Aucune valeur à régler. Une Akte = au moins deux dossiers reliés par une Schicht commune.
