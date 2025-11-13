import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import { createClient as createDeepgramClient } from "@deepgram/sdk";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// 🔗 Supabase connection
const supabase = createSupabaseClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// 🎙 Deepgram setup (v4+)
const deepgram = createDeepgramClient(process.env.DEEPGRAM_API_KEY);

// 📁 Configure multer for file uploads
const upload = multer({ dest: "uploads/" });

// 🧠 Root test route to confirm backend is live
app.get("/", (req, res) => {
  res.send("✅ Backend is live!");
});

// 🎧 POST - Upload audio, transcribe using Deepgram, and save to Supabase
app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
  try {
    const audioPath = req.file.path;
    const audio = fs.readFileSync(audioPath);

    // 🧠 Deepgram transcription
    const { result, error: dgError } = await deepgram.listen.prerecorded.transcribeFile(
      audio,
      { model: "nova-3", smart_format: true }
    );
    if (dgError) throw dgError;

    const transcript = result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";

    // 💾 Save to Supabase
    const { data, error } = await supabase
      .from("transcriptions")
      .insert([{ filename: req.file.originalname, text: transcript }])
      .select();

    if (error) throw error;

    // 🧹 Clean up local file (non-blocking)
    fs.unlink(audioPath, (err) => {
      if (err) console.error("Cleanup failed:", err);
    });

    res.status(200).json({
      message: "Audio transcribed and saved successfully!",
      transcript,
      data,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// 📦 GET - Fetch all transcriptions
app.get("/api/speech", async (req, res) => {
  const { data, error } = await supabase
    .from("transcriptions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json(data);
});

// 🚀 Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

// Handle listen errors
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is already in use. Please free it or set a new PORT in .env.`);
    process.exit(1);
  }
  console.error("Server error:", err);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down server...");
  server.close(() => process.exit(0));
});
