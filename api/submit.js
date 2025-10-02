import { google } from "googleapis";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const feedback = req.body;

    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(
        Buffer.from(process.env.GOOGLE_SA_KEY_BASE64, "base64").toString("utf8")
      ),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"]
    });

    const sheets = google.sheets({ version: "v4", auth });

    const values = [
      [
        new Date().toLocaleString(),
        feedback.staffId,
        feedback.role,
        feedback.duration,
        feedback.motivation,
        feedback.challenges,
        feedback.clearRole,
        feedback.rewarding,
        feedback.frustration,
        feedback.onTrack,
        feedback.miniProjectSupport,
        feedback.miniProjectIdeas,
        feedback.dataIdeaInterest,
        feedback.dataProblem,
        feedback.skillsUsed,
        feedback.empower,
        feedback.nextStep,
        feedback.comments,
        "Validated",
        feedback.name,
        feedback.email
      ]
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.SPREADSHEET_ID,
      range: "Volunteer_Feedback!A:Z",
      valueInputOption: "USER_ENTERED",
      requestBody: { values }
    });

    return res.json({ success: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
}
