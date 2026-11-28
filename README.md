# Smart Mentor - Peer Mentoring Platform

Smart Mentor is a full-stack, responsive peer-mentoring web application designed for university juniors to find and connect with experienced seniors for academic courses and extracurricular guidance.

---

## Features & Highlights

1. **Authentication & Session Management**:
   - **Student ID & Password Authentication**: Instant login with secure LocalStorage session management (`studentId`, `studentName`).
   - **Comprehensive Sign Up**: Register as either a **Student** or a **Mentor** specifying department (CSE, EEE, NFE, BBA, etc.), skills/specializations, and available weekly times.
   - **Dynamic Header Greeting**: Automatically checks authentication, greets the user by last name (`Hi, <LastName>`), and provides one-click logout.

2. **Mentor Discovery & Search**:
   - **Smart Filters**: Filter mentors by academic department or search by course name, programming language, or topic (`goodAt`).
   - **Detailed Contact Cards**: View full mentor credentials, schedule, and send direct consultation emails with pre-filled topics.

3. **User Profile & Management**:
   - **Profile Dashboard (`userInfo.html`)**: View role badge, student ID, department, specialization, and availability.
   - **Edit Profile (`updateInfo.html`)**: Safely update skills and available hours with locked/immutable student ID.
   - **Account Deletion**: Self-service account removal calling `DELETE /users/:id`.

4. **Administration Panel (`admin.html`)**:
   - Password protected (`admin1234`).
   - Real-time statistics counters (Total Users, Mentors, Students).
   - Segregated management tables for Mentors and Students with live "Delete User" action.

5. **Modern Vibrant UI**:
   - Gradient aesthetics (`bg-gradient-to-br from-green-400 to-blue-400`), crisp white card containers (`rounded-2xl shadow-xl`), emerald navbars, and animated toast notifications.
   - Branded with `smart mentor logo-01.png`.

---

## Project Structure

```
SmartMentor/
├── package.json               # Project metadata & start script
├── README.md                  # Detailed documentation & guide
├── start.bat                  # One-click Windows runner
├── server/
│   ├── server.js              # Native Node.js REST API server & static host (port 8080)
│   ├── users.json             # JSON file database (auto-persisting)
│   └── test_server.js         # Integration test suite (21 passing tests)
└── public/
    ├── index.html             # Landing page with hero & featured mentors
    ├── signup.html            # Registration page
    ├── login.html             # Login authentication page
    ├── userInfo.html          # Protected user profile dashboard
    ├── updateInfo.html        # Profile update page
    ├── findTutor.html         # Mentor discovery with filters
    ├── mentorDetails.html     # Detailed mentor card & contact
    ├── admin.html             # Protected administrative console
    ├── about.html             # Mission statement & platform overview
    ├── assets/
    │   ├── smart-mentor-logo.svg
    │   └── smart mentor logo-01.png
    ├── css/
    │   └── style.css          # Modern typography, glassmorphism & gradients
    └── js/
        ├── api.js             # API helper layer & toast notifications
        └── nav.js             # Shared responsive dynamic navigation & footer
```

---

## How to Run

### Step 1: Start the Backend Server
In PowerShell or Terminal:
```powershell
cd C:\Future\SmartMentor
npm start
```
Or directly using Node:
```powershell
node server/server.js
```
Or double-click `start.bat`.

The server will start at:
👉 **`http://localhost:8080`**

### Step 2: Open the Application
Open your browser and navigate to:
👉 **`http://localhost:8080`**

(Alternatively, you can open any `.html` file inside `C:\Future\SmartMentor\public\` directly, and it will communicate with the API on `http://localhost:8080` seamlessly thanks to enabled CORS).

---

## Default Seed Accounts & Credentials

### Mentors:
- **Md Mahajub Al Shabah** (CSE)
  - Student ID: `232-15-900` | Password: `password123`
- **Dr. Ayesha Rahman** (CSE)
  - Student ID: `211-15-101` | Password: `password123`
- **Farhan Tanvir** (EEE)
  - Student ID: `201-33-402` | Password: `password123`
- **Samira Karim** (BBA)
  - Student ID: `221-11-505` | Password: `password123`
- **Nabil Hasan** (NFE)
  - Student ID: `213-28-303` | Password: `password123`

### Students:
- **Tanvir Ahmed** (CSE)
  - Student ID: `241-15-777` | Password: `password123`
- **Nusrat Jahan** (BBA)
  - Student ID: `242-11-888` | Password: `password123`

### Admin Console Access:
- URL: `http://localhost:8080/admin.html`
- Password: `admin1234`
