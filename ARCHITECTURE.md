# Network Intrusion Detection System - Architecture Documentation

## 📐 System Overview

This document provides a comprehensive overview of the Network Intrusion Detection System architecture, including component interactions, data flow, and technical decisions.

---

## 🏛️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           PRESENTATION LAYER                            │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    React Single Page Application                 │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │   │
│  │  │  Dashboard   │  │   Predict    │  │   Train      │          │   │
│  │  │   View       │  │    View      │  │    View      │          │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘          │   │
│  │                                                                  │   │
│  │  ┌──────────────────────────────────────────────────────────┐   │   │
│  │  │              Shared Components & State                    │   │   │
│  │  └──────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↕ HTTPS/REST
┌─────────────────────────────────────────────────────────────────────────┐
│                            API LAYER                                    │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                     Flask REST API Server                       │   │
│  │                                                                  │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │   │
│  │  │  Route       │  │  Request     │  │  Response    │          │   │
│  │  │  Handlers    │  │  Validation  │  │  Formatting  │          │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘          │   │
│  │                                                                  │   │
│  │  ┌──────────────────────────────────────────────────────────┐   │   │
│  │  │              CORS, Error Handling, Logging               │   │   │
│  │  └──────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↕
┌─────────────────────────────────────────────────────────────────────────┐
│                         BUSINESS LOGIC LAYER                           │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │              IntrusionDetectionSystem Class                     │   │
│  │                                                                  │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │   │
│  │  │  Data        │  │  Model       │  │  Prediction  │          │   │
│  │  │  Processing  │  │  Management  │  │  Engine      │          │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘          │   │
│  │                                                                  │   │
│  │  ┌──────────────────────────────────────────────────────────┐   │   │
│  │  │              Ensemble Voting & Metrics                    │   │   │
│  │  └──────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↕
┌─────────────────────────────────────────────────────────────────────────┐
│                           MODEL LAYER                                   │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
│  │    KNN       │  │  Decision    │  │    SVM       │                  │
│  │  Classifier  │  │    Tree      │  │  Classifier  │                  │
│  │              │  │  Classifier  │  │              │                  │
│  └──────────────┘  └──────────────┘  └──────────────┘                  │
│           ↕                  ↕                  ↕                       │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │                  Scikit-learn Library                        │     │
│  └──────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↕
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                    │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
│  │  Sample      │  │  CSV         │  │  Model       │                  │
│  │  Generator   │  │  Parser      │  │  Storage     │                  │
│  └──────────────┘  └──────────────┘  └──────────────┘                  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │                  Pandas, NumPy, Joblib                       │     │
│  └──────────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Component Architecture

### 1. Frontend Components (React)

```
src/
├── App.tsx                          # Main application component
│   ├── DashboardView                # Overview and statistics
│   ├── PredictView                  # Prediction interface
│   ├── TrainView                    # Model training interface
│   └── ModelInfoView                # Algorithm details
│
├── components/
│   ├── FeatureInput.tsx             # Feature input component
│   ├── MetricCard.tsx               # Metrics display card
│   ├── ModelCard.tsx                # Model information card
│   ├── FileUpload.tsx               # Dataset upload component
│   └── Navigation.tsx               # Navigation tabs
│
├── hooks/
│   ├── useAPI.ts                    # API interaction hook
│   ├── useModels.ts                 # Model state management
│   └── usePrediction.ts             # Prediction logic
│
└── utils/
    ├── api.ts                       # API client
    ├── constants.ts                 # Constants and configs
    └── helpers.ts                   # Utility functions
```

### 2. Backend Components (Flask)

```
api_server.py
├── Flask App Initialization
│   ├── CORS Configuration
│   ├── Error Handlers
│   └── Logging Setup
│
├── Routes
│   ├── GET  /api/health
│   ├── POST /api/train
│   ├── POST /api/train-from-file
│   ├── POST /api/predict
│   ├── GET  /api/models
│   ├── GET  /api/attack-types
│   ├── POST /api/load-models
│   ├── GET  /api/evaluate
│   ├── GET  /api/scenarios
│   └── POST /api/test-scenario
│
└── Utilities
    ├── Request Validation
    ├── Response Formatting
    └── File Handling
```

### 3. Machine Learning Components

```
intrusion_detection.py
├── IntrusionDetectionSystem Class
│   ├── Initialization
│   │   ├── Models Dictionary (knn, decision_tree, svm)
│   │   ├── StandardScaler
│   │   ├── LabelEncoder
│   │   └── Training History
│   │
│   ├── Data Processing
│   │   ├── generate_sample_data()
│   │   ├── load_ciciot_dataset()
│   │   └── preprocess_data()
│   │
│   ├── Model Training
│   │   ├── train_knn()
│   │   ├── train_decision_tree()
│   │   └── train_svm()
│   │
│   ├── Prediction
│   │   ├── predict()
│   │   └── ensemble_voting()
│   │
│   └── Persistence
│       ├── save_models()
│       └── load_models()
│
├── Constants
│   ├── ATTACK_LABELS
│   └── FEATURE_DESCRIPTIONS
│
└── Utility Functions
    ├── Metrics Calculation
    └── Data Validation
```

---

## 🔄 Data Flow

### 1. Training Flow (Sample Data)

```
User Action (UI)
    ↓
Click "Train with Sample Data"
    ↓
Frontend: POST /api/train
    ↓
Backend: Receive request
    ↓
IDS: generate_sample_data(n_samples=10000)
    ↓
IDS: preprocess_data()
    ├── Remove Label column
    ├── Handle missing values
    ├── Scale features (StandardScaler)
    └── Encode labels (LabelEncoder)
    ↓
IDS: train_knn(), train_decision_tree(), train_svm()
    ↓
IDS: Evaluate on test set (80/20 split)
    ↓
IDS: save_models()
    ↓
Backend: Return training results
    ↓
Frontend: Display metrics
```

### 2. Training Flow (Imported Dataset)

```
User Action (UI)
    ↓
Select CSV file
    ↓
Frontend: POST /api/train-from-file (multipart/form-data)
    ↓
Backend: Receive file upload
    ↓
Backend: Save to temporary directory
    ↓
IDS: load_ciciot_dataset(file_path)
    ├── Read CSV
    ├── Validate columns
    ├── Detect label column
    └── Display class distribution
    ↓
IDS: preprocess_data()
    ↓
IDS: train_all_models()
    ↓
IDS: save_models()
    ↓
Backend: Clean up temporary file
    ↓
Backend: Return results with dataset info
    ↓
Frontend: Display metrics
```

### 3. Prediction Flow

```
User Action (UI)
    ↓
Enter network traffic features
    ↓
Frontend: POST /api/predict
    ↓
Backend: Receive features
    ↓
IDS: Check if models are trained
    ↓
IDS: Scale input features
    ↓
IDS: Get predictions from each model
    ├── KNN.predict()
    ├── DecisionTree.predict()
    └── SVM.predict()
    ↓
IDS: Ensemble voting (majority)
    ↓
IDS: Map prediction to attack type
    ↓
Backend: Return prediction result
    ↓
Frontend: Display results
```

---

## 🗂️ Data Models

### Network Traffic Features

```typescript
interface NetworkTrafficFeatures {
  flow_duration: number;           // Duration in microseconds
  total_fwd_packets: number;       // Forward packet count
  total_fwd_bytes: number;         // Forward byte count
  total_bwd_packets: number;       // Backward packet count
  total_bwd_bytes: number;         // Backward byte count
  fwd_packet_length_avg: number;   // Average forward packet length
  bwd_packet_length_avg: number;   // Average backward packet length
  flow_bytes_s: number;            // Flow bytes per second
  flow_packets_s: number;          // Flow packets per second
  flow_iat_mean: number;           // Mean inter-arrival time
  flow_iat_std: number;            // Std dev of inter-arrival time
  flow_iat_min: number;            // Min inter-arrival time
  flow_iat_max: number;            // Max inter-arrival time
  fwd_iat_total: number;           // Total forward IAT
  fwd_iat_mean: number;            // Mean forward IAT
  fwd_iat_std: number;             // Std dev forward IAT
  bwd_iat_total: number;           // Total backward IAT
  bwd_iat_mean: number;            // Mean backward IAT
  bwd_iat_std: number;             // Std dev backward IAT
  fin_flag_count: number;          // FIN flag count
  syn_flag_count: number;          // SYN flag count
  rst_flag_count: number;          // RST flag count
  psh_flag_count: number;          // PSH flag count
  ack_flag_count: number;          // ACK flag count
  urg_flag_count: number;          // URG flag count
  down_up_ratio: number;           // Down/Up ratio
  fwd_down_up_ratio: number;       // Forward down/up ratio
  bwd_down_up_ratio: number;       // Backward down/up ratio
}
```

### Prediction Result

```typescript
interface PredictionResult {
  knn: {
    prediction: number;
    confidence: number;
  };
  decision_tree: {
    prediction: number;
    confidence: number;
  };
  svm: {
    prediction: number;
    confidence: number;
  };
  ensemble: {
    prediction: number;
    agreement: number;
  };
  attack_type: string;
  is_intrusion: boolean;
}
```

### Training Results

```typescript
interface TrainingResults {
  knn: ModelMetrics;
  decision_tree: ModelMetrics;
  svm: ModelMetrics;
  test_results: {
    knn: ModelMetrics;
    decision_tree: ModelMetrics;
    svm: ModelMetrics;
  };
  feature_names: string[];
}

interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confusion_matrix: number[][];
  classification_report: Record<string, any>;
}
```

---

## 🔧 Technical Decisions

### 1. Why Flask?

- **Lightweight**: Minimal overhead for API server
- **Python-native**: Seamless integration with ML libraries
- **Easy deployment**: Simple production setup
- **CORS support**: Built-in cross-origin handling

### 2. Why React?

- **Component-based**: Reusable UI components
- **State management**: Efficient state handling
- **TypeScript**: Type safety and better IDE support
- **Ecosystem**: Rich library ecosystem

### 3. Why These ML Algorithms?

| Algorithm | Reason | Strength |
|-----------|--------|----------|
| KNN | Simple, effective | Good for small datasets |
| Decision Tree | Interpretable | Feature importance |
| SVM | Powerful | Good for high dimensions |
| Ensemble | Combined | Higher accuracy |

### 4. Why StandardScaler?

- **Normalization**: Brings features to same scale
- **Algorithm requirement**: SVM and KNN need scaled data
- **Convergence**: Faster training convergence

### 5. Why Ensemble Voting?

- **Robustness**: Reduces individual model bias
- **Accuracy**: Typically higher than single models
- **Confidence**: Agreement metric shows certainty

---

## 📦 File Structure

```
network-intrusion-detection/
├── src/                          # React frontend
│   ├── App.tsx                   # Main component
│   ├── main.tsx                  # Entry point
│   ├── index.css                 # Styles
│   └── utils/
│       └── cn.ts                 # Utility functions
│
├── intrusion_detection.py        # Core ML module
├── api_server.py                 # Flask API
├── requirements.txt              # Python dependencies
├── package.json                  # Node dependencies
├── vite.config.ts                # Vite configuration
├── index.html                    # HTML template
│
├── PROJECT_README.md             # Main documentation
├── ARCHITECTURE.md               # This file
├── TESTING.md                    # Testing guide
├── DEPLOYMENT.md                 # Deployment guide
├── DATASET_IMPORT_GUIDE.md       # Dataset guide
├── FEATURES.md                   # Features overview
│
├── run_project.sh                # Project runner script
├── run_project.bat               # Windows runner script
├── deploy_lan.sh                 # LAN deployment script
│
├── tests/                        # Test suite
│   ├── test_intrusion_detection.py
│   ├── test_api_server.py
│   ├── test_data_processing.py
│   ├── test_models.py
│   └── conftest.py
│
├── models/                       # Saved models (generated)
│   ├── models.pkl
│   ├── scaler.pkl
│   ├── label_encoder.pkl
│   └── feature_names.pkl
│
├── temp_uploads/                 # Temporary uploads (generated)
│
└── dist/                         # Build output (generated)
    └── index.html
```

---

## 🔐 Security Architecture

### Data Protection

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. Input Validation                                    │
│     ├── File type checking (.csv only)                 │
│     ├── File size limits (500MB max)                   │
│     └── Feature value validation                       │
│                                                         │
│  2. CORS Configuration                                  │
│     ├── Allowed origins                                │
│     └── Method restrictions                            │
│                                                         │
│  3. Error Handling                                      │
│     ├── No sensitive data in errors                    │
│     └── Generic error messages                         │
│                                                         │
│  4. File Security                                       │
│     ├── Temporary file cleanup                         │
│     └── Restricted file access                         │
│                                                         │
│  5. Model Security                                      │
│     ├── Model file validation                          │
│     └── Loading from trusted sources                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Performance Considerations

### Scalability

- **Horizontal**: Multiple API instances behind load balancer
- **Vertical**: Increase RAM for larger datasets
- **Caching**: Model predictions can be cached
- **Async**: File uploads can be processed asynchronously

### Optimization

- **Batch predictions**: Process multiple requests together
- **Model loading**: Keep models in memory
- **Data preprocessing**: Pre-compute where possible
- **Compression**: Compress large responses

---

## 📊 Monitoring Points

### Key Metrics

1. **API Response Time**
   - Training endpoint latency
   - Prediction endpoint latency

2. **Model Performance**
   - Accuracy over time
   - False positive rate
   - False negative rate

3. **System Resources**
   - Memory usage
   - CPU utilization
   - Disk space

4. **User Activity**
   - Number of predictions
   - Training requests
   - Dataset uploads

---

## 🔮 Future Architecture Enhancements

### Phase 1: Enhanced ML
- [ ] Add Random Forest
- [ ] Add XGBoost
- [ ] Implement hyperparameter tuning
- [ ] Add model comparison

### Phase 2: Real-time Processing
- [ ] WebSocket support
- [ ] Stream processing
- [ ] Real-time dashboards
- [ ] Alert system

### Phase 3: Distributed System
- [ ] Microservices architecture
- [ ] Message queue (RabbitMQ/Kafka)
- [ ] Database integration
- [ ] Load balancing

### Phase 4: Cloud Native
- [ ] Kubernetes deployment
- [ ] Auto-scaling
- [ ] Container optimization
- [ ] CI/CD pipeline

---

## 📚 References

- **Scikit-learn**: https://scikit-learn.org/
- **Flask**: https://flask.palletsprojects.com/
- **React**: https://react.dev/
- **CICIoT Dataset**: https://www.kaggle.com/datasets?search=ciciot

---

**Architecture Version**: 1.0.0  
**Last Updated**: 2024  
**Maintained By**: Development Team
