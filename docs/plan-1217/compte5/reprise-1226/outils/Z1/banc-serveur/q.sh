#!/bin/bash
psql -h 127.0.0.1 -p 5499 -U postgres -d ${DB:-monde} -X -q "$@"
