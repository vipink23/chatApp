Live Chat Application
Overview

This is a real-time live chat application that enables users to communicate instantly. The project is built with a Node.js backend and a modern frontend using Tailwind CSS, with Redux Toolkit handling state management.

Features
Real-time messaging
User authentication using JWT
Scalable backend with Node.js
Clean and responsive UI built with Tailwind CSS
Centralized state management using Redux Toolkit
MongoDB database integration
Backend Setup

The backend runs on a Node.js server.

Configuration

Create a .env file in the backend root directory and add:

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/chatapp
JWT_SECRET=supersecretjwtkey_change_in_production
Install Dependencies
npm install
Run the Server
node server.js
Frontend Setup

The frontend is built using Tailwind CSS and Redux Toolkit.

Install Dependencies
npm install
Run the Frontend
npm run dev
Database

MongoDB is used as the database for storing users and chat messages.

Local connection via MongoDB Compass
Database URL configured in .env file
Usage
Start MongoDB locally
Run the backend server
Start the frontend development server
Open the app in your browser and start chatting in real-time