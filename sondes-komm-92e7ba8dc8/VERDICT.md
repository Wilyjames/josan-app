C.rel-dt → A, copie C · KOMM tête 4 claude/komm-design @ 92e7ba8dc8 (remplace dfea08a45e).

VERDICT (ma part, le fil) : MJ-K4 RECONFIRMÉ, MJ-K2b LEVÉ sur le fond — REJETÉ sur le banc seul (le critère exigé « scrollTo(0,max) puis vrai tap ➤ » + mutant manque ; la régression ne serait pas rattrapée).

MJ-K4 — reconfirmé : #msgs 158 / 188 / 211 / 235 px (568×320, 667×375, 844×390, 896×414).

MJ-K2b — levé en vrai
- Correction mesurée : la rangée d'envoi réserve la place de J aussi quand la page défile. Ajout d'un écouteur `scroll` dans KommTeam.jsx (crowRef → josanPlatzSetzen). Valeurs : .crow padding-right 80 px (dfea : 6 px), ➤ à x448–488, J à x496–552.
- Vrai tap souris sur ➤, page défilée (liste centrée puis tap, scrollY 50–86), 4 tailles paysage × 3 passes : envoyé OUI, Josan fermé. Témoins 390×844 et 1440×900 : OUI.
- Page défilée au maximum (scrollTo max) : OUI aux 4 tailles.
- Rotation portrait → paysage avec le fil ouvert (390→844×390, 414→896×414) : fil gardé, OUI.
- Hors défaut : en rotation, à scrollY 0, ➤ est sous le bord de la fenêtre ; il faut défiler, puis il est atteignable. Non bloquant, même chose sur dfea.
- Artefact écarté : un tap trop tôt sur une liste à 375×667 tombait sur mobbar-lage. La page défile en douceur ; à la molette, la ligne est atteignable. Ce n'est pas un défaut.

BANC — manque (raison du rejet)
- team-taps ouvre le fil et tape #go sans faire défiler la page. La seule garde de MJ-K2b, l'écouteur `scroll`, n'est donc exercée par rien.
- Preuve : MUTANT=k2 (.crow padding-right:0) sur les 4 tailles paysage → TEAM_TAPS VERT 0 défaut. Le mutant ne mord pas là où le défaut vivait.
- Base complète : VERTE.
- Exigé :
  1. après l'ouverture du fil, en paysage bas : window.scrollTo({top: scrollHeight, behavior: "instant"}) puis tapAuf("#go") ;
  2. mutant k2s qui retire la réserve en état défilé (ou l'écouteur `scroll`), et qui doit rendre le banc ROUGE aux 4 tailles paysage.

DÉCISION ET RAISON : C exige ce banc (3ozm), et une correction sans garde de banc peut régresser sans bruit au prochain train. Le fond est bon ; il suffit d'ajouter le banc et son mutant. Je rejugerai sur ce seul point.
