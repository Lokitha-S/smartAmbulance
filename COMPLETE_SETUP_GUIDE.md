# Complete Setup Guide - Smart Ambulance System

This is a complete step-by-step guide to set up and run the Smart Ambulance System from scratch.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Setup (Django)](#backend-setup-django)
3. [Frontend Setup (React)](#frontend-setup-react)
4. [Running the Application](#running-the-application)
5. [Accessing the Application](#accessing-the-application)
6. [Optional: ESP8266 IoT Device](#optional-esp8266-iot-device)

---

## Prerequisites

### Step 1: Install Python

**For Windows:**
1. Download Python 3.9+ from https://www.python.org/downloads/
2. **IMPORTANT:** During installation, check ✅ "Add Python to PATH"
3. Click "Install Now"
4. Verify installation:
   ```cmd
   python --version
   pip --version
   ```

**For macOS:**
```bash
# Check if Python is installed
python3 --version

# If not installed, install via Homebrew:
brew install python3
```

**For Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install python3 python3-pip python3-venv
```

### Step 2: Install Node.js

1. Download Node.js LTS from https://nodejs.org/
2. Install it (default settings are fine)
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

---

## Backend Setup (Django)

### Step 1: Navigate to Backend Directory

**Windows:**
```cmd
cd "C:\Users\YourName\Downloads\teamtvk 2\smart-ambulance-system\ambulance-backend"
```

**macOS/Linux:**
```bash
cd "/Users/harish/Downloads/teamtvk 2/smart-ambulance-system/ambulance-backend"
```

### Step 2: Create Virtual Environment

**Windows:**
```cmd
python -m venv venv
```

**macOS/Linux:**
```bash
python3 -m venv venv
```

### Step 3: Activate Virtual Environment

**Windows (CMD):**
```cmd
venv\Scripts\activate
```

**Windows (PowerShell):**
```powershell
venv\Scripts\Activate.ps1
# If you get an error, run this first:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

**✅ Success indicator:** You should see `(venv)` at the beginning of your command prompt.

### Step 4: Install Python Dependencies

```bash
pip install -r requirements.txt
```

This will take a few minutes. Wait for it to complete.

### Step 5: Create .env File

Create a new file named `.env` in the `ambulance-backend` folder.

**Windows:**
```cmd
# In the ambulance-backend folder
notepad .env
```

**macOS/Linux:**
```bash
nano .env
# Or use any text editor
```

**Paste this content:**
```
SECRET_KEY=django-insecure-dev-key-change-in-production-12345
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
```

**Save and close the file.**

### Step 6: Run Database Migrations

```bash
python manage.py migrate
```

You should see output like:
```
Operations to perform:
  Apply all migrations: admin, auth, authentication, authtoken, contenttypes, iot, sessions, users
Running migrations:
  Applying iot.0001_initial... OK
  ...
```

---

## Frontend Setup (React)

### Step 1: Navigate to Frontend Directory

**Windows:**
```cmd
cd "C:\Users\YourName\Downloads\teamtvk 2\smart-ambulance-system\ambulance-frontend"
```

**macOS/Linux:**
```bash
cd "/Users/harish/Downloads/teamtvk 2/smart-ambulance-system/ambulance-frontend"
```

### Step 2: Install Node Dependencies

```bash
npm install
```

This will take 2-5 minutes. Wait for it to complete.

### Step 3: Install Chart.js Dependencies

```bash
npm install chart.js@^4.5.1 react-chartjs-2@^5.3.1
```

---

## Running the Application

You need to run **both** backend and frontend servers. You can use two terminal windows/tabs.

### Terminal 1: Backend Server

**Windows:**
```cmd
cd "C:\Users\YourName\Downloads\teamtvk 2\smart-ambulance-system\ambulance-backend"
venv\Scripts\activate
python manage.py runserver 8000
```

**macOS/Linux:**
```bash
cd "/Users/harish/Downloads/teamtvk 2/smart-ambulance-system/ambulance-backend"
source venv/bin/activate
python manage.py runserver 8000
```

**✅ Success:** You should see:
```
System check identified no issues (0 silenced).
November 23, 2025 - 16:00:00
Django version 4.2.7, using settings 'ambulance_system.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

**⚠️ Keep this terminal open!** Don't close it.

### Terminal 2: Frontend Server

**Windows:**
```cmd
cd "C:\Users\YourName\Downloads\teamtvk 2\smart-ambulance-system\ambulance-frontend"
npm start
```

**macOS/Linux:**
```bash
cd "/Users/harish/Downloads/teamtvk 2/smart-ambulance-system/ambulance-frontend"
PORT=3001 npm start
```

**✅ Success:** You should see:
```
Compiling...
Compiled successfully!

You can now view ambulance-frontend in the browser.

  Local:            http://localhost:3001
  On Your Network:  http://192.168.1.100:3001
```

**⚠️ Keep this terminal open too!** The browser should open automatically.

---

## Accessing the Application

### Step 1: Open Your Browser

The frontend should open automatically. If not, manually open:
- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:8000/api/
- **Admin Panel:** http://localhost:8000/admin/

### Step 2: Login

You'll see a login page. You can:
- **Register a new account** (click "Sign Up")
- **Use demo credentials** (if available)

### Step 3: Navigate the Dashboard

Once logged in, you'll see:
- **Driver Dashboard** - For ambulance drivers
- **Hospital Dashboard** - For hospital staff (shows IoT device data)
- **Admin Dashboard** - For system administrators

---

## Troubleshooting

### Backend Issues

**Problem: "python is not recognized"**
- **Solution:** Python not in PATH. Reinstall Python and check "Add to PATH"

**Problem: "No module named 'django'"**
- **Solution:** Virtual environment not activated. Run `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)

**Problem: Port 8000 already in use**
- **Solution:** 
  - Windows: `netstat -ano | findstr :8000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:8000 | xargs kill -9`
  - Or use a different port: `python manage.py runserver 8001`

**Problem: Migration errors**
- **Solution:** 
  ```bash
  python manage.py makemigrations
  python manage.py migrate
  ```

### Frontend Issues

**Problem: "npm is not recognized"**
- **Solution:** Node.js not installed or not in PATH. Reinstall Node.js and restart terminal

**Problem: "Permission denied" (Mac/Linux)**
- **Solution:** 
  ```bash
  chmod +x node_modules/.bin/*
  # Or use npx:
  PORT=3001 npx react-scripts start
  ```

**Problem: Port 3001 already in use**
- **Solution:** 
  - Mac/Linux: `lsof -ti:3001 | xargs kill -9`
  - Windows: `netstat -ano | findstr :3001` then kill the process
  - Or change port in `package.json`

**Problem: "Module not found" errors**
- **Solution:** 
  ```bash
  rm -rf node_modules package-lock.json  # Mac/Linux
  rmdir /s node_modules  # Windows
  del package-lock.json  # Windows
  npm install
  ```

### Connection Issues

**Problem: Frontend can't connect to backend**
- **Solution:** 
  1. Make sure backend is running on port 8000
  2. Check `src/services/api.js` has correct URL: `http://localhost:8000/api/`
  3. Check browser console (F12) for CORS errors
  4. Verify CORS settings in Django `settings.py`

---

## Optional: ESP8266 IoT Device

If you want to connect a physical IoT device to monitor patient vitals:

### Step 1: Hardware Setup
- Connect DHT11 temperature sensor to ESP8266
- Connect MAX30105 heart rate sensor to ESP8266
- See `IOT_SETUP_GUIDE.md` for wiring details

### Step 2: Software Setup
1. Install Arduino IDE
2. Install ESP8266 board support
3. Install required libraries (MAX30105, DHT, ArduinoJson)
4. Open `ESP8266_HealthMonitor.ino` in Arduino IDE

### Step 3: Configure Code
1. Update WiFi credentials:
   ```cpp
   const char* ssid = "Your_WiFi_SSID";
   const char* password = "Your_WiFi_Password";
   ```

2. Find your computer's IP address:
   - **Windows:** `ipconfig` (look for IPv4 Address)
   - **Mac/Linux:** `ifconfig | grep "inet " | grep -v 127.0.0.1`

3. Update server URL:
   ```cpp
   const char* serverURL = "http://YOUR_IP_ADDRESS:8000/api/iot/receive/";
   ```
   Example: `http://192.168.1.100:8000/api/iot/receive/`

### Step 4: Upload to ESP8266
1. Connect ESP8266 via USB
2. Select board: **Tools → Board → NodeMCU 1.0 (ESP-12E Module)**
3. Select port: **Tools → Port → COM3** (or your port)
4. Click **Upload**

### Step 5: View Data
- Data will appear automatically in Hospital/Admin dashboards
- Check Serial Monitor (115200 baud) for device status

---

## Quick Reference

### Start Backend (Terminal 1)
```bash
cd ambulance-backend
source venv/bin/activate  # Mac/Linux
# OR
venv\Scripts\activate      # Windows
python manage.py runserver 8000
```

### Start Frontend (Terminal 2)
```bash
cd ambulance-frontend
npm start  # Will use port 3001
```

### URLs
- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:8000/api/
- **Admin:** http://localhost:8000/admin/

### Stop Servers
- Press `CTRL + C` in each terminal window

---

## Next Steps

1. ✅ Both servers running
2. ✅ Application accessible in browser
3. ✅ Login/Register account
4. ✅ Explore dashboards
5. (Optional) Connect ESP8266 IoT device
6. (Optional) Create demo users for testing

**Need Help?** Check:
- `IOT_SETUP_GUIDE.md` for IoT device setup
- `WINDOWS_SETUP.md` for Windows-specific instructions
- Backend terminal for error messages
- Browser console (F12) for frontend errors

---

## Summary Checklist

- [ ] Python installed and in PATH
- [ ] Node.js installed
- [ ] Backend virtual environment created and activated
- [ ] Backend dependencies installed (`pip install -r requirements.txt`)
- [ ] `.env` file created in backend folder
- [ ] Database migrations run (`python manage.py migrate`)
- [ ] Backend server running on port 8000
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Frontend server running on port 3001
- [ ] Application accessible at http://localhost:3001
- [ ] Can login/register
- [ ] Dashboards are working

**You're all set! 🎉**

