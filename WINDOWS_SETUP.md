# Windows Setup Guide for Smart Ambulance System

This guide provides Windows-specific instructions for setting up and running the Smart Ambulance System.

## Prerequisites for Windows

### 1. Install Python
1. Download Python 3.9+ from https://www.python.org/downloads/
2. **Important:** Check "Add Python to PATH" during installation
3. Verify installation:
   ```cmd
   python --version
   pip --version
   ```

### 2. Install Node.js
1. Download Node.js from https://nodejs.org/
2. Install the LTS version
3. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### 3. Install Git (Optional but recommended)
Download from https://git-scm.com/download/win

## Backend Setup (Windows)

### Step 1: Navigate to Backend Directory
```cmd
cd "C:\path\to\smart-ambulance-system\ambulance-backend"
```

### Step 2: Create Virtual Environment
```cmd
python -m venv venv
```

### Step 3: Activate Virtual Environment
```cmd
# In Command Prompt (CMD)
venv\Scripts\activate

# In PowerShell
venv\Scripts\Activate.ps1
# If you get an execution policy error, run:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Step 4: Install Dependencies
```cmd
pip install -r requirements.txt
```

### Step 5: Create .env File
Create a file named `.env` in the `ambulance-backend` folder with:
```
SECRET_KEY=django-insecure-dev-key-change-in-production-12345
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001
```

### Step 6: Run Migrations
```cmd
python manage.py migrate
```

### Step 7: Start Backend Server
```cmd
python manage.py runserver 8000
```

The backend will be available at: **http://localhost:8000**

## Frontend Setup (Windows)

### Step 1: Navigate to Frontend Directory
```cmd
cd "C:\path\to\smart-ambulance-system\ambulance-frontend"
```

### Step 2: Install Dependencies
```cmd
npm install
```

### Step 3: Install Chart.js Dependencies
```cmd
npm install chart.js@^4.5.1 react-chartjs-2@^5.3.1
```

### Step 4: Start Frontend Server
```cmd
# Using npm start (will use port 3001 as configured)
npm start

# Or specify port manually
set PORT=3001 && npm start
```

The frontend will be available at: **http://localhost:3001**

## ESP8266 Setup (Windows)

### Step 1: Install Arduino IDE
1. Download from https://www.arduino.cc/en/software
2. Install Arduino IDE
3. Open Arduino IDE

### Step 2: Install ESP8266 Board Support
1. Go to **File → Preferences**
2. Add this URL to "Additional Board Manager URLs":
   ```
   http://arduino.esp8266.com/stable/package_esp8266com_index.json
   ```
3. Go to **Tools → Board → Boards Manager**
4. Search for "ESP8266" and install

### Step 3: Install Required Libraries
Go to **Sketch → Include Library → Manage Libraries** and install:
- **MAX30105** by SparkFun
- **DHT sensor library** by Adafruit
- **ArduinoJson** by Benoit Blanchon

### Step 4: Configure ESP8266 Code
1. Open `ESP8266_HealthMonitor.ino` in Arduino IDE
2. Update WiFi credentials:
   ```cpp
   const char* ssid = "Your_WiFi_SSID";
   const char* password = "Your_WiFi_Password";
   ```

3. **Find Your Windows IP Address:**
   ```cmd
   ipconfig
   ```
   Look for "IPv4 Address" under your active network adapter (usually "Wireless LAN adapter Wi-Fi" or "Ethernet adapter")

4. Update server URL:
   ```cpp
   const char* serverURL = "http://YOUR_IP_ADDRESS:8000/api/iot/receive/";
   ```
   Example: `http://192.168.1.100:8000/api/iot/receive/`

### Step 5: Upload to ESP8266
1. Connect ESP8266 via USB
2. Select board: **Tools → Board → NodeMCU 1.0 (ESP-12E Module)**
3. Select port: **Tools → Port → COM3** (or your COM port)
4. Click **Upload**

## Running Both Servers (Windows)

### Option 1: Two Separate Command Windows

**Window 1 - Backend:**
```cmd
cd "C:\path\to\smart-ambulance-system\ambulance-backend"
venv\Scripts\activate
python manage.py runserver 8000
```

**Window 2 - Frontend:**
```cmd
cd "C:\path\to\smart-ambulance-system\ambulance-frontend"
npm start
```

### Option 2: Using PowerShell (Run Both in Background)

**Backend:**
```powershell
cd "C:\path\to\smart-ambulance-system\ambulance-backend"
.\venv\Scripts\Activate.ps1
Start-Process python -ArgumentList "manage.py runserver 8000" -NoNewWindow
```

**Frontend:**
```powershell
cd "C:\path\to\smart-ambulance-system\ambulance-frontend"
Start-Process npm -ArgumentList "start" -NoNewWindow
```

## Windows-Specific Notes

### File Paths
- Use backslashes `\` in Windows paths
- Use quotes around paths with spaces: `"C:\Users\Your Name\Downloads\..."`

### Port Conflicts
If port 8000 or 3001 is already in use:
```cmd
# Find process using port 8000
netstat -ano | findstr :8000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Firewall
Windows Firewall may block connections. If ESP8266 can't connect:
1. Open Windows Defender Firewall
2. Allow Python and Node.js through firewall
3. Or temporarily disable firewall for testing

### Virtual Environment Activation
- **CMD:** `venv\Scripts\activate`
- **PowerShell:** `venv\Scripts\Activate.ps1`
- **Git Bash:** `source venv/Scripts/activate`

### Environment Variables
In Windows CMD, use `set` instead of `export`:
```cmd
set PORT=3001
npm start
```

In PowerShell:
```powershell
$env:PORT=3001
npm start
```

## Troubleshooting (Windows)

### "python is not recognized"
- Python not in PATH - reinstall Python and check "Add to PATH"
- Or use full path: `C:\Python39\python.exe`

### "npm is not recognized"
- Node.js not installed or not in PATH
- Restart terminal after installing Node.js

### "Permission denied" errors
- Run Command Prompt or PowerShell as Administrator
- Check file permissions

### ESP8266 COM Port Issues
- Install USB drivers for your ESP8266 board
- Check Device Manager for COM port number
- Try different USB cable/port

### Backend won't start
- Make sure virtual environment is activated
- Check if port 8000 is already in use
- Verify all dependencies are installed: `pip list`

### Frontend won't start
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again
- Check for port conflicts

## Quick Start Commands (Windows)

```cmd
REM Backend
cd ambulance-backend
venv\Scripts\activate
python manage.py runserver 8000

REM Frontend (in new terminal)
cd ambulance-frontend
npm start
```

## URLs

- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:8000/api/
- **Admin Panel:** http://localhost:8000/admin/
- **IoT Endpoint:** http://YOUR_IP:8000/api/iot/receive/

Everything works the same on Windows! Just use Windows-specific commands and paths.






