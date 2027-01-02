// Optional, local-only username shortcuts. Firebase still checks every password.
// Anyone with access to this browser may be able to use its local key. Never
// enable this on a shared device or use it as proof of identity.
const encoder = new TextEncoder();
const storeName = 'shortcuts';

async function address(username) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(username));
  return new Uint8Array(digest);
}

function transaction(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('brainspark.deviceLogins', 1);
    open.onupgradeneeded = () => open.result.createObjectStore(storeName);
    const fail = () => reject(new Error('Device storage unavailable'));
    open.onerror = open.onblocked = fail;
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction(storeName, mode);
        tx.onabort = fail;
        const request = action(tx.objectStore(storeName));
        tx.oncomplete = () => resolve(request.result);
      } catch {
        fail();
      } finally {
        db.close();
      }
    };
  });
}

// A non-exportable local key keeps raw addresses out of storage. There is
// no saved password, password verifier, token, profile or remote directory.
export async function rememberLogin(username, uid, email, current) {
  const key = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  const id = await address(username);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = encoder.encode(JSON.stringify({uid,email}));
  const sealed = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:id}, key, data);
  await transaction('readwrite', store => {
    if (!current()) throw new Error('Account changed');
    return store.put({iv,key,sealed}, id);
  });
}

export async function savedLogin(username) {
  try {
    const id = await address(username);
    const record = await transaction('readonly', store => store.get(id));
    if (!record) return null;
    const {iv,key,sealed} = record;
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:id}, key, sealed);
    const {uid,email} = JSON.parse(new TextDecoder().decode(plain));
    if (typeof uid === 'string' && uid && typeof email === 'string') return {uid,email};
  } catch { /* Missing or disabled storage never prevents ordinary sign-in. */ }
  return null;
}

export const hasLogins = () => transaction('readonly', store => store.count());
export const forgetLogins = () => transaction('readwrite', store => store.clear());
