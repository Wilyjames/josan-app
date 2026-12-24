#!/bin/bash
curl -s --noproxy '*' -m ${2:-60} --data-binary @- http://127.0.0.1:${1:-4711}/
