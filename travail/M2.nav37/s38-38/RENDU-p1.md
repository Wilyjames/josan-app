# Captures interrupteurs du 38 — paquet 1 (M2.nav37, 14.11 10:16Z)
Code : PROD origin/coord/train-ecrans-5 @86cba9abef, en LOCAL seulement (vite build, monde PGlite scripts/r33/boot-bank/welt.mjs, double PostgREST ; aucun appel vers staging ni prod). Cadre : piège v2 @497c453ffc, **tentatives sortantes : 0**.
Outil : copie locale NON committée de src/__tests__/allumage-37-rendu/rendu-serveur.mjs (+ 1440, clair/sombre par le bouton de l'app, nouvelles clés). Modes de prod repris de prod-read-from-1112.json pour chaque clé. Chaque écran : AUS puis EIN, 390 et 1440, clair et sombre (thème vérifié : dark sur toutes les captures sombres).
Mesures sur chaque capture : erreurs console 0, appels REST en erreur 0, débordement horizontal 0, boutons nus 0, textes collés au bord 0.

| n° | interrupteur | défauts vus | captures |
|---|---|---|---|
| 1 | abwesenheit:aenderung_nach_genehmigung | 1 | p1/*-aenderung-buero-*.png (8) |
| 2 | ma_wochen_index | 0 | p1/*-wochen-ma-{plan,heute}-*.png (16) |
| 3 | uebernahme:rueckgabe_gesperrt | aucun écran | — |

n°1, Büro (master, Abwesenheiten) : sous EIN, le bloc « Urlaub — Änderung beantragt » apparaît (Annehmen / Ablehnen), sous AUS rien. Lisible en 390 et 1440, clair et sombre.
- Défaut 1 (mineur, texte) : la ligne commence par un « · » orphelin : « · Genehmigt: 14.12.2026→18.12.2026 » sous le nom. Cause : le nom en `<b>` passe seul sur sa ligne et le séparateur part en tête de la suivante (src/modules/abwesenheit/components/UrlaubAenderungen.jsx:59). Visible dans les 4 variantes EIN.
- Côté MA : écran NON ATTEINT. Le geste « Änderung beantragen » (MaUrlaubAenderung) n'est monté que dans MaAntraege (App.jsx:20023, onglet « antr ») et dans le Team ancien (teamAlt). Dans le Team actuel (TeamMaB1), l'onglet « antr » est renvoyé vers « Gesendet » (src/modules/maTeamB1/chatsZeilen.js:182) dont le détail (GesendetBlatt.jsx) n'a pas ce geste ; la feuille « Anträge & Belege » ouvre le formulaire neuf. Essayé au banc : feuille, carte « Urlaub & Abwesenheit », Abbrechen, segment Gesendet : l'Urlaub accordé du MA n'apparaît nulle part. À confirmer par le lot T06 (M1.ba-02) avant l'allumage : sous EIN, le MA ne trouve pas où demander l'Änderung.
n°2 : texte rendu IDENTIQUE AUS / EIN sur les 8 paires (Plan et Heute du MA) ; captures identiques à l'œil.
n°3 : aucun écran. Les deux fonctions gardées (uebernahme_zuruecknehmen, uebernahme_ln_und_rechnungen_zuruecknehmen) ne sont appelées par aucun code client (grep src/ scripts/ à 86cba9abef : 0).
Données des captures : monde du banc (noms de démo de demoData), 2 Urlaub INVENTÉS « Rendu 38 ».
