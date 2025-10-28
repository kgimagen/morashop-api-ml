const functions = require("firebase-functions");
const admin = require("firebase-admin");
const axios = require("axios");

// Inicializa Firebase Admin (solo una vez)
admin.initializeApp();
const db = admin.firestore();

// ⚙️ Configuración de MercadoLibre
const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";

// 📘 Documento donde se guarda el token
const TOKEN_DOC = db.collection("meli").doc("tokens");

/**
 * 🔁 Refresca el token de MercadoLibre cada 6 horas
 */
exports.refreshMeliToken = functions.pubsub
  .schedule("every 6 hours")
  .timeZone("America/Argentina/Buenos_Aires")
  .onRun(async () => {
    try {
      // Obtener el refresh_token actual desde Firestore
      const docSnap = await TOKEN_DOC.get();
      if (!docSnap.exists) throw new Error("No existe el documento de tokens en Firestore");

      const { refresh_token } = docSnap.data();
      if (!refresh_token) throw new Error("Falta refresh_token en Firestore");

      // Llamada al endpoint de MercadoLibre
      const body = new URLSearchParams({
        grant_type: "refresh_token",
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        refresh_token,
      });

      const response = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const newData = {
        ...response.data,
        created_at: Date.now(),
      };

      // Guardar en Firestore
      await TOKEN_DOC.set(newData, { merge: true });
      console.log("✅ Token actualizado correctamente en Firestore");
      return null;
    } catch (error) {
      console.error("❌ Error al refrescar token:", error.response?.data || error.message);
      throw new Error("Fallo al refrescar token de MercadoLibre");
    }
  });


async function refreshAndSave() {
  const snap = await TOKEN_DOC.get();
  const { refresh_token } = snap.data() || {};
  if (!refresh_token) throw new Error("Falta refresh_token");

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token,
  });

  const { data } = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  const payload = { ...data, created_at: Date.now() };
  await TOKEN_DOC.set(payload, { merge: true });
  return payload;
}

exports.getMeliToken = functions.https.onRequest(async (req, res) => {
  try {
    let doc = await TOKEN_DOC.get();
    let data = doc.exists ? doc.data() : {};

    const expiresAt = data?.created_at && data?.expires_in
      ? data.created_at + (data.expires_in - 120) * 1000 // 2 min de margen
      : 0;

    if (!data?.access_token || Date.now() >= expiresAt) {
      data = await refreshAndSave();
    }

    return res.status(200).json({ access_token: data.access_token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});
