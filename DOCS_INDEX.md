# Documentation Index - Network Intrusion Detection System

## 📚 Complete Documentation Guide

This index provides quick access to all documentation for the Network Intrusion Detection System.

---

## 🚀 Getting Started

### Quick Start
1. **[PROJECT_README.md](PROJECT_README.md)** - Main project documentation
2. **[run_project.sh](run_project.sh)** - Unix/Mac startup script
3. **[run_project.bat](run_project.bat)** - Windows startup script

### First Time Setup
```bash
# Clone repository
git clone <repository-url>
cd network-intrusion-detection

# Install dependencies
pip install -r requirements.txt
npm install

# Run the project
./run_project.sh  # Unix/Mac
run_project.bat   # Windows
```

---

## 📖 Documentation Files

### Core Documentation

| Document | Description | When to Use |
|----------|-------------|-------------|
| [PROJECT_README.md](PROJECT_README.md) | Main project overview | First time users |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture | Developers, understanding internals |
| [FEATURES.md](FEATURES.md) | Feature list | Exploring capabilities |

### Technical Documentation

| Document | Description | When to Use |
|----------|-------------|-------------|
| [TESTING.md](TESTING.md) | Testing guide | Running tests, development |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment guide | Production deployment |
| [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md) | Dataset import | Using custom datasets |

### Scripts

| Script | Description | Usage |
|--------|-------------|-------|
| [run_project.sh](run_project.sh) | Start project (Unix) | `./run_project.sh` |
| [run_project.bat](run_project.bat) | Start project (Windows) | `run_project.bat` |
| [deploy_lan.sh](deploy_lan.sh) | LAN deployment | `./deploy_lan.sh` |

---

## 🎯 Common Tasks

### 1. Start the Project

**Quick Start:**
```bash
./run_project.sh
```

**Manual Start:**
```bash
# Terminal 1
python api_server.py

# Terminal 2
npm run dev
```

### 2. Train Models

**Via Web Interface:**
1. Open http://localhost:5173
2. Go to "Train Models" tab
3. Click "Train with Sample Data"

**Via API:**
```bash
curl -X POST http://localhost:5000/api/train
```

### 3. Import Custom Dataset

**Via Web Interface:**
1. Go to "Train Models" tab
2. Select "Import Dataset (CSV)"
3. Upload your CSV file
4. Click "Train with Imported Dataset"

**Via API:**
```bash
curl -X POST http://localhost:5000/api/train-from-file \
  -F "dataset=@path/to/dataset.csv"
```

### 4. Make Predictions

**Via Web Interface:**
1. Go to "Predict" tab
2. Enter features or select scenario
3. Click "Analyze Traffic"

**Via API:**
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"flow_duration": 5000, ...}'
```

### 5. Run Tests

```bash
# Install test dependencies
pip install -r requirements-test.txt

# Run all tests
pytest

# Run with coverage
pytest --cov=. --cov-report=html

# Run specific tests
pytest tests/test_models.py -v
```

### 6. Deploy to LAN

```bash
# Configure for LAN
./deploy_lan.sh

# Start on LAN
./start_lan.sh

# Test network access
./test_network.sh
```

---

## 📂 File Structure

```
network-intrusion-detection/
│
├── 📄 Documentation
│   ├── PROJECT_README.md          # Main documentation
│   ├── ARCHITECTURE.md            # System architecture
│   ├── TESTING.md                 # Testing guide
│   ├── DEPLOYMENT.md              # Deployment guide
│   ├── DATASET_IMPORT_GUIDE.md    # Dataset import guide
│   ├── FEATURES.md                # Features overview
│   └── DOCS_INDEX.md              # This file
│
├── 🚀 Scripts
│   ├── run_project.sh             # Unix startup script
│   ├── run_project.bat            # Windows startup script
│   ├── deploy_lan.sh              # LAN deployment script
│   ├── start_lan.sh               # LAN startup (generated)
│   ├── test_network.sh            # Network test (generated)
│   └── setup_firewall.sh          # Firewall setup (generated)
│
├── 🐍 Python Backend
│   ├── intrusion_detection.py     # Core ML module
│   ├── api_server.py              # Flask API server
│   ├── requirements.txt           # Python dependencies
│   └── requirements-test.txt      # Test dependencies
│
├── ⚛️ React Frontend
│   ├── src/
│   │   ├── App.tsx                # Main component
│   │   ├── main.tsx               # Entry point
│   │   └── index.css              # Styles
│   ├── package.json               # Node dependencies
│   └── vite.config.ts             # Vite config
│
├── 🧪 Tests
│   └── tests/
│       ├── test_intrusion_detection.py
│       ├── test_api_server.py
│       ├── test_data_processing.py
│       ├── test_models.py
│       └── conftest.py
│
└── 📦 Generated
    ├── models/                    # Trained models
    ├── temp_uploads/              # Temporary uploads
    ├── logs/                      # Application logs
    └── dist/                      # Production build
```

---

## 🔍 Find Information By Topic

### Installation & Setup
- [PROJECT_README.md - Installation](PROJECT_README.md#installation)
- [DEPLOYMENT.md - Quick Deployment](DEPLOYMENT.md#quick-deployment)

### Training Models
- [PROJECT_README.md - Training Models](PROJECT_README.md#training-models)
- [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md)

### API Usage
- [PROJECT_README.md - API Documentation](PROJECT_README.md#api-documentation)
- See `api_server.py` for endpoint implementations

### Machine Learning
- [ARCHITECTURE.md - Model Layer](ARCHITECTURE.md#model-layer)
- [FEATURES.md - Multi-Algorithm Detection](FEATURES.md#1-multi-algorithm-detection)

### Testing
- [TESTING.md](TESTING.md)
- `tests/` directory for test files

### Deployment
- [DEPLOYMENT.md](DEPLOYMENT.md)
- [DEPLOYMENT.md - Local Network](DEPLOYMENT.md#local-network-deployment)
- [DEPLOYMENT.md - Docker](DEPLOYMENT.md#docker-deployment)
- [DEPLOYMENT.md - Cloud](DEPLOYMENT.md#cloud-deployment)

### Architecture
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [ARCHITECTURE.md - Component Architecture](ARCHITECTURE.md#component-architecture)
- [ARCHITECTURE.md - Data Flow](ARCHITECTURE.md#data-flow)

---

## 🆘 Troubleshooting

### Common Issues

| Issue | Solution | Documentation |
|-------|----------|---------------|
| Port already in use | Change port or kill process | [DEPLOYMENT.md - Troubleshooting](DEPLOYMENT.md#troubleshooting) |
| CORS errors | Configure CORS origins | [DEPLOYMENT.md - Production](DEPLOYMENT.md#production-deployment) |
| Models not loading | Retrain models | [PROJECT_README.md - Training](PROJECT_README.md#training-models) |
| Import fails | Check CSV format | [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md) |
| Tests failing | Check test setup | [TESTING.md](TESTING.md) |

### Getting Help

1. Check the relevant documentation
2. Review error logs in `logs/` directory
3. Run tests to verify installation
4. Check GitHub Issues

---

## 📊 Quick Reference

### Ports
- Backend API: `5000`
- Frontend Dev: `5173`
- Frontend Prod: `80` (via nginx)

### URLs
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

### Key Commands
```bash
# Start project
./run_project.sh

# Run tests
pytest

# Deploy to LAN
./deploy_lan.sh

# Build for production
npm run build
```

### API Endpoints
```
GET  /api/health        - Health check
POST /api/train         - Train with sample data
POST /api/train-from-file - Train from CSV
POST /api/predict       - Make prediction
GET  /api/models        - Model info
GET  /api/attack-types  - Attack types
POST /api/load-models   - Load models
GET  /api/evaluate      - Evaluation metrics
```

---

## 🎓 Learning Path

### For New Users
1. Read [PROJECT_README.md](PROJECT_README.md)
2. Run `./run_project.sh`
3. Explore the web interface
4. Try training with sample data
5. Make some predictions

### For Developers
1. Read [ARCHITECTURE.md](ARCHITECTURE.md)
2. Review [TESTING.md](TESTING.md)
3. Run the test suite
4. Explore the codebase
5. Make your changes

### For DevOps
1. Read [DEPLOYMENT.md](DEPLOYMENT.md)
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) - Deployment section
3. Set up environment
4. Deploy to staging
5. Deploy to production

---

## 📝 Version Information

- **Project Version**: 1.0.0
- **Python Version**: 3.8+
- **Node Version**: 16+
- **Last Updated**: 2024

---

## 🔗 External Resources

- [Scikit-learn Documentation](https://scikit-learn.org/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

---

**Need help? Check the relevant documentation file or contact support.**
