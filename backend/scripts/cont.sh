#!/bin/bash
INPUT="$1"
OUTPUT="$2"

echo "A processar: $INPUT"
if [ ! -f "$INPUT" ]; then echo "Erro: ficheiro de entrada não encontrado!"; exit 1; fi

PALAVRAS=$(wc -w < "$INPUT")
LINHAS=$(wc -l < "$INPUT")
CHARS=$(wc -c < "$INPUT")

{
  echo "Palavras: $PALAVRAS"
  echo "Linhas: $LINHAS"
  echo "Caracteres: $CHARS"
  echo ""
  cat "$INPUT"
} > "$OUTPUT"

echo "Concluído com sucesso!"

