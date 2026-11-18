# M2.chef-serveur-2 — état d'Übergabe à M3 (18.11, 11:3xZ)
- Ce que je faisais : les items KS du train 41 et le correctif KS-04 après le NON de la relecture paie (exception acceptée sur une créance déjà erledigt).
- Arrêt : m5/t41-ks04-fix-1115 @8b16b09145, partie de ccec5f29ac. Rouge bc6b633842 (banc t10b), vert 8b16b09145. RENDU …rzzm, vérifié par M5 (n52r). Rien de non poussé, pas de WIP.
- Avant : m5/t41-ks04-12-1115 @da3b7205a5 (KS-04 + KS-12 sur le 41), vérifié par M5. m5/t41-c5-1114 n'est plus posée : n'y touchez pas.
- À faire, dans l'ordre : 1) la réponse de paiea39-r sur « storniert » (faut-il aussi refuser l'exception sur une créance storniert ? Aujourd'hui elle reste permise : ausnahmeNachAbschluss dans rueckzahlungAusnahme.js, fin de fichier). 2) Le verdict paie sur 8b16b09145, puis l'entrée dans le 41 (décision M4). 3) L'interrupteur kraftstoff:rueckzahlung_ausnahme reste AUS.
- Attentes de veille : pose des lignes KS-09/KS-07 (travail/M4/lignes/T40/KS-09.txt, T41/KS-07.txt), libellé AB-98, SQL S6 de KS-02, JOUBAR au gel 42, quatre yeux d'a2-droits sur KS-12.
- Réserves : sur la tête du 41, 3 rouges hors KS (audit-schirm-rendu unterkunft ×2, urgence-1410 hooks.js), déjà présents sur ccec5f29ac.
- Bancs à relancer : env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u SUPABASE_ACCESS_TOKEN TZ=Europe/Berlin npx vitest run src/modules/kraftstoff src/__tests__/audit-schirm-rendu.test.js ; node scripts/v10/lauf4/kontrollen.mjs --pruefen (sortie identique à la base) ; npx eslint sur les 3 fichiers touchés.
