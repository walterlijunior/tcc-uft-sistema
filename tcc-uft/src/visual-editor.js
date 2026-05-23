// ============================================================
// visual-editor.js — Editores visuais ABNT
// ------------------------------------------------------------
// Cria e edita elementos visuais: SWOT, organograma, cronograma,
// gráficos (barras, pizza, linha), tabela, fluxograma e imagem.
// Tudo em SVG/HTML — com customização de cores.
// ============================================================

(function() {
  const { useState } = React;
  const html = htm.bind(React.createElement);

  // Paleta sugerida para escolha rápida de cores
  const PALETA = ['#003d7a', '#0066b3', '#d4a017', '#8b1a1a', '#166534', '#92400e', '#6d28d9', '#0f766e', '#be185d', '#334155'];

  // Componente de seleção de cor reutilizável
  function SeletorCor({ valor, onChange, rotulo }) {
    return html`
      <div className="flex items-center gap-2">
        ${rotulo && html`<span className="text-xs text-slate-600">${rotulo}</span>`}
        <input type="color" value=${valor || '#003d7a'} onChange=${(e) => onChange(e.target.value)}
          style=${{ width: '34px', height: '28px', padding: 0, border: '1px solid var(--rule)', borderRadius: '6px', cursor: 'pointer' }}/>
        <div className="flex gap-1">
          ${PALETA.slice(0, 6).map(c => html`
            <button key=${c} onClick=${() => onChange(c)} title=${c}
              style=${{ width: '18px', height: '18px', borderRadius: '4px', background: c, border: valor === c ? '2px solid #000' : '1px solid #ccc' }}/>
          `)}
        </div>
      </div>
    `;
  }

  // ============================================================
  // SWOT — Matriz de análise estratégica (com cores editáveis)
  // ============================================================
  function SwotEditor({ dados, onChange }) {
    const d = dados || { S: [], W: [], O: [], T: [] };
    const cores = d.cores || { S: '#15803d', W: '#b91c1c', O: '#2563eb', T: '#b45309' };
    const labels = {
      S: 'FORÇAS (Strengths)', W: 'FRAQUEZAS (Weaknesses)',
      O: 'OPORTUNIDADES (Opportunities)', T: 'AMEAÇAS (Threats)'
    };
    const adicionar = (k) => onChange({ ...d, cores, [k]: [...(d[k] || []), ''] });
    const editar = (k, idx, valor) => {
      const items = [...(d[k] || [])]; items[idx] = valor;
      onChange({ ...d, cores, [k]: items });
    };
    const remover = (k, idx) => onChange({ ...d, cores, [k]: (d[k] || []).filter((_, i) => i !== idx) });
    const setCor = (k, cor) => onChange({ ...d, cores: { ...cores, [k]: cor } });

    return html`
      <div>
        <div className="grid grid-cols-2 gap-2" style=${{ aspectRatio: '1.5' }}>
          ${['S', 'W', 'O', 'T'].map(k => html`
            <div key=${k} style=${{ background: cores[k], padding: '14px', borderRadius: '10px', color: 'white', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm tracking-wide">${labels[k]}</span>
                <input type="color" value=${cores[k]} onChange=${(e) => setCor(k, e.target.value)}
                  style=${{ width: '24px', height: '20px', padding: 0, border: '1px solid rgba(255,255,255,0.5)', borderRadius: '4px', cursor: 'pointer' }}/>
              </div>
              <div className="flex-1 space-y-1">
                ${(d[k] || []).map((item, i) => html`
                  <div key=${i} className="flex items-start gap-1 group">
                    <span className="text-xs mt-1.5">•</span>
                    <input className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-sm placeholder-white/60 focus:outline-none focus:bg-white/20"
                      value=${item} placeholder="Adicione um item..." onChange=${(e) => editar(k, i, e.target.value)}/>
                    <button className="opacity-0 group-hover:opacity-100 text-white/70 hover:text-white text-xs" onClick=${() => remover(k, i)}>✕</button>
                  </div>
                `)}
              </div>
              <button className="mt-2 text-xs text-white/80 hover:text-white text-left" onClick=${() => adicionar(k)}>+ Adicionar item</button>
            </div>
          `)}
        </div>
      </div>
    `;
  }

  // ============================================================
  // Organograma — estrutura hierárquica (cor base editável)
  // ============================================================
  function OrganogramaEditor({ dados, onChange }) {
    const d = dados || { raiz: { texto: 'Diretoria', filhos: [] }, cor: '#003d7a' };
    const corBase = d.cor || '#003d7a';

    function clonar() { return JSON.parse(JSON.stringify(d)); }
    const adicionarFilho = (path) => {
      const nd = clonar(); let no = nd;
      for (const k of path) no = no[k];
      no.filhos = no.filhos || [];
      no.filhos.push({ texto: 'Novo cargo', filhos: [] });
      onChange(nd);
    };
    const editarTexto = (path, valor) => {
      const nd = clonar(); let no = nd;
      for (const k of path) no = no[k];
      no.texto = valor; onChange(nd);
    };
    const remover = (path) => {
      if (path.length < 2) return;
      const nd = clonar(); let no = nd;
      for (let i = 0; i < path.length - 2; i++) no = no[path[i]];
      no[path[path.length - 2]].splice(path[path.length - 1], 1);
      onChange(nd);
    };

    function tonalidade(hex, fator) {
      // clareia a cor conforme a profundidade
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      r = Math.round(r + (255 - r) * fator);
      g = Math.round(g + (255 - g) * fator);
      b = Math.round(b + (255 - b) * fator);
      return `rgb(${r},${g},${b})`;
    }

    function renderizarNo(no, path, prof = 0) {
      const cor = tonalidade(corBase, Math.min(prof * 0.22, 0.66));
      return html`
        <div className="flex flex-col items-center" key=${path.join('-')}>
          <div className="flex items-center gap-1 group">
            <input className="px-3 py-2 rounded-lg text-white font-medium text-sm text-center min-w-[120px] border-2 border-transparent focus:border-white/30 focus:outline-none"
              style=${{ backgroundColor: cor }} value=${no.texto || ''} onChange=${(e) => editarTexto(path, e.target.value)}/>
            <div className="opacity-0 group-hover:opacity-100 flex flex-col gap-1">
              <button className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 rounded px-1.5 py-0.5" onClick=${() => adicionarFilho(path)} title="Adicionar subordinado">+</button>
              ${path.length > 1 && html`<button className="text-xs bg-red-100 hover:bg-red-200 text-red-800 rounded px-1.5 py-0.5" onClick=${() => remover(path)}>×</button>`}
            </div>
          </div>
          ${no.filhos && no.filhos.length > 0 && html`
            <div className="mt-2 w-0.5 h-4 bg-slate-300"></div>
            <div className="flex gap-4 items-start relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 bg-slate-300" style=${{ width: 'calc(100% - 40px)' }}></div>
              ${(no.filhos || []).map((filho, i) => html`
                <div className="flex flex-col items-center" key=${i}>
                  <div className="w-0.5 h-3 bg-slate-300"></div>
                  ${renderizarNo(filho, [...path, 'filhos', i], prof + 1)}
                </div>
              `)}
            </div>
          `}
        </div>
      `;
    }

    return html`
      <div>
        <div className="mb-3"><${SeletorCor} rotulo="Cor do organograma:" valor=${corBase} onChange=${(c) => onChange({ ...d, cor: c })}/></div>
        <div className="p-6 bg-slate-50 rounded-lg overflow-auto">${renderizarNo(d.raiz, ['raiz'])}</div>
      </div>
    `;
  }

  // ============================================================
  // Cronograma — atividades x meses (cor editável)
  // ============================================================
  function CronogramaEditor({ dados, onChange }) {
    const d = dados || { cabecalho: ['Atividade', 'M1', 'M2'], linhas: [], cor: '#003d7a' };
    const cor = d.cor || '#003d7a';

    const adicionarLinha = () => onChange({ ...d, linhas: [...d.linhas, { atividade: 'Nova atividade', marcacoes: new Array(d.cabecalho.length - 1).fill(false) }] });
    const editarLinha = (idx, patch) => onChange({ ...d, linhas: d.linhas.map((l, i) => i === idx ? { ...l, ...patch } : l) });
    const toggleMarcacao = (li, mi) => {
      const linhas = JSON.parse(JSON.stringify(d.linhas));
      linhas[li].marcacoes[mi] = !linhas[li].marcacoes[mi];
      onChange({ ...d, linhas });
    };
    const removerLinha = (idx) => onChange({ ...d, linhas: d.linhas.filter((_, i) => i !== idx) });
    const adicionarMes = () => onChange({
      ...d, cabecalho: [...d.cabecalho, `M${d.cabecalho.length}`],
      linhas: d.linhas.map(l => ({ ...l, marcacoes: [...l.marcacoes, false] }))
    });
    const editarCabecalho = (i, v) => {
      const cab = [...d.cabecalho]; cab[i] = v;
      onChange({ ...d, cabecalho: cab });
    };

    return html`
      <div>
        <div className="mb-3"><${SeletorCor} rotulo="Cor das marcações:" valor=${cor} onChange=${(c) => onChange({ ...d, cor: c })}/></div>
        <div className="overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100">
                ${d.cabecalho.map((c, i) => html`
                  <th key=${i} className="border border-slate-300 p-1">
                    <input className="w-full px-2 py-1 bg-transparent font-semibold text-center focus:bg-white focus:outline-none rounded"
                      value=${c} onChange=${(e) => editarCabecalho(i, e.target.value)}/>
                  </th>
                `)}
                <th className="border border-slate-300 px-2 py-2">
                  <button className="text-blue-700 text-xs" onClick=${adicionarMes}>+ Mês</button>
                </th>
              </tr>
            </thead>
            <tbody>
              ${d.linhas.map((linha, i) => html`
                <tr key=${i} className="hover:bg-slate-50 group">
                  <td className="border border-slate-300 px-2 py-1">
                    <input className="w-full px-2 py-1 bg-transparent focus:bg-white focus:outline-none rounded"
                      value=${linha.atividade} onChange=${(e) => editarLinha(i, { atividade: e.target.value })}/>
                  </td>
                  ${linha.marcacoes.map((mk, j) => html`
                    <td key=${j} className="border border-slate-300 text-center cursor-pointer" onClick=${() => toggleMarcacao(i, j)}>
                      ${mk ? html`<div style=${{ background: cor, height: '28px', margin: '0 4px', borderRadius: '4px' }}></div>` : html`<div style=${{ height: '28px' }}></div>`}
                    </td>
                  `)}
                  <td className="border border-slate-300 text-center">
                    <button className="text-red-600 opacity-0 group-hover:opacity-100 text-xs px-1" onClick=${() => removerLinha(i)}>✕</button>
                  </td>
                </tr>
              `)}
            </tbody>
          </table>
          <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionarLinha}>+ Adicionar atividade</button>
        </div>
      </div>
    `;
  }

  // ============================================================
  // Gráfico de barras (cor única ou multicolorido)
  // ============================================================
  function GraficoBarrasEditor({ dados, onChange }) {
    const d = dados || { titulo: 'Indicadores', tituloEixoY: 'Valor', itens: [], cor: '#003d7a', multicor: false };
    const cor = d.cor || '#003d7a';
    const adicionarItem = () => onChange({ ...d, itens: [...d.itens, { rotulo: 'Novo', valor: 0 }] });
    const editarItem = (i, patch) => onChange({ ...d, itens: d.itens.map((it, idx) => idx === i ? { ...it, ...patch } : it) });
    const removerItem = (i) => onChange({ ...d, itens: d.itens.filter((_, idx) => idx !== i) });
    const max = Math.max(1, ...d.itens.map(i => i.valor || 0));

    return html`
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input className="input mb-2 font-semibold" value=${d.titulo} placeholder="Título do gráfico" onChange=${(e) => onChange({ ...d, titulo: e.target.value })}/>
          <input className="input mb-2 text-sm" value=${d.tituloEixoY} placeholder="Rótulo do eixo Y" onChange=${(e) => onChange({ ...d, tituloEixoY: e.target.value })}/>
          <div className="flex items-center gap-3 mb-3">
            <${SeletorCor} rotulo="Cor:" valor=${cor} onChange=${(c) => onChange({ ...d, cor: c })}/>
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <input type="checkbox" checked=${!!d.multicor} onChange=${(e) => onChange({ ...d, multicor: e.target.checked })}/> Multicolorido
            </label>
          </div>
          <div className="space-y-1">
            ${d.itens.map((item, i) => html`
              <div key=${i} className="flex gap-1 group items-center">
                <input className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.rotulo} placeholder="Rótulo" onChange=${(e) => editarItem(i, { rotulo: e.target.value })}/>
                <input type="number" className="w-24 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.valor} onChange=${(e) => editarItem(i, { valor: parseFloat(e.target.value) || 0 })}/>
                <button className="opacity-0 group-hover:opacity-100 text-red-600 text-xs px-1" onClick=${() => removerItem(i)}>✕</button>
              </div>
            `)}
          </div>
          <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionarItem}>+ Adicionar barra</button>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="text-center font-semibold text-sm mb-3">${d.titulo}</div>
          <svg viewBox="0 0 400 250" className="w-full">
            ${d.itens.map((item, i) => {
              const barW = 320 / Math.max(d.itens.length, 1);
              const h = ((item.valor || 0) / max) * 180;
              const x = 50 + i * barW;
              const fill = d.multicor ? PALETA[i % PALETA.length] : cor;
              return html`
                <g key=${i}>
                  <rect x=${x + 6} y=${30 + 180 - h} width=${barW - 12} height=${h} fill=${fill} rx="3"/>
                  <text x=${x + barW / 2} y=${30 + 180 - h - 4} fontSize="10" textAnchor="middle" fill="#333">${item.valor}</text>
                  <text x=${x + barW / 2} y="225" fontSize="10" textAnchor="middle" fill="#666">${item.rotulo}</text>
                </g>
              `;
            })}
            <line x1="50" y1="210" x2="380" y2="210" stroke="#999"/>
            <line x1="50" y1="30" x2="50" y2="210" stroke="#999"/>
          </svg>
        </div>
      </div>
    `;
  }

  // ============================================================
  // Gráfico de pizza / setores
  // ============================================================
  function GraficoPizzaEditor({ dados, onChange }) {
    const d = dados || { titulo: 'Distribuição', itens: [] };
    const adicionarItem = () => onChange({ ...d, itens: [...d.itens, { rotulo: 'Nova', valor: 10 }] });
    const editarItem = (i, patch) => onChange({ ...d, itens: d.itens.map((it, idx) => idx === i ? { ...it, ...patch } : it) });
    const removerItem = (i) => onChange({ ...d, itens: d.itens.filter((_, idx) => idx !== i) });

    return html`
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input className="input mb-3 font-semibold" value=${d.titulo} placeholder="Título" onChange=${(e) => onChange({ ...d, titulo: e.target.value })}/>
          <div className="space-y-1">
            ${d.itens.map((item, i) => html`
              <div key=${i} className="flex gap-1 group items-center">
                <span style=${{ width: '14px', height: '14px', borderRadius: '3px', background: PALETA[i % PALETA.length], flexShrink: 0 }}></span>
                <input className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.rotulo} onChange=${(e) => editarItem(i, { rotulo: e.target.value })}/>
                <input type="number" className="w-20 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.valor} onChange=${(e) => editarItem(i, { valor: parseFloat(e.target.value) || 0 })}/>
                <button className="opacity-0 group-hover:opacity-100 text-red-600 text-xs px-1" onClick=${() => removerItem(i)}>✕</button>
              </div>
            `)}
          </div>
          <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionarItem}>+ Adicionar fatia</button>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex items-center justify-center">
          ${renderPizza(d)}
        </div>
      </div>
    `;
  }

  function renderPizza(d) {
    const total = d.itens.reduce((s, i) => s + (i.valor || 0), 0) || 1;
    let angulo = -90;
    const cx = 100, cy = 100, r = 80;
    const fatias = d.itens.map((item, i) => {
      const frac = (item.valor || 0) / total;
      const a0 = angulo;
      const a1 = angulo + frac * 360;
      angulo = a1;
      const rad = (a) => (a * Math.PI) / 180;
      const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
      const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
      const grande = frac > 0.5 ? 1 : 0;
      const path = `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${grande} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
      const meio = rad((a0 + a1) / 2);
      const lx = cx + (r * 0.6) * Math.cos(meio), ly = cy + (r * 0.6) * Math.sin(meio);
      return { path, cor: PALETA[i % PALETA.length], pct: Math.round(frac * 100), lx, ly };
    });
    return html`
      <svg viewBox="0 0 320 200" className="w-full">
        ${fatias.map((f, i) => html`
          <${React.Fragment} key=${i}>
            <path d=${f.path} fill=${f.cor} stroke="#fff" strokeWidth="1.5"/>
            ${f.pct >= 6 && html`<text x=${f.lx} y=${f.ly} fontSize="11" fill="#fff" textAnchor="middle" fontWeight="bold">${f.pct}%</text>`}
          </${React.Fragment}>
        `)}
        ${d.itens.map((item, i) => html`
          <${React.Fragment} key=${'l' + i}>
            <rect x="210" y=${20 + i * 20} width="12" height="12" fill=${PALETA[i % PALETA.length]}/>
            <text x="228" y=${30 + i * 20} fontSize="10" fill="#333">${item.rotulo}</text>
          </${React.Fragment}>
        `)}
      </svg>
    `;
  }

  // ============================================================
  // Gráfico de linha
  // ============================================================
  function GraficoLinhaEditor({ dados, onChange }) {
    const d = dados || { titulo: 'Evolução', tituloEixoY: 'Valor', itens: [], cor: '#003d7a' };
    const cor = d.cor || '#003d7a';
    const adicionarItem = () => onChange({ ...d, itens: [...d.itens, { rotulo: 'Novo', valor: 0 }] });
    const editarItem = (i, patch) => onChange({ ...d, itens: d.itens.map((it, idx) => idx === i ? { ...it, ...patch } : it) });
    const removerItem = (i) => onChange({ ...d, itens: d.itens.filter((_, idx) => idx !== i) });

    return html`
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input className="input mb-2 font-semibold" value=${d.titulo} placeholder="Título" onChange=${(e) => onChange({ ...d, titulo: e.target.value })}/>
          <input className="input mb-2 text-sm" value=${d.tituloEixoY} placeholder="Rótulo eixo Y" onChange=${(e) => onChange({ ...d, tituloEixoY: e.target.value })}/>
          <div className="mb-3"><${SeletorCor} rotulo="Cor da linha:" valor=${cor} onChange=${(c) => onChange({ ...d, cor: c })}/></div>
          <div className="space-y-1">
            ${d.itens.map((item, i) => html`
              <div key=${i} className="flex gap-1 group items-center">
                <input className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.rotulo} onChange=${(e) => editarItem(i, { rotulo: e.target.value })}/>
                <input type="number" className="w-24 px-2 py-1 border border-slate-300 rounded text-sm" value=${item.valor} onChange=${(e) => editarItem(i, { valor: parseFloat(e.target.value) || 0 })}/>
                <button className="opacity-0 group-hover:opacity-100 text-red-600 text-xs px-1" onClick=${() => removerItem(i)}>✕</button>
              </div>
            `)}
          </div>
          <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionarItem}>+ Adicionar ponto</button>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="text-center font-semibold text-sm mb-3">${d.titulo}</div>
          ${renderLinha(d, cor)}
        </div>
      </div>
    `;
  }

  function renderLinha(d, cor) {
    const max = Math.max(1, ...d.itens.map(i => i.valor || 0));
    const n = d.itens.length;
    const pontos = d.itens.map((item, i) => {
      const x = 50 + (n > 1 ? (i * 320) / (n - 1) : 160);
      const y = 30 + 180 - ((item.valor || 0) / max) * 180;
      return { x, y, item };
    });
    const poly = pontos.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return html`
      <svg viewBox="0 0 400 250" className="w-full">
        <line x1="50" y1="210" x2="380" y2="210" stroke="#999"/>
        <line x1="50" y1="30" x2="50" y2="210" stroke="#999"/>
        ${pontos.length > 1 && html`<polyline points=${poly} fill="none" stroke=${cor} strokeWidth="2.5"/>`}
        ${pontos.map((p, i) => html`
          <${React.Fragment} key=${i}>
            <circle cx=${p.x} cy=${p.y} r="4" fill=${cor}/>
            <text x=${p.x} y=${p.y - 8} fontSize="10" textAnchor="middle" fill="#333">${p.item.valor}</text>
            <text x=${p.x} y="225" fontSize="10" textAnchor="middle" fill="#666">${p.item.rotulo}</text>
          </${React.Fragment}>
        `)}
      </svg>
    `;
  }

  // ============================================================
  // Tabela ABNT
  // ============================================================
  function TabelaEditor({ dados, onChange }) {
    const d = dados || { cabecalho: ['Coluna 1', 'Coluna 2'], linhas: [['', '']] };
    const editarCab = (i, v) => { const c = [...d.cabecalho]; c[i] = v; onChange({ ...d, cabecalho: c }); };
    const editarCelula = (li, ci, v) => onChange({ ...d, linhas: d.linhas.map((l, i) => i === li ? l.map((c, j) => j === ci ? v : c) : l) });
    const adicionarLinha = () => onChange({ ...d, linhas: [...d.linhas, d.cabecalho.map(() => '')] });
    const adicionarColuna = () => onChange({ ...d, cabecalho: [...d.cabecalho, 'Nova coluna'], linhas: d.linhas.map(l => [...l, '']) });
    const removerLinha = (i) => onChange({ ...d, linhas: d.linhas.filter((_, idx) => idx !== i) });
    const removerColuna = (i) => onChange({ ...d, cabecalho: d.cabecalho.filter((_, idx) => idx !== i), linhas: d.linhas.map(l => l.filter((_, idx) => idx !== i)) });

    return html`
      <div className="overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              ${d.cabecalho.map((c, i) => html`
                <th key=${i} className="border border-slate-400 p-1 relative group">
                  <input className="w-full px-2 py-1 bg-transparent font-semibold text-center focus:bg-white focus:outline-none rounded" value=${c} onChange=${(e) => editarCab(i, e.target.value)}/>
                  <button className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 text-red-600 text-xs px-1" onClick=${() => removerColuna(i)}>✕</button>
                </th>
              `)}
              <th className="border border-slate-400 p-1"><button className="text-blue-700 text-xs" onClick=${adicionarColuna}>+ Col</button></th>
            </tr>
          </thead>
          <tbody>
            ${d.linhas.map((linha, i) => html`
              <tr key=${i} className="hover:bg-slate-50 group">
                ${linha.map((celula, j) => html`
                  <td key=${j} className="border border-slate-400 p-0">
                    <input className="w-full px-2 py-1 bg-transparent focus:bg-white focus:outline-none" value=${celula} onChange=${(e) => editarCelula(i, j, e.target.value)}/>
                  </td>
                `)}
                <td className="border border-slate-400 text-center">
                  <button className="text-red-600 opacity-0 group-hover:opacity-100 text-xs px-1" onClick=${() => removerLinha(i)}>✕</button>
                </td>
              </tr>
            `)}
          </tbody>
        </table>
        <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionarLinha}>+ Adicionar linha</button>
      </div>
    `;
  }

  // ============================================================
  // Fluxograma — sequência de passos
  // ============================================================
  function FluxogramaEditor({ dados, onChange }) {
    const d = dados || { passos: [], cor: '#003d7a' };
    const cor = d.cor || '#003d7a';
    const tiposPasso = [
      { id: 'inicio', nome: 'Início/Fim' },
      { id: 'processo', nome: 'Processo' },
      { id: 'decisao', nome: 'Decisão' },
      { id: 'fim', nome: 'Início/Fim' }
    ];
    const adicionar = () => onChange({ ...d, passos: [...d.passos, { texto: 'Novo passo', tipo: 'processo' }] });
    const editar = (i, patch) => onChange({ ...d, passos: d.passos.map((p, idx) => idx === i ? { ...p, ...patch } : p) });
    const remover = (i) => onChange({ ...d, passos: d.passos.filter((_, idx) => idx !== i) });
    const mover = (i, dir) => {
      const arr = [...d.passos];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      onChange({ ...d, passos: arr });
    };

    return html`
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="mb-3"><${SeletorCor} rotulo="Cor dos blocos:" valor=${cor} onChange=${(c) => onChange({ ...d, cor: c })}/></div>
          <div className="space-y-2">
            ${d.passos.map((p, i) => html`
              <div key=${i} className="flex gap-1 items-center group">
                <div className="flex flex-col">
                  <button className="text-xs text-slate-500 hover:text-slate-900" onClick=${() => mover(i, -1)}>▲</button>
                  <button className="text-xs text-slate-500 hover:text-slate-900" onClick=${() => mover(i, 1)}>▼</button>
                </div>
                <input className="flex-1 px-2 py-1 border border-slate-300 rounded text-sm" value=${p.texto} onChange=${(e) => editar(i, { texto: e.target.value })}/>
                <select className="px-2 py-1 border border-slate-300 rounded text-xs" value=${p.tipo} onChange=${(e) => editar(i, { tipo: e.target.value })}>
                  <option value="inicio">Início</option>
                  <option value="processo">Processo</option>
                  <option value="decisao">Decisão</option>
                  <option value="fim">Fim</option>
                </select>
                <button className="opacity-0 group-hover:opacity-100 text-red-600 text-xs px-1" onClick=${() => remover(i)}>✕</button>
              </div>
            `)}
          </div>
          <button className="mt-2 btn btn-secondary text-xs" onClick=${adicionar}>+ Adicionar passo</button>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">${renderFluxograma(d, cor)}</div>
      </div>
    `;
  }

  function renderFluxograma(d, cor) {
    return html`
      <div className="flex flex-col items-center gap-1">
        ${(d.passos || []).map((p, i) => {
          const ehInicioFim = p.tipo === 'inicio' || p.tipo === 'fim';
          const ehDecisao = p.tipo === 'decisao';
          const estilo = {
            background: ehDecisao ? '#fff' : cor,
            color: ehDecisao ? '#1a1a1a' : '#fff',
            border: ehDecisao ? `2px solid ${cor}` : 'none',
            borderRadius: ehInicioFim ? '999px' : ehDecisao ? '0' : '8px',
            transform: ehDecisao ? 'rotate(0deg)' : 'none',
            padding: '10px 18px', fontSize: '13px', fontWeight: 500,
            textAlign: 'center', minWidth: '140px', maxWidth: '220px'
          };
          return html`
            <${React.Fragment} key=${i}>
              <div style=${estilo}>${ehDecisao ? '◇ ' : ''}${p.texto}</div>
              ${i < d.passos.length - 1 && html`<div style=${{ color: cor, fontSize: '18px', lineHeight: 1 }}>↓</div>`}
            </${React.Fragment}>
          `;
        })}
        ${(d.passos || []).length === 0 && html`<div className="text-sm text-slate-400">Adicione passos ao fluxograma</div>`}
      </div>
    `;
  }

  // ============================================================
  // Imagem — upload de imagem pronta
  // ============================================================
  function ImagemEditor({ dados, onChange }) {
    const d = dados || { src: null, largura: 80 };

    function carregar(file) {
      if (!file) return;
      if (!/^image\//.test(file.type)) { alert('Selecione uma imagem (PNG, JPG, etc.)'); return; }
      if (file.size > 4 * 1024 * 1024) { alert('Imagem muito grande. Máximo 4 MB.'); return; }
      const reader = new FileReader();
      reader.onload = () => onChange({ ...d, src: reader.result });
      reader.readAsDataURL(file);
    }

    return html`
      <div>
        ${d.src ? html`
          <div className="text-center bg-slate-50 rounded-lg p-4 mb-3">
            <img src=${d.src} alt="Imagem" style=${{ maxWidth: d.largura + '%', maxHeight: '320px', objectFit: 'contain', display: 'inline-block' }}/>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-slate-600">Largura no documento: ${d.largura}%</span>
            <input type="range" min="20" max="100" value=${d.largura} onChange=${(e) => onChange({ ...d, largura: parseInt(e.target.value) })} style=${{ flex: 1 }}/>
          </div>
          <label className="btn btn-secondary text-sm cursor-pointer">
            Trocar imagem
            <input type="file" accept="image/*" className="hidden" onChange=${(e) => carregar(e.target.files[0])}/>
          </label>
        ` : html`
          <label className="block bg-slate-50 border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:bg-blue-50 transition" style=${{ borderColor: 'var(--rule)' }}>
            <input type="file" accept="image/*" className="hidden" onChange=${(e) => carregar(e.target.files[0])}/>
            <div className="text-5xl mb-3 opacity-30">▣</div>
            <div className="font-serif-academic text-lg">Clique para enviar uma imagem</div>
            <div className="text-xs text-slate-500 mt-2">
              PNG ou JPG até 4 MB. Faça o gráfico no Excel, Canva ou tire foto de um desenho
              e simplesmente envie aqui.
            </div>
          </label>
        `}
      </div>
    `;
  }

  // ============================================================
  // VisualPreview — renderiza para o documento (legenda ABNT)
  // props: visual, numero (sequencial), rotulo ('Figura'|'Quadro'|...)
  // ============================================================
  function VisualPreview({ visual, numero, rotulo }) {
    if (!visual) return null;
    const rot = rotulo || visual.rotuloABNT || 'Figura';
    const num = numero != null ? numero : '';
    const legenda = `${rot}${num !== '' ? ' ' + num : ''} — ${visual.titulo || ''}`;
    const fonte = `Fonte: ${visual.fonte || 'Elaborado pelos autores.'}`;
    const d = visual.dados || {};

    function moldura(conteudo) {
      return html`
        <div style=${{ margin: '18pt 0' }}>
          <div style=${{ textAlign: 'center', fontSize: '10pt', marginBottom: '6pt' }}>${legenda}</div>
          ${conteudo}
          <div style=${{ textAlign: 'center', fontSize: '10pt', marginTop: '4pt' }}>${fonte}</div>
        </div>
      `;
    }

    if (visual.tipo === 'swot') {
      const cores = d.cores || { S: '#15803d', W: '#b91c1c', O: '#2563eb', T: '#b45309' };
      const labels = { S: 'FORÇAS', W: 'FRAQUEZAS', O: 'OPORTUNIDADES', T: 'AMEAÇAS' };
      return moldura(html`
        <div style=${{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
          ${['S', 'W', 'O', 'T'].map(k => html`
            <div key=${k} style=${{ padding: '8pt', background: cores[k], color: '#fff', borderRadius: '4px' }}>
              <div style=${{ fontWeight: 'bold', fontSize: '11pt', marginBottom: '4pt' }}>${labels[k]}</div>
              <ul style=${{ margin: 0, paddingLeft: '16pt', fontSize: '10pt' }}>
                ${(d[k] || []).map((item, i) => html`<li key=${i}>${item}</li>`)}
              </ul>
            </div>
          `)}
        </div>
      `);
    }

    if (visual.tipo === 'grafico-barras') {
      const cor = d.cor || '#003d7a';
      const max = Math.max(1, ...(d.itens || []).map(i => i.valor || 0));
      return moldura(html`
        <svg viewBox="0 0 400 250" style=${{ width: '100%', maxWidth: '460px', margin: '0 auto', display: 'block' }}>
          ${(d.itens || []).map((item, i) => {
            const barW = 320 / Math.max((d.itens || []).length, 1);
            const h = ((item.valor || 0) / max) * 180;
            const x = 50 + i * barW;
            const fill = d.multicor ? PALETA[i % PALETA.length] : cor;
            return html`
              <g key=${i}>
                <rect x=${x + 6} y=${30 + 180 - h} width=${barW - 12} height=${h} fill=${fill}/>
                <text x=${x + barW / 2} y=${30 + 180 - h - 4} fontSize="9" textAnchor="middle">${item.valor}</text>
                <text x=${x + barW / 2} y="225" fontSize="9" textAnchor="middle">${item.rotulo}</text>
              </g>
            `;
          })}
          <line x1="50" y1="210" x2="380" y2="210" stroke="#000"/>
          <line x1="50" y1="30" x2="50" y2="210" stroke="#000"/>
        </svg>
      `);
    }

    if (visual.tipo === 'grafico-pizza') {
      return moldura(html`<div style=${{ maxWidth: '420px', margin: '0 auto' }}>${renderPizza(d)}</div>`);
    }

    if (visual.tipo === 'grafico-linha') {
      return moldura(html`<div style=${{ maxWidth: '460px', margin: '0 auto' }}>${renderLinha(d, d.cor || '#003d7a')}</div>`);
    }

    if (visual.tipo === 'tabela') {
      return html`
        <div style=${{ margin: '18pt 0' }}>
          <div style=${{ textAlign: 'center', fontSize: '10pt', marginBottom: '6pt' }}>${legenda}</div>
          <table style=${{ width: '100%', borderCollapse: 'collapse', fontSize: '11pt' }}>
            <thead>
              <tr>
                ${(d.cabecalho || []).map((c, i) => html`
                  <th key=${i} style=${{ borderTop: '1.5px solid #000', borderBottom: '1px solid #000', padding: '4pt', textAlign: 'center' }}>${c}</th>
                `)}
              </tr>
            </thead>
            <tbody>
              ${(d.linhas || []).map((linha, i) => html`
                <tr key=${i}>
                  ${linha.map((celula, j) => html`<td key=${j} style=${{ padding: '4pt', textAlign: 'center' }}>${celula}</td>`)}
                </tr>
              `)}
            </tbody>
            <tfoot>
              <tr><td colSpan=${(d.cabecalho || []).length} style=${{ borderTop: '1.5px solid #000' }}></td></tr>
            </tfoot>
          </table>
          <div style=${{ textAlign: 'center', fontSize: '10pt', marginTop: '4pt' }}>${fonte}</div>
        </div>
      `;
    }

    if (visual.tipo === 'cronograma') {
      const cor = d.cor || '#003d7a';
      return moldura(html`
        <table style=${{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt', border: '1px solid #333' }}>
          <thead>
            <tr>${(d.cabecalho || []).map((c, i) => html`<th key=${i} style=${{ border: '1px solid #666', padding: '4pt' }}>${c}</th>`)}</tr>
          </thead>
          <tbody>
            ${(d.linhas || []).map((linha, i) => html`
              <tr key=${i}>
                <td style=${{ border: '1px solid #666', padding: '4pt' }}>${linha.atividade}</td>
                ${linha.marcacoes.map((mk, j) => html`
                  <td key=${j} style=${{ border: '1px solid #666', padding: '4pt', textAlign: 'center', backgroundColor: mk ? cor : 'white' }}></td>
                `)}
              </tr>
            `)}
          </tbody>
        </table>
      `);
    }

    if (visual.tipo === 'organograma') {
      return moldura(html`<div style=${{ overflow: 'auto' }}>${renderOrganogramaEstatico(d)}</div>`);
    }

    if (visual.tipo === 'fluxograma') {
      return moldura(renderFluxograma(d, d.cor || '#003d7a'));
    }

    if (visual.tipo === 'imagem') {
      if (!d.src) {
        return moldura(html`<div style=${{ textAlign: 'center', fontSize: '10pt', color: '#999' }}>[Imagem não enviada]</div>`);
      }
      return moldura(html`
        <div style=${{ textAlign: 'center' }}>
          <img src=${d.src} alt=${visual.titulo} style=${{ maxWidth: (d.largura || 80) + '%', maxHeight: '420px', objectFit: 'contain', display: 'inline-block' }}/>
        </div>
      `);
    }

    return null;
  }

  // Renderiza organograma estático (para preview do documento)
  function renderOrganogramaEstatico(d) {
    const corBase = d.cor || '#003d7a';
    function tonalidade(hex, fator) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      r = Math.round(r + (255 - r) * fator);
      g = Math.round(g + (255 - g) * fator);
      b = Math.round(b + (255 - b) * fator);
      return `rgb(${r},${g},${b})`;
    }
    function renderNo(no, prof = 0, key = 'r') {
      const cor = tonalidade(corBase, Math.min(prof * 0.22, 0.66));
      return html`
        <div className="flex flex-col items-center" key=${key}>
          <div style=${{ background: cor, color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '10pt', textAlign: 'center', minWidth: '90px' }}>${no.texto}</div>
          ${no.filhos && no.filhos.length > 0 && html`
            <div style=${{ width: '2px', height: '12px', background: '#999' }}></div>
            <div className="flex" style=${{ gap: '12px', alignItems: 'flex-start' }}>
              ${no.filhos.map((f, i) => html`
                <div className="flex flex-col items-center" key=${i}>
                  <div style=${{ width: '2px', height: '8px', background: '#999' }}></div>
                  ${renderNo(f, prof + 1, key + '-' + i)}
                </div>
              `)}
            </div>
          `}
        </div>
      `;
    }
    return html`<div className="flex justify-center">${d.raiz ? renderNo(d.raiz) : ''}</div>`;
  }

  // ============================================================
  // GERAÇÃO DE SVG COMO STRING (para rasterização na exportação)
  // ------------------------------------------------------------
  // Estas funções produzem SVG puro (texto) que o html2canvas /
  // canvas conseguem rasterizar para PNG, garantindo que o
  // gráfico saia idêntico no DOCX e PDF.
  // ============================================================
  const PALETA_SVG = PALETA;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);
  }

  function svgGraficoBarras(d) {
    const cor = d.cor || '#003d7a';
    const itens = d.itens || [];
    const max = Math.max(1, ...itens.map(i => i.valor || 0));
    let barras = '';
    itens.forEach((item, i) => {
      const barW = 320 / Math.max(itens.length, 1);
      const h = ((item.valor || 0) / max) * 180;
      const x = 50 + i * barW;
      const fill = d.multicor ? PALETA_SVG[i % PALETA_SVG.length] : cor;
      barras += `<rect x="${(x + 6).toFixed(1)}" y="${(30 + 180 - h).toFixed(1)}" width="${(barW - 12).toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"/>`;
      barras += `<text x="${(x + barW / 2).toFixed(1)}" y="${(30 + 180 - h - 4).toFixed(1)}" font-size="10" text-anchor="middle" fill="#333" font-family="Arial">${esc(item.valor)}</text>`;
      barras += `<text x="${(x + barW / 2).toFixed(1)}" y="225" font-size="10" text-anchor="middle" fill="#666" font-family="Arial">${esc(item.rotulo)}</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250">`
      + `<rect width="400" height="250" fill="#ffffff"/>`
      + barras
      + `<line x1="50" y1="210" x2="380" y2="210" stroke="#000"/>`
      + `<line x1="50" y1="30" x2="50" y2="210" stroke="#000"/>`
      + `</svg>`;
  }

  function svgGraficoPizza(d) {
    const itens = d.itens || [];
    const total = itens.reduce((s, i) => s + (i.valor || 0), 0) || 1;
    let angulo = -90;
    const cx = 100, cy = 110, r = 80;
    const rad = (a) => (a * Math.PI) / 180;
    let fatias = '', legenda = '';
    itens.forEach((item, i) => {
      const frac = (item.valor || 0) / total;
      const a0 = angulo, a1 = angulo + frac * 360;
      angulo = a1;
      const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
      const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
      const grande = frac > 0.5 ? 1 : 0;
      const cor = PALETA_SVG[i % PALETA_SVG.length];
      fatias += `<path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${grande} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${cor}" stroke="#fff" stroke-width="1.5"/>`;
      const pct = Math.round(frac * 100);
      if (pct >= 6) {
        const meio = rad((a0 + a1) / 2);
        const lx = cx + (r * 0.6) * Math.cos(meio), ly = cy + (r * 0.6) * Math.sin(meio);
        fatias += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="11" fill="#fff" text-anchor="middle" font-weight="bold" font-family="Arial">${pct}%</text>`;
      }
      legenda += `<rect x="210" y="${30 + i * 20}" width="12" height="12" fill="${cor}"/>`;
      legenda += `<text x="228" y="${40 + i * 20}" font-size="10" fill="#333" font-family="Arial">${esc(item.rotulo)}</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230" width="360" height="230">`
      + `<rect width="360" height="230" fill="#ffffff"/>` + fatias + legenda + `</svg>`;
  }

  function svgGraficoLinha(d) {
    const cor = d.cor || '#003d7a';
    const itens = d.itens || [];
    const max = Math.max(1, ...itens.map(i => i.valor || 0));
    const n = itens.length;
    const pontos = itens.map((item, i) => {
      const x = 50 + (n > 1 ? (i * 320) / (n - 1) : 160);
      const y = 30 + 180 - ((item.valor || 0) / max) * 180;
      return { x, y, item };
    });
    let conteudo = '';
    if (pontos.length > 1) {
      conteudo += `<polyline points="${pontos.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}" fill="none" stroke="${cor}" stroke-width="2.5"/>`;
    }
    pontos.forEach(p => {
      conteudo += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${cor}"/>`;
      conteudo += `<text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" font-size="10" text-anchor="middle" fill="#333" font-family="Arial">${esc(p.item.valor)}</text>`;
      conteudo += `<text x="${p.x.toFixed(1)}" y="225" font-size="10" text-anchor="middle" fill="#666" font-family="Arial">${esc(p.item.rotulo)}</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250">`
      + `<rect width="400" height="250" fill="#ffffff"/>`
      + `<line x1="50" y1="210" x2="380" y2="210" stroke="#999"/>`
      + `<line x1="50" y1="30" x2="50" y2="210" stroke="#999"/>`
      + conteudo + `</svg>`;
  }

  function svgSwot(d) {
    const cores = d.cores || { S: '#15803d', W: '#b91c1c', O: '#2563eb', T: '#b45309' };
    const labels = { S: 'FORÇAS', W: 'FRAQUEZAS', O: 'OPORTUNIDADES', T: 'AMEAÇAS' };
    const pos = { S: [0, 0], W: [300, 0], O: [0, 200], T: [300, 200] };
    let quads = '';
    ['S', 'W', 'O', 'T'].forEach(k => {
      const [x, y] = pos[k];
      quads += `<rect x="${x + 2}" y="${y + 2}" width="296" height="196" fill="${cores[k]}" rx="6"/>`;
      quads += `<text x="${x + 14}" y="${y + 26}" font-size="14" font-weight="bold" fill="#fff" font-family="Arial">${labels[k]}</text>`;
      (d[k] || []).slice(0, 9).forEach((item, i) => {
        const linha = item.length > 42 ? item.slice(0, 40) + '…' : item;
        quads += `<text x="${x + 14}" y="${y + 48 + i * 17}" font-size="11" fill="#fff" font-family="Arial">• ${esc(linha)}</text>`;
      });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">`
      + `<rect width="600" height="400" fill="#ffffff"/>` + quads + `</svg>`;
  }

  function svgFluxograma(d) {
    const cor = d.cor || '#003d7a';
    const passos = d.passos || [];
    const larg = 220, alt = 44, gap = 28, cx = 200;
    let conteudo = '';
    let y = 20;
    passos.forEach((p, i) => {
      const ehInicioFim = p.tipo === 'inicio' || p.tipo === 'fim';
      const ehDecisao = p.tipo === 'decisao';
      const x = cx - larg / 2;
      if (ehDecisao) {
        const mx = cx, my = y + alt / 2;
        conteudo += `<polygon points="${mx},${y} ${mx + larg / 2},${my} ${mx},${y + alt} ${mx - larg / 2},${my}" fill="#fff" stroke="${cor}" stroke-width="2"/>`;
        conteudo += `<text x="${cx}" y="${my + 4}" font-size="12" text-anchor="middle" fill="#1a1a1a" font-family="Arial">${esc(p.texto)}</text>`;
      } else {
        const rx = ehInicioFim ? alt / 2 : 8;
        conteudo += `<rect x="${x}" y="${y}" width="${larg}" height="${alt}" rx="${rx}" fill="${cor}"/>`;
        conteudo += `<text x="${cx}" y="${y + alt / 2 + 4}" font-size="12" text-anchor="middle" fill="#fff" font-family="Arial">${esc(p.texto)}</text>`;
      }
      if (i < passos.length - 1) {
        conteudo += `<line x1="${cx}" y1="${y + alt}" x2="${cx}" y2="${y + alt + gap}" stroke="${cor}" stroke-width="2"/>`;
        conteudo += `<polygon points="${cx - 5},${y + alt + gap - 6} ${cx + 5},${y + alt + gap - 6} ${cx},${y + alt + gap}" fill="${cor}"/>`;
      }
      y += alt + gap;
    });
    const totalH = y + 10;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${totalH}" width="400" height="${totalH}">`
      + `<rect width="400" height="${totalH}" fill="#ffffff"/>` + conteudo + `</svg>`;
  }

  function svgOrganograma(d) {
    const corBase = d.cor || '#003d7a';
    function tonalidade(hex, fator) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      r = Math.round(r + (255 - r) * fator);
      g = Math.round(g + (255 - g) * fator);
      b = Math.round(b + (255 - b) * fator);
      return `rgb(${r},${g},${b})`;
    }
    // calcula larguras (cada folha ocupa 130px)
    function larguraDe(no) {
      if (!no.filhos || no.filhos.length === 0) return 130;
      return no.filhos.reduce((s, f) => s + larguraDe(f), 0);
    }
    const boxW = 110, boxH = 36, vGap = 40;
    let conteudo = '';
    let maxY = 0;
    function desenhar(no, x, y, larg, prof) {
      const cx = x + larg / 2;
      const bx = cx - boxW / 2;
      const cor = tonalidade(corBase, Math.min(prof * 0.22, 0.66));
      conteudo += `<rect x="${bx.toFixed(1)}" y="${y}" width="${boxW}" height="${boxH}" rx="6" fill="${cor}"/>`;
      const texto = no.texto && no.texto.length > 16 ? no.texto.slice(0, 15) + '…' : (no.texto || '');
      conteudo += `<text x="${cx.toFixed(1)}" y="${y + boxH / 2 + 4}" font-size="11" text-anchor="middle" fill="#fff" font-family="Arial">${esc(texto)}</text>`;
      maxY = Math.max(maxY, y + boxH);
      if (no.filhos && no.filhos.length > 0) {
        const yFilho = y + boxH + vGap;
        let xCursor = x;
        const centros = [];
        no.filhos.forEach(f => {
          const lf = larguraDe(f);
          desenhar(f, xCursor, yFilho, lf, prof + 1);
          centros.push(xCursor + lf / 2);
          xCursor += lf;
        });
        // linha vertical do pai
        conteudo += `<line x1="${cx.toFixed(1)}" y1="${y + boxH}" x2="${cx.toFixed(1)}" y2="${y + boxH + vGap / 2}" stroke="#999" stroke-width="2"/>`;
        // linha horizontal conectando filhos
        conteudo += `<line x1="${centros[0].toFixed(1)}" y1="${y + boxH + vGap / 2}" x2="${centros[centros.length - 1].toFixed(1)}" y2="${y + boxH + vGap / 2}" stroke="#999" stroke-width="2"/>`;
        // descidas até cada filho
        centros.forEach(c => {
          conteudo += `<line x1="${c.toFixed(1)}" y1="${y + boxH + vGap / 2}" x2="${c.toFixed(1)}" y2="${yFilho}" stroke="#999" stroke-width="2"/>`;
        });
      }
    }
    if (d.raiz) {
      const largTotal = larguraDe(d.raiz);
      desenhar(d.raiz, 0, 10, largTotal, 0);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largTotal} ${maxY + 10}" width="${largTotal}" height="${maxY + 10}">`
        + `<rect width="${largTotal}" height="${maxY + 10}" fill="#ffffff"/>` + conteudo + `</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><rect width="200" height="60" fill="#fff"/></svg>`;
  }

  // Retorna o SVG-string de um visual, ou null se não for rasterizável
  function svgDoVisual(visual) {
    const d = visual.dados || {};
    switch (visual.tipo) {
      case 'grafico-barras': return svgGraficoBarras(d);
      case 'grafico-pizza': return svgGraficoPizza(d);
      case 'grafico-linha': return svgGraficoLinha(d);
      case 'swot': return svgSwot(d);
      case 'fluxograma': return svgFluxograma(d);
      case 'organograma': return svgOrganograma(d);
      default: return null;
    }
  }

  // Converte um SVG-string em PNG data URL (via canvas)
  // Retorna Promise<{dataUrl, largura, altura}>
  function svgParaPNG(svgString, escala) {
    escala = escala || 2;
    return new Promise((resolve, reject) => {
      const mw = svgString.match(/width="([\d.]+)"/);
      const mh = svgString.match(/height="([\d.]+)"/);
      const w = mw ? parseFloat(mw[1]) : 400;
      const h = mh ? parseFloat(mh[1]) : 250;
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = w * escala;
          canvas.height = h * escala;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve({ dataUrl: canvas.toDataURL('image/png'), largura: w, altura: h });
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e);
        }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Falha ao rasterizar SVG')); };
      img.src = url;
    });
  }

  // Pré-rasteriza todos os visuais SVG de um projeto.
  // Retorna { [visualId]: {dataUrl, largura, altura} }
  async function rasterizarVisuais(projeto) {
    const resultado = {};
    for (const v of (projeto.visuais || [])) {
      const svg = svgDoVisual(v);
      if (svg) {
        try {
          resultado[v.id] = await svgParaPNG(svg, 2);
        } catch (e) {
          console.warn('Não foi possível rasterizar visual', v.id, e);
        }
      }
    }
    return resultado;
  }

  window.TCC = window.TCC || {};
  window.TCC.visual = {
    SwotEditor,
    OrganogramaEditor,
    CronogramaEditor,
    GraficoBarrasEditor,
    GraficoPizzaEditor,
    GraficoLinhaEditor,
    TabelaEditor,
    FluxogramaEditor,
    ImagemEditor,
    VisualPreview,
    svgDoVisual,
    svgParaPNG,
    rasterizarVisuais,
    tiposDisponiveis: [
      { id: 'imagem', nome: 'Imagem (enviar pronta)', icone: '▣', descricao: 'Suba um gráfico ou figura feita fora' },
      { id: 'swot', nome: 'Matriz SWOT', icone: '◰', descricao: 'Forças, fraquezas, oportunidades, ameaças' },
      { id: 'grafico-barras', nome: 'Gráfico de Barras', icone: '▮', descricao: 'Comparar valores' },
      { id: 'grafico-pizza', nome: 'Gráfico de Pizza', icone: '◓', descricao: 'Proporções e percentuais' },
      { id: 'grafico-linha', nome: 'Gráfico de Linha', icone: '⤴', descricao: 'Evolução ao longo do tempo' },
      { id: 'tabela', nome: 'Tabela', icone: '⊞', descricao: 'Dados tabulares ABNT' },
      { id: 'cronograma', nome: 'Cronograma', icone: '☰', descricao: 'Atividades por período' },
      { id: 'organograma', nome: 'Organograma', icone: '⊟', descricao: 'Hierarquia organizacional' },
      { id: 'fluxograma', nome: 'Fluxograma', icone: '⇄', descricao: 'Sequência de processos' }
    ]
  };
})();
