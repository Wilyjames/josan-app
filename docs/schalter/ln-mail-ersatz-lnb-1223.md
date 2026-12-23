# ln:mail_ersatz_lnb_1223 — responsable absent, le LN-Management envoie (compte 2, C2-EINSTELLEN W10, 23.12.2026)

**Clé** : `read_from["ln:mail_ersatz_lnb_1223"] = "an"`, **livrée AUS** (absente). Lue par le serveur (`ln_mail_absender_heute_1223()`) et par l'écran « LN-Versand ».
**Migration** : 20261223150200 (une fonction de lecture), puis la fonction Edge `ln-mail`, puis l'app. Sans la migration, l'Edge garde le choix d'hier.

**AUS** : le serveur ne rend aucune ligne ; expéditeur, écran et cloches d'hier.

## Clé AN
- Le congé approuvé et la maladie de la personne se lisent seuls (`zwilling_konto_abwesend`) ; la case « abwesend » compte en plus. Aucun motif n'est montré.
- Ordre : la personne connectée (envoi à la main), zuständig, Vertretung, puis une adresse du LN-Management.
- Le LN-Management ne prend la suite que si la zuständige ou la Vertretung est absente. Un réglage manquant ou un Testmail raté reste un défaut visible.
- L'app le dit : onglet « Absender » (« heute abwesend », qui envoie aujourd'hui), Vorschau (« LN-Management, in Vertretung »), et une cloche au LN-Management après l'envoi, car les réponses arrivent dans son Postfach.
- Rien n'est prêt : l'écran dit que rien ne part et quoi faire.

**Limite** : l'adresse du LN-Management doit être dans la liste des Absender avec un Testmail réussi. Une adresse partagée (sans compte dans l'app) n'est reliée à personne : seule sa case « abwesend » compte.

## Empfehlung
**Empfehlung: an**, avec la règle d'envoi de P4 (`c4/app-ln-auto-1223`) et C7 (20261223150000), qui fait voir les congés du bureau.
