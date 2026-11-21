# R9 local — `abwesenheit:zurueck_frisch` : PASS (constat seul, aucun fichier d'Abwesenheit changé)

Base du build : 5e218490a6 (les fichiers d'abwesenheit sont identiques sur 3858760959). Monde de banc PGlite boot-bank, Chromium, compte Mitarbeiter de banc ; read_from du monde + `abwesenheit:selbstrueckzug` = an et `abwesenheit:zurueck_ehrlich` = an (comme la prod), puis ± `abwesenheit:zurueck_frisch` = « an ». 0 requête hors 127.0.0.1.

## Bancs rejoués (base 3858760959)
- `TZ=Europe/Berlin npx vitest run src/modules/abwesenheit/__tests__/p102-zurueck-frisch.test.js --maxWorkers=2` → 0 (7/7)
- `… p58-zurueck-ehrlich.test.js` → 0 (3/3)

## Navigateur : Mitarbeiter › Anträge › « ↩ Antrag zurückziehen » (Urlaub « eingereicht »)
| cas simulé (entre la lecture de la porte et celle de l'écrivain) | AUS | AN (« an ») | base après le geste |
|---|---|---|---|
| la demande n'est plus rendue par le serveur | « Zurückziehen fehlgeschlagen » | « Dieser Antrag existiert nicht mehr » | inchangée (eingereicht) |
| statut passé à `in_pruefung` (refus non nommé, ligne toujours là) | « Zurückziehen fehlgeschlagen » | « Zurückziehen fehlgeschlagen » | inchangée ; le 2e geste réussit (« Antrag zurückgezogen », storniert) dans les deux états |
| décidée entre-temps (`genehmigt`) — refus NOMMÉ | « Über diesen Antrag ist schon entschieden » | idem | inchangée |
| le serveur répond 500 à l'écriture | « Antrag zurückgezogen », l'écriture part en file et est rejouée | idem | storniert |
- Geste fait 2 fois : même toast, rien de doublé, aucune écriture en base dans les cas de refus.
- Requêtes du geste : 5 (AUS) = 5 (AN) ; la relecture d'après le refus existait déjà, elle est seulement gardée.
- 390 px : pas de défilement horizontal ; le bouton fait 52 px de haut (46 px à 1280). Clair et sombre : toasts lisibles.
- Droits : la porte ne s'ouvre qu'à l'auteur de la ligne, AUS comme AN ; la clé n'ajoute aucun droit.

## Deux constats pour M3 (rien corrigé)
1. Le cas propre à la clé (« la demande a disparu ») est presque inatteignable en vrai : le serveur REFUSE qu'une ligne sorte de `state:antraege` (garde « schrumpfen_verboten … Listen-Wache 28.10.2026 », rencontrée en voulant retirer la ligne dans le monde de banc). Je l'ai simulé en réécrivant la RÉPONSE du serveur. Reste le cas `deletedAt` posé après la lecture de l'écrivain. La clé est donc sans danger et de portée très étroite.
2. Dans la coquille actuelle (Team › Für dich › Gesendet › détail de l'Antrag, GesendetBlatt.jsx), il n'y a PAS de « ↩ Antrag zurückziehen » : le bouton ne vit que sur l'ancien écran Anträge (App.jsx, MaAntraege), atteint par un lien de cloche ou par Team › « Anträge & Belege » › un domaine. J'y suis allé par une cloche de banc. Le retrait par le Mitarbeiter (`abwesenheit:selbstrueckzug`, allumée en prod) est donc peu trouvable.

## Défaut CSS vu en passant (pour M8.css-mobile, non corrigé)
Ancien écran Anträge du Mitarbeiter, 390 px, ligne d'un Antrag « eingereicht » avec le bouton « ↩ Antrag zurückziehen » : le texte de la demande est écrasé dans une colonne d'UN caractère (« U / r / l / a / u / b … » à la verticale), le bouton et la pastille EINGEREICHT prennent toute la largeur. Voir `an-weg-390-hell.png`, `aus-weg-390-hell.png`. Vivant en prod (la clé du bouton y est allumée), indépendant de zurueck_frisch.

## Captures (14, échelle 1, 36–81 Ko)
`aus-weg-…` et `an-weg-…` × `390-hell`, `390-dunkel`, `1280-hell`, `1280-dunkel` ; `aus|an-rueckfrage-390-hell`, `aus|an-entschieden-390-hell`, `aus|an-server-390-hell`. Noms de démo inventés (demoData).

## Avis
PASS : allumable (« an »). AUS = AN sauf le toast du cas « disparue ». Aucun risque vu ; utilité réelle faible (constat 1).
