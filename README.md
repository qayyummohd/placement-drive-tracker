# Placement Drive Tracker

A MERN web app for managing campus placement drives.

## Features
- Student registration and login (JWT, hashed passwords)
- Role-based access for students and admin
- Apply to drives with CGPA and deadline checks
- No duplicate applications
- Admin can add drives and update application status

## Tech stack
React (Vite), Node.js, Express, MongoDB, Mongoose

## Run locally
Needs Node.js 22+ and MongoDB.

1. In `server`, create a `.env` file containing `JWT_SECRET=your_secret`
2. Backend: `cd server`, `npm install`, `node --env-file=.env index.js`
3. Frontend (second terminal): `cd client`, `npm install`, `npm run dev`
4. To create an admin, register a user and change its `role` to `admin` in MongoDB

## Screenshots
![Login](screenshots/login.png)
![Student](screenshots/student.png)
![Admin](screenshots/admin.png)
