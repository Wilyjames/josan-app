#!/bin/bash
# r.sh name  (code sur stdin)
. /tmp/claude-0/s/411315273691/scratchpad/env.sh; n=$1; rm -f $S/cmd/$n.out; cat > $S/cmd/$n.tmp; mv $S/cmd/$n.tmp $S/cmd/$n.js; for i in $(seq 1 ${2:-280}); do [ -f $S/cmd/$n.out ] && break; sleep 0.5; done; cat $S/cmd/$n.out | cut -c1-${3:-1500}
