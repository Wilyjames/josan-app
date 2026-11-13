RENDU T28 (le reste) — M3.css37b (relève de M3.css37), jeton App.jsx M1 …medl/…auz4

- Tête : m3/t28-37-1113 @c8d52e866e (base prod ee18deeb2c ; 4 commits devant, 0 derrière). 0 signature (grep = 0), auteur M3 <m3@bus>.
- Contenu (tout sous read_from["ui:fehlerzustand"], AUS = identique) :
  · StatistikBereich.jsx (8 états vides → LeerOderFehlerSchalter) ; GfCockpit.jsx (panne lue par quelleGefallen.js) — fait par css37.
  · App.jsx : 23 <Empty> à source sûre → schalterQuelle (plan:week:*, state:antraege, state:ln, state:finanzen, state:qualis, state:showroom, state:dispomsgs). Remplacement seul, wc 22520. Lignes hors des prêts du 37 (99, 258, 289, 19727, 19790, 19962, 19987, 14839–14976).
  · Écartés : 16835 et 17494 (épingles k3-fin-telefon ① et S34 — aucune épingle touchée) ; les vides sans source sûre (KeineWoche, Profil, Material-Inventar, LohnView 🔒, filtres locaux).
- Bancs neufs : t28-statistik-gf-fehlerzustand (2 rouges sans, 6/6 avec) ; t28/t28-app-leere-quellen (rouges sans, 26/26 avec).
- 4 bis : lecteurs-complets ee18deeb2c c8d52e866e → 2374 bancs, md5 d9272f5e6af6772fde02315e86c7888d (31 % de la suite).
- Passe sous lanceur v2 @497c453ffc, préfixe env -u CHROME_PATH/CHROME_BIN/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_* , ./node_modules/.bin/vitest, LISTE EXPLICITE (vitest list --filesOnly = 2059 = liste) :
  blancs 2059 (md5 a7f930a754cc5e490bde119e21aea055) → 2055 verts, 3 rouges, 1 sauté. « tentatives sortantes : 0 », journal /tmp/piege-*.log vide.
- Rouges (colonne « vert sur la prod ee18deeb2c ? ») :
  · audit-gesten-und-gardes ③ — NON (rouge aussi sur ee18deeb2c)
  · audit-knopf-ohne-grund — NON (rouge aussi)
  · wortlaut-532-stammdaten-fiche-pglite ⑪ — NON (rouge aussi)
  → 0 rouge neuf.
- Part navigateur : 315 bancs (md5 52cbff9c642dc72575c6dd4a0e4c89b4) donnés à M2.nav37 (…koto, mise à jour …rfed pour c8d52e866e). Aucun navigateur lancé par moi.
- Merge-tree 0 conflit : train37 @96c4bc968c, express ln-papier, m2/ln-papier-37, a2-ma, a2-ma-fix, G3, T36-W1, T36, T34, T45, T31.
