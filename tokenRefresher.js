const axios = require("axios");
const fs = require("fs");

// ⚙️ Configuración inicial
const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";

// 🔐 Archivo local donde se guardarán los tokens
const TOKEN_FILE = "./meli_tokens.json";

// 📘 Función para leer los tokens guardados
function getTokens() {
  if (!fs.existsSync(TOKEN_FILE)) {
    throw new Error("No existe el archivo meli_tokens.json. Guardá tus tokens iniciales primero.");
  }
  const data = fs.readFileSync(TOKEN_FILE, "utf8");
  return JSON.parse(data);
}

// 💾 Guardar tokens nuevos en el archivo
function saveTokens(tokens) {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2));
  console.log("✅ Tokens actualizados correctamente.");
}

// 🔁 Refrescar el token cuando expira
async function refreshToken() {
  try {
    const { refresh_token } = getTokens();

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token
    });

    const res = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    saveTokens(res.data);
  } catch (error) {
    console.error("❌ Error al refrescar el token:", error.response?.data || error.message);
  }
}

// 🧠 Función de ejemplo para usar siempre un token válido
async function getValidAccessToken() {
  const tokens = getTokens();
  const expiresAt = tokens.created_at + tokens.expires_in * 1000;

  if (Date.now() >= expiresAt) {
    console.log("⚠️ Token expirado. Refrescando...");
    await refreshToken();
    return getTokens().access_token;
  }

  return tokens.access_token;
}

// 🚀 Ejemplo de uso
(async () => {
  try {
    const accessToken = await getValidAccessToken();

    const res = await axios.get("https://api.mercadolibre.com/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    console.log("👤 Usuario conectado:", res.data.nickname);
  } catch (err) {
    console.error("❌ Error:", err.response?.data || err.message);
  }
})();
