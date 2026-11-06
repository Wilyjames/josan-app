import subprocess, sys, re
WT = "/tmp/claude-0/-home-user-josan-app/8d567a47-be23-51bb-a1b7-714e35323d5e/scratchpad/wt"
G = "supabase/migrations/20261106150100_dispoteam_gruppe.sql"
ST = "supabase/migrations/20261106150050_dispoteam_status_setzen.sql"
E = "supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql"
K = "supabase/migrations/20261106140100_dispoteam_konten_aktiv.sql"
GP = "src/__tests__/dispoteam-gruppe-pglite.test.js"
SP = "src/__tests__/dispoteam-status-setzen-pglite.test.js"
EP = "src/__tests__/dispoteam-erinnerung-sichtbar-ab-pglite.test.js"
GJ = "src/modules/dispoteam/gruppe.js"; GX = "src/modules/dispoteam/components/DispoGruppe.jsx"
PN = "src/modules/dispoteam/components/DispoTeamPanel.jsx"; MO = "src/modules/dispoteam/modern.js"; PS = "src/modules/dispoteam/praesenzSpeicher.js"
GT = "src/modules/dispoteam/__tests__/dispoteam-gruppe.test.jsx"; P4 = "src/modules/dispoteam/__tests__/dispoteam-p4-korrektur.test.jsx"
TK = "src/modules/dispoteam/__tests__/dispoteam-testkonten.test.jsx"; MT = "src/modules/dispoteam/__tests__/dispoteam-modern.test.jsx"
BR = "src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js"; NR = "src/modules/notifications/repository.js"
GV = "src/modules/notifications/__tests__/dispoteam-p2c-glocke-vor-der-zeit.test.js"
MUT = [
 ("S1 mitglied sans test", G, "and coalesce(p.aktiv, false)\n                    and not public.ist_testkonto(p.email));", "and coalesce(p.aktiv, false));", [GP]),
 ("S2 art aufgabe admise", G, "not in ('nachricht', 'audio', 'empfehlung', 'verweis')", "not in ('nachricht', 'audio', 'empfehlung', 'verweis', 'aufgabe')", [GP]),
 ("S3 zugestellt efface gelesen", G, "set gelesen_am = coalesce(public.dispo_gruppe_vermerke.gelesen_am, excluded.gelesen_am)\n  where p_gelesen and public.dispo_gruppe_vermerke.gelesen_am is null;", "set gelesen_am = excluded.gelesen_am;", [GP]),
 ("S4 retrait d'autrui", G, "where id = p_id and von = ich and zurueckgezogen_am is null;", "where id = p_id and zurueckgezogen_am is null;", [GP]),
 ("S5 push au muet", G, "and not coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = p.id), false) loop", "loop", [GP]),
 ("S6 push à l'auteur", G, "where public.dispo_gruppe_mitglied(p.id) and p.id <> ich", "where public.dispo_gruppe_mitglied(p.id)", [GP]),
 ("S7 from du contenu gardé", G, "values (p_id, ich, p_inhalt - 'from' - 'fromId' - 'von')", "values (p_id, ich, p_inhalt)", [GP]),
 ("S8 réaction pour un non-membre", G, "declare ich uuid := auth.uid(); v_weg integer;\nbegin\n  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;", "declare ich uuid := auth.uid(); v_weg integer;\nbegin", [GP]),
 ("S9 statut test admis", ST, "and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);", "and coalesce(btrim(p.email), '') <> '';", [SP]),
 ("S10 statut sans troncature", ST, "left(btrim(coalesce(p_text, '')), 80)", "btrim(coalesce(p_text, ''))", [SP]),
 ("S11 statut MA admis", ST, "where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)", "where p.id = auth.uid()", [SP]),
 ("S12 MJ3 tout absender planifie", E, "and a.role = 'disposition' and coalesce(a.aktiv, false)\n                      and not public.ist_testkonto(a.email)) then", ") then", [EP]),
 ("S13 konten sans exclusion test (liste)", K, "and coalesce(btrim(p.email), '') <> ''\n     and not public.ist_testkonto(p.email)", "and coalesce(btrim(p.email), '') <> ''", [EP]),
 ("S14 mn3 ohne_abo avant l'heure", E, "and (n.sichtbar_ab is null or n.sichtbar_ab <= now())\n", "", [EP]),
 ("C1 gruppeInhalt sans liste d'arts", GJ, "if (!GRUPPE_ARTEN.includes(art)) throw new Error(\"In der Gruppe nicht möglich\");", "", [GT]),
 ("C2 composer propose Aufgabe", GX, "[\"verweis\", \"verweis\", \"Verweis\"]];", "[\"verweis\", \"verweis\", \"Verweis\"], [\"aufgabe\", \"aufgabe\", \"Aufgabe\"]];", [GT]),
 ("C3 mitglieder test admis", GJ, "if (!email || istTestkonto(email)) continue;", "if (!email) continue;", [GT, TK]),
 ("C4 mitglieder nom brut (e-mail)", GJ, "name: personName(email, null, clean(m.name))", "name: clean(m.name) || email", [GT]),
 ("C5 groupe lu onglet caché", GX, "const zuLesen = sichtbar ? zuLesenAlle : \"\";", "const zuLesen = zuLesenAlle;", [GT, BR]),
 ("C6 fil lu onglet caché", PN, "const offenSchluessel = sichtbar ? ", "const offenSchluessel = true ? ", [BR]),
 ("C7 statut réécrit tout l'annuaire", MO, "if (typeof rpc === \"function\") {", "if (false) {", [P4]),
 ("C8 schreibt sans clé de présence", PS, "if (!Object.prototype.hasOwnProperty.call(praesenzStand || {}, von)) return false;", "", [P4, MT]),
 ("C9 sichtbar_ab colonne ignorée", NR, "...(z.sichtbar_ab ? { sichtbarAb: z.sichtbar_ab } : {}),", "", [GV]),
 ("C10 Blase art brute", GX, "art={GRUPPE_ARTEN.includes(m.art) ? m.art : \"nachricht\"}", "art={m.art || \"nachricht\"}", [GT]),
]
sel = sys.argv[1:] 
for nom, f, alt, neu, tests in MUT:
    if sel and nom.split()[0] not in sel: continue
    p = f"{WT}/{f}"; s = open(p, encoding="utf8").read()
    if s.count(alt) != 1: print(f"{nom}: MOTIF {s.count(alt)}x — non appliqué", flush=True); continue
    open(p, "w", encoding="utf8").write(s.replace(alt, neu))
    tot = []
    try:
        for t in tests:
            r = subprocess.run(["npx", "vitest", "run", t], cwd=WT, capture_output=True, text=True, timeout=900)
            m = re.search(r"Tests\s+(.*)", r.stdout + r.stderr)
            tot.append((t.split("/")[-1], r.returncode, m.group(1).strip() if m else "?"))
            if r.returncode: break
    finally:
        subprocess.run(["git", "checkout", "--", f], cwd=WT)
    verdict = "TUÉ" if any(x[1] for x in tot) else "SURVIT"
    print(f"{nom}: {verdict} {tot}", flush=True)
