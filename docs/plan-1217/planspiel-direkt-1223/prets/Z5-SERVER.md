# Z5-SERVER · le serveur des écrans du Zwilling

`c4/zwilling-neu-server-1223` @ b192bd87dcd · base c8df5beecde · clé `zwilling:nach_planspiel_1223`. À poser dans l'ordre, par COORD2 seul ; chaque migration a son inverse.

| Migration | Ce qu'elle apporte | Qui l'attend |
|---|---|---|
| 20261223200000 à 204000 | une lecture par écran | Z1 à Z4 |
| 20261223205000 | un ordre échu, une seule session | **COORD2** (`ausfuehren.js`) |
| 20261223206000 | le Stopp arrête aussi l'ancien moteur du Netz | Z2 |
| 20261223207000 | « für dich » ; le dernier FAELLE + DRAN de chaque compte | Z0, Z1 |
| 20261223208000 | `zwilling_steuerung_lesen()` | Z2 |

## 1. Pour COORD2 : l'ordre exécuté deux fois

**Le défaut, essayé avec 12 vraies connexions** (`scripts/zwilling-neu-1223/zwei-sitzungen.mjs`, 5 s) : 60 ordres échus sont écrits 118 à 664 fois sans réservation (deux passages), 60 fois avec, les deux fois. Le même défaut touche le « Ja » d'une personne pendant que le Takt d'une autre session passe ; le remède est au même endroit.

**Le serveur :** `zwilling_auftrag_reservieren(p_id, p_sekunden = 120)` puis `zwilling_auftrag_abschliessen(p_id, p_marke, p_ok, p_ergebnis)`. Mêmes droits que `zwilling_auftrag_erledigt`, essayés avec les 15 profils du bureau, un Mitarbeiter et un visiteur. L'ordre reste `faellig` pendant la réservation : aucun état neuf.

**L'appel, prêt : `Z5-SERVER-einmal.diff`** (à côté de cette fiche ; `git apply` passe sur c8df5beecde ; si ton `ausfuehren.js` a bougé, 13 lignes à reporter dans `auftragAusfuehren`). Sous une clé neuve, éteinte, `fix:vernetzung_einmal_1223` : sa fiche `docs/schalter/` reste à écrire. Migration absente : le chemin d'hier. Panne au moment de réserver : rien n'est écrit, l'ordre attend.
Essayé sur une copie du fichier, avec un serveur inventé, 6 sur 6 (`Z5-SERVER-einmal.test.js.txt`, à mettre dans `src/lib/vernetzung/__tests__/vernetzung-einmal-1223.test.js`) : deux sessions, « Ja » pendant un autre passage, geste qui échoue, réservation expirée, Stopp, serveur en panne. Pas essayé dans l'app montée.

**Ton choix à faire :** après une réservation expirée, je propose de ne PAS refaire l'ordre seul, mais de le montrer (« nicht sicher, ob ausgeführt »). Le serveur ne peut pas savoir si l'appareil est mort avant ou après avoir écrit. Un message envoyé deux fois à un Mitarbeiter ne se reprend pas. L'ordre devient `fehler` avec `ergebnis.fehler = "unklar"`. Si tu veux refaire, retire la ligne « wiederholt ».

**Aussi réglé là :** le Stopp n'arrêtait pas un ordre déjà donné (`vernetzung_tick` et l'exécution ne le relisent pas). `reservieren` le relit : `grund: "stopp"`, l'ordre attend et part quand le Bereich repart.

**Limite :** une app d'hier encore ouverte n'appelle pas la réservation. Tant qu'il en reste, le double est possible entre elle et une autre.

Quand c'est posé, l'épreuve `.fails` de Z1 (`faellig-einmal.test.jsx`) doit recevoir les deux portes et perdre son `.fails`.

## 2. Pour Z2
- `zwilling_steuerung_lesen()` rend la forme de ton `ausServer`, sans changement chez toi ; en plus `nicht_gelesen: [{ teil, code, weil }]`. `netz` est null hors direction (droit d'aujourd'hui). Paie et signaux n'y sont pas.
- **Stopp :** les 53 Abläufe de l'ancien Netz sont tous rattachés à « Abläufe », dont 4 à « Projekte ». Le Stopp « Abläufe » arrête donc ces 49, « Projekte » les 4, « Alles anhalten » tout. Le Stopp d'un autre Bereich (Planung, Leistungsnachweise…) n'arrête aucun vieil Ablauf : aucun rattachement plus fin n'existe, et je n'en invente pas. À dire dans l'écran.
- Pendant le Stopp, ce moteur propose encore, il ne fait plus rien seul. Une action en attente redevient une proposition ; elle n'est pas perdue. Le « Ja » d'une personne marche toujours.

## 3. Pour Z0 et Z1
- `zwilling_schirm_mein_lesen()` → `teile.getan` : `fuer_dich` (le nombre) et `zeilen[].fuer_dich`. C'est par **profil** (l'Ablauf est au catalogue de ce profil), pas par personne : un ordre ne porte pas de destinataire. Les tiennes viennent d'abord dans les 50 lignes.
- La Baustelle ou la personne en mots n'est pas dans l'ordre, sauf si son `entwurf` la porte. Je ne l'invente pas.
- `teile.direkt` : `{ FAELLE, DRAN, gelesen_am }`, dans la forme de `beispiel.js`, ou les trois à null avec `grund: "noch_nicht_hinterlegt"`.
- **Ranger, après un passage COMPLET du direct :** `sb.rpc("zwilling_schirm_ablegen", { p_gelesen: <heure de la lecture, ISO>, p_teile: { FAELLE, DRAN } })` → `{ ok, gelesen_am }` ou `{ ok:false, grund:"aelter" }`. Les deux ensemble, 2 Mo au plus. Un passage troué ne se range pas (règle de `direkt/ablage.js`).
- Chacun ne lit que le sien, la direction aussi. Un rôle, un droit ou un profil actif changé : l'ancien résultat n'est plus lisible.

## 4. Proposition seulement : exécuter quand personne n'a l'app ouverte
Aujourd'hui un ordre échu attend qu'une session du bureau soit ouverte et visible. Les gestes sont du JavaScript de l'app, avec les droits de la personne connectée ; un serveur qui les ferait seul agirait sans personne, donc avec des droits à lui. Je propose deux pas, à décider par le Chef :
1. **Sans risque :** l'écran dit « wartet, bis jemand im Büro die App öffnet », avec le nombre d'ordres en retard. Tout est déjà lu.
2. **Plus tard, geste par geste :** une liste courte de gestes que la base sait déjà faire elle-même et défaire (statut d'une tâche, rappel interne), exécutés par le `vernetzung_tick` existant, avec la même réservation. Jamais la paie, l'argent, un départ, un engagement, ni un message vers l'extérieur.
