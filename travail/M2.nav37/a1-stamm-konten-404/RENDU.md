# nav37 — anciens-39/a1-stamm-konten-404.test.js sur gel @bb2bd27e98 (piège v2 @497c453ffc, tentatives sortantes : 0)
Lancement : mon lanceur (piège v2, headless-shell 1248, sans VITE_SUPABASE_*), 1 banc.
## Résultat tel quel : ROUGE 3/3, « window.__start is not a function » — identique à ASM-40.
## Cause exacte : BANC PÉRIMÉ (pas un point d'entrée absent du build de l'app).
Le banc assemble l'écran avec rolldown en IIFE ; son `define` ne fixe que `import.meta.env.DEV/PROD/MODE`. Or `src/supabase.js` l.42-49 et l.53 lit `import.meta.env.VITE_SUPABASE_URL_PRODUKTION`, `…_KEY_PRODUKTION`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `…_URL_STAGING`, `…_KEY_STAGING`, `VITE_UMGEBUNG` (depuis le train 38 : plus de repli codé en dur). Dans le paquet IIFE `import.meta` est `{}` : `import.meta.env` vaut undefined → l'évaluation de supabase.js lève « Cannot read properties of undefined (reading 'VITE_SUPABASE_URL_PRODUKTION') » (relevé par `page.fehler`) AVANT la ligne `window.__start = …` du fichier d'entrée. D'où `__start` absent.
## Preuve que c'est le banc : même banc, `define` complété → VERT 3/3 sur @bb2bd27e98
Ajout au `define` de `buendelnApp` (sonde locale non commitée, hors dépôt) :
`"import.meta.env.VITE_SUPABASE_URL_PRODUKTION": '"http://127.0.0.1:9"', "import.meta.env.VITE_SUPABASE_KEY_PRODUKTION": '"sonde"', "import.meta.env.VITE_SUPABASE_URL": '""', "import.meta.env.VITE_SUPABASE_KEY": '""', "import.meta.env.VITE_SUPABASE_URL_STAGING": '""', "import.meta.env.VITE_SUPABASE_KEY_STAGING": '""', "import.meta.env.VITE_UMGEBUNG": "undefined"`
(Piège : ne pas remplacer par un define de `import.meta.env` en objet : `DEV` n'est plus replié et seedPalette.js l.95 échoue sur un await de haut niveau en IIFE.)
Donc le correctif d'A1 lui-même est bon (① ② ③ verts) ; le banc doit recevoir ce define (auteur du banc, pas moi).
