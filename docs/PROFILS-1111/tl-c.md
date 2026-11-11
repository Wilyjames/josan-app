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
| Präsenz-Kontrolle | TL 🟢 anwesend, puis EL (périmé) 🔴 abwesend + Grund | 1 PATCH 200 côté EL, aucun message | voir PR-tl-c-02 (en cours) |
| Zeiterfassung | double clic « Speichern » | 1 jeu d'écritures, 1 « Gespeichert. » | OK (bouton fermé pendant l'écriture, = P012/P022) |
| Zeiterfassung | TL tape 16:00 sans enregistrer ; EL enregistre 15:45 ; temps réel | — | la frappe du TL est remplacée par 15:45, « Speichern » grisé, aucun mot : voir PR-tl-c-03 (en cours) |

Relevés : `docs/PROFILS-1111/mesures/tl-c-durchfuehrung.json`, `tl-c-praesenz.json`.
