# PREUVE — relecture adverse H2-bis tour 3 (2097587ee)

Objet : 2097587ee (origin/coord/h2-bis), avance rapide depuis c5a76011a.
patch-id (--stable) 49a3e6c48c76f58749792d89175f396e12b3e2bd : conforme.
Consigne lue : origin/coord/sync-fenetres:SYNC/REPRISE-gate-sweep/H2-BIS-TOUR3.md.

## Verdict : REJETÉ

Aucun bloquant : MAJ-1 tient (250 conflits sans copie locale : rien ne part, KOLLEGE-249 reste), m2, m3 et m5 tiennent. Je rejette
pour un majeur : le correctif m1 se contourne. Une trace trop grosse qui n'est pas prise par `spurZuGross` n'est ni garée
ni comptée, et elle boucle sans fin, sans cause visible. Avant le tour 3, la borne de boucle la garait après 5 tours.
Le banc ne voit pas ce cas : le mutant M-C survit.

## Constats

### Majeur
**MA-1 · m1 contourné, l'entrée boucle sans fin et sans cause (storage.js:2399-2401, 2342)**
`if(r==="gesendet")schleifeZaehlen` ne compte plus le retour « offen ». `spurZuGross` n'est consulté que si `ganz` est vrai.
Les entrées « trace impossible » restent donc « offen » à chaque tour : jamais garées, sans `geparkt.ursache`, et la
Tafel n'affiche que « kollision ». Les sondes jouent 20 tours (10 pour S3) :
- S1 : 250 conflits, ueberschrieben plein → `{"en_file":true,"grund":"kollision","fusionen":null}` (sans geparkt) ;
- S2 : une valeur de 25 000 signes (> VERLAUF_WERT_GRENZE=20000) → même chose. Pourtant c'est une « trace trop grosse » ;
- S3 : 200 conflits de 128 signes. La trace compacte fait moins de 65 536 octets, mais plus une fois mesurée comme la table
  la mesure (`octet_length(details::jsonb::text)`, migrations u1_eventlog_*, avec une espace après « : » et « , »).
  Résultat : `{"en_file":true,"fusionen":null}` sans geparkt, et le serveur garde KOLLEGE.
  À 130 signes, l'entrée est bien garée sous spur_zu_gross.
Aucune perte de données : rien ne part. L'entrée tourne sans fin, et personne ne peut décider.

### Mineurs
- **mi-1 · m4, un remplacement coûte 2 lectures et 2 écritures** (storage.js:3131-3132 + 3125). « ersetzt » vide le tampon,
  puis « eingereiht » le vide une seconde fois. S4 : 50 sSet hors ligne sur la même clé → `{"lu":99,"ecrit":99}`.
- **mi-2 · m4, journal2 corrompu** (storage.js:3211). Si journal2 ne finit pas par « \n », la ligne suivante s'y colle et se perd.
  S5 : `c_eingereiht:false`. Sans aucun « \n », la recoupe ne part jamais.
- **mi-3 · m4, « gesendet » reste en mémoire jusqu'à 500 ms** (storage.js:3126). Si l'onglet plante sans pagehide, la ligne est perdue.
  S6 : `{"disque":["eingereiht"],"memoire":["eingereiht","gesendet"]}`.
- **mi-4 · m5, nom en clair au journal** (storage.js:1315). `motiv = akteur`, et App.jsx:3907 passe `verlaufAkteur().name`.
  S7 : `"motiv":"Erika Mustermann"`. Cela contredit l'en-tête du journal : « JAMAIS une valeur … le compte est haché ».
- **mi-5 · spur_zu_gross, la décision est sans effet** (storage.js:2400, 2985). Après ausstandBestaetigen, l'entrée est regarée
  au tour suivant (S8 : `avant/apres: spur_zu_gross`, `bestaetigen:true`). Le parcage spur_zu_gross n'écrit aucune ligne au journal ni au Verlauf
  (« schleife » en écrit une à chacun).
- **mi-6 · ancienne clé `ausstand:journal` jamais purgée** : jusqu'à 200 000 signes morts restent sur l'appareil.

## Bancs (worktree détaché 2097587ee, node_modules lié)
```
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis src/__tests__/h2
 Test Files  32 passed (32)
      Tests  111 passed (111)
```

## Rouges sur c5a76011a (storage.js de c5a76011a + nouveau banc)
```
h2bis-tour3.test.js : Tests  9 failed (9)
 MAJ-1 : expected 'MEINS-249' to be 'KOLLEGE-249'
 m1    : expected 'schleife' to be 'spur_zu_gross' ; expected 3 to be 2
 m2    : expected undefined to deeply equal { ts: 77, n: 4 }
 m3    : expected 'beiseitegelegt' to be 'geparkt'
 m4    : ancienne clé écrasée ; expected 1400 to be <= 500 ; eingereiht absent
 m5    : expected false to be true
```
storage.js a été remis à 2097587ee après l'essai.

## Mutants à moi (storage.js, remis après chacun, `git diff --quiet` vérifié)
| mutant | changement | h2bis + h2 | sort |
|---|---|---|---|
| M-A (MAJ-1) | `konflikte.slice(0,200).length<=200&&konflikte.slice(0,200).every(` : borne vérifiée après la coupe | 1 failed / 111 | TUÉ (MAJ-1) |
| M-B (m4) | `FILE_JOURNAL_SOFORT=new Set(["ersetzt"])` : eingereiht part au minuteur | 3 failed / 111 | TUÉ (h2bis-3 ③, tour3 m4 ×2) |
| M-C (m1) | `spurZuGross` : `>SPUR_TABELLE_GRENZE+4096` | 111 passed | SURVIT : aucun banc au bord de 64 Kio |

## Invariants
- `wc -l src/legacy/App.jsx` = 22520.
- Le commit ne touche aucun fichier drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json ni gate-sweep.json.
  Diff : storage.js, h2bis-tour3.test.js (neuf), h2bis-3-file-journal.test.js et zz-journal.test.js (renommage de clé seulement).

## Ce qu'il faudrait
Dans `zusammenfuehrenUndSenden`, sans copie locale : garer sous `spur_zu_gross` dès que la trace ne peut pas partir entière
(`!ganz`, plus de 200 conflits, ou taille mesurée façon jsonb::text au-delà de 65 536). Ajouter un banc au bord de 64 Kio.
Écrire la ligne au journal à ce parcage. Flusher une seule fois pour « ersetzt »+« eingereiht ». Hacher `akteur`.

Sondes : le fichier jetable `src/__tests__/zzsonde/sonde.test.js` (S1-S8) n'est pas commité.
