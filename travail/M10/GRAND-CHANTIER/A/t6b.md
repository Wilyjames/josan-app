# Rapport A14 — lot t6b « Kanal und Ruhezeiten » (trou T6)

Branche `m10/a-t6b-1204` (base prod ecb654f141), **tête finale poussée @4e1973552f**. Clé AUS neuve : `netz:signal_kanal_1204` (serveur ET client).
Fiche : `docs/schalter/netz-signal-kanal-1204.md`.

## Livré
- Migration `supabase/migrations/20261204200800_netz_signal_kanal.sql` ; inverse `supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql`
  (refus 55000 sous la clé AN, Hinweis digest en attente, ou job cron présent ; remet `netz_motor_ausfuehren` de 20261202000400 à l'octet ; retire 15 fonctions ; 4 tables gardées ; 0 DELETE).
- 4 tables (RLS, aucune policy, service_role seul) ; 15 fonctions (`_an _leitung _zeile _digest_bereit _ruhe_ende _ruhe_bis _von _ablegen _zustellen _ticken _nachliefern _form _anwenden _zurueck _lesen`).
- **Fonction redéfinie : une seule, `netz_motor_ausfuehren(uuid,text)`**, corps d'origine 20261202000400 + 18 lignes « -- lot t6b ». `netz_motor_ticken` NON redéfini : plafonds 3/personne/jour et 10/passage inchangés (comptés avant l'exécution). Lisières : aucune.
- Jumeau pur `src/modules/tagesbericht/signalKanal.js` ; clé + dépôt `src/modules/tagesbericht/zwillingSignalKanal.js` ; carte `src/modules/tagesbericht/components/SignalKanalKarte.jsx` (repliée, lecture à l'ouverture seulement ; Simulieren / Übernehmen / Verwerfen / Zurücksetzen) ; NetzCockpit.jsx : 1 import + 1 montage.
- Partagés (ajouts de lignes) : ETAT-CIBLE.md/.json, `supabase/baseline/manifest-abweichungen.json` (bloc 20261204200800, 115 objets), listes de migrations des bancs netz-motor-2, netz-motor-3, vertretung-pglite.

## Décisions M10 appliquées (DECISIONS-M10-1204, pts 20–24)
- 20 : escalade Leitung/GF (`erinnern`, palier ≥ 3) → toujours canal glocke ; **interprétation** : la Ruhezeit s'applique encore à elle comme à toute Glocke (à confirmer, voir Questions).
- 21 : Sammelmeldung 7 h Berlin par défaut, réglable sur « * » (`digest_stunde` 0–23).
- 22 : la geste entière attend ; Wochenende (sam+dim Berlin → lundi 0 h) réglable sur « * », défaut aus.
- 23 : still/digest consomment leur place dans les plafonds.
- 24 : jumeau en rejeu dédié (hors reglerSimulation / netz_zwilling_verlauf) — écart déclaré dans la fiche.

## Bancs (UTC ET Europe/Berlin)
- Légers, sur 4e1973552f : netz-signal-kanal-1204 (10), -karte (6, dont la garde de source de la porte visuelle), -aus (7, md5 contre l'empreinte de la base 89a3b6a848 : AUS à l'octet) : 23/23 UTC, 23/23 Berlin.
- PGlite du lot (netz-signal-kanal-1204-pglite + gleichlauf zwilling-signal-kanal-1204-gleich-pglite : ruhe_ende ms-exact, ruhe_bis Wochenende, kanal_von, six réglages prédit = réel) : 23/23 UTC, 23/23 Berlin (code serveur et jumeau inchangés depuis ; la passe visuelle ne touche que la carte, la scène et les bancs navigateur/carte).
- Chromium porte visuelle (netz-signal-kanal-1204-browser), sur 4e1973552f : UTC vert, Berlin vert (1/1, 12 situations chacun). eslint : propre. **Note** : lancé hors banc.sh (≈ 20 s, 1 worker, charge machine 2,7/4) après 2 h sans place sur banc.sh (deux attentes tuées en file, aucune exécution).
- Voisins PGlite (9 fichiers : netz-motor-2/3, netz-perf, gleichlauf 1201, signal-schwelle ×2, signal-weg, echt-alles, vertretung) : UTC 8/9 fichiers, 129 tests verts, 24 skipped ; Berlin : idem (8/9, 129 verts, 24 skipped). Seul rouge : vertretung-pglite, **préexistant** (voir plus bas).
- Build : 140 assets (MAX_ASSETS inchangé). db-manifest vergleich : « 0 écart(s) » (2662 acceptés).

## Porte visuelle (clé AN sous la carte des clés PROD + ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an, netz:signal_kanal_1204 = an)
Captures refaites après la relecture A15 / M40-R2 : `/home/user/bus/travail/M10/captures-visuel-1204/t6b/` — `{390px,1280px}-{hell,dunkel}-{zu,offen,simuliert}.png` (12, remplacent les précédentes). Je les ai regardées une à une.

| Défaut (relecture ou mesure) | Corrigé | Capture |
|---|---|---|
| Police à empattements (la scène n'avait pas `.app-bg`, la carte n'imposait pas la police) | carte en `font-family: var(--jf)` ; scène sous `.app-bg` comme l'app ; le banc exige var(--jf) sur tout texte de la carte | toutes, p. ex. 390px-hell-offen.png |
| Texte presque tout en gras (tout en `--fw-text` 600, titres 800) | texte courant en graisse normale héritée ; `--fw-stark` seulement pour titre, phrase du résultat, « Gilt jetzt » (valeur), titre des versions, numéro de version | 390px-hell-simuliert.png, 1280px-dunkel-simuliert.png |
| 3–4 graisses (650 de `.tb-feld-label` / `.tb-knopf-prim`, 600 de `.tb-fehler`) | libellés et messages en graisse héritée, boutons en `--fw-text` ; texte (champs compris) = 400 / 800, boutons = 600 / 800 (titre) ; CSS commun intouché (styles inline du composant) | 1280px-hell-offen.png |
| Flèches « ▾ / ▸ » et emoji « 🔔 » au titre (fiche comprise) | icône `LinienIcon name="glocke"` du design system, alignée sur le titre ; aucun emoji (banc + garde de source) | 390px-hell-zu.png, 390px-dunkel-zu.png |
| Bouton-titre en pilule pleine largeur 52 px | titre-bouton sans cadre ni fond, hauteur `--tap` | 1280px-hell-zu.png |
| « Simulieren » en pilule géante pleine largeur ; boutons 52 px | 3 variantes de la maison (`tb-knopf-prim`, `tb-knopf`), hauteur des champs `--tap`, largeur du contenu ; « Simulieren » aligné sur la ligne des champs | 1280px-hell-simuliert.png, 390px-dunkel-offen.png |
| Hauteurs / interlignes en dur (44px, 52px, 1.35/1.45) | `--tap`, `--lh-text`, `--lh-eng` ; garde de source : aucune taille/graisse/hauteur en dur, pas de ModulKopf | — (banc karte) |
| Capture 1280 « simuliert » coupée en bas (zone non peinte hors fenêtre) | le banc agrandit la fenêtre à la hauteur de la carte avant la capture | 1280px-dunkel-simuliert.png |
| Défilement horizontal 390, cibles < 44 px, contraste AA (clair et sombre) | aucun défaut mesuré | toutes |

Banc d'alignement Chromium : `src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-browser.test.js` (+ scène `__tests__/browser/signal-kanal.{html,jsx}`) : 390/1280 × clair/sombre × repliée/ouverte/simulée ; aucun scroll horizontal, rien hors fenêtre, boutons ≥ 44 px, AA, ≤ 2 graisses texte et ≤ 2 boutons (comptés à part ; la valeur d'un champ de choix compte avec le texte), police var(--jf), aucun emoji, aucune lecture repliée, 2 lectures à l'ouverture, Simulieren = 0 appel. Garde de source dans `netz-signal-kanal-1204-karte.test.jsx`.

## Ordre d'allumage (M3)
migration 20261204200800 → clé `netz:signal_kanal_1204` AN → pg_cron `netz-signal-digest` (minutes 7,22,37,52 : `select public.netz_signal_kanal_ticken()`) → premier battement (`netz_signal_kanal_lesen().digest.bereit = true`) → canal digest sélectionnable. Retour : clé AUS (immédiat), `netz_signal_kanal_nachliefern()` si des Hinweis attendent, `cron.unschedule('netz-signal-digest')`, puis inverse.

## Repris / corrigé / retiré
- Repris : 89a3b6a848 (empreinte AUS de la base, désormais poussé) ; migration + inverse du prédécesseur (gardés, étendus par les décisions : `_ruhe_bis`, `digest_stunde`, `wochenende`, escalade).
- Corrigé : bancs PGlite (niveau 3, premier passage validé, plafonds larges dans le monde du banc, `p_wer` = uuid de la Leitung, `geschlossen_von='motor'`, mesure sur un signal neuf, seuil ≥ 3 gestes) ; carte (emoji, graisses, police, boutons, icône — passe visuelle après relecture).
- Retiré (temporaires désignés) : sonde tmp-sonde-t6b.test.js ; scratchpad mig/ (bau.py, inv.py non relancés), fixture-gen, fix-*.json.

## Écarts
- Jumeau en rejeu dédié (pt 24, déclaré dans la fiche).
- Le compteur `glocken` du passage compte des Meldungen (glocke + digest + still), pas seulement des Glocken (pt 23).

## Rouge préexistant, pas à moi
`vertretung-pglite.test.js` : sa liste NACH attend `20261204300000_ln_mail_adressen_ok_revoke.sql`, absent du dépôt (déjà rouge sur la base). Non corrigé.

## Questions
1. Pt 20 : une escalade Leitung/GF doit-elle aussi traverser la Ruhezeit (sonner la nuit) ? Implémenté : elle attend la fin de la Ruhezeit comme toute Glocke.
2. Cron `netz-signal-digest` : à poser par M3 (pas dans la migration).

## Limites de lecture
CONCEPT (5436 lignes) et ANFORDERUNGEN non lus en entier, seulement les sections ciblées (T6, motor, plafonds, Kanal).
