# Network Intrusion Detection System

## 🛡️ Comprehensive ML-Powered Cybersecurity Solution

A production-ready Network Intrusion Detection System (NIDS) that leverages multiple machine learning algorithms to detect and classify network attacks in real-time. Built with Python, Flask, and React.

---

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Dataset Information](#dataset-information)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

### Core Capabilities

- **Multi-Algorithm Detection**: KNN, Decision Trees, and SVM working together
- **Ensemble Voting**: Combines predictions for higher accuracy
- **11 Attack Types**: Detects DDoS, Port Scan, Brute Force, Botnet, and more
- **27 Network Features**: Comprehensive traffic analysis
- **Real-time Detection**: Instant threat assessment
- **Interactive Dashboard**: Modern React-based UI

### Dataset Support

- **Sample Data Generation**: Quick testing with synthetic data
- **Custom Dataset Import**: Upload your own CSV files (e.g., CICIoT 2023)
- **Automatic Format Detection**: Smart column recognition
- **Data Validation**: Built-in quality checks

### Model Features

- **K-Nearest Neighbors**: Distance-weighted classification
- **Decision Tree**: Interpretable tree-based model
- **Support Vector Machine**: Kernel-based classification
- **Model Persistence**: Save and load trained models
- **Performance Metrics**: Accuracy, Precision, Recall, F1-Score

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ Dashboard   │  │  Predict    │  │   Train     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Flask API)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  /api/train │  │/api/predict │  │ /api/models │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│              Machine Learning Core (Python)                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │    KNN      │  │ Decision    │  │    SVM      │        │
│  │  Model      │  │   Tree      │  │  Model      │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│                            ↕                               │
│                    ┌─────────────┐                         │
│                    │  Ensemble   │                         │
│                    │   Voting    │                         │
│                    └─────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │  Sample     │  │  Imported   │  │  Model      │        │
│  │  Generator  │  │   CSV       │  │  Storage    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture documentation.

---

## 📦 Installation

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd network-intrusion-detection
```

### Step 2: Install Python Dependencies

```bash
# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3: Install Frontend Dependencies

```bash
npm install
```

### Step 4: Verify Installation

```bash
# Check Python packages
python -c "import flask, pandas, sklearn; print('Python OK')"

# Check Node modules
npm list --depth=0
```

---

## 🚀 Quick Start

### Option 1: Use the Run Script

```bash
# Unix/Mac
chmod +x run_project.sh
./run_project.sh

# Windows
run_project.bat
```

### Option 2: Manual Start

**Terminal 1 - Start Python Backend:**
```bash
python api_server.py
```

**Terminal 2 - Start React Frontend:**
```bash
npm run dev
```

**Terminal 3 - (Optional) Run Tests:**
```bash
pytest
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

---

## 📖 Usage

### Training Models

#### Method 1: Sample Data (Quick Start)

1. Navigate to "Train Models" tab
2. Select "Generate Sample Data"
3. Click "Train with Sample Data"
4. Wait for training to complete (~30 seconds)

#### Method 2: Import Custom Dataset

1. Navigate to "Train Models" tab
2. Select "Import Dataset (CSV)"
3. Upload your CSV file (e.g., CICIoT 2023)
4. Click "Train with Imported Dataset"
5. Wait for training to complete (time varies by dataset size)

### Making Predictions

1. Ensure models are trained
2. Navigate to "Predict" tab
3. Select a sample scenario or enter custom features
4. Click "Analyze Traffic"
5. View predictions from all three models + ensemble result

### Sample Scenarios

- **DDoS Attack**: High packet rate, SYN flood
- **Port Scan**: Sequential port probing
- **Brute Force**: Repeated authentication attempts
- **Benign Traffic**: Normal network activity

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/train` | Train with sample data |
| POST | `/train-from-file` | Train from uploaded CSV |
| POST | `/predict` | Make predictions |
| GET | `/models` | Get model information |
| GET | `/attack-types` | Get attack type mappings |
| POST | `/load-models` | Load pre-trained models |
| GET | `/evaluate` | Get evaluation metrics |
| GET | `/scenarios` | Get sample scenarios |
| POST | `/test-scenario` | Test a scenario |

### Example Requests

#### Train Models
```bash
curl -X POST http://localhost:5000/api/train \
  -H "Content-Type: application/json" \
  -d '{"n_samples": 10000}'
```

#### Make Prediction
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "flow_duration": 5000,
    "total_fwd_packets": 50,
    "total_fwd_bytes": 25000,
    ...
  }'
```

#### Upload Dataset
```bash
curl -X POST http://localhost:5000/api/train-from-file \
  -F "dataset=@path/to/dataset.csv"
```

---

## 🧪 Testing

### Run All Tests

```bash
pytest
```

### Run with Coverage

```bash
pytest --cov=. --cov-report=html
```

### Run Specific Tests

```bash
# Unit tests
pytest tests/test_intrusion_detection.py -v

# API tests
pytest tests/test_api_server.py -v

# Model tests
pytest tests/test_models.py -v
```

See [TESTING.md](TESTING.md) for comprehensive testing guide.

---

## 🌐 Deployment

### Local Network Deployment

```bash
# Make the script executable
chmod +x deploy_lan.sh

# Deploy to LAN
./deploy_lan.sh
```

### Docker Deployment

```bash
# Build Docker image
docker build -t intrusion-detection .

# Run container
docker run -p 5000:5000 -p 5173:5173 intrusion-detection
```

### Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions including:

- Server setup
- Environment configuration
- SSL/TLS setup
- Load balancing
- Monitoring

---

## 📊 Dataset Information

### CICIoT 2023 Dataset

The system is optimized for the CICIoT 2023 dataset format:

**Features (27 columns):**
- Flow duration and timing
- Packet counts (forward/backward)
- Byte counts (forward/backward)
- Packet length statistics
- Flow rates
- Inter-arrival time metrics
- TCP flag counts
- Traffic ratios

**Labels (11 classes):**
```
0  = Benign
1  = DDoS
2  = Port Scan
3  = Brute Force
4  = Botnet
5  = Reconnaissance
6  = DoS
7  = Web Attack
8  = Infiltration
9  = Backdoor
10 = SQL Injection
```

See [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md) for import instructions.

---

## 📈 Performance Metrics

### Model Performance (Typical Results)

| Model | Accuracy | Precision | Recall | F1-Score |
|-------|----------|-----------|--------|----------|
| KNN | 92-95% | 91-94% | 90-93% | 90-93% |
| Decision Tree | 88-92% | 87-91% | 86-90% | 86-90% |
| SVM | 90-94% | 89-93% | 88-92% | 88-92% |
| **Ensemble** | **94-97%** | **93-96%** | **92-95%** | **92-95%** |

*Results may vary based on dataset and configuration*

---

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `pytest`
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Create a Pull Request

### Code Style

- Python: Follow PEP 8
- JavaScript/TypeScript: ESLint configured
- Commit messages: Conventional Commits

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

### Documentation

- [PROJECT_README.md](PROJECT_README.md) - This file
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
- [TESTING.md](TESTING.md) - Testing guide
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md) - Dataset import
- [FEATURES.md](FEATURES.md) - Feature overview

### Getting Help

1. Check the documentation
2. Review error logs
3. Run tests to verify installation
4. Check GitHub Issues

### Contact

- **Issues**: Create an issue on GitHub
- **Questions**: Check documentation first
- **Contributions**: Welcome! See Contributing section

---

## 🎯 Roadmap

- [ ] Add Random Forest algorithm
- [ ] Implement real-time network monitoring
- [ ] Add model comparison visualizations
- [ ] Create mobile app
- [ ] Add WebSocket support for live updates
- [ ] Implement hyperparameter tuning UI
- [ ] Add export functionality for results
- [ ] Create REST API documentation (Swagger)

---

## 🙏 Acknowledgments

- CICIoT 2023 dataset from Kaggle
- Scikit-learn for ML algorithms
- Flask for the REST API
- React for the frontend
- Tailwind CSS for styling

---

## 📊 System Requirements

### Minimum Requirements

- **CPU**: Dual-core 2.0 GHz
- **RAM**: 4 GB
- **Storage**: 2 GB free space
- **Network**: 10 Mbps

### Recommended Requirements

- **CPU**: Quad-core 3.0 GHz+
- **RAM**: 8 GB+
- **Storage**: 10 GB SSD
- **Network**: 100 Mbps+

### For Large Datasets (>1M rows)

- **CPU**: 8-core+
- **RAM**: 16 GB+
- **Storage**: 50 GB SSD
- **GPU**: Optional for faster training

---

## 🔒 Security

This system is designed for network security analysis. Please use responsibly:

- ✅ Authorized security testing only
- ✅ Educational and research purposes
- ✅ Network monitoring with proper authorization
- ❌ Unauthorized network scanning
- ❌ Malicious activities

---

**Built with ❤️ for cybersecurity**
