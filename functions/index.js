const functions = require("firebase-functions");
const axios = require("axios");

// ⚙️ Variables de entorno o reemplazá directamente
const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";
const REFRESH_TOKEN = "TG-68ffb2094cca6e00016715f5-355576322";

// 🕒 Se ejecuta cada 6 horas automáticamente
exports.refreshMeliToken = functions.pubsub
  .schedule("every 6 hours")
  .timeZone("America/Argentina/Buenos_Aires")
  .onRun(async (context) => {
    try {
      const body = new URLSearchParams({
        grant_type: "refresh_token",
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        refresh_token: REFRESH_TOKEN,
      });

      const response = await axios.post(
        "https://api.mercadolibre.com/oauth/token",
        body,
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      console.log("✅ Token actualizado correctamente:", response.data.access_token);
      return null;
    } catch (error) {
      console.error("❌ Error al refrescar el token:", error.response?.data || error.message);
      throw new Error("Fallo al refrescar token de MercadoLibre");
    }
  });
