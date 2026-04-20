#!/bin/bash
# Argumentos: $1 = ficheiro de entrada, $2 = ficheiro de saída
# Parâmetros: acede via PARAM_<NOME> (ex: $PARAM_QUALITY)
INPUT="$1"
OUTPUT="$2"
 
echo "A processar: $ORIGINAL_NAME"
 
if [ ! -f "$INPUT" ]; then
  echo "Erro: ficheiro de entrada não encontrado!"
  exit 1
fi
 
# O teu script aqui...
cp "$INPUT" "$OUTPUT"
 
echo "Concluído com sucesso!"
