# Interrupteur `dokument:unterschrift_nach_freigabe` (train 41, P3 P76 K10.6b, 14.11.2026)

Reprise de feat/qcm-los-l2@0d1ef73e28, QCM K10.6b (Inhaber-Entscheid 30.10.2026) : « Seulement après validation » (⚠ retrait voulu).

- Où : `app_config.read_from["dokument:unterschrift_nach_freigabe"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/dokument/lnL2Schalter.js` ; src/lib/dokument/unterschrift.js (darfZoneUnterschreiben, sur une ligne existante) ; texte freigabe_vor_unterschrift dans objekt.js.

## AUS (défaut) : comme aujourd'hui
Le Mitarbeiter signe sa ligne ou la zone Sakra d'un LN-Entwurf non libéré.

## AN
Pour un LN (vorlage LNW-…), les zones ZEILE et FUNKTION (Mitarbeiter, Sakra) refusent `freigabe_vor_unterschrift` tant que la Fassung n'est pas libérée. Kunde et zones Büro : comme hier. RETIRE un geste : AUS jusqu'à l'allumage.

⚠ Sous AN, un LN DÉJÀ « gesendet » ou « zurück » qui n'a pas de Freigabe ne se signe plus par le Mitarbeiter (zones ligne et Sakra) : la Freigabe du LN-Management doit d'abord être posée sur cette Fassung. Avant l'allumage, compter ces LN (lecture seule) et les libérer, ou accepter qu'ils attendent la Freigabe. (Relecture a2-droits ②.)

Reconnaissance du LN : `istLnwVorlage` (lnwVordruck.js), comme le reste de unterschrift.js (relecture a2-droits ①).
Aucune migration. La part C2 de la source (droit séparé) est P93, couvert par LN-ORDRE W6 (ln:ordre_entscheid_ln).

## Banc
`src/__tests__/t41b-ln-a-1114/p76-postfach-l2.test.js` (AN et AUS).

## Écran
Profil MA/Sakra › signer un LN avant et après la Freigabe.

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
