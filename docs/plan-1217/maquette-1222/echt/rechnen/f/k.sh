#!/bin/bash
curl -sS --max-time ${T:-55} -X POST --data-binary "$1" http://127.0.0.1:8897/ | cut -c1-${2:-3000}; echo
