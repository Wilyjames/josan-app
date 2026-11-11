# PARCOURS 022 — Einsatzleiter · Leistungsnachweise et heures (11.11.2026) — RAPPORT FINAL (arrêté sur ordre)


**Où je m'arrête :** arrêt sur ordre du coordinateur après 3 fautes prouvées. **Prochaine étape :** rejouer la saisie « 16:00 + Entrée » de la Präsenz-Kontrolle (mesure f8), puis minuit / fin de mois à horloge simulée, « Situation bestätigen » / « Kontrolle abschließen » / « wieder öffnen », « Letzten Schritt zurücknehmen ».

Doublons connus, cités sans banc refait : Ist d'une Schicht à venir par la saisie à la main (P092-1, corrigée 9754e51a7a — vérifiée en jeu : refusée) ; Ist 07:00–07:00 (P012-2 — vérifiée : refusée). P022-3 est le **même défaut par un autre chemin** (la reprise en masse « nach Plan » n'appelle pas la garde de P092-1).

| id | gravité | écran et geste | obtenu → attendu | cause fichier:ligne | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| P022-1 | MAJEUR | Durchführung › Zeiterfassung › kasten 14.11.2026 (à venir) › « Kasten durchgeführt » › « Befunden » ; Board › Präsenz-Kontrolle Fr 13.11 › « 🟢 anwesend » | « Befundet: 1 », `state:durchfuehrung` = durchgefuehrt ; présence « anwesend » écrite sans un mot → refus « Diese Schicht hat noch nicht stattgefunden … » (comme l'Ist, IST_IN_DER_ZUKUNFT), rien écrit | `src/modules/zeitbefund/repository.js:400-410` (`qualifizieren`), `:624-633` (`durchfuehrungSetzen`) : aucune garde du jour ; `zeiterfassung.js:405-473` | voir l'en-tête du banc (deux lignes remplacées, garde `t > heuteIso()` pour anwesend/durchgefuehrt ; les gestes de masse sautent la ligne future en la nommant) | zeitbefund (porte de durchfuehrung) | `src/__tests__/parcours-022-1111/p022-1-durchfuehrung-praesenz-zukunft.rouge.test.js` |
| P022-2 | MAJEUR | Durchführung › Zeiterfassung › ligne › « Klärung » (actif, badge 1) | deux toasts « Klärung im LN-Management · <Name> » + « Leistungsnachweise — Diese Ansicht ist für dein Profil nicht freigegeben (Einsatzleitung) », rien ne s'ouvre, `zugriff_verweigert` au Verlauf à chaque clic → bouton fermé avec motif pour un profil sans vue « ln » (Einsatzleitung, Lohn) | `src/legacy/App.jsx:5776/5868/5879` passe `onKlaerung={zbKlaerungOeffnen}` (App.jsx:4305 `go("ln")`) à tout profil ; `src/modules/zeitbefund/components/Zeiterfassung.jsx:1029` le transmet tel quel | Zeiterfassung.jsx l.50 importer `DISPO_ALLOW` ; l.1029 `onKlaerung={(DISPO_ALLOW[drole] \|\| []).includes("ln") ? onKlaerung : null} />` ; l.1285 motif « Klärungen führt das LN-Management — von hier aus nicht erreichbar. » (ou côté hôte `allow.includes("ln")?zbKlaerungOeffnen:null`, une pour une) | zeitbefund | `p022-2-klaerung-fuehrt-ins-verbot.rouge.test.jsx` |
| P022-3 | MAJEUR | Durchführung › Zeiterfassung › KW 46 › kasten « 15.11.2026 » (dimanche, à venir) › « Planzeiten übernehmen » › « Übernehmen » | « Übernommen: 1 », `state:ist` = 06:00–14:00 pour une Schicht dans 4 jours → la ligne est sautée avec le motif IST_IN_DER_ZUKUNFT (la saisie à la main le refuse déjà), rien écrit | `src/modules/zeitbefund/repository.js:1129-1131` (`kastenNachPlan` : seuls mois clos et « schon erfasst » sont jugés ; `istPlausibelPruefen` n'est pas appelée) | l.1129 → `const v = clean(z.von), b = clean(z.bis); const zt = String(z.tag \|\| "").slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(zt) && zt > heuteIso()) { uebersprungen.push({ name: clean(z.person && z.person.name), grund: tt(IST_IN_DER_ZUKUNFT) }); continue; }` | zeitbefund | `p022-3-nach-plan-zukunft.rouge.test.js` |

Monde de banc local (scripts/r33/boot-bank : PGlite + toutes les migrations + seed, compte `p-rolle-einsatzleiter@bank.test`), build de prod servi sur 127.0.0.1, Playwright, réseau bloqué hors 127.0.0.1. Bureau 1366×768 et téléphone 390×844. Horloge réelle (mercredi 11.11.2026, ~02:06–02:22 Berlin).

## Gestes joués sans faute
- Connexion Einsatzleiter ; menu : Bestätigungen, Durchführung (Board + Zeiterfassung) ; pas de vue LN (voulu).
- Zeiterfassung : Ist 07:00–15:30 (« Gespeichert. », écart +0:30) ; Nachtschicht 20:00–04:30 → ±0:00, Vorschlag 8 h 00 ; double tap Speichern → une seule écriture.
- Freigeben, Stunden abrechnen, An den Nachweis, An die LNW-Vorbereitung, Monat abschließen : fermés pour ce profil, chacun avec son motif.
- Korrektur : libellés allemands, « Uhrzeit war falsch erfasst » + Begründung avec emoji → rangée `zeit_falsch`.
- Mois clos (octobre fermé dans le banc) : Ist du 26.10 → boîte « Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht » ; espaces seuls → bouton fermé ; motif valide → écrit.
- Präsenz-Kontrolle, champs Ist : « 5,5 », « 25:00 », « 😀 », « 7 », vide → « Zeiten im Format HH:MM » ; 07:00–07:00 → refus « 0 Std. » ; 07:00–23:30 → refus « Mehr als 14 Std. ».
- Abwesenheit über einen Zeitraum : 2026-11-31 → « kein gültiges Datum » ; fin avant début → refus ; dates « 20.11.2026 » acceptées ; nom inconnu → refus nommé ; Urlaub → part en Antrag.
- Hors ligne (téléphone) : bannière « Kein Netz … später gesendet », Ist rejouée au retour du réseau.
- Deux onglets : l'onglet figé relit avant d'écrire, aucune case d'autrui perdue (dernier écrit gagne sur la même case).
- Téléphone : aucun débordement horizontal (scrollWidth 390) ; Präsenz-Kontrolle en défilement interne (max-height), lisible.
- Board Bestätigungen (stellvertretend) : lecture, compteurs cohérents avec le cockpit (0/7 Schichten, 0/5 personnes).

## Points ouverts, avec ma recommandation la plus prudente (pas comptés comme fautes)
- La cloche « Abweichung Ist/Soll » (`zeitbefund/repository.js:505-517`, décision ZF-04) sonne l'Einsatzleitung pour SA propre saisie, alors qu'elle ne peut pas freigeben : la diriger vers Lohn/LNM/GF ou exclure l'auteur ? — **recommandation :** ne pas sonner l'auteur de la saisie (le reste de ZF-04 inchangé) ; à défaut, laisser tel quel.
- Constats NÉGATIFS à l'avance (abwesend / nicht durchgeführt sur un jour futur) : passent aujourd'hui. **Recommandation :** les laisser passer (une absence connue à l'avance est réelle) ; ne refuser que les constats positifs, comme le banc P022-1.
- Präsenz-Kontrolle : une saisie « 16:00 » + Entrée a semblé ne s'écrire qu'au geste suivant (refusé), puis la valeur précédente s'est réaffichée (mesure f8, non reproduite proprement — interrompue par l'ordre d'arrêt). À rejouer avant d'en faire une faute.
- Recharger une adresse (/durchfuehrung/kw46-2026) rouvre « Lage » : décision du 05.11 (déjà portée par 020 F1).

## Pas joué (arrêt sur ordre)
- Minuit / fin de mois à horloge simulée (Nachtschicht qui devient « beendet » à 04:31), « Situation bestätigen » / « Kontrolle abschließen » / « wieder öffnen » en Einsatzleiter, « Letzten Schritt zurücknehmen », téléphone pour Korrektur/Klärung.
- Artefacts du monde de banc écartés : toutes les semaines copient la même (même `sid`), d'où des Zeitbefunde partagés entre semaines ; le 403 REST du premier enregistrement `state:zeitbefunde` (passe ensuite par `app_state_eigen_schreiben`).

## Bancs (codes de sortie)
- `TZ=Europe/Berlin npx vitest run src/__tests__/parcours-022-1111/ --maxWorkers=4` → exit 1 voulu : 3 fichiers ROUGES VOULUS (P022-1 : 2 rouges + 1 témoin vert ; P022-2 : 2 rouges + 2 verts ; P022-3 : 1 rouge + 1 témoin vert).

Aucun fichier existant modifié ; App.jsx / styles.js / roles.js : 0/0.
