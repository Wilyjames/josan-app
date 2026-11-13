#!/bin/sh
# Mutants du lot B2-r : chacun doit rendre son banc ROUGE (EXIT=1), puis la source est restaurée.
cd "$(git rev-parse --show-toplevel)" || exit 2
D=src/modules/maTeamB2; rc=0
lauf() { node node_modules/vitest/vitest.mjs run "$D/__tests__/$1" >/tmp/mut.log 2>&1; echo $?; }
mut() { # nom fichier sed banc
  cp "$2" /tmp/mut.bak; sed -i "$3" "$2"
  if cmp -s "$2" /tmp/mut.bak; then echo "MUTANT $1 : sed sans effet"; rc=1; else
    r=$(lauf "$4"); cp /tmp/mut.bak "$2"; echo "MUTANT $1 : EXIT=$r (attendu 1)"; [ "$r" = 1 ] || rc=1; fi; }
mut wache-ladeGruppe $D/useMaGruppe.js 's/if (nurLesen || !gruppeId) return null;/if (!gruppeId) return null;/' team-b2-wache-nurlesen.test.jsx
mut wache-montage $D/MaTeamUnterSchirm.jsx 's/if (art === "gruppe" \&\& nurLesen) return <NichtInAnsicht onZurueck={onZurueck} \/>;//' team-b2-wache-nurlesen.test.jsx
mut palette-lesen $D/useMaGruppe.js 's/if (palette \&\& import.meta.env.DEV) return/if (false) return/' team-b2-wache-nurlesen.test.jsx
mut sakra-wache $D/MaTeamUnterSchirm.jsx 's/if (art === "sakra" \&\& nurLesen) return <NichtInAnsicht[^;]*;//' team-b2-wache-nurlesen.test.jsx
mut brett-bouton $D/TeamBrett.jsx 's/k.knopf \&\& !nurLesen/k.knopf/' team-b2-wache-nurlesen.test.jsx
mut px $D/team-b2.css 's/gap:var(--sp-1)/gap:5px/' team-b2-palette-rein.test.js
mut hex $D/team-b2.css 's/color:var(--tx-muted);font-size/color:#5F656F;font-size/' team-b2-palette-rein.test.js
mut feuille $D/MaTeamUnterSchirm.jsx 's/import "\.\/team-b2\.css";.*/import ".\/team.html";/' team-b2-palette-rein.test.js
mut stil $D/TeamGruppe.jsx 's/className="mx-btn line mx-b2-gefahr"/className="mx-btn line" style={{ color: "red" }}/' team-b2-palette-rein.test.js
exit $rc
