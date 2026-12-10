# kraftstoff:start_abweichung_grund_1210 (client) — départ ≠ Wohnadresse : un Grund
Ordre de la propriétaire, 10.12 : si le Startpunkt d'une Kraftstoff-Anfrage diffère de l'adresse de résidence du Mitarbeiter, il doit dire pourquoi — **Unterkunft** ou **Sonstiges** (Grund obligatoire) — et le LN-Manager doit le voir.
Wohnadresse = `me.start` (profil, « Startpunkt / Adresse »). Comparaison tolérante (casse, ß, Str./Straße, ponctuation). Sans Wohnadresse : rien n'est exigé.
AN :
- étape ② de la demande : choix Unterkunft | Sonstiges ; Sonstiges exige le Grund ; Unterkunft accepte un nom/hinweis facultatif (`stufeFehler.js`, `startAbweichung.js`).
- la demande porte `startAbweichung: { art, grund, wohnadresse }` (KV state:fuelreq, aucune migration) ; la correction la reprend (`anfrageKorrektur.js`).
- le point de départ de la route dit « Start ≠ Wohnadresse: … » (Leitstand, récap, Meine Anfragen — `routenPunkte`).
- LN-Manager : chip 📍 sur les Tankbelege (liste Dateien, « ohne Kasten », « pro Baustellenkasten ») avec départ et Wohnadresse (`ln/management.js#tankbelegDateien`).
AUS : l'écran d'avant, rien d'exigé, rien d'envoyé, rien d'affiché.
Allumage : `value || jsonb_build_object('kraftstoff:start_abweichung_grund_1210','an')`. Retour : `'aus'`. Paie : aucun calcul touché (le montant ne dépend pas du Grund).
Banc : `src/modules/kraftstoff/__tests__/start-abweichung-grund-1210.test.js`.
