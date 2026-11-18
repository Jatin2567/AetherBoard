@echo off
echo =========================================================================
echo   AETHERBOARD: OFFLINE-FIRST CLASSROOM COLLABORATIVE WHITEBOARD
echo   Major Project-1 • IILM University • School of Computer Science
echo =========================================================================
echo.
echo Starting AetherBoard Server and Local Gateway...
echo All devices on your classroom Wi-Fi / LAN can connect without Internet.
echo.

node server/src/index.js

pause
