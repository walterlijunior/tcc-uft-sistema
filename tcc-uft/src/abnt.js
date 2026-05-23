// ============================================================
// abnt.js — Regras de formatação ABNT / UFT
// ------------------------------------------------------------
// Implementa as normas do Manual UFT 2022:
// - NBR 14724:2011 (estrutura)
// - NBR 6023:2018 (referências)
// - NBR 10520:2002 (citações)
// - NBR 6027:2012 (sumário)
// - NBR 6024:2012 (numeração progressiva)
// ============================================================

(function() {

  // ============================================================
  // Numeração progressiva (NBR 6024:2012)
  // ============================================================
  function reordenarNumeracao(secoes, prefixo = '') {
    return secoes.map((sec, i) => {
      const numero = prefixo ? `${prefixo}.${i + 1}` : `${i + 1}`;
      return {
        ...sec,
        numero,
        nivel: numero.split('.').length,
        filhos: reordenarNumeracao(sec.filhos || [], numero)
      };
    });
  }

  // Achata a árvore para iteração ordenada
  function achatar(secoes, lista = []) {
    for (const s of secoes) {
      lista.push(s);
      if (s.filhos && s.filhos.length) achatar(s.filhos, lista);
    }
    return lista;
  }

  // ============================================================
  // Citações (NBR 10520:2023)
  // ============================================================
  // Citação direta curta (até 3 linhas): aspas duplas no corpo do texto
  // Citação direta longa (mais de 3 linhas): recuo 4cm, fonte 10, sem aspas
  // Citação indireta: sem aspas, com indicação da fonte
  //
  // MUDANÇA NBR 10520:2023 — autores pessoais nas chamadas entre
  // parênteses usam Title Case ("Silva" e não "SILVA"). Autores
  // corporativos/institucionais mantêm CAIXA ALTA.

  // Converte um sobrenome para o formato correto da chamada de citação
  // conforme NBR 10520:2023. corporativo=true mantém caixa alta.
  function nomeChamada(sobrenome, corporativo) {
    const s = (sobrenome || '').trim();
    if (!s) return '';
    if (corporativo) return s.toUpperCase();
    // Title Case: primeira letra de cada palavra maiúscula, resto minúsculo
    return s.toLowerCase().replace(/(^|[\s\-'])([a-zà-ú])/g, (m, sep, ch) => sep + ch.toUpperCase());
  }

  // Extrai o sobrenome (última palavra) de um nome completo
  function sobrenomeDe(nomeCompleto) {
    const partes = (nomeCompleto || '').trim().split(/\s+/);
    return partes.length ? partes[partes.length - 1] : '';
  }

  // Monta a chamada de autor para citação, tratando 1, 2, 3+ autores
  // autores: array de { nome }  |  corporativo: boolean
  function chamadaAutores(autores, corporativo) {
    if (!autores || autores.length === 0) return '[s.a.]';
    const nomes = autores.map(a => nomeChamada(sobrenomeDe(a.nome), corporativo));
    if (nomes.length === 1) return nomes[0];
    if (nomes.length === 2) return `${nomes[0]} e ${nomes[1]}`;
    // 3 ou mais: NBR 10520:2023 permite citar todos OU usar et al.
    // O sistema usa "et al." a partir de 3 (prática mais conservadora UFT)
    return `${nomes[0]} et al.`;
  }

  // formatarCitacao — gera a chamada de citação
  // opts: { autores:[{nome}], ano, pagina, tipo, corporativo, apudAutores, apudAno }
  function formatarCitacao(texto, opts) {
    opts = opts || {};
    const tipo = opts.tipo || 'direta-curta';
    const autores = opts.autores || (opts.autor ? [{ nome: opts.autor }] : []);
    const autorStr = chamadaAutores(autores, opts.corporativo);
    let fonte = `(${autorStr}, ${opts.ano || 's.d.'}`;
    if (opts.pagina) fonte += `, p. ${opts.pagina}`;
    fonte += ')';

    // Citação de citação (apud) — "citado por"
    if (opts.apudAutores && opts.apudAutores.length) {
      const apudStr = chamadaAutores(opts.apudAutores, opts.apudCorporativo);
      fonte = `(${autorStr}, ${opts.ano || 's.d.'} apud ${apudStr}, ${opts.apudAno || 's.d.'})`;
    }

    if (tipo === 'direta-curta') {
      return `"${texto}" ${fonte}.`;
    } else if (tipo === 'direta-longa') {
      return { bloco: true, texto, fonte };
    } else {
      return `${texto} ${fonte}.`;
    }
  }

  // ============================================================
  // Referências (NBR 6023:2018)
  // ============================================================
  // Formata referência conforme tipo (livro, artigo, site, etc.)

  function formatarReferencia(ref) {
    const upper = (s) => (s || '').toUpperCase();
    const autores = formatarAutores(ref.autores || []);

    switch (ref.tipo) {
      case 'livro':
        return `${autores}. <strong>${ref.titulo}</strong>${ref.subtitulo ? `: ${ref.subtitulo}` : ''}. ${ref.edicao ? `${ref.edicao}. ed. ` : ''}${ref.cidade || '[s.l.]'}: ${ref.editora || '[s.n.]'}, ${ref.ano}.`;

      case 'artigo':
        return `${autores}. ${ref.titulo}. <strong>${ref.revista}</strong>, ${ref.cidade || ''}, v. ${ref.volume || ''}${ref.numero ? `, n. ${ref.numero}` : ''}, p. ${ref.paginas || ''}, ${ref.mes ? `${ref.mes}. ` : ''}${ref.ano}.`;

      case 'site':
        return `${autores}. <strong>${ref.titulo}</strong>. ${ref.ano}. Disponível em: ${ref.url}. Acesso em: ${ref.acessoEm || ''}.`;

      case 'tcc':
      case 'dissertacao':
      case 'tese':
        const tipoStr = ref.tipo === 'tcc' ? 'Monografia (Graduação)' : ref.tipo === 'dissertacao' ? 'Dissertação (Mestrado)' : 'Tese (Doutorado)';
        return `${autores}. <strong>${ref.titulo}</strong>. ${ref.ano}. ${ref.paginas || ''} f. ${tipoStr} — ${ref.instituicao || ''}, ${ref.cidade || ''}, ${ref.ano}.`;

      case 'capitulo':
        return `${autores}. ${ref.titulo}. In: ${ref.autoresLivro || ''} (org.). <strong>${ref.livro}</strong>. ${ref.cidade || ''}: ${ref.editora || ''}, ${ref.ano}. p. ${ref.paginas || ''}.`;

      case 'lei':
        return `${upper(ref.pais || 'BRASIL')}. <strong>${ref.titulo}</strong>. ${ref.cidade || 'Brasília'}, ${ref.ano}. Disponível em: ${ref.url || ''}.`;

      default:
        return `${autores}. <strong>${ref.titulo}</strong>. ${ref.cidade || ''}: ${ref.editora || ''}, ${ref.ano || ''}.`;
    }
  }

  function formatarAutores(autores) {
    if (!autores || autores.length === 0) return '[s.a.]';
    return autores.map(a => {
      const partes = (a.nome || '').trim().split(/\s+/);
      if (partes.length < 2) return (a.nome || '').toUpperCase();
      const sobrenome = partes[partes.length - 1].toUpperCase();
      const prenomes = partes.slice(0, -1).join(' ');
      return `${sobrenome}, ${prenomes}`;
    }).join('; ');
  }

  function ordenarReferencias(refs) {
    return [...refs].sort((a, b) => {
      const aFirst = ((a.autores && a.autores[0] && a.autores[0].nome) || a.titulo || '').toLowerCase();
      const bFirst = ((b.autores && b.autores[0] && b.autores[0].nome) || b.titulo || '').toLowerCase();
      return aFirst.localeCompare(bFirst, 'pt-BR');
    });
  }

  // ============================================================
  // Sumário (NBR 6027:2012)
  // ============================================================
  function gerarSumario(secoes, paginaInicial = 11) {
    const lista = achatar(secoes);
    let paginaAtual = paginaInicial;
    return lista.map(sec => {
      const entry = {
        numero: sec.numero,
        titulo: sec.titulo,
        pagina: paginaAtual,
        nivel: sec.nivel
      };
      // estima páginas com base no tamanho do conteúdo (heurística)
      const palavras = (sec.conteudo || '').split(/\s+/).length;
      const paginasEstimadas = Math.max(1, Math.ceil(palavras / 300));
      paginaAtual += paginasEstimadas;
      return entry;
    });
  }

  // ============================================================
  // Validação de conformidade ABNT
  // ============================================================
  function validarProjeto(projeto) {
    const erros = [];
    const avisos = [];

    if (!projeto.metadata.titulo) erros.push('Título não informado');
    if (!projeto.metadata.autores || projeto.metadata.autores.length === 0 || !projeto.metadata.autores[0].nome) {
      erros.push('Pelo menos um autor deve ser informado');
    }
    if (!projeto.metadata.orientador.nome) avisos.push('Orientador não informado');
    if (!projeto.elementosPreTextuais.resumo.texto) avisos.push('Resumo (português) está vazio');
    if (!projeto.elementosPreTextuais.abstract.texto) avisos.push('Abstract está vazio');

    // Resumo: 150-500 palavras conforme NBR 6028:2003
    const palavrasResumo = (projeto.elementosPreTextuais.resumo.texto || '').split(/\s+/).filter(Boolean).length;
    if (palavrasResumo > 0 && palavrasResumo < 150) avisos.push(`Resumo tem ${palavrasResumo} palavras — recomendado: 150 a 500`);
    if (palavrasResumo > 500) avisos.push(`Resumo tem ${palavrasResumo} palavras — máximo recomendado: 500`);

    if (!projeto.elementosPreTextuais.resumo.palavrasChave || projeto.elementosPreTextuais.resumo.palavrasChave.length < 3) {
      avisos.push('Recomenda-se de 3 a 5 palavras-chave no resumo');
    }

    if (!projeto.referencias || projeto.referencias.length === 0) {
      avisos.push('Nenhuma referência cadastrada');
    }

    return { erros, avisos, ok: erros.length === 0 };
  }

  // ============================================================
  // Formatação de texto (helpers)
  // ============================================================
  function paragrafosDe(texto) {
    if (!texto) return [];
    return texto.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  }

  function contarPalavras(texto) {
    return (texto || '').split(/\s+/).filter(Boolean).length;
  }

  // ============================================================
  // Marcadores embutidos no conteúdo
  // [[visual:id]]  [[nota:id]]  [[ref:secaoId]]
  // ============================================================
  // Percorre o trabalho em ordem e atribui números sequenciais
  // a notas de rodapé e a elementos visuais (por rótulo ABNT).
  function indexarMarcadores(projeto) {
    const notas = {};       // notaId -> número global
    const visuais = {};     // visualId -> { rotulo, numero }
    const contadorRotulo = {}; // rotulo -> contador
    let contadorNota = 0;

    const lista = achatar(projeto.secoes || []);
    const visuaisDoProjeto = projeto.visuais || [];

    for (const sec of lista) {
      const conteudo = sec.conteudo || '';
      const regex = /\[\[(nota|visual):([^\]]+)\]\]/g;
      let m;
      while ((m = regex.exec(conteudo)) !== null) {
        const tipo = m[1];
        const id = m[2];
        if (tipo === 'nota') {
          if (!notas[id]) { contadorNota++; notas[id] = contadorNota; }
        } else if (tipo === 'visual') {
          if (!visuais[id]) {
            const v = visuaisDoProjeto.find(x => x.id === id);
            const rotulo = (v && v.rotuloABNT) || 'Figura';
            contadorRotulo[rotulo] = (contadorRotulo[rotulo] || 0) + 1;
            visuais[id] = { rotulo, numero: contadorRotulo[rotulo] };
          }
        }
      }
    }
    return { notas, visuais };
  }

  // Quebra o conteúdo de uma seção em segmentos (texto / marcador)
  // Retorna lista de { tipo:'texto'|'nota'|'visual'|'ref', valor, id }
  function segmentarConteudo(conteudo) {
    const segmentos = [];
    const regex = /\[\[(nota|visual|ref):([^\]]+)\]\]/g;
    let ultimo = 0;
    let m;
    while ((m = regex.exec(conteudo)) !== null) {
      if (m.index > ultimo) {
        segmentos.push({ tipo: 'texto', valor: conteudo.slice(ultimo, m.index) });
      }
      segmentos.push({ tipo: m[1], id: m[2] });
      ultimo = m.index + m[0].length;
    }
    if (ultimo < conteudo.length) {
      segmentos.push({ tipo: 'texto', valor: conteudo.slice(ultimo) });
    }
    return segmentos;
  }

  // ============================================================
  // Listas de ilustrações (NBR 14724)
  // ------------------------------------------------------------
  // Gera as listas de figuras, quadros e tabelas a partir dos
  // visuais EFETIVAMENTE inseridos no texto, na ordem de aparição.
  // Cada entrada: { rotulo, numero, titulo, visualId }
  function gerarListasIlustracoes(projeto) {
    const indice = indexarMarcadores(projeto);
    const visuaisDoProjeto = projeto.visuais || [];
    const grupos = {}; // rotulo -> [entradas]
    // ordem de aparição = ordem de inserção em visuais index
    const ordenados = Object.keys(indice.visuais).map(id => ({
      id, ...indice.visuais[id]
    })).sort((a, b) => a.numero - b.numero);

    for (const item of ordenados) {
      const v = visuaisDoProjeto.find(x => x.id === item.id);
      if (!v) continue;
      const rot = item.rotulo || 'Figura';
      if (!grupos[rot]) grupos[rot] = [];
      grupos[rot].push({ rotulo: rot, numero: item.numero, titulo: v.titulo || '', visualId: item.id });
    }
    return grupos; // { 'Figura': [...], 'Quadro': [...], 'Tabela': [...] }
  }

  window.TCC = window.TCC || {};
  window.TCC.abnt = {
    reordenarNumeracao,
    achatar,
    formatarCitacao,
    formatarReferencia,
    formatarAutores,
    ordenarReferencias,
    gerarSumario,
    validarProjeto,
    paragrafosDe,
    contarPalavras,
    indexarMarcadores,
    segmentarConteudo,
    gerarListasIlustracoes,
    nomeChamada,
    sobrenomeDe,
    chamadaAutores
  };
})();
