// ============================================================
// templates.js — Templates UFT pré-configurados
// ------------------------------------------------------------
// Estruturas padrão de TCC, Projeto de Consultoria e Projeto
// de Extensão conforme Manual da UFT 2022 e modelo do curso
// de Ciências Contábeis.
// ============================================================

(function() {
  function uid() {
    return 'sec_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  // Converte uma estrutura aninhada em árvore com IDs e numeração calculada
  function arvore(items, prefix = '') {
    return items.map((item, idx) => {
      const numero = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}`;
      return {
        id: uid(),
        numero,
        titulo: item.titulo,
        conteudo: item.conteudo || '',
        nivel: numero.split('.').length,
        filhos: item.filhos ? arvore(item.filhos, numero) : []
      };
    });
  }

  // ============================================================
  // TEMPLATE 1: TCC Padrão UFT (graduação)
  // ============================================================
  const tccPadrao = {
    nome: 'TCC — Graduação UFT',
    descricao: 'Trabalho de Conclusão de Curso conforme Manual UFT 2022 e NBR 14724:2011',
    metadata: {
      universidade: 'UNIVERSIDADE FEDERAL DO TOCANTINS',
      campus: '',
      curso: '',
      tipoTrabalho: 'Trabalho de Conclusão de Curso',
      titulo: '',
      subtitulo: '',
      autores: [{ nome: '' }],
      orientador: { titulacao: 'Prof. Dr.', nome: '' },
      coorientador: { titulacao: '', nome: '' },
      cidade: 'Palmas — TO',
      ano: new Date().getFullYear(),
      naturezaTrabalho: 'Monografia apresentada à Universidade Federal do Tocantins (UFT), Campus Universitário de ___, para obtenção do título de bacharel/licenciado em ___.',
      disciplina: ''
    },
    elementosPreTextuais: {
      dedicatoria: '',
      agradecimentos: '',
      epigrafe: { texto: '', autor: '' },
      resumo: { texto: '', palavrasChave: [] },
      abstract: { texto: '', keywords: [] }
    },
    secoes: arvore([
      { titulo: 'INTRODUÇÃO', filhos: [
        { titulo: 'Contextualização' },
        { titulo: 'Problema de pesquisa' },
        { titulo: 'Objetivos', filhos: [
          { titulo: 'Objetivo geral' },
          { titulo: 'Objetivos específicos' }
        ]},
        { titulo: 'Justificativa' }
      ]},
      { titulo: 'REFERENCIAL TEÓRICO', filhos: [] },
      { titulo: 'METODOLOGIA', filhos: [
        { titulo: 'Tipo de pesquisa' },
        { titulo: 'Procedimentos de coleta de dados' },
        { titulo: 'Análise dos dados' }
      ]},
      { titulo: 'RESULTADOS E DISCUSSÃO', filhos: [] },
      { titulo: 'CONSIDERAÇÕES FINAIS', filhos: [] }
    ])
  };

  // ============================================================
  // TEMPLATE 2: Projeto de Consultoria (Ciências Contábeis)
  // ------------------------------------------------------------
  // Baseado em projetos como o da Mais Decor, com estrutura
  // típica do curso de Ciências Contábeis da UFT.
  // ============================================================
  const projetoConsultoria = {
    nome: 'Projeto de Consultoria — Ciências Contábeis',
    descricao: 'Estrutura completa de consultoria empresarial acadêmica',
    metadata: {
      universidade: 'UNIVERSIDADE FEDERAL DO TOCANTINS',
      campus: 'CAMPUS UNIVERSITÁRIO DE PALMAS',
      curso: 'CURSO DE CIÊNCIAS CONTÁBEIS',
      tipoTrabalho: 'Projeto de Consultoria',
      titulo: 'PROJETO DE CONSULTORIA PARA A EMPRESA ___',
      subtitulo: '',
      autores: [{ nome: '' }],
      orientador: { titulacao: 'Prof. Dr.', nome: '' },
      coorientador: { titulacao: '', nome: '' },
      cidade: 'Palmas — TO',
      ano: new Date().getFullYear(),
      naturezaTrabalho: 'Projeto de consultoria empresarial apresentado à disciplina de Consultoria do curso de Ciências Contábeis da Universidade Federal do Tocantins, Campus de Palmas.',
      disciplina: 'Consultoria Empresarial'
    },
    elementosPreTextuais: {
      dedicatoria: '',
      agradecimentos: '',
      epigrafe: { texto: '', autor: '' },
      resumo: { texto: '', palavrasChave: ['consultoria', 'gestão', 'diagnóstico empresarial'] },
      abstract: { texto: '', keywords: ['consulting', 'management', 'business diagnosis'] }
    },
    secoes: arvore([
      { titulo: 'INTRODUÇÃO', filhos: [
        { titulo: 'Contextualização' },
        { titulo: 'Problema da empresa' },
        { titulo: 'Objetivos', filhos: [
          { titulo: 'Objetivo geral' },
          { titulo: 'Objetivos específicos' }
        ]},
        { titulo: 'Justificativa' },
        { titulo: 'Metodologia' }
      ]},
      { titulo: 'FUNDAMENTAÇÃO TEÓRICA', filhos: [
        { titulo: 'Administração e gestão organizacional' },
        { titulo: 'Contabilidade aplicada' },
        { titulo: 'Consultoria empresarial' },
        { titulo: 'Indicadores financeiros e de desempenho' }
      ]},
      { titulo: 'DIAGNÓSTICO EMPRESARIAL', filhos: [
        { titulo: 'Histórico da empresa' },
        { titulo: 'Estrutura organizacional' },
        { titulo: 'Análise SWOT' },
        { titulo: 'Indicadores atuais' },
        { titulo: 'Fluxos internos e processos' },
        { titulo: 'Levantamento de problemas' }
      ]},
      { titulo: 'DESENVOLVIMENTO DA SOLUÇÃO', filhos: [
        { titulo: 'Plano de ação' },
        { titulo: 'Estratégias propostas' },
        { titulo: 'Propostas de melhoria' },
        { titulo: 'Cronograma de implementação' },
        { titulo: 'Controle e monitoramento do projeto' }
      ]},
      { titulo: 'RESULTADOS ESPERADOS', filhos: [
        { titulo: 'Melhorias operacionais' },
        { titulo: 'Redução de custos' },
        { titulo: 'Organização financeira' },
        { titulo: 'Indicadores de desempenho projetados' }
      ]},
      { titulo: 'CONSIDERAÇÕES FINAIS' }
    ])
  };

  // ============================================================
  // TEMPLATE 3: Projeto de Extensão
  // ============================================================
  const projetoExtensao = {
    nome: 'Projeto de Extensão',
    descricao: 'Estrutura para projetos de extensão universitária',
    metadata: {
      universidade: 'UNIVERSIDADE FEDERAL DO TOCANTINS',
      campus: '',
      curso: '',
      tipoTrabalho: 'Projeto de Extensão',
      titulo: '',
      subtitulo: '',
      autores: [{ nome: '' }],
      orientador: { titulacao: 'Prof. Dr.', nome: '' },
      coorientador: { titulacao: '', nome: '' },
      cidade: 'Palmas — TO',
      ano: new Date().getFullYear(),
      naturezaTrabalho: 'Projeto de extensão universitária apresentado à Universidade Federal do Tocantins.',
      disciplina: ''
    },
    elementosPreTextuais: {
      dedicatoria: '',
      agradecimentos: '',
      epigrafe: { texto: '', autor: '' },
      resumo: { texto: '', palavrasChave: [] },
      abstract: { texto: '', keywords: [] }
    },
    secoes: arvore([
      { titulo: 'APRESENTAÇÃO' },
      { titulo: 'JUSTIFICATIVA' },
      { titulo: 'OBJETIVOS', filhos: [
        { titulo: 'Objetivo geral' },
        { titulo: 'Objetivos específicos' }
      ]},
      { titulo: 'PÚBLICO-ALVO E PARCEIROS' },
      { titulo: 'METODOLOGIA E ATIVIDADES PREVISTAS' },
      { titulo: 'CRONOGRAMA' },
      { titulo: 'RECURSOS NECESSÁRIOS' },
      { titulo: 'RESULTADOS ESPERADOS' },
      { titulo: 'AVALIAÇÃO' }
    ])
  };

  function criarProjeto(template) {
    const t = template || tccPadrao;
    const meta = JSON.parse(JSON.stringify(t.metadata));
    if (!meta.logo) meta.logo = null; // data URL da logo da instituição
    const pre = JSON.parse(JSON.stringify(t.elementosPreTextuais));
    // Garante campos novos nos elementos pré-textuais
    if (!pre.fichaCatalografica) pre.fichaCatalografica = { imagem: null, texto: '' };
    if (pre.gerarListaIlustracoes === undefined) pre.gerarListaIlustracoes = true;
    return {
      id: 'proj_' + Math.random().toString(36).slice(2, 12),
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
      templateUsado: t.nome,
      metadata: meta,
      elementosPreTextuais: pre,
      secoes: JSON.parse(JSON.stringify(t.secoes)),
      visuais: [],
      referencias: [],
      apendices: [],
      anexos: [],
      config: {
        fonte: 'Times New Roman',
        tamanhoFonte: 12,
        espacamento: 1.5,
        margemSup: 3,
        margemInf: 2,
        margemEsq: 3,
        margemDir: 2,
        recuoParagrafo: 1.25,
        idioma: 'pt-BR',
        mostrarLogoNaCapa: true
      }
    };
  }

  window.TCC = window.TCC || {};
  window.TCC.templates = {
    todos: [tccPadrao, projetoConsultoria, projetoExtensao],
    tccPadrao,
    projetoConsultoria,
    projetoExtensao,
    criarProjeto,
    uid
  };
})();
