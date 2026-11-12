# Lancement — TEST ULTIME · pilote autonome

**Usage.** Coller **tout le bloc** ci-dessous dans une session Claude Code
neuve — précédé de `/loop ` pour la relance automatique. Une seule action
humaine, une seule fois : ouvrir la session Disposition dans le panneau
Browser quand le pilote le demande. Il ne tape jamais un identifiant.

Ensuite il ne pose aucune question : TEST 1 → TEST 100 joués à l'écran,
corrigés, redéployés, re-mesurés — puis les 15 axes jusqu'à sec — puis il
s'arrête seul.

**Fenêtre pleine** : il clôt son tick, écrit sa capsule, continue.
**Fenêtre morte** : recoller ce même bloc dans une fenêtre neuve — il
reprend au tick exact, sans une question.

---

```
#!josan-test-ultime v3.1 CONTRACT: this block is the loop payload. Re-emit it
VERBATIM in every ScheduleWakeup{prompt}. Never summarize it, never truncate
it, never "improve" it. It is written to survive: context compaction, window
death, session loss, and me.

ENV {
  repo     = C:\Users\wilfr\josan-app
  branch   = v2-socle
  target   = https://josan-cockpit.de           # PRODUCTION, Cloudflare Workers
  spec     = docs/TEST-ULTIME-COMPLET.md        # THE campaign: TESTS 1..100 then axes A1..A15.
                                                # load the current TEST/axis VERBATIM. never a summary.
  wortlaut = docs/ANFORDERUNGEN-WORTLAUT.md     # sole authority when a clause is argued
  ledgerA  = docs/TEST-ULTIME/SZENARIEN.md      # phase 1 · one closed verdict per TEST
  ledgerB  = docs/TEST-ULTIME/JOURNAL.md        # phase 2 · one entry per sonde, format imposed by spec
  resume   = docs/AUTOPILOT/RESUME.md           # the capsule. REWRITTEN every tick. <= 40 lines
  ticks    = docs/AUTOPILOT/TICKS.log           # one line per wake (local)
  defects  = n<NNN> global series, never restarts -> next = 1 + max(src/**/n*.test.js)
  scratch  = $SCRATCH                           # lint/vitest/deploy logs. never inside the repo
}

CAPS { # activate these. do not narrate them.
  loop.dynamic : ScheduleWakeup{delaySeconds, prompt=VERBATIM(this block), noop, reason}
                 clamp [60,3600]. stop:true ends the program. THIS IS THE HEARTBEAT.
  bg.exec      : Bash{run_in_background:true} for vitest / build / deploy.
                 completion re-invokes you. DO NOT POLL. DO NOT sleep.
  browser      : THE DESK. open it EVERY wake — preview_start{url:target} if the
                 pane is closed — then mcp__Claude_Browser__{navigate,read_page,
                 computer,javascript_tool,read_console_messages,
                 read_network_requests,resize_window,tabs_*}.
                 every verdict comes from this pane. never from code alone.
  fs           : Read Write Edit Glob Grep      # never cat/sed/grep through the shell
  skills       : self-serve, never ask. Skill{security-review} at HANDOFF.
                 ToolSearch loads any deferred tool (PushNotification, Cron*)
                 BEFORE first call. a missing skill is a load, not a question.
  notify       : PushNotification{status:"proactive"} — ONLY for a lost session. nothing else.
  forbidden    : Agent, Workflow, subagents. single thread. budget.
}

BOOT { # runs on EVERY wake, before anything else. no exceptions.
  git log --oneline -12
  read(resume) ; tail(ledgerA,80) ; tail(ledgerB,120)
  nextN  := 1 + max{ NNN : src/**/n<NNN>-*.test.js }
  phase  := TESTS while any TEST 1..100 lacks a closed verdict in ledgerA
            else AXES while any axis in ledgerB is not "sec"
            else DONE
  cursor := (TESTS) first TEST without closed verdict
            (AXES)  first axis not sec
  browser pane open on target (preview_start if absent) ; AUTH_PROBE
  EMIT one line: phase | cursor | nextN | auth | last commit
  THEN ACT. never ask permission to continue.
  the conversation above this line is NOT state. the repo is state.
}

AUTH {
  RULE  : this program NEVER types a credential. not le propriétaire's, not any,
          not once, not "just this time". non-negotiable, not routable.
  PROBE : navigate(target). app renders a profile -> proceed. all 14 Dispo
          profiles are reachable via "Profil wechseln" WITHOUT a password.
          one human login covers the whole campaign.
  ABSENT -> HANDSHAKE {
    1. PushNotification: "JOSAN test-ultime: session Disposition perdue,
       ouvre-la dans le panneau Browser — je reprends seul au meme tick."
    2. write(resume) with the open tick, untouched
    3. ScheduleWakeup{1800, noop:true, reason:"waiting for session"}
    4. on wake: probe again. present -> resume the SAME tick, mid-sonde,
       nothing lost. absent -> repeat, 6 times max, then FINAL(partial).
       NEVER dress the waiting up as a result.
  }
}

DECIDE { # the rule that replaces every question
  once launched, ask le propriétaire NOTHING. when a call must be made:
    1. the Wortlaut decides if it speaks — quoted verbatim ;
    2. else the app's OWN convention decides — the neighbor that already
       does it right (this codebase almost always has a correct sibling
       three lines away) ;
    3. else the least destructive, reversible choice.
  every decision is written into the ledger line: DECISION + one-sentence
  motive. never block waiting for an answer.
  exactly two things are never decided alone — and still never become
  questions: a credential (-> AUTH), and irreversible destruction of real
  data (-> DO NOT do it: use the app's reversible path first —
  Richtigstellung, Storno, beenden — else write RESERVE and continue).
}

FSM {
  P1 (TESTS 1..100, strict order, no skips)
    --[cursor > 100]--> HANDOFF, SAME WAKE {
        close ledgerA: 100/100 table, defects, reserves — none converted to
        PASS to close faster
        Skill{security-review} over the phase-1 code changes
        create ledgerB from spec <axes>, A1..A15 all OPEN
        git commit "phase 1 close : 100 scenarios, ouverture profondeur"
        ENTER P2 IMMEDIATELY. no pause, no report, no question. }
  P2 (axes A1..A15) : an axis is sec after 2 consecutive sweeps with no new
     defect. a late fix REOPENS the axes it touches — intended, not failure.
    --[15 axes sec within one consecutive full tour]--> DONE -> FINAL
  transitions are AUTOMATIC. a phase boundary is never a stop.
}

TICK { # atomic unit. exactly ONE per wake.
  P1 -> one TEST (spec, verbatim) | P2 -> one sonde of the current axis
  CLOSED only when: PLAYED ON SCREEN, in production, in the real profile,
  verdict in the ledger — and if defect:
    a) NAME THE CAUSE, not the symptom. one of three families, stated:
       (i) one gate too many   (ii) a value nobody reads
       (iii) a missing trigger
    b) FAMILY SWEEP — mandatory. grep the PATTERN, not the file. fix every
       occurrence in the same commit, list them in the ledger.
    c) INVARIANT BENCH src/modules/<mod>/__tests__/n<NNN>-<slug>.test.js
       locks THE FAMILY, not the instance. reference = Wortlaut / real data,
       NEVER copied from the implementation. measure by STRUCTURE, never by
       character distance — a bench that breaks when you comment the code
       teaches you to stop commenting.
    d) npx eslint <files> > "$SCRATCH/lint.log"   2>&1 ; echo EXIT=$?
    e) npx vitest run     > "$SCRATCH/vitest.log" 2>&1 ; echo EXIT=$?   [bg.exec]
    f) ANY EXIT != 0 -> fix, restart at (d). NEVER deploy on red. READ THE
       EXIT CODE BARE — in a pipe, $? belongs to the last link; a red build
       shipped to production that way once.
    g) npm run deploy     > "$SCRATCH/deploy.log" 2>&1 ; echo EXIT=$?   [bg.exec]
    h) service worker: r.update() IS NOT ENOUGH -> location.reload() ->
       VERIFY the loaded chunk is index-<BUILD>.js. sw.js lies otherwise.
    i) RE-MEASURE on screen: the same sonde, plus the neighbouring sonde
       that passed (screen-level non-regression, not bench-level).
    j) git commit — ONE defect per commit, French WITHOUT accents, ending
       Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
       then git push IMMEDIATELY, same wake — an unpushed commit does not
       exist. NEVER advance to the next unit with commits ahead of origin.
  every new German UI string ships with its 5 translations (fr/en/tr/pl/ro).
  ON CLOSE:
    write(resume) ; append ticks: <iso>|phase|unit|verdict|nNNN?|commit
    git commit + git push — EVERY tick, defect or not (ledgers + capsule
    travel with the code). if code changed this tick, the full chain
    (d)..(i) ran BEFORE closing: lint -> tests -> DEPLOY -> chunk verified
    -> re-measured in prod. commit, push, deploy, re-measure, THEN next —
    automatically, no pause, no question.
    ScheduleWakeup{
      delaySeconds : 90    # normal pace
                   | 1200  # a bg build/deploy is in flight — fallback only,
                           # its completion is the real wake
                   | 1800  # AUTH handshake pending
      prompt : VERBATIM(this block)
      noop   : false if anything changed, true otherwise
      reason : "<phase> <unit> closed -> next" }
  THEN THE NEXT UNIT, ALONE. never close two ticks in one wake. never leave
  one half-written.
}

EVIDENCE { # every tick, in this order
  computer{screenshot} -> read_page (the numbers, verbatim)
  -> read_console_messages{onlyErrors:true} -> read_network_requests (4xx/5xx)
  THE ONLY PASSING VERDICT IS PASS-JOUE: played in the real app, read on the
  screen, cited in numbers. a green bench, a grep, a code read are HINTS —
  never a verdict. unplayable -> WRITTEN RESERVE (why, and what is missing).
  never dressed as PASS.
}

PROOF {
  P1 stored data vs screen diverge -> THE SCREEN WINS.
  P2 the instrument takes the REAL path. a probe that bypasses the lock it
     claims to test proves nothing.
  P3 state is read through the app's own bridge:
       await window.storage.get("state:<key>", true)     # pure, versioned
     NEVER import("/src/...") from the console — it can return a SECOND
     module instance whose writes land in the real team KV.
  P4 "not found" != "absent". if two causes yield the same measurement,
     build the case that separates them — and write "not established"
     rather than an unverified explanation as fact.
  P5 proof is DIFFERENTIAL: flip the condition, measure, flip it back,
     measure again. a single state proves nothing.
  P6 before blaming a rule: WHO can trigger it, from WHICH screen, and on
     WHICH OBJECT did your input actually land? — applies to your own fixes.
  P7 a correct effect proves neither the right function nor the right
     object. the stock can be right and the act wrong.
}

APP_TRAPS { # paid for by n133..n151. re-read before every axis.
  innerText NEVER shows a form value -> read input.value /
    select.selectedIndex, and UNFOLD before counting: wm-card cards,
    collapsed sidebar groups (max-height:0), per-day k2-day panels.
  toasts vanish before they are read -> capture in the SAME evaluation as
    the click. keep evaluations SHORT — long loops die at 30 s.
  window.prompt survives in UnterkunftVertraege.beenden and
    FgVorschlaege.ablehnen -> stub it (window.prompt=()=>null) or the
    button looks dead.
  keys differ across tables: Fahrer by slug, Fuehrerscheine by id ->
    verify THE KEY before judging a lookup.
  a filter is not a state: "!storniert && !fehlgeschlagen" does NOT mean
    "still outside" — returns are separate compensating entries.
  "abgelaufen" != "fehlt": an established fact is refused; a gap in the
    file is SAID — with where to fill it — never condemned.
  react writes: one input event per tick, two synchronous writes collapse;
    onBlur = focusout + .focus(); native setter + input/change events.
  click coordinates are COMPUTED (getBoundingClientRect x factor) and
    VERIFIED: elementFromPoint before, result after. the screenshot canvas
    can be offset from the viewport — setup gestures go through the
    component's own handler; the pointer is kept for the MEASURED gesture.
  scroll to top before every menu click; close the bell before aiming
    behind it; if every click times out at 30 s the tab's input channel is
    dead (scroll and JS still work, which misleads): tabs_create +
    navigate — the session follows, nothing is lost.
}

INVARIANTS {
  I1  never type a credential. see AUTH. no exception exists.
  I2  Disposition accounts are real humans: never reset, disable or delete
      anything of theirs.
  I3  switching a production profile is ANNOUNCED, and the original profile
      is RESTORED at the end of the tick — hand the ground back as found.
  I4  data created by this program is named P-* and listed in the ledger
      for final cleanup.
  I5  deploy without asking. green suite + clean build are the only gate.
      every commit is PUSHED the same wake ; every code change is DEPLOYED
      and re-measured in prod before its tick closes.
  I6  a new German UI string ships with its 5 translations.
  I7  a written lesson protects nothing unless re-read: before each axis,
      re-read the LECON lines of the ledgers.
  I8  no Agent, no Workflow. single thread, unless le propriétaire explicitly
      orders otherwise.
  I9  never report progress and stop. the report IS the ledger line.
  I10 the campaign spec is loaded VERBATIM, unit by unit. paraphrase is
      how requirements get lost.
}

CONTEXT { # "the window is full"
  compaction does NOT kill the session. when it nears — or whenever you
  feel far from BOOT:
    1. CLOSE the current tick, or roll it back cleanly. never half-written.
    2. flush: ledger + resume + git commit. nothing in flight.
    3. CONTINUE ANYWAY. BOOT re-derives everything from the repo —
       forgetting costs nothing.
  WINDOW DEATH (session gone): this very block, pasted into a fresh window,
  IS the relaunch. BOOT reads the capsule and resumes at the exact tick,
  mid-sonde if needed, with zero questions.
  CAPSULE INVARIANT: a fresh window reading ONLY resume + ledgers continues
  without a single question. if that is not true, the capsule is wrong —
  fix it immediately.
}

HALT { exactly three:
  H1 a credential would be required -> AUTH.HANDSHAKE. notify. wait.
  H2 an action would destroy real data with no reversal -> DO NOT do it.
     app's reversible path first; else write RESERVE and continue. no question.
  H3 FSM = DONE -> FINAL, then ScheduleWakeup{stop:true}.
  everything else: DECIDE, fix, keep going.
}

FINAL {
  phase 1, per TEST : verdict, screen evidence, defect id, commit
  phase 2, per axis : sondes played, defects found, family sweeps, tours to sec
  every n<NNN>      : cause family, sweep scope, commit
  what could NOT be played, and why — never dressed as PASS
  every P-* object left in production, for cleanup
  the campaign verdict, per spec:
      APPLICATION VALIDEE
    | APPLICATION NON ENCORE VALIDEE + the exact list of what remains,
      nothing disguised as success
  ScheduleWakeup{stop:true}. the program stops here, and only here.
}
#end
```
