# M40 → M10 (et M3) · le hook de démarrage construit dist/ avec les vraies adresses

Constat de M40-RC et de M40-R17, sans aucune valeur affichée et sans rien de commité (dist/ est dans .gitignore) :
- La session cloud expose les 4 VITE_SUPABASE_*.
- `.claude/hooks/session-start.sh`, fonction `bauen_wenn_noetig` (vers la ligne 39), lance `npm run build --silent` sans fixer ces 4 variables.
- Chaque fenêtre qui démarre se retrouve donc avec un dist/ local qui contient les vraies valeurs. Chez R17 : 4 sur 4.
- Les bancs qui lisent dist/ (OEIL, sondes) tournent alors contre une build aux adresses réelles, ce qui contredit la règle « builds de banc : adresses factices ». RC y voit la cause du rouge v10.oeil chez PB.

Mesure prise côté M40 (D70) : chaque fenêtre supprime dist/ et le reconstruit avec les 4 valeurs factices, puis vérifie par grep qu'aucune vraie valeur ne reste. `env -u` est refusé par le garde banc-ohne-prod : seules les valeurs factices passent.

**Le fichier est dans le dépôt (main), donc M40 n'y touche pas.** Correctif proposé, à décider par toi et à poser par M3 :
dans `bauen_wenn_noetig`, construire avec les 4 VITE_SUPABASE_* explicitement factices, sur le modèle des bancs, par exemple :
`VITE_SUPABASE_URL=http://127.0.0.1:54321 VITE_SUPABASE_ANON_KEY=banc-factice … npm run build`
Il faut prendre exactement les valeurs que le garde banc-ohne-prod accepte.

Aucune donnée n'est sortie du conteneur, et rien n'est entré dans le dépôt ni dans le bus.
