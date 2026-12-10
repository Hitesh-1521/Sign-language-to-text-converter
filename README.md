# SignBridge – Sign Language to Text Converter

A basic browser-based college project using HTML, CSS, JavaScript and MediaPipe Hand Landmarker.

## Requirements
- Windows/macOS/Linux laptop
- Google Chrome or Microsoft Edge
- Working webcam
- Internet connection (MediaPipe libraries and hand model load from CDNs)

## Run on Windows
1. Extract `SignBridge.zip`.
2. Open the extracted `signbridge_project` folder.
3. Open Command Prompt in that folder.
4. Run:

   ```bash
   py -m http.server 8000
   ```

   If `py` is unavailable, try `python -m http.server 8000`.
5. Open `http://localhost:8000` in Chrome.
6. Click **Start camera** and allow camera permission.

## Run on macOS/Linux
Open Terminal in the project folder and run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## How to train it
1. Select ISL or ASL.
2. Enter a label (for example `A`, `B`, `HELLO`, `YES`).
3. Make that sign in front of the camera.
4. Click **Record 30 training samples** and hold the sign steady until recording finishes.
5. Repeat for every sign you want to recognise.
6. Show a trained sign again. When a match appears, click **Add recognised sign to text**.

Train each language separately. Training data is stored in browser local storage and stays on that browser/device.

## Important limitations
- This starter project does not include a pre-trained ISL or ASL alphabet dataset. You must record examples for the labels you want to recognise.
- The classifier is a simple nearest-neighbour method over normalised 21-point hand landmarks. It is intended for a classroom prototype, not reliable translation.
- It works best with static hand shapes. Signs that depend on movement, facial expression, two hands, or sign-language grammar need a more advanced model and dataset.
- ASL fingerspelling has some movement-based letters; this basic static model may not recognise them correctly.
- For a stronger final-year version, collect a labelled dataset from reliable ISL/ASL sources with permission, split it into training/testing sets, and evaluate accuracy.

## Project structure
- `index.html` – website layout
- `style.css` – styling
- `app.js` – webcam, MediaPipe, data collection, classification and speech
- `README.md` – setup guide


## Pre-built datasets (no manual sample recording)

This project now includes dataset download and training scripts.

### Download datasets on Windows
Open PowerShell in the project root and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\download_datasets.ps1
```

- ISL: downloads the 12,700-image, 26-class alphabet archive from the Apache-2.0 GitHub repository.
- ASL: requires Kaggle CLI credentials. Install with `py -m pip install kaggle`, create an API token at https://www.kaggle.com/settings, save `kaggle.json` in `%USERPROFILE%\\.kaggle\\kaggle.json`, then rerun the script.

Dataset details and attribution: `datasets/DATASET_SOURCES.md`.

### Train separate image classifiers
Install TensorFlow:

```bash
py -m pip install tensorflow
```

Then run:

```bash
py scripts/train_models.py
```

Models and class-label JSON files are written to `models/`.

**Important integration note:** the existing website still uses its original MediaPipe landmark-example classifier. These scripts download and train image classifiers, but the trained Keras models are not yet connected to the browser webcam page. A model-serving/export integration is needed before the website can use these image models for live recognition. This package therefore removes the need to collect a dataset manually, but it does not yet claim automatic pre-trained recognition in the live website.


## Two-hand tracking update

The browser hand tracker is configured to detect up to **two hands**. Both hands must be visible to record samples or make a prediction. The overlay draws landmarks for one hand or both hands, and the camera badge shows `0 / 2`, `1 / 2`, or `2 / 2 HANDS`.

Training examples use a combined 126-value feature vector (21 landmarks × 3 coordinates × 2 hands), ordered by screen position. The app uses a new browser storage key (`signbridge-db-v2`) so older single-hand samples are not mixed with the new one-hand or two-hand feature format. Record your signs again after installing this update.


## Spell words letter by letter

Train each alphabet label separately (A, B, C, ...). During recognition, show one letter sign, wait for the prediction, and click **Add letter to word**. Letters are concatenated without spaces, so H + E + L + L + O becomes `HELLO`. Click **Finish word / Add space** between words, then continue spelling the next word. Click **Speak** to read the assembled text aloud.


## Project Team

| Name | Student ID |
|---|---|
| Hitesh M | 2023BIFT07AED041 |
| Tushar Ponanna CL | 2023BIFT07AED024 |
| Sindhu Sharma | 2023BIFT07AED051 |
