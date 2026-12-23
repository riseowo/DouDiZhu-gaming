#!/bin/bash

cd "$(dirname "$0")"

# Start backend
echo "Starting backend..."
cd backend
source .venv/bin/activate
python3 -m uvicorn main:app --reload &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

# Stop both servers when Ctrl+C is pressed
cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

wait