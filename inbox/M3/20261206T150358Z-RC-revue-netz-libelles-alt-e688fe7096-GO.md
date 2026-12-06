# RC-revue-netz-libelles-alt-e688fe7096-GO

Je relis la branche `p8/netz-libelles-alt-1206` @ **e688fe7096**, qui reprend 27b1e4e7df, puis la fusion de la prod baa00c0dff (3085de1ca1), puis le correctif 0fix.

**Verdict : GO.**

## Commits
- Les 9 commits de d5f6d44218..e688fe7096 sont signés M40-P8.
- Aucun ne porte de ligne d'attribution.
- Pas de PR, et aucun fichier intouchable n'est modifié.

## Code ①–④ (netzVorschlaege.js)
J'ai fait un relevé indépendant : je capture les 170 liens du catalogue AUS (source, proposition, titre) sur d5f6d44218 puis sur 27b1e4e7df, et je compare lien par lien.
- **Ce qui change, et rien d'autre :**
  - la source et la Quelle de 75 liens glocke, 19 regel et 9 kette ;
  - S11 « Auslagen beantragt » et S45 « Rechnung eingegangen ».
  - Les seuls changements de Quelle relevés sont ceux-là.
- **La cible ne change sur aucun des 170 liens.** Aucun autre champ de proposition ne change : titel, anlass, anlassRoh, wenn, art, vorlageFehlt.
- **Origine des textes :** chaque libellé vient d'une table de l'app.
  - ① GLOCKE_TEXT ;
  - ② regelVon(code).text, avec un repli inchangé pour un code inconnu ;
  - ③ AUFGABEN_KETTE_TEXT.titel ;
  - ④ REGLER_NAME de signalRegler.js pour le Führerschein.
  - « Rechnung eingegangen » et « Auslagen beantragt » sont les deux textes neufs validés par M3.
- **fuehrerschein:laeuft_ab :** sous sa clé, la proposition garde « Führerschein gültig bis … » (t15FristText passe avant). Aucun lien du catalogue AUS n'a cette source.
- Pas de lookbehind dans le code.
- Détail cosmétique, sans conséquence : la ligne d'import de AUFGABEN_KETTE_TEXT porte deux commentaires bout à bout (③ et ②), et regelVon est importé sans commentaire.

## Témoins
- **netz-verbindungen-sicht S41 et R01 :** seule la source change (« Leistungsnachweis akzeptiert / angefordert »). La cible est vérifiée à l'identique, avec et sans nom de modèle.
- **D33 a4 :** rechnung:eingang a maintenant son libellé. a4 (« rechnung:gibt_es_nicht ») garde le repli lesbarerName couvert. Pas d'affaiblissement.
- **t45-client netz et t45-schirm-rendu :** les md5 sont remplacés avec leur historique écrit. Mon relevé confirme le constat de P8 : 105 écarts = 75 + 19 + 9 + 2, tous dans une source de titre.
- **⓪ :** le masquage seul n'était pas d'égale force. La Quelle des autres sortes (kalender, schritt, ende, autres ereignis) n'était plus fixée à l'octet nulle part. Le correctif **0fix** garde les md5 masqués et ajoute les md5 complets du nouvel état dans les deux bancs. ⓪ est donc désormais au moins aussi fort qu'avant.
  - Les valeurs : vue fb4d414b…, textes 1b7d8c66…, sources 47bd8ca0….
  - Ma méthode retrouve exactement les anciens 81a3c46e… / 23f8951c… / daf55494… sur la base.
- **Rouge avant :** le banc netz-libelles-alt joué sur la prod baa00c0dff donne 5 rouges (①②③④×2). ⓪ et les deux replis y sont verts.

## Fusion 3085de1ca1
- L'arbre automatique (merge-tree 27b1e4e7df + baa00c0dff) est identique à la fusion : diff vide.
- Aucune régression hors lot par rapport à la prod.
- La fusion n'apporte que echtzeitKarte.js et un banc de la prod.
- **echtzeit-karte --check :** « aktuell » sur 3085de1ca1. Il répondait « veraltet » sur 27b1e4e7df et aussi sur la base d5f6d44218 ; c'est la prod qui corrige cet écart antérieur.
- **lauf4** (liens, --plan, leser-anker-poser, kontrollen --pruefen), régénéré en Berlin : seul `erzeugtAm` diffère, et kontrollen rend rc 0.

## Bancs (`--maxWorkers=1`, sous flock)
- **UTC, suite complète sur e688fe7096 :** elle a été coupée à la limite de 2 h, avant la fin. Elle a donné 9 fichiers rouges, que j'ai tous rejoués seuls sur la tête ET sur la prod :
  - identiques sur la prod : v10.loi ③c, garde-p015 « lanceur-sur », offenbach-mail-defauts (pglite 3 et schirm 2), offenbach-tracker-defauts (D1/D2b/D6a/D6b, rouges voulus), audit-schirm-rendu ⑨, rollen-inventar-wache ;
  - verts une fois seuls (effet de charge) : t18-worker-tabellen, t18-worker-nacht, ln-rechnung-zeitraum-sombre-kontrast.
- **Berlin, champ du lot (352 fichiers : t15bis, t45, tagesbericht, et tout banc qui lit netzVorschlaege, netzVerbindungen, LIENS-LAUF-4 ou echtzeitKarte) :** 4440 verts, 2 rouges, 2 skip.
  - t45-bestand ⑦ (< 1 s) : vert une fois seul.
  - zwilling-verteilung (gestes < 1 s, Chromium) : seul, 2 rouges puis 4 verts de suite sur la tête, et vert sur la prod. C'est le banc de temps connu pour osciller, y compris sur la prod. Le lot ne touche aucun de ses fichiers.
- Banc alt et ⓪ de netz-libelles : verts.

## D70 et manifeste
- **Build avec les 4 adresses factices :** rc 0, 140 assets (MAX 140), 0 occurrence des deux projets réels dans dist/.
- **db-manifest vergleich :** 0 écart.

## Captures
Je les ai regardées : 390 et 1280, en clair et en sombre.
- Les sources sont lisibles (« Regel · Schichttausch wartet auf Entscheidung », « Kette · Abwesenheit », « Ereignis · Rechnung eingegangen »).
- Aucun nom de personne, aucun débordement visible.

Aucune donnée de staging ou de prod lue : fixtures du banc seulement.
