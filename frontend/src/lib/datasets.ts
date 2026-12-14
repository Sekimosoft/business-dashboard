export type Dataset = { id: string; name: string; csv: string };

export async function datasets(change?: Dataset | string): Promise<Dataset[]> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("sekimosoft-dashboard", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("sales", { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("sales", change ? "readwrite" : "readonly");
      const store = tx.objectStore("sales");
      if (typeof change === "string") store.delete(change);
      else if (change) store.put(change);
      const list = store.getAll();
      tx.oncomplete = () => { db.close(); resolve(list.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
