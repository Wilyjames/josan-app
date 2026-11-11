**Arrêt (ordre du coordinateur) :** 6 fautes posées en bancs rouges. **Prochaine étape :** minuit/fin de mois (horloge simulée), Plan als PDF, Zeiterfassung, données anciennes.

# PARCOURS 051 — Lohnbuchhaltung · Plan, Einsätze, Schichten, Einsatzsteuerung (WIP, arrêt ordonné)

Local seulement (build de banc, monde PGlite, Playwright, réseau bloqué hors 127.0.0.1), 390×844 et 1366×768.

| id | gravité | écran et geste | obtenu → attendu | cause | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| F1 | MAJEUR | Bestätigungen, ligne d'un MA (plan envoyé, téléphone) → « WhatsApp » | lien actif pour un profil sans droit `bestaetigung` ; wa.me s'ouvre, puis 2 toasts « Keine Berechtigung », state:erinner vide → aucun lien actif (comme la relance groupée l.580) | UnbestaetigtBoard.jsx:679 (lien non gardé par `darf`) | `tel && darf ? <a…> : tel ? <span title={REFUS_BEST}>WhatsApp</span> : …` | bestaetigung | unbest-whatsapp-ohne-recht.rouge.test.jsx |
| F2 | mineur | Präsenz-Kontrolle → « Situation bestätigen » par le Lohn | « vom Einsatzleiter bestätigt · P-Rolle-Lohn » → statut qui ne nomme pas l'Einsatzleiter | durchfuehrung/kontrolle.js:51 (ignore `elk.rolle`) | rendre « bestätigt » si `elk.rolle` ≠ einsatzleiter (+ couleur dans PraesenzKontrolle.jsx:45) | durchfuehrung | praesenz-bestaetigt-falscher-urheber.rouge.test.js |
| F3 | MAJEUR | Durchführung → Nicht durchgeführt « Krank gemeldet » | Krankmeldung refusée en 403 (state:antraege lu en part : `personal.gesundheit_lesen` manquant → porte eigen) ; résultat jeté, aucun retour → setzen rend `krankmeldung:{angelegt:false}` et l'écran le dit | durchfuehrung/repository.js:352 | garder le retour de krankAusDurchfuehrung, toast « Krankmeldung nicht angelegt — Verwaltung benachrichtigt » | durchfuehrung / abwesenheit | krank-aus-durchfuehrung-still.rouge.test.js |
| F4 | MAJEUR | deux onglets, même Schicht : A Durchgeführt, B (périmé) Nicht durchgeführt | B écrase A sans avertissement (payée → non payée) → refus « inzwischen festgestellt » | durchfuehrung/repository.js:242-262 | champ `gesehen` comparé à l'état relu | durchfuehrung | zwei-tabs-feststellung-ueberschrieben.rouge.test.js |
| F5 | mineur | Lage « 0/7 bestätigt » vs Wochenplan « ✓ 0/5 bestätigt » | même mot, deux unités (Schichten / Personen) → unité nommée | lib/smart/startTag.js:122 | `wort: "Schichten bestätigt"` (+ i18n) | smart | bestaetigt-zwei-nenner.rouge.test.js |
| F6 | mineur | Durchführung 390 px, Grund obligatoire | libellé « …NICHT VERGÜTET » coupé (nowrap, 347>315 px) → lisible entier | DurchfuehrungBoard.jsx:614 + `.kf-k` nowrap (styles.js:2734) | `white-space:normal` pour ce libellé (règle dans un module de style) | durchfuehrung | grund-label-390.rouge.test.js |

Hors app : `scripts/r33/boot-bank/welt.mjs` décale d'un jour les semaines après le passage à l'heure d'hiver si TZ=Europe/Berlin (tags « 08.11-14.11 », « Mo 08.11 ») — jouer le monde avec TZ=UTC.

Gestes sans faute : Wochenplan en lecture seule (boutons d'écriture désactivés, carte « Nur lesen »), recherche (texte, emoji + 300 caractères), Durchgeführt simple/double tap (1 écriture), Durchgeführt hors ligne puis retour (synchronisé), rechargement, « Alle bestätigen » (dialogue), Präsenz anwesend, Wochen-Übersicht/Wochenbilanz/Lage sans erreur console, aucun débordement de page aux deux tailles.

Non joué (arrêt ordonné) : minuit / fin de mois à horloge simulée, Zeiterfassung détaillée, Plan als PDF, données anciennes.
