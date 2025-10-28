const axios = require("axios");
const fs = require("fs");

// ⚙️ Configuración
const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";
const TOKEN_FILE = "./meli_tokens.json";

// 📘 Leer tokens del archivo
function getTokens() {
  if (!fs.existsSync(TOKEN_FILE)) throw new Error("No existe meli_tokens.json");
  return JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
}

// 💾 Guardar tokens nuevos
function saveTokens(tokens) {
  tokens.created_at = Date.now();
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2));
  console.log(`[${new Date().toLocaleString()}] ✅ Tokens actualizados.`);
}

// 🔁 Refrescar token
async function refreshToken() {
  try {
    const { refresh_token } = getTokens();
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token,
    });

    const res = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    saveTokens(res.data);
  } catch (err) {
    console.error(`[${new Date().toLocaleString()}] ❌ Error al refrescar:`, err.response?.data || err.message);
  }
}

// 🧠 Obtener token válido
async function getValidAccessToken() {
  const tokens = getTokens();
  const expiresAt = tokens.created_at + tokens.expires_in * 1000;

  if (Date.now() >= expiresAt) {
    console.log(`[${new Date().toLocaleString()}] ⚠️ Token expirado, renovando...`);
    await refreshToken();
    return getTokens().access_token;
  }

  return tokens.access_token;
}

// 🚀 Proceso de verificación automática
async function checkConnection() {
  try {
    const accessToken = await getValidAccessToken();
    const res = await axios.get("https://api.mercadolibre.com/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    console.log(`[${new Date().toLocaleString()}] 👤 Usuario conectado: ${res.data.nickname}`);
  } catch (err) {
    console.error(`[${new Date().toLocaleString()}] ❌ Error de conexión:`, err.response?.data || err.message);
  }
}

// 🔄 Ejecutar cada 6 horas
checkConnection();
setInterval(async () => {
  console.log(`\n[${new Date().toLocaleString()}] 🔄 Verificando token...`);
  await checkConnection();
}, 6 * 60 * 60 * 1000); // 6 horas
