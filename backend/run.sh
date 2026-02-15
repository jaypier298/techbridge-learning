#!/bin/bash
# Run the TechBridge Python Backend

echo "======================================"
echo "  TechBridge Python Backend"
echo "======================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt -q

# Run the Flask app
echo ""
echo "Starting server..."
python app.py
