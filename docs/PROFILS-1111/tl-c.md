# PROFIL Teamleiter · axe C (collisions) — candidate du train 30 @2a8b95bc09

Local seulement : build de prod (`vite build`, Supabase factice), monde PGlite de la boot-bank (toutes les migrations, RLS),
PgRest local, Chromium, `TZ=UTC`, réseau coupé hors 127.0.0.1 (requêtes étrangères : 0). Compte `p-rolle-teamleiter@bank.test`,
second compte `p-rolle-einsatzleiter@bank.test` (Dispo) dans un autre contexte sur la même base. Harnais :
`scripts/profils-1111/tl-c-lib.mjs` (plusieurs contextes, journal des écritures par contexte, temps réel JOUÉ sur
`app_state_signal`, réponse retenue / perdue / coupée). Chaque cas compte les écritures en base.

Droits d'écriture du Teamleiter (train 30, `SCHREIB_BEREICHE`) : durchfuehrung, zeitbefund, ln_anforderung, dateien, anschlaege,
entscheidung(+vorschlag), berichte_lesen, dokumentation, antraege (pas abwesenheit), nachrichten, chat_gruppen, sakra, koordination,
ziele, akte, dokument-senden, qm_freigabe, nichtkonformitaet(*), dossier, kette, erfahrung, verlauf, stammdaten_import, meldungen,
lesequittung. PAS : plan, material, bestaetigung, fahrgemeinschaft, unterkunft, abwesenheit (ordre du 24.10, décision 6/10).
→ Material, Fahrgemeinschaft, Bestätigungen, Unterkunft, Einsatztabelle : lecture seule, pas de collision d'écriture possible.

## Écran × scénario × résultat

| écran | scénario | écritures mesurées | résultat |
|---|---|---|---|
| Durchführung | double tap « ✓ Durchgeführt » (2 clics dans la même tâche) | 1 × state:durchfuehrung, 1 évènement, 1 cloche | OK |
| Durchführung | double clic souris sur la ligne suivante | 1 × state:durchfuehrung | OK |
| Durchführung | TL ✓ ligne A pendant que EL ✓ ligne B, bases périmées | TL POST 201 ; EL POST 400 puis PATCH 200 (reprise) | OK, les 2 lignes tiennent |
| Durchführung | même ligne : TL ✓, EL (périmé) ✗ Nicht durchgeführt | — | = **P051-F4** (déjà routée ; à rejouer au delta) |
| Durchführung | ✓ ligne A, réponse retenue 4 s, ✓ ligne B avant le retour | 2 PATCH 200 | OK, aucune ligne perdue |
| Durchführung | réponse du serveur perdue après écriture | 1 PATCH (pas de rejeu) | OK, 1 ligne, 1 évènement |
| Durchführung | deux onglets du même TL, même ligne ✓ deux fois | 1 PATCH | OK |
| Durchführung | « Alle offenen als durchgeführt bestätigen » ×2 + « Alle bestätigen » ×2 | 3 lignes, 1 écriture groupée (+1 reprise) | OK |
| Durchführung | hors ligne ✓, puis retour réseau | 0 | refus voulu (décision H3, mois illisible = clos) ; texte = P012-3 ; toast affiché 2 fois (observé aussi en P015, non compté) |
| Präsenz-Kontrolle | EL corrige « Ist bis » 19:02→15:20 ; temps réel reçu ; TL traverse la ligne avec Tab sans rien taper | 3 écritures (ist, zeitbefunde, notifv2) + 2 Verlauf | **PR-tl-c-01** MAJEUR : 19:02 réécrit, correction perdue |
| Präsenz-Kontrolle | EL (pas encore rafraîchi) pose « Ist bis » d'une personne dont TL vient de poser « Ist von » | 1 PATCH 200 | « von » du TL perdu (même racine, dans la fiche PR-tl-c-01) |
| Präsenz-Kontrolle | TL ↔ EL, deux personnes, bases périmées | 1 + 2 PATCH | OK, les deux heures tiennent |
| Präsenz-Kontrolle | Entrée ×2 puis Tab | 1 × state:ist | OK |
| Präsenz-Kontrolle | double clic « 🟢 anwesend » | 1 × state:anwesen | OK (le blur du champ voisin a réécrit une Ist périmée = PR-tl-c-01) |
| Präsenz-Kontrolle | EL ouvre « 🔴 abwesend », tape le motif ; pendant ce temps TL pose « 🟢 anwesend » (temps réel reçu) ; EL valide | 1 PATCH 200, aucun message | **PR-tl-c-02** MAJEUR : présence écrasée en silence |
| Zeiterfassung | double clic « Speichern » | 1 jeu d'écritures, 1 « Gespeichert. » | OK (bouton fermé pendant l'écriture, = P012/P022) |
| Zeiterfassung | TL tape 16:00 sans enregistrer ; EL enregistre 15:45 ; temps réel | 0 | **PR-tl-c-03** MAJEUR : la frappe du TL est remplacée par 15:45, « Speichern » grisé, aucun mot |
| Alle Aufgaben | « Zuweisen » double clic / réponse lente + 2e clic / TL et GF créent en même temps | 1 / 1 / 2 Aufgaben | OK (Entrée dans le titre n'envoie pas : voulu) |
| Alle Aufgaben | même Aufgabe : TL ajoute une Unteraufgabe, GF (périmé) « In Bearbeitung » | 2 + 2 PATCH | OK, les deux tiennent (fusion par champ) |
| Alle Aufgaben | même Aufgabe : TL « Blockiert » + motif, GF (périmé) « Stornieren » | 1 + 1 PATCH | OK tranché : `todoStatus` relit l'état frais, la transition est permise, `statusVerlauf` garde « blockiert » et son motif (koordination/repository.js:437-500) |
| Alle Aufgaben | GF supprime, TL (périmé) « Blockiert » | 1 PATCH refusé | OK : « Aufgabe nicht gefunden », pas de résurrection |
| Alle Aufgaben | double clic « In Bearbeitung » | 2 PATCH, 1 état | OK (idempotent) |
| Alle Aufgaben | « ✓ Erledigt » d'une Aufgabe d'une autre Abteilung | 0 | refus clair « Nur die zuständige Abteilung … » (axe F, pas une collision) |
| Ziele | double clic « Speichern » | 1 Ziel | OK |
| Team (Ganzes Team) | Entrée ×2 | 1 message | OK |
| Team (Ganzes Team) | réponse lente : A, puis B + Entrée pendant l'envoi de A | 1 message | **PR-tl-c-04** MAJEUR : B effacé du champ au retour de A, jamais envoyé, aucun mot |
| Team (Ganzes Team) | réponse perdue après écriture | 1 message | OK (id stable, pas de doublon) |
| Team (Ganzes Team) | hors ligne puis retour | 0 | OK : texte gardé dans le champ, « Keine Verbindung … erneut versuchen » |
| Team (Ganzes Team) | deux onglets, même texte envoyé depuis chacun | 2 messages | OK (deux gestes voulus) |
| Präsenz-Kontrolle | hors ligne 30 s : Ist von 07:20, puis retour du réseau (60 s observées) | 0 au retour | ni doublon ni rafale ; rien n'est envoyé : garde H3 du mois illisible (comme la Durchführung hors ligne, = P012-3). Le bandeau « Deine Eingaben werden gespeichert und später gesendet » promet le contraire : déjà observé en P015 (non compté, décision H3) |
| Abweichungen & Maßnahmen | « Erfassen » double clic / réponse lente / réponse perdue + nouvel essai | 1 / 1 / 1 | OK |

Pas joués, et pourquoi :
- Material, Fahrgemeinschaft, Bestätigungen, Unterkunft, Einsatztabelle : lecture seule pour le Teamleiter (ordre du 24.10, décisions 6 et 10) — aucune écriture, donc aucune collision.
- LN anfordern (double tap) = **P032-5** ; Dokumentation « Senden » deux onglets = **P028-3** ; Mein Konto deux onglets = **P020-F8 / P050-F1** ; Anträge (décisions d'autrui) = **P025-F7 / P095-F2** : déjà routées, non refaites (anti-répétition) ; leur preuve au train est le poste des fenêtres M2.v*.
- « Ses propres Anträge » : le profil Disposition n'a pas d'écran de dépôt d'Antrag pour lui-même (les Anträge sont ceux des Mitarbeiter) — rien à jouer.
- Team : CSS tenu par M2.hotfix-team-css ; ici seulement les collisions d'écriture.

Relevés : `docs/PROFILS-1111/mesures/tl-c-durchfuehrung.json`, `tl-c-praesenz.json`.

Observé une fois, non reproduit, non routé : après 26 s hors ligne sur la Durchführung (la déduction « Aus dem Wochenplan abgeleitet : 2 Leistungsnachweis(e) · 2 Checkliste(n) » tombée pendant la coupure), plusieurs dizaines de `rpc/dokument_setzen` au retour du réseau ; rejoué à 20 s et à 31 s : 0. Domaine de M2.p-off-c.
Relevés : `mesures/tl-c-durchfuehrung.json`, `tl-c-praesenz.json`, `tl-c-koordination.json`, `tl-c-aufgaben.json`, `tl-c-team.json`, `tl-c-abweichungen.json`, `tl-c-offline.json`.
