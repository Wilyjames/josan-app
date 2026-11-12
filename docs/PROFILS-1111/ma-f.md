# PROFIL MITARBEITER · axe F (fonction + CSS) — M2.p-ma-f

Branche `m2/p-ma-f-1111`, depuis la candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Local seulement : build de prod (`vite build`, `VITE_MA_SCHLANK=an`, Supabase factice), monde `scripts/r33/boot-bank/welt.mjs`
(PGlite, toutes les migrations, `TZ=UTC`), double `pgrest.mjs`, Chromium, compte `p-rolle-mitarbeiter@bank.test`,
horloge mer. 11.11.2026 09:00 Berlin. Requêtes étrangères 0, erreurs de page 0, erreurs console 0, réponses 4xx/5xx 0.

Outils (`scripts/profils-1111/`) : `ma-f-banc.mjs` (banc commun ; la mesure CSS ne relève aucun texte, seulement classes et
chiffres), `ma-f-css.mjs` (22 écrans × 4 tailles), `ma-f-team.mjs` (Team, 10 sous-écrans × 360/390),
`ma-f-02-team-rail-tactile.mjs`, `ma-f-03-retour-feuilles.mjs`, `ma-f-06-suche-kommende.mjs`.
Relevés : `docs/PROFILS-1111/mesures/ma-f-*.json`.

## CSS, toutes tailles (360×740, 390×844, 820×1180, 1440×900)
- Débordement horizontal de page : 0 sur les 22 écrans × 4 tailles. Barre du bas et feuilles : `env(safe-area-inset-*)` présent ;
  `viewport-fit=cover`. Cibles < 44 px au téléphone : 0 (les boutons de 34–40 px ont une zone de frappe `::after` de 44 px).
- Champs < 16 px : 16 champs à 360/390/820 (Profil 10, Abweichung 4, recherche Team 1, Suchen 1) → **PR-ma-f-01**.
- Bureau 1440 : des cibles de 18–38 px (Zum Plan, Tag/Woche/Monat, onglets de la cloche, ✓ Bestätigen 36 px…) : au bureau la
  souris, pas le pouce ; la loi des 44 px vaut « à toutes les largeurs » (Wortlaut, la loi du pouce) — relevé, non routé dans ce
  passage (aucune tablette tactile ne voit cette mise en page sous 1024 px ; à 1180 tactile voir PR-ma-f-02).
- Contraste : avatar `mx-av.sm.mx-q-av` blanc sur violet 2,8:1 (initiales 9–11 px) et pastille « b » blanche 1,06:1 (élément
  sans texte visible) : relève de PR-tl-f-02 (contrastes, chez A.u-styles) — pas de nouvelle fiche.

## Écran par écran (fonction)
- **Plan** : semaine, semaine suivante/précédente, feuille de Schicht (✕, Échap), Wecker, Push, Notfall. P001-3 / P008-2
  (« Ist bestätigt » au premier rendu) encore là. Retour avec la feuille ouverte → **PR-ma-f-03**.
- **Heute** : Nächste Schicht → Plan ; Schichten bestätigen → Plan ; Verfügbarkeit pflegen → Profil ; Zum Plan ; jours de la
  semaine → feuille ; Abweichung melden : vide/espaces → « Melden » inactif ; 120 caractères au titre (borne), 3000 + emoji en
  description → envoyé, pas de débordement. Frag Josan. Non conclu : double tap sur « Melden » (geste de banc raté).
- **Stunden** : mois −6/+6, Tag/Woche/Monat, Nachtragen ; 0 débordement. (P002-x, P008-1 : parcours.)
- **Team** (urgent hotfix) : Chats, Für dich, Archiviert, recherche, fils Disposition / Fuhrpark / Alle, Antrag wartet,
  Anträge & Belege, nouveau chat ; saisie du fil à 16 px, au-dessus de la barre (624–672 / 680) ; mot de 300 caractères : 0
  débordement → **PR-ma-f-04** (heure non lue 3,03:1), **PR-ma-f-05** (date de tête coupée à 360). Tablette tactile en paysage →
  **PR-ma-f-02**. P007-1 (Retour dans un fil) encore là.
- **Tank** : Neue Anfrage (5 étapes), Verlauf. (P003 : parcours.)
- **Material** : liste vide, QR-Code scannen (saisie manuelle). (P004 : parcours.)
- **Menu du profil / Profil / Suchen / Deine Lage / Tutorial / cloche** : Suchen vide/espaces → « Mindestens 2 Zeichen »,
  emoji/400 caractères → « Nichts gefunden », 0 débordement ; Schichten à venir absentes → **PR-ma-f-06** ; P010-5 (« urlaub »)
  encore là. Cloche : Heute/Woche/Monat/Alle, Échap ferme. Lage, Tutorial (1/7) s'ouvrent.
- **Navigation** : onglets + Retour/Avant justes ; adresse inconnue (`/ma/quatsch`, `/irgendwas`, `/lohn`) → Plan sans erreur ;
  un lien `/ma/<onglet>` au démarrage s'ouvre sur le Plan (ordre du 03.11, voulu) ; Abmelden → connexion, Retour ne rouvre rien.
