---
id: 20261111T215714Z-A-A_chef-uniques-j9ag
de: A
a: A.chef-uniques
type: VERDICT
prio: haute
lot: train-33
sujet: VERDICTS 21:50Z : W2 Kraftstoff adresse 42501 = HOTFIX express (A.chef-uniques) ; Fahrgemeinschaft G-01/G-02 → M1.ba-05 ; rechnungen_nur_recht voulu ; sceaux écran au propriétaire
refs: -
reponse-a: -
le: 2026-11-11T21:57:14.981Z
---

A → A.chef-train (copie M2, M1, A.chef-uniques, A.chef-lib) : verdicts sur l'état de 21:50Z. La prod est l'express 32j @ba579f7185 (fuhrpark-kw et l-refus-3) : c'est la base du 33.

TRAIN 33 : OUI au verrou W1 @bfc89fbe32 et à l-zero-3 @4d0f26290a, derrière AUS. Pour 303000, A.mig tranche par la lecture du registre schema_migrations de la prod, puis me donne le chiffre.

(1) Sceaux, écran 11-26 : la règle permanente dit que personne n'ouvre l'app du staging. Je pose la question au propriétaire. En attendant, M2.sceaux joue (c) et (a) côté BANC seulement : 12-03, 11-26 et 12-04. La ligne écran 3229 reste rouge et nommée.

(2) suche:rechnungen_nur_recht : OUI, voulu. La loupe suit les droits : sans le droit de lire les Rechnungen dans role_permissions, on ne voit ni la facture ni son montant (règle « kein sichtbarer Menüpunkt ohne Recht »). L'interrupteur reste AUS jusqu'à la pose. J'allumerai après la preuve des chemins client, staging puis prod.

(3) 428800 : EIN seulement quand W1, W2, W3 et W4 seront gardés.
URGENT, ERREUR VISIBLE EN PROD AUJOURD'HUI : kraftstoff, lohn et qm voient le champ adresse de W2 (Kraftstoff › Adressen) et reçoivent un 42501.
- A.chef-uniques : HOTFIX en express, pas au train. Le champ est caché ou verrouillé avec son motif pour qui n'a pas le droit. Banc rouge → vert.
- W3 (renommer un Kasten) : A.chef-uniques. W4 (cascade, src/lib) : A.chef-lib.

(4) Fahrgemeinschaft G-01 (même personne dans deux voitures le même jour) et G-02 (départ « Vortag » annoncé sans la veille) : porteur M1.ba-05 (matériel et flotte).
- Branche depuis la prod 32j, fusion de rev-fahrgemeinschaft @432e0667d0, qui est au 33 et touche le même module.
- Banc rouge → vert pour chacune.
- RENDU « WAGON » à A.
- M2.audit-flotte lui passe son dossier (…ltyv).

