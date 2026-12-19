# zwilling:farbe_premium_1213

**Clé** : `read_from["zwilling:farbe_premium_1213"] = "an"` (AUS par défaut), lue par `schalterAn` (`src/data/backendFlag.js`).
Z1, hotfix du 13.12.2026 au soir, plainte de la propriétaire : « je veux des écrans premium colorés ». Clé **client**
seulement (aucune migration, aucune porte serveur) : fiche seule, pas d'ETAT-CIBLE.

**Profil** : Büro-Profile mit Zwilling-Bildschirmen (Regler & Simulation, Mein digitaler Zwilling, Lage / Leitstand) — nur die Farben ändern sich, keine Daten, kein Text. Rechte unverändert.

**Palette partagée** : `src/modules/zwillingRegler/farbePremium.js` — UN fichier de jetons `--zp-*` pour tous les écrans
du Zwilling (Regler & Simulation : FARBE-R ; Mein digitaler Zwilling, Lage / Leitstand, Digitaler Zwilling : FARBE-Z).
Exports : `FARBE_SCHALTER`, `farbeAn()`, `ZP_FARBE_TOKENS` (la feuille), `ZP_HELL` / `ZP_DUNKEL` / `ZP_HAUPT` (les valeurs),
`ZP_SINNE`, `ZP_PROFIL_TOENE`. Mode d'emploi : clé AN seulement, poser `data-zp-farbe=""` sur la racine de l'écran et
monter `<style>{ZP_FARBE_TOKENS}</style>` ; les jetons vivent sur `[data-zp-farbe]` (jamais `:root`), le sombre sous
`[data-theme=dark] [data-zp-farbe]`.

| Sens | Jeton | Clair | Sombre |
|---|---|---|---|
| Ziel | `--zp-ziel` / `-fl` | bleu profond | bleu clair |
| Schritt | `--zp-schritt` | violet | lilas |
| Vorwarnung | `--zp-vorwarn` | ambre | ambre clair |
| Gefahr / überfällig | `--zp-gefahr` | rouge | corail |
| OK / erledigt | `--zp-ok` | vert | vert clair |
| Standard | `--zp-standard` | gris doux | gris clair |
| Szenario A / B | `--zp-a` / `--zp-b` | pétrole / framboise | turquoise / rose |
| Erinnerung, Veraltet | `--zp-erinnerung`, `--zp-veraltet` | vert d'eau, bronze | idem éclaircis |
| Bouton principal | `--zp-haupt`, `--zp-haupt-text` | bleu plein, texte blanc | bleu clair, texte nuit |

Contraste mesuré par le banc (`farbe-premium-1213.test.jsx` ③) : ≥ 5,2:1 partout (texte sur carte, fond de page et fond
teinté, clair et sombre ; bouton principal ≥ 7,8:1).

**AN (Regler & Simulation, FARBE-R)** : `reglerPremium/farbeStil.js` sous `.zpl[data-zp-farbe]` — accent par onglet, cartes
à liseré, en-têtes accentués, chips actives pleines, bouton principal coloré (gris seulement désactivé, la raison écrite
dessous), chiffres clés en couleur, Stufen en quatre teintes, chaque sorte de Frist / chaque profil / A et B leur teinte.
Deux défauts corrigés sous la clé : la carte « Fristen » du haut (un mot par ligne : le chiffre passe sous la phrase) ;
la table « Wer trägt, wer vertritt » (colonne « Getragen von » élargie, noms jamais coupés, « Konto ohne Namen » pour un
compte sans nom, « Keine Vertretung » en mots au lieu de « — »).

**AUS** : ni attribut ni feuille ; les huit onglets à l'octet de l'essai pose n 5b7489ad20 (reprise 19.12 ; origine 7753802f0f) (empreinte sha256 par onglet,
`__tests__/__fixtures__/farbe-r-aus-gold.json`).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — couleurs seulement : aucune donnée, aucun chiffre ; contraste ≥ 5,2:1 mesuré par le banc. Deux défauts d'affichage corrigés sous la clé (« Konto ohne Namen », « Keine Vertretung » en mots). Demande de la propriétaire (« écrans premium colorés »), hors R3. Livrée par ROUGES (#176, farbe 5/5, AUS à l'octet).
**À allumer avec** : rien.
**Rückweg** : `update public.app_config set value = value - 'zwilling:farbe_premium_1213' where key = 'read_from';` (ni attribut ni feuille : les huit onglets à l'octet, empreintes `farbe-r-aus-gold.json`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie ni projet.
