// ============================================================
// state.js — Gerenciamento de estado (reducer + context)
// ============================================================

(function() {
  const { createContext, useReducer, useEffect, useCallback } = React;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return 's_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  // Operações utilitárias sobre a árvore de seções
  function mapTree(secoes, fn, parent = null) {
    return secoes.map(s => {
      const novo = fn(s, parent);
      return { ...novo, filhos: mapTree(novo.filhos || [], fn, novo) };
    });
  }

  function findInTree(secoes, id) {
    for (const s of secoes) {
      if (s.id === id) return s;
      const f = findInTree(s.filhos || [], id);
      if (f) return f;
    }
    return null;
  }

  function removerNoTree(secoes, id) {
    return secoes
      .filter(s => s.id !== id)
      .map(s => ({ ...s, filhos: removerNoTree(s.filhos || [], id) }));
  }

  function inserirIrmao(secoes, idAlvo, novo, depois = true) {
    const result = [];
    for (const s of secoes) {
      if (s.id === idAlvo) {
        if (depois) { result.push(s); result.push(novo); }
        else { result.push(novo); result.push(s); }
      } else {
        result.push({ ...s, filhos: inserirIrmao(s.filhos || [], idAlvo, novo, depois) });
      }
    }
    return result;
  }

  function inserirFilho(secoes, idPai, novo) {
    return secoes.map(s => {
      if (s.id === idPai) {
        return { ...s, filhos: [...(s.filhos || []), novo] };
      }
      return { ...s, filhos: inserirFilho(s.filhos || [], idPai, novo) };
    });
  }

  function atualizarSecao(secoes, id, patch) {
    return secoes.map(s => {
      if (s.id === id) return { ...s, ...patch };
      return { ...s, filhos: atualizarSecao(s.filhos || [], id, patch) };
    });
  }

  function moverSecao(secoes, id, direcao) {
    // direcao: 'cima', 'baixo'
    function moverEm(arr) {
      const idx = arr.findIndex(s => s.id === id);
      if (idx === -1) {
        return arr.map(s => ({ ...s, filhos: moverEm(s.filhos || []) }));
      }
      const novo = [...arr];
      if (direcao === 'cima' && idx > 0) {
        [novo[idx - 1], novo[idx]] = [novo[idx], novo[idx - 1]];
      } else if (direcao === 'baixo' && idx < novo.length - 1) {
        [novo[idx + 1], novo[idx]] = [novo[idx], novo[idx + 1]];
      }
      return novo;
    }
    return moverEm(secoes);
  }

  // ============================================================
  // Reducer
  // ============================================================
  function reducer(state, action) {
    switch (action.type) {
      case 'CARREGAR_PROJETO':
        return { ...action.projeto, _dirty: false };

      case 'SET_METADATA':
        return { ...state, metadata: { ...state.metadata, ...action.patch }, _dirty: true };

      case 'SET_PRE_TEXTUAL':
        return {
          ...state,
          elementosPreTextuais: { ...state.elementosPreTextuais, [action.campo]: action.valor },
          _dirty: true
        };

      case 'ATUALIZAR_SECAO':
        return {
          ...state,
          secoes: window.TCC.abnt.reordenarNumeracao(atualizarSecao(state.secoes, action.id, action.patch)),
          _dirty: true
        };

      case 'ADICIONAR_SECAO_IRMA': {
        const novo = { id: uid(), titulo: action.titulo || 'NOVA SEÇÃO', conteudo: '', filhos: [], nivel: 1, numero: '' };
        const secoes = action.idReferencia
          ? inserirIrmao(state.secoes, action.idReferencia, novo, true)
          : [...state.secoes, novo];
        return { ...state, secoes: window.TCC.abnt.reordenarNumeracao(secoes), _dirty: true, _ultimaSecaoCriada: novo.id };
      }

      case 'ADICIONAR_SUBSECAO': {
        const novo = { id: uid(), titulo: action.titulo || 'Nova subseção', conteudo: '', filhos: [], nivel: 1, numero: '' };
        const secoes = inserirFilho(state.secoes, action.idPai, novo);
        return { ...state, secoes: window.TCC.abnt.reordenarNumeracao(secoes), _dirty: true, _ultimaSecaoCriada: novo.id };
      }

      case 'REMOVER_SECAO': {
        return { ...state, secoes: window.TCC.abnt.reordenarNumeracao(removerNoTree(state.secoes, action.id)), _dirty: true };
      }

      case 'MOVER_SECAO': {
        return { ...state, secoes: window.TCC.abnt.reordenarNumeracao(moverSecao(state.secoes, action.id, action.direcao)), _dirty: true };
      }

      case 'ADICIONAR_VISUAL':
        return { ...state, visuais: [...(state.visuais || []), action.visual], _dirty: true };

      case 'ATUALIZAR_VISUAL':
        return {
          ...state,
          visuais: state.visuais.map(v => v.id === action.id ? { ...v, ...action.patch } : v),
          _dirty: true
        };

      case 'REMOVER_VISUAL':
        return { ...state, visuais: state.visuais.filter(v => v.id !== action.id), _dirty: true };

      case 'ADICIONAR_REFERENCIA':
        return { ...state, referencias: [...(state.referencias || []), action.ref], _dirty: true };

      case 'ATUALIZAR_REFERENCIA':
        return {
          ...state,
          referencias: state.referencias.map(r => r.id === action.id ? { ...r, ...action.patch } : r),
          _dirty: true
        };

      case 'REMOVER_REFERENCIA':
        return { ...state, referencias: state.referencias.filter(r => r.id !== action.id), _dirty: true };

      case 'SET_CONFIG':
        return { ...state, config: { ...state.config, ...action.patch }, _dirty: true };

      case 'MARCAR_SALVO':
        return { ...state, _dirty: false };

      default:
        return state;
    }
  }

  function useProjeto(projetoInicial) {
    const [state, dispatch] = useReducer(reducer, projetoInicial || {});

    // Auto-save debounced
    useEffect(() => {
      if (!state || !state.id || !state._dirty) return;
      const t = setTimeout(async () => {
        try {
          await window.TCC.storage.salvar(state);
          dispatch({ type: 'MARCAR_SALVO' });
        } catch (e) {
          console.error('Erro ao salvar:', e);
        }
      }, 800);
      return () => clearTimeout(t);
    }, [state]);

    return [state, dispatch];
  }

  window.TCC = window.TCC || {};
  window.TCC.state = { useProjeto, uid, findInTree };
})();
