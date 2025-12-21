#!/bin/bash

# Configuration
# Uncomment and set these if you need a proxy
# export http_proxy=http://127.0.0.1:1087
# export https_proxy=http://127.0.0.1:1087

# Google Cloud Credentials
export GOOGLE_APPLICATION_CREDENTIALS="$(pwd)/key/music-face-key.json"

# Check if credentials file exists
if [ ! -f "$GOOGLE_APPLICATION_CREDENTIALS" ]; then
    echo "Error: Credentials file not found at $GOOGLE_APPLICATION_CREDENTIALS"
    exit 1
fi

echo "Starting Vision Music App..."
echo "Credentials: $GOOGLE_APPLICATION_CREDENTIALS"

# Start the server
node server.js
