import subprocess, sys, os
W = sys.argv[1]
M150100 = "supabase/migrations/20261106150100_dispoteam_gruppe.sql"
M150400 = "supabase/migrations/20261106150400_dispoteam_dispomsgs_garde.sql"
GP = "src/__tests__/dispoteam-gruppe-pglite.test.js"
BR = "src/__tests__/dispoteam-praesenz-broadcast-pglite.test.js"
GA = "src/__tests__/dispoteam-dispomsgs-garde-pglite.test.js"
GC = "src/modules/dispoteam/__tests__/dispoteam-dispomsgs-garde.test.js"
GU = "src/modules/dispoteam/__tests__/dispoteam-gruppe.test.jsx"
P4 = "src/modules/dispoteam/__tests__/dispoteam-p4-korrektur.test.jsx"
P2 = "src/modules/notifications/__tests__/dispoteam-p2c-glocke-vor-der-zeit.test.js"
ZU = "src/modules/dispoteam/__tests__/dispoteam-zuruecknehmen-ui.test.jsx"
MUT = [
 ("Q1 MJ-A : nom avec @ gardé", M150100, "  if position('@' in v_n) > 0 then v_n := ''; end if;\n", "\n", [GP]),
 ("Q2 MJ-A : titre = name brut", M150100, "select public.dispo_anzeige_vorname(p.name, p.email) into v_vorname", "select coalesce(nullif(split_part(btrim(coalesce(p.name, '')), ' ', 1), ''), 'Kollege') into v_vorname", [GP]),
 ("Q3 MJ-A : adresse de fonction pas reconnue", M150100, "if v_f = any (v_fw) then return 'Gemeinsames Konto'; end if;", "null;", [GP]),
 ("Q4 MJ-B : broadcast_darf admet le compte test", M150100, "and coalesce(p.aktiv, false)\n       and not public.ist_testkonto(p.email));", "and coalesce(p.aktiv, false));", [BR]),
 ("Q5 MJ-B : broadcast_darf admet tout rôle", M150100, "where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)\n       and not", "where p.id = auth.uid() and coalesce(p.aktiv, false)\n       and not", [BR]),
 ("Q6 MJ-B : policy senden sans topic", M150100, "with check ((select realtime.topic()) = 'dispo-praesenz' and extension = 'broadcast'\n                and public.dispo_praesenz_broadcast_darf())", "with check (extension = 'broadcast'\n                and public.dispo_praesenz_broadcast_darf())", [BR]),
 ("Q7 m3 : presence admet le compte test", M150100, "and not exists (select 1 from public.profiles p where p.id = auth.uid() and public.ist_testkonto(p.email));", ";", [BR]),
 ("Q8 m5 : liste blanche ouverte aux réactions", M150100, "where e.k in ('text', 'art', 'titel', 'verweis', 'zitat', 'audio')", "where e.k in ('text', 'art', 'titel', 'verweis', 'zitat', 'audio', 'reaktionen')", [GP]),
 ("Q9 m3 : branche fermante neutre", M150400, "select case when public._dispo_dispomsgs_testkonto_zu(p_key) then false", "select case when false then false", [GA]),
 ("Q10 m3 : testkonto_zu sur toute clé", M150400, "  select public.app_state_grundschluessel(p_key) = 'state:dispomsgs'\n     and exists", "  select true\n     and exists", [GA]),
 ("Q11 garde : authenticated laissé passer", M150400, "if v_rolle in ('authenticated', 'anon') or current_user in ('authenticated', 'anon') then", "if v_rolle in ('anon') then", [GA]),
 ("Q12 vermerken sans contrôle destinataire", M150400, "if p_was in ('gelesen', 'zugestellt') and public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'an') then", "if p_was in ('gelesen', 'zugestellt') then", [GA]),
 ("Q13 zuruecknehmen par n'importe qui", M150400, "if not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'von') then\n          raise exception 'Keine Berechtigung — nur der Absender nimmt zurück'", "if false then\n          raise exception 'Keine Berechtigung — nur der Absender nimmt zurück'", [GA]),
 ("Q14 senden garde reaktionen du client", M150400, "- 'gelesenAm' - 'zugestellt' - 'reaktionen' - 'antwort' - 'aufgabe')", "- 'gelesenAm' - 'zugestellt' - 'antwort' - 'aufgabe')", [GA]),
 ("Q15 absagen d'une Erinnerung déjà visible", M150400, "or coalesce(m ->> 'sichtbarAb', '') = '' or (m ->> 'sichtbarAb')::timestamptz <= now() then", "or coalesce(m ->> 'sichtbarAb', '') = '' then", [GA]),
 ("Q16 _ich admet le compte test", M150400, "and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);", "and coalesce(btrim(p.email), '') <> '';", [GA]),
 ("C1 rpcAusDiff : visa d'autrui admis", "src/modules/dispoteam/dispomsgsGarde.js", "if (rDazu.some((x) => !mein(x))) abweisen(\"Nur der eigene Gelesen-Vermerk\");", "", [GC]),
 ("C2 rpcAusDiff : suppression admise", "src/modules/dispoteam/dispomsgsGarde.js", "else abweisen(\"Eine Nachricht kann nicht gelöscht werden\");", "", [GC]),
 ("C3 m5 client : inhalt brut", "src/modules/dispoteam/gruppe.js", "const i = inhaltKeys(n.inhalt);", "const i = n.inhalt && typeof n.inhalt === \"object\" ? n.inhalt : {};", [GU]),
 ("C4 m4 : id neuve à chaque essai", "src/modules/dispoteam/gruppe.js", "if (!merker.id || merker.schluessel !== k) {", "if (true) {", [GU]),
 ("C5 m1 : repli 42703 jamais pris", "src/modules/notifications/repository.js", "if (a.error && mitSichtbarAb && String(a.error.code || \"\") === \"42703\"", "if (false && a.error && mitSichtbarAb && String(a.error.code || \"\") === \"42703\"", [P2]),
 ("C6 m7 : statut local pas mis à jour", "src/modules/dispoteam/components/DispoTeamPanel.jsx", ", lokal: (v) => setLokal({ basis: dispoProfiles, sicht: v }) });", " });", [P4]),
]
os.chdir(W)
only = sys.argv[2:] 
for name, f, old, new, tests in MUT:
    if only and name.split()[0] not in only: continue
    src = open(f, encoding="utf8").read()
    n = src.count(old)
    if n != 1:
        print(f"{name} | INAPPLICABLE (trouvé {n}×)", flush=True); continue
    open(f, "w", encoding="utf8").write(src.replace(old, new))
    try:
        r = subprocess.run(["npx", "vitest", "run", *tests], capture_output=True, text=True, timeout=1500)
        out = r.stdout + r.stderr
        t = [l.strip() for l in out.splitlines() if l.strip().startswith("Tests ")]
        print(f"{name} | {'TUÉ' if r.returncode != 0 else 'SURVIT'} | {t[-1] if t else '?'}", flush=True)
    finally:
        open(f, "w", encoding="utf8").write(src)
