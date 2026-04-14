#!/bin/bash
# $1 = input, $2 = output
cat "$1" | tr '[:lower:]' '[:upper:]' > "$2"