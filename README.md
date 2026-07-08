<div align="center">

# 🛰️ KARTAVYA — Civic Issue Reporting Platform
### *AI-Powered Civic-Tech Platform for Reporting and Resolving Community Issues with Intelligent Priority Assessment & Real-Time Location Tracking*

[![React](https://img.shields.io/badge/React-18.2+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.0+-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-Object_Detection-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://tensorflow.org)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

---

<video src="https://github.com/user-attachments/assets/f5d8e715-cde9-4dc3-a40d-db092343823a" width="100%" autoplay loop muted playsinline></video>

---

```
  ██╗  ██╗ █████╗ ██████╗ ████████╗ █████╗ ██╗   ██╗██╗   ██╗ █████╗ 
  ██║  ██║██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗██║   ██║╚██╗ ██╔╝██╔══██╗
  ███████║███████║██████╔╝   ██║   ███████║██║   ██║ ╚████╔╝ ███████║
  ██╔══██║██╔══██║██╔══██╗   ██║   ██╔══██║╚██╗ ██╔╝  ╚██╔╝  ██╔══██║
  ██║  ██║██║  ██║██║  ██║   ██║   ██║  ██║ ╚████╔╝    ██║   ██║  ██║
  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝  ╚═══╝     ╚═╝   ╚═╝  ╚═╝
```

</div>

---

## ⚡ Overview

**Kartavya** is a modern, AI-powered civic issue reporting platform designed to empower citizens and streamline municipal response. By combining **real-time TensorFlow.js object detection**, **interactive Google Maps location pinning**, and **dynamic multi-factor issue prioritization**, Kartavya bridges the gap between community needs and administrative action.

---

## 🌟 Key Features

### 🤖 1. AI-Powered Object Detection
- **Real-Time Analysis**: Direct client-side image parsing using TensorFlow.js (COCO-SSD MobileNet V2).
- **Smart Waste Classification**: Automatically identifies and categorizes 8 waste types (plastic, paper, organic, metal, glass, electronic, textile, mixed).
- **Health Hazard & Severity Detection**: Identifies health hazards (like animal presence near garbage) and estimates garbage volume/coverage.

### 📍 2. Interactive Geolocation
- **GPS Precision Tracking**: Browser Geolocation API fetches current coordinate accuracy.
- **Interactive Maps**: Full Google Maps API integration with satellite, terrain, and hybrid visual layers.
- **Manual Coordinate Adjustments**: Allows users to fine-tune report pin locations on the map.

### 🎯 3. Multi-Factor Priority Engine
- **Dynamic Severity Scoring**: Combines AI detection confidence, volume estimates, proximity to public exposure points, and time-based factors.
- **Priority Queueing**: Automatically prioritizes municipal response queues into Critical, High, Medium, and Low levels.

### 👥 4. Gamified Community Feed
- **Citizen Engagement**: Community leaderboard with ranks, upvoting, commenting, and points-based contribution tracking.

---

## 📁 Project Structure

```
kartavya/
├── frontend/        # React + Vite application (Main user interface)
└── backend-/        # React + Create-React-App (Admin & Authority dashboard)
```

---

## 🚀 Quickstart Guide

### 📋 Prerequisites
- **Node.js**: `16.0` or higher
- **npm**: `8.0` or higher

### 🔧 Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/pavankumar022/Kartavya.git
   cd Kartavya
   ```

2. **Run the Citizen Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *The application will launch on `http://localhost:5173`*

3. **Run the Admin/Government Dashboard:**
   ```bash
   cd ../backend-
   npm install
   npm start
   ```
   *The dashboard will launch on `http://localhost:3000`*

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
