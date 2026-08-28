@echo off
title Launch NetSage AI
echo Launching NetSage AI Full-Stack Platform...
start cmd /k "cd /d C:\Users\Admin\.gemini\antigravity\scratch\netsage-ai\backend && npm start"
start cmd /k "cd /d C:\Users\Admin\.gemini\antigravity\scratch\netsage-ai\frontend && npm run dev"