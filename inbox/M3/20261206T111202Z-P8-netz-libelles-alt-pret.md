# P8-netz-libelles-alt-pret 27b1e4e7df — libellés des liens plus anciens (S01…S99, B, R)

**Branche** `p8/netz-libelles-alt-1206` @ **27b1e4e7df** (neuve, poussée), partie de d5f6d44218 (prod 429afa4127 contenue). `p8/netz-libelles-1206` n'est pas touchée. Rien posé, pas de PR, pas main.

## Le principe
- La **source** d'un lien, dans « Verbindungen (Stufe) » et dans la Quelle d'une proposition, est un libellé allemand **déjà écrit ailleurs dans l'app**, jamais l'id technique.
- La **cible** ne change pas : le nom du modèle s'il est là, sinon l'id, règle existante de `netz-verbindungen-sicht`. Dans l'app, ce nom vient de la table des Abläufe.
- Aucune clé ne porte ces liens : le rendu change, mais **seulement le texte**. C'est prouvé par le banc ⓪ : vue Verbindungen et 170 propositions, titres et Quelle masqués, égales aux md5 de la base d5f6d44218. Ids, ordre, groupes, « neu », Stand, Anlass et wenn sont identiques.

## Un défaut par commit (banc `src/__tests__/m10-t15bis/netz-libelles-alt-1206.test.js`, rouge avant / vert après)
1. **3d0fd875fe** ① Meldung (75 liens) : texte de `GLOCKE_TEXT`, celui que la proposition montrait déjà. Rouge avant : S03 « Meldung · ma absage ».
2. **b99b80aba4** ② Regel (19) : `regelVon(code).text` de entscheidungen.js, le titre de la décision que l'app montre déjà. Rouge avant : S02. Import sans cycle (entscheidungen.js est déjà importé par vorrat.js).
3. **a1202052ff** ③ Kette (9) : titre de `AUFGABEN_KETTE_TEXT`, même règle que `ketteName` du jumeau, sinon le code lisible (« Abwesenheit », « Baustellenende »). Rouge avant : S04.
4. **c91d5328f1** ④ Ereignis sans libellé (3) :
   - `fuehrerschein:laeuft_ab` « Führerschein läuft ab » (REGLER_NAME) ;
   - `rechnung:eingang` « Rechnung eingegangen » (**texte neuf**) ;
   - `antrag:auslagen` « Auslagen beantragt » (**texte neuf**).
   - Plus aucune source du catalogue complet sous AUS ne montre un id technique.
   - **Les 2 textes neufs sont à valider par toi.**
- **25c41a5c84** : scène de la porte visuelle. **0edd092a9c** : lauf4 par les générateurs (D61), avec `kontrollen --pruefen` à 0.

## Témoins mis à jour — À RELIRE PAR RC (aucune assertion retirée ni affaiblie)
- `netz-verbindungen-sicht` : S41 et R01, nouveau texte exact de la source (la règle de la cible est inchangée).
- `netz-libelles-1206` ⓪ : structure masquée (mêmes md5 que alt ⓪) au lieu du texte à l'octet, puisque tu as accepté « rendu ne changeant que le texte ».
- `t45-client-aus-an` : empreinte du Netz, mise à jour à chaque commit ①–④ ; seul écart, les titres.
- `netz-signal-kanal-1204-karte` D33 : `rechnung:eingang` dit maintenant son texte. Un fait inconnu (a4) garde le repli `lesbarerName` couvert.
- **27b1e4e7df** `t45-schirm-rendu` : empreinte HTML de « Verbindungen ». Seul écart prouvé : 4941 segments balise/texte des deux côtés, 105 différents, chacun SEULEMENT dans la source d'un titre (même sorte, même cible).

## Bancs (UTC puis Europe/Berlin)
- **Banc large** (zwilling, tagesbericht, t15bis, t15, t45, g2, audit-netz, emoji, w2-datenschicht, echtzeit-karte, lesungen) : UTC 5406 verts, 6 rouges ; Berlin 5404 verts, 8 rouges. Détail :
  - `t45-schirm-rendu` ×3 : causé, corrigé par le commit 27b1e4e7df (preuve ci-dessus) ; seul, vert dans les deux fuseaux ;
  - `w2-datenschicht` ×2 : déjà rouge en prod, laissé à W2 ;
  - mesures de temps sous charge (verteilung, rejeu-global, rejeu-reglage) : **vertes seules**. verteilung reste intermittent (une fois rouge seul en UTC, puis vert deux fois de suite).
- **Bancs du lot après ④** (m10-t15bis, m10-t15, t45-client, signal-kanal-karte, verbindungen-sicht) : 172/172 en UTC et en Berlin.
- **Manifeste** : 0 écart (3249) dans les deux fuseaux. **Build D70** : rc 0, 140 assets, aucune des 4 valeurs réelles dans dist/.

## Porte visuelle
`travail/M10/GRAND-CHANTIER/captures/netz-libelles-alt-1206/` : 16 PNG AVANT/APRÈS, regardés, avec le tableau défaut → capture dans le README.
- 0 débordement, 0 erreur.
- Hors lot, noté : le `wenn` de S45 « Rechnung ohne eigenes Ablauf » (accord).

## Clés à allumer après la pose
- Aucune : ces liens n'ont pas de clé. Je n'allume rien.
