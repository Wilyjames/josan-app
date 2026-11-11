#!/bin/bash
t=$(( $(date +%s) + ${1:-280} )); until [ $(date +%s) -ge $t ]; do sleep 20; done; date -u +%H:%M:%S
