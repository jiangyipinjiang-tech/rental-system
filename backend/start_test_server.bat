@echo off
cd /d %~dp0
set NODE_ENV=test
node server.js
