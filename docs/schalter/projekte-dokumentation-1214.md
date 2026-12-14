# projekte:dokumentation_1214

**Clé** : `read_from["projekte:dokumentation_1214"] = "an"` (AUS par défaut). Une seule clé pour l'écran ET le serveur
(`public.projekt_doku_an()`, migration `20261214100000_projekt_dokumentation.sql`).

**Pourquoi** (demande de la cheffe, transmise par la propriétaire ; mission DOK de Z1, 14.12.2026) : Offenbach démarre ; le
Cockpit doit sortir chaque semaine un rapport de projet par Baustelle, signé par les coordinateurs de chantier.

**AN** :
- Module Projekte › **onglet « Dokumentation »** du module (à côté de Projekte & Nachträge / Baustellen-Register /
  Preiskatalog ; ordre Z1, Q1) : choix du **projet** dans la ligne des onglets (à droite) — d'abord les projets à plusieurs Baustellen
  (Offenbach en tête), puis les autres, archivés exclus (`dokuProjektListe`) — puis le même écran (Baustellen, KW,
  erzeugen, signer, PDF). Câblage : `pjDokuEinstieg` (`pjBereiche.js`) ajoute l'onglet à `pjListe` sous clé AN ;
  `components/ProjektDokuModul.jsx` (import paresseux, monté seulement l'onglet choisi) ; aucun hook neuf dans
  ProjekteBereich.jsx. AUS : pas d'onglet, mêmes objets qu'avant.
- Le même écran reste aussi en raccourci dans le projet ouvert :
Module Projekte › un projet ouvert : section **« Dokumentation »** (après le Nachtrag-Modell / LV), un onglet par
  Baustelle — les **Lose** du projet (Offenbach : 4 Lose) ; sans Lose, les Baustellen du plan rattachées au projet.
- Choix de la **KW** (lundi → dimanche, jour de Berlin ; par défaut la semaine écoulée : le bouton du lundi après le
  Leistungsnachweis). Bouton **« Dokumentation erzeugen »** : le document se calcule sur l'état ACTUEL de la planification
  (aucune saisie de données) — `src/modules/projekte/projektDoku1214.js` :
  - **Personal** : qui, quel jour, quelle fonction, de quand à quand, heures NETTES du plan (pause du plan déduite) —
    jamais un montant, aucune donnée de paie ;
  - **Anmerkungen** : Bemerkungen des Schichten ; **Anweisungen** : Hinweise (Sicherheit …), Einweisung, Betra, SiPla,
    Art der Arbeit, Unterlagen, Hinweis du Kasten (`state:hinweise`) ;
  - **Material** (mouvements planifiés ; jour annulé / Ausfall : rien), **Bautagebuch** (si `doku:bautagebuch` an),
    **Leistungsnachweise** (`state:ln` par Schicht-Tag), **Nachträge** du Los touchés dans la semaine,
    **Abweichungen** (Storniert, Ausfall) ;
  - une rubrique sans source dit « Keine Einträge in dieser Woche ».
- **Pas d'en-tête** (ordre de la propriétaire, 14.12) : l'en-tête est celui de la prod — la ligne d'onglets du module
  dans la bande du shell (`ui:entete_modell_1123`). L'écran commence par UNE ligne : onglets Baustelle de la maison
  (`pa2-reiter`, « Los 1 … Los 4 », titre entier en infobulle, point d'état offen / gespeichert / unterschrieben), Projekt
  (onglet du module) et KW à droite ; mobile : onglets sur une ligne, choix dessous. Puis la feuille (le document :
  en-tête de LETTRE logo / statut / Zeitraum…, chiffres clés, rubriques, signatures) et le pied (PDF, Drucken,
  Speichern). Feuille de style locale `components/projektDoku.css` (tout sous `.sec.pd`, `--fs-*`, aucun px hors 1px).
- Avant « Speichern » : ajouts libres (Anmerkungen, Anweisungen) et zones de signature (fonction, 1 à 6, et
  **« Name des Koordinators »** facultatif : le coordinateur prévu, imprimé sur la ligne du PDF, montré en italique
  sur la carte, PRÉ-REMPLI dans le pad et toujours modifiable par celui qui signe).
- **Une seule version vivante** : tant qu'aucune signature n'est posée, l'écran montre le plan ACTUEL ; « Speichern »
  réécrit la même ligne (si le plan a bougé depuis, l'écran le dit et la signature attend un nouvel enregistrement).
- **Signature** : pad (doigt ou souris, `SignaturPad`), nom en clair, fonction ; date et heure du SERVEUR. L'app ne
  fabrique jamais une signature (Wortlaut 218). Dès la 1re signature : contenu **figé** (garde serveur, trigger) ;
  dernière zone → « unterschrieben ». Correction : **« Neu erstellen »** (motif) → l'ancienne fassung reste, « ersetzt »,
  la nouvelle naît dans la même transaction (fassung + 1). Historique « Frühere Fassungen » avec leur PDF.
- **PDF** : le moteur de la maison `src/lib/dokument/pdf.js` (`baueDokumentPdf` via `dokumentPdfHerunterladen` /
  `dokumentPdfDrucken`) — bandeau bleu nuit, logo doré, cartouches crème, pagination, zones de signature (vides tant
  que personne n'a signé). Aucun nouveau moteur.
- **Signer et télécharger dans l'app** : après « Speichern », chaque zone a son bouton doré « Unterschreiben » (pad
  dans la page, nom + fonction, « Unterschrift speichern ») ; une fois signé, **« PDF herunterladen »** devient le bouton
  principal (doré, « PDF wird erstellt … » pendant la fabrication). Bureau : téléchargement direct ; téléphone/PWA : la
  feuille de partage ou le lecteur intégré (`dateiAusgeben`, sortie commune). Nom du fichier :
  `Josan_projekt-dokumentation_Wochenbericht_<Baustelle>_KW<n>-<année>_v<fassung>.pdf`. Preuve navigateur :
  `scripts/dok-1214/captures.mjs` ⑤b (vrai événement download, fichier relu : `%PDF`, pages, signataires, images) →
  `docs/releves/projektdoku-1214/ablauf-*-7-pdf-heruntergeladen-seite-*.png` + `mesures.txt`.
- Feuille : `src/modules/projekte/components/projektDoku.css` (tout sous `.sec.pd`).

**Droits** (role_permissions existants, aucun droit neuf, aucun rôle nommé côté serveur) :

| Profil | voit | erzeugen / speichern | unterschreiben |
|---|---|---|---|
| Administrator (master), Geschäftsführung (chefin) | oui | oui | oui |
| Projektmanager | oui | oui | oui |
| Statistiker | oui | oui (schreiben.projekte) | oui |
| Teamleiter | oui | oui (baustellen.write) | oui |
| Einsatzleitung | oui | oui (schreiben.plan, baustellen.write) | oui |
| Lohn, LN-Management | oui (projekte.select) | non | non |
| autres profils, Mitarbeiter, anon | non (42501) | non | non |

**Signataires attendus** (ordre Z1, Q2) : les **coordinateurs de Baustelle** — Teamleiter / Einsatzleitung — une zone
par coordinateur (fonction réglable, 1 à 6 zones). Le **nom saisi est libre** (en clair, 2 à 120 signes) : l'app ne le
rapproche d'aucun compte ; le serveur garde en plus qui était connecté (`von`) et l'heure du serveur. Aucun droit neuf,
aucune ligne W4. Le nom PRÉVU par zone (`zonen[].name`, 0 à 120 signes) est une simple aide : le serveur
ne valide que `zone`/`funktion` dans `zonen`, aucun changement de migration ; seul le nom saisi au pad fait foi.

Serveur : lire = `projekte.select` ; écrire / signer = `projekte.select` ET (`schreiben.projekte` | `schreiben.nachtrag` |
`schreiben.plan` | `baustellen.write`). Écran : `dokuRechte` (même règle, `rechteDienst.darf` + `rechtOderStandard`).

**AUS** : l'app exactement comme avant — la section n'est pas montée, aucun fichier du module n'est chargé (import
paresseux), aucune lecture ; les 3 RPC répondent 55000.

**Serveur** : table `projekt_dokumentation` (RLS, aucun droit de table, classe `betrieb`, index unique partiel = une
vivante par projet × Baustelle × KW, trigger : rien de signé ne se réécrit, rien ne s'efface) ; RPC
`projekt_doku_lesen`, `projekt_doku_speichern`, `projekt_doku_unterschreiben` (SECURITY DEFINER, `search_path = ''`,
REVOKE public/anon). Inverse : `supabase/rollback/20261214100000_projekt_dokumentation_inverse.sql` (ferme les RPC,
n'efface rien).

**Bancs** : `src/modules/projekte/__tests__/projektdoku-1214-pglite.test.js` (droits, figé, pas de doublon, inverse),
`src/modules/projekte/__tests__/projektdoku-1214-plan.test.js` (le document suit le plan ; figé après signature ; PDF
mesuré sans débordement), `src/modules/projekte/__tests__/projektdoku-1214-schirm.test.jsx` (écran AN/AUS).

**Relevés** : `docs/releves/projektdoku-1214/`.

**Allumage proposé** : 1) migration 20261214100000 (staging puis prod) ; 2) front ; 3) clé an en staging, essai
GF + Teamleiter + Lohn ; 4) clé an en prod. **Retour** : clé AUS (l'inverse en plus si besoin).
