// Android injects this origin-scoped channel only into the first-party demo.
export function sendAndroidReceipt(env, message) {
 if (!/(?:^| )TelikomSelfCareDemo\//.test(env.navigator.userAgent)) return 'browser';
 if (typeof env.TelikomReceipt?.postMessage !== 'function') return 'unavailable';
 try { env.TelikomReceipt.postMessage(JSON.stringify(message)); return 'sent'; }
 catch { return 'unavailable'; }
}
