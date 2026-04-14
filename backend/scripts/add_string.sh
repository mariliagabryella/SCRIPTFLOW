#!/bin/bash
# $1 = Input (O que enviaste) | $2 = Output (O que vais descarregar)

MINHA_VARIAVEL="ESTOU DENTRO"

echo "A processar o ficheiro: $1"
echo "Estado: $MINHA_VARIAVEL"

# Escrever várias linhas no resultado final
echo "--- RESULTADO DO SCRIPT ---" > "$2"
echo "Data: $(date)" >> "$2"
echo "Mensagem: $MINHA_VARIAVEL" >> "$2"
echo "Conteúdo original em baixo:" >> "$2"
cat "$1" >> "$2"

echo "Concluído com sucesso!"
