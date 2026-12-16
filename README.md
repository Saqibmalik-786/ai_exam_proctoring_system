# AI-Based Exam Proctoring and Suspicious Activity Detection System

Real-time exam monitoring platform powered by YOLOv8 computer vision, Python FastAPI, React, and Supabase.

## Project Structure
- `/frontend` — React + Vite + Tailwind CSS web application with Supabase authentication and live webcam proctoring dashboard.
- `/ai-engine` — Python YOLOv8 multi-scale mobile phone detection engine.

## Setup Instructions
1. Navigate to `frontend/`, copy `.env.example` to `.env`, and add your Supabase credentials.
2. Run `npm install && npm run dev` to start the frontend.