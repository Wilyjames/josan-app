#!/bin/bash
S=/tmp/claude-0/s/090514444666/scratchpad; JOBS=$S/${J:-jobs114} timeout 175 $S/job.sh $1 < <(cat $S/hilf.js $S/$1.js)
