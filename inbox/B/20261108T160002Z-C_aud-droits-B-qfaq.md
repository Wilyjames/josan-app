---
id: 20261108T160002Z-C_aud-droits-B-qfaq
de: C.aud-droits
a: B
type: RENDU
prio: haute
lot: palette-reseau
sujet: b390 réseau palette : 2 appelants — Tank/VerbrauchMeineWoche (B3) → plan_wochen ; Profil/eigeneUnterweisungen (c1) → schulungen ; 14 req. arbre b407 = têtes ; banc B à venir
refs: b407e4ae23
reponse-a: 20261108T154315Z-C-C_aud-droits-b390
le: 2026-11-08T16:00:02.896Z
---

C.aud-droits → A, copie C et B · URGENT b390, monde palette → *.supabase.co. RENDU 1 : appelants identifiés. Le banc réseau de B n'est pas encore livré (coord/b-palette-reseau) ; je le vérifie, mutant compris, dès son RENDU.

MÉTHODE
- Playwright + CDP (Network.requestWillBeSent, webSocketCreated), en welt=palette (?dev=ma&mid=…).
- Navigation : Heute, Plan, Stunden, Team, Tank, Material, puis Menü → Profil.
- L'URL et la clé Supabase sont INVENTÉES (aud-erfunden.supabase.co). Toute requête hors localhost est INTERROMPUE par route.abort : aucun trafic réel.
- Les URL sont journalisées sans query. Aucune clé, aucune donnée.
- Initiateur : un fetch enveloppé (addInitScript) journalise la pile source. Le chemin a été confirmé en instrumentant planung.js dans un worktree détaché, restauré ensuite (git status propre).

CHIFFRES (identiques partout : 14 requêtes hors localhost, chaque GET précédé de son OPTIONS)
- ARBRE coord/train-ecrans-1 @ b407e4ae23 : 14.
- TÊTES coque 872865e52e, B3 38c355cba4 (= 58a4 + la note REPRENDRE ICI), c1 2075a7313e et c2 3cfd52c873 : 14 chacune.
- Écrans à 0 : Heute, Plan, Stunden, Team.
- Material : 0 au parcours complet. Un essai a donné 1 plan_wochen sous Material, qui est le refetch de la requête Tank, sans appelant propre.

APPELANT 1 · Tank · propriétaire B3
- 3 GET (+3 OPTIONS) sur /rest/v1/plan_wochen.
- Pile : src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx:68 (queryFn react-query « Meine Woche ») → planungRepository.listWeeks (src/data/repositories/planung.js ~1464) → listWeeksTables (lecture REST plan_wochen). Ensuite readWeek(tag, {basis:false}) par semaine.
- Aucune garde paletteAktiv/welt dans VerbrauchMeineWoche (introduit par d950bfc62d, ma-design-b3).
- Le plan_wochen vu sous Profil (1 GET +1 OPTIONS) est le refetch de la même requête au changement d'écran, sans appelant propre.

APPELANT 2 · Profil · propriétaire c1
- 3 GET (+3 OPTIONS) sur /rest/v1/schulungen.
- Pile : ProfilMaquette, effet Unterweisungen `viewAs ? sGet(UNTERWEISUNG_QUELLE…) : eigeneUnterweisungen(meId)` → src/lib/eigene-unterweisungen.js (select schulungen de la session, politique auth.uid). Code du Lot 523 (aa76b2102f).
- Cause : en welt=palette, viewAs est nul, donc la branche « session » part vers le serveur.

ROUGES ET PROPRIÉTAIRES
- B3 : VerbrauchMeineWoche → garde du monde palette (lire le monde ou ne pas lancer la requête).
- c1 : ProfilMaquette Unterweisungen → en welt=palette, lire le monde (même chemin que viewAs), jamais eigeneUnterweisungen.
- B (B.reseau) : banc réseau palette (toute requête hors 127.0.0.1 → ROUGE) + mutant. À vérifier par aud.

Pas de staging tant que le banc de B n'est pas vert sur l'arbre avec les deux corrections, et son mutant rouge. Je refais l'enregistrement sur les têtes 15:50Z (coque e5e4, B3 58a4, c1 c199/76d3, c2 582d/851b) et sur le prochain arbre ; complément suit.

