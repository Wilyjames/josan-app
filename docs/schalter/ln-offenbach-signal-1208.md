# Interrupteur `ln:offenbach_signal_1208` — LN Offenbach : cloche du retour signé, signal de sa confirmation, filet « LN der KW noch nicht erzeugt », import du Rechnungsausgang pour lnb

M3-LN, 08.12.2026 (branche `m3/ln-offenbach-signal-1208`, base production c7856fce90). Suite des audits du 07.12
(DIAGNOSTICS-CIRCUITS §B, AUDIT-CIRCUITS §C). `read_from["ln:offenbach_signal_1208"] = "an"` allume ; absente, `"AN"`,
`"aus"`, `true`… = AUS = la base à l'octet (prouvé par les bancs).

## Ce que la clé allume

1. **Cloche à l'arrivée d'un retour** (serveur). Migration `20261208003400_ln_offenbach_signal.sql` : déclencheur AFTER INSERT
   sur `ln_mail_eingang` (la ligne écrite par `ln_mail_eingang_ablegen`, appelée par la fonction de bord ln-mail). Cloche
   `ln_ruecklauf_eingegangen` « Rücklauf eingegangen — zuordnen » vers `dispo:lnb` (lnb + master), `wichtig`, ziel LN-Versand,
   quelle `ln-ruecklauf-eingang:<id>` (une par retour, même relu). Texte : numéros lus ou nom de la pièce, « Zuordnung
   vorgeschlagen » / « bitte zuordnen », « Absender unbekannt » ; jamais une adresse. Retirée quand le retour est
   confirmé ou verworfen.
2. **Signal à la confirmation** (serveur). Déclencheur AFTER UPDATE OF status : `ln_mail_eingang_erledigen(…, 'bestaetigt', LN)`
   (le geste de LnVersandSchirm après `dokumentAblage.rueckgabe`) émet `ln_ruecklauf_bestaetigt` « Rücklauf bestätigt — LN zur
   Abrechnung » (`info`, dispo:lnb), objet `ln-ruecklauf-ok:<id du LN>`. C'est un **fait du jumeau** : `tagesbericht_netz_lage`
   (glocken) et `netz_motor_fakt_da` (`glocke:`) le lisent sans autre pose.
3. **Import du Rechnungsausgang dans LN-Management › Rechnungen** (client). Le composant existant
   `src/modules/lohn/components/RechnungsausgangImport.jsx` (non réécrit) est monté sous la clé ; la garde client
   `darfImportieren` ajoute `lnb` à sa liste de repli sous la clé seulement. Le serveur l'accorde déjà : `rechnung.register.import`
   à `ln_manager` (20260912160000, instantané des droits de production) et l'écriture de `state:rechnreg` avec ce droit
   (20261103180000).

4. **Filet « LN der KW noch nicht erzeugt »** (serveur ; demande M3 du 08.12, corrigé après la revue du 08.12 — la naissance
   automatique des LN Büro est le lot `m3/ln-audit-fix-1208`, non touché ici). `ln_offenbach_ln_fehlt_kaesten` reprend la
   règle du jour du CLIENT : planifié (`tagGeplant`, marque « geplant » objet/tableau, true/1/"1"/"x"/"X"/nombre 1), une
   personne posée (`tagBesetzt` : gemeldet ou abgerechnet non vide), dû (`needsLn` : seul Storniert dispense, un Ausfall reste
   dû), appartenance `gehoertZuProjekt` (clean + minuscules : Projekt-Nr., A-Nr., titre du jour). Un jour est couvert par un LN
   né (`LNW-*` hors Papier, `lnProjekt`, ni archivé ni effacé) si `zeitraum.von ≤ jour ≤ coalesce(zeitraum.bis, von)` et,
   quand `zeitraum.einsatzTage` existe, si le jour y figure. `ln_offenbach_ln_fehlt_pruefen` : pour la semaine écoulée, une
   cloche `ln_kw_fehlt` « LN der KW <n> noch nicht erzeugt » (KW sans zéro, `wichtig`, ziel LN-Management) vers **dispo:lnb et
   dispo:chefin**, texte « <Projekt> · KW <n>/<année> · <Baustelle> · <k> Tag(e) ohne LN », une par Kasten et par KW ; à chaque
   passage, la KW écoulée et les 6 d'avant sont rejugées et les cloches ouvertes désormais couvertes sont retirées (jamais
   effacées). Exige aussi `ln:projekt_buero_1203 = "an"`. Tic `ln_offenbach_ln_fehlt_ticken()`, job pg_cron
   `ln-offenbach-ln-fehlt` `'30 5 * * 1'` (UTC : 06:30 Berlin en hiver, 07:30 en été — avant l'envoi ln-mail de 08:00), posé
   si pg_cron existe ; retiré par l'inverse. Lecture seule de `plan_wochen` (kopf non nul) / `plan_bloecke` / `schichten` /
   `schicht_zeilen`. La cloche d'arrivée d'un retour ne cite jamais le nom de la pièce (« Anhang ohne Nummer »).

5. **Circuit d'envoi visible** (client) : Projekte › LN-Versand › onglet « Verlauf », section « Stand je KW (versendet · Fehler ·
   wartet) » : par KW et par projet Büro, chaque LN avec son état — versendet (date), Fehler (code), läuft, wartet
   (« freigegeben, geht beim nächsten Termin raus » / « noch nicht freigegeben ») — lu dans ln_mail_versand / ln_mail_versand_ln
   (RLS : lnb, chefin, master) et les documents. `lnVersandStand.js` (pur), `LnVersandStandListe` dans `LnVersandSchirm.jsx` (classes .lnv-* de la
   carte, aucune couleur en dur). Captures 440 / 1280, clair / sombre : scène
   `src/modules/projekte/__tests__/browser/ln-versand-stand-1208.(html|jsx)`.

## Liens du Netz R39 / S109 — décidé et ALLUMABLE (règle d'allumage du 08.12)

Vorschlag retenu (M3-LN, règle « plus rien n'est livré avec la clé éteinte ») : les deux liens sont **accrochés sous la
même clé**, pas laissés « à décider » :

- `src/lib/zwilling/drahtLnOffenbach1208.js` : **R39** `glocke:ln_ruecklauf_bestaetigt` *meldet* `ln_anforderung#3` (jumeau
  de R03) et **S109** *startet* `einsatz_zur_rechnung` (jumeau de S41).
- Accroches : `supabase/functions/netz-vorschlaege/index.ts` (même lecture de la carte, `drahtKatalogLnOffenbach(…,
  lnOffenbach)` à l'extérieur du catalogue), `netzVerbindungen.js` (écran « Verbindungen »), `netzVorschlaege.js` (le
  « wenn » des propositions). AUS = le même objet qu'hier. `LAUF_VERSION` = `netz-vorschlaege 2026-12-08.1`.
- Sécurité inchangée : sous AN, les deux liens apparaissent **« offen »** ; rien ne démarre tant que la Leitung n'a pas
  dit « Ja » dans « Verbindungen » (`tagesbericht_draht_entscheidungen`, plafond stufe 1 = proposer ; la GF décide la
  proposition). Les `schutz` des étapes restent (einsatz_zur_rechnung#4 « kunde », #8 « unumkehrbar »).
- **netz-vorschlaege est à REDÉPLOYER** pour que le serveur propose R39 / S109 (témoin : `LAUF_VERSION`). Sans
  redéploiement, la clé AN allume tout le reste ; seuls ces deux liens attendent.
- `katalog.js` ENDE_FAKT `"ln_anforderung#3": "glocke:ln_ruecklauf_bestaetigt"` (et `netz_schritt_ende_katalog`) : non
  posé — la règle n'y admet qu'un lien `meldet` déjà validé (« Ja » à R39) ; c'est un geste après la décision de la
  Leitung, pas une clé.

## Mise en service

- **ln-mail n'est PAS à redéployer** : aucune ligne de la fonction de bord ne change ; tout est dans la base.
- **netz-vorschlaege EST à redéployer** (R39 / S109) : `npx supabase functions deploy netz-vorschlaege --project-ref <ref> --use-api`.
- Poser la migration 20261208003400 (staging d'abord).

### Allumer (SQL)

```sql
update public.app_config set value = value || '{"ln:offenbach_signal_1208":"an"}'::jsonb where key = 'read_from';
-- le filet « LN der KW » exige aussi ln:projekt_buero_1203 = "an" (déjà AN en prod au 08.12, lu par M3 01:56Z)
```

### Éteindre (SQL)

```sql
update public.app_config set value = value - 'ln:offenbach_signal_1208' where key = 'read_from';
-- puis, seulement si l'on veut retirer le code : supabase/rollback/20261208003400_ln_offenbach_signal_inverse.sql
-- (refuse 55000 tant que la clé est AN ; retire le job pg_cron, 2 déclencheurs, 7 fonctions ; les cloches émises restent ; aucun DELETE)
```

### Compte à blanc en prod (lecture seule, des nombres seulement — à lancer par M3, je n'ai aucun accès prod)

Ce que l'allumage changerait **au premier passage** (rien n'est écrit par ces requêtes) :

```sql
-- 1) retours en attente : AUCUNE cloche rétroactive (le déclencheur ne voit que les INSERT/UPDATE futurs) — pour mémoire :
select count(*) as ruecklauf_offen from public.ln_mail_eingang where status not in ('bestaetigt','verworfen');
-- 2) cloches « LN der KW … » du premier lundi (ou d'un appel manuel) : nombre de Kästen Büro de la KW passée sans LN,
--    chacune × destinataires de dispo:lnb + dispo:chefin (glocke_empfaenger, master compris) ;
--    la fonction elle-même n'est appelable qu'AN, d'où ce comptage par sa sous-requête (lecture seule) :
with p as (select (date_trunc('week', now() at time zone 'Europe/Berlin')::date - 7) as montag)
select count(*) as kaesten_ohne_ln,
       (select count(*) from public.glocke_empfaenger('dispo:lnb')) as empf_lnb,
       (select count(*) from public.glocke_empfaenger('dispo:chefin')) as empf_chefin
from p, public.ln_offenbach_ln_fehlt_kaesten(p.montag,
  (select value::jsonb from public.app_state where key = 'state:projekte'),
  (select value::jsonb from public.app_state where key = 'state:dokumente'));
-- 3) tâches / Abläufe démarrés : 0 (R39 / S109 « offen » tant que la Leitung n'a pas dit « Ja »)
-- 4) lignes de paie : 0 (aucune table de paie lue ni écrite)
```

(`state:projekte` / `state:dokumente` : les clés que lit `ln_offenbach_ln_fehlt_pruefen` (migration, l. 282 / 286) ;
la fonction `_kaesten` est en lecture seule et n'exige pas la clé.)

### Paie

Aucun montant de paie ne change sous AN : aucune table ni fonction de paie n'est lue ou écrite (cloches, déclencheurs
sur ln_mail_eingang, droit d'import Rechnungsausgang pour lnb — facture sortante, pas paie —, écran Stand, liens Netz
plafonnés à stufe 1).

## Bancs

- `src/modules/projekte/lnVersand/__tests__/ln-offenbach-signal-1208-pglite.test.js` (serveur ; monde avec / sans la migration).
- `src/lib/zwilling/__tests__/ln-offenbach-draht-1208.test.js` (liens R39 / S109, noyau netzLauf, accroches edge / Verbindungen / textes AUS et AN).
- voisins ajustés : `t15bis-accroches.test.js` (la ligne du catalogue avec l'enveloppe), `netz-t2-starter-1204.test.js` (LAUF_VERSION) ;
  `docs/schalter/ETAT-CIBLE.json` (+ la clé, banc t12).
- `src/modules/ln/__tests__/ln-offenbach-rechnungsausgang-1208.test.jsx` (import pour lnb, montage).
- `src/modules/projekte/lnVersand/__tests__/ln-versand-stand-1208.test.jsx` (Stand je KW).

Paie : aucun lien. Aucune donnée réelle, aucun nom.
