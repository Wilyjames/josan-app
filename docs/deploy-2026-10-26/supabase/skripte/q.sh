#!/bin/bash
# usage: q.sh <ref> <sqlfile>
ref=$1; f=$2
jq -Rs '{query: .}' < "$f" | curl -sS -X POST "https://api.supabase.com/v1/projects/$ref/database/query" -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" --data-binary @-
