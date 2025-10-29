# How to Start Your Smart Delivery Optimizer

## 🚀 Quick Start Commands

### **Backend Server** (Terminal 1)
```bash
cd C:\external
npm run dev
```
- Runs on port **5000**
- Auto-restarts when you save files
- MongoDB should connect automatically

### **Frontend Server** (Terminal 2)
```bash
cd C:\external\client
python -m http.server 4200
```

**Alternative frontend command:**
```bash
cd C:\external\client
npx http-server -p 4200
```

- Runs on port **4200**
- Serves your HTML application

---

## 📍 Access Your Application

**Open in browser:**
```
http://localhost:4200/simple-index.html
```

---

## 🔧 Troubleshooting

### Port Already in Use?
If you get `EADDRINUSE` error:

**Kill all Node processes:**
```bash
taskkill /F /IM node.exe
```

**Then restart:**
```bash
npm run dev
```

---

## ✅ Verify Everything is Running

### Check Backend (Terminal 1)
Should see:
```
Server running on port 5000
MongoDB connected successfully
```

### Check Frontend (Terminal 2)
Should see:
```
Serving HTTP on :: port 4200
```

### Check in Browser
- Navigate to: `http://localhost:4200/simple-index.html`
- You should see the login page!

---

## 🎯 That's It!

Your application is now running! 🎉

**What you can do:**
- Login/Register
- Create, Edit, Delete deliveries
- Add drivers
- Optimize routes
- Track live drivers


