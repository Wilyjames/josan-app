# hotfix:chiffres_regler_1215 — les chiffres de la zone « Regler » justes sur les vraies données (REPRISE, 15.12.2026)

**Clé** : `read_from["hotfix:chiffres_regler_1215"] = "an"` — AUS par défaut (absente en prod le 15.12).
Module pur : `src/lib/hotfixChiffresRegler1215.js` (`chiffresReglerAn`, `wartenEinspruch`, `autopilotKacheln`,
`vorschauOhneDoppel`, `katalogSatzKlar`, `nichtsGemessen`, `verlaufNichtGemessen`, `autonomieHeld`, `stufe5LegendeKlar`,
`UEBERSICHT_ZEILEN`). Migration : `supabase/migrations/20261215121500_chiffres_regler_autopilot_einmal.sql`
(inverse : `supabase/rollback/20261215121500_chiffres_regler_autopilot_einmal_inverse.sql`).
Audit complet (inventaire, valeurs de la prod, contre-calculs) : `/home/user/audit-chiffres/regler.md` (hors dépôt).

**Rückweg** : clé absente ou ≠ "an" → les deux fonctions SQL rendent les nombres d'aujourd'hui, le client n'appelle rien
de ce module : l'app d'aujourd'hui, à l'octet (banc `src/__tests__/chiffres-regler-1215/chiffres-regler-1215-aus-octet.test.jsx`,
relevé fait sur cea39e9d30). Retour complet : poser l'inverse (les deux corps de 20261214120600 à l'octet).

## Ce que fait la clé

1. **Serveur — un geste, un compte** (`netz_autopilot_heute`, `netz_autopilot_je_bereich`) : un Vorschlag « motor_erledigt »
   est clos PAR un geste du moteur (`automatisch_aktion`), déjà compté parmi les gestes du moteur ; il n'est plus compté une
   seconde fois. Prod 15.12 : 16 → 13 (4 gestes + 9 Vorschläge « stufe3 »). Touche : la carte Autopilot (« Heute automatisch
   ausgeführt »), le Cockpit (« Heute erledigt »), la phrase du Katalog, la carte d'un Bereich (je_bereich).
2. **Autopilot — Wartet / Einspruch** (`AutopilotKarte.jsx`, `netzCockpit.js`) : « Wartet wirklich auf dich » dit
   « 12 entscheidest du · 53 mit laufendem Einspruch » ; « Einspruch läuft » compte tous les Einsprüche (53 de la liste + 27
   pas du Netz = 80) ; le clic montre les 53 de la liste ; « Std. » au lieu de « Stunden ».
3. **Selbstständigkeit** (`selbst.js`, `SelbstWahl.jsx`) : l'aperçu de la Stufe 3 ne compte plus les 661 « nach deinem Ja »
   dans « bleiben bei dir » (0 + 661 + 104 = 765) ; « 765 Aktionen im Katalog » (le Katalog a 1535 lignes : 765 Aktionen,
   489 Entscheidungen, 281 Meldungen) ; « heute 13 durch das Netz der Abläufe ausgeführt » (le compteur ne couvre que le Netz).
4. **Autonomie premium** (`AutonomiePremium.jsx`) : aucune ligne mesurée (`zwilling_autonomie_messung` vide) → « Verlauf
   4 Wochen: nicht gemessen » et le chiffre de tête « nicht gemessen », jamais « 0 ausgeführt » / « 0 bereit » ; le pied dit
   « 1.535 Zeilen im Katalog · 736 jederzeit auf Stufe 2 » ; Stufe 5 : « 3 Zeilen mit eigener Schwelle, 0 davon jetzt
   freigebbar, 0 auf Stufe 5 » au lieu de « 3 Zeilen möglich ».
5. **Übersicht premium** (`UebersichtVerlaufPremium.jsx`) : « Katalogzeilen 3.116 » devient « Zeilen je Profil (zusammen) ·
   eine Zeile zählt in jedem ihrer Profile » (602 lignes sont dans plusieurs profils).

6. **Regelkreis premium** (`premium/RegelkreisPremium.jsx`, signalé par un autre audit) : l'unité des deux Kennzahlen est
   écrite « Std. » à la source (hier : « h », que `einheitText` traduisait déjà en « Std. » à l'écran — rendu inchangé).

Ordre des mondes PGlite : la migration repose les deux lecteurs de 20261214120600 ; partout où un banc laisse 120600
dehors, elle est laissée dehors avec elle (ajout de liste : team-t2k/_welt.js, vertretung, g6 + BLEIBEN, a16c, geld-stufe1,
paie-schritt, rouge-t4, echt-alles, echt-anwenden).

Fichiers existants : lignes COMPLÉTÉES, aucune ajoutée. NetzCockpit.jsx, App.jsx, AssistentFrage.jsx intouchés ; paie
intouchée, aucune donnée de paie lue. Mise en page inchangée (mêmes tuiles, mêmes éléments).

Bancs (`src/__tests__/chiffres-regler-1215/`, UTC et Europe/Berlin) : `chiffres-regler-1215.test.jsx` (AN, or à la main,
rouge 9/9 sur cea39e9d30) ; `chiffres-regler-1215-aus-octet.test.jsx` (AUS = cea39e9d30 à l'octet, trois formes AUS) ;
`chiffres-regler-1215-migration-pglite.test.js` (AUS 16, AN 13, inverse à l'octet, droits inchangés). Données inventées.
