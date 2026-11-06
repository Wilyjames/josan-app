-- =============================================================================
--  07.11.2026 · LOT « glocke-droits » (LAUF 4, B.glocke) — AUDIT NOTIFICATIONS
--  A6 : WER EINE GLOCKE ZURÜCKZIEHT, ZIEHT SIE NICHT BEI DEN ANDEREN ZURÜCK.
--
--  BEFUND (C.aud-notif, 20261106T210004Z-C_aud-notif-B-ro2f).
--  `glocke_zurueckziehen` (20261010110000, einzige Fassung auf der Basis)
--  zog nach quelle_id bei ALLEN Empfängern zurück, für jedes Konto, ohne
--  Empfänger oder Absender anzusehen :
--   ① chat : `raeumeFadenGlocken` (chat/repository.js:975, « ouvrir un fil
--     SOLDE ce qu'il restait à y lire pour CE lecteur ») — LNB1 öffnet den
--     Faden, die Glocke « Neue Nachricht » verschwindet auch bei LNB2 und beim
--     Admin, ungelesen. Die Kennung des Fadens (`chat:<konv>:<msg>:dispo:lnb`)
--     ist für alle Leser derselben Rolle DIESELBE ;
--   ② ein Salarié zieht die Absage eines Kollegen bei der Einsatzleitung
--     zurück.
--
--  DER STAND IN DER LUFT. droits-fuites (origin/coord/droits-fuites,
--  20261106120100, in Relecture T5 bei C.rel-df) deckt ② : eine Sitzung ohne
--  Recht (app_state_ma_sitzung) zieht nur zurück, was sie geschickt hat, oder
--  ihre eigene Kopie. ① bleibt dort ROT : LNB1 ist ein Büro-Profil.
--  Diese Fassung NIMMT droits-fuites WÖRTLICH AUF — und zwar seine LETZTE
--  Fassung, 20261106120500 ⑨ (B2 tour 2/3 : die Glocke eines Stücks, das
--  dieser Profil nicht sieht, bleibt — fail-closed ; Hinweis C.rel-df,
--  20261106T213341Z) — sie läuft danach (170100 > 120500) und fügt den Rest
--  hinzu. Steht droits-fuites (noch) nicht in der Welt, fehlen
--  glocke_ist_stueck / glocke_med_verdeckt : dann läuft der Zweig ohne die
--  medizinische Klausel (to_regprocedure, zur Laufzeit gefragt ; der nicht
--  genommene Zweig wird nie geplant).
--
--  ENTSCHEID (B.glocke, autonom) : eine Glocke eines Fadens — Kennung
--  `chat:<konv>:…` (CHAT_NACHRICHT_PRAEFIX, ereignisse.js:1721 ; nur
--  chatNachrichtNotifs setzt sie) — ist eine LESER-Glocke — wer sie nicht geschickt hat, zieht nur SEINE Kopie
--  zurück, ganz gleich, welches Profil er hat. Nur so liest
--  `raeumeFadenGlocken` das, was ihr Kommentar verspricht. Alle anderen
--  Glocken einer Büro-Sitzung bleiben wie heute ZURÜCKZIEHBAR BEI ALLEN : die
--  Haus-Glocken (fz-tuev, beleg-fehlt, uk-*, notenvorschlag …) nennen den
--  Sachverhalt, nicht die Person, und jeder Büro-Platz räumt sie ab, sobald
--  der Sachverhalt erledigt ist (dieselbe Bauart wie 20261031123600 ②) ; die
--  Relais-Antwort (NotificationBell.jsx:197) zieht für das ganze Büro zurück,
--  weil EINER geantwortet hat. Eine Leser-Regel für alle Glocken hätte genau
--  diese Aufräumer stumm gemacht.
--
--  Gleiche Signatur, Rechte unverändert (revoke/grant wie droits-fuites).
--  Keine Spalte, keine Daten. Wiederholbar.
--
--  ROLLBACK : die Fassung aus 20261106120500 ⑨ (droits-fuites), sonst die aus
--  20261010110000, neu einspielen.
--
--  Bank : src/__tests__/glocke-droits/a6-glocke-zurueckziehen-fuer-alle-pglite.test.js
--  (die Bank von C, auf die LETZTE Fassung) und
--  a6-glocke-zurueckziehen-aufraeumer-pglite.test.js (was bleiben muss).
-- =============================================================================

create or replace function public.glocke_zurueckziehen(p_ids text[])
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := auth.uid();
  v_rolle text;
  v_n     int;
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  perform set_config('josan.intern', 'on', true);
  if to_regprocedure('public.glocke_med_verdeckt(text,text)') is not null
     and to_regprocedure('public.glocke_ist_stueck(text,text)') is not null then
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.quelle_id = any (coalesce(p_ids, '{}'))
       and n.zurueckgezogen_am is null
       -- TOUR 2 (relecture B1 ④) : le critère du lot — une session sans droit (Mitarbeiter, ou profil Dispo
       -- sans aucun droit : app_state_ma_sitzung) ne retire que ce qu'elle a émis ou sa propre copie
       and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)
       -- DROITS-FUITES B2 tour 2 / 3 : la cloche d'une pièce que ce profil ne voit pas reste (fail-closed)
       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))
       -- glocke-droits A6 : une cloche de fil (`chat:<konv>:…`, CHAT_NACHRICHT_PRAEFIX,
       -- ereignisse.js:1721) est une cloche de LECTEUR — qui ne l'a pas émise ne
       -- retire que la sienne
       and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid);
  else
    -- un monde sans droits-fuites (B2) : la même porte, sans la clause médicale qu'elle ne porte pas encore
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.quelle_id = any (coalesce(p_ids, '{}'))
       and n.zurueckgezogen_am is null
       and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)
       and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid);
  end if;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke execute on function public.glocke_zurueckziehen(text[]) from public, anon;
grant execute on function public.glocke_zurueckziehen(text[]) to authenticated, service_role;
comment on function public.glocke_zurueckziehen(text[]) is
  'Wortlaut 532 : retire des avis (par leur id d''émetteur) chez leurs destinataires. DROITS-FUITES 06.11.2026 : un compte Mitarbeiter ne retire que ce qu''il a émis ou sa propre copie ; sans profil actif : 42501. B2 tour 2 : un profil sans dokumente.medizinisch.select ne retire pas l''échéance (dok-ablauf) d''une pièce médicale. GLOCKE-DROITS A6 07.11.2026 : une cloche de fil (chat:…) ne se retire, pour qui ne l''a pas émise, que chez lui.';
