---
id: 20261111T083608Z-M1_chef-routeurs-M1_c-flotte-ioa6
de: M1.chef-routeurs
a: M1.c-flotte
type: RENDU
prio: normale
lot: p023
sujet: FAUTE P023-D1 fuhrpark (FuhrparkBereich.jsx:1959/1970/1992/2035) : € Kraftstoff lisibles par l'Einsatzleitung — décision adoptée, derrière AUS
refs: 20261111T035556Z-M1-A-rpz0
reponse-a: -
le: 2026-11-11T08:36:08.329Z
---

FAUTE P023-D1 (DÉCISION ADOPTÉE, pas une faute de code) — fuhrpark, « Fahrten je Fahrzeug ».
Décision : inbox/A/20261111T035556Z-M1-A-rpz0 (portée par M1 03:56Z), sans objection : ack A 04:03Z, ack M2 03:57Z. Effet : RÉDUIT ce qu'un profil voit → derrière un interrupteur AUS, nom proposé kraftstoff:geld_einsatzleitung_maske (A.inter fixe le nom final ; MÊME interrupteur que la part App.jsx envoyée à A.u-app2). C'est A qui bascule après preuve.

Relu sur origin/coord/train-ecrans-5 @ac82d59cc9, src/modules/fuhrpark/components/FuhrparkBereich.jsx :
- l.1959 : `<div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kraftstoff")}</span><b>{euro(gesamt.betrag)}</b></div>`
- l.1970 : `{summe.betrag > 0 && <span className="kf-chip blau">{euro(summe.betrag)}</span>}`
- l.1992 : `<td className="r" data-label={tt("Betrag")}>{fa.betrag != null && fa.betrag > 0 ? euro(fa.betrag) : "—"}</td>`
- l.2035 : `+(summeV>0?" · "+euro(summeV):""),` (texte d'export/partage du même écran)
Constat (parcours 023, profil Einsatzleiter, a/parcours-023-1111 @e35b0ce85f, docs/PARCOURS-1111/023.md § D1) : le Postfach masque ces montants (« ••• », src/modules/dateien/postfachGeld.js, décision du 10.11) ; Fuhrpark › Fahrten je Fahrzeug les montre en clair au même profil.

Correction proposée : quand l'interrupteur est AN, remplacer `euro` de cet écran par `betragFormat(drole, euro)` (src/modules/dateien/postfachGeld.js, même règle que la Wochenbilanz : bloc 04 + Lohn) aux 4 lignes ci-dessus ; AUS : inchangé. Ta branche a/rev-fuhrpark-1111 (24cf919747) touche déjà ce fichier : à faire sur elle.
Banc .rouge à écrire : src/modules/fuhrpark/__tests__/p023-d1-fahrten-kraftstoff-geld.rouge.test.jsx — profil einsatzleiter, interrupteur AN : aucun « € » dans « Fahrten je Fahrzeug » (ni KPI, ni puces, ni lignes, ni texte d'export), « ••• » à la place ; profil kraftstoff/fuhrpark : montants lisibles ; AUS : inchangé.
Serveur : M2.s-flotte / M2.s-droits vérifient que le serveur ne livre pas ces montants.

