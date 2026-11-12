# Ce qui change, écran par écran

Pour le propriétaire. Écrit le 08.11.2026 à partir du train `coord/train-ecrans-1` (tête 776a7526b9)
et des branches `claude/ma-design*` et `claude/komm-design*` qu'il contient.
Les personnes sont nommées MA-1, MA-2… : aucun vrai nom, aucune vraie donnée.

## En deux mots

L'app des Mitarbeiter prend le dessin de votre palette : mêmes couleurs, mêmes cartes, même
barre d'onglets. Les gestes restent les mêmes. Ce qui change surtout : tout se touche bien au
doigt (chaque bouton fait au moins 44 px), rien ne déborde sur un petit téléphone, et le mode
sombre se lit bien.

Les écrans qui suivent ne sont pas encore en production : ils attendent le passage par staging.

---

## L'app des Mitarbeiter (MA)

### La barre d'onglets
- Six onglets, dans l'ordre de la palette : **Heute, Plan, Stunden, Team, Tank, Material**.
- Sur l'ordinateur (écran large), la barre passe à gauche, et le **Profil** est en haut de cette barre.
- Pastille rouge sur Plan et Team, pastille or sur Tank et Material, comme sur votre image.

### Heute
- La page du jour prend le dessin de la palette : la carte du jour en haut, puis « Für dich »,
  puis le reste.
- Les jours de « Diese Woche » sont de vraies cases, faciles à toucher.
- Un bouton qui ne marche pas encore **dit pourquoi** (il n'est plus gris sans explication).
- Un jour libre, « Für dich » ne répète plus ce qui a déjà sa carte (documents à signer, Aushänge).
- La bannière du haut n'apparaît plus qu'à l'arrivée d'un nouveau message.
- Pour l'équipe : rien à apprendre, les mêmes boutons au même endroit.

### Plan
- La semaine en cartes, comme la palette ; sur l'ordinateur, la Schicht ouverte est encadrée, avec
  la Funktion et le nom, le Sakra et l'accès au chat.
- La rangée « PSA & Sicherheit » et les boutons « Problem / Kann nicht / Notfall » se touchent
  bien au doigt et ne sont plus coupés.
- Dans la feuille Notfall, le **112** est de nouveau bien grand (il était écrasé).
- Quand un chef regarde l'app « à la place » d'un Mitarbeiter (vue empruntée), il ne peut rien
  écrire : « Meine Verfügbarkeit » et les boutons de saisie sont cachés.

### Stunden
- Les heures de la semaine et le solde, dans les cartes de la palette.
- Les titres longs se coupent proprement ; plus rien n'est rogné, du petit téléphone à l'ordinateur.
- En vue empruntée, « Urlaub beantragen » est caché.

### Team
- Les chats, « Für dich », les messages et l'archive, au dessin de la palette Team.
- La recherche et les listes se touchent bien au doigt, même téléphone couché.
- Sakra et Gruppe s'ouvrent en plein écran sur le téléphone, et dans le panneau de droite sur l'ordinateur.
- Le choix d'une personne ou d'une équipe passe par la liste Josan (plus la petite liste du système).
- En mode démonstration, Team ne contacte aucun serveur.

### Tank
- Le bas de page montre « Mein Kraftstoff-Konto », avec un vrai signe moins.
- Chaque demande garde son numéro KA (lecture seule).
- Les titres de « Meine Anfragen » passent à la ligne au lieu d'être coupés.
- Plus de bannière qui clignote au chargement.

### Material
- Le « Verlauf » montre les 7 derniers jours, comme sur l'image : les Prüfungen d'abord.
- Le haut de page n'est plus coupé ; les cartes tiennent sur une ligne.
- Le code QR de chaque objet ne change plus d'un affichage à l'autre.
- Sur l'ordinateur, l'écran est très proche de votre image (4,9 % d'écart).

### Profil
- Sur l'ordinateur, les deux colonnes sont équilibrées (avant, l'une était bien plus longue que l'autre).
- « Meine Verfügbarkeit » : sur un petit téléphone, les jours passent en 4 + 3, chaque case reste
  assez grande pour le doigt.
- « Schrift kleiner / größer » : deux vrais boutons, bien séparés.
- Le menu de l'avatar montre les icônes de la palette (Tutorial, Suchen).

### Envoyer quelque chose (Einreichen, Krankmeldung, Suche)
- La Krankmeldung demande la date sous la forme **TT.MM.JJJJ** (« Krank von », « Ab »).
- Les tuiles « Häufig » passent à 4 colonnes sur l'ordinateur.
- La croix « Schließen » est grande (44 × 44).
- En mode sombre, la feuille de recherche se détache bien du fond.

---

## KOMM (l'écran Team du bureau)

- L'écran Team du bureau suit votre palette Team : Chats, Mitteilungen, Postfach, Aufgaben,
  Anträge, Anforderungen, Einstellungen, Profil, sur l'ordinateur et sur le téléphone.
- Tout se touche bien au doigt : en-tête, rail, saisie, menus des messages, « Anhang ».
- Les menus restent dans l'écran, même téléphone couché.
- Le panneau « Anforderungen » se lit sur un petit téléphone (titre une seule fois, filtres à la ligne).
- Quand une Anforderung ne peut pas partir (source indisponible), **le formulaire le dit**, au lieu de ne rien faire.
- Dans le Postfach, la ligne « N von M … keine Push-Nachricht » est remise en forme, et les lignes
  « Zu erledigen » montrent d'abord le titre, puis le motif.
- Les 16 vues sont mesurées contre vos images : toutes sous le seuil.

---

## Lohnkosten-Ablage

- Le **Lohn-Monat** pourra déposer le total des Lohnkosten du mois, calculé **comme la
  Statistik** (un seul calcul pour les deux écrans).
- Le bouton n'apparaît que pour qui a le droit « Lohnkosten-Ablage », et jamais en lecture seule.
  S'il ne peut pas servir, il dit pourquoi.
- **Pas encore dans ce train** : le montage au Lohn-Monat est sur une branche à part
  (`coord/b-r33-lohn-ablage`) et arrive avec le prochain passage.

---

## Pour les équipes, en résumé

- Les mêmes gestes, un écran plus clair, des boutons plus faciles à toucher.
- Rien ne déborde sur un petit téléphone ; le mode sombre se lit.
- Un bouton qui ne marche pas dit pourquoi.
- Un chef en vue empruntée ne peut rien écrire à la place du Mitarbeiter.

## Ce qui reste à finir avant la production

- Sur l'ordinateur, plusieurs écrans MA sont encore à 9–13 % d'écart avec vos images (le but est
  moins de 5 %). Sur le téléphone, ils sont autour de 5 %.
- Deux écrans (Tank et Profil) font encore un appel au serveur en mode démonstration ; c'est en
  cours de correction.
- La migration du « jour de Berlin » (20261108270900) est prête, elle sera posée sur staging puis
  en production.
