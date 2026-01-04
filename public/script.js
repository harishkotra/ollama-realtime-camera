const video = document.getElementById('webcam');
const canvas = document.getElementById('captureCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resultText = document.getElementById('resultText');
const latencyText = document.getElementById('latency');
const promptInput = document.getElementById('promptInput');
const modelSelect = document.getElementById('modelSelect');

let isRunning = false;
let isProcessing = false;
let stream = null;

// Load available models
async function loadModels() {
    try {
        const response = await fetch('/api/models');
        const data = await response.json();

        modelSelect.innerHTML = '';
        if (data.models && data.models.length > 0) {
            data.models.forEach(model => {
                const option = document.createElement('option');
                option.value = model.name;
                option.text = model.name;
                // Auto-select moondream if available as it's our default
                if (model.name.includes('moondream')) option.selected = true;
                modelSelect.appendChild(option);
            });
        } else {
            const option = document.createElement('option');
            option.text = "No models found";
            modelSelect.appendChild(option);
        }
    } catch (err) {
        console.error("Error loading models:", err);
        modelSelect.innerHTML = '<option>Error loading models</option>';
    }
}

loadModels();

startBtn.addEventListener('click', startCamera);
stopBtn.addEventListener('click', stopCamera);

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = stream;

        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        };

        startBtn.disabled = true;
        stopBtn.disabled = false;
        isRunning = true;
        processFrame();
    } catch (err) {
        console.error("Error accessing camera:", err);
        resultText.innerText = "Error accessing camera: " + err.message;
    }
}

function stopCamera() {
    isRunning = false;
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    video.srcObject = null;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    resultText.innerText = "Stopped.";
}

async function processFrame() {
    if (!isRunning) return;

    if (isProcessing) {
        // Skip frame if still processing previous request
        requestAnimationFrame(processFrame);
        return;
    }

    isProcessing = true;

    // Draw current video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get base64 data
    const imageData = canvas.toDataURL('image/jpeg', 0.8); // 0.8 quality to reduce size

    const startTime = performance.now();

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image: imageData,
                prompt: promptInput.value,
                model: modelSelect.value
            })
        });

        const data = await response.json();
        const endTime = performance.now();

        if (data.error) {
            resultText.innerText = "Error: " + data.error;
        } else {
            resultText.innerText = data.result;
            latencyText.innerText = `Latency: ${Math.round(endTime - startTime)}ms`;
        }
    } catch (err) {
        console.error("API Error:", err);
        resultText.innerText = "API Error: " + err.message;
    } finally {
        isProcessing = false;
        if (isRunning) {
            // Add a small delay effectively giving "real-time" feel but not spamming too hard if model is fast
            setTimeout(() => requestAnimationFrame(processFrame), 100);
        }
    }
}
