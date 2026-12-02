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
  return v ~ '(freien?[-_ ]?tage|zeitausgleich|arbeitszeit|stempel|payroll|tagegeld|sonderzahlung)'
      or v ~ '(^|[^a-z])cong(é|e)s?([^a-zé]|$)'                  -- Congés, conge_antrag (pas « congestion »)
      or v ~ '(^|[^a-z])pa(i|y)es?([^a-z]|$)'                    -- Fiche de paie, paye, les paies, fiches de payes (pas « paiement », « payé »)
      or v ~ '((mitarbeiter|monteur)[-_ ]?abrechnung|abrechnung[-_: ]*((der|des|fuer|von|pro|je|aller)[-_ ]+)?((die|den|alle)[-_ ]+)?(mitarbeiter|monteur))'   -- Abrechnung Mitarbeiter / der Monteure (l'un près de l'autre)
      -- relecture M3 (3), allemand : Bezüge, Zulage (Erschwerniszulage …), Auslöse (pas « auslösen »), Abschlag près de
      -- Mitarbeiter / Monteur, Abschlagszahlung, Fahrgeld, Verdienstbescheinigung, Sachbezug, Akkord, Arbeitszeit (ci-dessus),
      -- Feiertag(e), Betriebsrente, A1-Bescheinigung, Kindergeld, Elterngeld
      or v ~ '(bezuege|zulage|abschl(a|ae)gszahlung|fahrgeld|verdienstbescheinigung|sachbezug|akkord|feiertag|betriebsrente|kindergeld|elterngeld)'   -- relecture M3 n° 4 : Auslöse jugée à part, ci-dessous (hier : ausloese ici, sans exclusion)
      or v ~ '(abschl(a|ae)g.{0,30}(mitarbeiter|monteur)|(mitarbeiter|monteur).{0,30}abschl(a|ae)g)'
      -- relecture M3 n° 3 : les mots à tréma tapés SANS tréma (Uberstunden, Bezuge, Auslose, Arbeitsunfahig, Vergutung, Pramie,
      -- Pfandung, Auslosung, Vermogenswirksam, Bruckentag, Tariferhohung, Abschlage) ; Lohne / Gehalter : déjà pris par la liste de 000480
      or v ~ '(uberstund|uberstd|bezuge|arbeitsunfahig|vergutung|(?<!versicherungs)pramie|pfandung|vermogenswirksam|bruckentag|tariferhoh)'
      -- relecture M3 n° 5 (D1) : Auslöse / Auslose = paie (le NOM : « Auslöse-Meldung », « Meldung Auslöse », « Auslöse-Bestellung ») ;
      -- SEULE exclusion : objet PUIS verbe, « n » obligatoire (« Materialbestellung auslösen », « Nachbestellung auslösen »), et
      -- jamais si monteur, mitarbeiter, ma (mot entier), lohn ou stunden figurent dans le texte (hier, n° 4 : « n » facultatif et
      -- verbe puis objet aussi exclus)
      -- relecture M3 n° 6 (G1) : le NOM d'abord (« auslöse » non suivi de « n », aussi en tête d'un composé : « Auslösemeldung auslösen »)
      or (v ~ 'auslo(e)?se' and (v ~ 'auslo(e)?se([^n]|$)' or v ~ '((^|[^a-z])ma([^a-z]|$)|monteur|mitarbeiter|lohn|stunden)'
          or regexp_replace(v, '[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|aktion|ablauf)[-_: ]+auslo(e)?sen([^a-z]|$)', ' ', 'g') ~ 'auslo(e)?se'))
      -- relecture M3 n° 5 (D2) : pluriels des majorations — (nacht|sonntags|feiertags|erschwernis|schmutz|monteur|ueberstunden)zuschlaege,
      -- et zuschlaege près de monteur / mitarbeiter ; le mot seul (attribution d'un marché) reste dehors. Écrit zuschl(a|ae)ge : la
      -- garde P4 (aucun jeton commençant par le mot interdit dans le code) l'accepte
      or v ~ '(nacht|sonntags?|feiertags?|erschwernis|schmutz|monteur|ueberstunden|schicht|wochenend|samstags?|spaet|hoehen)zuschl(a|ae)g'   -- relecture M3 n° 6 (G2) : + schicht, wochenend, samstag(s), spaet, hoehen ; singulier et pluriel
      -- M9 (02.12) 000530 E1 : la ligne G2 (n° 6) est reprise, élargie, par la règle E1 ci-dessous (hier : zuschl(a|ae)ge près de monteur, mitarbeiter, nachtarbeit, auszahlen, ma)
      -- relecture M3 n° 5 (D3) : faux positifs acceptés — einsatzstunden ; stunden, zeiten, auszahlung près de monteur / mitarbeiter ;
      -- (mitarbeiter|monteur(e)|ma) bezahlen ; MA-/Mitarbeiter-Abrechnung, Abrechnung MA ; Abschlag près de « mitarb. » ; Salär ;
      -- Sozialabgaben
      or v ~ '(einsatzstunden|sozialabgaben|sal(ae|a)re?([^a-z]|$))'
      or v ~ '((stunden|zeiten|auszahlung).{0,30}(monteur|mitarbeiter)|(monteur|mitarbeiter).{0,30}(stunden|zeiten|auszahlung))'
      or v ~ '(mitarbeiter[a-z]*|monteure?|(^|[^a-z])ma)[-_ ]+bezahlen'
      or v ~ '(((^|[^a-z])ma|mitarbeiter)[-_ ]?abrechnung|abrechnung[-_: ]+(ma([^a-z]|$)|mitarbeiter))'
      or v ~ '(abschl(a|ae)g.{0,30}mitarb|mitarb.{0,30}abschl(a|ae)g)'
      -- relecture M3 n° 7 (D2, G3) : std(.) près de monteur / mitarbeiter / mitarb. (les deux ordres), monteur-std, arbeits-std,
      -- stunden près de « mitarb. », « mas stunden »
      or v ~ '((^|[^a-z])std([^a-z]|$).{0,30}(monteur|mitarb)|(monteur|mitarb).{0,30}(^|[^a-z])std([^a-z]|$)|(monteur|arbeits)[-_ ]?std|(^|[^a-z])mas[-_ ]+stunden|stunden.{0,30}mitarb|mitarb.{0,30}stunden)'
      -- M9 (02.12) 000530 E1 (1)(2) : majoration (sing. / plur.) À 30 SIGNES AU PLUS d'un mot de personnel ou de majoration, dans
      -- les deux ordres, quel que soit le séparateur (- _ espace : / ou des mots) ; mots : wochenend, samstag, sonntag, feiertag,
      -- personal, (leih)arbeiter, auszahlen, erschwernis, schmutz, hoehen, spaetschicht, monteur, mitarbeiter, gesellen, azubi(s),
      -- kolonne ; en DÉBUT de mot : nacht(arbeit), schicht (pas « Beschichtung »), team, ma (mot entier). « so » n'est PLUS Sonntag
      -- (« … so erteilen ») ; « sa » (mot entier) seulement ACCOLÉ par un séparateur (« Zuschlag Sa », « Sa-Zuschlag ») : à 30 signes
      -- il prendrait « … an die Muster SA » (société anonyme). « … erteilt », « … Angebot », « … Sanierung » restent dehors
      -- (hier : G2 n° 6, zuschl(a|ae)ge près de monteur, mitarbeiter, nachtarbeit, auszahlen, ma ; D2 n° 7, collé par - _ espace,
      -- avec sa ET so)
      or v ~ '(zuschl(a|ae)g.{0,30}(wochenend|samstag|sonntag|feiertag|personal|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|(^|[^a-z])(nacht|nachtarbeit|schicht|team|ma([^a-z]|$)))|(wochenend|samstag|sonntag|feiertag|personal|arbeiter|leiharbeiter|auszahlen|erschwernis|schmutz|hoehen|spaetschicht|monteur|mitarbeiter|gesellen|azubi|kolonne|(^|[^a-z])(nacht|nachtarbeit|schicht|team|ma([^a-z]|$)))[a-z]*.{0,30}zuschl(a|ae)g)'
      or v ~ '(zuschl(a|ae)ge?[-_ :/]+sa([^a-z]|$)|(^|[^a-z])sa[-_ :/]+zuschl(a|ae)g)'
      -- M9 (02.12) 000530 E1 (3) : std(.) (mot entier) à 30 signes au plus de personal, zettel, nachweis, erfass(en) — les deux ordres ;
      -- personal-std, kolonnen-std ; stunden près de personal, kolonne, leiharbeiter (hier : std près de monteur / mitarb. seuls)
      or v ~ '((^|[^a-z])std([^a-z]|$).{0,30}(personal|zettel|nachweis|erfass)|(personal|zettel|nachweis|erfass)[a-z]*.{0,30}(^|[^a-z])std([^a-z]|$)|(personal|kolonnen?)[-_ ]?std([^a-z]|$))'
      or v ~ '(stunden.{0,30}(personal|kolonne|leiharbeiter)|(personal|kolonne|leiharbeiter)[a-z]*.{0,30}stunden)'
      -- relecture M3 n° 6 (G3) : stunden, std(.), zeiten, Abschlag près de « ma » (mot entier) ; arbeitsstd
      or v ~ '((stunden|(^|[^a-z])std|zeiten|abschl(a|ae)g).{0,30}(^|[^a-z])ma([^a-z]|$)|(^|[^a-z])ma[^a-z]((.{0,30}[^a-z])?std([^a-z]|$)|.{0,30}(stunden|zeiten|abschl(a|ae)g))|arbeitsstd)'
      -- relecture M3 n° 5 (D4) : anglais overtime, timesheet, sick leave, vacation, payout, compensation ; français rémunération,
      -- arrêt maladie, indemnité(s), RTT, frais de déplacement ; polonais wynagrodzenie, zaliczka, chorobowe, L4, zwolnienie
      -- lekarskie, premia
      or v ~ '(overtime|time ?sheet|sick ?leave|vacation|pay ?-?out|compensation)'
      or v ~ '(r(é|e)mun(é|e)ration|arr(ê|e)ts? (de )?maladie|indemnit(é|e)s?|frais de d(é|e)placement|(^|[^a-z])rtt([^a-z]|$))'
      or v ~ '(wynagrodzen|zaliczk|chorobow|zwolnieni[a-z]* lekarsk|(^|[^a-z0-9])l4([^a-z0-9]|$)|(^|[^a-z])premi(a|i|e|ę)([^a-z]|$))'
      or v ~ '(^|[^a-z0-9])a1[-_ ]?bescheinigung'
      -- français : salaire (bulletin de salaire), heures supplémentaires, acompte, prime, absence
      or v ~ '(salaire|heures? sup|acompte|absence)' or v ~ '(^|[^a-z])primes?([^a-z]|$)'   -- relecture M3 n° 3 : « heures sup », « heures supp. » (hier : heures supplémentaires seules)
      -- anglais : salary, wage(s), payslip / pay slip
      or v ~ '(salar(y|ies)|(^|[^a-z])wages?([^a-z]|$)|pay ?slip)'
      -- relecture M3 n° 5 (D5) : toute lettre NON LATINE (cyrillique, grec, petites capitales U+1D00–U+1D7F, IPA, hébreu, arabe,
      -- CJK …) rend le texte paie sous la décision — par liste blanche : ASCII, Latin-1, Latin étendu A/B (U+0000–U+024F), Latin
      -- étendu additionnel (U+1E00–U+1EFF), C (U+2C60–U+2C7F), D (U+A720–U+A7FF), E (U+AB30–U+AB6F) ; et les plages SANS lettre :
      -- ponctuation, symboles, flèches, maths, dessins, dingbats (U+2000–U+2BFF), ponctuation CJK (U+3000–U+303F), usage privé
      -- (U+E000–U+F8FF), formes de ponctuation (U+FE10–U+FE6F), spéciaux (U+FFF0–U+FFFF), pictogrammes (U+1F000–U+1FBFF)
      -- (hier, n° 3 : le cyrillique seul)
      or v ~ ('[^' || chr(1) || '-' || chr(591) || chr(7680) || '-' || chr(7935) || chr(8192) || '-' || chr(11263) || chr(11360) || '-' || chr(11391)
              || chr(12288) || '-' || chr(12351) || chr(42784) || '-' || chr(43007) || chr(43824) || '-' || chr(43887) || chr(57344) || '-' || chr(63743)
              || chr(65040) || '-' || chr(65135) || chr(65520) || '-' || chr(65535) || chr(126976) || '-' || chr(129023) || ']')
      -- polonais : wypłata, pensja, urlop, nadgodziny
      or v ~ '(wyp(ł|l)at|pensj|urlop|nadgodzin)';
end;
$$;
revoke all on function public.netz_echt_alles_lohnwort(text) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_lohnwort(text) to service_role;
