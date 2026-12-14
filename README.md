# SignBridge – Indian Sign Language to Text Converter

**SignBridge** is a browser-based application that recognises trained Indian Sign Language (ISL) hand gestures and converts them into text. The project aims to make communication easier between sign-language users and people who may not understand sign language.

## 🌐 Live Website

**Visit SignBridge:**
[https://hitesh-1521.github.io/Sign-language-to-text-converter/](https://hitesh-1521.github.io/Sign-language-to-text-converter/)

## 👥 Project Team    &#x20;

| Name              | Student ID       |
| ----------------- | ---------------- |
| Hitesh M          | 2023BIFT07AED041 |
| Tushar Ponanna CL | 2023BIFT07AED024 |
| Sindhu Sharma     | 2023BIFT07AED051 |

## 🎯 Project Objectives

- Recognise trained hand gestures using a webcam.
- Support both one-hand and two-hand gesture input.
- Convert recognised gestures into alphabet letters.
- Combine individual letters to form words.
- Provide speech output for generated text.
- Develop an accessible, browser-based application.

## 🛠️ Technologies Used

| Technology                | Purpose                                    |
| ------------------------- | ------------------------------------------ |
| HTML                      | Website structure                          |
| CSS                       | User interface and styling                 |
| JavaScript                | Application logic and recognition          |
| MediaPipe Hand Landmarker | Hand detection and landmark extraction     |
| Webcam API                | Capturing hand gestures                    |
| Browser Local Storage     | Saving manually collected training samples |
| Git and GitHub            | Version control and code hosting           |
| GitHub Pages              | Website deployment                         |

## ⚙️ How It Works

1. The user opens the website and grants webcam access.
2. MediaPipe detects the hand and identifies 21 landmarks per hand.
3. The application extracts the X, Y and Z coordinates of the detected landmarks.
4. The user manually records training samples for each sign using the webcam.
5. The collected samples are stored in the browser's Local Storage.
6. The recognition system compares new gestures with stored samples using a nearest-neighbour classification approach.
7. The predicted letter is displayed on the screen.
8. Individual letters can be added to form words, and the generated text can be spoken aloud.

## 📊 Dataset and Training

**This project does not use Kaggle, downloaded datasets, or any other external training dataset.**

All training samples are collected manually by the project team through the webcam using the application's built-in training functionality.

- Approximately 30 samples are recorded for each sign.
- The user provides the corresponding alphabet label.
- Hand landmark coordinates are extracted and saved as training samples.
- Training data is stored locally in the browser using Local Storage.

This approach allows users to collect their own training examples.

## 🧠 Recognition Approach

The project uses a nearest-neighbour classification approach with distance comparison and weighted voting.

The system compares the numerical hand landmark features of a new gesture against previously collected training samples and predicts the closest matching label.

## 🚀 Features

- Real-time webcam-based hand detection.
- One-hand and two-hand gesture support.
- Manual training of alphabet signs.
- Landmark-based gesture recognition.
- Letter-by-letter word formation.
- Space insertion between words.
- Text-to-speech functionality.
- Browser-based training data storage.

## ⚠️ Limitations

- Recognition depends on manually collected training samples.
- Lighting and webcam quality can affect detection.
- The current implementation focuses on trained static gestures.
- Training data is stored separately in each browser.
- It does not currently provide complete sentence-level sign-language translation.

## 🔮 Future Enhancements

- Recognition of dynamic hand gestures.
- Improved recognition accuracy through expanded training samples.
- Sentence-level ISL translation.
- Improved user interface and accessibility.
- Mobile application support.

## 📌 Conclusion

SignBridge demonstrates how computer vision and web technologies can be used to recognise trained hand gestures and convert them into text. By using MediaPipe for hand landmark detection and a nearest-neighbour recognition approach, the application provides a simple browser-based prototype for gesture-to-text communication.

The project can be further enhanced to support more signs, dynamic gestures and complete sign-language translation.

## 👨‍💻 Project Repository

GitHub Repository:
[https://github.com/Tushar700/Sign-language-to-text-converter](https://github.com/Tushar700/Sign-language-to-text-converter)

Live Website:
[https://hitesh-1521.github.io/Sign-language-to-text-converter/](https://hitesh-1521.github.io/Sign-language-to-text-converter/)

