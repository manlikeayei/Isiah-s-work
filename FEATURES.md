# Network Intrusion Detection System - Features Overview

## Core Features

### 1. Multi-Algorithm Detection
The system uses three powerful machine learning algorithms working together:

- **K-Nearest Neighbors (KNN)**: Instance-based learning with distance weighting
- **Decision Tree**: Interpretable tree-based classifier with Gini criterion
- **Support Vector Machine (SVM)**: Kernel-based classification with RBF kernel
- **Ensemble Voting**: Combines predictions from all three models for higher accuracy

### 2. Dataset Import Option (NEW!) 🎉

#### Two Training Modes:

**A. Generate Sample Data**
- Quick testing with synthetic data
- Similar to CICIoT 2023 format
- 10,000 samples generated instantly
- Perfect for demonstrations and prototyping

**B. Import Custom Dataset (CSV)**
- Upload your own CSV files (e.g., CICIoT 2023 from Kaggle)
- Supports files up to 500MB
- Automatic column detection
- Visual upload interface with drag-and-drop support
- Real-time file size display
- Upload progress indicator

#### Dataset Import Features:
- ✅ Drag-and-drop file upload
- ✅ File size validation
- ✅ Automatic label column detection
- ✅ Class distribution display
- ✅ Dataset information preview
- ✅ Error handling and validation
- ✅ Support for multiple label column names
- ✅ Temporary file cleanup after training

### 3. Attack Detection
Detects 11 different types of network attacks:

1. **Benign** - Normal traffic
2. **DDoS** - Distributed Denial of Service
3. **Port Scan** - Network reconnaissance
4. **Brute Force** - Authentication attacks
5. **Botnet** - Compromised device networks
6. **Reconnaissance** - Information gathering
7. **DoS** - Denial of Service
8. **Web Attack** - Web application attacks
9. **Infiltration** - Unauthorized access
10. **Backdoor** - Hidden access points
11. **SQL Injection** - Database attacks

### 4. Network Traffic Analysis
Analyzes 27 network flow features:

- Flow duration and timing
- Packet counts (forward/backward)
- Byte counts (forward/backward)
- Packet length statistics
- Flow rates (bytes/packets per second)
- Inter-arrival time metrics
- TCP flag analysis (FIN, SYN, RST, PSH, ACK, URG)
- Traffic ratio analysis

### 5. Interactive Web Interface

#### Dashboard
- Model status overview
- Quick actions
- Supported algorithms
- Attack type visualizations

#### Prediction Interface
- Real-time traffic analysis
- Sample scenarios (DDoS, Port Scan, Brute Force, Benign)
- Custom feature input
- Multi-model predictions
- Ensemble voting results
- Confidence scores

#### Training Interface
- Two training modes (Sample/Import)
- Dataset upload with validation
- Training progress indicators
- Model metrics display
- Test set evaluation results

#### Model Information
- Detailed algorithm descriptions
- Hyperparameter settings
- Ensemble method explanation
- Dataset information

### 6. REST API
Complete RESTful API for integration:

```
GET  /api/health        - Health check
POST /api/train         - Train with sample data
POST /api/train-from-file - Train from uploaded CSV
POST /api/predict       - Make predictions
GET  /api/models        - Get model info
GET  /api/attack-types  - Get attack type mappings
POST /api/load-models   - Load pre-trained models
GET  /api/evaluate      - Get evaluation metrics
GET  /api/scenarios     - Get sample scenarios
POST /api/test-scenario - Test a scenario
```

### 7. Model Persistence
- Automatic model saving after training
- Load previously trained models
- Persistent feature scaling
- Label encoding preservation

### 8. Performance Metrics
Comprehensive evaluation metrics for each model:

- **Accuracy**: Overall correctness
- **Precision**: Positive prediction accuracy
- **Recall**: Detection rate
- **F1 Score**: Harmonic mean of precision and recall
- **Confusion Matrix**: Detailed classification breakdown

### 9. Sample Scenarios
Pre-configured attack patterns for testing:

- **DDoS Attack**: High packet rate, SYN flood
- **Port Scan**: Sequential port probing
- **Brute Force**: Repeated authentication attempts
- **Benign Traffic**: Normal network activity

### 10. User Experience Features

- 🎨 Modern dark theme UI
- 📱 Responsive design
- ⚡ Real-time updates
- 🔄 Loading indicators
- ✅ Success/error notifications
- 📊 Visual metrics display
- 🎯 Color-coded attack types
- 📈 Progress animations

## Technical Specifications

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Vite for build optimization
- Single-file deployment

### Backend
- Flask REST API
- Flask-CORS for cross-origin requests
- Pandas for data processing
- Scikit-learn for ML algorithms
- Joblib for model persistence

### Machine Learning
- StandardScaler for feature normalization
- LabelEncoder for class encoding
- 80/20 train/test split with stratification
- Distance-weighted KNN (k=5)
- Decision Tree (max_depth=20)
- SVM with RBF kernel

## Usage Examples

### Quick Start with Sample Data
```bash
# Start the API server
python api_server.py

# Open web interface
# Navigate to "Train Models" tab
# Click "Train with Sample Data"
# Wait for training to complete
# Go to "Predict" tab to test
```

### Import Custom Dataset
```bash
# Start the API server
python api_server.py

# Open web interface
# Navigate to "Train Models" tab
# Click "Import Dataset (CSV)"
# Upload your CSV file
# Click "Train with Imported Dataset"
# Wait for training to complete
# Go to "Predict" tab to test
```

### API Usage
```bash
# Train with sample data
curl -X POST http://localhost:5000/api/train \
  -H "Content-Type: application/json" \
  -d '{"n_samples": 10000}'

# Train from uploaded file
curl -X POST http://localhost:5000/api/train-from-file \
  -F "dataset=@path/to/dataset.csv"

# Make prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"flow_duration": 5000, "total_fwd_packets": 50, ...}'
```

## Future Enhancements

- [ ] Real-time network monitoring integration
- [ ] Additional ML algorithms (Random Forest, XGBoost)
- [ ] Hyperparameter tuning interface
- [ ] Model comparison charts
- [ ] Export prediction results
- [ ] Batch prediction support
- [ ] WebSocket for live updates
- [ ] Mobile app interface
- [ ] Docker containerization
- [ ] Cloud deployment options

## Documentation

- [README.md](README.md) - Main documentation
- [DATASET_IMPORT_GUIDE.md](DATASET_IMPORT_GUIDE.md) - Dataset import guide
- [FEATURES.md](FEATURES.md) - This file

## Support

For issues or questions:
1. Check the documentation
2. Review error logs
3. Verify dataset format
4. Contact support with details
