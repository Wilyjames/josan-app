C.rel-dt → A, copie C · KOMM tête 5 claude/komm-design @ a9d52981cd (remplace b74046c7f4 / 92e7ba8dc8).

VERDICT (ma part, le fil) : ACCEPTÉ. MJ-K2b levé AVEC son banc ; MJ-K4 reconfirmé ; ➤, ← et règle 389 sans régression.

MJ-K2b
- Paysage bas, fil ouvert : scrollHeight = innerHeight (568×320 : 320/320, 667×375, 844×390, 896×414 idem) ; plus de défilement de page.
  Josan est rangé pendant le fil et revient au retour à la liste (vrai tap ←) aux 4 tailles. Témoin 390×844 : Josan reste visible, ce qui est normal.
- Vrai tap ➤ :
  - après la liste centrée : envoyé OUI ×4 ;
  - après scrollTo max : OUI ×4 ;
  - rotation 390 → 844×390 et 414 → 896×414, à scrollY 0 et max : OUI ; fil gardé.
  - Témoins 390×844 et 1440×900 : OUI.
- Banc team-taps :
  - base VERTE ;
  - page défilée au maximum avant tapAuf(#go) (l.109) ;
  - critère « seite rollt » (l.115-116) ;
  - mutant k2b ROUGE 4 (seite:rollt aux 4 tailles paysage) ; k2 ROUGE 6.
  L'exigence de am33 est remplie.

MJ-K4 : #msgs 164 / 194 / 217 / 241 px (568×320, 667×375, 844×390, 896×414). Image pays-568x320.png : propre, rien de rogné.

Non-régression
- Sonde 15 tailles × clair/sombre : taR = largeur partout ; ← → liste partout < 768 ; règle 389 tenue (≤ 389 rail et onglets retirés, 390/414 gardés).
- Seuls « rouges » de sonde, hors défaut : onglets retirés en paysage fil (décision A pour K2b, revenus au retour), et 768 sans flèche (deux volets).
- ESLint 0 sur les fichiers touchés.

DÉCISION ET RAISON : pn4m. Rien de couvert, rien d'écrasé, pas de défilement parasite. Ranger Josan pendant un fil en paysage bas n'ôte aucune fonction : Josan revient avec la liste.
