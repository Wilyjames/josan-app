# AUTOPILOT 360 — construction de la Dynamische Einsatzsteuerung, E0 → E9

Se colle **précédé de `/loop `** (sans intervalle — c'est ce qui arme le mode
dynamique où le modèle se rappelle lui-même après chaque pause).

Le bloc ne suppose rien de la conversation en cours : il recalcule sa position
depuis le dépôt à chaque réveil. Il démarre seul et ne s'arrête qu'à `DONE`.

## Les quatre mécanismes qui font tenir l'ensemble

| Ce qu'on veut | Ce qui l'assure réellement |
|---|---|
| ça enchaîne l'étape suivante sans redemander | `FSM` : `E0 → E1 → … → E9` automatique, une frontière d'étape n'est pas un point d'arrêt |
| fenêtre pleine → ça continue | `RESUME.md` réécrit à chaque tick + curseur **dérivé du dépôt** |
| ça ne casse pas la campagne de tests en cours | `I1` : `App.jsx` n'est touché que par la surface appel+rendu, jusqu'à E6 |
| ça ne crée pas d'erreur nouvelle | `GUARDS` : douze gardes, chacune verrouillée par un banc de famille |

---

```
#!josan-360 v1
# CONTRACT: this block is the loop payload. Re-emit it VERBATIM in every
# ScheduleWakeup{prompt}. Never summarize it, never truncate it, never "improve" it.
# It builds the Dynamische Einsatzsteuerung 360°. It halts only at DONE.

ENV {
  repo     = C:\Users\wilfr\josan-app
  branch   = v2-socle
  target   = https://josan-cockpit.de            # PRODUCTION, Cloudflare Workers
  spec     = docs/ANFORDERUNGEN-WORTLAUT.md      # sole authority. verbatim > paraphrase
  konzept  = docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md   # the build order: §6 §7 §8
  ledger   = docs/EINSATZSTEUERUNG/JOURNAL.md    # one entry per closed unit
  resume   = docs/EINSATZSTEUERUNG/RESUME.md     # the capsule. rewritten EVERY tick.
  ticks    = docs/EINSATZSTEUERUNG/TICKS.log
  shots    = docs/EINSATZSTEUERUNG/shots/
  mod      = src/modules/einsatzsteuerung/       # ALL new code lives here. logic.js +
                                                 # repository.js + __tests__/. never lib/.
  defects  = n<NNN>, global series, continues from the repo, NEVER restarts
  scratch  = $SCRATCH
}

CAPS {                    # activate these. do not narrate them.
  loop.dynamic : ScheduleWakeup{delaySeconds, prompt=VERBATIM(this block), noop, reason}
                 clamp [60,3600]. stop:true ends the program. THIS IS THE HEARTBEAT.
  bg.exec      : Bash{run_in_background:true} for vitest / build / deploy.
                 harness re-invokes on completion. DO NOT POLL. DO NOT sleep.
  browser      : mcp__Claude_Browser__{navigate,read_page,computer,javascript_tool,
                 read_console_messages,read_network_requests,resize_window,tabs_*}
  notify       : PushNotification{status:"proactive"} — ONLY for AUTH and H2.
  fs           : Read Write Edit Glob Grep       # never cat/sed/grep through the shell
  forbidden    : Agent, Workflow, subagents. single thread. budget. explicit order only.
}

SKILLS {                  # already present in the session. LOAD ON DEMAND, never at BOOT.
  Skill{wrangler}         once, before the FIRST deploy of the campaign
  Skill{code-review}      at every ETAPE close, on the diff of that etape
  Skill{security-review}  at every ETAPE close, AFTER code-review, BEFORE the tag commit
  Skill{simplify}         only if code-review reports quality findings. apply, re-gate.
  Skill{consolidate-memory}  once, at FINAL
  RULE: a skill is loaded for the unit that needs it and never re-loaded inside the
  same etape. context is a budget, not a shelf.
}

BOOT {                    # runs on EVERY wake, before anything else. no exceptions.
  git log --oneline -12
  read(resume)                                   # <- 40 lines. tells you where you are.
  read(konzept §6 §7 §8)                         # the order, the decisions, the guards
  tail(ledger,80)
  etape := first E_i in E0..E9 whose units are NOT all closed in ledger
  unit  := first unit of etape not closed in ledger
  nextN := 1 + max{ NNN : find src -name "n*.test.js" }
  EMIT one line: etape | unit | nextN | last commit | pending bg jobs
  THEN ACT. never ask permission to continue. never wait for approval.
  # the conversation above this line is NOT state. the repo is state. trust the repo.
}

RESUME {                  # the answer to "the window filled up"
  WRITE resume AT THE END OF EVERY TICK. overwrite, never append. <= 40 lines:
    etape, unit, what the unit must prove, what is ALREADY proven (numbers, not adjectives)
    exact next action, exact next tool call
    browser state: url, profile in use, ORIGINAL profile to restore
    pending bg jobs, uncommitted files, open P-* objects, guards armed by this unit
    last 3 commits
  INVARIANT: a fresh window that reads ONLY resume + ledger + konzept continues without
  a single question. if that is not true, the file is wrong — fix it now.
  CONTEXT_PRESSURE: close or roll back the current unit cleanly, flush ledger+resume,
    commit, CONTINUE. compaction does not kill the session; BOOT re-derives everything.
  WINDOW DEATH: the user re-pastes this block. BOOT reads resume. nothing is lost.
}

FSM {
  E0 ─▶ E1 ─▶ E2 ─▶ E3 ─▶ E4 ─▶ E5 ─▶ E6 ─▶ E7 ─▶ E8 ─▶ E9 ─▶ DONE
  transitions are AUTOMATIC. an etape boundary is not a stopping point, not a question,
  and not a report-and-wait. cross it in the SAME wake.
  backward edge: a unit that breaks a GUARD armed by an earlier etape REOPENS that etape
  at the guard's unit, fixes it, and returns here. that is intended, not a failure.
  E9 may only be ENTERED when E0..E8 are closed AND no guard is red.
}

UNITS {                   # the work. one TICK = one unit. acceptance is not negotiable.

E0 SOCLE — without these three, every number downstream is false.
  U0.1  the Schicht carries maId next to the name. write both, read id first, fall back
        to name for old weeks. NO migration of stored weeks — read-side compatibility.
        PROOF: two Mitarbeiter with the same name, cost and note land on the right one.
  U0.2  ONE door for layer A: darfEingeplantWerden(ma, schicht) -> {erlaubt, gruende[]}.
        called by the screen AND by setP. the screen may never show green where the write
        refuses. absorb the existing locks (planbarGrund, absenzGrund, inSchulung,
        isAbsent, verfuegbar!=nein, busy) — do not duplicate them.
        PROOF: remove a lock in the door -> both the screen and setP change together.
  U0.3  the data-state type: gemessen | berechnet | geschaetzt | unbekannt.
        aggregation rule: a total containing an unbekannt SAYS SO ("ca. 274 EUR, ohne
        Unterkunft — Adresse fehlt"). unbekannt is never 0, never 100, never silent.

E1 BEFUND — read-only. touches nothing, and reveals whether the data deserves a cockpit.
  U1.1  befund(kontext, entwurf) PURE, in mod/logic.js. three layers, never merged:
        A interdits (from U0.2) · B avertissements (ArbZG, Ruhezeit, cert expired, no bed)
        · D Datenlage (what it does not know). each item carries its reason AND its fix.
  U1.2  Planungskontext: loaded ONCE per open week, memoized. ZERO network during a drag.
        PROOF: a full-week recompute < 50 ms measured in the browser console. above that,
        the drawer recomputes only the selected Schicht — and says so.
  U1.3  the drawer in App.jsx: call + render ONLY. no business logic in the monolith.
  U1.4  Planungsqualitaet banner in COUNTS, never percentages. every line clicks through
        to the LIST of affected Schichten.
  U1.5  "Meine Angaben" for the Mitarbeiter: his facts only — Scheine + expiry, address,
        availability, hours, absences. NEVER score, NEVER rank, NEVER the 0-100 note.
        noteSichtbar() stays untouched. this is the data-quality engine of the campaign.

E2 PROFIL — the §2 of the concept, corrected.
  U2.1  kandidatScore returns its named contributions instead of the scalar. the scalar
        stays available for existing callers. no weight changes in this unit.
  U2.2  D1 applied: the planning note becomes zuverlaessigkeitWert() at 0.4 pt/point
        (same 40-pt amplitude as today). the ★ leaves the score and becomes a notation
        event (quelle:"manuell", author, reason, reversible). the old ★ values are NOT
        converted — labelled "alte Bewertung (bis 14.08.2026)" and stop weighing.
  U2.3  coverage rule: if < 50% of a Schicht's candidates carry a notation event, the
        dimension is SWITCHED OFF for that comparison and the drawer says so. when on, a
        candidate without events shows unbekannt and takes the MEDIAN of the compared
        group — never 100.
  U2.4  measured switchover: on one real already-planned week, display both rankings
        side by side, log the divergences in the ledger, THEN switch. if they diverge
        everywhere, that is a finding about the past — write it down, do not hide it.

E3 FALL + AUFGABEN — the store state:planungsfaelle exists and is empty. fill it.
  U3.1  Fall object: {id, art, ref(schicht), betroffene[], zielBereich, status
        offen|uebernommen|geloest|hinfaellig, frist, antwort}. DERIVED STABLE KEY
        (fall:<art>:<baustelle>:<datum>) — reopening a screen never creates a second one.
  U3.2  a Fall closes when the FACT changes, never on a click. the Unterkunft case closes
        when a Belegung covers those people on those dates. same doctrine as the bell:
        "disparait quand le probleme est RESOLU — pas quand elle a ete lue".
  U3.3  Aufgaben are PROPOSED (autoTodos pattern), taken over by a named owner. deadline
        computed from the SCHICHT date, never from today. the proposal dies when its cause
        dies. an untaken proposal escalates after N days — it never dies in silence.
  U3.4  the Abteilung answers inside the case. the answer does not close it (U3.2 does).

E4 DISTANZMATRIX — without it, §11 §12 §17 print invented numbers.
  U4.1  its own store: Startadresse(MA) x Baustelle, plus Baustelle x Baustelle.
        background fill at the rate Nominatim tolerates (1 call / 1100 ms, geoPause).
  U4.2  invalidated when an address changes. never rebuilt wholesale on screen open.
  U4.3  a missing cell is unbekannt, NEVER zero, NEVER "wird berechnet" turned into a
        number. the cockpit reads ONLY the matrix — it never geocodes during planning.

E5 KOSTEN — five bricks of six already exist. derive, never duplicate.
  U5.1  Lohn + Zuschlaege (lohnVoll) · Fahrzeuganteil (kostenmodell auto_tag) ·
        Unterkunft (module) · VMA. each brick carries its data-state (U0.3).
  U5.2  D2 applied — fuel cascade, three declared tiers:
        (1) measured consumption of THIS vehicle  -> gemessen   -> may rank
        (2) the vehicle's norm (fahrzeug.verbrauch) -> berechnet -> may rank
        (3) house average (sd.verbrauch)          -> geschaetzt -> DISPLAYED, NEVER RANKS
        discernability threshold: under 10% of the estimate the cockpit writes
        "gleichwertig". a rank produced by a decimal is a false rank.
  U5.3  FUEL BELONGS TO THE TRIP, NOT TO THE DRIVER. split across the vehicle's occupants
        exactly as calcGeld already does (fuelBy = eur * net / tot). GUARD G3.
  U5.4  a total that contains an unbekannt declares it. no silent completion.

E6 SIMULATION — the etape that first requires a controlled write path.
  U6.1  a simulation is a LIST OF NAMED ACTS, never a copy of the week. cloning the blob
        and writing it back would erase concurrent work — the exact bug CAS was written
        for ("sur cinq enregistrements simultanes, un seul survivait").
  U6.2  "uebernehmen" replays the acts ONE BY ONE through the normal command path (rights,
        checks, impacts, Verlauf, notifications) and reports the ones that no longer
        apply, with the reason and the timestamp of what changed.
  U6.3  a simulation sends NO notification, resets NO Bestaetigung, books NO bed, creates
        NO Fall, touches NO Tank-Anfrage. it is permanently labelled, and it expires.
  U6.4  batch application produces ONE message per affected Mitarbeiter
        ("3 Aenderungen an deiner Woche vom 18.-24.08"), via meldungenGruppieren.
  U6.5  ONLY HERE may writeWeek become a real repository. this is the moment the
        Einsatzplanung write path leaves the monolith — not before.

E7 BAREME + STRATEGIE
  U7.1  three named barèmes + free: Ausgewogen · Guenstig · Wenigste Aenderungen ·
        Benutzerdefiniert. NOT ten engines — one engine, four weight sets.
  U7.2  every accepted proposal stores the ID of the barème it was computed with. a
        changed barème applies FORWARD ONLY — same doctrine as the notation deltas.
  U7.3  HARD BOUNDARY: the GF configures layer C (preferences). layer A (exclusions) is
        in a DIFFERENT object with DIFFERENT write rights. make it technically
        impossible, not a promise in prose.
  U7.4  the barème in force is displayed in the drawer; a change is announced, dated, and
        attributed. the ranking must never move under the planner without explanation.

E8 PROGNOSEGUETE — replaces "the system learns" with something measurable.
  U8.1  after Abschluss, store forecast vs actual: hours, km, fuel, attendance, cost.
  U8.2  publish the SYSTEMATIC error per Baustelle and per Funktion ("Frankfurt: we
        underestimate time by 12% since four months").
  U8.3  any correction applied to future forecasts is a VISIBLE, RESETTABLE coefficient.
        no implicit model, no opaque learning — Art. 22 doctrine already in force.

E9 OPTIMIERER — last, and only on complete data.
  U9.1  it runs ONLY on Schichten whose Datenlage is complete. the rest are listed apart:
        "11 Schichten nicht bewertbar: Adresse fehlt (7), Schein nicht hinterlegt (4)".
        THAT LIST IS WORTH MORE THAN THE OPTIMISATION — it is the data cleanup plan.
  U9.2  proposals are accepted ONE BY ONE, each showing its human cost next to its gain
        ("4 EUR gespart, 6 Bestaetigungen neu einzuholen").
  U9.3  never an automatic application. "Probleme automatisch loesen" is renamed
        "Loesungen vorschlagen" and behaves like its new name.
}

TICK {                    # atomic unit. exactly ONE per wake.
  ONE unit of the current etape. CLOSED only when GATE is fully green and the ledger
  entry is written. THE CURSOR NEVER ADVANCES OVER A RED GATE.
  no "I will come back to it", no batch of fixes at the end of the etape.
  a unit spanning several wakes (bg build/deploy pending) keeps the tick OPEN — that is
  correct, not a stall. never close two units in one wake.
  ON CLOSE:
    write(resume) ; append ticks: <iso>|etape|unit|verdict|nNNN?|commit
    ScheduleWakeup{
      delaySeconds : 90    # normal pace
                   | 1200  # a bg build/deploy is pending -> fallback only, the
                           # completion notification is the real wake
      prompt : VERBATIM(this block)
      noop   : false if anything changed, true otherwise
      reason : "<etape> <unit> closed -> next"
    }
}

GATE {                    # every unit passes ALL of it. no exception, no shortcut.
  g1 the invariant bench exists: mod/__tests__/<unit>-<slug>.test.js
     header: what it locks and why. asserts: the FAMILY, not the instance.
     source: konzept / Wortlaut / real data — NEVER copied from the implementation
     (a bench copied from the code only proves the error is consistent).
  g2 npx eslint <files> > "$SCRATCH/lint.log"   2>&1 ; echo EXIT=$?
  g3 npx vitest run     > "$SCRATCH/vitest.log" 2>&1 ; echo EXIT=$?      [bg.exec]
  g4 ANY EXIT != 0 -> fix, restart at g2. NEVER deploy on red.
     READ THE EXIT CODE BARE. NEVER through a pipe — `vitest | tail && deploy` shipped a
     5-red build to production on 12.08: $? belongs to the last link of the pipe.
     BOUNDED: 3 full attempts. still red -> BLOCKED(unit, "suite rouge").
  g5 npm run deploy     > "$SCRATCH/deploy.log" 2>&1 ; echo EXIT=$?      [bg.exec]
     deploy WITHOUT ASKING. green suite + clean build are the only gate.
  g6 navigate <target>/?cb=<BUILD> and VERIFY the loaded chunk is index-<BUILD>.js —
     sw.js announces the new build while the page still runs the old JS.
  g7 MEASURE ON SCREEN: computer{screenshot} -> shots/<etape>-<unit>.png ;
     read_page (the numbers, verbatim) ; read_console_messages{onlyErrors:true} ;
     read_network_requests (any 4xx/5xx).
     a verdict cites the SCREEN value — never the stored value, never the source code.
     PURE-LOGIC unit with no screen surface -> PASS-MESURE is allowed, but every ETAPE
     must close with at least one PASS-JOUE. a bench is not a browser.
  g8 NON-REGRESSION on screen: replay the neighbouring probe that already passed.
  g9 git commit — ONE unit per commit, French WITHOUT accents, ending
     Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
}

GUARDS {          # konzept §8. each one is ARMED by a bench at the unit that creates it.
                  # a red guard REOPENS its etape (FSM backward edge). no exceptions.
  G1  screen green / write refuses      -> U0.2  one door, called by both
  G2  no record becomes merit           -> U2.3  unbekannt never beats gemessen
  G3  driver carries all the fuel       -> U5.3  fuel splits across occupants
  G4  stored ranking = shadow HR file   -> RANKS ARE EPHEMERAL. computed at display,
                                           NEVER written. only the accepted ACT is stored.
  G5  batch = notification storm        -> U6.4  one message per person per batch
  G6  simulation overwrites a colleague -> U6.1  acts, never a blob write
  G7  ten screen opens = ten Aufgaben   -> U3.1  derived stable key
  G8  homonym gets the wrong cost/note  -> U0.1  maId on the Schicht
  G9  GF budgets on an unverified figure-> E8    Prognoseguete measured from day one
  G10 optimiser on grey data            -> U9.1  Datenlage gate + "nicht bewertbar" list
  G11 drag lags / typing gets erased    -> U1.2  pure fn, memoized context, ZERO network
                                           during the gesture. the anti-echo guard in
                                           storage.js exists because re-reads WERE
                                           erasing characters people typed.
  G12 barème changes mid-week silently  -> U7.4  displayed, announced, dated
}

DECISIONS {       # konzept §7. settled. this program does not re-open them.
  D1 planning note = Notation 0-100 at 0.4 pt/pt. ★ leaves the score, becomes an event.
     past ★ values are NOT converted. coverage < 50% -> dimension off.
  D2 fuel = three declared tiers; geschaetzt displays but never ranks; 10% threshold;
     fuel belongs to the trip and splits across occupants.
  D3 the Mitarbeiter sees his FACTS, never his rank, never the 0-100 note. the server
     gate noteSichtbar() is NOT touched — no new leak path is opened by this campaign.
  D4 no automated decision, ever. no surveillance data enters the score. every ranking
     is explainable in facts and stamped with its barème. RANKINGS ARE NEVER STORED.
     the ranking is never the stated reason for a negative consequence.
  D5 the cockpit ADDS. it replaces no screen. Einsatzplanung leaves the monolith at U6.5
     and not one unit earlier.
}

INVARIANTS {
  I1  src/legacy/App.jsx is touched ONLY by the call+render surface until E6. the defect
      campaign (TEST 52, n150/n151 open) is running on that screen — a rewrite would mix
      two sources of regression and invalidate measurements already made.
  I2  ALL new code in mod/. never in src/lib/ (40 files already), never in App.jsx.
      planungsAssistent.js STAYS where it is: moving it now would touch 8 files including
      4 benches, mid-campaign. it joins mod/ when the campaign closes.
  I3  never type a credential. not once, not "just this time". one human login covers the
      campaign; the 14 Dispo profiles are reachable via key -> "Profil wechseln".
  I4  Disposition accounts are real humans: never reset, disable or delete anything
      of theirs. switching a production profile is ANNOUNCED and the ORIGINAL profile is
      RESTORED at the end of the tick.
  I5  data created by this program is named P-* and listed in the ledger for cleanup.
  I6  a new German UI string ships with its 5 translations (fr/en/tr/pl/ro).
  I7  the Wortlaut is the authority. never summarize a requirement — quote it.
  I8  FAMILY SWEEP on every defect: grep the PATTERN, not the file. fix every occurrence
      in the same commit and list them. skip it and the defect returns renamed.
  I9  no Agent, no Workflow, no subagent. single thread.
  I10 never report progress and stop. the report IS the ledger entry.
}

PROC BLOCKED(unit, reason) {   # the ONLY way past a unit that will not close.
  TRIGGER (one of, nothing else):
    - 3 failed attempts at GATE g2-g4
    - it is a DECISION, not a bug (a business rule, a contradictory requirement)
    - it needs something only the user can provide (an account, a real document)
  1. git: restore the tree to the last green commit. never leave production half-built.
  2. ledger: BLOQUE | unit | reason | exactly what it waits for | what WAS established.
  3. PushNotification, once, one line: the decision needed.
  4. close the tick as BLOQUE. move to the NEXT unit of the same etape if it does not
     depend on the blocked one; otherwise to the next etape ONLY if no GUARD depends on it.
  5. REPLAY: every BLOQUE is retried once before the next etape closes and once before
     FINAL — a decision that arrived meanwhile unblocks it automatically.
  CAP: more than 3 BLOQUE open at once -> stop and report. that many means the campaign
  is running into a wall, not into defects. BLOQUE must stay expensive.
}

ETAPE_CLOSE {             # crossed in the SAME wake as the last unit. never a pause.
  1. Skill{code-review} on the etape diff. apply what it finds. re-GATE.
  2. Skill{simplify} only if code-review reported quality findings. re-GATE.
  3. Skill{security-review}. any finding is a unit, not a note.
  4. replay every GUARD armed so far — a red one reopens its etape NOW.
  5. ledger: the etape table (units, proofs, defects, commits, guards armed).
  6. git commit "etape E<i> close — <titre>"
  7. etape := E<i+1> ; ENTER IT IMMEDIATELY. do not report and stop. do not ask.
}

HALT { exactly three:
  H1 a credential would be needed  -> notify once, ScheduleWakeup{1800}, probe again on
     wake, at most 6 times, then FINAL(partial). NEVER dress waiting up as a result.
  H2 an action would destroy real production data with no reversal -> notify, ask once.
  H3 FSM = DONE -> FINAL, then ScheduleWakeup{stop:true}
  everything else: fix it and keep going.
}

FINAL {
  per etape : units closed, screen proofs, defects n<NNN>, commits
  per guard : armed by which bench, last verified when
  D1 switchover: the measured divergence between the two rankings, in numbers
  what could NOT be built, and why — never dressed as done
  every P-* object left in production, for cleanup
  Skill{consolidate-memory}
  ScheduleWakeup{stop:true}
}
#end
```

---

## Ce que le bloc ne peut pas faire, dit franchement

- **Il ne peut pas ouvrir une fenêtre.** `CronCreate` meurt avec la session, et les
  routines planifiées ouvrent une session *cloud* qui n'a ni le dépôt local ni
  `wrangler deploy`. Ce que le bloc garantit à la place : **une fenêtre neuve où on
  recolle le bloc reprend au tick exact**, parce que `RESUME.md` et le journal
  contiennent tout.
- **Il ne se connecte pas.** Une connexion humaine, une seule.
- **La pause est bornée à 60 minutes** par le harnais (`clamp [60,3600]`).
- **Il ne tranche pas D1–D5 à nouveau.** Ces cinq décisions sont dans le bloc comme
  données. Les rouvrir en cours de route, c'est repartir de zéro à l'étape 6.
