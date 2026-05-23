// ============================================================
// components.js — Componentes React principais
// ============================================================

(function() {
  const { useState, useEffect, useMemo, useRef, useCallback, Fragment } = React;
  const html = htm.bind(React.createElement);

  // ============================================================
  // SIDEBAR — navegação principal
  // ============================================================
  function Sidebar({ abaAtiva, setAbaAtiva, projeto, onVoltarHome, statusSalvamento }) {
    const abas = [
      { id: 'metadata', label: 'Identificação', icone: '⚏' },
      { id: 'pretextual', label: 'Elementos Pré-textuais', icone: '◐' },
      { id: 'estrutura', label: 'Estrutura do Trabalho', icone: '⊟' },
      { id: 'sumario', label: 'Sumário', icone: '☰' },
      { id: 'listas', label: 'Listas de Ilustrações', icone: '▦' },
      { id: 'visuais', label: 'Elementos Visuais', icone: '◰' },
      { id: 'referencias', label: 'Referências', icone: '⚞' },
      { id: 'preview', label: 'Pré-visualização ABNT', icone: '◧' },
      { id: 'apresentacao', label: 'Apresentação', icone: '▣' },
      { id: 'exportar', label: 'Exportar', icone: '↧' },
      { id: 'config', label: 'Configurações', icone: '⚙' }
    ];

    return html`
      <aside className="w-72 flex flex-col" style=${{ background: '#fff', borderRight: '1px solid var(--rule)' }}>
        <!-- Cabeçalho institucional UFT -->
        <div style=${{ background: 'var(--uft-blue)', padding: '16px 20px' }}>
          <div className="flex items-center gap-3">
            <div style=${{ width: '38px', height: '38px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style=${{ color: 'var(--uft-blue)', fontWeight: 800, fontSize: '14px' }}>UFT</span>
            </div>
            <div>
              <div style=${{ color: '#fff', fontSize: '14px', fontWeight: 700, lineHeight: 1.2 }}>Formatação Acadêmica</div>
              <div style=${{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>Normas ABNT · UFT</div>
            </div>
          </div>
        </div>
        <div style=${{ height: '3px', background: 'var(--uft-gold)' }}></div>

        <div className="p-4 border-b" style=${{ borderColor: 'var(--rule)' }}>
          <div className="text-xs uppercase tracking-wider mb-1" style=${{ color: 'var(--ink-soft)' }}>Trabalho atual</div>
          <div className="font-medium text-sm truncate" style=${{ color: 'var(--ink)' }}>${projeto && projeto.metadata && projeto.metadata.titulo ? projeto.metadata.titulo : 'Sem título'}</div>
          <div className="text-xs mt-1" style=${{ color: 'var(--ink-soft)' }}>${projeto && projeto.templateUsado ? projeto.templateUsado : ''}</div>
          ${statusSalvamento && html`
            <div className="text-xs mt-2" style=${{ color: statusSalvamento.tipo === 'salvo' ? '#15803d' : '#b45309' }}>
              ${statusSalvamento.tipo === 'salvo' ? '✓ Salvo automaticamente' : '● Editando...'}
            </div>
          `}
        </div>

        <nav className="flex-1 overflow-auto py-2">
          ${abas.map(aba => html`
            <button
              key=${aba.id}
              onClick=${() => setAbaAtiva(aba.id)}
              className=${"w-full flex items-center gap-3 px-5 py-2.5 text-sm text-left section-tree-item " + (abaAtiva === aba.id ? 'active font-semibold' : '')}
              style=${abaAtiva === aba.id ? {} : { color: 'var(--ink-soft)' }}
            >
              <span className="text-lg w-5 text-center" style=${{ color: abaAtiva === aba.id ? 'var(--uft-blue)' : 'var(--ink-soft)' }}>${aba.icone}</span>
              <span>${aba.label}</span>
            </button>
          `)}
        </nav>

        <div className="p-3 border-t" style=${{ borderColor: 'var(--rule)' }}>
          <button onClick=${onVoltarHome} className="btn btn-secondary w-full text-xs justify-center">
            ← Página inicial
          </button>
        </div>
      </aside>
    `;
  }

  // ============================================================
  // METADATA — Dados de identificação (capa, folha de rosto)
  // ============================================================
  function MetadataForm({ projeto, dispatch }) {
    const m = projeto.metadata;
    const set = (patch) => dispatch({ type: 'SET_METADATA', patch });
    const setOrient = (campo, valor) => set({ orientador: { ...m.orientador, [campo]: valor } });
    const setCoor = (campo, valor) => set({ coorientador: { ...m.coorientador, [campo]: valor } });
    const setAutor = (i, valor) => set({ autores: m.autores.map((a, idx) => idx === i ? { nome: valor } : a) });
    const addAutor = () => set({ autores: [...m.autores, { nome: '' }] });
    const remAutor = (i) => set({ autores: m.autores.filter((_, idx) => idx !== i) });

    function carregarLogo(file) {
      if (!file) return;
      if (!/^image\//.test(file.type)) { alert('Selecione um arquivo de imagem (PNG, JPG, etc.)'); return; }
      if (file.size > 2 * 1024 * 1024) { alert('Imagem muito grande. Use uma imagem de até 2 MB.'); return; }
      const reader = new FileReader();
      reader.onload = () => set({ logo: reader.result });
      reader.readAsDataURL(file);
    }

    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Identificação do Trabalho</h1>
        <p className="text-slate-600 mb-8 text-sm">Estes dados aparecerão na capa, folha de rosto e folha de aprovação, conforme o Manual de Normalização da UFT (NBR 14724:2011).</p>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b" style=${{ borderColor: 'var(--rule)' }}>Logo da Instituição</h2>
          <div className="flex items-center gap-6">
            <div
              className="flex items-center justify-center bg-slate-50 border-2 border-dashed rounded-lg"
              style=${{ width: '120px', height: '120px', borderColor: 'var(--rule)', flexShrink: 0 }}
            >
              ${m.logo
                ? html`<img src=${m.logo} alt="Logo" style=${{ maxWidth: '108px', maxHeight: '108px', objectFit: 'contain' }}/>`
                : html`<span className="text-4xl opacity-20">▣</span>`}
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-600 mb-3">
                Envie a logo da sua faculdade ou instituição (PNG ou JPG). Ela aparecerá automaticamente
                no topo da capa do trabalho. O ideal é uma imagem com fundo transparente.
              </p>
              <div className="flex gap-2">
                <label className="btn btn-primary text-sm cursor-pointer">
                  ${m.logo ? 'Trocar logo' : 'Enviar logo'}
                  <input type="file" accept="image/*" className="hidden" onChange=${(e) => carregarLogo(e.target.files[0])}/>
                </label>
                ${m.logo && html`
                  <button className="btn btn-secondary text-sm" onClick=${() => set({ logo: null })}>Remover</button>
                `}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b" style=${{ borderColor: 'var(--rule)' }}>Instituição</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Universidade</label>
              <input className="input" value=${m.universidade || ''} onChange=${(e) => set({ universidade: e.target.value })}/>
            </div>
            <div>
              <label className="label">Campus</label>
              <input className="input" value=${m.campus || ''} placeholder="Ex: CAMPUS UNIVERSITÁRIO DE PALMAS" onChange=${(e) => set({ campus: e.target.value })}/>
            </div>
            <div>
              <label className="label">Curso</label>
              <input className="input" value=${m.curso || ''} placeholder="Ex: CURSO DE CIÊNCIAS CONTÁBEIS" onChange=${(e) => set({ curso: e.target.value })}/>
            </div>
            <div>
              <label className="label">Disciplina (opcional)</label>
              <input className="input" value=${m.disciplina || ''} onChange=${(e) => set({ disciplina: e.target.value })}/>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b" style=${{ borderColor: 'var(--rule)' }}>Trabalho</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="label">Tipo de Trabalho</label>
              <select className="select" value=${m.tipoTrabalho || ''} onChange=${(e) => set({ tipoTrabalho: e.target.value })}>
                <option>Trabalho de Conclusão de Curso</option>
                <option>Projeto de Consultoria</option>
                <option>Projeto de Extensão</option>
                <option>Monografia</option>
                <option>Dissertação</option>
                <option>Tese</option>
                <option>Artigo Científico</option>
                <option>Relatório de Estágio</option>
              </select>
            </div>
            <div>
              <label className="label">Título</label>
              <input className="input" value=${m.titulo || ''} placeholder="Ex: PROJETO DE CONSULTORIA PARA A EMPRESA X" onChange=${(e) => set({ titulo: e.target.value })}/>
            </div>
            <div>
              <label className="label">Subtítulo (opcional)</label>
              <input className="input" value=${m.subtitulo || ''} onChange=${(e) => set({ subtitulo: e.target.value })}/>
            </div>
            <div>
              <label className="label">Natureza do Trabalho</label>
              <textarea className="textarea" rows="3" value=${m.naturezaTrabalho || ''} placeholder="Trabalho apresentado à UFT..." onChange=${(e) => set({ naturezaTrabalho: e.target.value })}/>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b flex items-center justify-between" style=${{ borderColor: 'var(--rule)' }}>
            <span>Autores</span>
            <button onClick=${addAutor} className="btn btn-secondary text-xs">+ Adicionar autor</button>
          </h2>
          <div className="space-y-3">
            ${m.autores.map((a, i) => html`
              <div key=${i} className="flex gap-2">
                <input className="input flex-1" value=${a.nome || ''} placeholder=${`Nome completo do autor ${i + 1}`} onChange=${(e) => setAutor(i, e.target.value)}/>
                ${m.autores.length > 1 && html`
                  <button onClick=${() => remAutor(i)} className="btn btn-ghost text-red-700">✕</button>
                `}
              </div>
            `)}
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b" style=${{ borderColor: 'var(--rule)' }}>Orientação</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="label">Titulação Orientador</label>
              <select className="select" value=${m.orientador.titulacao || ''} onChange=${(e) => setOrient('titulacao', e.target.value)}>
                <option value="">--</option><option>Prof.</option><option>Prof. Me.</option><option>Prof. Dr.</option><option>Profa. Me.</option><option>Profa. Dra.</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Nome do Orientador</label>
              <input className="input" value=${m.orientador.nome || ''} onChange=${(e) => setOrient('nome', e.target.value)}/>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Titulação Coorientador (opcional)</label>
              <select className="select" value=${m.coorientador.titulacao || ''} onChange=${(e) => setCoor('titulacao', e.target.value)}>
                <option value="">--</option><option>Prof.</option><option>Prof. Me.</option><option>Prof. Dr.</option><option>Profa. Me.</option><option>Profa. Dra.</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Nome do Coorientador</label>
              <input className="input" value=${m.coorientador.nome || ''} onChange=${(e) => setCoor('nome', e.target.value)}/>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4 pb-2 border-b" style=${{ borderColor: 'var(--rule)' }}>Local e Data</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Cidade — UF</label>
              <input className="input" value=${m.cidade || ''} placeholder="Palmas — TO" onChange=${(e) => set({ cidade: e.target.value })}/>
            </div>
            <div>
              <label className="label">Ano</label>
              <input className="input" type="number" value=${m.ano || ''} onChange=${(e) => set({ ano: parseInt(e.target.value) || new Date().getFullYear() })}/>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // ============================================================
  // PRÉ-TEXTUAIS — Resumo, abstract, dedicatória, etc.
  // ============================================================
  function PreTextualForm({ projeto, dispatch }) {
    const p = projeto.elementosPreTextuais;
    const set = (campo, valor) => dispatch({ type: 'SET_PRE_TEXTUAL', campo, valor });
    const resumo = p.resumo;
    const abstract = p.abstract;
    const palavrasResumo = window.TCC.abnt.contarPalavras(resumo.texto || '');
    const palavrasAbstract = window.TCC.abnt.contarPalavras(abstract.texto || '');

    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Elementos Pré-textuais</h1>
        <p className="text-slate-600 mb-8 text-sm">Dedicatória, agradecimentos, epígrafe, resumo e abstract — conforme NBR 6028:2003 e Manual UFT.</p>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Dedicatória <span className="text-xs text-slate-500 font-normal">(opcional)</span></h2>
          <textarea className="textarea" rows="4" placeholder="Página opcional reservada para dedicatórias..." value=${p.dedicatoria || ''} onChange=${(e) => set('dedicatoria', e.target.value)}/>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Agradecimentos <span className="text-xs text-slate-500 font-normal">(opcional)</span></h2>
          <textarea className="textarea" rows="6" value=${p.agradecimentos || ''} onChange=${(e) => set('agradecimentos', e.target.value)}/>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Epígrafe <span className="text-xs text-slate-500 font-normal">(opcional)</span></h2>
          <textarea className="textarea italic" rows="3" placeholder="Citação..." value=${p.epigrafe.texto || ''} onChange=${(e) => set('epigrafe', { ...p.epigrafe, texto: e.target.value })}/>
          <input className="input mt-2" placeholder="Autor da citação" value=${p.epigrafe.autor || ''} onChange=${(e) => set('epigrafe', { ...p.epigrafe, autor: e.target.value })}/>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Ficha Catalográfica <span className="text-xs text-slate-500 font-normal">(opcional)</span></h2>
          <p className="text-sm text-slate-600 mb-3">
            A ficha catalográfica é elaborada pela biblioteca da universidade (ou pelo sistema de geração
            automática da instituição). Ela fica no <strong>verso da folha de rosto</strong>. Aqui você apenas
            envia o que a biblioteca te entregou — o sistema posiciona no lugar certo, sem alterar nada.
          </p>
          ${(p.fichaCatalografica && p.fichaCatalografica.imagem) ? html`
            <div className="mb-3">
              <div className="bg-slate-50 border rounded-lg p-3 inline-block" style=${{ borderColor: 'var(--rule)' }}>
                <img src=${p.fichaCatalografica.imagem} alt="Ficha catalográfica" style=${{ maxWidth: '320px', maxHeight: '200px', objectFit: 'contain' }}/>
              </div>
              <div className="mt-2">
                <button className="btn btn-secondary text-sm" onClick=${() => set('fichaCatalografica', { ...(p.fichaCatalografica || {}), imagem: null })}>Remover imagem</button>
              </div>
            </div>
          ` : html`
            <label className="btn btn-secondary text-sm cursor-pointer mb-3">
              Enviar imagem da ficha (PNG/JPG)
              <input type="file" accept="image/*" className="hidden" onChange=${(e) => {
                const file = e.target.files[0];
                if (!file) return;
                if (!/^image\//.test(file.type)) { alert('Selecione uma imagem.'); return; }
                if (file.size > 3 * 1024 * 1024) { alert('Imagem muito grande. Máximo 3 MB.'); return; }
                const r = new FileReader();
                r.onload = () => set('fichaCatalografica', { ...(p.fichaCatalografica || {}), imagem: r.result });
                r.readAsDataURL(file);
              }}/>
            </label>
          `}
          <div>
            <label className="label">Ou cole o texto da ficha catalográfica</label>
            <textarea
              className="textarea font-mono"
              rows="6"
              style=${{ fontSize: '12px' }}
              placeholder="Cole aqui o texto da ficha, caso a biblioteca tenha fornecido em formato de texto..."
              value=${(p.fichaCatalografica && p.fichaCatalografica.texto) || ''}
              onChange=${(e) => set('fichaCatalografica', { ...(p.fichaCatalografica || {}), texto: e.target.value })}
            />
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif-academic text-lg">Resumo <span className="text-xs text-red-600 font-normal">(obrigatório)</span></h2>
            <span className=${"text-xs " + (palavrasResumo >= 150 && palavrasResumo <= 500 ? 'text-green-700' : 'text-amber-700')}>
              ${palavrasResumo} palavras (150-500 recomendado)
            </span>
          </div>
          <textarea className="textarea" rows="8" placeholder="Texto do resumo em parágrafo único, espaçamento simples..." value=${resumo.texto || ''} onChange=${(e) => set('resumo', { ...resumo, texto: e.target.value })}/>
          <div className="mt-3">
            <label className="label">Palavras-chave (3 a 5, separadas por ;)</label>
            <input
              className="input"
              value=${(resumo.palavrasChave || []).join('; ')}
              placeholder="consultoria; gestão; fluxo de caixa"
              onChange=${(e) => set('resumo', { ...resumo, palavrasChave: e.target.value.split(/[;,]/).map(s => s.trim()).filter(Boolean) })}
            />
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif-academic text-lg">Abstract <span className="text-xs text-red-600 font-normal">(obrigatório)</span></h2>
            <span className=${"text-xs " + (palavrasAbstract >= 150 && palavrasAbstract <= 500 ? 'text-green-700' : 'text-amber-700')}>
              ${palavrasAbstract} words
            </span>
          </div>
          <textarea className="textarea italic" rows="8" placeholder="Abstract text..." value=${abstract.texto || ''} onChange=${(e) => set('abstract', { ...abstract, texto: e.target.value })}/>
          <div className="mt-3">
            <label className="label">Keywords (3 to 5, separated by ;)</label>
            <input
              className="input"
              value=${(abstract.keywords || []).join('; ')}
              placeholder="consulting; management; cash flow"
              onChange=${(e) => set('abstract', { ...abstract, keywords: e.target.value.split(/[;,]/).map(s => s.trim()).filter(Boolean) })}
            />
          </div>
        </section>
      </div>
    `;
  }

  // ============================================================
  // ESTRUTURA — árvore de seções + editor de conteúdo
  // ============================================================
  function EstruturaPanel({ projeto, dispatch, secaoSelecionada, setSecaoSelecionada }) {
    const todasSecoes = useMemo(() => window.TCC.abnt.achatar(projeto.secoes || []), [projeto.secoes]);
    const secAtual = secaoSelecionada ? todasSecoes.find(s => s.id === secaoSelecionada) : null;
    const textareaRef = useRef(null);
    const [menuInserir, setMenuInserir] = useState(null); // 'visual' | 'ref' | null

    function renderTree(secoes, depth = 0) {
      return secoes.map(s => html`
        <div key=${s.id}>
          <div
            className=${"section-tree-item flex items-center gap-2 py-1.5 pr-2 cursor-pointer rounded " + (secaoSelecionada === s.id ? 'active' : '')}
            style=${{ paddingLeft: `${depth * 16 + 12}px` }}
            onClick=${() => setSecaoSelecionada(s.id)}
          >
            <span className="font-mono text-xs text-slate-500 w-12">${s.numero}</span>
            <span className=${"text-sm flex-1 truncate " + (s.nivel === 1 ? 'font-bold uppercase' : s.nivel === 2 ? 'font-medium' : '')}>${s.titulo}</span>
            <div className="flex items-center opacity-0 group-hover:opacity-100">
              <button title="Mover para cima" className="text-slate-500 hover:text-slate-900 px-1" onClick=${(e) => { e.stopPropagation(); dispatch({ type: 'MOVER_SECAO', id: s.id, direcao: 'cima' }); }}>↑</button>
              <button title="Mover para baixo" className="text-slate-500 hover:text-slate-900 px-1" onClick=${(e) => { e.stopPropagation(); dispatch({ type: 'MOVER_SECAO', id: s.id, direcao: 'baixo' }); }}>↓</button>
              <button title="Adicionar subseção" className="text-blue-700 hover:text-blue-900 px-1" onClick=${(e) => { e.stopPropagation(); dispatch({ type: 'ADICIONAR_SUBSECAO', idPai: s.id }); }}>+</button>
              <button title="Remover" className="text-red-600 hover:text-red-800 px-1" onClick=${(e) => { e.stopPropagation(); if (confirm(`Remover "${s.titulo}" e todas as subseções?`)) dispatch({ type: 'REMOVER_SECAO', id: s.id }); }}>✕</button>
            </div>
          </div>
          ${s.filhos && s.filhos.length > 0 && renderTree(s.filhos, depth + 1)}
        </div>
      `);
    }

    // Insere um marcador na posição do cursor do textarea
    function inserirNoCursor(marcador) {
      const ta = textareaRef.current;
      const conteudo = secAtual.conteudo || '';
      let pos = conteudo.length;
      if (ta && typeof ta.selectionStart === 'number') pos = ta.selectionStart;
      const novo = conteudo.slice(0, pos) + marcador + conteudo.slice(pos);
      dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { conteudo: novo } });
      setMenuInserir(null);
      setTimeout(() => {
        if (ta) {
          ta.focus();
          const novaPos = pos + marcador.length;
          ta.setSelectionRange(novaPos, novaPos);
        }
      }, 30);
    }

    // Notas de rodapé
    const notas = (secAtual && secAtual.notas) || [];
    function adicionarNota() {
      const novaNota = { id: 'nota_' + Math.random().toString(36).slice(2, 8), texto: '' };
      dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { notas: [...notas, novaNota] } });
      inserirNoCursor(`[[nota:${novaNota.id}]]`);
    }
    function editarNota(id, texto) {
      dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { notas: notas.map(n => n.id === id ? { ...n, texto } : n) } });
    }
    function removerNota(id) {
      const conteudoLimpo = (secAtual.conteudo || '').replace(`[[nota:${id}]]`, '');
      dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { notas: notas.filter(n => n.id !== id), conteudo: conteudoLimpo } });
    }

    const visuais = projeto.visuais || [];
    const outrasSecoes = todasSecoes.filter(s => !secAtual || s.id !== secAtual.id);

    return html`
      <div className="flex flex-1 h-full fade-in">
        <div className="w-96 border-r overflow-auto bg-white" style=${{ borderColor: 'var(--rule)' }}>
          <div className="p-4 border-b sticky top-0 bg-white z-10" style=${{ borderColor: 'var(--rule)' }}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif-academic text-base font-bold">Estrutura do Trabalho</h2>
            </div>
            <button
              className="btn btn-primary text-xs w-full justify-center"
              onClick=${() => dispatch({ type: 'ADICIONAR_SECAO_IRMA', idReferencia: null, titulo: 'NOVA SEÇÃO' })}
            >+ Nova seção principal</button>
          </div>
          <div className="py-2 group">
            ${renderTree(projeto.secoes || [])}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8">
          ${secAtual ? html`
            <div className="max-w-3xl mx-auto">
              <div className="flex items-baseline gap-3 mb-2">
                <span className="font-mono text-sm text-slate-500">${secAtual.numero}</span>
                <input
                  className="text-2xl font-serif-academic font-bold flex-1 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none"
                  value=${secAtual.titulo || ''}
                  onChange=${(e) => dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { titulo: e.target.value } })}
                />
              </div>
              <div className="text-xs text-slate-500 mb-4">Nível ${secAtual.nivel} ${secAtual.nivel === 1 ? '— início de nova página' : ''}</div>

              <!-- Barra de ferramentas de inserção -->
              <div className="flex flex-wrap gap-2 mb-2 relative">
                <button className="btn btn-secondary text-xs" onClick=${adicionarNota}>＋ Nota de rodapé</button>

                <div className="relative">
                  <button className="btn btn-secondary text-xs" onClick=${() => setMenuInserir(menuInserir === 'visual' ? null : 'visual')}>
                    ＋ Inserir elemento visual ▾
                  </button>
                  ${menuInserir === 'visual' && html`
                    <div className="absolute z-50 mt-1 bg-white border rounded-lg shadow-lg p-2" style=${{ borderColor: 'var(--rule)', minWidth: '240px' }}>
                      ${visuais.length === 0 ? html`
                        <div className="text-xs text-slate-500 p-2">Nenhum elemento visual criado. Vá na aba "Elementos Visuais" para criar.</div>
                      ` : visuais.map(v => html`
                        <button
                          key=${v.id}
                          className="w-full text-left text-sm px-3 py-2 rounded hover:bg-blue-50"
                          onClick=${() => inserirNoCursor(`\n\n[[visual:${v.id}]]\n\n`)}
                        >
                          <span className="text-slate-500 text-xs mr-2">${(window.TCC.visual.tiposDisponiveis.find(t => t.id === v.tipo) || {}).icone || '▣'}</span>
                          ${v.titulo}
                        </button>
                      `)}
                    </div>
                  `}
                </div>

                <div className="relative">
                  <button className="btn btn-secondary text-xs" onClick=${() => setMenuInserir(menuInserir === 'ref' ? null : 'ref')}>
                    ＋ Referência cruzada ▾
                  </button>
                  ${menuInserir === 'ref' && html`
                    <div className="absolute z-50 mt-1 bg-white border rounded-lg shadow-lg p-2 overflow-auto" style=${{ borderColor: 'var(--rule)', minWidth: '260px', maxHeight: '300px' }}>
                      ${outrasSecoes.length === 0 ? html`
                        <div className="text-xs text-slate-500 p-2">Nenhuma outra seção disponível.</div>
                      ` : outrasSecoes.map(s => html`
                        <button
                          key=${s.id}
                          className="w-full text-left text-sm px-3 py-1.5 rounded hover:bg-blue-50"
                          onClick=${() => inserirNoCursor(`[[ref:${s.id}]]`)}
                        >
                          <span className="font-mono text-xs text-slate-500 mr-2">${s.numero}</span>${s.titulo}
                        </button>
                      `)}
                    </div>
                  `}
                </div>
              </div>

              <textarea
                ref=${textareaRef}
                className="w-full p-4 border rounded-lg font-serif-academic text-base leading-relaxed bg-white"
                style=${{ borderColor: 'var(--rule)', minHeight: '360px' }}
                placeholder="Escreva o conteúdo desta seção. Use duas quebras de linha para separar parágrafos. O recuo de 1,25cm é aplicado automaticamente.

Use os botões acima para inserir notas de rodapé, elementos visuais e referências cruzadas — eles viram marcadores no texto e são renderizados na Pré-visualização."
                value=${secAtual.conteudo || ''}
                onChange=${(e) => dispatch({ type: 'ATUALIZAR_SECAO', id: secAtual.id, patch: { conteudo: e.target.value } })}
              />

              <div className="mt-2 text-xs text-slate-500 flex justify-between items-center">
                <span>${window.TCC.abnt.contarPalavras((secAtual.conteudo || '').replace(/\[\[[^\]]+\]\]/g, ''))} palavras</span>
                <span className="flex gap-2">
                  <button className="btn btn-secondary text-xs" onClick=${() => dispatch({ type: 'ADICIONAR_SECAO_IRMA', idReferencia: secAtual.id, titulo: 'NOVA SEÇÃO' })}>+ Próxima seção</button>
                  <button className="btn btn-secondary text-xs" onClick=${() => dispatch({ type: 'ADICIONAR_SUBSECAO', idPai: secAtual.id })}>+ Subseção</button>
                </span>
              </div>

              <!-- Notas de rodapé desta seção -->
              ${notas.length > 0 && html`
                <div className="mt-6 bg-white rounded-lg border p-4" style=${{ borderColor: 'var(--rule)' }}>
                  <h3 className="font-serif-academic text-base font-bold mb-3">Notas de rodapé desta seção</h3>
                  <div className="space-y-3">
                    ${notas.map((n, i) => html`
                      <div key=${n.id} className="flex gap-2 items-start">
                        <span className="font-mono text-xs text-slate-500 mt-2" style=${{ minWidth: '20px' }}>${i + 1}</span>
                        <textarea
                          className="textarea text-sm"
                          rows="2"
                          placeholder="Texto da nota de rodapé..."
                          value=${n.texto}
                          onChange=${(e) => editarNota(n.id, e.target.value)}
                        />
                        <button className="btn btn-ghost text-red-700 text-xs" onClick=${() => removerNota(n.id)}>Remover</button>
                      </div>
                    `)}
                  </div>
                  <p className="text-xs text-slate-500 mt-3">As notas aparecem como número sobrescrito no texto e no rodapé da página (Pré-visualização e exportação DOCX).</p>
                </div>
              `}
            </div>
          ` : html`
            <div className="text-center text-slate-500 mt-32">
              <div className="text-6xl mb-4 opacity-20">⊟</div>
              <div className="font-serif-academic text-xl">Selecione uma seção à esquerda</div>
              <div className="text-sm mt-2">Ou crie uma nova seção principal para começar a escrever</div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ============================================================
  // SUMÁRIO — visualização do sumário automático
  // ============================================================
  function SumarioPanel({ projeto, setAbaAtiva }) {
    const itens = useMemo(() => window.TCC.abnt.gerarSumario(projeto.secoes || []), [projeto.secoes]);

    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Sumário</h1>
        <p className="text-slate-600 mb-6 text-sm">
          O sumário é gerado <strong>automaticamente</strong> a partir das seções criadas na aba "Estrutura do Trabalho",
          seguindo a NBR 6027:2012. Você não precisa digitá-lo — ele se atualiza sozinho conforme você escreve.
        </p>

        ${itens.length === 0 ? html`
          <div className="bg-white rounded-xl p-12 border border-dashed text-center" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-5xl mb-3 opacity-20">☰</div>
            <div className="font-serif-academic text-lg text-slate-700">Nenhuma seção criada ainda</div>
            <button className="btn btn-primary mt-4" onClick=${() => setAbaAtiva('estrutura')}>Ir para Estrutura do Trabalho</button>
          </div>
        ` : html`
          <div className="bg-white rounded-xl border shadow-sm" style=${{ borderColor: 'var(--rule)' }}>
            <div className="p-6 border-b text-center" style=${{ borderColor: 'var(--rule)' }}>
              <span className="font-serif-academic text-lg font-bold uppercase tracking-wide">Sumário</span>
            </div>
            <div className="p-6 font-serif-academic">
              ${itens.map((item, i) => html`
                <div key=${i} className="flex items-baseline mb-2" style=${{ fontWeight: item.nivel === 1 ? 700 : 400 }}>
                  <span style=${{ paddingLeft: `${(item.nivel - 1) * 20}px`, minWidth: '52px' }}>${item.numero}</span>
                  <span style=${{ textTransform: item.nivel === 1 ? 'uppercase' : 'none' }}>${item.titulo}</span>
                  <span className="flex-1 mx-2" style=${{ borderBottom: '1px dotted #999', transform: 'translateY(-3px)' }}></span>
                  <span className="font-mono text-sm">${item.pagina}</span>
                </div>
              `)}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            As páginas são estimativas. Os números exatos são recalculados na exportação final (DOCX/PDF).
          </p>
        `}
      </div>
    `;
  }

  // ============================================================
  // LISTAS DE ILUSTRAÇÕES — figuras, quadros, tabelas
  // ============================================================
  function ListasIlustracoesPanel({ projeto, dispatch, setAbaAtiva }) {
    const grupos = useMemo(() => window.TCC.abnt.gerarListasIlustracoes(projeto), [projeto.secoes, projeto.visuais]);
    const rotulos = Object.keys(grupos);
    const temAlgo = rotulos.some(r => grupos[r].length > 0);
    const gerarAtivo = !projeto.elementosPreTextuais || projeto.elementosPreTextuais.gerarListaIlustracoes !== false;

    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Listas de Ilustrações</h1>
        <p className="text-slate-600 mb-6 text-sm">
          As listas de figuras, quadros e tabelas são geradas <strong>automaticamente</strong> a partir
          dos elementos visuais que você inseriu no texto (aba Estrutura), conforme a NBR 14724.
          Cada lista mostra os itens na ordem em que aparecem no trabalho.
        </p>

        <div className="bg-white rounded-xl p-4 border shadow-sm mb-6" style=${{ borderColor: 'var(--rule)' }}>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked=${gerarAtivo}
              onChange=${(e) => dispatch({ type: 'SET_PRE_TEXTUAL', campo: 'gerarListaIlustracoes', valor: e.target.checked })}
            />
            <span className="text-sm">
              <strong>Incluir as listas de ilustrações no trabalho exportado</strong><br/>
              <span className="text-slate-600 text-xs">
                Quando ativado, as listas aparecem entre o resumo e o sumário no DOCX/PDF.
                Algumas instituições só exigem a lista quando há 5+ ilustrações — desative se for o seu caso.
              </span>
            </span>
          </label>
        </div>

        ${!temAlgo ? html`
          <div className="bg-white rounded-xl p-12 border border-dashed text-center" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-5xl mb-3 opacity-20">▦</div>
            <div className="font-serif-academic text-lg text-slate-700">Nenhuma ilustração inserida no texto ainda</div>
            <div className="text-sm text-slate-500 mt-2">
              Crie elementos visuais e insira-os nas seções para que apareçam aqui.
            </div>
            <button className="btn btn-primary mt-4" onClick=${() => setAbaAtiva('visuais')}>Ir para Elementos Visuais</button>
          </div>
        ` : rotulos.filter(r => grupos[r].length > 0).map(rot => html`
          <div key=${rot} className="bg-white rounded-xl border shadow-sm mb-6" style=${{ borderColor: 'var(--rule)' }}>
            <div className="p-5 border-b text-center" style=${{ borderColor: 'var(--rule)' }}>
              <span className="font-serif-academic text-base font-bold uppercase tracking-wide">
                Lista de ${rot === 'Figura' ? 'Figuras' : rot === 'Quadro' ? 'Quadros' : rot === 'Tabela' ? 'Tabelas' : rot + 's'}
              </span>
            </div>
            <div className="p-5 font-serif-academic">
              ${grupos[rot].map((item, i) => html`
                <div key=${i} className="flex items-baseline mb-2">
                  <span style=${{ minWidth: '90px' }}>${item.rotulo} ${item.numero}</span>
                  <span>${item.titulo || '(sem título)'}</span>
                  <span className="flex-1 mx-2" style=${{ borderBottom: '1px dotted #999', transform: 'translateY(-3px)' }}></span>
                  <span className="font-mono text-sm text-slate-400">—</span>
                </div>
              `)}
            </div>
          </div>
        `)}
      </div>
    `;
  }

  // ============================================================
  // VISUAIS — gerenciamento de elementos visuais (SWOT, etc.)
  // ============================================================
  function VisualsPanel({ projeto, dispatch }) {
    const [editandoId, setEditandoId] = useState(null);
    const [novoTipo, setNovoTipo] = useState(null);
    const visuais = projeto.visuais || [];
    const visualAtual = editandoId ? visuais.find(v => v.id === editandoId) : null;

    function criarVisual(tipo) {
      const dadosPadrao = {
        'swot': { S: ['Forças identificadas'], W: ['Fraquezas identificadas'], O: ['Oportunidades'], T: ['Ameaças'], cores: { S: '#15803d', W: '#b91c1c', O: '#2563eb', T: '#b45309' } },
        'organograma': { raiz: { texto: 'Diretoria', filhos: [{ texto: 'Gerência', filhos: [] }] }, cor: '#003d7a' },
        'cronograma': { cabecalho: ['Atividade', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'], linhas: [{ atividade: 'Revisão de literatura', marcacoes: [true, true, false, false, false, false] }, { atividade: 'Coleta de dados', marcacoes: [false, true, true, true, false, false] }], cor: '#003d7a' },
        'grafico-barras': { titulo: 'Indicadores', tituloEixoY: 'Valor', itens: [{ rotulo: 'Jan', valor: 100 }, { rotulo: 'Fev', valor: 150 }, { rotulo: 'Mar', valor: 120 }], cor: '#003d7a', multicor: false },
        'grafico-pizza': { titulo: 'Distribuição', itens: [{ rotulo: 'Categoria A', valor: 40 }, { rotulo: 'Categoria B', valor: 35 }, { rotulo: 'Categoria C', valor: 25 }] },
        'grafico-linha': { titulo: 'Evolução', tituloEixoY: 'Valor', itens: [{ rotulo: 'Jan', valor: 100 }, { rotulo: 'Fev', valor: 130 }, { rotulo: 'Mar', valor: 115 }, { rotulo: 'Abr', valor: 160 }], cor: '#003d7a' },
        'tabela': { cabecalho: ['Indicador', 'Valor Atual', 'Meta'], linhas: [['', '', ''], ['', '', '']] },
        'fluxograma': { passos: [{ texto: 'Início', tipo: 'inicio' }, { texto: 'Processo', tipo: 'processo' }, { texto: 'Fim', tipo: 'fim' }], cor: '#003d7a' },
        'imagem': { src: null, largura: 80 }
      };
      const tipoInfo = window.TCC.visual.tiposDisponiveis.find(t => t.id === tipo);
      const novo = {
        id: window.TCC.state.uid(),
        tipo,
        rotuloABNT: (tipo === 'tabela') ? 'Tabela' : (tipo === 'imagem' || tipo === 'grafico-barras' || tipo === 'grafico-pizza' || tipo === 'grafico-linha' || tipo === 'organograma' || tipo === 'fluxograma') ? 'Figura' : 'Quadro',
        titulo: tipoInfo ? tipoInfo.nome : tipo,
        dados: dadosPadrao[tipo] || {},
        fonte: 'Elaborado pelos autores.',
        orientacao: 'retrato' // 'retrato' | 'paisagem'
      };
      dispatch({ type: 'ADICIONAR_VISUAL', visual: novo });
      setEditandoId(novo.id);
      setNovoTipo(null);
    }

    function getEditor(tipo) {
      const V = window.TCC.visual;
      const map = {
        'swot': V.SwotEditor, 'organograma': V.OrganogramaEditor, 'cronograma': V.CronogramaEditor,
        'grafico-barras': V.GraficoBarrasEditor, 'grafico-pizza': V.GraficoPizzaEditor,
        'grafico-linha': V.GraficoLinhaEditor, 'tabela': V.TabelaEditor,
        'fluxograma': V.FluxogramaEditor, 'imagem': V.ImagemEditor
      };
      return map[tipo] || null;
    }

    if (visualAtual) {
      const Editor = getEditor(visualAtual.tipo);
      const tipoInfo = window.TCC.visual.tiposDisponiveis.find(t => t.id === visualAtual.tipo);
      return html`
        <div className="flex flex-1 h-full fade-in">
          <div className="flex-1 overflow-auto p-8">
            <div className="max-w-5xl mx-auto">
              <button onClick=${() => setEditandoId(null)} className="btn btn-ghost text-sm mb-4">← Voltar para lista</button>
              <div className="bg-white rounded-xl p-6 border shadow-sm" style=${{ borderColor: 'var(--rule)' }}>
                <div className="mb-4 flex items-baseline gap-3">
                  <span className="font-mono text-xs uppercase text-slate-500">${tipoInfo ? tipoInfo.nome : visualAtual.tipo}</span>
                  <input
                    className="text-2xl font-serif-academic font-bold flex-1 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none"
                    value=${visualAtual.titulo}
                    onChange=${(e) => dispatch({ type: 'ATUALIZAR_VISUAL', id: visualAtual.id, patch: { titulo: e.target.value } })}
                  />
                  <button onClick=${() => { if (confirm('Remover este elemento visual?')) { dispatch({ type: 'REMOVER_VISUAL', id: visualAtual.id }); setEditandoId(null); } }} className="btn btn-ghost text-red-700 text-sm">Remover</button>
                </div>
                ${Editor && html`<${Editor} dados=${visualAtual.dados} onChange=${(novoDados) => dispatch({ type: 'ATUALIZAR_VISUAL', id: visualAtual.id, patch: { dados: novoDados } })}/>`}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="label">Rótulo ABNT</label>
                    <select className="select" value=${visualAtual.rotuloABNT || 'Figura'} onChange=${(e) => dispatch({ type: 'ATUALIZAR_VISUAL', id: visualAtual.id, patch: { rotuloABNT: e.target.value } })}>
                      <option>Figura</option>
                      <option>Quadro</option>
                      <option>Tabela</option>
                      <option>Gráfico</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Fonte (legenda inferior)</label>
                    <input className="input" value=${visualAtual.fonte || ''} onChange=${(e) => dispatch({ type: 'ATUALIZAR_VISUAL', id: visualAtual.id, patch: { fonte: e.target.value } })}/>
                  </div>
                </div>
                <div className="mt-4 p-3 rounded-lg" style=${{ background: '#f8f5ec', border: '1px solid var(--rule)' }}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked=${visualAtual.orientacao === 'paisagem'}
                      onChange=${(e) => dispatch({ type: 'ATUALIZAR_VISUAL', id: visualAtual.id, patch: { orientacao: e.target.checked ? 'paisagem' : 'retrato' } })}
                    />
                    <span className="text-sm">
                      <strong>Exibir em página no formato Paisagem (horizontal)</strong><br/>
                      <span className="text-slate-600 text-xs">
                        Use para tabelas largas, gráficos extensos ou organogramas grandes. Na exportação,
                        este elemento ganha uma página deitada própria, com a numeração no lugar correto —
                        sem você precisar mexer em quebras de seção no Word.
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="font-semibold text-blue-900 text-sm mb-1">Como inserir este elemento no trabalho</div>
                <div className="text-sm text-blue-800">
                  Vá na aba <strong>Estrutura do Trabalho</strong>, selecione a seção desejada, posicione o cursor
                  no ponto exato onde o elemento deve aparecer e clique em <strong>"＋ Inserir elemento visual"</strong>.
                  A numeração da figura/quadro/tabela e a fonte ABNT são aplicadas automaticamente.
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    return html`
      <div className="max-w-5xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Elementos Visuais</h1>
        <p className="text-slate-600 mb-6 text-sm">
          Crie quadros, organogramas, cronogramas e gráficos — ou simplesmente <strong>envie uma imagem pronta</strong>
          (feita no Excel, Canva, ou foto de um desenho). Depois, na aba "Estrutura do Trabalho", você escolhe em
          qual seção e em que ponto cada elemento aparece. A legenda e a fonte ABNT são aplicadas automaticamente.
        </p>

        ${novoTipo === null ? html`
          <div className="mb-6">
            <button className="btn btn-primary" onClick=${() => setNovoTipo('escolha')}>+ Criar novo elemento visual</button>
          </div>
        ` : html`
          <div className="bg-white rounded-xl p-6 border shadow-sm mb-6" style=${{ borderColor: 'var(--rule)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-academic text-lg">Escolha o tipo</h3>
              <button onClick=${() => setNovoTipo(null)} className="btn btn-ghost text-sm">Cancelar</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              ${window.TCC.visual.tiposDisponiveis.map(t => html`
                <button key=${t.id} onClick=${() => criarVisual(t.id)} className="p-4 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-left transition flex items-center gap-3">
                  <div className="text-3xl" style=${{ color: 'var(--uft-blue)' }}>${t.icone}</div>
                  <div>
                    <div className="text-sm font-medium">${t.nome}</div>
                    <div className="text-xs text-slate-500">${t.descricao || ''}</div>
                  </div>
                </button>
              `)}
            </div>
          </div>
        `}

        ${visuais.length === 0 ? html`
          <div className="bg-white rounded-xl p-12 border border-dashed text-center" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-5xl mb-3 opacity-20">◰</div>
            <div className="font-serif-academic text-lg text-slate-700">Nenhum elemento visual criado ainda</div>
            <div className="text-sm text-slate-500 mt-2">Crie uma análise SWOT, um gráfico, ou envie uma imagem pronta.</div>
          </div>
        ` : html`
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${visuais.map(v => {
              const tipoInfo = window.TCC.visual.tiposDisponiveis.find(t => t.id === v.tipo);
              return html`
                <div key=${v.id} onClick=${() => setEditandoId(v.id)} className="bg-white rounded-xl p-4 border shadow-sm hover:shadow-md cursor-pointer transition" style=${{ borderColor: 'var(--rule)' }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-3xl" style=${{ color: 'var(--uft-blue)' }}>${tipoInfo ? tipoInfo.icone : '?'}</div>
                    <span className="text-xs uppercase text-slate-500 tracking-wider">${tipoInfo ? tipoInfo.nome : v.tipo}</span>
                  </div>
                  <div className="font-serif-academic text-base font-bold leading-tight">${v.titulo}</div>
                  <div className="text-xs text-slate-500 mt-2">Clique para editar →</div>
                </div>
              `;
            })}
          </div>
        `}
      </div>
    `;
  }

  // ============================================================
  // REFERÊNCIAS — cadastro e formatação automática ABNT
  // ============================================================
  function ReferencesPanel({ projeto, dispatch }) {
    const [editandoId, setEditandoId] = useState(null);
    const refs = projeto.referencias || [];
    const tipos = [
      { id: 'livro', nome: 'Livro' },
      { id: 'capitulo', nome: 'Capítulo de Livro' },
      { id: 'artigo', nome: 'Artigo em Periódico' },
      { id: 'site', nome: 'Site / Página Web' },
      { id: 'tcc', nome: 'Monografia (TCC)' },
      { id: 'dissertacao', nome: 'Dissertação (Mestrado)' },
      { id: 'tese', nome: 'Tese (Doutorado)' },
      { id: 'lei', nome: 'Lei / Documento Legal' }
    ];

    function novaRef() {
      const ref = {
        id: window.TCC.state.uid(),
        tipo: 'livro',
        autores: [{ nome: '' }],
        titulo: '',
        ano: new Date().getFullYear()
      };
      dispatch({ type: 'ADICIONAR_REFERENCIA', ref });
      setEditandoId(ref.id);
    }

    const refAtual = refs.find(r => r.id === editandoId);

    if (refAtual) {
      const upd = (patch) => dispatch({ type: 'ATUALIZAR_REFERENCIA', id: refAtual.id, patch });
      const setAutor = (i, nome) => upd({ autores: (refAtual.autores || []).map((a, idx) => idx === i ? { nome } : a) });
      const addAutor = () => upd({ autores: [...(refAtual.autores || []), { nome: '' }] });

      return html`
        <div className="max-w-3xl mx-auto p-8 fade-in">
          <button onClick=${() => setEditandoId(null)} className="btn btn-ghost text-sm mb-4">← Voltar para lista</button>
          <div className="bg-white rounded-xl p-6 border shadow-sm" style=${{ borderColor: 'var(--rule)' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Tipo</label>
                <select className="select" value=${refAtual.tipo} onChange=${(e) => upd({ tipo: e.target.value })}>
                  ${tipos.map(t => html`<option key=${t.id} value=${t.id}>${t.nome}</option>`)}
                </select>
              </div>
              <div>
                <label className="label">Ano</label>
                <input className="input" type="number" value=${refAtual.ano || ''} onChange=${(e) => upd({ ano: e.target.value })}/>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <label className="label">Autores</label>
                <button className="text-xs text-blue-700" onClick=${addAutor}>+ Adicionar autor</button>
              </div>
              ${(refAtual.autores || []).map((a, i) => html`
                <input key=${i} className="input mb-1" value=${a.nome || ''} placeholder="Nome completo (Sobrenome será destacado)" onChange=${(e) => setAutor(i, e.target.value)}/>
              `)}
              <div className="mt-2 flex items-center gap-4">
                <span className="text-xs text-slate-600">Tipo de autoria:</span>
                <label className="flex items-center gap-1 text-sm cursor-pointer">
                  <input type="radio" name=${'tipoautor-' + refAtual.id} checked=${!refAtual.autorCorporativo}
                    onChange=${() => upd({ autorCorporativo: false })}/>
                  Pessoa física
                </label>
                <label className="flex items-center gap-1 text-sm cursor-pointer">
                  <input type="radio" name=${'tipoautor-' + refAtual.id} checked=${!!refAtual.autorCorporativo}
                    onChange=${() => upd({ autorCorporativo: true })}/>
                  Instituição / governo
                </label>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                NBR 10520:2023 — autor pessoa física na citação fica em "Título" (ex: Silva, 2020);
                instituição/governo continua em CAIXA ALTA (ex: IBGE, 2021).
              </p>
            </div>

            <div className="mb-4">
              <label className="label">Título</label>
              <input className="input" value=${refAtual.titulo || ''} onChange=${(e) => upd({ titulo: e.target.value })}/>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Cidade</label>
                <input className="input" value=${refAtual.cidade || ''} onChange=${(e) => upd({ cidade: e.target.value })}/>
              </div>
              <div>
                <label className="label">${refAtual.tipo === 'artigo' ? 'Revista' : 'Editora'}</label>
                <input className="input" value=${refAtual.tipo === 'artigo' ? (refAtual.revista || '') : (refAtual.editora || '')} onChange=${(e) => upd({ [refAtual.tipo === 'artigo' ? 'revista' : 'editora']: e.target.value })}/>
              </div>
            </div>

            ${refAtual.tipo === 'artigo' && html`
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div><label className="label">Volume</label><input className="input" value=${refAtual.volume || ''} onChange=${(e) => upd({ volume: e.target.value })}/></div>
                <div><label className="label">Número</label><input className="input" value=${refAtual.numero || ''} onChange=${(e) => upd({ numero: e.target.value })}/></div>
                <div><label className="label">Páginas</label><input className="input" value=${refAtual.paginas || ''} placeholder="1-15" onChange=${(e) => upd({ paginas: e.target.value })}/></div>
              </div>
            `}

            ${(refAtual.tipo === 'site' || refAtual.tipo === 'lei') && html`
              <div className="mb-4">
                <label className="label">URL</label>
                <input className="input" value=${refAtual.url || ''} onChange=${(e) => upd({ url: e.target.value })}/>
                ${refAtual.tipo === 'site' && html`
                  <div className="mt-2">
                    <label className="label">Acessado em</label>
                    <input className="input" type="date" value=${refAtual.acessoEm || ''} onChange=${(e) => upd({ acessoEm: e.target.value })}/>
                  </div>
                `}
              </div>
            `}

            ${(refAtual.tipo === 'tcc' || refAtual.tipo === 'dissertacao' || refAtual.tipo === 'tese') && html`
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div><label className="label">Instituição</label><input className="input" value=${refAtual.instituicao || ''} onChange=${(e) => upd({ instituicao: e.target.value })}/></div>
                <div><label className="label">Páginas (folhas)</label><input className="input" type="number" value=${refAtual.paginas || ''} onChange=${(e) => upd({ paginas: e.target.value })}/></div>
              </div>
            `}

            <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 uppercase mb-2">Pré-visualização ABNT</div>
              <div className="text-sm font-serif-academic leading-relaxed" dangerouslySetInnerHTML=${{ __html: window.TCC.abnt.formatarReferencia(refAtual) }}/>
            </div>

            <div className="mt-4 flex justify-between">
              <button className="btn btn-ghost text-red-700" onClick=${() => { if (confirm('Remover esta referência?')) { dispatch({ type: 'REMOVER_REFERENCIA', id: refAtual.id }); setEditandoId(null); } }}>Remover</button>
              <button className="btn btn-primary" onClick=${() => setEditandoId(null)}>Concluído</button>
            </div>
          </div>
        </div>
      `;
    }

    const ordenadas = window.TCC.abnt.ordenarReferencias(refs);
    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Referências</h1>
        <p className="text-slate-600 mb-6 text-sm">Cadastre as fontes citadas. A formatação ABNT (NBR 6023:2018) é aplicada automaticamente. As referências são ordenadas alfabeticamente pelo sobrenome do autor.</p>

        <button className="btn btn-primary mb-6" onClick=${novaRef}>+ Nova referência</button>

        ${refs.length === 0 ? html`
          <div className="bg-white rounded-xl p-12 border border-dashed text-center" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-5xl mb-3 opacity-20">⚞</div>
            <div className="font-serif-academic text-lg text-slate-700">Nenhuma referência cadastrada</div>
          </div>
        ` : html`
          <div className="space-y-2">
            ${ordenadas.map(r => html`
              <div key=${r.id} onClick=${() => setEditandoId(r.id)} className="bg-white p-3 border rounded-lg cursor-pointer hover:shadow-sm hover:border-blue-300 transition" style=${{ borderColor: 'var(--rule)' }}>
                <div className="text-xs text-slate-500 uppercase mb-1">${(tipos.find(t => t.id === r.tipo) || {}).nome || r.tipo}</div>
                <div className="text-sm font-serif-academic" dangerouslySetInnerHTML=${{ __html: window.TCC.abnt.formatarReferencia(r) }}/>
              </div>
            `)}
          </div>
        `}
      </div>
    `;
  }

  // ============================================================
  // PREVIEW ABNT — renderização visual do trabalho
  // ============================================================
  function PreviewABNT({ projeto }) {
    const m = projeto.metadata;
    const pre = projeto.elementosPreTextuais;
    const sumarioItens = useMemo(() => window.TCC.abnt.gerarSumario(projeto.secoes || []), [projeto.secoes]);
    const refsOrdenadas = useMemo(() => window.TCC.abnt.ordenarReferencias(projeto.referencias || []), [projeto.referencias]);
    const indice = useMemo(() => window.TCC.abnt.indexarMarcadores(projeto), [projeto.secoes, projeto.visuais]);
    const flat = useMemo(() => window.TCC.abnt.achatar(projeto.secoes || []), [projeto.secoes]);

    // Renderiza um trecho de texto com marcadores embutidos
    function renderTextoComMarcadores(texto, keyBase) {
      const segmentos = window.TCC.abnt.segmentarConteudo(texto);
      const partes = [];
      segmentos.forEach((seg, i) => {
        if (seg.tipo === 'texto') {
          partes.push(html`<${Fragment} key=${keyBase + '-t' + i}>${seg.valor}</${Fragment}>`);
        } else if (seg.tipo === 'nota') {
          const num = indice.notas[seg.id];
          if (num) partes.push(html`<sup key=${keyBase + '-n' + i} style=${{ fontWeight: 'bold' }}>${num}</sup>`);
        } else if (seg.tipo === 'ref') {
          const alvo = flat.find(s => s.id === seg.id);
          partes.push(html`<span key=${keyBase + '-r' + i}>${alvo ? `seção ${alvo.numero}` : 'seção'}</span>`);
        }
        // 'visual' é tratado em nível de bloco, não inline
      });
      return partes;
    }

    // Renderiza o conteúdo de uma seção (parágrafos + visuais em bloco)
    function renderConteudoSecao(sec) {
      const conteudo = sec.conteudo || '';
      // separa em blocos por visual
      const segmentos = window.TCC.abnt.segmentarConteudo(conteudo);
      const blocos = [];
      let textoAcumulado = '';
      let bi = 0;

      function despejarTexto() {
        if (!textoAcumulado.trim()) { textoAcumulado = ''; return; }
        const paras = textoAcumulado.split(/\n\n+/);
        paras.forEach((par, pi) => {
          if (par.trim()) {
            blocos.push(html`<p key=${sec.id + '-p' + (bi++)}>${renderTextoComMarcadores(par.trim(), sec.id + '-p' + pi)}</p>`);
          }
        });
        textoAcumulado = '';
      }

      segmentos.forEach(seg => {
        if (seg.tipo === 'visual') {
          despejarTexto();
          const v = (projeto.visuais || []).find(x => x.id === seg.id);
          const info = indice.visuais[seg.id];
          if (v) {
            blocos.push(html`
              <div key=${sec.id + '-v' + (bi++)}>
                <${window.TCC.visual.VisualPreview} visual=${v} numero=${info ? info.numero : null} rotulo=${info ? info.rotulo : null}/>
              </div>
            `);
          }
        } else if (seg.tipo === 'texto') {
          textoAcumulado += seg.valor;
        } else if (seg.tipo === 'nota') {
          textoAcumulado += `[[nota:${seg.id}]]`;
        } else if (seg.tipo === 'ref') {
          textoAcumulado += `[[ref:${seg.id}]]`;
        }
      });
      despejarTexto();
      return blocos;
    }

    // Coleta notas de rodapé de uma seção e seus filhos
    function coletarNotas(sec, acc) {
      const conteudo = sec.conteudo || '';
      const regex = /\[\[nota:([^\]]+)\]\]/g;
      let mm;
      while ((mm = regex.exec(conteudo)) !== null) {
        const nota = ((sec.notas || []).find(n => n.id === mm[1]));
        if (nota && indice.notas[mm[1]]) {
          acc.push({ numero: indice.notas[mm[1]], texto: nota.texto });
        }
      }
      (sec.filhos || []).forEach(f => coletarNotas(f, acc));
      return acc;
    }

    function renderSecao(sec) {
      const Heading = sec.nivel === 1 ? 'h1' : sec.nivel === 2 ? 'h2' : sec.nivel === 3 ? 'h3' : 'h4';
      return html`
        <${Fragment} key=${sec.id}>
          <${Heading}>${sec.numero} ${sec.nivel === 1 ? (sec.titulo || '').toUpperCase() : sec.titulo}</${Heading}>
          ${renderConteudoSecao(sec)}
          ${(sec.filhos || []).map(renderSecao)}
        </${Fragment}>
      `;
    }

    const mostrarLogo = projeto.config && projeto.config.mostrarLogoNaCapa !== false && m.logo;

    return html`
      <div className="overflow-auto h-full bg-slate-100 py-6" id="print-area">
        <div className="text-center mb-4 print:hidden">
          <span className="inline-block bg-white px-3 py-1 rounded text-xs text-slate-600 border" style=${{ borderColor: 'var(--rule)' }}>
            Pré-visualização ABNT — margens 3-2-2-3cm · ${m.fonte || 'Times'} 12pt · espaçamento 1,5
          </span>
        </div>

        <!-- CAPA -->
        <div className="abnt-page">
          ${mostrarLogo && html`
            <div style=${{ textAlign: 'center', marginBottom: '12pt' }}>
              <img src=${m.logo} alt="Logo" style=${{ maxHeight: '90px', maxWidth: '160px', objectFit: 'contain' }}/>
            </div>
          `}
          <div style=${{ textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.universidade}</p>
            ${m.campus && html`<p style=${{ textIndent: 0, marginBottom: '0' }}>${m.campus}</p>`}
            ${m.curso && html`<p style=${{ textIndent: 0, marginBottom: '0' }}>${m.curso}</p>`}
          </div>
          <div style=${{ marginTop: mostrarLogo ? '7rem' : '10rem', textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            ${(m.autores || []).map((a, i) => html`<p key=${i} style=${{ textIndent: 0, marginBottom: '0' }}>${a.nome}</p>`)}
          </div>
          <div style=${{ marginTop: '8rem', textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.titulo}</p>
            ${m.subtitulo && html`<p style=${{ textIndent: 0, marginBottom: '0', textTransform: 'none' }}>${m.subtitulo}</p>`}
          </div>
          <div style=${{ position: 'absolute', bottom: '20mm', left: 0, right: 0, textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.cidade}</p>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.ano}</p>
          </div>
        </div>

        <!-- FOLHA DE ROSTO -->
        <div className="abnt-page">
          <div style=${{ textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            ${(m.autores || []).map((a, i) => html`<p key=${i} style=${{ textIndent: 0, marginBottom: '0' }}>${a.nome}</p>`)}
          </div>
          <div style=${{ marginTop: '10rem', textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.titulo}</p>
            ${m.subtitulo && html`<p style=${{ textIndent: 0, marginBottom: '0', textTransform: 'none' }}>${m.subtitulo}</p>`}
          </div>
          <div style=${{ marginTop: '4rem', marginLeft: '8cm', fontSize: '10pt', lineHeight: 1 }}>
            <p style=${{ textIndent: 0, textAlign: 'justify', marginBottom: '8pt' }}>${m.naturezaTrabalho}</p>
            ${m.orientador.nome && html`<p style=${{ textIndent: 0, marginBottom: '4pt' }}>Orientador(a): ${m.orientador.titulacao} ${m.orientador.nome}</p>`}
            ${m.coorientador.nome && html`<p style=${{ textIndent: 0, marginBottom: '0' }}>Coorientador(a): ${m.coorientador.titulacao} ${m.coorientador.nome}</p>`}
          </div>
          <div style=${{ position: 'absolute', bottom: '20mm', left: 0, right: 0, textAlign: 'center', fontWeight: 'bold', textTransform: 'uppercase' }}>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.cidade}</p>
            <p style=${{ textIndent: 0, marginBottom: '0' }}>${m.ano}</p>
          </div>
        </div>

        <!-- RESUMO -->
        ${pre.resumo.texto && html`
          <div className="abnt-page">
            <p className="resumo-titulo">RESUMO</p>
            <div className="resumo-corpo">
              ${(pre.resumo.texto || '').split(/\n\n+/).map((par, i) => par.trim() ? html`<p key=${i} style=${{ textIndent: 0, lineHeight: 1 }}>${par.trim()}</p>` : null)}
              ${pre.resumo.palavrasChave && pre.resumo.palavrasChave.length > 0 && html`
                <p style=${{ textIndent: 0, marginTop: '12pt', lineHeight: 1 }}><strong>Palavras-chave:</strong> ${pre.resumo.palavrasChave.join('; ')}.</p>
              `}
            </div>
          </div>
        `}

        <!-- ABSTRACT -->
        ${pre.abstract.texto && html`
          <div className="abnt-page">
            <p className="resumo-titulo">ABSTRACT</p>
            <div className="resumo-corpo" style=${{ fontStyle: 'italic' }}>
              ${(pre.abstract.texto || '').split(/\n\n+/).map((par, i) => par.trim() ? html`<p key=${i} style=${{ textIndent: 0, lineHeight: 1 }}>${par.trim()}</p>` : null)}
              ${pre.abstract.keywords && pre.abstract.keywords.length > 0 && html`
                <p style=${{ textIndent: 0, marginTop: '12pt', lineHeight: 1 }}><strong>Keywords:</strong> ${pre.abstract.keywords.join('; ')}.</p>
              `}
            </div>
          </div>
        `}

        <!-- SUMÁRIO -->
        <div className="abnt-page">
          <p className="resumo-titulo">SUMÁRIO</p>
          <div>
            ${sumarioItens.map((item, i) => html`
              <div key=${i} style=${{ display: 'flex', alignItems: 'baseline', marginBottom: '4pt', fontWeight: item.nivel === 1 ? 'bold' : 'normal', textIndent: 0 }}>
                <span style=${{ paddingLeft: `${(item.nivel - 1) * 16}px`, minWidth: '40px' }}>${item.numero}</span>
                <span style=${{ marginLeft: '8pt', textTransform: item.nivel === 1 ? 'uppercase' : 'none' }}>${item.titulo}</span>
                <span style=${{ flex: 1, borderBottom: '1px dotted #888', margin: '0 4pt 4pt 4pt' }}></span>
                <span>${item.pagina}</span>
              </div>
            `)}
          </div>
        </div>

        <!-- TEXTUAIS -->
        ${(projeto.secoes || []).map(sec => {
          const notasSec = coletarNotas(sec, []);
          return html`
            <div className="abnt-page" key=${sec.id}>
              <div className="page-num">${sec.numero}</div>
              ${renderSecao(sec)}
              ${notasSec.length > 0 && html`
                <div style=${{ marginTop: '24pt', borderTop: '1px solid #000', paddingTop: '6pt', fontSize: '10pt', lineHeight: 1 }}>
                  ${notasSec.map(n => html`
                    <p key=${n.numero} style=${{ textIndent: 0, marginBottom: '4pt', lineHeight: 1 }}>
                      <sup>${n.numero}</sup> ${n.texto}
                    </p>
                  `)}
                </div>
              `}
            </div>
          `;
        })}

        <!-- REFERÊNCIAS -->
        ${refsOrdenadas.length > 0 && html`
          <div className="abnt-page">
            <h1>REFERÊNCIAS</h1>
            ${refsOrdenadas.map(r => html`
              <p key=${r.id} style=${{ textIndent: 0, lineHeight: 1, marginBottom: '12pt' }} dangerouslySetInnerHTML=${{ __html: window.TCC.abnt.formatarReferencia(r) }}/>
            `)}
          </div>
        `}
      </div>
    `;
  }

  // ============================================================
  // PRESENTATION MODE — dashboard para defesa
  // ============================================================
  function PresentationMode({ projeto }) {
    const [slide, setSlide] = useState(0);
    const swot = (projeto.visuais || []).find(v => v.tipo === 'swot');
    const indicadores = (projeto.visuais || []).filter(v => v.tipo === 'grafico-barras');
    const cronograma = (projeto.visuais || []).find(v => v.tipo === 'cronograma');
    const principais = (projeto.secoes || []).slice(0, 6);

    const slides = [
      { id: 'capa', label: 'Capa' },
      { id: 'objetivos', label: 'Objetivos' },
      { id: 'metodologia', label: 'Metodologia' },
      { id: 'swot', label: 'Análise SWOT' },
      { id: 'indicadores', label: 'Indicadores' },
      { id: 'cronograma', label: 'Cronograma' },
      { id: 'conclusoes', label: 'Conclusões' }
    ];

    function buscarPorPalavra(palavras) {
      const flat = window.TCC.abnt.achatar(projeto.secoes || []);
      for (const p of palavras) {
        const found = flat.find(s => new RegExp(p, 'i').test(s.titulo));
        if (found) return found;
      }
      return null;
    }

    const objetivos = buscarPorPalavra(['objetivo']);
    const metodologia = buscarPorPalavra(['metodologia', 'método']);
    const conclusoes = buscarPorPalavra(['considera', 'conclus']);

    return html`
      <div className="h-full flex flex-col" style=${{ background: 'linear-gradient(135deg, #003d7a 0%, #001a3a 100%)' }}>
        <div className="px-8 py-4 flex items-center justify-between bg-white/5 backdrop-blur">
          <div className="text-white font-serif-academic text-lg">${projeto.metadata.titulo || 'Apresentação'}</div>
          <div className="flex items-center gap-3">
            ${slides.map((s, i) => html`
              <button key=${s.id} onClick=${() => setSlide(i)} className=${"px-3 py-1 text-xs rounded " + (slide === i ? 'bg-white text-blue-900 font-semibold' : 'text-white/70 hover:text-white')}>${s.label}</button>
            `)}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-12 fade-in">
          ${slide === 0 && html`
            <div className="max-w-4xl mx-auto text-center text-white py-20">
              <div className="font-serif-academic text-xs tracking-[0.3em] mb-6 opacity-70">${projeto.metadata.universidade}</div>
              <div className="font-serif-academic text-5xl font-bold mb-6 leading-tight">${projeto.metadata.titulo}</div>
              ${projeto.metadata.subtitulo && html`<div className="font-serif-academic text-2xl mb-8 opacity-90 italic">${projeto.metadata.subtitulo}</div>`}
              <div className="text-sm uppercase tracking-widest opacity-80 mb-2">${projeto.metadata.tipoTrabalho}</div>
              <div className="text-lg mt-10">${(projeto.metadata.autores || []).map(a => a.nome).join(' · ')}</div>
              <div className="text-sm opacity-70 mt-3">Orientação: ${projeto.metadata.orientador.titulacao} ${projeto.metadata.orientador.nome}</div>
              <div className="text-xs uppercase tracking-widest opacity-60 mt-12">${projeto.metadata.cidade} · ${projeto.metadata.ano}</div>
            </div>
          `}

          ${slide === 1 && html`
            <div className="max-w-4xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Objetivos</div>
              <div className="font-serif-academic text-4xl mb-8">${objetivos ? objetivos.titulo : 'Objetivos do trabalho'}</div>
              <div className="dashboard-card text-slate-900">
                <div className="font-serif-academic text-base leading-relaxed">
                  ${objetivos && objetivos.conteudo
                    ? objetivos.conteudo.split(/\n\n+/).map((p, i) => html`<p key=${i} className="mb-3">${p}</p>`)
                    : html`<p className="text-slate-500 italic">Crie uma seção "Objetivos" na aba Estrutura para que apareça aqui.</p>`}
                </div>
              </div>
            </div>
          `}

          ${slide === 2 && html`
            <div className="max-w-4xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Metodologia</div>
              <div className="font-serif-academic text-4xl mb-8">${metodologia ? metodologia.titulo : 'Procedimentos metodológicos'}</div>
              <div className="dashboard-card text-slate-900">
                <div className="font-serif-academic text-base leading-relaxed">
                  ${metodologia && metodologia.conteudo
                    ? metodologia.conteudo.split(/\n\n+/).map((p, i) => html`<p key=${i} className="mb-3">${p}</p>`)
                    : html`<p className="text-slate-500 italic">Adicione uma seção "Metodologia" para apresentar aqui.</p>`}
                </div>
              </div>
            </div>
          `}

          ${slide === 3 && html`
            <div className="max-w-5xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Diagnóstico Estratégico</div>
              <div className="font-serif-academic text-4xl mb-8">${swot ? swot.titulo : 'Análise SWOT'}</div>
              ${swot ? html`
                <div className="swot-grid" style=${{ aspectRatio: 1.6 }}>
                  ${['S', 'W', 'O', 'T'].map(k => {
                    const labels = { S: 'FORÇAS', W: 'FRAQUEZAS', O: 'OPORTUNIDADES', T: 'AMEAÇAS' };
                    return html`
                      <div key=${k} className=${"swot-quad " + k}>
                        <div className="font-serif-academic text-lg font-bold mb-3 tracking-wide">${labels[k]}</div>
                        <ul className="space-y-2 text-sm flex-1">
                          ${((swot.dados && swot.dados[k]) || []).map((item, i) => html`<li key=${i}>• ${item}</li>`)}
                        </ul>
                      </div>
                    `;
                  })}
                </div>
              ` : html`<div className="dashboard-card text-slate-700">Crie uma análise SWOT na aba "Elementos Visuais" para vê-la aqui em formato apresentação.</div>`}
            </div>
          `}

          ${slide === 4 && html`
            <div className="max-w-5xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Performance</div>
              <div className="font-serif-academic text-4xl mb-8">Indicadores</div>
              ${indicadores.length > 0 ? html`
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  ${indicadores.map(ind => html`
                    <div key=${ind.id} className="dashboard-card text-slate-900">
                      <div className="font-serif-academic text-lg mb-4">${ind.titulo}</div>
                      <${window.TCC.visual.VisualPreview} visual=${ind}/>
                    </div>
                  `)}
                </div>
              ` : html`<div className="dashboard-card text-slate-700">Crie gráficos de barras em "Elementos Visuais" para apresentar indicadores.</div>`}
            </div>
          `}

          ${slide === 5 && html`
            <div className="max-w-5xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Planejamento</div>
              <div className="font-serif-academic text-4xl mb-8">${cronograma ? cronograma.titulo : 'Cronograma'}</div>
              ${cronograma ? html`
                <div className="dashboard-card text-slate-900">
                  <${window.TCC.visual.VisualPreview} visual=${cronograma}/>
                </div>
              ` : html`<div className="dashboard-card text-slate-700">Crie um cronograma em "Elementos Visuais".</div>`}
            </div>
          `}

          ${slide === 6 && html`
            <div className="max-w-4xl mx-auto text-white">
              <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Considerações Finais</div>
              <div className="font-serif-academic text-4xl mb-8">${conclusoes ? conclusoes.titulo : 'Conclusões'}</div>
              <div className="dashboard-card text-slate-900">
                <div className="font-serif-academic text-base leading-relaxed">
                  ${conclusoes && conclusoes.conteudo
                    ? conclusoes.conteudo.split(/\n\n+/).map((p, i) => html`<p key=${i} className="mb-3">${p}</p>`)
                    : html`<p className="text-slate-500 italic">Adicione uma seção "Considerações Finais" para apresentá-la aqui.</p>`}
                </div>
              </div>
              <div className="text-center mt-12 opacity-70 italic font-serif-academic">Obrigado pela atenção.</div>
            </div>
          `}
        </div>

        <div className="p-4 bg-white/5 backdrop-blur flex items-center justify-between">
          <button onClick=${() => setSlide(Math.max(0, slide - 1))} disabled=${slide === 0} className="btn btn-secondary text-sm disabled:opacity-30">← Anterior</button>
          <div className="text-white/80 text-sm font-mono">${slide + 1} / ${slides.length}</div>
          <button onClick=${() => setSlide(Math.min(slides.length - 1, slide + 1))} disabled=${slide === slides.length - 1} className="btn btn-secondary text-sm disabled:opacity-30">Próximo →</button>
        </div>
      </div>
    `;
  }

  // ============================================================
  // EXPORT PANEL
  // ============================================================
  function ExportPanel({ projeto }) {
    const [status, setStatus] = useState(null);
    const validacao = useMemo(() => window.TCC.abnt.validarProjeto(projeto), [projeto]);

    async function exportar(formato) {
      try {
        setStatus({ tipo: 'progresso', msg: `Gerando ${formato.toUpperCase()}...` });
        const fn = formato === 'docx' ? window.TCC.exports.exportarDOCX
                 : formato === 'pdf' ? window.TCC.exports.exportarPDF
                 : window.TCC.exports.exportarODT;
        await fn(projeto);
        setStatus({ tipo: 'sucesso', msg: `Arquivo ${formato.toUpperCase()} gerado e baixado!` });
        setTimeout(() => setStatus(null), 3500);
      } catch (e) {
        console.error(e);
        setStatus({ tipo: 'erro', msg: `Erro ao gerar: ${e.message}` });
      }
    }

    return html`
      <div className="max-w-4xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Exportar Trabalho</h1>
        <p className="text-slate-600 mb-8 text-sm">Gere o trabalho formatado em ABNT conforme o Manual UFT. Os arquivos baixam diretamente para sua pasta de Downloads.</p>

        ${(validacao.erros.length > 0 || validacao.avisos.length > 0) && html`
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
              <span className="text-xl">⚠</span> Verificação de conformidade
            </div>
            ${validacao.erros.map((e, i) => html`<div key=${i} className="text-sm text-red-800 flex items-start gap-2 mb-1"><span>✕</span> ${e}</div>`)}
            ${validacao.avisos.map((a, i) => html`<div key=${i} className="text-sm text-amber-800 flex items-start gap-2 mb-1"><span>⚠</span> ${a}</div>`)}
          </div>
        `}

        ${status && html`
          <div className=${"rounded-xl p-4 mb-6 border " +
            (status.tipo === 'sucesso' ? 'bg-green-50 border-green-200 text-green-900' :
             status.tipo === 'erro' ? 'bg-red-50 border-red-200 text-red-900' :
             'bg-blue-50 border-blue-200 text-blue-900')}>
            ${status.msg}
          </div>
        `}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick=${() => exportar('docx')} className="bg-white p-6 rounded-xl border hover:shadow-lg transition text-left group" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-4xl mb-3" style=${{ color: '#2b579a' }}>⎚</div>
            <div className="font-serif-academic text-xl font-bold mb-1">Microsoft Word</div>
            <div className="text-xs text-slate-500 mb-4">.docx — edição posterior no Word ou LibreOffice</div>
            <div className="text-sm text-blue-700 group-hover:text-blue-900">Exportar DOCX →</div>
          </button>

          <button onClick=${() => exportar('pdf')} className="bg-white p-6 rounded-xl border hover:shadow-lg transition text-left group" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-4xl mb-3" style=${{ color: '#b30b00' }}>⎙</div>
            <div className="font-serif-academic text-xl font-bold mb-1">PDF</div>
            <div className="text-xs text-slate-500 mb-4">.pdf — versão final para entrega</div>
            <div className="text-sm text-blue-700 group-hover:text-blue-900">Exportar PDF →</div>
          </button>

          <button onClick=${() => exportar('odt')} className="bg-white p-6 rounded-xl border hover:shadow-lg transition text-left group" style=${{ borderColor: 'var(--rule)' }}>
            <div className="text-4xl mb-3" style=${{ color: '#18a303' }}>◇</div>
            <div className="font-serif-academic text-xl font-bold mb-1">LibreOffice</div>
            <div className="text-xs text-slate-500 mb-4">.fodt — formato aberto, abre no LibreOffice Writer</div>
            <div className="text-sm text-blue-700 group-hover:text-blue-900">Exportar ODT →</div>
          </button>
        </div>

        <div className="mt-8 bg-white p-6 rounded-xl border" style=${{ borderColor: 'var(--rule)' }}>
          <h3 className="font-serif-academic text-lg mb-3">Backup completo</h3>
          <p className="text-sm text-slate-600 mb-4">Salve um arquivo JSON com TODOS os seus projetos para guardar em outro lugar (Drive, pendrive, e-mail).</p>
          <div className="flex gap-2">
            <button className="btn btn-secondary" onClick=${() => window.TCC.storage.exportarBackup()}>↧ Baixar backup (.json)</button>
            <label className="btn btn-secondary cursor-pointer">
              ↥ Restaurar backup
              <input type="file" accept=".json" className="hidden" onChange=${async (e) => {
                if (e.target.files[0]) {
                  try {
                    const n = await window.TCC.storage.importarBackup(e.target.files[0]);
                    alert(`${n} projeto(s) restaurado(s) com sucesso. Recarregue a página.`);
                  } catch (err) {
                    alert('Erro: ' + err.message);
                  }
                }
              }}/>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // CONFIG PANEL
  // ============================================================
  function ConfigPanel({ projeto, dispatch }) {
    const c = projeto.config;
    const set = (patch) => dispatch({ type: 'SET_CONFIG', patch });
    return html`
      <div className="max-w-3xl mx-auto p-8 fade-in">
        <h1 className="font-serif-academic text-3xl mb-2">Configurações</h1>
        <p className="text-slate-600 mb-8 text-sm">Ajuste fonte, margens e espaçamento. O padrão segue o Manual UFT.</p>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Tipografia</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Fonte</label>
              <select className="select" value=${c.fonte} onChange=${(e) => set({ fonte: e.target.value })}>
                <option>Times New Roman</option>
                <option>Arial</option>
              </select>
            </div>
            <div>
              <label className="label">Tamanho da fonte (corpo)</label>
              <input className="input" type="number" value=${c.tamanhoFonte} onChange=${(e) => set({ tamanhoFonte: parseInt(e.target.value) || 12 })}/>
            </div>
            <div>
              <label className="label">Espaçamento entre linhas</label>
              <select className="select" value=${c.espacamento} onChange=${(e) => set({ espacamento: parseFloat(e.target.value) })}>
                <option value="1">Simples (1,0)</option>
                <option value="1.5">1,5 (padrão ABNT)</option>
                <option value="2">Duplo (2,0)</option>
              </select>
            </div>
            <div>
              <label className="label">Recuo de parágrafo (cm)</label>
              <input className="input" type="number" step="0.25" value=${c.recuoParagrafo} onChange=${(e) => set({ recuoParagrafo: parseFloat(e.target.value) || 1.25 })}/>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-6 border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Capa</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked=${c.mostrarLogoNaCapa !== false}
              onChange=${(e) => set({ mostrarLogoNaCapa: e.target.checked })}
            />
            <span className="text-sm">Exibir a logo da instituição no topo da capa</span>
          </label>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm border" style=${{ borderColor: 'var(--rule)' }}>
          <h2 className="font-serif-academic text-lg mb-4">Margens da página (cm)</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><label className="label">Superior</label><input className="input" type="number" step="0.5" value=${c.margemSup} onChange=${(e) => set({ margemSup: parseFloat(e.target.value) })}/></div>
            <div><label className="label">Inferior</label><input className="input" type="number" step="0.5" value=${c.margemInf} onChange=${(e) => set({ margemInf: parseFloat(e.target.value) })}/></div>
            <div><label className="label">Esquerda</label><input className="input" type="number" step="0.5" value=${c.margemEsq} onChange=${(e) => set({ margemEsq: parseFloat(e.target.value) })}/></div>
            <div><label className="label">Direita</label><input className="input" type="number" step="0.5" value=${c.margemDir} onChange=${(e) => set({ margemDir: parseFloat(e.target.value) })}/></div>
          </div>
          <div className="text-xs text-slate-500 mt-3">Padrão ABNT/UFT: 3 (sup) — 2 (dir) — 2 (inf) — 3 (esq)</div>
        </section>
      </div>
    `;
  }

  window.TCC = window.TCC || {};
  window.TCC.components = {
    Sidebar, MetadataForm, PreTextualForm, EstruturaPanel, SumarioPanel,
    ListasIlustracoesPanel, VisualsPanel, ReferencesPanel, PreviewABNT,
    PresentationMode, ExportPanel, ConfigPanel
  };
})();
