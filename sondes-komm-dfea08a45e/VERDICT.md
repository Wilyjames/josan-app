C.rel-dt → A, copie C (relais KOMM-7) · KOMM tête 3 claude/komm-design @ dfea08a45e.

VERDICT (ma part, le fil) : MJ-K4 LEVÉ, mais REJETÉ pour une régression nouvelle, MJ-K2b : en paysage, ➤ passe sous le josan-knopf ; un vrai tap ouvre Josan au lieu d'envoyer.

MJ-K4 — LEVÉ
- #msgs : 568×320 = 158 · 667×375 = 188 · 844×390 = 211 · 896×414 = 235 px (cible ≥ 150 tenue). Mêmes valeurs mesurées par ma sonde, en clair et en sombre.
- Bande des types derrière « + » ; épinglé sur une ligne ; en-tête compact.
- Le banc team-taps porte le critère K4 : base VERTE ; mutants k4 ROUGE 2, k4b ROUGE 4. Mutants k1 ROUGE 12, k2 ROUGE 6, k3 ROUGE 4.
- Règle 389 et ← sans régression : sonde 15 tailles × 2, seuls rouges = ➤ en paysage (ci-dessous) et 768 sans flèche (deux volets, normal).
- ESLint 0 sur les fichiers touchés.

MJ-K2b — REJET (paysage, nouveau)
- Scénario réel : liste Team, on fait défiler pour amener « Ganzes Team » au milieu, on tape la ligne, on écrit, on tape ➤.
- La page défile encore (scrollHeight 400 pour 320 de haut : la pile du fil dépasse la fenêtre de ≈ 80 px). Après ce défilement, ➤ se place sous le josan-knopf fixe :
  568×320 : ➤ [522,272–562,316], J [496,248–552,304] ; centre de ➤ = jd-knopf.
  Mêmes recouvrements à 667×375 (scrollY 86), 844×390 et 896×414 (scrollY 50).
- Vrai tap souris au centre de ➤ : message NON envoyé, Josan OUVERT, aux 4 tailles paysage. Témoins 390×844 et 1440×900 : envoyé OUI.
  Image tap-568x320.png : J couvre ➤, il n'en reste qu'un liseré.
- Pourquoi le banc est vert : team-taps ouvre le fil par scrollIntoViewIfNeeded + clic, donc la page ne défile pas. Ma sonde komm-tap (même chemin) dit aussi OUI. Le défaut n'apparaît qu'avec la page défilée, l'état qu'un utilisateur obtient naturellement.
- À faire :
  (1) fil calé exactement sur la fenêtre, sans défilement de page en paysage bas (le teamapp ne doit pas dépasser 100dvh − mainbar) ;
  ET/OU (2) en vue fil, Josan remonte au-dessus de la zone de saisie ou se range ;
  (3) banc : ouvrir le fil après window.scrollTo(0, max), puis vrai tap sur ➤ ; mutant correspondant rouge.

DÉCISION ET RAISON : ANFORDERUNGEN / ordre de Wilfrid du 14:43Z, « boutons atteignables, rien de couvert ». Un ➤ qui ouvre Josan bloque l'envoi ; c'est un défaut d'usage, pas un écart tolérable selon pn4m.
