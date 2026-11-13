# Interrupteur `ln:ordre_reiter` (LN-ORDRE, wagon W2, 12.11.2026)

Ordre du propriétaire (12.11, 16:40Z) : « réorganiser efficacement le module LN, c'est trop touffu ». Concept : docs/ln-ordre/KONZEPT.md §5 (décision D3 : le LN préparé ne se fait que sur commande, papier par défaut).

- Où : `app_config.read_from["ln:ordre_reiter"]`. Valeur `"an"` = allumé. Absent, autre valeur ou carte illisible : AUS.
- Code : `src/modules/ln/lnOrdre.js` (interrupteur et table), `LnManagementView.jsx` (même ligne qu'hier, rien d'inséré), `LnBereiche.jsx` (props `gruppen` / `erster`), `src/styles/lnModul.js` (4 règles sous `data-ln-ordre`).

## AUS (défaut) : comme aujourd'hui
Cinq Bereiche (Eingang & Prüfung, Zuordnung, Vorbereitung & Versand, Abrechnung & Belege, Qualität & Archiv) ; on entre sur « Ohne LN (Zeitraum) ».

## AN
- Quatre groupes : **Zu tun** (Nach Tag, Ausgabe · Rückgabe, Postfach) · **Baustellen** (Ohne LN · Zeitraum) · **Abrechnung** (Rechnungen, Tankbelege, Präsenz) · **Mehr** (Vorbereiten auf Bestellung, Sakra-Kanal, LN-Dossier, Klassisch, Sakra-Qualität, Dateien, Verlauf).
- On entre sur « Zu tun › Nach Tag » (la file du jour, écran 07, où le hotfix LN-PAPIER pose le choix Papier/Vorbereitet et « 📎 LN hochladen »).
- L'onglet « LNW-Vorbereitung » s'appelle « Vorbereiten (auf Bestellung) ».
- Aucun onglet retiré ni renommé ailleurs ; toutes les adresses (`lnZiel`, recherche, cloches) ouvrent le même onglet qu'hier ; aucun droit ne change.

## Banc
`src/__tests__/ln-ordre-1112/w2-vier-gruppen.test.js` (AUS et AN rendus).

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
