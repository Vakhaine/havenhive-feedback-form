import { google } from "googleapis";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({ error: "Staff ID required" });
    }

    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(
        Buffer.from(process.env.GOOGLE_SA_KEY_BASE64, "base64").toString("utf8")
      ),
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"]
    });

    const sheets = google.sheets({ version: "v4", auth });

    const range = "Employee_Data!A2:C"; // Staff ID, Full Name, Email
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.SPREADSHEET_ID,
      range
    });

    const rows = response.data.values || [];
    const found = rows.find(r => (r[0] || "").trim() === staffId.trim());

    if (!found) {
      return res.json({ valid: false, message: "Incorrect ID, contact Admin for your ID" });
    }

    return res.json({
      valid: true,
      name: found[1] || "",
      email: found[2] || ""
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}
