@echo off
echo Running Backend Diagnostic...
cd /d "%~dp0"
call venv\Scripts\activate
python diagnose.py
pause
