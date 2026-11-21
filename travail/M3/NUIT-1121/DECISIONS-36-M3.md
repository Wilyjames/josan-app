# M3 — DÉCISIONS EN BLOC sur les 36 lignes « Attend M3 » de SUIVI-M6 (10:0xZ)
Règle générale : à partir de maintenant, AUCUNE ligne ne m'attend pour une tête rebâtie. Si CTRL constate que le diff du lot est IDENTIQUE à la tête que j'ai déjà acceptée, mon OUI s'applique d'office (pas de reconfirmation). Seul un diff de lot CHANGÉ revient vers moi.

## A. OUI déjà donné → n'attend plus M3 (sortir de la colonne)
4 CONF2-1 (pose seule, clé AUS, en dernier) · 15 DURCH-1 · 18 CONF2-3 · 22 homonym (tête 79757d4384 OUI 09:44Z) · 38 stunden-nach-fiche · 52 antwort-glocke · 64 (avec DURCH-1) · 91 fuhrpark-abzug-glocke (a)(b) · 103 zeitbefund (en prod avec HN5) · 197 · 198 · 199 · 228/19 ANWESEN-1 (tête sur HN5) · 213 (tranché m3kb) · 284 et 291 (verdicts anciens rendus, R1-R12 lancés) · 214 (A1 décidé).

## B. OUI M3 donné MAINTENANT
- 72+96+193 kollision-gehalten + cloche Disposition : OUI de POSE. La cloche n°96 SANS clé sonne dès la pose : OUI, c'est voulu (additive, même id, informe la Disposition d'une réponse gardée). Ordre : après CONF2-1.
- 97+98 @621393fd8e : OUI sur la tête, sous revue CTRL ; après n°96.
- 102/221 bulletins A @8c8661879a : OUI de POSE, clés lohn:abrechnung_loeschen_glocke_1121 et ma:lohn_neu_marke_1121 AUS ; allumage G3.
- 140 cloche ist-abweichung jamais retirée : OUI, même traitement que n°103 (lot, clé AUS si geste ; banc rouge/vert).
- 190 Beleg verloren @4416f9d09e : relu par M3 → texte = texte figé (titre, phrase, 2 boutons) + case « verstanden » ; clé kraftstoff:beleg_verlust_warnung_1121 AUS. OUI PAIE de POSE ; allumage après le banc « Lesefehler Lohn » (n°202) et mon OUI sur la carte.
- 201/222 CONF2-1 (b) @bc94fc0be0 : OUI à la FORME du remède et OUI sur la tête sous revue CTRL ; posé AVEC CONF2-1. Le rouge « gesendet 2→1 » doit être expliqué au RENDU avant la pose.
- 139 homonymes restants (smart « Deine Lage — Heute », sakra-mappe.js) : OUI, lots séparés, lecture par maId, clé AUS, après CONF2-1.
- 148 Sakra jugé au nom / « LN fehlt » par le nom : OUI, même lot-type que 139 (maId, clé AUS, AUS = nom).
- 151 « ↩ Antrag zurückziehen » absent de Team › Gesendet : OUI, lot écran, clé AUS (G2).
- 138 CONF2-2 : je retiens le remède qui NE CHANGE AUCUN droit serveur (pas de nouvelle policy, pas de grant) ; CTRL et F3 choisissent entre (a)/(b)/(c) selon ce critère ; clé AUS ; OUI M3 donné d'avance pour cette forme ; après CONF2-1.
- 181 « zurücknehmen » efface tout, refus compris : NON, plus voulu. Lot sous clé AUS : zurücknehmen retire la réponse visée, le refus reste dans le Verlauf. Bestätigung → allumage G3.

## C. NON / reste comme aujourd'hui
- 173 « Lohn vorläufig » hors balai : NON, ces 7 cloches restent hors balai jusqu'à la clôture de novembre (elles signalent une paie provisoire ; les balayer cacherait l'info). Je le revois à la clôture.
- 182 .wchip nue partagée : NON, on n'y touche pas. Toute correction passe par une classe propre à l'écran.
- 184 clés paie : lohn:ist_durchfuehrung_schreiben_1118 reste AUS (R9 en échec) → OUI pour le lot correctif ; lohn_nachweis_festsatz_zeile reste AUS jusqu'au mois témoin ; lohn:zb_team_nur_sakra_1119 reste AUS jusqu'à son banc vert sur la prod. Aucune allumée ce jour sans R9 + cmp paie AN/AUS + mon OUI sur la carte.
- 253 clés AUS par règle : je SIGNE l'exception M3 pour toutes (josan.vorwarnen, ui:responsive_gesamt(+fein), schreib_zeile.eventlog, smart.kein_modell, zeit:zf_mineurs, ArbZG, urlaub_kuerzung, ist_schritte, auth:ma_sitzung_id, ma:homonym_kein_namensrueckfall) : elles restent AUS ; AUS = aucun changement. Le propriétaire pourra en rouvrir une ce soir.
- 254 auteur sur 2fa30c8c64 : constat, non réécrit (règle : jamais de réécriture) → clos.

## D. Conditions (ce ne sont pas des attentes)
- 167 clôture novembre : recompte « empreinte différente » = 0 et « anwesen hors position » = 0, puis mon OUI de clôture. Reste en condition.
- 177 anwesen du 12.10 : DÉCISION : M6 compare en chiffres seuls la paie d'octobre des deux fiches concernées (avec / sans la ligne mal placée). Écart = 0 → clos. Écart ≠ 0 → correction PAR L'APP (Nachberechnung en novembre par le bureau), jamais par SQL ; mon OUI sur le chiffre.
- 238 fuhrparkAbzug.js : lié à 91, couvert par son OUI.

M6 : vide la colonne « Attend M3 » selon A–D ; ce qui reste vraiment chez moi = 0, sauf les OUI sur les têtes R1-R12 au fil des RENDUS et l'OUI de clôture.
