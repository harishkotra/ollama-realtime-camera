# Ollama Real-time Camera with Vision Models

This project demonstrates a real-time object detection and description system using a webcam, NodeJS, and local Vision Language Models (VLMs) via [Ollama](https://ollama.com/).

## Prerequisites

1.  **Node.js**: Install from [nodejs.org](https://nodejs.org/).
2.  **Ollama**: Install from [ollama.com](https://ollama.com/).
3.  **Vision Model**: Pull a vision model (e.g., `moondream` or `llava`).
    ```bash
    ollama pull moondream
    ```

## Installation

1.  Clone this repository:
    ```bash
    git clone https://github.com/harishkotra/ollama-realtime-camera.git
    cd ollama-realtime-camera
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

## Usage

1.  Start the server:
    ```bash
    npm start
    ```

2.  Open your browser and navigate to:
    ```
    http://localhost:3000
    ```

3.  Allow camera access when prompted.

4.  Select a model from the dropdown (automatically fetches available models from your Ollama instance).

5.  Click **Start** to begin real-time analysis.

## How it Works

-   **Frontend**: Captures video frames from the webcam, converts them to base64, and sends them to the backend API.
-   **Backend**: A simple Express server that receives the image and prompt, forwards it to the local Ollama instance using the `ollama` JavaScript library, and returns the generated description.

Huge shout out to [@ngxson](https://github.com/ngxson) for creating: [https://github.com/ngxson/smolvlm-realtime-webcam](https://github.com/ngxson/smolvlm-realtime-webcam). This project is completely inspired by his work and to showcase how one could use ollama for the same use-case.