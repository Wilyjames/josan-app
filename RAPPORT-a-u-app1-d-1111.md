# RAPPORT a/u-app1-d-1111 — A.u-app1 (porteur du jeton App.jsx), 11.11.2026

Base : origin/coord/train-ecrans-5 @c074bf6fbd (prod 31p). Seul fichier de code touché : `src/legacy/App.jsx`, par remplacements
(22520 lignes avant et après ; styles.js 21440 et roles.js 1901 ne sont pas touchés). Aucune migration.
Aucune ligne Co-Authored-By dans les commits.

## Wagon 1 — a/u-app1-d-w1-1111 @c56b6434e8 (rendu 20261111T174505Z-A_u-app1-A-h4vi)
| faute | correction | banc |
|---|---|---|
| P070-08 | saveInfo : le téléphone doit avoir 6 à 15 chiffres (normTel) ; sinon refus « Telefonnummer ungültig — … » | lot-c p070-08-telefon-ziffern |
| P015-F1 | setStatus : `.catch` sur `abwesenheitTor.entscheiden` → toast fehlerKlartext ; le préfixe `const tor=await …` est gardé | lot-c p015-f1-p095-f2-entscheiden |
| P095-F2 | message de refus : clef `abw:<id>:abgelehnt:<entschieden>`, nachrichtEinfuegen, un seul nouvel essai si setMsgs rend false | idem ; r31-schreibmatrix-luecken vert |
| P015-F3 + P095-F6 | openAEnt (antragEntscheidetWirklich) → `antraegeEntscheidbar` de la Lage ; `hierOffen` donné à la bande sur /antr | lot-c p015-f3-lage-antraege-entscheidbar |
| P077-1 | `gesendet` sort sans darfConf ni droit d'écriture bestaetigung/plan/verwaltung ; il rend toujours le verdict de setWaState | lot-c p077-1-wa-gesendet-nur-mit-recht |
| P095-F3 / P015-F9 | « Antrag genehmigen? » (ligne et carte) avec `gefahr:false` | lot-c p095-f3-genehmigen-ohne-papierkorb |
| P032-4 (tuile) | « ohne LN » = `ohneLnTage`, la même expression que la section 07 (lnTagGedeckt avec dokumente et sid) | lot-c p032-4-ohne-ln-eine-zahl |
| audit-knopf (part App.jsx) | « Datei wählen & hochladen » du LN porte un title pendant l'envoi | u-app1-d ln-hochladen-knopf-sagt-warum |
| P049-F2 | Ziel-Stunden : `type="text" inputMode="decimal"` | u-app1-d p049-f2-zielstunden-komma |
| P055-F3 | le motif d'un mois clos n'est demandé que si korrekturPruefen l'admet | u-app1-d p055-f3-f6-mois-clos-und-telefon |
| P055-F6 | la saisie téléphonique dit ce qui arrive à la Krank de CE profil | idem |

## Wagon 2 — a/u-app1-d-1111 (contient le wagon 1 par fusion)
| faute | correction | banc |
|---|---|---|
| P059-3 | un Funktionszusatz négatif est refusé, avec le motif | u-app1-d p059-3-4-p099-04-eingaben |
| P059-4 | un Vertragsvolumen ≤ 0 n'est pas écrit | idem |
| P099-04 | un code déjà pris par une ligne précédente est signalé | idem |
| 075-2 | `ANTRAG_META.abwesend` affiche « Abwesenheit » (neutre) | u-app1-d p075-2-p035-1-p094-02 |
| P035-1 | « → offen » demande confirmation et un motif obligatoire | idem |
| P094-02 | Bestand, Mindestbestand et QR-Anzahl en ZahlFeld | idem |
| 056-1 / P098-3 | le groupe de bulletins porte le nom des Stammdaten ; la recherche par nom le trouve | u-app1-d p056-lohnabrechnungen |
| 056-3 | un double tap est bloqué (upLaeuft) ; l'écriture part de la valeur fraîche | idem |
| 056-4 / P098-2 | seuls les PDF et les photos sont acceptés | idem |
| 056-5 | la question de suppression dit le mois en clair (monthLabel) | idem |
| P002-4 | « digital erfasst ✓ » de l'ancien MaPlan n'apparaît que si `useLnDigitalAn()` répond oui | u-app1-d p002-4-p062-digital-und-ist-rueckfrage |
| P062 (tranché) | saveIst demande confirmation avant d'enregistrer une Ist-Zeit improbable (istRueckfrage) ; il ne bloque pas | idem |

## Tranché (PROTOCOLE §5)
- **P077-1, sans interrupteur** : c'est déjà interdit côté serveur. S1 `20261103180000_s1_lesen_schreiben_schliessen.sql:152` : `state:wa` exige `schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|sonder.wa_bestaetigen`. L'écran ne tente plus une écriture vouée au refus.
- **P015-F3, sans interrupteur** : rien n'est retiré. La ligne de la Lage et son lien vers /antr restent ; seuls le verbe et le chiffre suivent la règle déjà appliquée aux boutons (darfEntscheiden = antragEntscheidetWirklich, décision n° 6).
- **P002-4, sans interrupteur** : c'est déjà interdit côté serveur (42501 à chaque tap tant que la porte `ln_ma_digital_an` dit non, décision n° 5). La question posée est celle du Plan maDesign2 en prod (`useLnDigitalAn`).
- **Témoin krank de P095-F3** : on garde le `gefahr` conditionnel de la prod, rouge quand des conséquences sont nommées et neutre sinon, par analogie avec P095-F3 (un accord n'est pas une suppression). Le témoin exécute maintenant la boîte (3 cas) au lieu de chercher le littéral `gefahr:true`.
- **Non refait** : F-080-6 (déjà couvert par P060-F5) ; P035-3 / P025-F1 (fondus autrement en prod) ; la seconde moitié de 075-2 (en prod, `antragZiel("abwesend")` nomme déjà les décideurs) ; les anciens audit-knopf :15291/:19303 et rollen-inventar :9858 (déjà fermés en prod).

## Lecteurs transposés (commits séparés, aucune borne montée)
p060-f4-f5-mein-konto, design-0311/lage-real, plan-als-bild, pr-dispo-c-14-wa-gesendet-kollision, audit1011-genehmigen-fragt-mit-rest,
ext09-ablehnung-eine-nachricht, p055-f1-vorschuss-gezaehlt, pr-ma-c-05-ln-ein-upload ; dans les bancs lot C copiés : la clef de recherche de p015-f1 et le témoin krank de p095-f3.

## FAUTES envoyées aux propriétaires
- audit-knopf-ohne-grund : kraftstoff KraftstoffBuchhaltung.jsx:52 et Wochenprognose.jsx:97 → M1.c-kraft ; material MaterialMiete.jsx:204 → M1.c-material.
- P067-2 / P067-3 / P057-1 : `dispoteam/komm/postfachZahl.js` n'existe pas, et TeamChat ne reçoit pas `fokusKonvId` → M1.t-dispoteam. La part App.jsx sera posée une fois leur livraison en prod.

## Rouges préexistants (rouges aussi sur la prod seule c074bf6fbd)
audit-schirm-rendu, wortlaut-459-keine-nativen-listen, parcours-015 tl-antraege-schirm, r3638 pult-antwort-empfaenger, u-prep1 p026-1.rouge,
u-prep1 p037-f3.rouge, wortlaut-477-notifikationen, diagnose praefixliste-faellt-nicht-hinter-dem-code-zurueck, verwaltung sim5-t6u-cascade-16.

## POINT D'ARRÊT
Les deux wagons sont rendus. Il ne reste qu'à poser la part App.jsx de P067-2/3 et P057-1, une fois les modules dispoteam en prod (FAUTE …ghhi).
