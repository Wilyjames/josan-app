# stammdaten:ma_anlage_1218 (client) — der Mitarbeiter-Panel speichert den Namen, legt keine leere Fiche an und lädt erst mit Namen ein
Ordre PRIORITÄT 1 (COORD, 18.12, Chefin : « le panel où on enregistre les Mitarbeiter, rien ne fonctionne »).
Constat (Verlauf prod du 18.12) : une fiche sans aucune ligne « feld=name » de la journée — le nom tapé vivait dans le brouillon du champ (`StammTextFeld`) et ne partait qu'au blur ; tout départ sans blur (vue quittée, ligne démontée) le perdait en silence. Une autre fiche : le nom écrit 2 s APRÈS l'invitation (le blur du clic « Einladen » lance l'écriture, l'invitation part en parallèle). Geburtstag : une écriture par chiffre de l'année (0001 → 0019 → 0199 → 1992, trois fausses lignes au Verlauf). « + Mitarbeiter » crée la fiche avant toute saisie : un essai abandonné laisse une fiche « Neuer Mitarbeiter ».
Rejeu Chromium (`?dev=dispo`, Stammdaten › Mitarbeiter) : clé AUS, le nom tient si le champ est quitté ; clé AN, le parcours ci-dessous.
AN :
- « + Mitarbeiter » (en haut et en bas ; clic capté localement par onClickCapture — div de recherche, enveloppe display:contents du bouton du bas sous la clé ; aucun écouteur global (banc ladewache ⑦) ; les deux boutons restent octet pour octet) ouvre un brouillon (`MaEntwurf.jsx`) : Name obligatoire, « Anlegen » fermé tant que le nom est vide ou « Neuer Mitarbeiter » ; « Abbrechen » ne laisse rien. La fiche naît AVEC le nom (même `neuerMitarbeiterMitSpur`, même verrou double-clic, plus une ligne Verlauf `mitarbeiter_geaendert` feld=name) ;
- le champ Name (`MaNameFeld.jsx`) écrit au blur, à Entrée ET au démontage / pagehide ; vide ou « Neuer Mitarbeiter » n'est pas écrit mais dit (toast + texte sous le champ) ; sans Schreibrecht Verwaltung, le champ le dit au lieu d'avaler la saisie ;
- « Einladen » fermé sans vrai nom et e-mail (titre qui dit pourquoi ; l envoi groupé les saute) ; le clic, capté par la cellule Konto (onClickCapture, einladenNachSchreiben ; bouton et inviteMA intacts), attend les écritures en cours de la ligne et lit la valeur qui vient de partir (`maAnlage.js` : ausstehendMerken / ausstehendAbwarten / ficheNachSchreiben) ;
- Geburtstag (`GeburtstagFeld.jsx`, comme EintrittFeld) : brouillon local, une seule écriture de la date entière et valide (année ≥ 1900, pas dans le futur) ;
- « Erneut senden » dit : « Ein neuer Link ersetzt den alten — ältere Links gelten nicht mehr. »
Lien d'invitation : la forme `?token_hash=…&type=invite` vers l'app, échangée au clic (lib/ankunft.js, AuthGate verifyOtp) est déjà dans le code (hotfix 18.12) ; mailer_otp_exp prod = 86400 (COORD). Rien de changé ici côté serveur.
AUS : les cellules et gestes d'avant, octet pour octet (branche de repli dans StammdatenSchirm.jsx ; paires de retour t36 `_1218-ma-anlage-stamm.js`).
Allumage : `value || jsonb_build_object('stammdaten:ma_anlage_1218','an')`. Retour : `'aus'`. Aucune migration. Paie : rien lu, rien touché.
Banc : `src/modules/stammdaten/__tests__/ma-anlage-1218-browser.test.jsx` (Chromium + règles) ; E1 Stammdaten : `src/__tests__/t36/_1218-ma-anlage-stamm.js`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Korrektur PRIORITÄT 1 (Chefin, 18.12); einschalten nach der Recette Mitarbeiter im Staging (COORD 22:36).
- **Profil** : Verwaltung (Stammdaten › Mitarbeiter): Name, Geburtstag, Einladen.
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
