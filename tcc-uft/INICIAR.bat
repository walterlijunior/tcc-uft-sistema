@echo off
chcp 65001 >nul
title Sistema TCC UFT
color 0B

cd /d "%~dp0"
cls
echo.
echo  ============================================
echo    SISTEMA TCC UFT - Plataforma Academica
echo  ============================================
echo.

REM Verifica se Python esta instalado (preferencia 1)
where python >nul 2>nul
if %errorlevel%==0 (
  set PYCMD=python
  goto :servir
)

where py >nul 2>nul
if %errorlevel%==0 (
  set PYCMD=py
  goto :servir
)

where python3 >nul 2>nul
if %errorlevel%==0 (
  set PYCMD=python3
  goto :servir
)

REM Python nao encontrado - tenta abrir direto (pode dar problema em alguns navegadores)
echo  Python nao foi encontrado. Tentando abrir direto no navegador...
echo.
echo  Se o sistema nao carregar (ficar apenas com o spinner girando),
echo  instale o Python em https://www.python.org/downloads/
echo  e marque a opcao "Add Python to PATH" durante a instalacao.
echo.
start "" "%~dp0index.html"
timeout /t 5 >nul
exit /b

:servir
echo  Iniciando servidor local com %PYCMD%...
echo  Endereco: http://localhost:8765
echo.
echo  ========================================
echo   IMPORTANTE: NAO FECHE ESTA JANELA!
echo   Ela mantem o sistema rodando.
echo   Quando terminar, feche normalmente.
echo  ========================================
echo.

REM Abre o navegador apos 2 segundos
start "" /B cmd /c "timeout /t 2 >nul && start http://localhost:8765"

REM Sobe o servidor (bloqueia o terminal ate o usuario fechar)
%PYCMD% -m http.server 8765
