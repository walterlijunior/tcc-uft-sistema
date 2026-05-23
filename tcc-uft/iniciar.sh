#!/usr/bin/env bash
# Sistema TCC UFT — Plataforma Acadêmica

cd "$(dirname "$0")"
clear

echo ""
echo "  ============================================"
echo "    SISTEMA TCC UFT - Plataforma Acadêmica"
echo "  ============================================"
echo ""

# Detecta Python
if command -v python3 >/dev/null 2>&1; then
  PYCMD=python3
elif command -v python >/dev/null 2>&1; then
  PYCMD=python
else
  echo "  Python não foi encontrado. Tentando abrir direto..."
  if [[ "$OSTYPE" == "darwin"* ]]; then open index.html
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open index.html
  fi
  read -p "  Pressione Enter para fechar..." _
  exit 0
fi

echo "  Iniciando servidor local com $PYCMD..."
echo "  Endereço: http://localhost:8765"
echo ""
echo "  ========================================"
echo "   IMPORTANTE: NÃO FECHE ESTA JANELA!"
echo "   Ela mantém o sistema rodando."
echo "   Para parar, pressione Ctrl+C."
echo "  ========================================"
echo ""

# Abre o navegador após 2 segundos
(
  sleep 2
  if [[ "$OSTYPE" == "darwin"* ]]; then
    open "http://localhost:8765"
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:8765"
  fi
) &

# Inicia o servidor (bloqueia até Ctrl+C)
$PYCMD -m http.server 8765
