$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DataRoot = Join-Path $ProjectRoot "datasets"
$RawRoot = Join-Path $DataRoot "raw"
New-Item -ItemType Directory -Force -Path $RawRoot | Out-Null

Write-Host "SignBridge dataset setup" -ForegroundColor Cyan
Write-Host "This downloads the public ISL alphabet image dataset and the ASL alphabet dataset."
Write-Host "ISL download is about 115 MB. ASL is about 1 GB and requires a Kaggle account/API token."
Write-Host ""

# ISL: 12,700 alphabet images, 26 classes; Apache-2.0 repository.
$IslZip = Join-Path $RawRoot "isl_alphabet_dataset.zip"
$IslUrl = "https://github.com/ayesha-hannure/Indian-Sign-Language-dataset/raw/refs/heads/main/dataset_ISL.zip"

if (-not (Test-Path $IslZip)) {
    Write-Host "Downloading ISL dataset..." -ForegroundColor Yellow
    Invoke-WebRequest -Uri $IslUrl -OutFile $IslZip
} else {
    Write-Host "ISL archive already exists; skipping download."
}

$IslExtract = Join-Path $DataRoot "ISL"
if (-not (Test-Path $IslExtract)) {
    New-Item -ItemType Directory -Force -Path $IslExtract | Out-Null
    Expand-Archive -Path $IslZip -DestinationPath $IslExtract -Force
}
Write-Host "ISL dataset ready at: $IslExtract" -ForegroundColor Green

# ASL: Kaggle dataset with 87,000 200x200 images in 29 classes.
# Kaggle CLI requires the user's own API credentials.
$AslExtract = Join-Path $DataRoot "ASL"
$AslArchive = Join-Path $RawRoot "asl-alphabet.zip"
if (-not (Test-Path $AslExtract)) {
    if (-not (Get-Command kaggle -ErrorAction SilentlyContinue)) {
        Write-Host ""
        Write-Host "ASL not downloaded yet. Install Kaggle CLI and configure your API token:" -ForegroundColor Yellow
        Write-Host "  py -m pip install kaggle"
        Write-Host "  Create an API token at https://www.kaggle.com/settings"
        Write-Host "  Put kaggle.json in %USERPROFILE%\.kaggle\kaggle.json"
        Write-Host "Then run:"
        Write-Host "  kaggle datasets download -d grassknoted/asl-alphabet -p `"$RawRoot`""
        Write-Host "  Expand-Archive `"$AslArchive`" `"$AslExtract`""
    } else {
        Write-Host "Downloading ASL dataset from Kaggle..." -ForegroundColor Yellow
        kaggle datasets download -d grassknoted/asl-alphabet -p $RawRoot
        New-Item -ItemType Directory -Force -Path $AslExtract | Out-Null
        Expand-Archive -Path $AslArchive -DestinationPath $AslExtract -Force
        Write-Host "ASL dataset ready at: $AslExtract" -ForegroundColor Green
    }
} else {
    Write-Host "ASL dataset folder already exists; skipping download."
}

Write-Host ""
Write-Host "Dataset setup script finished. See datasets/DATASET_SOURCES.md for source and license notes." -ForegroundColor Cyan
