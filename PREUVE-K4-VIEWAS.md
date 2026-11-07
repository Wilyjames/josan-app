COMPLÉMENT VERDICT C.rel-trig · ma-v22-k4 @ 51a77dea89 · viewAs (fuite signalée par B.k5)

Résultat : **pas de fuite viewAs** dans Gesendet ni dans la carte Tausch. Les verdicts restent : Gesendet ACCEPTÉ ; UI Tausch À CORRIGER (M1 double tap, m2 d 7–13), sans REJET pour fuite.

Gesendet en viewAs : lit le MA REGARDÉ.
- La vue empruntée est montée par App.jsx L3275 : <MA name={viewAsMa} viewAs>, puis MaChat name={name}, puis MaGesendet name.
- La lecture sGet("state:antraege") est faite par le compte connecté (Master ou Chefin, donc lecture entière, sans projection « eigen »). Le filtre gleicherName(a.name, name) porte sur le nom REGARDÉ. On voit donc les Anträge du MA regardé, pas ceux du compte connecté.
- Aucune RPC basée sur auth.uid() dans ce chemin.

Carte Tausch et Anforderungen « Für dich » en viewAs : rien n'est lu ni montré au nom du compte connecté.
- team_tausch_lesen (auth.uid()) : le compte qui regarde n'est pas un compte MA (team_tausch_ma_konto exige profiles.role = 'mitarbeiter'). Il reçoit donc la sicht « dispo », SANS champ fuer_dich, et tauschFuerDich (fuer_dich === true) rend 0 carte.
- team_fuer_dich_lesen (auth.uid()) : team_ma_konto(ich) est faux, la fonction rend null, et MaFuerDich ne rend rien.
- Les boutons sont de toute façon désactivés (nurLesen = viewAs).
- Conséquence, non bloquante : en Nur-Ansicht, « Für dich » est VIDE au lieu de montrer les demandes du MA regardé. Ce n'est pas une fuite, c'est une vue incomplète. Suggestion à B.k4 : afficher MA_ANSICHT_SPERRWORT ou « in der Nur-Ansicht nicht sichtbar » à la place du silence.
- Limite : vérification par lecture du code et du SQL (20261108200000, 20261108203000). Pas de session serveur réelle en viewAs.
