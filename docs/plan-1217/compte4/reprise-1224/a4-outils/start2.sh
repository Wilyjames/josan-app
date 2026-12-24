# port dist karte
cd /tmp/claude-0/s/394410623593/scratchpad/rec; B=/tmp/claude-0/s/394410623593/scratchpad; TZ=Europe/Berlin BANK_TMP=$B/bank node offen.mjs --arbre $B/w-neu1224 --dist $B/bank/$2 --karte $B/werk/$3 --port $1 > srv-$1.txt 2>&1 & echo $! > srv-$1.pid
