#!/bin/bash

echo "========================================"
echo "Restaurant Reservation System Setup"
echo "========================================"
echo

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check if Node.js is installed
if ! command_exists node; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command_exists npm; then
    echo "Error: npm is not installed. Please install npm first."
    exit 1
fi

echo "Step 1: Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    exit 1
fi
echo "✓ Dependencies installed successfully"
echo

echo "Step 2: Creating environment file..."
node create-env.js
if [ $? -ne 0 ]; then
    echo "Error: Failed to create environment file"
    exit 1
fi
echo "✓ Environment file created successfully"
echo

echo "Step 3: Setting up database..."
npm run setup
if [ $? -ne 0 ]; then
    echo "Error: Failed to setup database"
    exit 1
fi
echo "✓ Database setup completed successfully"
echo

echo "Step 4: Creating demo users..."
npm run create-demo-users
if [ $? -ne 0 ]; then
    echo "Error: Failed to create demo users"
    exit 1
fi
echo "✓ Demo users created successfully"
echo

echo "========================================"
echo "Setup completed successfully!"
echo "========================================"
echo
echo "To start the application, run:"
echo "  npm run dev"
echo
echo "Then open your browser and go to:"
echo "  http://localhost:3000"
echo
echo "Demo credentials:"
echo "  Customer: customer@demo.com / demo123"
echo "  Admin: staff@demo.com / demo123"
echo 