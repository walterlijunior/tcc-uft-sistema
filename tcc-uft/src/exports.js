// ============================================================
// exports.js — Exportação para DOCX, PDF e ODT
// ------------------------------------------------------------
// Toda a exportação acontece no navegador (client-side).
// Mantém a formatação ABNT/UFT automaticamente.
// ============================================================

(function() {

  // ============================================================
  // EXPORTAÇÃO DOCX (via biblioteca docx.js)
  // ============================================================
  async function exportarDOCX(projeto) {
    const docxLib = window.docx;
    if (!docxLib) throw new Error('Biblioteca docx não carregada');

    const {
      Document, Packer, Paragraph, TextRun, HeadingLevel,
      AlignmentType, PageNumber, Header, Footer, PageOrientation,
      TabStopType, TabStopPosition, LevelFormat, ImageRun
    } = docxLib;

    // Pré-rasteriza os gráficos SVG para PNG (saem idênticos no Word)
    const rasterizados = await window.TCC.visual.rasterizarVisuais(projeto);

    const fonteAbnt = projeto.config.fonte || 'Times New Roman';
    const tamFonte = (projeto.config.tamanhoFonte || 12) * 2; // half-points
    const tamFontePequena = 10 * 2;

    // Índice de marcadores (notas, visuais)
    const indice = window.TCC.abnt.indexarMarcadores(projeto);
    const flat = window.TCC.abnt.achatar(projeto.secoes || []);

    function p(texto, opts = {}) {
      return new Paragraph({
        children: [new TextRun({
          text: texto || '',
          font: fonteAbnt,
          size: opts.tamanho || tamFonte,
          bold: opts.bold,
          italics: opts.italic,
          allCaps: opts.upper
        })],
        alignment: opts.align || AlignmentType.JUSTIFIED,
        spacing: { line: opts.line || 360, before: opts.before || 0, after: opts.after || 0 },
        indent: opts.indent ? { firstLine: 720 } : undefined // 1.25cm ≈ 720 dxa
      });
    }

    function pVazio(quantidade = 1) {
      return Array.from({ length: quantidade }, () => new Paragraph({
        children: [new TextRun({ text: '', font: fonteAbnt, size: tamFonte })],
        spacing: { line: 360 }
      }));
    }

    // Converte data URL em Uint8Array para ImageRun
    function dataUrlParaBytes(dataUrl) {
      try {
        const base64 = dataUrl.split(',')[1];
        const bin = atob(base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes;
      } catch (e) { return null; }
    }

    function tipoImagem(dataUrl) {
      if (/^data:image\/png/i.test(dataUrl)) return 'png';
      if (/^data:image\/jpe?g/i.test(dataUrl)) return 'jpg';
      if (/^data:image\/gif/i.test(dataUrl)) return 'gif';
      return 'png';
    }

    function paragrafoImagem(dataUrl, larguraMax) {
      const bytes = dataUrlParaBytes(dataUrl);
      if (!bytes) return p('[Imagem inválida]', { align: AlignmentType.CENTER });
      const largura = larguraMax || 400;
      return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [new ImageRun({
          data: bytes,
          type: tipoImagem(dataUrl),
          transformation: { width: largura, height: Math.round(largura * 0.62) }
        })]
      });
    }

    // ---------- CAPA ----------
    const capa = [];
    if (projeto.config && projeto.config.mostrarLogoNaCapa !== false && projeto.metadata.logo) {
      capa.push(paragrafoImagem(projeto.metadata.logo, 110));
      capa.push(...pVazio(1));
    }
    capa.push(p(projeto.metadata.universidade || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    if (projeto.metadata.campus) capa.push(p(projeto.metadata.campus, { align: AlignmentType.CENTER, bold: true, upper: true }));
    if (projeto.metadata.curso) capa.push(p(projeto.metadata.curso, { align: AlignmentType.CENTER, bold: true, upper: true }));
    capa.push(...pVazio(8));
    (projeto.metadata.autores || []).forEach(a => {
      capa.push(p(a.nome || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    });
    capa.push(...pVazio(10));
    capa.push(p(projeto.metadata.titulo || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    if (projeto.metadata.subtitulo) capa.push(p(projeto.metadata.subtitulo, { align: AlignmentType.CENTER, bold: true }));
    capa.push(...pVazio(14));
    capa.push(p(projeto.metadata.cidade || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    capa.push(p(String(projeto.metadata.ano || ''), { align: AlignmentType.CENTER, bold: true }));

    // ---------- FOLHA DE ROSTO ----------
    const folhaRosto = [];
    (projeto.metadata.autores || []).forEach(a => {
      folhaRosto.push(p(a.nome || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    });
    folhaRosto.push(...pVazio(10));
    folhaRosto.push(p(projeto.metadata.titulo || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    if (projeto.metadata.subtitulo) folhaRosto.push(p(projeto.metadata.subtitulo, { align: AlignmentType.CENTER, bold: true }));
    folhaRosto.push(...pVazio(4));
    // Bloco com natureza do trabalho (recuo 8cm)
    folhaRosto.push(new Paragraph({
      children: [new TextRun({ text: projeto.metadata.naturezaTrabalho || '', font: fonteAbnt, size: tamFontePequena })],
      indent: { left: 4536 }, // ~8cm em dxa
      spacing: { line: 240 },
      alignment: AlignmentType.JUSTIFIED
    }));
    folhaRosto.push(...pVazio(1));
    if (projeto.metadata.orientador.nome) {
      folhaRosto.push(new Paragraph({
        children: [new TextRun({ text: `Orientador (a): ${projeto.metadata.orientador.titulacao} ${projeto.metadata.orientador.nome}`, font: fonteAbnt, size: tamFontePequena })],
        indent: { left: 4536 },
        spacing: { line: 240 }
      }));
    }
    if (projeto.metadata.coorientador.nome) {
      folhaRosto.push(new Paragraph({
        children: [new TextRun({ text: `Coorientador (a): ${projeto.metadata.coorientador.titulacao} ${projeto.metadata.coorientador.nome}`, font: fonteAbnt, size: tamFontePequena })],
        indent: { left: 4536 },
        spacing: { line: 240 }
      }));
    }
    folhaRosto.push(...pVazio(10));
    folhaRosto.push(p(projeto.metadata.cidade || '', { align: AlignmentType.CENTER, bold: true, upper: true }));
    folhaRosto.push(p(String(projeto.metadata.ano || ''), { align: AlignmentType.CENTER, bold: true }));

    // ---------- FICHA CATALOGRÁFICA (verso da folha de rosto) ----------
    const ficha = [];
    const fc = (projeto.elementosPreTextuais && projeto.elementosPreTextuais.fichaCatalografica) || {};
    if (fc.imagem || (fc.texto && fc.texto.trim())) {
      // a ficha fica na metade inferior da página, conforme NBR 14724
      ficha.push(...pVazio(16));
      if (fc.imagem) {
        ficha.push(paragrafoImagem(fc.imagem, 300));
      } else {
        // texto da ficha em moldura simples, espaçamento simples, fonte 10
        fc.texto.split(/\n/).forEach(linha => {
          ficha.push(new Paragraph({
            children: [new TextRun({ text: linha, font: fonteAbnt, size: tamFontePequena })],
            alignment: AlignmentType.LEFT,
            spacing: { line: 240 },
            indent: { left: 2268 } // recuo para centralizar visualmente o bloco
          }));
        });
      }
    }

    // ---------- RESUMO ----------
    const resumo = [];
    resumo.push(p('RESUMO', { align: AlignmentType.CENTER, bold: true, after: 360 }));
    const textoResumo = projeto.elementosPreTextuais.resumo.texto || '';
    textoResumo.split(/\n\n+/).forEach(par => {
      if (par.trim()) resumo.push(p(par.trim(), { line: 240 })); // espaçamento simples
    });
    if (projeto.elementosPreTextuais.resumo.palavrasChave && projeto.elementosPreTextuais.resumo.palavrasChave.length) {
      resumo.push(...pVazio(1));
      resumo.push(p(`Palavras-chave: ${projeto.elementosPreTextuais.resumo.palavrasChave.join('; ')}.`, { line: 240 }));
    }

    // ---------- ABSTRACT ----------
    const abstract = [];
    abstract.push(p('ABSTRACT', { align: AlignmentType.CENTER, bold: true, after: 360 }));
    const textoAbstract = projeto.elementosPreTextuais.abstract.texto || '';
    textoAbstract.split(/\n\n+/).forEach(par => {
      if (par.trim()) abstract.push(p(par.trim(), { line: 240, italic: true }));
    });
    if (projeto.elementosPreTextuais.abstract.keywords && projeto.elementosPreTextuais.abstract.keywords.length) {
      abstract.push(...pVazio(1));
      abstract.push(p(`Keywords: ${projeto.elementosPreTextuais.abstract.keywords.join('; ')}.`, { line: 240, italic: true }));
    }

    // ---------- SUMÁRIO ----------
    const sumario = [p('SUMÁRIO', { align: AlignmentType.CENTER, bold: true, after: 360 })];
    const itens = window.TCC.abnt.gerarSumario(projeto.secoes);
    itens.forEach(item => {
      const nivelEspaco = '  '.repeat(Math.max(0, item.nivel - 1));
      sumario.push(new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX, leader: 'dot' }],
        children: [
          new TextRun({
            text: `${nivelEspaco}${item.numero} ${item.titulo}`,
            font: fonteAbnt,
            size: tamFonte,
            bold: item.nivel === 1
          }),
          new TextRun({ text: '\t', font: fonteAbnt, size: tamFonte }),
          new TextRun({ text: String(item.pagina), font: fonteAbnt, size: tamFonte })
        ],
        spacing: { line: 360 }
      }));
    });

    // ---------- LISTAS DE ILUSTRAÇÕES ----------
    const listas = [];
    const gerarListas = !projeto.elementosPreTextuais || projeto.elementosPreTextuais.gerarListaIlustracoes !== false;
    if (gerarListas) {
      const grupos = window.TCC.abnt.gerarListasIlustracoes(projeto);
      const ordemRotulos = ['Figura', 'Quadro', 'Gráfico', 'Tabela'];
      ordemRotulos.forEach(rot => {
        const itensG = grupos[rot];
        if (itensG && itensG.length > 0) {
          const plural = rot === 'Figura' ? 'FIGURAS' : rot === 'Quadro' ? 'QUADROS' : rot === 'Gráfico' ? 'GRÁFICOS' : 'TABELAS';
          listas.push(p(`LISTA DE ${plural}`, { align: AlignmentType.CENTER, bold: true, after: 360 }));
          itensG.forEach(item => {
            listas.push(new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX, leader: 'dot' }],
              children: [
                new TextRun({ text: `${item.rotulo} ${item.numero} — ${item.titulo}`, font: fonteAbnt, size: tamFonte }),
                new TextRun({ text: '\t', font: fonteAbnt, size: tamFonte }),
                new TextRun({ text: '', font: fonteAbnt, size: tamFonte })
              ],
              spacing: { line: 360 }
            }));
          });
          listas.push(...pVazio(1));
        }
      });
    }

    // ---------- ELEMENTOS TEXTUAIS ----------
    const textuais = [];

    // Renderiza uma tabela DOCX a partir de dados de visual tabela/cronograma
    function tabelaDocx(cabecalho, linhas) {
      const { Table, TableRow, TableCell, WidthType, BorderStyle } = docxLib;
      const borda = { style: BorderStyle.SINGLE, size: 2, color: '666666' };
      const bordas = { top: borda, bottom: borda, left: borda, right: borda };
      function celula(texto, isHeader) {
        return new TableCell({
          borders: bordas,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 240 },
            children: [new TextRun({ text: String(texto || ''), font: fonteAbnt, size: tamFontePequena, bold: !!isHeader })]
          })]
        });
      }
      const rows = [];
      rows.push(new TableRow({ children: cabecalho.map(c => celula(c, true)) }));
      linhas.forEach(linha => {
        rows.push(new TableRow({ children: linha.map(c => celula(c, false)) }));
      });
      return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
    }

    // Emite um elemento visual no DOCX
    function emitirVisual(visual) {
      const info = indice.visuais[visual.id];
      const rotulo = (info && info.rotulo) || visual.rotuloABNT || 'Figura';
      const num = info ? info.numero : '';
      const blocos = [];
      // legenda no topo
      blocos.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 60 },
        children: [new TextRun({ text: `${rotulo}${num !== '' ? ' ' + num : ''} — ${visual.titulo || ''}`, font: fonteAbnt, size: tamFontePequena })]
      }));

      const d = visual.dados || {};
      const raster = rasterizados[visual.id];
      if (visual.tipo === 'imagem' && d.src) {
        blocos.push(paragrafoImagem(d.src, Math.round(((d.largura || 80) / 100) * 440)));
      } else if (raster) {
        // gráfico/SWOT/fluxograma/organograma rasterizado como PNG — sai idêntico
        const largura = 440;
        const altura = Math.round(largura * (raster.altura / raster.largura));
        const bytes = dataUrlParaBytes(raster.dataUrl);
        if (bytes) {
          blocos.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 60 },
            children: [new ImageRun({ data: bytes, type: 'png', transformation: { width: largura, height: altura } })]
          }));
        }
      } else if (visual.tipo === 'tabela') {
        blocos.push(tabelaDocx(d.cabecalho || [], d.linhas || []));
      } else if (visual.tipo === 'cronograma') {
        const linhas = (d.linhas || []).map(l => [l.atividade, ...l.marcacoes.map(mk => mk ? '■' : '')]);
        blocos.push(tabelaDocx(d.cabecalho || [], linhas));
      } else {
        blocos.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { line: 240 },
          children: [new TextRun({ text: `[${rotulo} ${num}: ${visual.titulo}]`, font: fonteAbnt, size: tamFontePequena, italics: true })]
        }));
      }

      // fonte na base
      blocos.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 240 },
        children: [new TextRun({ text: `Fonte: ${visual.fonte || 'Elaborado pelos autores.'}`, font: fonteAbnt, size: tamFontePequena })]
      }));
      return blocos;
    }

    // Cria runs (texto + sobrescrito de nota) a partir de um parágrafo com marcadores
    function runsDeParagrafo(texto) {
      const segmentos = window.TCC.abnt.segmentarConteudo(texto);
      const runs = [];
      segmentos.forEach(seg => {
        if (seg.tipo === 'texto') {
          runs.push(new TextRun({ text: seg.valor, font: fonteAbnt, size: tamFonte }));
        } else if (seg.tipo === 'nota') {
          const num = indice.notas[seg.id];
          if (num) runs.push(new TextRun({ text: String(num), font: fonteAbnt, size: tamFonte, superScript: true }));
        } else if (seg.tipo === 'ref') {
          const alvo = flat.find(s => s.id === seg.id);
          runs.push(new TextRun({ text: alvo ? `seção ${alvo.numero}` : 'seção', font: fonteAbnt, size: tamFonte }));
        }
      });
      return runs.length ? runs : [new TextRun({ text: '', font: fonteAbnt, size: tamFonte })];
    }

    function emitirSecao(sec) {
      const isNivel1 = sec.nivel === 1;
      textuais.push(new Paragraph({
        children: [new TextRun({
          text: `${sec.numero} ${sec.titulo}`,
          font: fonteAbnt,
          size: tamFonte,
          bold: isNivel1 || sec.nivel === 2,
          allCaps: isNivel1
        })],
        alignment: AlignmentType.LEFT,
        spacing: { before: isNivel1 ? 480 : 240, after: 240, line: 360 },
        pageBreakBefore: isNivel1
      }));

      // separa conteúdo por marcadores de visual
      const conteudo = sec.conteudo || '';
      const segmentos = window.TCC.abnt.segmentarConteudo(conteudo);
      let textoAcum = '';
      function despejar() {
        if (!textoAcum.trim()) { textoAcum = ''; return; }
        textoAcum.split(/\n\n+/).forEach(par => {
          if (par.trim()) {
            textuais.push(new Paragraph({
              children: runsDeParagrafo(par.trim()),
              alignment: AlignmentType.JUSTIFIED,
              spacing: { line: 360, after: 0 },
              indent: { firstLine: 720 }
            }));
          }
        });
        textoAcum = '';
      }
      segmentos.forEach(seg => {
        if (seg.tipo === 'visual') {
          despejar();
          const v = (projeto.visuais || []).find(x => x.id === seg.id);
          if (v) {
            if (v.orientacao === 'paisagem') {
              // marca uma quebra de seção paisagem: o bloco vira seção DOCX própria
              textuais.push({ __paisagem: true, visual: v });
            } else {
              emitirVisual(v).forEach(b => textuais.push(b));
            }
          }
        } else if (seg.tipo === 'texto') {
          textoAcum += seg.valor;
        } else if (seg.tipo === 'nota') {
          textoAcum += `[[nota:${seg.id}]]`;
        } else if (seg.tipo === 'ref') {
          textoAcum += `[[ref:${seg.id}]]`;
        }
      });
      despejar();

      // notas de rodapé desta seção (apenas as do nível atual; filhas tratadas recursivamente)
      const regex = /\[\[nota:([^\]]+)\]\]/g;
      let mm;
      const notasUsadas = [];
      while ((mm = regex.exec(conteudo)) !== null) {
        const nota = (sec.notas || []).find(n => n.id === mm[1]);
        if (nota && indice.notas[mm[1]]) notasUsadas.push({ numero: indice.notas[mm[1]], texto: nota.texto });
      }
      if (notasUsadas.length) {
        textuais.push(new Paragraph({
          border: { top: { style: docxLib.BorderStyle.SINGLE, size: 4, color: '000000' } },
          spacing: { before: 240, after: 60 },
          children: [new TextRun({ text: '', size: 2 })]
        }));
        notasUsadas.forEach(n => {
          textuais.push(new Paragraph({
            spacing: { line: 240 },
            children: [
              new TextRun({ text: String(n.numero), font: fonteAbnt, size: tamFontePequena, superScript: true }),
              new TextRun({ text: ' ' + (n.texto || ''), font: fonteAbnt, size: tamFontePequena })
            ]
          }));
        });
      }

      (sec.filhos || []).forEach(emitirSecao);
    }
    projeto.secoes.forEach(emitirSecao);

    // ---------- REFERÊNCIAS ----------
    const refs = [];
    if (projeto.referencias && projeto.referencias.length) {
      refs.push(p('REFERÊNCIAS', { align: AlignmentType.CENTER, bold: true, before: 480, after: 360 }));
      const ordenadas = window.TCC.abnt.ordenarReferencias(projeto.referencias);
      ordenadas.forEach(ref => {
        const texto = window.TCC.abnt.formatarReferencia(ref).replace(/<\/?strong>/g, '');
        refs.push(new Paragraph({
          children: [new TextRun({ text: texto, font: fonteAbnt, size: tamFonte })],
          alignment: AlignmentType.LEFT,
          spacing: { line: 240, after: 240 } // espaço simples entre, duplo entre referências
        }));
      });
    }

    // ---------- MONTAGEM DO DOCUMENTO ----------
    // ---------- MONTAGEM DO DOCUMENTO (paginação ABNT) ----------
    // A4 retrato: 11906 x 16838 dxa. Margens 3-2-2-3 cm.
    const A4_W = 11906, A4_H = 16838;
    const margemRetrato = { top: 1701, right: 1134, bottom: 1134, left: 1701 };
    // Paisagem: a margem que era superior (3cm) vira esquerda — encadernação
    const margemPaisagem = { top: 1134, right: 1134, bottom: 1134, left: 1701 };

    // Cabeçalho com número de página no canto superior direito (a partir dos textuais)
    function cabecalhoComNumero() {
      return new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ children: [PageNumber.CURRENT], font: fonteAbnt, size: tamFontePequena })]
        })]
      });
    }

    // SEÇÃO 1 — Capa (sem numeração, isolada)
    const secaoCapa = {
      properties: {
        page: { margin: margemRetrato, size: { width: A4_W, height: A4_H, orientation: PageOrientation.PORTRAIT } }
      },
      children: [...capa]
    };

    // SEÇÃO 2 — Pré-textuais (conta páginas a partir da folha de rosto, mas NÃO exibe)
    const preTextuais = [
      ...folhaRosto,
      ...ficha,
      ...pVazio(1), ...resumo,
      ...pVazio(1), ...abstract,
      ...(listas.length ? [...pVazio(1), ...listas] : []),
      ...pVazio(1), ...sumario
    ];
    const secaoPreTextual = {
      properties: {
        type: docxLib.SectionType.NEXT_PAGE,
        page: {
          margin: margemRetrato,
          size: { width: A4_W, height: A4_H, orientation: PageOrientation.PORTRAIT },
          pageNumbers: { start: 1 } // conta a partir de 1, mas sem cabeçalho não exibe
        }
      },
      children: preTextuais
    };

    // SEÇÕES 3+ — Textuais. Os blocos paisagem viram seções próprias.
    // Quebramos a lista 'textuais' nos marcadores __paisagem.
    const secoesTextuais = [];
    let buffer = [];
    let primeiraSecaoTextual = true;

    function despejarBufferRetrato() {
      if (buffer.length === 0) return;
      secoesTextuais.push({
        properties: {
          type: docxLib.SectionType.NEXT_PAGE,
          page: {
            margin: margemRetrato,
            size: { width: A4_W, height: A4_H, orientation: PageOrientation.PORTRAIT }
          }
        },
        headers: { default: cabecalhoComNumero() },
        children: buffer.slice()
      });
      buffer = [];
      primeiraSecaoTextual = false;
    }

    // adiciona referências ao final do buffer textual
    const textuaisCompletos = [...textuais];
    if (refs.length) {
      textuaisCompletos.push({ __quebraPagina: true });
      refs.forEach(r => textuaisCompletos.push(r));
    }

    textuaisCompletos.forEach(item => {
      if (item && item.__paisagem) {
        // fecha o buffer retrato atual
        despejarBufferRetrato();
        // cria seção paisagem só para este visual
        const v = item.visual;
        const blocosVisual = emitirVisual(v);
        secoesTextuais.push({
          properties: {
            type: docxLib.SectionType.NEXT_PAGE,
            page: {
              margin: margemPaisagem,
              size: { width: A4_W, height: A4_H, orientation: PageOrientation.LANDSCAPE }
            }
          },
          headers: { default: cabecalhoComNumero() },
          children: blocosVisual
        });
      } else if (item && item.__quebraPagina) {
        // apenas marca: a próxima coisa começa em nova página (já garantido por seção)
        buffer.push(new Paragraph({ children: [new docxLib.PageBreak()] }));
      } else {
        buffer.push(item);
      }
    });
    despejarBufferRetrato();

    // Se não houver textuais, garante ao menos uma seção
    if (secoesTextuais.length === 0) {
      secoesTextuais.push({
        properties: {
          type: docxLib.SectionType.NEXT_PAGE,
          page: { margin: margemRetrato, size: { width: A4_W, height: A4_H, orientation: PageOrientation.PORTRAIT } }
        },
        headers: { default: cabecalhoComNumero() },
        children: [new Paragraph({ children: [new TextRun({ text: '', font: fonteAbnt, size: tamFonte })] })]
      });
    }

    const doc = new Document({
      creator: (projeto.metadata.autores || []).map(a => a.nome).join('; '),
      title: projeto.metadata.titulo,
      styles: {
        default: { document: { run: { font: fonteAbnt, size: tamFonte } } }
      },
      sections: [secaoCapa, secaoPreTextual, ...secoesTextuais]
    });

    const blob = await Packer.toBlob(doc);
    const filename = `${(projeto.metadata.titulo || 'tcc').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.docx`;
    baixarBlob(blob, filename);
  }

  // ============================================================
  // EXPORTAÇÃO PDF (via jsPDF)
  // ============================================================
  async function exportarPDF(projeto) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    // Pré-rasteriza os gráficos SVG para PNG (saem idênticos no PDF)
    const rasterizadosPDF = await window.TCC.visual.rasterizarVisuais(projeto);

    const margemSup = 30, margemEsq = 30, margemDir = 20, margemInf = 20;
    const larguraUtil = 210 - margemEsq - margemDir;
    const fonteAbnt = projeto.config.fonte === 'Arial' ? 'helvetica' : 'times';

    let paginaAtual = 0; // capa = página 0 (não conta); folha de rosto será 1
    let yAtual = margemSup;
    let mostrarNumero = false; // número só aparece a partir da Introdução (textuais)

    function quebraDePagina(naoNumerar = false) {
      doc.addPage();
      paginaAtual++;
      yAtual = margemSup;
      if (!naoNumerar && mostrarNumero) {
        // número no canto superior direito, a 2cm das bordas (ABNT)
        doc.setFont(fonteAbnt, 'normal');
        doc.setFontSize(10);
        doc.text(String(paginaAtual), 210 - margemDir, 20, { align: 'right' });
      }
    }

    function textoMultilinha(texto, opts = {}) {
      const tam = opts.tamanho || 12;
      const align = opts.align || 'justify';
      const indent = opts.indent || 0;
      const interlinha = (opts.espacamento || 1.5) * tam * 0.353; // mm
      const negrito = opts.bold || false;

      doc.setFont(fonteAbnt, negrito ? 'bold' : (opts.italic ? 'italic' : 'normal'));
      doc.setFontSize(tam);

      const linhas = doc.splitTextToSize(texto, larguraUtil - indent);
      for (let i = 0; i < linhas.length; i++) {
        if (yAtual + interlinha > 297 - margemInf) {
          quebraDePagina();
        }
        const x = margemEsq + (i === 0 ? indent : 0);
        if (align === 'center') {
          doc.text(linhas[i], 105, yAtual, { align: 'center' });
        } else if (align === 'justify' && i < linhas.length - 1) {
          doc.text(linhas[i], x, yAtual, { maxWidth: larguraUtil - (i === 0 ? indent : 0), align: 'justify' });
        } else {
          doc.text(linhas[i], x, yAtual);
        }
        yAtual += interlinha;
      }
    }

    function espaco(n = 1) {
      yAtual += n * 6;
    }

    // ---------- CAPA ----------
    let topoCapa = 35;
    if (projeto.config && projeto.config.mostrarLogoNaCapa !== false && projeto.metadata.logo) {
      try {
        const fmt = /^data:image\/png/i.test(projeto.metadata.logo) ? 'PNG' : 'JPEG';
        doc.addImage(projeto.metadata.logo, fmt, 105 - 17, 20, 34, 34, undefined, 'FAST');
        topoCapa = 62;
      } catch (e) { /* ignora logo inválida */ }
    }
    yAtual = topoCapa;
    if (projeto.metadata.universidade) { textoMultilinha(projeto.metadata.universidade, { align: 'center', bold: true }); }
    if (projeto.metadata.campus) { textoMultilinha(projeto.metadata.campus, { align: 'center', bold: true }); }
    if (projeto.metadata.curso) { textoMultilinha(projeto.metadata.curso, { align: 'center', bold: true }); }
    yAtual = 110;
    (projeto.metadata.autores || []).forEach(a => textoMultilinha((a.nome || '').toUpperCase(), { align: 'center', bold: true }));
    yAtual = 150;
    if (projeto.metadata.titulo) textoMultilinha(projeto.metadata.titulo.toUpperCase(), { align: 'center', bold: true });
    if (projeto.metadata.subtitulo) textoMultilinha(projeto.metadata.subtitulo, { align: 'center', bold: true });
    yAtual = 260;
    textoMultilinha(projeto.metadata.cidade || '', { align: 'center', bold: true });
    textoMultilinha(String(projeto.metadata.ano || ''), { align: 'center', bold: true });

    // ---------- FOLHA DE ROSTO ----------
    quebraDePagina(true);
    yAtual = 35;
    (projeto.metadata.autores || []).forEach(a => textoMultilinha((a.nome || '').toUpperCase(), { align: 'center', bold: true }));
    yAtual = 100;
    if (projeto.metadata.titulo) textoMultilinha(projeto.metadata.titulo.toUpperCase(), { align: 'center', bold: true });
    if (projeto.metadata.subtitulo) textoMultilinha(projeto.metadata.subtitulo, { align: 'center', bold: true });
    yAtual = 150;
    // bloco com natureza
    doc.setFont(fonteAbnt, 'normal');
    doc.setFontSize(10);
    const nat = doc.splitTextToSize(projeto.metadata.naturezaTrabalho || '', 80);
    nat.forEach(l => { doc.text(l, 110, yAtual); yAtual += 4; });
    yAtual += 4;
    if (projeto.metadata.orientador.nome) {
      const o = `Orientador (a): ${projeto.metadata.orientador.titulacao} ${projeto.metadata.orientador.nome}`;
      doc.splitTextToSize(o, 80).forEach(l => { doc.text(l, 110, yAtual); yAtual += 4; });
    }
    yAtual = 260;
    textoMultilinha(projeto.metadata.cidade || '', { align: 'center', bold: true });
    textoMultilinha(String(projeto.metadata.ano || ''), { align: 'center', bold: true });

    // ---------- FICHA CATALOGRÁFICA (verso da folha de rosto) ----------
    const fcPDF = (projeto.elementosPreTextuais && projeto.elementosPreTextuais.fichaCatalografica) || {};
    if (fcPDF.imagem || (fcPDF.texto && fcPDF.texto.trim())) {
      quebraDePagina(true);
      yAtual = 170; // metade inferior da página
      if (fcPDF.imagem) {
        try {
          const fmt = /^data:image\/png/i.test(fcPDF.imagem) ? 'PNG' : 'JPEG';
          const larguraMM = 100, alturaMM = 60;
          doc.addImage(fcPDF.imagem, fmt, 105 - larguraMM / 2, yAtual, larguraMM, alturaMM, undefined, 'FAST');
        } catch (e) { /* ignora */ }
      } else {
        doc.setFont(fonteAbnt, 'normal');
        doc.setFontSize(10);
        fcPDF.texto.split(/\n/).forEach(l => { doc.text(l, margemEsq + 20, yAtual); yAtual += 4.5; });
      }
    }
    quebraDePagina(true);
    yAtual = margemSup;
    textoMultilinha('RESUMO', { align: 'center', bold: true });
    espaco(2);
    if (projeto.elementosPreTextuais.resumo.texto) {
      projeto.elementosPreTextuais.resumo.texto.split(/\n\n+/).forEach(par => {
        if (par.trim()) textoMultilinha(par.trim(), { espacamento: 1 });
      });
    }
    if (projeto.elementosPreTextuais.resumo.palavrasChave && projeto.elementosPreTextuais.resumo.palavrasChave.length) {
      espaco(1);
      textoMultilinha(`Palavras-chave: ${projeto.elementosPreTextuais.resumo.palavrasChave.join('; ')}.`, { espacamento: 1 });
    }

    // ---------- ABSTRACT ----------
    quebraDePagina(true);
    yAtual = margemSup;
    textoMultilinha('ABSTRACT', { align: 'center', bold: true });
    espaco(2);
    if (projeto.elementosPreTextuais.abstract.texto) {
      projeto.elementosPreTextuais.abstract.texto.split(/\n\n+/).forEach(par => {
        if (par.trim()) textoMultilinha(par.trim(), { espacamento: 1, italic: true });
      });
    }
    if (projeto.elementosPreTextuais.abstract.keywords && projeto.elementosPreTextuais.abstract.keywords.length) {
      espaco(1);
      textoMultilinha(`Keywords: ${projeto.elementosPreTextuais.abstract.keywords.join('; ')}.`, { espacamento: 1, italic: true });
    }

    // ---------- SUMÁRIO ----------
    quebraDePagina(true);
    yAtual = margemSup;
    textoMultilinha('SUMÁRIO', { align: 'center', bold: true });
    espaco(2);
    const itens = window.TCC.abnt.gerarSumario(projeto.secoes);
    itens.forEach(item => {
      doc.setFont(fonteAbnt, item.nivel === 1 ? 'bold' : 'normal');
      doc.setFontSize(12);
      const indent = '  '.repeat(Math.max(0, item.nivel - 1));
      const linha = `${indent}${item.numero} ${item.titulo}`;
      const pagStr = String(item.pagina);
      const pagW = doc.getTextWidth(pagStr);
      doc.text(linha, margemEsq, yAtual);
      // pontos
      const linhaW = doc.getTextWidth(linha);
      const pontos = '.'.repeat(Math.max(0, Math.floor((larguraUtil - linhaW - pagW - 4) / 1.5)));
      doc.text(pontos, margemEsq + linhaW + 2, yAtual);
      doc.text(pagStr, 210 - margemDir, yAtual, { align: 'right' });
      yAtual += 7;
      if (yAtual > 297 - margemInf) quebraDePagina(true);
    });

    // ---------- LISTAS DE ILUSTRAÇÕES ----------
    const gerarListasPDF = !projeto.elementosPreTextuais || projeto.elementosPreTextuais.gerarListaIlustracoes !== false;
    if (gerarListasPDF) {
      const gruposPDF = window.TCC.abnt.gerarListasIlustracoes(projeto);
      ['Figura', 'Quadro', 'Gráfico', 'Tabela'].forEach(rot => {
        const lst = gruposPDF[rot];
        if (lst && lst.length > 0) {
          quebraDePagina(true);
          yAtual = margemSup;
          const plural = rot === 'Figura' ? 'FIGURAS' : rot === 'Quadro' ? 'QUADROS' : rot === 'Gráfico' ? 'GRÁFICOS' : 'TABELAS';
          textoMultilinha(`LISTA DE ${plural}`, { align: 'center', bold: true });
          espaco(2);
          lst.forEach(item => {
            doc.setFont(fonteAbnt, 'normal');
            doc.setFontSize(12);
            const linha = `${item.rotulo} ${item.numero} — ${item.titulo}`;
            doc.text(linha, margemEsq, yAtual);
            yAtual += 7;
            if (yAtual > 297 - margemInf) quebraDePagina(true);
          });
        }
      });
    }

    // ---------- ELEMENTOS TEXTUAIS ----------
    mostrarNumero = true;
    quebraDePagina();
    yAtual = margemSup;

    const indicePDF = window.TCC.abnt.indexarMarcadores(projeto);
    const flatPDF = window.TCC.abnt.achatar(projeto.secoes || []);

    // Substitui marcadores inline (nota -> número, ref -> "seção X") em texto plano
    function resolverMarcadoresInline(texto) {
      return texto.replace(/\[\[(nota|ref):([^\]]+)\]\]/g, (m, tipo, id) => {
        if (tipo === 'nota') {
          const num = indicePDF.notas[id];
          return num ? `(${num})` : '';
        }
        if (tipo === 'ref') {
          const alvo = flatPDF.find(s => s.id === id);
          return alvo ? `seção ${alvo.numero}` : 'seção';
        }
        return '';
      });
    }

    function emitirVisualPDF(visual) {
      const info = indicePDF.visuais[visual.id];
      const rotulo = (info && info.rotulo) || visual.rotuloABNT || 'Figura';
      const num = info ? info.numero : '';
      const d = visual.dados || {};
      const raster = rasterizadosPDF[visual.id];

      // VISUAL EM PAISAGEM: página dedicada, conteúdo rotacionado 90°
      if (visual.orientacao === 'paisagem' && (raster || (visual.tipo === 'imagem' && d.src))) {
        quebraDePagina();
        // legenda no topo (também rotacionada para leitura na horizontal)
        const imgData = raster ? raster.dataUrl : d.src;
        const imgFmt = raster ? 'PNG' : (/^data:image\/png/i.test(d.src) ? 'PNG' : 'JPEG');
        const proporcao = raster ? (raster.altura / raster.largura) : 0.62;
        try {
          // numa página retrato, desenhamos a imagem ocupando o espaço deitado
          // largura visual (na folha deitada) = altura útil da página retrato
          const larguraDeitada = 297 - margemSup - margemInf; // ocupa a "altura" como largura
          const alturaDeitada = larguraDeitada * proporcao;
          // posiciona e rotaciona: jsPDF addImage aceita rotation
          const x = margemEsq + 10;
          const y = margemSup + larguraDeitada;
          doc.addImage(imgData, imgFmt, x, 297 - margemInf - 10, larguraDeitada, alturaDeitada, undefined, 'FAST', -90);
          // legenda e fonte em texto rotacionado
          doc.setFont(fonteAbnt, 'normal');
          doc.setFontSize(10);
          doc.text(`${rotulo} ${num} — ${visual.titulo || ''}`, x - 4, 297 - margemInf - 10, { angle: 90 });
          doc.text(`Fonte: ${visual.fonte || 'Elaborado pelos autores.'}`, x + alturaDeitada + 4, 297 - margemInf - 10, { angle: 90 });
        } catch (e) {
          textoMultilinha(`[${rotulo} ${num}: ${visual.titulo} — paisagem]`, { align: 'center', tamanho: 10, italic: true });
        }
        quebraDePagina(); // próxima coisa volta ao fluxo retrato normal
        return;
      }

      espaco(1);
      textoMultilinha(`${rotulo}${num !== '' ? ' ' + num : ''} — ${visual.titulo || ''}`, { align: 'center', tamanho: 10 });
      if (visual.tipo === 'imagem' && d.src) {
        try {
          const fmt = /^data:image\/png/i.test(d.src) ? 'PNG' : 'JPEG';
          const larguraMM = ((d.largura || 80) / 100) * larguraUtil;
          const alturaMM = larguraMM * 0.62;
          if (yAtual + alturaMM > 297 - margemInf) quebraDePagina();
          const x = margemEsq + (larguraUtil - larguraMM) / 2;
          doc.addImage(d.src, fmt, x, yAtual, larguraMM, alturaMM, undefined, 'FAST');
          yAtual += alturaMM + 2;
        } catch (e) {
          textoMultilinha('[Imagem não pôde ser inserida]', { align: 'center', tamanho: 10 });
        }
      } else if (raster) {
        // gráfico/SWOT/fluxograma/organograma rasterizado — sai idêntico
        try {
          const larguraMM = larguraUtil * 0.9;
          const alturaMM = larguraMM * (raster.altura / raster.largura);
          if (yAtual + alturaMM > 297 - margemInf) quebraDePagina();
          const x = margemEsq + (larguraUtil - larguraMM) / 2;
          doc.addImage(raster.dataUrl, 'PNG', x, yAtual, larguraMM, alturaMM, undefined, 'FAST');
          yAtual += alturaMM + 2;
        } catch (e) {
          textoMultilinha('[Gráfico não pôde ser inserido]', { align: 'center', tamanho: 10 });
        }
      } else if (visual.tipo === 'tabela' || visual.tipo === 'cronograma') {
        let linhas = [];
        if (visual.tipo === 'tabela') {
          linhas = [d.cabecalho || []].concat(d.linhas || []);
        } else {
          linhas = [d.cabecalho || []].concat((d.linhas || []).map(l => [l.atividade, ...l.marcacoes.map(mk => mk ? 'X' : '')]));
        }
        linhas.forEach((linha, idx) => {
          textoMultilinha(linha.join('  |  '), { tamanho: 10, espacamento: 1, bold: idx === 0 });
        });
      } else {
        textoMultilinha(`[${rotulo} ${num}: ${visual.titulo}]`, { align: 'center', tamanho: 10, italic: true });
      }
      textoMultilinha(`Fonte: ${visual.fonte || 'Elaborado pelos autores.'}`, { align: 'center', tamanho: 10 });
      espaco(1);
    }

    function emitirSecaoPDF(sec) {
      if (sec.nivel === 1 && yAtual > margemSup + 10) quebraDePagina();
      espaco(1);
      textoMultilinha(`${sec.numero} ${(sec.nivel === 1 ? (sec.titulo || '').toUpperCase() : sec.titulo)}`, { bold: sec.nivel <= 2 });
      espaco(1);

      const segmentos = window.TCC.abnt.segmentarConteudo(sec.conteudo || '');
      let textoAcum = '';
      function despejar() {
        if (!textoAcum.trim()) { textoAcum = ''; return; }
        textoAcum.split(/\n\n+/).forEach(par => {
          if (par.trim()) textoMultilinha(resolverMarcadoresInline(par.trim()), { indent: 12 });
        });
        textoAcum = '';
      }
      segmentos.forEach(seg => {
        if (seg.tipo === 'visual') {
          despejar();
          const v = (projeto.visuais || []).find(x => x.id === seg.id);
          if (v) emitirVisualPDF(v);
        } else if (seg.tipo === 'texto') {
          textoAcum += seg.valor;
        } else if (seg.tipo === 'nota') {
          textoAcum += `[[nota:${seg.id}]]`;
        } else if (seg.tipo === 'ref') {
          textoAcum += `[[ref:${seg.id}]]`;
        }
      });
      despejar();

      // notas de rodapé da seção
      const regex = /\[\[nota:([^\]]+)\]\]/g;
      let mm;
      const notasUsadas = [];
      while ((mm = regex.exec(sec.conteudo || '')) !== null) {
        const nota = (sec.notas || []).find(n => n.id === mm[1]);
        if (nota && indicePDF.notas[mm[1]]) notasUsadas.push({ numero: indicePDF.notas[mm[1]], texto: nota.texto });
      }
      if (notasUsadas.length) {
        espaco(0.5);
        if (yAtual < 297 - margemInf - 20) {
          doc.setDrawColor(0);
          doc.line(margemEsq, yAtual, margemEsq + 50, yAtual);
        }
        espaco(0.5);
        notasUsadas.forEach(n => {
          textoMultilinha(`(${n.numero}) ${n.texto || ''}`, { tamanho: 10, espacamento: 1 });
        });
        espaco(0.5);
      }

      (sec.filhos || []).forEach(emitirSecaoPDF);
    }
    projeto.secoes.forEach(emitirSecaoPDF);

    // ---------- REFERÊNCIAS ----------
    if (projeto.referencias && projeto.referencias.length) {
      quebraDePagina();
      yAtual = margemSup;
      textoMultilinha('REFERÊNCIAS', { align: 'center', bold: true });
      espaco(2);
      const ordenadas = window.TCC.abnt.ordenarReferencias(projeto.referencias);
      ordenadas.forEach(ref => {
        const t = window.TCC.abnt.formatarReferencia(ref).replace(/<\/?strong>/g, '');
        textoMultilinha(t, { espacamento: 1 });
        espaco(0.5);
      });
    }

    const filename = `${(projeto.metadata.titulo || 'tcc').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`;
    doc.save(filename);
  }

  // ============================================================
  // EXPORTAÇÃO ODT (formato simplificado - estrutura XML)
  // ============================================================
  async function exportarODT(projeto) {
    // ODT é um ZIP com XML. Para o MVP, geramos um arquivo FlatXML (.fodt)
    // que abre direto no LibreOffice e preserva a formatação.
    const meta = projeto.metadata;
    const autores = (meta.autores || []).map(a => a.nome).filter(Boolean).join(', ');

    function escapeXML(s) {
      return String(s || '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);
    }

    let body = '';
    // Capa
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(meta.universidade)}</text:span></text:p>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(meta.campus)}</text:span></text:p>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(meta.curso)}</text:span></text:p>`;
    for (let i = 0; i < 10; i++) body += `<text:p text:style-name="Normal"/>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(autores.toUpperCase())}</text:span></text:p>`;
    for (let i = 0; i < 10; i++) body += `<text:p text:style-name="Normal"/>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML((meta.titulo || '').toUpperCase())}</text:span></text:p>`;
    for (let i = 0; i < 12; i++) body += `<text:p text:style-name="Normal"/>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(meta.cidade)}</text:span></text:p>`;
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">${escapeXML(String(meta.ano))}</text:span></text:p>`;
    body += `<text:p text:style-name="QuebraPagina"/>`;

    // Resumo
    body += `<text:p text:style-name="Centralizado"><text:span text:style-name="Negrito">RESUMO</text:span></text:p>`;
    body += `<text:p text:style-name="Normal"/>`;
    (projeto.elementosPreTextuais.resumo.texto || '').split(/\n\n+/).forEach(par => {
      if (par.trim()) body += `<text:p text:style-name="EspacoSimples">${escapeXML(par.trim())}</text:p>`;
    });
    if (projeto.elementosPreTextuais.resumo.palavrasChave && projeto.elementosPreTextuais.resumo.palavrasChave.length) {
      body += `<text:p text:style-name="Normal"/>`;
      body += `<text:p text:style-name="EspacoSimples">Palavras-chave: ${escapeXML(projeto.elementosPreTextuais.resumo.palavrasChave.join('; '))}.</text:p>`;
    }
    body += `<text:p text:style-name="QuebraPagina"/>`;

    // Índice de marcadores para o ODT
    const indiceODT = window.TCC.abnt.indexarMarcadores(projeto);
    const flatODT = window.TCC.abnt.achatar(projeto.secoes || []);

    function emitirVisualODT(visual) {
      const info = indiceODT.visuais[visual.id];
      const rotulo = (info && info.rotulo) || visual.rotuloABNT || 'Figura';
      const num = info ? info.numero : '';
      const d = visual.dados || {};
      body += `<text:p text:style-name="Centralizado">${escapeXML(rotulo + (num !== '' ? ' ' + num : '') + ' — ' + (visual.titulo || ''))}</text:p>`;
      if (visual.tipo === 'tabela' || visual.tipo === 'cronograma' || visual.tipo === 'swot') {
        let linhas = [];
        if (visual.tipo === 'tabela') {
          linhas = [d.cabecalho || []].concat(d.linhas || []);
        } else if (visual.tipo === 'cronograma') {
          linhas = [d.cabecalho || []].concat((d.linhas || []).map(l => [l.atividade, ...l.marcacoes.map(mk => mk ? 'X' : '')]));
        } else {
          const nomes = { S: 'FORÇAS', W: 'FRAQUEZAS', O: 'OPORTUNIDADES', T: 'AMEAÇAS' };
          linhas = [['Dimensão', 'Itens']].concat(['S', 'W', 'O', 'T'].map(k => [nomes[k], (d[k] || []).join('; ')]));
        }
        linhas.forEach(linha => {
          body += `<text:p text:style-name="EspacoSimples">${escapeXML(linha.join('  |  '))}</text:p>`;
        });
      } else if (visual.tipo === 'imagem') {
        body += `<text:p text:style-name="Centralizado">${escapeXML('[Imagem: ' + (visual.titulo || '') + ']')}</text:p>`;
      } else {
        body += `<text:p text:style-name="Centralizado">${escapeXML('[' + rotulo + ' ' + num + ': ' + visual.titulo + ']')}</text:p>`;
        if (d.itens) {
          d.itens.forEach(it => {
            body += `<text:p text:style-name="EspacoSimples">${escapeXML('  ' + it.rotulo + ': ' + it.valor)}</text:p>`;
          });
        }
      }
      body += `<text:p text:style-name="Centralizado">${escapeXML('Fonte: ' + (visual.fonte || 'Elaborado pelos autores.'))}</text:p>`;
    }

    function resolverInlineODT(texto) {
      return texto.replace(/\[\[(nota|ref):([^\]]+)\]\]/g, (m, tipo, id) => {
        if (tipo === 'nota') {
          const n = indiceODT.notas[id];
          return n ? `(${n})` : '';
        }
        if (tipo === 'ref') {
          const alvo = flatODT.find(s => s.id === id);
          return alvo ? `seção ${alvo.numero}` : 'seção';
        }
        return '';
      });
    }

    // Seções
    function emitir(sec) {
      const estilo = sec.nivel === 1 ? 'Heading1' : sec.nivel === 2 ? 'Heading2' : 'Heading3';
      body += `<text:h text:style-name="${estilo}" text:outline-level="${sec.nivel}">${escapeXML((sec.numero + ' ' + sec.titulo))}</text:h>`;

      const segmentos = window.TCC.abnt.segmentarConteudo(sec.conteudo || '');
      let textoAcum = '';
      function despejar() {
        if (!textoAcum.trim()) { textoAcum = ''; return; }
        textoAcum.split(/\n\n+/).forEach(par => {
          if (par.trim()) body += `<text:p text:style-name="Paragrafo">${escapeXML(resolverInlineODT(par.trim()))}</text:p>`;
        });
        textoAcum = '';
      }
      segmentos.forEach(seg => {
        if (seg.tipo === 'visual') {
          despejar();
          const v = (projeto.visuais || []).find(x => x.id === seg.id);
          if (v) emitirVisualODT(v);
        } else if (seg.tipo === 'texto') {
          textoAcum += seg.valor;
        } else if (seg.tipo === 'nota') {
          textoAcum += `[[nota:${seg.id}]]`;
        } else if (seg.tipo === 'ref') {
          textoAcum += `[[ref:${seg.id}]]`;
        }
      });
      despejar();

      // notas de rodapé
      const regex = /\[\[nota:([^\]]+)\]\]/g;
      let mm;
      const notasUsadas = [];
      while ((mm = regex.exec(sec.conteudo || '')) !== null) {
        const nota = (sec.notas || []).find(n => n.id === mm[1]);
        if (nota && indiceODT.notas[mm[1]]) notasUsadas.push({ numero: indiceODT.notas[mm[1]], texto: nota.texto });
      }
      notasUsadas.forEach(n => {
        body += `<text:p text:style-name="EspacoSimples">${escapeXML('(' + n.numero + ') ' + (n.texto || ''))}</text:p>`;
      });

      (sec.filhos || []).forEach(emitir);
    }
    projeto.secoes.forEach(emitir);

    // Referências
    if (projeto.referencias && projeto.referencias.length) {
      body += `<text:h text:style-name="Heading1" text:outline-level="1">REFERÊNCIAS</text:h>`;
      const ordenadas = window.TCC.abnt.ordenarReferencias(projeto.referencias);
      ordenadas.forEach(ref => {
        const t = window.TCC.abnt.formatarReferencia(ref).replace(/<\/?strong>/g, '');
        body += `<text:p text:style-name="EspacoSimples">${escapeXML(t)}</text:p>`;
      });
    }

    const fodt = `<?xml version="1.0" encoding="UTF-8"?>
<office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  office:version="1.2" office:mimetype="application/vnd.oasis.opendocument.text">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:text-properties style:font-name="${escapeXML(projeto.config.fonte)}" fo:font-size="12pt"/>
      <style:paragraph-properties fo:line-height="150%" fo:text-align="justify"/>
    </style:default-style>
    <style:style style:name="Normal" style:family="paragraph"/>
    <style:style style:name="Centralizado" style:family="paragraph"><style:paragraph-properties fo:text-align="center"/></style:style>
    <style:style style:name="Paragrafo" style:family="paragraph"><style:paragraph-properties fo:text-indent="1.25cm"/></style:style>
    <style:style style:name="EspacoSimples" style:family="paragraph"><style:paragraph-properties fo:line-height="100%"/></style:style>
    <style:style style:name="QuebraPagina" style:family="paragraph"><style:paragraph-properties fo:break-before="page"/></style:style>
    <style:style style:name="Heading1" style:family="paragraph"><style:text-properties fo:font-weight="bold"/><style:paragraph-properties fo:text-align="left" fo:break-before="page"/></style:style>
    <style:style style:name="Heading2" style:family="paragraph"><style:text-properties fo:font-weight="bold"/><style:paragraph-properties fo:text-align="left"/></style:style>
    <style:style style:name="Heading3" style:family="paragraph"><style:paragraph-properties fo:text-align="left"/></style:style>
    <style:style style:name="Negrito" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="PL1">
      <style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm"
        fo:margin-top="3cm" fo:margin-right="2cm" fo:margin-bottom="2cm" fo:margin-left="3cm"/>
    </style:page-layout>
    <style:master-page style:name="Standard" style:page-layout-name="PL1"/>
  </office:automatic-styles>
  <office:body>
    <office:text>
      ${body}
    </office:text>
  </office:body>
</office:document>`;

    const blob = new Blob([fodt], { type: 'application/vnd.oasis.opendocument.text' });
    const filename = `${(meta.titulo || 'tcc').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.fodt`;
    baixarBlob(blob, filename);
  }

  // ============================================================
  // Utilitário
  // ============================================================
  function baixarBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.TCC = window.TCC || {};
  window.TCC.exports = { exportarDOCX, exportarPDF, exportarODT };
})();
