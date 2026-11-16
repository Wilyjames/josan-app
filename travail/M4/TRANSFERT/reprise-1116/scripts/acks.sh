#!/bin/bash
cd /tmp/claude-0/-home-user-josan-app/650e19a6-a0cb-5dcc-b172-ea896d88bdda/scratchpad/bus || exit 1
export BUS_DIR=$PWD GIT_AUTHOR_NAME=M4 GIT_AUTHOR_EMAIL=m4@bus GIT_COMMITTER_NAME=M4 GIT_COMMITTER_EMAIL=m4@bus
while read -r id; do node outils/bus.mjs ack --moi M4 --id "$id" >/dev/null 2>&1; done < ../acks.txt
echo FINI > ../acks.done
