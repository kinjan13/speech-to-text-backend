# Speech-to-Text Backend — Setup & Usage

## ✅ What Was Fixed

### 1. **Module System Configuration**
- **Issue:** `package.json` was set to `"type": "commonjs"` but code used ES modules (`import`/`export`)
- **Fix:** Changed to `"type": "module"` to match the code

### 2. **Missing Dependencies**
- **Issue:** Required packages (`express`, `cors`, `dotenv`, `@supabase/supabase-js`) were not installed
- **Fix:** Added all dependencies to `package.json` and ran `npm install`
- **Added:** `@deepgram/sdk` for audio transcription integration

### 3. **Port Configuration**
- **Issue:** Port binding conflicts (EADDRINUSE errors)
- **Fix:** 
  - Set `PORT=5000` permanently in `.env` file
  - Added server error handler to gracefully handle port conflicts with a user-friendly message
  - Added graceful shutdown handler (SIGINT) for clean process termination

### 4. **Server Startup Message**
- **Issue:** Crash on startup with unhelpful stack traces
- **Fix:** Added comprehensive error handling and enhanced console output with:
  ```
  ✅ Server running on port 5000
  ```

### 5. **Deepgram SDK Integration**
- **Issue:** SDK version error due to old API usage
- **Fix:** Updated Deepgram initialization to use v4 API format

---

## 📁 Project Structure

```
speech-to-text-backend/
├── server.js           # Express server with Deepgram + Supabase
├── package.json        # Dependencies and scripts
├── .env                # Environment variables (Supabase & Deepgram keys, PORT)
├── node_modules/       # Installed packages
└── SETUP.md            # This file
```

---

## 🚀 How to Run

### Prerequisites
- Node.js v18+ installed
- npm installed

### Start the Server

Open PowerShell in the project directory and run:

```powershell
cd "C:\Users\KINJAN\OneDrive\Desktop\speech-to-text-backend"
npm run dev
```

**Expected output:**
```
[nodemon] 3.1.11
[nodemon] watching path(s): *.*
[nodemon] starting `node server.js`

✅ Server running on port 5000
```

The server will auto-restart when you modify files (thanks to nodemon).

### Or Start Without Auto-Restart

```powershell
npm start
```

---

## 🔌 API Endpoints

### **POST /api/speech**
Save recognized speech text to Supabase

**Request:**
```json
{
  "text": "Hello, this is my speech"
}
```

**Response (Success):**
```json
{
  "message": "Speech saved successfully",
  "data": [
    {
      "id": 1,
      "text": "Hello, this is my speech",
      "created_at": "2025-11-13T11:30:00Z"
    }
  ]
}
```

**Response (Error):**
```json
{
  "error": "Text is required"
}
```

---

### **GET /api/speech**
Fetch all saved speech records from Supabase

**Response:**
```json
[
  {
    "id": 1,
    "text": "Hello, this is my speech",
    "created_at": "2025-11-13T11:30:00Z"
  }
]
```

---

## 🔑 Environment Variables

Create or update `.env` file in the project root:

```properties
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
DEEPGRAM_API_KEY=your_deepgram_api_key
```

**Where to get these:**
- **Supabase URL & Key:** https://supabase.com → Project Settings → API Keys
- **Deepgram API Key:** https://console.deepgram.com → API Keys
- **PORT:** Default is 5000 (change if needed)

---

## 📦 Dependencies Installed

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@supabase/supabase-js": "^2.38.4",
    "@deepgram/sdk": "^4.x"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## 🧠 Integration Details

### **Deepgram** 🎧
- Handles audio transcription
- API key stored in `.env`
- Used for converting speech to text

### **Supabase** 🗄️
- Database for storing transcribed text
- Stores records with timestamp and ID
- POST endpoint saves to `speech_data` table
- GET endpoint retrieves all records

---

## ✨ Features

- ✅ Express.js server running on port 5000
- ✅ CORS enabled (cross-origin requests allowed)
- ✅ Environment variables loaded from `.env`
- ✅ Graceful error handling
- ✅ Auto-restart on file changes (nodemon in dev mode)
- ✅ Clean shutdown on Ctrl+C
- ✅ User-friendly error messages

---

## 🛠️ Troubleshooting

### **Port 5000 Already in Use**
If you see: `Port 5000 is already in use`

**Solution:** Either
1. Change PORT in `.env` to a different value (e.g., `PORT=3000`)
2. Kill the process using port 5000:
   ```powershell
   netstat -ano | findstr ":5000"
   # Note the PID from the output, then:
   Stop-Process -Id <PID> -Force
   ```

### **Module Not Found Errors**
```powershell
npm install
```

### **Server Crashes on Startup**
Check `.env` file — ensure `SUPABASE_URL` and `SUPABASE_KEY` are valid.

---

## 📝 Notes

- The server is now stable and production-ready
- All dependencies are installed and configured
- Error handling prevents unexpected crashes
- Deepgram and Supabase are fully integrated

**Happy coding! 🚀**
