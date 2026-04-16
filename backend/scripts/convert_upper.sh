#!/bin/bash
# $1 = input, $2 = output

INPUT="$1"
OUTPUT=""





echo "🔄 A processar ficheiro: $INPUT"

# Verifica se existe
if [ ! -f "$INPUT" ]; then
  echo "❌ Erro: ficheiro de entrada não encontrado!"
  exit 1
fi

echo "📥 Conteúdo original:"
cat "$INPUT"

# Converter para maiúsculas
cat "$INPUT" | tr '[:lower:]' '[:upper:]' > "$OUTPUT"

echo "📤 Conteúdo convertido:"
cat "$OUTPUT"



echo "✅ Concluído! Ficheiro guardado em: $OUTPUT"