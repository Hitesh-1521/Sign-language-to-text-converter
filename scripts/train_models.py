"""
Starter training script for SignBridge image datasets.

Expected layout after extraction:
  datasets/ISL/<class-name>/*.jpg
  datasets/ASL/asl_alphabet_train/<class-name>/*.jpg
or:
  datasets/ASL/<class-name>/*.jpg

This trains separate TensorFlow/Keras image classifiers and saves them under models/.
It does NOT automatically connect these models to the current MediaPipe browser app;
that integration is a separate inference/export step.
"""
from pathlib import Path
import json
import tensorflow as tf

ROOT = Path(__file__).resolve().parents[1]
DATASETS = ROOT / "datasets"
MODELS = ROOT / "models"
IMG_SIZE = (128, 128)
BATCH = 32
EPOCHS = 8

def find_class_folder(dataset_root: Path, language: str):
    candidates = []
    if language == "ASL":
        candidates += [dataset_root / "ASL" / "asl_alphabet_train",
                       dataset_root / "ASL" / "asl_alphabet_test"]
    candidates += [dataset_root / language]
    for candidate in candidates:
        if candidate.exists():
            # A class folder contains image files; ignore archive and metadata folders.
            subdirs = [p for p in candidate.iterdir() if p.is_dir()]
            if len(subdirs) >= 2 and any(
                any(f.suffix.lower() in {".jpg", ".jpeg", ".png"} for f in d.iterdir())
                for d in subdirs
            ):
                return candidate
    raise FileNotFoundError(
        f"Could not find class folders for {language}. Check the extracted dataset layout."
    )

def train(language: str):
    folder = find_class_folder(DATASETS, language)
    print(f"\nTraining {language} from {folder}")
    train_ds = tf.keras.utils.image_dataset_from_directory(
        folder, validation_split=0.2, subset="training", seed=123,
        image_size=IMG_SIZE, batch_size=BATCH
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        folder, validation_split=0.2, subset="validation", seed=123,
        image_size=IMG_SIZE, batch_size=BATCH
    )
    class_names = train_ds.class_names
    autotune = tf.data.AUTOTUNE
    train_ds = train_ds.cache().shuffle(1000).prefetch(autotune)
    val_ds = val_ds.cache().prefetch(autotune)

    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(*IMG_SIZE, 3)),
        tf.keras.layers.Rescaling(1./255),
        tf.keras.layers.RandomFlip("horizontal"),
        tf.keras.layers.RandomRotation(0.05),
        tf.keras.layers.Conv2D(32, 3, activation="relu"),
        tf.keras.layers.MaxPooling2D(),
        tf.keras.layers.Conv2D(64, 3, activation="relu"),
        tf.keras.layers.MaxPooling2D(),
        tf.keras.layers.Conv2D(128, 3, activation="relu"),
        tf.keras.layers.MaxPooling2D(),
        tf.keras.layers.Flatten(),
        tf.keras.layers.Dense(128, activation="relu"),
        tf.keras.layers.Dropout(0.35),
        tf.keras.layers.Dense(len(class_names), activation="softmax")
    ])
    model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS)
    MODELS.mkdir(exist_ok=True)
    model.save(MODELS / f"{language.lower()}_alphabet.keras")
    (MODELS / f"{language.lower()}_labels.json").write_text(
        json.dumps(class_names, indent=2), encoding="utf-8"
    )
    print(f"Saved {language} model and labels in {MODELS}")

if __name__ == "__main__":
    for lang in ("ISL", "ASL"):
        try:
            train(lang)
        except FileNotFoundError as exc:
            print(f"SKIPPING {lang}: {exc}")
