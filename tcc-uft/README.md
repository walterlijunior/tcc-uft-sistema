# Sistema TCC UFT — Plataforma Acadêmica Inteligente

Sistema web local para criação, padronização e apresentação de trabalhos acadêmicos conforme as normas ABNT e o Manual de Normalização da Universidade Federal do Tocantins (UFT).

Foco em **TCCs**, **projetos de extensão** e **projetos de consultoria empresarial** do curso de Ciências Contábeis.

---

## Como executar (passo a passo)

### Windows

1. Descompacte o arquivo `tcc-uft.zip` em qualquer pasta do computador
2. Entre na pasta `tcc-uft`
3. Dê **duplo clique** em `INICIAR.bat`
4. Uma janela preta abrirá com o servidor — **NÃO FECHE ESSA JANELA**
5. O navegador abrirá automaticamente em `http://localhost:8765`
6. Pronto, use o sistema. Quando terminar, feche a janela preta.

**Importante:** O sistema precisa do Python instalado (vem por padrão no Windows 10/11 ou pode ser baixado em https://www.python.org/downloads — durante a instalação, marque "Add Python to PATH").

### Mac / Linux

1. Descompacte o `tcc-uft.zip`
2. Abra o Terminal nessa pasta
3. Execute: `./iniciar.sh`
4. O navegador abre automaticamente. **Deixe o terminal aberto** enquanto usar o sistema.
5. Para parar: pressione `Ctrl+C` no terminal.

---

## Por que o sistema precisa de um servidor local?

Navegadores modernos bloqueiam várias funcionalidades quando você abre um arquivo HTML diretamente (`file://`):
- IndexedDB (onde os trabalhos são salvos)
- Carregamento de módulos JavaScript
- Acesso a outros arquivos da pasta

Um servidor local resolve isso. O `INICIAR.bat` faz tudo automaticamente — você não precisa saber o que é um servidor.

**Importante:** o servidor roda **só na sua máquina**. Ninguém da internet acessa nada. Seus trabalhos ficam só no seu computador.

---

## Onde meus trabalhos ficam salvos?

No próprio navegador (IndexedDB), associados ao endereço `http://localhost:8765`. Os arquivos exportados (DOCX, PDF, ODT) vão para sua pasta de Downloads.

**Importante para backup:** vá em `Exportar → Backup completo` e baixe o arquivo `.json`. Guarde-o em outro lugar (Drive, pendrive, e-mail). Se você reinstalar o navegador ou trocar de máquina, é o JSON que permite restaurar.

---

## O que o sistema faz

### Estrutura automática conforme UFT
- Capa (com logo da instituição), folha de rosto, ficha catalográfica
- Resumo, abstract, sumário e listas de ilustrações geradas automaticamente
- Numeração progressiva (1, 1.1, 1.1.1...) em qualquer profundidade
- Margens 3-2-2-3cm, Times/Arial 12, espaçamento 1,5, recuo 1,25cm
- Notas de rodapé e referências cruzadas entre seções
- **Paginação ABNT correta** — a contagem começa na folha de rosto,
  mas o número só aparece a partir da Introdução, no canto superior
  direito. Adicione páginas e re-exporte: tudo se renumera sozinho.

### Três modelos prontos
1. **TCC de Graduação UFT** — estrutura clássica
2. **Projeto de Consultoria — Ciências Contábeis** — Diagnóstico, SWOT, Plano de Ação, Cronograma
3. **Projeto de Extensão** — apresentação, justificativa, atividades, cronograma

### Editor visual integrado
Nove tipos de elementos visuais, cada um com cores customizáveis:
SWOT, gráfico de barras, gráfico de pizza, gráfico de linha, tabela,
cronograma, organograma, fluxograma — e **imagem** (suba um gráfico
pronto feito no Excel/Canva, ou foto de um desenho). Depois você
escolhe na aba "Estrutura" em que ponto exato cada elemento aparece.

Cada elemento pode ser marcado para **exibição em página Paisagem
(horizontal)** — ideal para tabelas largas e organogramas grandes.
O sistema cria a página deitada com as margens no lugar certo, sem
você mexer em quebras de seção.

### Exportação completa
- **DOCX** — abre no Word/LibreOffice
- **PDF** — versão final para entrega
- **ODT** (`.fodt`) — formato aberto, abre no LibreOffice

Os gráficos (barras, pizza, linha, SWOT, fluxograma, organograma) são
convertidos automaticamente em imagem na exportação DOCX e PDF, saindo
idênticos ao que você vê na pré-visualização. Tabelas e cronogramas
saem como tabelas nativas editáveis.

### Modo apresentação
Painéis dashboard com SWOT, indicadores e cronograma — ideal para defesa de TCC.

### Citações e referências (NBR 10520:2023 e NBR 6023:2018)
8 tipos de referência: livro, artigo, site, lei, TCC, dissertação,
tese, capítulo. Formatação ABNT aplicada, ordenação alfabética.

Segue a **NBR 10520:2023**: autores pessoa física aparecem em Title
Case nas citações (ex: "Silva, 2020"), e autores institucionais ou
governamentais continuam em CAIXA ALTA (ex: "IBGE, 2021"). Basta
marcar o tipo de autoria ao cadastrar a referência.

---

## Estrutura de arquivos

```
tcc-uft/
├── INICIAR.bat             # Lançador Windows (clique duplo)
├── iniciar.sh              # Lançador Mac/Linux
├── README.md
├── index.html              # Entry point (não abrir direto)
│
├── vendor/                 # Bibliotecas locais (offline 100%)
│   ├── react.js
│   ├── react-dom.js
│   ├── htm.js
│   ├── docx.js
│   ├── jspdf.js
│   ├── html2canvas.js
│   └── utilities.css       # CSS próprio (sem Tailwind)
│
├── src/                    # Código modular
│   ├── storage.js          # IndexedDB
│   ├── templates.js        # Templates UFT
│   ├── abnt.js             # Regras ABNT
│   ├── state.js            # Estado da aplicação
│   ├── visual-editor.js    # Editores visuais
│   ├── exports.js          # DOCX/PDF/ODT
│   ├── components.js       # Componentes React
│   └── app.js              # Raiz
│
├── assets/
│   └── uft-logo.svg
│
└── electron/               # Opcional - empacotar como desktop
    ├── main.js
    └── package.json
```

### Como o sistema funciona
- **Sem build step** — JS puro carregado via `<script>`. Edite e atualize a página.
- **Bibliotecas locais** em `vendor/` — funciona 100% offline.
- **Namespace único** `window.TCC.*` (storage, templates, abnt, state, visual, exports, imports, components).
- **Estado central** — reducer único cuida do projeto inteiro; auto-save após 800ms.
- **Persistência local** — IndexedDB armazena projetos completos.

---

## Problemas comuns

**O sistema fica em "Carregando..." e não sai disso**
- Confirme que está usando o `INICIAR.bat` (não abrindo o `index.html` direto)
- Aperte F12 no navegador para abrir o console — mensagens de erro aparecem ali
- Tente Chrome ou Edge atualizados

**A janela preta do servidor fecha sozinha**
- Python não está instalado. Baixe em https://www.python.org/downloads e marque "Add Python to PATH"

**Mensagem "porta 8765 em uso"**
- Outro programa está usando essa porta. Edite o `INICIAR.bat` e mude `8765` para outro número (ex: 8766, 9000)

**Quero usar em outro computador**
- Copie a pasta `tcc-uft` inteira para o outro computador. Mas os projetos salvos ficam no navegador do computador original — exporte o backup JSON antes (em `Exportar → Backup completo`) e restaure no outro.

---

## Versão Desktop (Electron - opcional)

Para gerar instaladores nativos (.exe, .dmg, .deb):

```bash
# Pré-requisito: Node.js em https://nodejs.org
cd electron
npm install
npm start                # Testar
npm run build-win        # Gerar instalador Windows
npm run build-mac        # Gerar DMG Mac
npm run build-linux      # Gerar AppImage/deb Linux
```

---

## Manutenção e extensão

### Adicionar um novo template
Em `src/templates.js`, copie um existente e ajuste. Adicione no array `todos`.

### Adicionar um novo elemento visual
1. Crie um componente em `src/visual-editor.js`
2. Adicione o renderizador em `VisualPreview`
3. Inclua no array `tiposDisponiveis`

### Adicionar um novo tipo de referência
Edite `formatarReferencia` em `src/abnt.js` adicionando um `case` no switch.

---

## Normas ABNT aplicadas

- NBR 14724:2011 (estrutura)
- NBR 6023:2018 (referências)
- NBR 10520:2023 (citações — versão atualizada)
- NBR 6027:2012 (sumário)
- NBR 6024:2012 (numeração progressiva)
- NBR 6028:2003 (resumo)
- Manual de Normalização para Elaboração de Trabalhos Acadêmico-Científicos da UFT, 2ª edição, 2022

## Bibliotecas de terceiros

Todas open source, embutidas localmente em `vendor/` (funciona 100% offline):
- React 18 (interface)
- htm (template literals)
- docx.js (geração Word)
- jsPDF (geração PDF)
- html2canvas (captura visual)
