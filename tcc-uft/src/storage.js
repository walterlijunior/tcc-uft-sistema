// ============================================================
// storage.js — Persistência local via IndexedDB
// ------------------------------------------------------------
// Mantém os trabalhos salvos no navegador. Permite múltiplos
// projetos. Backup como JSON exportável.
// ============================================================

(function() {
  const DB_NAME = 'tcc-uft-db';
  const DB_VERSION = 1;
  const STORE = 'projetos';

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('atualizadoEm', 'atualizadoEm');
          store.createIndex('titulo', 'metadata.titulo');
        }
      };
    });
    return dbPromise;
  }

  async function salvar(projeto) {
    const db = await openDB();
    projeto.atualizadoEm = new Date().toISOString();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(projeto);
      tx.oncomplete = () => resolve(projeto);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function carregar(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function listar() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
      req.onsuccess = () => {
        const lista = req.result || [];
        lista.sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
        resolve(lista);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function remover(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  // Backup completo como arquivo JSON
  async function exportarBackup() {
    const todos = await listar();
    const blob = new Blob([JSON.stringify({ versao: 1, exportadoEm: new Date().toISOString(), projetos: todos }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tcc-uft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importarBackup(file) {
    const texto = await file.text();
    const dados = JSON.parse(texto);
    if (!dados.projetos || !Array.isArray(dados.projetos)) {
      throw new Error('Arquivo de backup inválido');
    }
    for (const p of dados.projetos) {
      await salvar(p);
    }
    return dados.projetos.length;
  }

  window.TCC = window.TCC || {};
  window.TCC.storage = { salvar, carregar, listar, remover, exportarBackup, importarBackup };
})();
