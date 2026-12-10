# SignBridge dataset sources

## Indian Sign Language (ISL)
- Repository: https://github.com/ayesha-hannure/Indian-Sign-Language-dataset
- Archive: `dataset_ISL.zip` (GitHub reports 115 MB stored with Git LFS)
- Dataset description: 12,700 images, 26 English-alphabet classes, approximately 486 images per class.
- Repository license: Apache-2.0.
- This is an alphabet image dataset, not a full sentence-level ISL corpus.

## American Sign Language (ASL)
- Dataset: https://www.kaggle.com/datasets/grassknoted/asl-alphabet
- 87,000 images at 200x200 pixels, 29 classes: A-Z, SPACE, DELETE, NOTHING.
- Dataset license shown on Kaggle: GPL-2.
- Kaggle account and API token are required for command-line download.

## Important
The downloaded archives are intentionally not committed to this Git repository by default. They are large (ISL archive about 115 MB; ASL about 1 GB) and should not be pushed into a normal GitHub repository. Keep the raw archives under `datasets/raw/` locally. The `.gitignore` excludes them.

Credit the dataset authors in your project report and preserve the source licenses/notices if you redistribute any dataset files.
