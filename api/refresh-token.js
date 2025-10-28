import axios from "axios";
import fs from "fs";

const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";
const TOKEN_FILE = "/tmp/meli_tokens.json"; // Se guarda temporalmente en el entorno de ejecución

export default async function handler(req, res) {
  try {
    const { refresh_token } = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token,
    });

    const response = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    fs.writeFileSync(TOKEN_FILE, JSON.stringify(response.data, null, 2));
    res.status(200).json({ message: "Token actualizado", data: response.data });
  } catch (e) {
    res.status(500).json({ error: e.response?.data || e.message });
  }
}
