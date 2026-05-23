// ============================================================
// app.js — Componente raiz e ponto de montagem
// ============================================================

(function() {
  const { useState, useEffect } = React;
  const html = htm.bind(React.createElement);

  function App() {
    const [projeto, dispatch] = window.TCC.state.useProjeto(null);
    const [abaAtiva, setAbaAtiva] = useState('metadata');
    const [secaoSelecionada, setSecaoSelecionada] = useState(null);
    const [projetosSalvos, setProjetosSalvos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [naHome, setNaHome] = useState(true); // controla se mostra a tela inicial

    // Carrega a lista de projetos salvos ao iniciar
    useEffect(() => {
      (async () => {
        try {
          const lista = await window.TCC.storage.listar();
          setProjetosSalvos(lista);
        } catch (e) {
          console.error('Erro ao listar projetos:', e);
        }
        setCarregando(false);
      })();
    }, []);

    async function recarregarLista() {
      const lista = await window.TCC.storage.listar();
      setProjetosSalvos(lista);
    }

    async function criarNovo(template) {
      const novo = window.TCC.templates.criarProjeto(template);
      await window.TCC.storage.salvar(novo);
      localStorage.setItem('tcc-uft-ultimo-projeto', novo.id);
      dispatch({ type: 'CARREGAR_PROJETO', projeto: novo });
      setAbaAtiva('metadata');
      setNaHome(false);
    }

    async function carregarProjeto(id) {
      const proj = await window.TCC.storage.carregar(id);
      if (proj) {
        localStorage.setItem('tcc-uft-ultimo-projeto', proj.id);
        dispatch({ type: 'CARREGAR_PROJETO', projeto: proj });
        setAbaAtiva('metadata');
        setNaHome(false);
      }
    }

    async function removerProjeto(id) {
      if (!confirm('Remover este projeto permanentemente?')) return;
      await window.TCC.storage.remover(id);
      await recarregarLista();
    }

    function voltarParaHome() {
      recarregarLista();
      setNaHome(true);
    }

    // Status de salvamento para sidebar
    const statusSalvamento = projeto ? { tipo: projeto._dirty ? 'editando' : 'salvo' } : null;

    if (carregando) {
      return html`
        <div className="h-screen flex items-center justify-center" style=${{ background: 'var(--uft-blue)' }}>
          <div className="text-center">
            <div style=${{ width: '48px', height: '48px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', margin: '0 auto', animation: 'spin 0.8s linear infinite' }}></div>
            <p style=${{ color: '#fff', marginTop: '16px', fontFamily: 'Inter, sans-serif' }}>Carregando...</p>
          </div>
        </div>
      `;
    }

    // TELA INICIAL (Home) — página própria, não é modal
    if (naHome || !projeto || !projeto.id) {
      return html`<${TelaInicial}
        projetos=${projetosSalvos}
        onCriar=${criarNovo}
        onAbrir=${carregarProjeto}
        onRemover=${removerProjeto}
      />`;
    }

    // EDITOR — quando um trabalho está aberto
    const C = window.TCC.components;
    return html`
      <div className="h-screen flex">
        <${C.Sidebar}
          abaAtiva=${abaAtiva}
          setAbaAtiva=${setAbaAtiva}
          projeto=${projeto}
          onVoltarHome=${voltarParaHome}
          statusSalvamento=${statusSalvamento}
        />
        <main className="flex-1 overflow-auto" style=${{ background: 'var(--bg-app)' }}>
          ${abaAtiva === 'metadata' && html`<${C.MetadataForm} projeto=${projeto} dispatch=${dispatch}/>`}
          ${abaAtiva === 'pretextual' && html`<${C.PreTextualForm} projeto=${projeto} dispatch=${dispatch}/>`}
          ${abaAtiva === 'estrutura' && html`<${C.EstruturaPanel} projeto=${projeto} dispatch=${dispatch} secaoSelecionada=${secaoSelecionada} setSecaoSelecionada=${setSecaoSelecionada}/>`}
          ${abaAtiva === 'sumario' && html`<${C.SumarioPanel} projeto=${projeto} setAbaAtiva=${setAbaAtiva}/>`}
          ${abaAtiva === 'listas' && html`<${C.ListasIlustracoesPanel} projeto=${projeto} dispatch=${dispatch} setAbaAtiva=${setAbaAtiva}/>`}
          ${abaAtiva === 'visuais' && html`<${C.VisualsPanel} projeto=${projeto} dispatch=${dispatch}/>`}
          ${abaAtiva === 'referencias' && html`<${C.ReferencesPanel} projeto=${projeto} dispatch=${dispatch}/>`}
          ${abaAtiva === 'preview' && html`<${C.PreviewABNT} projeto=${projeto}/>`}
          ${abaAtiva === 'apresentacao' && html`<${C.PresentationMode} projeto=${projeto}/>`}
          ${abaAtiva === 'exportar' && html`<${C.ExportPanel} projeto=${projeto}/>`}
          ${abaAtiva === 'config' && html`<${C.ConfigPanel} projeto=${projeto} dispatch=${dispatch}/>`}
        </main>
      </div>
    `;
  }

  // ============================================================
  // TELA INICIAL — página de boas-vindas com abas
  // ============================================================
  function TelaInicial({ projetos, onCriar, onAbrir, onRemover }) {
    const [aba, setAba] = useState('novo'); // 'novo' | 'meus'

    return html`
      <div className="h-screen flex flex-col" style=${{ background: 'var(--bg-app)' }}>
        <!-- CABEÇALHO institucional estilo UFT -->
        <header style=${{ background: 'var(--uft-blue)', color: '#fff' }}>
          <div className="flex items-center gap-4 px-8 py-5" style=${{ maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
            <div style=${{ width: '52px', height: '52px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style=${{ color: 'var(--uft-blue)', fontWeight: 800, fontSize: '20px', fontFamily: 'Inter, sans-serif' }}>UFT</span>
            </div>
            <div>
              <div style=${{ fontSize: '20px', fontWeight: 700 }}>Sistema de Formatação Acadêmica</div>
              <div style=${{ fontSize: '13px', opacity: 0.85 }}>Universidade Federal do Tocantins — Normas ABNT</div>
            </div>
          </div>
          <!-- faixa dourada institucional -->
          <div style=${{ height: '4px', background: 'var(--uft-gold)' }}></div>
        </header>

        <!-- ABAS de navegação -->
        <div style=${{ background: '#fff', borderBottom: '1px solid var(--rule)' }}>
          <div className="flex" style=${{ maxWidth: '1100px', margin: '0 auto', width: '100%', paddingLeft: '32px' }}>
            <button
              onClick=${() => setAba('novo')}
              className="tab"
              style=${aba === 'novo' ? { color: 'var(--uft-blue)', borderBottomColor: 'var(--uft-blue)', fontWeight: 600 } : {}}
            >Novo trabalho</button>
            <button
              onClick=${() => setAba('meus')}
              className="tab"
              style=${aba === 'meus' ? { color: 'var(--uft-blue)', borderBottomColor: 'var(--uft-blue)', fontWeight: 600 } : {}}
            >Meus trabalhos ${projetos.length > 0 ? `(${projetos.length})` : ''}</button>
          </div>
        </div>

        <!-- CONTEÚDO -->
        <div className="flex-1 overflow-auto">
          <div style=${{ maxWidth: '1100px', margin: '0 auto', padding: '40px 32px' }}>
            ${aba === 'novo' ? html`<${AbaNovo} onCriar=${onCriar}/>` : html`<${AbaMeus} projetos=${projetos} onAbrir=${onAbrir} onRemover=${onRemover} irParaNovo=${() => setAba('novo')}/>`}
          </div>
        </div>

        <!-- RODAPÉ institucional -->
        <footer style=${{ background: 'var(--uft-blue-dark)', color: 'rgba(255,255,255,0.8)', padding: '16px 32px', fontSize: '12px', textAlign: 'center' }}>
          Sistema de apoio acadêmico · Segue o Manual de Normalização da UFT (2ª ed., 2022) e normas ABNT vigentes
        </footer>
      </div>
    `;
  }

  // Aba "Novo trabalho" — escolha de modelo
  function AbaNovo({ onCriar }) {
    const icones = {
      'TCC — Graduação UFT': '◈',
      'Projeto de Consultoria — Ciências Contábeis': '◉',
      'Projeto de Extensão': '◊'
    };
    return html`
      <div className="fade-in">
        <h1 style=${{ fontSize: '26px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>
          Iniciar um novo trabalho
        </h1>
        <p style=${{ color: 'var(--ink-soft)', fontSize: '14px', marginBottom: '28px' }}>
          Escolha o tipo de trabalho. O sistema já aplica toda a formatação ABNT/UFT — você só preenche o conteúdo.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${window.TCC.templates.todos.map(t => html`
            <button
              key=${t.nome}
              onClick=${() => onCriar(t)}
              className="text-left transition group"
              style=${{ background: '#fff', border: '1px solid var(--rule)', borderRadius: '10px', padding: '24px', cursor: 'pointer' }}
              onMouseEnter=${(e) => { e.currentTarget.style.borderColor = 'var(--uft-blue)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,61,122,0.12)'; }}
              onMouseLeave=${(e) => { e.currentTarget.style.borderColor = 'var(--rule)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style=${{ width: '48px', height: '48px', borderRadius: '8px', background: 'var(--uft-blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '16px' }}>
                ${icones[t.nome] || '◈'}
              </div>
              <div style=${{ fontSize: '16px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>${t.nome}</div>
              <div style=${{ fontSize: '13px', color: 'var(--ink-soft)', lineHeight: 1.5 }}>${t.descricao}</div>
              <div style=${{ marginTop: '16px', fontSize: '13px', fontWeight: 600, color: 'var(--uft-blue)' }}>Criar este trabalho →</div>
            </button>
          `)}
        </div>
      </div>
    `;
  }

  // Aba "Meus trabalhos" — lista de projetos salvos
  function AbaMeus({ projetos, onAbrir, onRemover, irParaNovo }) {
    return html`
      <div className="fade-in">
        <h1 style=${{ fontSize: '26px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px', fontFamily: 'Inter, sans-serif' }}>
          Meus trabalhos
        </h1>
        <p style=${{ color: 'var(--ink-soft)', fontSize: '14px', marginBottom: '28px' }}>
          Trabalhos salvos neste computador. Clique para continuar de onde parou.
        </p>

        ${projetos.length === 0 ? html`
          <div style=${{ background: '#fff', border: '1px dashed var(--rule)', borderRadius: '10px', padding: '56px', textAlign: 'center' }}>
            <div style=${{ fontSize: '44px', opacity: 0.2, marginBottom: '12px' }}>◌</div>
            <div style=${{ fontSize: '16px', color: 'var(--ink)', fontWeight: 600 }}>Nenhum trabalho salvo ainda</div>
            <div style=${{ fontSize: '13px', color: 'var(--ink-soft)', marginTop: '6px' }}>Crie seu primeiro trabalho para começar.</div>
            <button onClick=${irParaNovo} className="btn btn-primary" style=${{ marginTop: '20px' }}>Criar novo trabalho</button>
          </div>
        ` : html`
          <div className="space-y-3">
            ${projetos.map(p => html`
              <div
                key=${p.id}
                className="group flex items-center gap-4"
                style=${{ background: '#fff', border: '1px solid var(--rule)', borderRadius: '10px', padding: '18px 20px' }}
              >
                <div style=${{ width: '44px', height: '44px', borderRadius: '8px', background: 'var(--uft-blue-light)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>◈</div>
                <div className="flex-1 cursor-pointer" onClick=${() => onAbrir(p.id)}>
                  <div style=${{ fontSize: '15px', fontWeight: 700, color: 'var(--ink)', fontFamily: 'Inter, sans-serif' }}>
                    ${p.metadata.titulo || 'Trabalho sem título'}
                  </div>
                  <div style=${{ fontSize: '12px', color: 'var(--ink-soft)', marginTop: '3px' }}>
                    ${p.templateUsado} · Editado em ${new Date(p.atualizadoEm).toLocaleString('pt-BR')}
                  </div>
                </div>
                <button
                  onClick=${() => onAbrir(p.id)}
                  className="btn btn-secondary text-sm"
                >Abrir</button>
                <button
                  onClick=${() => onRemover(p.id)}
                  className="text-sm opacity-0 group-hover:opacity-100"
                  style=${{ color: 'var(--accent)', padding: '4px 8px' }}
                >Remover</button>
              </div>
            `)}
          </div>
        `}
      </div>
    `;
  }

  // ============================================================
  // Montagem
  // ============================================================
  const rootElement = document.getElementById('root');
  const root = ReactDOM.createRoot(rootElement);
  root.render(html`<${App}/>`);
})();
