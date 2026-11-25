# Fiches de lot · A-ersatz · A+ Datenschutz · F1 Schnell (TB.2 / agent F, 25.11.2026)

Base lue : worktree `/home/user/tb-wt-tete`, tête **fbe7554b13** de `claude/nice-brown-3bubyx`. Toutes les lignes citées sont à cette tête.
Sources de décision : CONCEPT v7 §0 (Q1, Q2, Q5, Q7, Q8), additif N1 (« gf qm admin »), RAPPORT fbe7554b13 (N2).
Fiches à programmer par M8.ctrl et ses agents. Rien ici n'est posé. Aucun nom de personne, aucune donnée réelle : rôles seulement.

Règles communes aux trois fiches (contrat `docs/tagesbericht/VERTRAG-STUFE-A.md` §1, skill `lauf4-lot`) :
- Une clé par étape, toujours `read_from["tagesbericht:<x>"] = "an"` ET `tagesbericht:modul = "an"`. Absente = AUS = l'app de fbe7554b13 au bit près. Retour par « aus » (UPDATE `||`). Une fiche `docs/schalter/tagesbericht-<x>.md` et une entrée `ETAT-CIBLE` par clé (A10).
- Textes par `tt()`, commentaires en français, classes `tb-*` seulement dans le module (A9 les pose), aucune couleur en dur.
- `src/legacy/App.jsx` : jeton du coordinateur, **remplacement de lignes seulement** (le fichier garde 22520 lignes). Même règle, par prudence, pour tout fichier hors module dont les lignes sont citées par des bancs (on remplace une ligne existante au lieu d'insérer).
- Bancs vitest `TZ=Europe/Berlin`, un banc par fichier livré, un cas nommé par refus ; les bancs existants restent verts.
- Ordre de pose (§0 Q8) : A-fix → **A+ (+ A-ersatz)** → **F1**. A-ersatz et A+ passent avant la clé `tagesbericht:modul` « an » en prod.

---

## FICHE 1 · A-ersatz — « Mein Tagesbericht » remplace le Bericht an die Leitung, période Tag

### Objectif
Pour le profil d'un compte bureau qui a « Mein Tagesbericht », le « Bericht an die Leitung » de Meine Aufgaben ne propose plus la période **Tag** : il n'y a plus deux « Tagesbericht » dans l'app. La période **Woche** reste telle quelle. Les Berichte déjà écrits (Tag compris) restent lisibles partout (Meine Berichte, GF « Berichte », Teamleiter). L'onglet GF « Berichte » renvoie vers « Tagesberichte Team ».

### Décision qui la fonde
§0 Q2 : « Mein Tagesbericht » REMPLACE le Bericht an die Leitung (période Tag) pour un compte bureau dont `tagesbericht:modul` est « an » ; clé AUS = app d'hier ; les Berichte écrits restent lisibles ; hors module = jeton.
**Pas de clé propre** : la décision lie le remplacement à `tagesbericht:modul` seule (respectée à la lettre). Conséquence : A-ersatz doit être posé AVANT que la clé du module passe « an » en prod, sinon la double saisie vit entre-temps.

### Ce qui existe (preuves)
- Périodes : `BERICHT_PERIODEN = ["tag", "woche"]` (`src/modules/koordination/logic.js:624`) — **il n'y a pas de Monat**. Libellé `"Tagesbericht"`/`"Wochenbericht"` par `berichtPeriode` (`logic.js:671-704`, ligne 694) ; `berichtFehler` accepte `tag` (`logic.js:731-743`).
- Producteur : `BerichtBox` (`src/modules/todo/components/TodoEcke.jsx:90-189`) ; le bouton « ＋ Bericht » ouvre en `periode: "tag"` (`:157-158`) ; `BerichtFormular` montre les deux boutons de période (`:236-245`), le libellé de date (`:253-259`) et le hint (`:274-276`).
- Monté par la coque : `App.jsx:6126-6127` (`<TodoEcke drole kontoId toast week lnState mitarbeiter/>`) — **sans compte ni `go`**.
- Lecteur GF : `BerichteTab` (`src/modules/koordination/components/GfCockpit.jsx:756`), en-tête `:928-932`, appelé par `:1214` ; `GfCockpitInnen` a `goto` et `istErreichbar` (`:1077`, `:1095` — défaut `() => true`). Teamleiter : `TeamleiterBereich.jsx` (BerichtEingang) lit les mêmes Berichte.
- « Compte bureau » + profil principal : `istHauptprofil(account, drole)` (`src/modules/tagesbericht/schalter.js:63-71`, faux si `account.role ≠ "disposition"`) ; la vue `tagesbericht` n'entre au menu que pour lui (`schalter.js:77-85`). Le patch A10 importe déjà `istHauptprofil as tagesberichtHauptprofil` dans App.jsx (ligne 717, `docs/tagesbericht/A10-APP-PATCH.md`) — **pas encore posé à fbe7554b13** (grep `tagesbericht` dans App.jsx = 0).
- Bancs qui épinglent l'état AUS : `koordination/__tests__/agenten-bericht-tag-oder-woche.test.js:252` (« les DEUX périodes sont proposées »), `agenten-jede-abteilung-meldet.test.js`, `gf20-bericht-kennzahlen.test.js`, `mod-koordination-1111-07-berichte-kopf-zaehlt-kacheln.test.jsx`.

### Règle
`ersatz = tagesberichtAn() && istHauptprofil(account, drole)` — exactement la condition qui met « Mein Tagesbericht » au menu de ce profil. Un profil secondaire du même compte (qui n'a pas « Mein Tagesbericht ») garde la période Tag : on ne retire jamais une saisie sans remplaçant dans le même menu.
Sous `ersatz` : formulaire neuf en `woche` ; aucun bouton Tag ; un formulaire déjà ouvert en `tag` (clé basculée pendant la frappe) garde sa période et peut partir (rien de perdu) ; « Meine Berichte » inchangé ; le serveur/dépôt de koordination accepte toujours `tag` (lecture des anciens, aucun changement de données). Garde **d'écran**, pas de sécurité : documenté comme tel.

### Fichiers
| Fichier (fbe7554b13) | Action | Propriétaire |
|---|---|---|
| `src/legacy/App.jsx:6126` | remplacer la ligne : ajouter `tagesberichtHaupt={tagesberichtHauptprofil(props.account,drole)} onGoto={go}` à `<TodoEcke …`. **Après** le patch A10 (l'alias vient de sa ligne 717). Aucune autre ligne d'App.jsx. | A10, **jeton du coordinateur** |
| `src/modules/todo/components/TodoEcke.jsx:15` | remplacer la ligne d'import : y ajouter `import { tagesberichtAn } from "../../tagesbericht/schalter.js";` (même ligne, aucune citation décalée) | module todo, **hors module, jeton** |
| `TodoEcke.jsx:90` | `BerichtBox({ drole, toast, akteur = "", ersatz = false, onGoto = null })` | idem |
| `TodoEcke.jsx:158` | `periode: ersatz ? "woche" : "tag"`, datum `ersatz ? montagVon(isoDay(new Date())) : isoDay(new Date())` | idem |
| `TodoEcke.jsx:161` | passer `perioden={ersatz && f.periode !== "tag" ? ["woche"] : BERICHT_PERIODEN}` et `onGoto` à `BerichtFormular` | idem |
| `TodoEcke.jsx:192` | `BerichtFormular({ f, patch, onSenden, onAbbrechen, toast, perioden = BERICHT_PERIODEN, onGoto = null })` — défaut = l'objet d'aujourd'hui | idem |
| `TodoEcke.jsx:236-245` | `perioden.map` au lieu de `BERICHT_PERIODEN.map` ; une seule période → pas de `seg2`, la puce seule ; sous la puce, le hint « Tagesbericht » et le bouton (texte ci-dessous) quand `perioden` ne contient pas `tag` | idem |
| `TodoEcke.jsx:747` et `:933` | `TodoEcke({ …, tagesberichtHaupt = false, onGoto = null })` ; `<BerichtBox … ersatz={tagesberichtHaupt === true && tagesberichtAn()} onGoto={onGoto} />` | idem |
| `src/modules/koordination/components/GfCockpit.jsx:102` | remplacer la ligne d'import : ajouter `import { tagesberichtAn, TEAM_ANSICHT } from "../../tagesbericht/schalter.js";` | module koordination, **hors module, jeton** |
| `GfCockpit.jsx:756` | `BerichteTab({ …, onTagesberichteTeam = null })` | idem |
| `GfCockpit.jsx:932` | remplacer la ligne du hint : hint d'hier + `{onTagesberichteTeam ? <button className="linkbtn" …>…</button> : null}` | idem |
| `GfCockpit.jsx:1214` | `onTagesberichteTeam={tagesberichtAn() && istErreichbar(TEAM_ANSICHT) === true ? () => goto(TEAM_ANSICHT) : null}` (double garde : `istErreichbar` vaut `() => true` par défaut) | idem |
| `src/modules/tagesbericht/schalter.js` | **rien** (tout existe : `tagesberichtAn`, `istHauptprofil`, `TEAM_ANSICHT`) | — |
| `src/modules/koordination/logic.js:624, 694` | **rien** : les anciens Tag-Berichte gardent « ☀ Tagesbericht » ; `berichtFehler` accepte toujours `tag` | — |

Serveur : **aucun**.

### Textes (allemand)
- Formulaire (sous la puce « 🗓 Wochenbericht ») : « Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“. » + bouton « Zu „Mein Tagesbericht“ » (`onGoto("tagesbericht")` ; `go` refuse une vue hors menu).
- GF « Berichte », après « Jede Abteilung meldet ihre Lage hoch — hier laufen alle Berichte zusammen. » : « Die täglichen Berichte der Büros stehen unter „Tagesberichte Team“. » + lien « Zu „Tagesberichte Team“ ».

### Classes `tb-*` neuves
Aucune : hors module, classes de la maison (`hint`, `linkbtn`, `kf-chip`, `btn-ghost sm`).

### Bancs
`src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` et `src/modules/koordination/__tests__/tb-ersatz-berichte-link.test.jsx` (cartes par `_readFromFuerBank`) :
1. **AUS identique** : clé absente (et « aus ») → `renderToStaticMarkup(BerichtFormular)` et `BerichtBox` octet pour octet = rendu sans les props neuves ; bouton « ＋ Bericht » ouvre en `tag`.
2. **AUS identique, GF** : `BerichteTab` sans `onTagesberichteTeam` = rendu de fbe7554b13 ; `GfCockpitInnen` avec clé AUS → aucun lien, même si `istErreichbar` rend vrai.
3. AN + profil principal bureau → un seul choix « Wochenbericht », aucun bouton « Tagesbericht », ouverture en `woche` sur le lundi, hint + bouton présents.
4. **refus · profil secondaire** du même compte → les deux périodes (pas de remplacement sans remplaçant).
5. **refus · compte non bureau** (`role ≠ disposition`) → les deux périodes.
6. **refus · clé AN mais `tagesberichtHaupt` absent** (montage hors coque) → les deux périodes.
7. Formulaire ouvert en `tag` puis clé basculée → la période reste `tag`, l'envoi part (rien perdu).
8. **lisible** : un ancien Bericht `periode: "tag"` reste dans « Meine Berichte », chez la GF et dans `berichteEingang` avec « ☀ Tagesbericht ».
9. Lien GF : AN + `istErreichbar("tagesberichte_team")` → lien, clic = `goto("tagesberichte_team")` ; **refus** si la vue n'est pas au menu (Teamleiter, QM) → pas de lien.
10. Rejouer tels quels `agenten-bericht-tag-oder-woche`, `agenten-jede-abteilung-meldet`, `gf20-bericht-kennzahlen`, `mod-koordination-1111-07` : verts.
11. App.jsx : la ligne 6126 « avant » existe mot pour mot (ou « après » posée), 22520 lignes, aucune autre ligne touchée (sur le modèle de `tagesbericht/__tests__/app-kopplung.test.js`).

### Banc visuel (démo `?demo=dispo&tagesbericht=an`, profil principal et secondaire)
Meine Aufgaben → « ＋ Bericht » et GF → Berichte, à 390 et 1500, clair et sombre : bouton « Zu „Mein Tagesbericht“ » et lien GF ≥ 44 px de haut, contraste ≥ 4,5:1, aucun débord horizontal (le hint ne pousse pas la puce hors de la carte à 360), console propre ; mêmes captures clé AUS = captures de fbe7554b13.

### Soumis à M8.ersatz-m3
Relecture k97p (fichiers todo, koordination, ligne App). **Paie : rien** (aucun fichier ni donnée Lohn/Urlaub/Abwesenheit touché ; à confirmer sur le diff, ligne CMP-PAIE inchangée).

### Risques
- **Teamleiter** : il lit les Berichte des Abteilungen (BerichtEingang) mais n'a pas « Tagesberichte Team » (`sonder.vollzugriff` = GF, Administrator). Après le remplacement, il ne reçoit plus la Lage **quotidienne** des bureaux (la hebdomadaire reste). Conséquence directe de Q2 : à dire au propriétaire avant la clé.
- **Bureau sans fonction** : un profil principal sans affectation perd le Tag et ne trouve dans « Mein Tagesbericht » que « Für diesen Tag sind keine Aufgaben hinterlegt. ». Porte de pose : chaque compte bureau a au moins une affectation au référentiel avant la clé (liste tirée par la GF, `tagesbericht_stamm_lesen`).
- Ordre des patchs App : A10 puis A12 remplacent la ligne 6127 ; A-ersatz remplace 6126 seulement, après A10 (alias). Le banc 11 le vérifie.
- Garde d'écran seulement : un ancien onglet resté ouvert peut encore envoyer un Tag-Bericht ; il reste lisible, rien ne casse.

---

## FICHE 2 · A+ Datenschutz — clé `tagesbericht:datenschutz`

### Objectif
1. **Information Art. 13** à la première ouverture de « Mein Tagesbericht », relisible à tout moment ; nouvelle carte à chaque nouvelle Fassung.
2. **« Meine Daten »** : Auskunft (Art. 15) de soi seul, `korrekturen` comprises, téléchargeable (Art. 20).
3. **« Schwärzen »** (Art. 17) : la personne efface le Verlauf de ses jours (anciens statuts / heures dans `korrekturen`) ; la leitung efface un texte d'autrui.
4. **Purge de conservation** (Q5), liste fermée, service_role seul, à blanc par défaut, comptage AVANT/APRÈS.
5. **N2** : brouillons du rapport purgés à la déconnexion voulue, à 14 jours, et jamais sous une clé anonyme.

### Décisions qui la fondent
§0 Q1 (pas de Betriebsrat ni de DSB ; Art. 13 signé par la GF ; VVT), **Q5** (textes : fin d'année + 3 ans ; propositions non reprises 90 j ; brouillons 14 j ; **purge réelle à l'échéance** — exception nommée à « jamais de DELETE », pose = acte de M8 relu par M3), Q7 (IA permise, Josan propose seulement, mention Art. 13, Art. 28 à vérifier par la GF), additif N1 (droit `sonder.tagesbericht_stand` : GF, QM, Administrator), constat N2 (RAPPORT fbe7554b13).

### Ce qui existe (preuves)
- Bouton « Wer liest meinen Bericht? » + texte court (`MeinTagesbericht.jsx:44-48`, `:224-231`) — il ne nomme ni le QM (lot 5), ni les durées, ni les droits.
- `korrekturen` : ancienne valeur gardée pour `status` et `zeit` (`basis.sql:590-596`) ; pour un texte, seulement `{feld, thema_id, am, art:'text_geaendert'}` sans contenu (`:599-617`). Rien ne rend `korrekturen` au client (`tagesbericht_tag_json`, `:332-348`).
- Gabarit serveur : RLS sans policy + revoke + grant service_role (`basis.sql:208-219`), `tagesbericht_an()` (`:235-248`), `tagesbericht_konto()` (`:264-291`, 42501 module AUS / anon / inactif / non bureau), `search_path ''`, inverse qui garde les tables (`supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql:1-5`).
- Tables personnelles du module : `tagesbericht_tage` (+ `korrekturen`), `tagesbericht_eintraege`, `tagesbericht_erinnerungen` (`20261124230000_tagesbericht_erinnerung.sql:66-86`). Référentiel : funktionen, themen, zuordnungen, personen, einstellungen, signale.
- Brouillons : `localStorage["tagesbericht:entwurf:<profil_id|ich>:<datum>"]` = `{version, entwurf, beruehrt, am}` (`TagEditor.jsx:67-74`, `:285-290`) ; effacé seulement après un envoi réussi (`:278`) ; **repli `"ich"`** si `bericht.profil_id` manque (`:69`). La déconnexion efface miroir et valeurs (`AuthGate.jsx:423`, `:450`, `:921` : `spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();`) mais pas les brouillons.
- Bande du Ressort (patch A10, `enteteModell.js:25`) et hook `useTagesberichtSchalter` (`schalter.js:131-141`) : **déjà faits**, hors de cette fiche.

### Lots
- **A+1a** serveur Datenschutz (migration, inverse, banc PGlite) — agent serveur (A1).
- **A+1b** serveur Aufbewahrung (migration à part, pose à part) — agent serveur (A1).
- **A+2** client : Hinweis, Meine Daten, Schwärzen — A3, A5, A4, A7, A9, + un composant neuf.
- **A+3** N2 brouillons — A4 + `AuthGate.jsx` (jeton).

### Fichiers
| Fichier | Action | Propriétaire |
|---|---|---|
| `supabase/migrations/20261125100000_tagesbericht_datenschutz.sql` + `supabase/rollback/…_inverse.sql` + `__tests__/datenschutz-pglite.test.js` | création | agent serveur (A1) |
| `supabase/migrations/20261125110000_tagesbericht_aufbewahrung.sql` + inverse + `__tests__/aufbewahrung-pglite.test.js` | création | agent serveur (A1) |
| `src/modules/tagesbericht/schalter.js` | ajout `DATENSCHUTZ_SCHALTER = "tagesbericht:datenschutz"`, `tagesberichtDatenschutzAn()` (= `tagesberichtAn() && schalterAn(...)`, try/catch → false) | A3 |
| `repository.js`, `hooks.js`, `demo.js` (+ `repository.test.js`, `schalter.test.js`) | `hinweisLesen()`, `hinweisBestaetigen(fassung)`, `auskunft({jahr})`, `schwaerzen({profil, datum, thema_id, feld, version})` ; hooks `useHinweis()`, `useAuskunft(jahr)`, `useSchwaerzen()` ; la démo répond aux mêmes formes et mêmes refus | A3 |
| `konstanten.js` | `HINWEIS_FASSUNG = 1`, `HINWEIS_TEXT` (bloc ci-dessous), `AUFBEWAHRUNG = { textJahre: 3, vorschlagTage: 90, entwurfTage: 14 }` | A2 (constantes) |
| `components/DatenschutzHinweis.jsx` + `components/MeineDaten.jsx` + `__tests__/datenschutz-hinweis.test.jsx`, `__tests__/meine-daten.test.jsx` | création | agent client neuf (A+2) |
| `components/MeinTagesbericht.jsx:224-231` | sous la clé : la carte (si `fassung < HINWEIS_FASSUNG`) à la place du bouton ; sinon deux boutons « Datenschutzhinweis » · « Meine Daten » ; clé AUS : les lignes d'aujourd'hui, mêmes octets | A5 |
| `components/ThemaKarte.jsx:56-63` (branche `nurLesen`) | prop `onSchwaerzen(feld)` facultative : bouton « Schwärzen » sous un champ non vide ; absente = rendu d'aujourd'hui | A4/A11 |
| `components/TagEditor.jsx:208, 519` | passer `onSchwaerzen` (seulement `nurLesen`) ; `TextAnzeige` d'un champ vide reste « — » | A4 |
| `components/PersonLeser.jsx:51` | `MeinTagesbericht … onSchwaerzen` quand `tagesberichtDatenschutzAn()` (leitung) | A7 |
| `components/MeinTagesbericht.jsx:214` | transmettre `onSchwaerzen` au `TagEditor` | A5 |
| `src/styles/tagesbericht.js` + `styles.test.js` | classes ci-dessous | A9 |
| **A+3** `src/modules/tagesbericht/entwurfAblage.js` + `__tests__/entwurf-ablage.test.js` | création : `entwurfSchluessel(profilId, datum)` (null sans profil), `lesen/schreiben/loeschen`, `entwuerfeVergessen()` (toute clé `tagesbericht:entwurf:`, copie des clés avant retrait, comme `storage.js:1964-1974`), `entwuerfeAufraeumen({ profilId, jetzt })` (retire > 14 j et ceux d'un autre profil), `entwuerfeListe(profilId)` | A4 |
| `components/TagEditor.jsx:67-74` | remplacer les helpers locaux par `entwurfAblage.js` ; **plus de repli `"ich"`** : sans `profil_id`, aucun brouillon écrit ; `entwuerfeAufraeumen` au montage | A4 |
| `src/AuthGate.jsx:921` | remplacer la ligne : ajouter `tagesberichtEntwuerfeVergessen();` après `kopfBasisVergessen();` (import ajouté sur une ligne d'import existante, remplacement) — départ **voulu** seulement | coque, **hors module, jeton du coordinateur** |

`AuthGate.jsx:423` (SIGNED_OUT) et `:450` (session morte, 401) **ne bougent pas** : une session expirée en pleine frappe ne doit pas perdre un brouillon non envoyé (même esprit que la doctrine B, `storage.js:1944-1947`) ; ces brouillons sont protégés par le profil dans la clé, la purge à 14 jours et `entwuerfeAufraeumen` au prochain montage d'un autre profil.
N2 n'est pas sous `tagesbericht:datenschutz` : c'est une correction de la Stufe A (constat N2). Module AUS = aucun brouillon n'existe = rien n'est retiré (identique au bit près).

### Serveur — esquisse A+1a (texte, pas un fichier du dépôt)
```sql
-- 20261125100000 · TAGESBERICHT — A+ DATENSCHUTZ (Art. 13, 15, 17, 20). Aucun droit neuf ; aucun DELETE.
-- Clés : tagesbericht:modul ET tagesbericht:datenschutz ; sinon 42501. Fonctions retirées par l'inverse,
-- colonnes gardées. Fiche : docs/schalter/tagesbericht-datenschutz.md
alter table public.tagesbericht_personen add column if not exists hinweis_fassung int
  check (hinweis_fassung is null or hinweis_fassung >= 1);
alter table public.tagesbericht_personen add column if not exists hinweis_am timestamptz;

create or replace function public.tagesbericht_datenschutz_an() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'tagesbericht:datenschutz' = 'an'
                     from public.app_config c where c.key = 'read_from'), false); $$;
revoke all on function public.tagesbericht_datenschutz_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_datenschutz_an() to service_role;

create or replace function public.tagesbericht_hinweis_fassung() returns int
language sql immutable set search_path = '' as $$ select 1 $$;   -- = konstanten.js HINWEIS_FASSUNG (banc)

-- 'leitung' | 'buero' (tagesbericht_konto : module, anon, inactif, Mitarbeiter → 42501), puis la clé propre
create or replace function public.tagesbericht_datenschutz_konto() returns text
language plpgsql stable security definer set search_path = '' as $$
declare k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_datenschutz_an() then
    raise exception 'Datenschutz-Funktionen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end; $$;
-- revoke public/anon/authenticated ; grant service_role (interne, comme tagesbericht_konto)

create or replace function public.tagesbericht_hinweis_lesen() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare ich uuid := auth.uid(); p public.tagesbericht_personen;
begin
  perform public.tagesbericht_datenschutz_konto();
  select * into p from public.tagesbericht_personen x where x.profil_id = ich;
  return jsonb_build_object('aktuell', public.tagesbericht_hinweis_fassung(),
                            'fassung', p.hinweis_fassung, 'am', p.hinweis_am);
end; $$;

create or replace function public.tagesbericht_hinweis_bestaetigen(p_fassung int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_fassung is distinct from public.tagesbericht_hinweis_fassung() then
    raise exception 'Veraltete Fassung des Datenschutzhinweises — bitte neu laden' using errcode = '22023';
  end if;
  insert into public.tagesbericht_personen as x (profil_id, hinweis_fassung, hinweis_am)
  values (ich, p_fassung, now())
  on conflict (profil_id) do update
    set hinweis_am = case when x.hinweis_fassung = excluded.hinweis_fassung then x.hinweis_am else now() end,
        hinweis_fassung = excluded.hinweis_fassung;        -- geaendert_am/geaendert_von (leitung) intouchés ; rejeu = 1re date
  return public.tagesbericht_hinweis_lesen();
end; $$;

-- Auskunft : TOUJOURS soi (aucun paramètre de profil). p_jahr null = sommaire ; sinon les jours de l'année.
create or replace function public.tagesbericht_auskunft(p_jahr int default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_jahr is not null and (p_jahr < 2000 or p_jahr > extract(year from public.tagesbericht_heute())::int) then
    raise exception 'Jahr ungültig' using errcode = '22023';
  end if;
  if p_jahr is null then
    return jsonb_build_object(
      'person', (select to_jsonb(x) - 'geaendert_von' from public.tagesbericht_personen x where x.profil_id = ich),
      'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion', f.name, 'art', z.art,
          'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis, 'archiviert', z.archiviert_am is not null)
          order by z.gueltig_ab) from public.tagesbericht_zuordnungen z
          join public.tagesbericht_funktionen f on f.id = z.funktion_id where z.profil_id = ich), '[]'),
      'jahre', coalesce((select jsonb_agg(jsonb_build_object('jahr', j, 'tage', n) order by j)
          from (select extract(year from g.datum)::int j, count(*) n from public.tagesbericht_tage g
                 where g.profil_id = ich group by 1) s), '[]'),
      'erinnerungen', coalesce((select jsonb_agg(jsonb_build_object('tag', e.tag, 'tage', e.tage,
          'gesendet_am', e.gesendet_am, 'kanal', e.kanal) order by e.gesendet_am)   -- jamais von_profil
          from public.tagesbericht_erinnerungen e where e.an_profil = ich), '[]'));
  end if;
  return jsonb_build_object('jahr', p_jahr, 'tage', coalesce((select jsonb_agg(
      public.tagesbericht_tag_json(g.id) || jsonb_build_object('korrekturen', g.korrekturen,
        'erstellt_am', g.erstellt_am, 'archiviert', g.archiviert_am is not null) order by g.datum)
      from public.tagesbericht_tage g where g.profil_id = ich
       and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)), '[]'));
end; $$;

-- Schwärzen : p_profil null = soi ; un autre → leitung seulement. p_feld : erledigt|geplant|zielbezug (p_thema_id
-- requis) ou 'verlauf' (p_thema_id null : retire 'vorher' de toutes les korrekturen status/zeit du jour).
create or replace function public.tagesbericht_text_schwaerzen(p_profil uuid, p_datum date, p_thema_id uuid,
  p_feld text, p_version int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid(); k text := public.tagesbericht_datenschutz_konto();
        wer uuid := coalesce(p_profil, auth.uid()); g public.tagesbericht_tage; n int;
begin
  if wer <> ich and k <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_feld is null or p_feld not in ('erledigt', 'geplant', 'zielbezug', 'verlauf')
     or (p_feld = 'verlauf') <> (p_thema_id is null) then
    raise exception 'Schwärzen: Feld ungültig' using errcode = '22023';
  end if;
  select * into g from public.tagesbericht_tage x
   where x.profil_id = wer and x.datum = p_datum and x.archiviert_am is null for update;
  if not found then raise exception 'Kein Eintrag an diesem Tag' using errcode = '22023'; end if;
  if p_version is distinct from g.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = '40001';
  end if;
  if p_feld = 'verlauf' then
    if not exists (select 1 from jsonb_array_elements(g.korrekturen) e where e ? 'vorher' and e -> 'vorher' <> 'null'::jsonb) then
      raise exception 'Nichts zu schwärzen' using errcode = '22023';
    end if;
    update public.tagesbericht_tage x set korrekturen = (select coalesce(jsonb_agg(case when e ? 'vorher'
        then (e - 'vorher') || jsonb_build_object('vorher', null) else e end order by o), '[]')
        from jsonb_array_elements(x.korrekturen) with ordinality t(e, o)) where x.id = g.id;
  else
    update public.tagesbericht_eintraege e set
      erledigt  = case when p_feld = 'erledigt'  then null else e.erledigt  end,
      geplant   = case when p_feld = 'geplant'   then null else e.geplant   end,
      zielbezug = case when p_feld = 'zielbezug' then null else e.zielbezug end, geaendert_am = now()
     where e.tag_id = g.id and e.thema_id = p_thema_id
       and ((p_feld = 'erledigt' and e.erledigt is not null) or (p_feld = 'geplant' and e.geplant is not null)
            or (p_feld = 'zielbezug' and e.zielbezug is not null));
    get diagnostics n = row_count;
    if n = 0 then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
  end if;
  update public.tagesbericht_tage x set version = x.version + 1, geaendert_am = now(),
    korrekturen = x.korrekturen || jsonb_build_object('art', 'geschwaerzt', 'feld', p_feld, 'thema_id', p_thema_id,
      'am', now(), 'durch', case when wer = ich then 'selbst' else 'leitung' end)   -- un rôle, jamais un uuid
   where x.id = g.id;
  return public.tagesbericht_tag_json(g.id);
end; $$;

-- hinweis_lesen, hinweis_bestaetigen, auskunft, text_schwaerzen :
--   revoke execute … from public, anon ; grant execute … to authenticated, service_role.
-- Aucune écriture dans event_log ni app_state. La ligne de l'entrée reste (pas de DELETE) avec le champ à null.
```
Inverse A+1a : `drop function if exists` des 7 fonctions (ordre inverse) ; **les colonnes `hinweis_*` restent** et se relisent au re-aller.

### Serveur — esquisse A+1b (purge, exception Q5)
```sql
-- 20261125110000 · TAGESBERICHT — A+ AUFBEWAHRUNG (§0 Q5). EXCEPTION NOMMÉE à « jamais de DELETE ».
-- LISTE FERMÉE : tagesbericht_eintraege, tagesbericht_tage (korrekturen comprises), tagesbericht_erinnerungen.
-- JAMAIS : le référentiel (funktionen, themen, zuordnungen, personen, einstellungen, signale), event_log,
-- app_state, ni aucune table de paie, de temps, d'Urlaub ou d'Abwesenheit. service_role seul. À BLANC par défaut.
-- Échéance : un jour de l'année J est gardé jusqu'au 31.12.(J+3) → au Stichtag S, grenze = 01.01.(année(S) − 3).
-- Propositions (90 j) : aucune table avant F2 ; F2 étendra CETTE fonction par sa propre migration, relue M3.
-- Brouillons (14 j) : sur l'appareil seulement (entwurfAblage.js).
create table if not exists public.tagesbericht_loeschprotokoll (
  id uuid primary key default gen_random_uuid(), am timestamptz not null default now(),
  stichtag date not null, grenze date not null, ausgefuehrt boolean not null, zahlen jsonb not null);  -- comptes seuls
alter table public.tagesbericht_loeschprotokoll enable row level security;
revoke all on public.tagesbericht_loeschprotokoll from public, anon, authenticated;
grant all on public.tagesbericht_loeschprotokoll to service_role;
-- + tabellen_klassen ('tagesbericht_loeschprotokoll', 'betrieb', …)

create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare heute date := public.tagesbericht_heute(); s date := coalesce(p_stichtag, public.tagesbericht_heute());
        grenze date; vorher jsonb; faellig jsonb; nachher jsonb; ne int := 0; nt int := 0; nr int := 0; z jsonb;
begin
  if s > heute then raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023'; end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if p_ausfuehren then
    if not coalesce((select c.value ->> 'tagesbericht:datenschutz' = 'an' from public.app_config c
                      where c.key = 'read_from'), false) then
      raise exception 'Löschen nur mit tagesbericht:datenschutz = an' using errcode = '42501';
    end if;
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen
      in share row exclusive mode;
  end if;
  vorher := jsonb_build_object('tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
    'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
    'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen));
  faellig := jsonb_build_object(
    'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                 join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
    'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
    'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze));
  if p_ausfuehren then
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;                    get diagnostics ne = row_count;
    delete from public.tagesbericht_tage g where g.datum < grenze;  get diagnostics nt = row_count;
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze; get diagnostics nr = row_count;
  end if;
  nachher := jsonb_build_object('tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
    'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
    'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen));
  if (vorher ->> 'tagesbericht_eintraege')::int - ne <> (nachher ->> 'tagesbericht_eintraege')::int
     or (vorher ->> 'tagesbericht_tage')::int - nt <> (nachher ->> 'tagesbericht_tage')::int
     or (vorher ->> 'tagesbericht_erinnerungen')::int - nr <> (nachher ->> 'tagesbericht_erinnerungen')::int then
    raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
  end if;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', p_ausfuehren, 'vorher', vorher,
    'faellig', faellig, 'geloescht', jsonb_build_object('tagesbericht_eintraege', ne, 'tagesbericht_tage', nt,
    'tagesbericht_erinnerungen', nr), 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, p_ausfuehren, z);
  return z;
end; $$;
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
```
Inverse A+1b : `drop function` ; la table `tagesbericht_loeschprotokoll` **reste** (avec ses lignes).
Exploitation (acte de M8, relu par M3) : appel à blanc → lecture de `faellig` → appel `p_ausfuehren => true` → les deux retours (AVANT/APRÈS) dans le rapport de pose. Pas de pg_cron dans ce lot. Aucune ligne n'est échue avant le 01.01.2030 (premiers jours : 2026).

### Textes allemands

**Carte « Datenschutzhinweis zum Tagesbericht » (Fassung 1)** — information, pas consentement : un seul bouton « Verstanden » ; la saisie n'est pas bloquée. Les crochets sont à remplir par la Geschäftsführung avant la clé.
> **Datenschutzhinweis zum Tagesbericht** (Fassung 1)
> **Verantwortlich:** [Unternehmen, Anschrift, Kontakt — von der Geschäftsführung einzusetzen].
> **Wozu:** Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt, Geplant, Zielbezug & Hindernisse), deinen Tagesstatus und deine Uhrzeiten. Er dient der Abstimmung im Büro, der Planung und der Vertretung. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Arbeitsverhältnisses); für den Status „Krank“ Art. 9 Abs. 2 lit. b DSGVO [Rechtsgrundlagen von der Geschäftsführung prüfen lassen]. Die Stunden gehen in keine Lohnabrechnung.
> **Wer sieht was:** Du siehst deinen ganzen Bericht. Die Geschäftsführung und die Administration lesen alle Berichte. Qualitätsmanagement, Geschäftsführung und Administration sehen außerdem, an welchen Tagen dein Bericht noch fehlt — nur das Datum, nie Text, Status oder Uhrzeit — und können dich daran erinnern. Wer deine Funktion vertritt, sieht nur, an welchen Tagen sie zu vertreten ist — nie den Grund. Es gibt keine Weitergabe an Dritte außerhalb des Unternehmens, außer wie unten zur KI beschrieben.
> **Wie lange:** Berichte (Texte, Status, Uhrzeiten, Änderungsvermerke) und Erinnerungen bis zum Ende des dritten Kalenderjahres nach dem Berichtstag, danach werden sie gelöscht. Entwürfe auf deinem Gerät höchstens 14 Tage; beim Abmelden werden sie sofort gelöscht. Vorschläge, die du nicht übernimmst, 90 Tage. Wenn du einen Text änderst, wird der alte Text nicht aufbewahrt — nur, dass er geändert wurde.
> **KI:** Josan, der Assistent der App, kann dir einen Entwurf oder eine Formulierung vorschlagen. Dafür kann der betreffende Text an das Sprachmodell eines Dienstleisters übermittelt werden [Anbieter und Vertrag nach Art. 28 DSGVO: von der Geschäftsführung einzusetzen]. Josan schlägt nur vor: Nichts wird ohne deine Bestätigung übernommen. Status und Uhrzeiten setzt die KI nie, Lohndaten werden nie übermittelt. Es gibt keine automatisierte Entscheidung über dich (Art. 22 DSGVO).
> **Deine Rechte:** Auskunft (Art. 15) — unter „Meine Daten“; Berichtigung (Art. 16) — du änderst deinen Bericht selbst; Löschung (Art. 17) — „Verlauf schwärzen“ unter „Meine Daten“ oder Antrag an die Geschäftsführung; Einschränkung (Art. 18); Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21). Beschwerde bei der Aufsichtsbehörde (Art. 77): Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz.
> [Verantwortlich unterzeichnet: Geschäftsführung, Datum]
> Bouton : **Verstanden** · ensuite : liens **Datenschutzhinweis** · **Meine Daten**

**Meine Daten** : titre « Meine Daten im Tagesbericht » ; « Hier steht alles, was der Tagesbericht über dich speichert. » ; « Datenschutzhinweis gelesen am {datum} (Fassung {n}) » / « Datenschutzhinweis noch nicht bestätigt » ; « Funktionen » ; « Erinnerungen » ; « Jahr {jjjj} · {n} Tage » + « Anzeigen » + « Als Datei herunterladen » ; « Änderungsvermerke » : « Status geändert, vorher: {status} » · « Zeit geändert, vorher: {von}–{bis} » · « Text geändert (alter Text nicht aufbewahrt) » · « Geschwärzt am {datum} — von dir » / « — von der Geschäftsführung » ; « Verlauf schwärzen ».
Confirmation (`frage`) : « Verlauf dieses Tages schwärzen? » / « Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt. » / « Schwärzen » · « Abbrechen ».
**Leitung, lecteur** : bouton « Schwärzen » ; confirmation « Diesen Text endgültig schwärzen? » / « Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat. » ; champ rendu « — geschwärzt — ». Erreurs : le message du serveur tel quel.
**N2** (TagEditor, état offline/non envoyé) : « Nicht gesendet — beim Abmelden wird dieser Entwurf auf diesem Gerät gelöscht. »

### Classes `tb-*` à demander à A9
`tb-datenschutz tb-datenschutz-kopf tb-datenschutz-text tb-datenschutz-aktion tb-meine-daten tb-meine-daten-jahr tb-meine-daten-tag tb-korrektur tb-korrektur--geschwaerzt tb-schwaerzen tb-geschwaerzt` (+ `button.tb-schwaerzen` ≥ 44 px).

### Bancs
**`datenschutz-pglite.test.js`** (monde du banc de base : chefin GF, deux bureaux, un Mitarbeiter, un inactif)
- ⓪ refus · `tagesbericht:datenschutz` absente (module « an ») → les 4 RPC 42501, rien écrit ; module absent → 42501.
- ① refus · anon → 42501 ; Mitarbeiter → 42501 ; compte inactif → 42501.
- ② Hinweis : bestätigen(1) → `{aktuell:1, fassung:1, am}` ; refus · bestätigen(0) et (2) → 22023 ; rejeu garde la première date ; une ligne `personen` absente est créée sans toucher `std_*`, `farbe`, `geaendert_*` ; `hinweis_fassung()` = `HINWEIS_FASSUNG` de `konstanten.js`.
- ③ Auskunft : aucune signature avec un uuid (`pg_proc`) ; rend les jours, entrées, `korrekturen`, jours archivés, affectations archivées, erinnerungen **sans `von_profil`** ; les données de l'autre bureau n'y sont jamais ; refus · année 1999 ou future → 22023.
- ④ Schwärzen : soi → champ null, `version + 1`, korrektur `{art:'geschwaerzt', durch:'selbst'}` ; refus · bureau sur un autre profil → 42501, rien écrit ; leitung sur un autre → `durch:'leitung'` ; refus · version périmée → 40001 rien écrit ; refus · feld inconnu, `verlauf` avec thema, texte sans thema → 22023 ; refus · champ déjà vide → 22023 ; refus · jour absent → 22023 ; `verlauf` → plus aucune `vorher` non nulle, `feld`/`am` gardés ; aucun contenu de texte dans aucune korrektur (balayage jsonb).
- ⑤ aucune ligne neuve dans `event_log` ni `app_state` après tous les cas.
- ⑥ refus · lecture/écriture directe des tables (colonnes neuves comprises) et de `datenschutz_konto`/`datenschutz_an` par authenticated → 42501.
- ⑦ aller/retour/re-aller : migration → inverse (fonctions parties, colonnes et valeurs `hinweis_*` présentes) → migration → `hinweis_lesen` rend la même date ; les RPC de la base restent vertes.

**`aufbewahrung-pglite.test.js`**
- ⓐ refus · bureau, GF (authenticated), anon → 42501.
- ⓑ à blanc par défaut : appel sans paramètre → `ausgefuehrt:false`, `faellig > 0`, `vorher = nachher`, rien effacé, une ligne de protocole.
- ⓒ refus · Stichtag futur → 22023.
- ⓓ refus · `p_ausfuehren` sans `tagesbericht:datenschutz` → 42501, rien effacé, aucun protocole.
- ⓔ échéance : Stichtag 01.01.(J) → jour 31.12.(J−4) effacé avec ses entrées, jour 01.01.(J−3) gardé ; erinnerungen même règle ; `vorher − geloescht = nachher` ; jours archivés compris.
- ⓕ **liste fermée** : comptes identiques avant/après pour le référentiel (6 tables), `event_log`, `app_state`, `tagesbericht_loeschprotokoll` (sauf +1) et pour des tables témoins de paie, de temps, d'Urlaub et d'Abwesenheit présentes dans le monde du banc ; relevé du texte de la migration : chaque `delete from` vise une des trois tables, aucun `truncate`, aucun `drop table`.
- ⓖ rejeu : second `p_ausfuehren` → `geloescht` à 0.
- ⓗ aller/retour/re-aller : inverse → fonction partie, protocole et lignes gardés → re-migration → à blanc rend les mêmes `faellig`.

**Client**
- `schalter.test.js` : `tagesberichtDatenschutzAn()` faux sans module, sans clé, carte illisible.
- `datenschutz-hinweis.test.jsx` : **clé AUS identique** (MeinTagesbericht = rendu de fbe7554b13, bouton « Wer liest meinen Bericht? ») ; AN + `fassung` null → carte, texte complet, « Verstanden » appelle `hinweisBestaetigen(1)` ; AN + fassung courante → liens seulement ; **refus** · `nurLesen` (GF dans le lecteur) → ni carte ni « Meine Daten » ; erreur serveur → message, la saisie reste utilisable ; le texte ne contient aucun nom de personne (aucune entrée des comptes de démo).
- `meine-daten.test.jsx` : sommaire puis année ; korrekturen rendues en clair ; « Verlauf schwärzen » demande confirmation, Abbrechen = aucun appel ; téléchargement = le JSON reçu, sans ajout ; **refus** · pas de choix de profil possible à l'écran.
- `tag-editor.test.jsx` / `team-kalender.test.jsx` : `onSchwaerzen` absent = DOM identique ; présent (leitung, `nurLesen`) → bouton sous un champ non vide seulement, confirmation, appel avec la version lue ; **refus** · jamais en écriture (personne sur son propre éditeur).
- `entwurf-ablage.test.js` : clé sans profil → null, rien écrit ; `entwuerfeVergessen` retire toutes les clés `tagesbericht:entwurf:` et seulement elles (clés voisines `tagesbericht:ansicht`, `spiegel:*`, `ausstand:*` intactes, retrait sur copie des clés) ; `entwuerfeAufraeumen` retire > 14 jours et ceux d'un autre profil ; sans `localStorage` → 0, ne lève pas ; **module AUS : localStorage identique**.
- AuthGate : banc de ligne (la 921 « avant » existe mot pour mot) + simulation : départ voulu → brouillons retirés ; session expirée (`:450`) → brouillons gardés.

### Banc visuel
Carte de démo `tagesbericht:modul` + `tagesbericht:datenschutz` « an » (copie jetable, `_readFromFuerBank`, comme pour fbe7554b13). Captures : carte Hinweis, Meine Daten (sommaire, année dépliée), lecteur GF avec « Schwärzen » et « — geschwärzt — » ; 390 et 1500, clair et sombre. Critères : aucun débord horizontal (texte long du Hinweis à 360), boutons « Verstanden », « Schwärzen », « Als Datei herunterladen », « Verlauf schwärzen » ≥ 44 px, contraste ≥ 4,5:1 (texte, liens, `tb-geschwaerzt` en sombre), la carte ne masque pas l'éditeur, console propre.

### Soumis à M8.ersatz-m3
Relecture k97p des deux migrations, avec attention à : l'**exception DELETE** (liste fermée, échéance, à blanc par défaut, clé, service_role seul), l'absence de `von_profil` dans l'Auskunft, `durch` = rôle jamais uuid, aucun droit neuf. **Paie : rien** — mais M3 relit la liste fermée et le banc ⓕ (aucune table de paie, de temps, d'Urlaub ni d'Abwesenheit dans la purge). La pose de la purge (A+1b) est un acte séparé de M8.

### Risques
- Le texte Art. 13 a des **trous à remplir par la GF** (responsable, prestataire IA/Art. 28, signature, contrôle des bases légales) : la clé ne passe pas « an » avant. Le texte d'aujourd'hui (`MeinTagesbericht.jsx:46`) est faux dès que `tagesbericht:erinnerung` est « an » (il ne nomme pas le QM) : A+ le corrige.
- La purge efface aussi les jours **archivés** et les rappels : voulu (Q5). Le **référentiel** (affectations d'une personne partie) n'est pas purgé : hors Q5, à décider à part par le propriétaire.
- `tagesbericht_tag_schreiben` accepte un jour ancien : un jour purgé pourrait renaître par une saisie tardive (> 3 ans) — improbable ; garde possible plus tard (22023 hors délai), non incluse.
- Sauvegardes de la base : la suppression n'y est pas immédiate ; à dire dans le VVT (GF).
- N2 : un brouillon non envoyé est perdu à la déconnexion voulue — dit à l'écran avant (texte N2). Session expirée : brouillon gardé (14 jours, profil dans la clé).
- Une entrée schwärzée reste une ligne à champs null : un jour entièrement schwärzé redevient « offen » (Stand, quote). Dit dans la confirmation leitung ? → oui, à ajouter si M3 le demande.

---

## FICHE 3 · F1 Saisie éclair — clé `tagesbericht:schnell` (client seul)

### Objectif
Un jour ordinaire saisi au téléphone en 30 s, sans rien écrire à la place de la personne : statut en puces, heure « Wie immer » d'un tap, reprise du Geplant du dernier rapport en [Erledigt · Noch offen · Entfällt], « Alles wie geplant » avec confirmation, barre basse collante, tâches repliées au téléphone, 40001 en deux colonnes, entwürfe non envoyés signalés.

### Décisions qui la fondent
§0 Q8 (F1 après A+, client seul) ; §4 F1 du concept v7 ; T5 §2.1 (proposer ≠ écrire ; statut/heure jamais sans tap ; jamais écraser un champ rempli), §2.3, §2.6 ; T9 §2.2 (maquette `t9/1-buero-tag.html`) ; arbitrage v7 : **bande du Ressort, pas le gros en-tête de la maquette** ; ordre du propriétaire A11 (grande zone d'écriture : on **replie**, on ne rétrécit pas `SchreibFeld`).

### Déjà fait à fbe7554b13 (ne pas refaire)
| T5/T9 demandait | Fait par | Preuve |
|---|---|---|
| `pagehide` / `visibilitychange` : la frappe part tout de suite | A4 | `TagEditor.jsx:344-362` |
| copie locale par (profil, datum), avec version lue ; renvoi à `online` ; effacée après succès | A4 | `:67-74`, `:278`, `:285-290`, `:351-354` |
| brouillon de même version repris au montage, plus vieux = proposé | A4 | `:124-136` |
| 40001 : frappe jamais effacée, proposée sous chaque champ (Übernehmen/Verwerfen), « Neu laden » sort du conflit (B2) | A4 | `:301-314`, `:399-410`, `ThemaKarte.jsx:27-36, 80-83` |
| proposition d'heure (si texte et Von/Bis vides), reprise d'un geste | A4 | `:415`, `:487-495` |
| grande zone, « Groß schreiben » en `<dialog>` | A11 | `SchreibFeld.jsx:1-40` (≥ 8 lignes) |
| la veille lue pour le Geplant | A5 | `MeinTagesbericht.jsx:172-173` (`von − 1`) |
Reste à F1 : puces, « Wie immer » sans condition de texte, bloc Geplant du **dernier** rapport (le lundi, la veille est un dimanche : C5), « Alles wie geplant », repli des tâches, barre collante, mise en page du 40001 en deux colonnes, bandeau des entwürfe d'autres jours.

### Règles (et refus)
1. **Puces de statut** (`role="radiogroup"`, puces `role="radio"`) : Büro · Homeoffice · Außendienst · Urlaub (défaut de l'annexe v7, positions fixes) + « Mehr … » qui ouvre le `JosanWahl` existant (les 6 autres et « — kein Status — »). Un tap = `aendern(status)` (chemin d'aujourd'hui). Le statut du dernier rapport est **entouré** (« wie zuletzt »), jamais choisi ; s'il est sous « Mehr » (Krank compris), rien n'est entouré. Jour futur ≤ 90 j : seules Urlaub et Frei (`VORAUS_STATUS`).
2. **« Wie immer · 09:00–17:30 »** (`zeitVorschlag`, `logic.js:160-164`) : visible quand Von et Bis sont vides, jour non futur, statut hors `STATUS_OHNE_ZEIT` ; un tap pose les deux par `aendern(…, "zeit")`. Jamais posé seul.
3. **Bloc « Seit deinem letzten Bericht ({Wochentag TT.MM.}) »** : le dernier jour `d < datum` dans les 14 jours où une tâche **d'aujourd'hui** (`themenAmTag(bericht, datum)`) a un Geplant non vide. Un Punkt = un élément de liste (`- `, `1. `, `[ ] `) ou le texte entier ; `[x] ` ignoré. Par Punkt : **Erledigt** → ajouté à l'Erledigt d'aujourd'hui de la tâche ; **Noch offen** → ajouté à son Geplant ; **Entfällt** → la ligne se cache (état d'écran seulement, rien écrit, rien stocké). Ajout = le texte si le champ est vide, sinon `alt + "\n" + neu` (préfixe `- ` gardé pour un élément de liste) : **jamais d'écrasement**. Un Punkt dont le texte (`reinText`, normalisé) est déjà dans le champ cible ne s'affiche plus. **Jamais l'Erledigt du dernier rapport**, jamais son Zielbezug, jamais son statut ni son heure. Une tâche du dernier rapport absente aujourd'hui : rien.
4. **« Alles wie geplant »** : `frage()` de la maison, « {n} geplante Punkte als erledigt übernehmen? » ; Oui = règle 3 « Erledigt » pour chaque Punkt visible ; ne touche ni statut ni heure ; Abbrechen = rien.
5. **Repli des tâches** à < 640 px (matchMedia) : ligne « {nr} · {titre} · {aperçu Erledigt | „noch leer“} », un tap déplie ; « Alle aufklappen » / « Zuklappen ». **Jamais replié** : la tâche qui a le focus, une erreur 22023, ou une saisie proposée après 40001. ≥ 640 px : déplié comme aujourd'hui.
6. **Barre basse collante** (`position: sticky; bottom: 0`, dans `tb-modul`) : « ✓ Gespeichert · {hh:mm} · {x} von {n} Themen » (le `role="status"` existant déplacé, pas doublé) + **« Tag fertig »** = `speichern()` tout de suite ; au succès, si un autre jour du Soll des 14 derniers jours est offen, un bouton « Nächster offener Tag: {Wochentag TT.MM.} » (aucune navigation imposée). En 40001 : le bandeau et « Neu laden » vivent dans la barre. À < 640 px, la barre redevient statique tant qu'un champ a le focus (clavier du téléphone).
7. **40001 en deux colonnes** : mêmes données que le `rest` d'aujourd'hui ; par champ différent, « Auf dem Server » | « Deine Eingabe (dieses Gerät) », boutons « Meine übernehmen » (= Übernehmen) / « Server behalten » (= Verwerfen). ≥ 640 px côte à côte, < 640 px l'une sous l'autre. Aucune fusion automatique.
8. **Entwürfe d'autres jours** : bandeau en tête de « Mein Tagesbericht » « Nicht gesendete Entwürfe auf diesem Gerät: {TT.MM.} öffnen » (`entwuerfeListe(profil)` de la fiche 2 A+3) ; ouvrir = le jour ; l'envoi suit la règle de reprise existante.
9. **Refus** : aucun envoi sans écran ouvert (pas de file, pas de worker : seuls les envois existants de TagEditor) ; rien en `nurLesen` (GF, lecteur) ni pour un jour au-delà de J+90 ; rien posé par la machine (statut, heure, texte).

### Fichiers
| Fichier (fbe7554b13) | Action | Propriétaire |
|---|---|---|
| `src/modules/tagesbericht/schalter.js` | `SCHNELL_SCHALTER = "tagesbericht:schnell"`, `tagesberichtSchnellAn()` | A3 |
| `src/modules/tagesbericht/schnell.js` + `__tests__/schnell.test.js` | création, pur : `letzterGeplantTag(bericht, datum, themaIds, {tage:14})`, `punkteAus(text)`, `anhaengen(alt, neu)`, `schonDrin(feld, punkt)`, `zuletztStatus(bericht, datum)`, `themenStand(entwurf, themaIds)` → `{x, n}`, `naechsterOffen(bericht, datum, heute)` | agent F1 (A2 pour la logique) |
| `components/StatusPuecke.jsx`, `components/GeplantBlock.jsx`, `components/SchnellLeiste.jsx` + `__tests__/schnell-ansicht.test.jsx` | création | agent F1 |
| `components/TagEditor.jsx:208` | signature + `schnell = tagesberichtSchnellAn() && !nurLesen` | A4 |
| `TagEditor.jsx:453-470` | sous `schnell` : `<StatusPuecke>` (le `JosanWahl` d'aujourd'hui devient la branche « Mehr ») ; sinon les lignes d'aujourd'hui | A4 |
| `TagEditor.jsx:415, 487-495` | sous `schnell` : « Wie immer » (règle 2) ; sinon la proposition d'aujourd'hui | A4 |
| `TagEditor.jsx:503` (après) | `<GeplantBlock>` sous `schnell` et jour non futur | A4 |
| `TagEditor.jsx:519` | `zu`/`onZu` (règle 5) passés à ThemaKarte | A4 |
| `TagEditor.jsx:531-546` | sous `schnell` : `<SchnellLeiste>` (stand, x/n, Tag fertig, 40001) ; sinon `tb-werkzeug` d'aujourd'hui | A4 |
| `components/ThemaKarte.jsx:27-36` | `EingabeRest` : prop `server` facultative → forme deux colonnes ; absente = rendu d'aujourd'hui | A4/A11 |
| `ThemaKarte.jsx:38, 45-49` | props `zu`, `onZu` : ligne repliée `tb-thema--zu` + aperçu (`reinText`) ; absentes = rendu d'aujourd'hui | A4/A11 |
| `components/MeinTagesbericht.jsx:173` | sous `schnell` et vue Tag : lecture `datum − 14` au lieu de `von − 1` (même RPC, ≤ 400 j) | A5 |
| `MeinTagesbericht.jsx:214, 232` | `onFertig`/navigation « Nächster offener Tag » ; bandeau entwürfe (règle 8) | A5 |
| `src/styles/tagesbericht.js` + `styles.test.js` | classes ci-dessous ; règle sticky + `:focus-within` | A9 |
| `docs/schalter/tagesbericht-schnell.md`, ETAT-CIBLE | création | A10 |
| `SchreibFeld.jsx` | **rien** (8 lignes minimum gardées : ordre A11) | — |
Serveur : **aucun**. Hors module : **aucun**.

### Textes allemands
« Status » · « Mehr … » · (aria) « wie zuletzt » · « Wie immer · {von}–{bis} » · « Seit deinem letzten Bericht ({Wochentag TT.MM.}) » · « Geplant: » · « Erledigt » · « Noch offen » · « Entfällt » · « Alles wie geplant » · confirmation « {n} geplante Punkte als erledigt übernehmen? » / « Übernehmen » · « Abbrechen » · « noch leer » · « Alle aufklappen » · « Zuklappen » · barre « ✓ Gespeichert · {hh:mm} · {x} von {n} Themen » · « Nicht gespeichert » · « Wird gespeichert … » · « Offline — wird gesendet, sobald Verbindung besteht » · « Tag fertig » · « Nächster offener Tag: {Wochentag TT.MM.} » · 40001 « Ein anderes Gerät war schneller — bitte neu laden. » + « Neu laden » · « Auf dem Server » · « Deine Eingabe (dieses Gerät) » · « Meine übernehmen » · « Server behalten » · « Nicht gesendete Entwürfe auf diesem Gerät: » · « {TT.MM.} öffnen ».

### Classes `tb-*` à demander à A9
`tb-status-puecke tb-status-puck tb-status-puck--an tb-status-puck--zuletzt tb-zeit-wieimmer tb-geplant-block tb-geplant-kopf tb-geplant-punkt tb-geplant-text tb-geplant-aktion tb-thema--zu tb-thema-vorschau tb-thema-umschalter tb-schnell-leiste tb-schnell-stand tb-schnell-aktion tb-konflikt-zwei tb-konflikt-spalte tb-entwuerfe`.

### Bancs (noms de cas)
`schnell.test.js` (pur) et `schnell-ansicht.test.jsx` (rendu + gestes), `tag-editor.test.jsx`, `ansichten.test.jsx`, `styles.test.js` :
1. **clé AUS identique** : `tagesbericht:schnell` absente ou « aus » → `TagEditor`, `ThemaKarte`, `MeinTagesbericht` = rendu de fbe7554b13 octet pour octet (même avec la lecture −1 jour) ; module AUS → rien ne se monte.
2. **statut jamais posé sans tap** : montage, dernier rapport « Büro » → aucun statut dans le brouillon, aucun envoi ; la puce est entourée, `aria-checked="false"`.
3. **heure jamais posée sans tap** : « Wie immer » visible, Von/Bis vides, aucun envoi ; un tap → les deux posés, un envoi après la pause.
4. **Erledigt d'hier jamais copié** : dernier rapport avec Erledigt et Geplant → seul le Geplant apparaît ; Zielbezug non plus.
5. **jamais d'écrasement d'un champ rempli** : Erledigt/Noch offen sur un champ non vide → ancien texte + saut de ligne + Punkt.
6. Punkt déjà dans le champ → caché ; « Entfällt » → caché, aucun envoi, aucune clé localStorage neuve.
7. **dernier rapport le lundi** : lecture −14 j → le Geplant du vendredi ; aucun rapport dans les 14 j → pas de bloc.
8. Tâche du dernier rapport absente aujourd'hui → aucun Punkt ; tâche de Vertretung présente aujourd'hui → Punkts.
9. **« Alles wie geplant » demande confirmation** : Abbrechen → rien ; Übernehmen → n Punkts en Erledigt, statut et heure intacts.
10. **refus · nurLesen** (GF, lecteur) : ni puces, ni Wie immer, ni bloc, ni barre ; **refus · jour au-delà de J+90** : idem ; jour futur ≤ J+90 → puces Urlaub et Frei seulement, ni bloc ni heure.
11. **jamais replié** : focus, 22023 ou `rest` → la tâche est dépliée.
12. **40001 garde la frappe** : conflit → deux colonnes ; « Server behalten » → la saisie part du brouillon local ; « Meine übernehmen » → envoi avec la version neuve ; aucune fusion.
13. **pas d'envoi sans écran ouvert** : démontage → l'envoi existant seul ; aucun timer, worker ni file après démontage (relevé : aucune API `serviceWorker`, `BackgroundSync`, `sendBeacon` dans le module).
14. **copie locale effacée après confirmation** (rejoue A4) ; bandeau entwürfe : brouillon d'un autre jour du même profil listé, d'un autre profil jamais (avec A+3).
15. Krank comme dernier statut → aucune puce entourée.
16. styles : chaque classe ci-dessus existe en clair et en sombre, aucune couleur en dur dans les composants neufs.

### Banc visuel
Démo `?demo=dispo&tagesbericht=an` + `tagesbericht:schnell` « an » (copie jetable), Person A de la démo (3 + 3 tâches), jour ordinaire, lundi, jour futur, 40001 simulé (`?tb_fehler=40001`), hors ligne (`?tb_fehler=offline`). 390 et 1500 (et 360 pour le débord), clair et sombre. Critères : chaque puce, « Wie immer », Erledigt/Noch offen/Entfällt, « Alles wie geplant », « Tag fertig », la ligne repliée et le umschalter ≥ 44 × 44 px ; contraste ≥ 4,5:1 (puce active, puce entourée, texte du Punkt, barre en sombre) ; aucun débord horizontal ; **la barre collante ne couvre jamais le dernier champ** (défilé en bas, dernier `SchreibFeld` entièrement visible) ; au téléphone, l'écran du jour ordinaire tient en ≤ 2 hauteurs d'écran tâches repliées ; la bande du Ressort, pas d'en-tête de maquette ; console propre.

### Soumis à M8.ersatz-m3
Relecture k97p (client seul, aucune RPC, aucun fichier hors module). **Paie : rien** (les heures restent hors de tout calcul ; aucun import de `lohn/`, `abwesenheit/`, `zeitbefund/`).

### Risques
- **Rapport « robot »** : « Alles wie geplant » quotidien vide le rapport de son sens. Garde : confirmation, Erledigt jamais recopié ; la provenance (« aus Vorschlag ») attend F2 (colonne `herkunft`, OUI M3).
- Lecture −14 j sous la clé : réponse plus lourde (14 jours de textes) ; borne fixe, même RPC, même droit.
- Puces fixes ≠ « les 4 derniers statuts » de T5 : choix de l'annexe v7 (positions stables) ; à revoir à l'usage.
- Barre collante et clavier iOS / `<dialog>` « Groß schreiben » : la barre passe statique au focus ; le dialog est dans la couche haute du navigateur (`SchreibFeld.jsx:21-25`) — à vérifier au banc visuel sur 390.
- « Als Datei sichern » (T5 §2.6) non repris : `lib/ausstandDatei.js` sert la file `ausstand:*`, pas les brouillons du rapport ; à faire plus tard si demandé.
- Dépend de A+3 (`entwurfAblage.js`) pour la règle 8 : poser A+3 avant F1, ou F1 sans le bandeau.

droits : fiches seulement — aucune pose, aucun fichier du dépôt modifié, aucune donnée réelle.

---
## Décisions TB.2 au titre de la délégation du propriétaire (25.11 ~00:10Z)
1. **A-ersatz, bureau sans affectation** : la période Tag du Bericht an die Leitung n'est remplacée que pour un compte qui a au moins une affectation Tagesbericht en vigueur ce jour-là ; sans affectation, il garde le Tag (aucune perte d'écriture).
2. **A-ersatz, Teamleiter** : il ne voit plus la Lage quotidienne des bureaux qui ont basculé. Donner « Tagesberichte Team » au Teamleiter serait un droit neuf → **question au propriétaire** (hors délégation). D'ici sa réponse : A-ersatz est programmé mais reste derrière `tagesbericht:modul`, et sa pose attend la réponse.
3. **N2** : seule la déconnexion voulue efface les brouillons ; une session expirée les garde (frappe non envoyée protégée), purge à 14 jours dans tous les cas — retenu.
4. **Art. 13** : les crochets (responsable, prestataire IA / Art. 28, signature) sont à remplir par la GF avant la clé `tagesbericht:datenschutz` → transmis au propriétaire.
5. **F1** : champ d'écriture à 8 lignes gardé (A11), repli des tâches au téléphone — retenu.
