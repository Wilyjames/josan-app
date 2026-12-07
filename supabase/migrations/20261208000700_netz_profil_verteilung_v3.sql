-- =============================================================================
-- 20261208000700 · NETZ — « PROFIL-VERTEILUNG v3 » (M3-V3, 08.12.2026 ; clé netz:profil_verteilung_1207, RÉUTILISÉE).
-- BROUILLON M3-V3 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261207120700 (lot 3, la
-- mécanique) et 20261208000500 (garde Lohn : trois entrées de l'audit).
-- La v2 (243 éléments) est appliquée en prod (version 1). L'audit des 53 circuits (07.12 soir, § B, décisions M3) réattribue
-- 20 étapes. v3 = une NOUVELLE PROPOSITION de la MÊME carte, avec la MÊME mécanique : la Leitung lit, applique EN UN GESTE
-- (« Übernehmen » → version 2), reprend en pile (« Zurücknehmen » v3 → l'état v1 à l'octet ; puis v1 → l'état d'avant).
-- LA PROPOSITION : src/modules/tagesbericht/profilVerteilungV3.json, recopiée À L'IDENTIQUE dans netz_profil_verteilung_liste()
-- (le banc netz-profil-verteilung-v3-1208-pglite compare les deux). C'est un DELTA : chaque étape porte, en plus de son
-- identité (funktion_id + titel), son état attendu « von » (ce que v2 y a posé, ou rien).
-- DEUX CORPS DU LOT 3 REDÉFINIS (tous les autres inchangés : lesen, uebernehmen, zurueck, abbild, an, leitung, la table) :
--   · netz_profil_verteilung_liste() : la proposition v3 (la v2 reste dans profilVerteilungV2.json, dans 20261207120700 et
--     dans les images « vorher / nachher » de la version 1 : « Zurücknehmen » de v1 n'a pas besoin de la liste) ;
--   · netz_profil_verteilung_zustand() : le juge, PLUS trois lignes — (1) préfixe d'id « id_praefix » (« v3: ») ; (2) une étape
--     n'est anwendbar que si son état est « von » (sans « von » : rien, la règle v2 d'hier, à l'octet — le banc rejoue la
--     liste v2 sur ce juge et compare à la lecture du lot 3) ; une étape ni « von » ni la cible → « anders », jamais écrasée ;
--     (3) le motif « warum » de la proposition est rendu au client.
-- Seuls profil / teile changent (la ceinture 22023 de « Übernehmen » le garantit) : titres, ordre et fusions ne sont PAS dans
-- le geste (le titre est l'identité de l'étape pour la garde Lohn et les classes ; un renumérotage toucherait les chaînes en
-- cours) → à l'écran Ablaufvorlagen, liste dans docs/schalter/netz-profil-verteilung-1207.md.
-- CLÉ : netz:profil_verteilung_1207 réutilisée — même carte, même table des versions, même pile (une clé neuve ferait deux
-- piles sur les mêmes modèles et casserait le « à l'octet » de Zurücknehmen). AUS : 55000 d'abord, comme hier.
-- Leitung seule (42501), état lu périmé → PT409, garde Lohn du lot 2 (material_verlust#4 → verwaltung reste « gesperrt » :
-- pas sur la liste fermée), porte tagesbericht_ablauf_schreiben inchangée. Aucun modèle écrit par la migration ; 0 DELETE ;
-- aucune donnée de paie lue ni écrite.
-- Inverse : supabase/rollback/20261208000700_netz_profil_verteilung_v3_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé
-- AN ou tant qu'une version v3 vaut ; rend les deux corps du lot 3 à l'octet).
-- =============================================================================

do $v3$
begin
  if to_regprocedure('public.netz_profil_verteilung_zustand()') is null or to_regprocedure('public.netz_profil_verteilung_uebernehmen(text)') is null
     or to_regclass('public.netz_profil_verteilung_versionen') is null
     or not public.netz_teile_lohn_darf('projekt_controlling', jsonb_build_object('funktion_id', 'einsatzleitung', 'titel', 'Ist-Stunden und Einsätze je Projekt bestätigen'), 'einsatzleiter', false) then
    raise exception '20261208000700 : 20261207120700 et 20261208000500 doivent être posées avant' using errcode = 'P0001';
  end if;
end
$v3$;

-- ② LA PROPOSITION v3 = src/modules/tagesbericht/profilVerteilungV3.json, à l'identique (le banc compare).
create or replace function public.netz_profil_verteilung_liste()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select $liste${
 "_quelle": "M3-V3 (08.12.2026) — Profil-Verteilung v3 = DELTA nach v2 (Version 1, 243 Elemente, in Prod übernommen) : décisions M3 de l'audit des 53 circuits (AUDIT-CIRCUITS-1207 § B). Chaque étape est reconnue par son IDENTITÉ (funktion_id + titel, lue dans la copie prod du 07.12 après la version 1) ET par son état attendu « von » (= ce que v2 y a posé, ou rien) : une étape qui n'est plus « von » n'est pas écrasée (« anders »). Seuls profil / teile changent ; titres, ordre, fusions : à l'écran Ablaufvorlagen (fiche). Aucune personne, aucune donnée de paie. Ne pas éditer sans relancer le banc netz-profil-verteilung-v3-1208-pglite (il compare ce fichier à la migration 20261208000700).",
 "version": "v3-1208",
 "basis": "v2-1207",
 "id_praefix": "v3:",
 "codes": {
  "EL": "einsatzleiter",
  "TL": "teamleiter",
  "LN": "lnb",
  "KS": "kraftstoff",
  "UK": "unterkunft",
  "FG": "fahrgemeinschaft",
  "FP": "fuhrpark",
  "MW": "material",
  "VW": "verwaltung",
  "LB": "lohn",
  "PM": "projektmanager",
  "QM": "qm",
  "ST": "statistiker",
  "AD": "master"
 },
 "ablaeufe": [
  {
   "id": "arbeitsunfall",
   "name": "Arbeitsunfall eines Mitarbeiters",
   "schritte": [
    {
     "nr": 1,
     "titel": "Unfallmeldung aufnehmen, Baustelle und Ersatz sichern",
     "kennung": [
      {
       "funktion_id": "einsatzleitung",
       "titel": "Unfallmeldung aufnehmen, Baustelle und Ersatz sichern"
      }
     ],
     "von": {
      "teile": [
       {
        "titel": "Unfall vor Ort melden",
        "profil": "teamleiter",
        "frist_werktage": 0
       },
       {
        "titel": "Baustelle und Ersatz sichern",
        "profil": "einsatzleiter",
        "frist_werktage": 0
       }
      ]
     },
     "profil": "einsatzleiter",
     "warum": "Teil Teamleiter entfällt: der Mitarbeiter meldet den Unfall selbst."
    }
   ]
  },
  {
   "id": "austritt",
   "name": "Austritt eines Mitarbeiters",
   "schritte": [
    {
     "nr": 1,
     "titel": "Personalwesen: Kündigung und Austrittsdatum erfassen",
     "kennung": [
      {
       "funktion_id": "personal_lohn",
       "titel": "Personalwesen: Kündigung und Austrittsdatum erfassen"
      }
     ],
     "von": {},
     "teile": [
      {
       "profil": "lohn",
       "titel": "Kündigung und Austrittsdatum erfassen",
       "frist_werktage": 2
      },
      {
       "profil": "verwaltung",
       "titel": "Personalakte",
       "frist_werktage": 2
      }
     ],
     "warum": "Lohn + Verwaltung (Wunsch der Geschäftsführung „LB + VW“); Lohn-Wache: Eintrag Verwaltung (20261208000500)."
    }
   ]
  },
  {
   "id": "fahrzeug_nehmen",
   "name": "Fahrzeug nehmen: Übernahme durch einen Mitarbeiter",
   "schritte": [
    {
     "nr": 4,
     "titel": "Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten",
     "kennung": [
      {
       "funktion_id": "tank_ln",
       "titel": "Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten"
      }
     ],
     "von": {
      "profil": "kraftstoff"
     },
     "profil": "fuhrpark",
     "warum": "Tankkarte steht im Übergabeprotokoll des Fuhrparks."
    }
   ]
  },
  {
   "id": "jahresabschluss",
   "name": "Jahresabschluss und Bilanz",
   "schritte": [
    {
     "nr": 4,
     "titel": "Konten abstimmen und offene Posten klären (Steuerberater)",
     "kennung": [
      {
       "funktion_id": "buchhaltung",
       "titel": "Konten abstimmen und offene Posten klären (Steuerberater)"
      }
     ],
     "von": {
      "profil": "master"
     },
     "profil": "verwaltung",
     "warum": "Konten mit dem Steuerberater abstimmen: Verwaltung (außerhalb der App)."
    }
   ]
  },
  {
   "id": "material_verlust",
   "name": "Material nicht erhalten, verloren oder defekt",
   "schritte": [
    {
     "nr": 4,
     "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters",
     "kennung": [
      {
       "funktion_id": "personal_lohn",
       "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters"
      }
     ],
     "von": {
      "profil": "lohn"
     },
     "profil": "verwaltung",
     "warum": "Kostenbeteiligung (verschuldet): Verwaltung."
    }
   ]
  },
  {
   "id": "monatsabschluss_lohn",
   "name": "Monatsabschluss Stunden und Lohn",
   "schritte": [
    {
     "nr": 7,
     "titel": "Steuerberater: Lohnjournal übermitteln",
     "kennung": [
      {
       "funktion_id": "steuer",
       "titel": "Steuerberater: Lohnjournal übermitteln"
      }
     ],
     "von": {
      "profil": "verwaltung"
     },
     "profil": "lohn",
     "warum": "Lohnjournal an den Steuerberater: Lohn."
    }
   ]
  },
  {
   "id": "neue_baustelle",
   "name": "Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette)",
   "schritte": [
    {
     "nr": 1,
     "titel": "Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen",
     "kennung": [
      {
       "funktion_id": "rechnungswesen",
       "titel": "Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen"
      }
     ],
     "von": {
      "teile": [
       {
        "titel": "Angebot erstellen und Auftrag bestätigen",
        "profil": "projektmanager",
        "frist_werktage": 2
       },
       {
        "titel": "Machbarkeit: Personal",
        "profil": "einsatzleiter",
        "frist_werktage": 2
       }
      ]
     },
     "profil": "projektmanager",
     "warum": "Angebot vorbereiten, Machbarkeit beim Projektmanager; Annahme durch die Geschäftsführung."
    }
   ]
  },
  {
   "id": "neueinstellung",
   "name": "Neueinstellung eines Mitarbeiters (Ergänzung zur Kette)",
   "schritte": [
    {
     "nr": 1,
     "titel": "Personalwesen: Vertrag erstellen",
     "kennung": [
      {
       "funktion_id": "personal_lohn",
       "titel": "Personalwesen: Vertrag erstellen"
      }
     ],
     "von": {
      "profil": "lohn"
     },
     "profil": "verwaltung",
     "warum": "Vertrag: Verwaltung; Lohn-Wache: Eintrag Verwaltung (20261208000500)."
    }
   ]
  },
  {
   "id": "nichtkonformitaet",
   "name": "Nichtkonformität: Bewertung bis Abschluss",
   "schritte": [
    {
     "nr": 3,
     "titel": "Baustellencheck: Wirksamkeit der Maßnahme prüfen",
     "kennung": [
      {
       "funktion_id": "sicherung",
       "titel": "Baustellencheck: Wirksamkeit der Maßnahme prüfen"
      }
     ],
     "von": {
      "profil": "einsatzleiter"
     },
     "profil": "qm",
     "warum": "Wirksamkeit prüft das QM (vier Augen: nicht die Einsatzleitung, die umgesetzt hat)."
    },
    {
     "nr": 4,
     "titel": "Nichtkonformität zum Abschluss vorlegen und dokumentieren",
     "kennung": [
      {
       "funktion_id": "qm",
       "titel": "Nichtkonformität zum Abschluss vorlegen und dokumentieren"
      }
     ],
     "von": {
      "profil": "qm"
     },
     "teile": [
      {
       "profil": "qm",
       "titel": "Nichtkonformität dokumentieren",
       "frist_werktage": 2
      },
      {
       "profil": "teamleiter",
       "titel": "Nichtkonformität schließen",
       "frist_werktage": 2
      }
     ],
     "warum": "QM dokumentiert, Teamleiter schließt."
    }
   ]
  },
  {
   "id": "projekt_controlling",
   "name": "Projekt-Controlling: Budget, Soll/Ist und Rentabilität",
   "schritte": [
    {
     "nr": 2,
     "titel": "Ist-Stunden und Einsätze je Projekt bestätigen",
     "kennung": [
      {
       "funktion_id": "einsatzleitung",
       "titel": "Ist-Stunden und Einsätze je Projekt bestätigen"
      }
     ],
     "von": {},
     "profil": "einsatzleiter",
     "warum": "Ist-Stunden und Einsätze: Einsatzleitung; Lohn-Wache: Eintrag Einsatzleitung (20261208000500)."
    }
   ]
  },
  {
   "id": "rechnung_verfolgung",
   "name": "Offene Ausgangsrechnung: Verfolgung und Mahnung",
   "schritte": [
    {
     "nr": 3,
     "titel": "Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen",
     "kennung": [
      {
       "funktion_id": "ln_ausgang",
       "titel": "Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen"
      }
     ],
     "von": {
      "teile": [
       {
        "titel": "Fehlende LN nachreichen",
        "profil": "lnb",
        "frist_werktage": 2
       },
       {
        "titel": "Fehlende Unterschrift der Baustelle einholen",
        "profil": "einsatzleiter",
        "frist_werktage": 2
       }
      ]
     },
     "profil": "lnb",
     "warum": "Auch die fehlende Unterschrift holt das LN-Management ein."
    }
   ]
  },
  {
   "id": "schicht_tausch",
   "name": "Schicht-Tausch zwischen zwei Mitarbeitern",
   "schritte": [
    {
     "nr": 4,
     "titel": "Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen",
     "kennung": [
      {
       "funktion_id": "ln_ausgang",
       "titel": "Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen"
      }
     ],
     "von": {
      "profil": "lnb"
     },
     "profil": "einsatzleiter",
     "warum": "Schichtverfolgung: Einsatzleitung."
    }
   ]
  },
  {
   "id": "steuer_finanzamt",
   "name": "Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung",
   "schritte": [
    {
     "nr": 2,
     "titel": "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen",
     "kennung": [
      {
       "funktion_id": "buchhaltung",
       "titel": "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen"
      }
     ],
     "von": {
      "profil": "master"
     },
     "profil": "verwaltung",
     "warum": "Unterlagen für den Steuerberater: Verwaltung."
    },
    {
     "nr": 5,
     "titel": "Kontoführung: Steuerzahlung erfassen und abgleichen",
     "kennung": [
      {
       "funktion_id": "buchhaltung",
       "titel": "Kontoführung: Steuerzahlung erfassen und abgleichen"
      }
     ],
     "von": {
      "profil": "master"
     },
     "profil": "verwaltung",
     "warum": "Steuerzahlung erfassen (Kontoführung außerhalb der App): Verwaltung."
    }
   ]
  },
  {
   "id": "strafzettel",
   "name": "Strafzettel bearbeiten",
   "schritte": [
    {
     "nr": 1,
     "titel": "Strafzettelbrief scannen und erfassen",
     "kennung": [
      {
       "funktion_id": "verwaltung",
       "titel": "Strafzettelbrief scannen und erfassen"
      }
     ],
     "von": {
      "profil": "verwaltung"
     },
     "teile": [
      {
       "profil": "verwaltung",
       "titel": "Strafzettelbrief scannen",
       "frist_werktage": 1
      },
      {
       "profil": "fuhrpark",
       "titel": "Strafzettel erfassen",
       "frist_werktage": 1
      }
     ],
     "warum": "Verwaltung scannt, Fuhrpark erfasst."
    },
    {
     "nr": 4,
     "titel": "Anhörungsbogen beantworten",
     "kennung": [
      {
       "funktion_id": "verwaltung",
       "titel": "Anhörungsbogen beantworten"
      }
     ],
     "von": {
      "profil": "verwaltung"
     },
     "profil": "fuhrpark",
     "warum": "Anhörungsbogen: Fuhrpark."
    }
   ]
  },
  {
   "id": "tank_beleg_fehlt",
   "name": "Tankbeleg fehlt: Rückfrage, Belegverlust und Rückzahlung",
   "schritte": [
    {
     "nr": 2,
     "titel": "Fahrten und Einsatz am Tanktag bestätigen",
     "kennung": [
      {
       "funktion_id": "einsatzleitung",
       "titel": "Fahrten und Einsatz am Tanktag bestätigen"
      }
     ],
     "von": {
      "profil": "einsatzleiter"
     },
     "profil": "kraftstoff",
     "warum": "Die Einsatzleitung hat keinen Zugang zu Kraftstoff: Kraftstoff bestätigt."
    }
   ]
  },
  {
   "id": "ust_bwa",
   "name": "Monatliche Umsatzsteuer und BWA",
   "schritte": [
    {
     "nr": 3,
     "titel": "Ausgangsrechnungen des Monats in Lexoffice zuordnen",
     "kennung": [
      {
       "funktion_id": "buchhaltung",
       "titel": "Ausgangsrechnungen des Monats in Lexoffice zuordnen"
      }
     ],
     "von": {
      "profil": "master"
     },
     "profil": "lnb",
     "warum": "Ausgangsrechnungen zuordnen: LN-Management."
    }
   ]
  },
  {
   "id": "wochenplan_bestaetigung",
   "name": "Wochenplan senden und Bestätigungen der Mitarbeiter",
   "schritte": [
    {
     "nr": 5,
     "titel": "Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen",
     "kennung": [
      {
       "funktion_id": "ln_ausgang",
       "titel": "Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen"
      }
     ],
     "von": {
      "profil": "lnb"
     },
     "profil": "einsatzleiter",
     "warum": "Schichtverfolgung: Einsatzleitung."
    }
   ]
  }
 ],
 "nicht_anwendbar": [],
 "hinweise": [
  {
   "id": "hinweis:v3_lohn_material_verlust",
   "ablauf_id": "material_verlust",
   "nr": 4,
   "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters",
   "text": "Audit 07.12: Material nicht erhalten · 4 → Verwaltung. Der Schritt ist ein Lohn-Schritt; Verwaltung steht für ihn nicht auf der festen Liste der Lohn-Wache — der Server zeigt ihn als „gesperrt“ und übernimmt ihn nicht. Erst ein Eintrag in der Liste (Entscheidung der Geschäftsführung, eigene Migration) macht ihn anwendbar; dann reicht ein zweites „Übernehmen“."
  },
  {
   "id": "hinweis:v3_nur_profile",
   "ablauf_id": null,
   "nr": null,
   "titel": null,
   "text": "Dieser Vorschlag ändert nur Profile und Teile. Titel, Reihenfolge und das Zusammenlegen von Schritten bleiben am Bildschirm Ablaufvorlagen (Bearbeiten): der Titel ist die Identität des Schritts (Lohn-Wache, Einstufung), und eine neue Nummerierung darf laufende Abläufe nicht treffen. Die Liste steht in der Fiche netz-profil-verteilung-1207 (Abschnitt v3)."
  },
  {
   "id": "hinweis:v3_neue_baustelle_titel",
   "ablauf_id": "neue_baustelle",
   "nr": 1,
   "titel": "Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen",
   "text": "Neuer Auftrag · 1 geht ganz an den Projektmanager (auch die Machbarkeit). Der Titel „Angebot vorbereiten; Annahme durch GF“ wird am Bildschirm Ablaufvorlagen gesetzt, nicht hier."
  },
  {
   "id": "hinweis:v3_ausserhalb",
   "ablauf_id": null,
   "nr": null,
   "titel": null,
   "text": "Schritte in Lexoffice, Kontoführung oder beim Steuerberater haben keinen Bildschirm in der App: „Erledigt“ mit Nachweis; der Zusatz „(außerhalb der App)“ im Titel wird am Bildschirm Ablaufvorlagen gesetzt. Nicht umbenennen: Monatsabschluss · 6 und Vorschuss · 2 (die Lohn-Wache erkennt sie am Titel)."
  }
 ]
}$liste$::jsonb;
$$;
revoke all on function public.netz_profil_verteilung_liste() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_liste() to service_role;

-- ③ LE JUGE du lot 3 + « von » (v3), « id_praefix », « warum » — lignes marquées « v3 ».
create or replace function public.netz_profil_verteilung_zustand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c jsonb := public.netz_profil_verteilung_liste();
  b jsonb;
  e jsonb;
  s jsonb;
  a public.tagesbericht_ablaeufe;
  v_out jsonb := '[]'::jsonb;
  v_ziel jsonb;
  v_vorher jsonb;
  v_zu text;
  v_gr text;
  v_n int;
  v_ok boolean;
  v_id text;
  v_neu jsonb;
  v_pre text := coalesce(c ->> 'id_praefix', '');   -- v3 : « v3: » (les versions de la v3 se reconnaissent à leurs éléments)
  v_von jsonb;
begin
  for b in select x from jsonb_array_elements(c -> 'ablaeufe') with ordinality t(x, o) order by o loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = b ->> 'id';
    -- les étapes : reconnues par leur identité (fonction + titre), jamais par leur place
    for e in select x from jsonb_array_elements(b -> 'schritte') with ordinality t(x, o) order by o loop
      v_zu := null; v_gr := null; s := null; v_n := 0;
      v_id := v_pre || 'schritt:' || (b ->> 'id') || '#' || (e ->> 'nr');
      v_von := coalesce(e -> 'von', '{}'::jsonb);   -- v3 : l'état attendu AVANT (ce que v2 y a posé) ; sans « von » : rien (v2, inchangé)
      v_ziel := case when e ? 'teile' then jsonb_build_object('teile', e -> 'teile') else jsonb_build_object('profil', e -> 'profil') end;
      if a.id is not null and jsonb_typeof(a.schritte) = 'array' then
        select count(*)::int, (array_agg(x order by o))[1] into v_n, s
          from jsonb_array_elements(a.schritte) with ordinality q(x, o)
         where exists (select 1 from jsonb_array_elements(e -> 'kennung') k
                        where k ->> 'funktion_id' = x ->> 'funktion_id' and k ->> 'titel' = btrim(coalesce(x ->> 'titel', '')));
      end if;
      v_vorher := case when s is null then null
                       else jsonb_strip_nulls(jsonb_build_object('profil', s -> 'profil', 'teile', s -> 'teile')) end;
      if a.id is null or a.archiviert_am is not null then
        v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
      elsif v_n = 0 then
        v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
      elsif v_n > 1 then
        v_zu := 'nicht_anwendbar'; v_gr := 'mehrdeutig'; s := null; v_vorher := null;
      elsif v_vorher = v_ziel then
        v_zu := 'schon';
      elsif v_vorher <> v_von then
        v_zu := 'nicht_anwendbar'; v_gr := case when e ? 'von' then 'anders' else 'belegt' end;
      else
        -- garde Lohn du lot 2, par identité : « was zum Lohn geht, bleibt beim Lohn »
        v_ok := true;
        if public.netz_teile_lohn_schritt(a.id, (s ->> 'nr')::int, s) then
          if v_ziel ? 'profil' then
            v_ok := (v_ziel ->> 'profil') = 'lohn' or public.netz_teile_lohn_darf(a.id, s, v_ziel ->> 'profil', false);
          else
            v_ok := not exists (select 1 from jsonb_array_elements(v_ziel -> 'teile') t
                                 where not ((t ->> 'profil') = 'lohn' or public.netz_teile_lohn_darf(a.id, s, t ->> 'profil', true)));
          end if;
        end if;
        if not v_ok then
          v_zu := 'gesperrt'; v_gr := 'lohn';
        elsif not public.netz_profil_empfang_an() then
          v_zu := 'nicht_anwendbar'; v_gr := 'profil_aus';
        elsif v_ziel ? 'teile' and not public.netz_teile_an() then
          v_zu := 'nicht_anwendbar'; v_gr := 'teile_aus';
        else
          v_zu := 'anwendbar';
        end if;
      end if;
      v_out := v_out || jsonb_build_array(jsonb_build_object('id', v_id, 'art', 'schritt', 'ablauf_id', b ->> 'id',
        'ablauf_name', coalesce(a.name, b ->> 'name'), 'nr', coalesce((s ->> 'nr')::int, (e ->> 'nr')::int),
        'titel', coalesce(s ->> 'titel', e ->> 'titel'), 'vorher', v_vorher, 'nachher', v_ziel, 'zustand', v_zu, 'grund', v_gr,
        '_nr', (s ->> 'nr')::int, '_av', a.version)
        || case when e ? 'warum' then jsonb_build_object('warum', e -> 'warum') else '{}'::jsonb end);
    end loop;
    -- l'étape NEUVE (décision du 07.12 : Neueinstellung + « Konto in der App einrichten » → Administrator), ajoutée à la fin
    for e in select x from jsonb_array_elements(coalesce(b -> 'neu', '[]'::jsonb)) with ordinality t(x, o) order by o loop
      v_zu := null; v_gr := null;
      v_id := v_pre || 'neu:' || (b ->> 'id') || '#' || ((e ->> 'nach_nr')::int + 1);
      v_ziel := jsonb_build_object('profil', e -> 'profil');
      v_neu := jsonb_build_object('funktion_id', e ->> 'funktion_id', 'titel', e ->> 'titel',
        'frist_werktage', (e ->> 'frist_werktage')::int, 'profil', e ->> 'profil');
      select count(*)::int into v_n from jsonb_array_elements(coalesce(a.schritte, '[]'::jsonb)) x
       where x ->> 'funktion_id' = e ->> 'funktion_id' and btrim(coalesce(x ->> 'titel', '')) = e ->> 'titel';
      if a.id is null or a.archiviert_am is not null then
        v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
      elsif v_n > 0 then
        if exists (select 1 from jsonb_array_elements(a.schritte) x
                    where x ->> 'funktion_id' = e ->> 'funktion_id' and btrim(coalesce(x ->> 'titel', '')) = e ->> 'titel'
                      and x ->> 'profil' = e ->> 'profil' and not (x ? 'teile')) then
          v_zu := 'schon';
        else
          v_zu := 'nicht_anwendbar'; v_gr := 'belegt';
        end if;
      elsif jsonb_array_length(a.schritte) <> (e ->> 'nach_nr')::int then
        v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
      elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'funktion_id' and f.archiviert_am is null) then
        v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
      elsif not public.netz_profil_empfang_an() then
        v_zu := 'nicht_anwendbar'; v_gr := 'profil_aus';
      else
        v_zu := 'anwendbar';
      end if;
      v_out := v_out || jsonb_build_array(jsonb_build_object('id', v_id, 'art', 'neu', 'ablauf_id', b ->> 'id',
        'ablauf_name', coalesce(a.name, b ->> 'name'), 'nr', (e ->> 'nach_nr')::int + 1, 'titel', e ->> 'titel',
        'vorher', null, 'nachher', v_ziel, 'zustand', v_zu, 'grund', v_gr, '_schritt', v_neu, '_av', a.version));
    end loop;
  end loop;
  return jsonb_build_object('elemente', v_out,
    '_version', coalesce((select max(v.version) from public.netz_profil_verteilung_versionen v), 0));
end;
$$;
revoke all on function public.netz_profil_verteilung_zustand() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_zustand() to service_role;
