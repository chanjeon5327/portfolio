/**
 * 로컬 저장소 레이어.
 * - 텍스트 필드값 / 진행상태 / 승인상태 -> localStorage (JSON)
 * - 업로드 파일(Blob)                  -> IndexedDB
 * 서버가 없는 정적 페이지이므로 모든 데이터는 이 브라우저(이 기기)에만 남는다.
 */

const DB_NAME = 'productPlannerDB';
const DB_VERSION = 1;
const FILE_STORE = 'files';
const LS_KEY = 'productPlannerState.v1';

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(FILE_STORE)) {
        const store = db.createObjectStore(FILE_STORE, { keyPath: 'fileId' });
        store.createIndex('byStep', 'stepId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

const Storage = {
  // ---------- 텍스트/진행상태 (localStorage) ----------
  loadState() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return { currentStep: 1, completedSteps: [], formData: {} };
      const parsed = JSON.parse(raw);
      return {
        currentStep: parsed.currentStep || 1,
        completedSteps: parsed.completedSteps || [],
        formData: parsed.formData || {},
      };
    } catch (e) {
      console.error('상태 로드 실패', e);
      return { currentStep: 1, completedSteps: [], formData: {} };
    }
  },

  saveState(state) {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  },

  clearState() {
    localStorage.removeItem(LS_KEY);
  },

  // ---------- 파일 (IndexedDB) ----------
  async addFile(stepId, file) {
    const db = await openDB();
    const fileId = `${stepId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      fileId,
      stepId,
      name: file.name,
      type: file.type,
      size: file.size,
      blob: file,
      addedAt: Date.now(),
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).put(record);
      tx.oncomplete = () => resolve(fileId);
      tx.onerror = () => reject(tx.error);
    });
  },

  async getFilesByStep(stepId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readonly');
      const idx = tx.objectStore(FILE_STORE).index('byStep');
      const req = idx.getAll(IDBKeyRange.only(stepId));
      req.onsuccess = () => resolve(req.result.sort((a, b) => a.addedAt - b.addedAt));
      req.onerror = () => reject(req.error);
    });
  },

  async getAllFiles() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readonly');
      const req = tx.objectStore(FILE_STORE).getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async deleteFile(fileId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).delete(fileId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async clearAllFiles() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(FILE_STORE, 'readwrite');
      tx.objectStore(FILE_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
};
