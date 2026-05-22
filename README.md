# Network Intrusion Detection System

A comprehensive network intrusion detection system using the CICIoT 2023 dataset with multiple machine learning algorithms.

## Features

- **Three ML Algorithms**: KNN, Decision Trees, and SVM
- **Ensemble Voting**: Combines predictions from all models for better accuracy
- **Real-time Detection**: Analyze network traffic features for intrusion detection
- **11 Attack Types**: DDoS, Port Scan, Brute Force, Botnet, Reconnaissance, DoS, Web Attack, Infiltration, Backdoor, SQL Injection, and Benign traffic
- **Interactive Web Interface**: Modern React-based UI with Flask backend

## Project Structure

```
├── intrusion_detection.py   # Core ML models and data processing
├── api_server.py            # Flask API server
├── requirements.txt         # Python dependencies
├── src/                    # React frontend
│   ├── App.tsx             # Main React component
│   ├── index.css           # Styles
│   └── main.tsx            # Entry point
├── index.html              # HTML template
└── README.md               # This file
```

## Setup Instructions

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

Or install individually:
```bash
pip install flask flask-cors numpy pandas scikit-learn joblib
```

### 2. Start the Python API Server

```bash
python api_server.py
```

The server will start on `http://localhost:5000`

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Start the React Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

### Training Models

#### Option A: Generate Sample Data
1. Navigate to the "Train Models" tab
2. Select "Generate Sample Data" mode
3. Click "Train with Sample Data" to train on synthetic data (similar to CICIoT 2023 format)
4. Wait for training to complete (models are saved automatically)

#### Option B: Import Your Own Dataset
1. Navigate to the "Train Models" tab
2. Select "Import Dataset (CSV)" mode
3. Click the upload area and select your CSV file (e.g., CICIoT 2023 from Kaggle)
4. Click "Train with Imported Dataset"
5. Wait for training to complete

**CSV Format Requirements:**
- Column headers for all network flow features
- A 'Label' column with attack type integers (0-10)
- Label 0 = Benign, 1-10 = Various attack types
- No missing values (or they will be filled with 0)
- Maximum file size: 3GB

### Making Predictions

1. Go to the "Predict" tab
2. Select a sample scenario or enter custom network traffic features
3. Click "Analyze Traffic" to get predictions from all three models
4. View the ensemble prediction and individual model results

### Loading Pre-trained Models

If you've trained models before, you can load them using the "Load Pre-trained Models" button.

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/train` | POST | Train all models with sample data |
| `/api/train-from-file` | POST | Train all models from uploaded CSV file |
| `/api/predict` | POST | Make predictions |
| `/api/models` | GET | Get model information |
| `/api/attack-types` | GET | Get attack type mappings |
| `/api/load-models` | POST | Load pre-trained models |
| `/api/evaluate` | GET | Get evaluation metrics |
| `/api/scenarios` | GET | Get sample scenarios |
| `/api/test-scenario` | POST | Test a specific scenario |

## Model Details

### K-Nearest Neighbors (KNN)
- **Neighbors (k)**: 5
- **Distance Metric**: Euclidean
- **Weights**: Distance-based

### Decision Tree
- **Max Depth**: 20
- **Criterion**: Gini Impurity
- **Min Samples Split**: 2

### Support Vector Machine (SVM)
- **Kernel**: RBF (Radial Basis Function)
- **C (Regularization)**: 1.0
- **Gamma**: Scale

## Network Traffic Features

The system uses 27 features extracted from network flows:

1. Flow duration
2. Total forward/backward packets
3. Total forward/backward bytes
4. Packet length averages
5. Flow bytes/packets per second
6. Inter-arrival time statistics
7. TCP flag counts (FIN, SYN, RST, PSH, ACK, URG)
8. Down/Up ratios

## Using Real CICIoT 2023 Dataset

To use the actual CICIoT 2023 dataset from Kaggle:

1. Download the dataset from Kaggle
2. Place the CSV file in the project directory
3. Call the train endpoint with the file path:

```bash
curl -X POST http://localhost:5000/api/train \
  -H "Content-Type: application/json" \
  -d '{"file_path": "path/to/ciciot_2023.csv"}'
```

## Additional Documentation

- [Dataset Import Guide](DATASET_IMPORT_GUIDE.md) - Detailed guide for importing custom datasets
- [API Documentation](#api-endpoints) - Complete API reference

## License

MIT License
