# Remise C2-INTERIEURS-COMPLETS — 21.12.2026, vers 17:00Z (contexte plein)

## Fait
- Inventaire : docs/plan-1217/compte2/INTERIEURS-ETAT-1221.md (bus c13ecc6df0).
- Paquet 1 (W2 : Kraftstoff, Fuhrpark, Material, Unterkunft) : c2/interieurs-p1-1221 @27315b4738, CONTROLE-OK, ligne PRÊT, COORD2 prévenu.
  Clé AUS fix:planspiel_innen_handeln_1221. Fichiers : src/lib/fixPlanspielInnenHandeln1221.js (pur), lesen/innen/ansicht/univers/handeln1221.jsx,
  1 ligne dans univers/UniversAnsicht.jsx (Fiche, branche « objekt »). Bancs univers/__tests__/handeln-1221.test.jsx et handeln-capture-1221.test.jsx
  (HANDELN_CAPTURE=1 écrit docs/captures/interieurs-1221/).

## Pour étendre aux paquets 2 à 4
Ajouter les domaines dans HANDELN_DOMAENEN (lib) : W1 baustelle, wochenplan, berichte ; W3 antraege, finanzen, kommunikation, verwaltung ;
W4 qm, signale, zwilling, profil. Attention : Baustelle et Mitarbeiter ont des objets imbriqués (ids construits par universModell,
ex. « schicht:<datum>-<kasten> ») qui ne sont PAS ceux des listes `ablaeufe[].objekte` du lecteur → vérifier la correspondance d'ids
avant d'allumer, sinon « gerade kein Schritt offen » partout. Le banc AN boucle sur ALLE de _nurBildFaelle.js filtré par HANDELN_DOMAENEN.
Les liens des gestes = `/?ort=%2F<view>` (écran, pas l'objet : l'app n'a d'adresse d'objet que pour kasten, akte, dossier, person, datencenter).

## Piste ouverte (COORD2 16:19Z)
Les 8 clés 1220 des intérieurs sont AN en prod (innen_real, signale, meldungen, sperren, bau_material, ma_ln, liens_kasten, ablauf_oeffnen)
et leur code y est. Le câblage existe : innenMotor.jsx:193 passe meldungenWer à innenLesen ; innen.js:243 enchaîne les enveloppes.
À FAIRE : un banc du chemin AFFICHÉ (innenMotorBauen#lesen → universHuelle en nur Bild) avec ces clés AN et des lectures injectées
(meldungen, sperren, material, ln), pour voir si le Bild dessine ces sources ou les perd (universModell : BILD_QUELLEN,
baustelleObjekte, mitarbeiter() qui ne dessine pas ln/Tagesberichte/Nachrichten — volontairement d'après son commentaire).
Le banc de relevé du compte 3 (git show 59c2015f0c4:scripts/c3-innen-releve-1220/releve.test.jsx) sert de point de départ.

## Hors sujet transmis
C2-LOTS-OUBLIES : reprise/pose-m-rollen-1218 @c7874cccb6 (renommage ANSICHTEN → SICHTEN_* dans unterkunft.js et fahrgemeinschaft.js,
sans effet dans l'app) : non repris ici.
