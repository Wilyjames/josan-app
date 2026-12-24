source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
DROLE=chefin timeout 900 node st-rundgang.mjs /tmp/claude-0/s/431028195639/scratchpad/prod/h99/rund-1440 1440 900 > /tmp/claude-0/s/431028195639/scratchpad/prod/h99/rund-1440.txt 2>&1
DROLE=chefin timeout 900 node st-rundgang.mjs /tmp/claude-0/s/431028195639/scratchpad/prod/h99/rund-360 360 780 > /tmp/claude-0/s/431028195639/scratchpad/prod/h99/rund-360.txt 2>&1
echo FERTIG >> /tmp/claude-0/s/431028195639/scratchpad/prod/h99/rund-360.txt
