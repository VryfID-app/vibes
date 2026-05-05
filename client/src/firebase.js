// Placeholder Firebase config — no firebase npm package installed yet.
// TODO: run `npm install firebase --prefix client` and populate VITE_FIREBASE_* env vars in Vercel
// to enable live Firestore saving. Until then, savePreferences() is a no-op that logs locally.

console.warn('[VryfID Vibes] Firebase not configured. Set VITE_FIREBASE_* env vars to enable Firestore.');

export async function savePreferences(data) {
  console.log('[Firebase stub] Would save to vibes_preferences:', data);
  return { id: data.sessionId };
}
