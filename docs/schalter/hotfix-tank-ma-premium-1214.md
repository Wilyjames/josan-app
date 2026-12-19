# hotfix:tank_ma_premium_1214

**Clé** : `read_from["hotfix:tank_ma_premium_1214"] = "an"` (AUS par défaut). Lue côté client seulement
(`src/modules/maB3/tankPremium1214.jsx`, `tankPremiumAn()`). Ordre de la propriétaire, 14.12.2026 : « ça doit rendu premium »
— l'écran Tank du Mitarbeiter, au téléphone.

**AUS** : aucun attribut, aucune classe neuve ; le balisage d'hier octet pour octet (vérifié sur les quatre cas : vide,
abgelehnt, offen, solde > 0, avec et sans Fahrt dans la semaine).

**AN** (affichage seul — aucun calcul, aucun montant, aucune donnée touchés) :
- l'ordre : le Kraftstoff-Konto, puis « Meine Anfragen », avant « Meine Woche » et l'archive ;
- une carte VIDE (« Meine Woche » sans Fahrt, archive sans semaine) devient une ligne discrète, avec le même titre et le
  même texte (rien n'est caché) ; une semaine avec Fahrten reste la carte entière ;
- l'aide de « Meine Anfragen » tient en une ligne (« Neueste zuerst · Fragen im Chat Kraftstoff ») ; corriger ou retirer
  une Anfrage reste dit par les boutons de sa feuille ;
- le compteur des Anfragen est un badge ; « Verlauf » sans écriture n'est plus un lien (« Verlauf: noch keine Buchung ») ;
- solde POSITIF (H2) : « Guthaben zu deinen Gunsten. Fragen dazu im Chat Kraftstoff. » au lieu de « Kein offener Betrag. »
  (faux dès que le solde dépasse zéro) ; le signe seul décide, aucun calcul ; solde négatif et zéro : les phrases d'hier.
  H3 : la feuille « Mein Konto » (TankBlattKonto.jsx) reçoit la même phrase du parent (prop `saldoSatz`, AN et solde > 0
  seulement ; absente = la phrase d'hier). Son bandeau « ne pas éditer à la main » était périmé : converti à la main depuis
  c009632a0d, à ne pas régénérer ;
- espacements resserrés ; sous l'en-tête collant du téléphone, le contenu passe en fondu (plus d'ombre coupée net).
Feuille : `src/modules/maB3/tank-premium-1214.css`, bornée sous `[data-tank-premium="1214"]`.

**Banc** : `src/__tests__/hotfix-tank-ma-1214/tank-ma-premium.test.jsx`.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaAntraege`).
