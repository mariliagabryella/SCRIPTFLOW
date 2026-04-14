#!/bin/bash
# Este script apenas escreve o tipo de ficheiro num log
echo "Informação do ficheiro processado:" > "$2"
file "$1" >> "$2"
echo "Data de processamento: $(date)" >> "$2"