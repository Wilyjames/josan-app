-- =============================================================================
-- 20261202000530 · NETZ — LES MOTS DE PAIE DE LA DÉCISION « TOUS LES ABLÄUFE » (lot « m9/netz-echt-alles-woerter », M9, 02.12)
-- Prérequis : 20261202000520 (netz_echt_alles, déjà posée en prod ; JAMAIS modifiée). BROUILLON M9 — posé par M3 seulement.
--
-- POURQUOI (M3, point E1) : sous la décision (clé netz:echt_alles_1202 AN), tout est au niveau 3 sauf la paie (≤ 1) et le non
--   classé (« neu », ≤ 1). La liste de mots de la décision est la double sûreté : un élément que la Leitung a classé « frei »
--   mais dont le texte porte un mot de paie reste ≤ 1. Elle laissait passer : la majoration écartée de plus d'un séparateur de
--   son mot de personnel (« Zuschlag für Wochenendarbeit », « Zuschlag: Samstag », « Zuschläge der Kolonne ») ; les mots
--   samstag, erschwernis, hoehen, schmutz, spaetschicht, leiharbeiter, gesellen, azubis, kolonne, team ; « Std. » près de
--   personal / zettel / nachweis / erfassen ; « Stunden » près de personal / kolonne / leiharbeiter. Et elle prenait « so »
--   pour Sonntag (« Zuschlag so erteilen » → 1).
--
-- CE QUI CHANGE : netz_echt_alles_lohnwort(text) SEULE, redéfinie depuis le corps de 000520 (même signature, IMMUTABLE,
--   SECURITY DEFINER, search_path '', mêmes droits réémis à l'identique). Les autres lignes du corps : à l'octet de 000520.
--   Elle n'est appelée que sous la décision (netz_motor_schutz, bloc netz_echt_alles_tx()) : clé AUS, RIEN ne change.
--   Le jumeau (reglerSimulation.js) n'a pas de mots : il lit la catégorie du serveur (verlauf.schutz) — inchangé.
-- FAUX POSITIFS ACCEPTÉS (fiche) : « Zuschlag erteilt an Team Bau », « Std. erfassen (Maschine) », « Zuschlag Nachtrag » … → 1.
-- Garde P4 : aucun jeton du mot interdit dans le code — écrit zuschl(a|ae)g.
-- r2 (relecture M3 de 000530, 02.12) :
--   (1) « nachtarbeit » est de nouveau pris N'IMPORTE OÙ près de la majoration (règle de 000520 : « Dauernachtarbeit ») ;
--   (2) COÛT (+35 % sur le modèle prod) : ~30 motifs, au-delà du cache de 32 regex compilées, tous lus pour chaque libellé.
--       Les règles sont regroupées par le mot qu'elles exigent ; un strpos décide si le groupe est lu (une seule grande
--       alternance, essayée, était PLUS lente). 10 motifs ici + 2 dans netz_echt_alles_norm ; résultat identique (banc
--       d'équivalence contre le corps v1 corrigé de (1)) ; coût ≤ 000520 (banc de coût, avec tolérance) ;
--   (3) faux positifs retirés au passage : Schichtdicke, Teamraum, Personalaufzug, Zettelkasten (lookahead négatif).
-- Aucune table, aucune donnée, aucun droit neuf.
-- Inverse : supabase/rollback/20261202000530_netz_echt_alles_woerter_inverse.sql (55000 sous la clé ; le corps de 000520 à l'octet).
-- Fiche : docs/schalter/netz-echt-alles-1202.md (section « 000530 Wörter »)
-- Banc : src/lib/zwilling/__tests__/netz-echt-alles-woerter-1202-pglite.test.js
-- =============================================================================

create or replace function public.netz_echt_alles_lohnwort(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  -- relecture M3 n° 6 (M2) : « payé(e)(s) », « primé(e)(s) » (participes) neutralisés AVANT la normalisation, qui retire les accents
  v text := public.netz_echt_alles_norm(regexp_replace(lower(normalize(coalesce(p_text, ''), NFKC)), '(pay|prim)é', '\1x', 'g'));   -- relecture M3 (2) : NFC d'abord (hier : lower + remplacements, sans NFC)
begin
  -- M9 (02.12) 000530 r2 : chaque règle d'hier est gardée, mot pour mot, mais regroupée par le MOT qu'elle exige (« zuschl »,
  -- « abrechnung », « bezahlen », std / stunden / zeiten / auszahlung / abschl, « auslo ») : un strpos, quasi gratuit, décide si
  -- le groupe est lu. Le résultat est identique (chaque branche d'un groupe contient son mot) ; le travail tombe, car un libellé
  -- ordinaire ne contient aucun de ces mots. 10 motifs dans ce corps, 2 dans netz_echt_alles_norm : sous le cache de 32 regex
  -- compilées (hier : ~30 ici, au-delà du cache). Les lettres non latines ne sont cherchées que dans un texte non ASCII.
  return
      -- les mots seuls (sans voisinage)
      v ~ ('(freien?[-_ ]?tage|zeitausgleich|arbeitszeit|stempel|payroll|tagegeld|sonderzahlung)'
      || '|(^|[^a-z])cong(é|e)s?([^a-zé]|$)'                     -- Congés, conge_antrag (pas « congestion »)
      || '|(^|[^a-z])pa(i|y)es?([^a-z]|$)'                       -- Fiche de paie, paye, les paies (pas « paiement », « payé »)
      -- relecture M3 (3), allemand : Bezüge, Zulage, Abschlagszahlung, Fahrgeld, Verdienstbescheinigung, Sachbezug, Akkord, Feiertag(e),
      -- Betriebsrente, Kindergeld, Elterngeld ; relecture M3 n° 3 : les mots à tréma tapés SANS tréma
      || '|bezuege|zulage|abschl(a|ae)gszahlung|fahrgeld|verdienstbescheinigung|sachbezug|akkord|feiertag|betriebsrente|kindergeld|elterngeld'
      || '|uberstund|uberstd|bezuge|arbeitsunfahig|vergutung|(?<!versicherungs)pramie|pfandung|vermogenswirksam|bruckentag|tariferhoh'
      -- relecture M3 n° 5 (D3) : einsatzstunden, Sozialabgaben, Salär
      || '|einsatzstunden|sozialabgaben|sal(ae|a)re?([^a-z]|$)'
      -- relecture M3 n° 5 (D4) : anglais, français, polonais ; A1-Bescheinigung ; salaire, heures sup(p.), acompte, prime, absence ;
      -- salary, wage(s), payslip ; wypłata, pensja, urlop, nadgodziny
      || '|overtime|time ?sheet|sick ?leave|vacation|pay ?-?out|compensation'
      || '|r(é|e)mun(é|e)ration|arr(ê|e)ts? (de )?maladie|indemnit(é|e)s?|frais de d(é|e)placement|(^|[^a-z])rtt([^a-z]|$)'
      || '|wynagrodzen|zaliczk|chorobow|zwolnieni[a-z]* lekarsk|(^|[^a-z0-9])l4([^a-z0-9]|$)|(^|[^a-z])premi(a|i|e|ę)([^a-z]|$)'
      || '|(^|[^a-z0-9])a1[-_ ]?bescheinigung'
      || '|salaire|heures? sup|acompte|absence|(^|[^a-z])primes?([^a-z]|$)'
      || '|salar(y|ies)|(^|[^a-z])wages?([^a-z]|$)|pay ?slip'
      || '|wyp(ł|l)at|pensj|urlop|nadgodzin')
      -- « abrechnung » : Abrechnung Mitarbeiter / der Monteure ; MA-/Mitarbeiter-Abrechnung, Abrechnung MA (relecture M3 n° 5 D3)
      or (strpos(v, 'abrechnung') > 0
          and v ~ ('(mitarbeiter|monteur)[-_ ]?abrechnung|abrechnung[-_: ]*((der|des|fuer|von|pro|je|aller)[-_ ]+)?((die|den|alle)[-_ ]+)?(mitarbeiter|monteur)'
                || '|((^|[^a-z])ma|mitarbeiter)[-_ ]?abrechnung|abrechnung[-_: ]+(ma([^a-z]|$)|mitarbeiter)'))
      -- « bezahlen » : (mitarbeiter|monteur(e)|ma) bezahlen (relecture M3 n° 5 D3)
      or (strpos(v, 'bezahlen') > 0 and v ~ '(mitarbeiter[a-z]*|monteure?|(^|[^a-z])ma)[-_ ]+bezahlen')
      -- « zuschl » : la majoration
      or (strpos(v, 'zuschl') > 0
          -- relecture M3 n° 6 (G2) : composés, singulier et pluriel
          and v ~ ('(nacht|sonntags?|feiertags?|erschwernis|schmutz|monteur|ueberstunden|schicht|wochenend|samstags?|spaet|hoehen)zuschl(a|ae)g'
          -- M9 (02.12) 000530 E1 (1)(2) : à 30 SIGNES AU PLUS d'un mot de personnel ou de majoration, les deux ordres, tout séparateur ;
          -- n'importe où : wochenend, samstag, sonntag, feiertag, personal (pas « Personalaufzug »), (leih)arbeiter, auszahlen, erschwernis,
          -- schmutz, hoehen, spaetschicht, monteur, mitarbeiter, gesellen, azubi(s), kolonne, nachtarbeit (r2 (1) : règle de 000520,
          -- « Dauernachtarbeit » ; en v1 : en début de mot seulement) ; en DÉBUT de mot : nacht, schicht (pas « Beschichtung », pas
          -- « Schichtdicke »), team (pas « Teamraum »), ma (mot entier). « so » n'est PAS Sonntag ; « sa » seulement accolé
          || '|zuschl(a|ae)g.{0,30}(wochenend|samstag|sonntag|feiertag|personal(?!aufzug)|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|nachtarbeit|(^|[^a-z])(nacht|schicht(?!dicke)|team(?!raum)|ma([^a-z]|$)))'
          || '|(wochenend|samstag|sonntag|feiertag|personal(?!aufzug)|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|nachtarbeit|(^|[^a-z])(nacht|schicht(?!dicke)|team(?!raum)|ma([^a-z]|$)))[a-z]*.{0,30}zuschl(a|ae)g'
          || '|zuschl(a|ae)ge?[-_ :/]+sa([^a-z]|$)|(^|[^a-z])sa[-_ :/]+zuschl(a|ae)g'))
      -- std / stunden / zeiten / auszahlung / abschl : le voisinage d'un mot de personnel
      or ((strpos(v, 'std') > 0 or strpos(v, 'stunden') > 0 or strpos(v, 'zeiten') > 0 or strpos(v, 'auszahlung') > 0 or strpos(v, 'abschl') > 0)
          -- relecture M3 (3) et n° 5 (D3) : Abschlag près de Mitarbeiter / Monteur / « mitarb. » ; stunden, zeiten, auszahlung près de monteur / mitarbeiter
          and v ~ ('abschl(a|ae)g.{0,30}(mitarbeiter|monteur|mitarb)|(mitarbeiter|monteur|mitarb).{0,30}abschl(a|ae)g'
          || '|(stunden|zeiten|auszahlung).{0,30}(monteur|mitarbeiter)|(monteur|mitarbeiter).{0,30}(stunden|zeiten|auszahlung)'
          -- relecture M3 n° 7 (D2, G3) : std(.) près de monteur / mitarb., monteur-std, arbeits-std, « mas stunden », stunden près de « mitarb. »
          || '|(^|[^a-z])std([^a-z]|$).{0,30}(monteur|mitarb)|(monteur|mitarb).{0,30}(^|[^a-z])std([^a-z]|$)|(monteur|arbeits)[-_ ]?std|(^|[^a-z])mas[-_ ]+stunden|stunden.{0,30}mitarb|mitarb.{0,30}stunden'
          -- M9 (02.12) 000530 E1 (3) : std(.) à 30 signes au plus de personal (pas « Personalaufzug »), zettel (pas « Zettelkasten »), nachweis,
          -- erfass(en) ; personal-std, kolonnen-std ; stunden près de personal, kolonne, leiharbeiter
          || '|(^|[^a-z])std([^a-z]|$).{0,30}(personal(?!aufzug)|zettel(?!kasten)|nachweis|erfass)|(personal(?!aufzug)|zettel(?!kasten)|nachweis|erfass)[a-z]*.{0,30}(^|[^a-z])std([^a-z]|$)|(personal|kolonnen?)[-_ ]?std([^a-z]|$)'
          || '|stunden.{0,30}(personal(?!aufzug)|kolonne|leiharbeiter)|(personal(?!aufzug)|kolonne|leiharbeiter)[a-z]*.{0,30}stunden'
          -- relecture M3 n° 6 (G3) : stunden, std(.), zeiten, Abschlag près de « ma » (mot entier) ; arbeitsstd
          || '|(stunden|(^|[^a-z])std|zeiten|abschl(a|ae)g).{0,30}(^|[^a-z])ma([^a-z]|$)|(^|[^a-z])ma[^a-z]((.{0,30}[^a-z])?std([^a-z]|$)|.{0,30}(stunden|zeiten|abschl(a|ae)g))|arbeitsstd'))
      -- « auslo » : relecture M3 n° 5 (D1) / n° 6 (G1) — Auslöse, le NOM (non suivi de « n ») ; le VERBE seulement si monteur,
      -- mitarbeiter, ma (mot entier), lohn ou stunden figurent, ou s'il reste une Auslöse une fois retirés « <objet> auslösen »
      or (strpos(v, 'auslo') > 0 and v ~ 'auslo(e)?se'
          and (v ~ 'auslo(e)?se([^n]|$)' or v ~ '((^|[^a-z])ma([^a-z]|$)|monteur|mitarbeiter|lohn|stunden)'
               or regexp_replace(v, '[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|aktion|ablauf)[-_: ]+auslo(e)?sen([^a-z]|$)', ' ', 'g') ~ 'auslo(e)?se'))
      -- relecture M3 n° 5 (D5) : toute lettre NON LATINE rend le texte paie (liste blanche, inchangée) ; un texte ASCII n'en a pas
      or (octet_length(v) <> char_length(v)
          and v ~ ('[^' || chr(1) || '-' || chr(591) || chr(7680) || '-' || chr(7935) || chr(8192) || '-' || chr(11263) || chr(11360) || '-' || chr(11391)
              || chr(12288) || '-' || chr(12351) || chr(42784) || '-' || chr(43007) || chr(43824) || '-' || chr(43887) || chr(57344) || '-' || chr(63743)
              || chr(65040) || '-' || chr(65135) || chr(65520) || '-' || chr(65535) || chr(126976) || '-' || chr(129023) || ']'));
end;
$$;
revoke all on function public.netz_echt_alles_lohnwort(text) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_lohnwort(text) to service_role;
