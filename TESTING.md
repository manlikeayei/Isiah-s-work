# Unit Testing Guide - Network Intrusion Detection System

## Overview

This guide explains how to test each aspect of the Network Intrusion Detection System project.

## Testing Structure

```
tests/
├── test_intrusion_detection.py    # Core ML module tests
├── test_api_server.py             # API endpoint tests
├── test_data_processing.py        # Data preprocessing tests
├── test_models.py                 # Individual model tests
└── conftest.py                    # Pytest configuration
```

## Prerequisites

### Install Testing Dependencies

```bash
pip install pytest pytest-cov pytest-asyncio flask-testing
```

### Run All Tests

```bash
# Run all tests
pytest

# Run with coverage report
pytest --cov=. --cov-report=html

# Run specific test file
pytest tests/test_intrusion_detection.py

# Run with verbose output
pytest -v

# Run specific test function
pytest tests/test_models.py::test_knn_training
```

## 1. Testing the Core Intrusion Detection Module

### Test File: `tests/test_intrusion_detection.py`

```python
import pytest
import numpy as np
import pandas as pd
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from intrusion_detection import IntrusionDetectionSystem

class TestIntrusionDetectionSystem:
    """Tests for the IntrusionDetectionSystem class"""
    
    @pytest.fixture
    def ids(self):
        """Create a fresh IDS instance for each test"""
        return IntrusionDetectionSystem()
    
    def test_initialization(self, ids):
        """Test that IDS initializes correctly"""
        assert ids.models is not None
        assert 'knn' in ids.models
        assert 'decision_tree' in ids.models
        assert 'svm' in ids.models
        assert ids.is_trained is False
    
    def test_generate_sample_data(self, ids):
        """Test sample data generation"""
        df = ids.generate_sample_data(n_samples=100)
        
        assert isinstance(df, pd.DataFrame)
        assert len(df) == 100
        assert 'Label' in df.columns
        assert len(df.columns) > 20  # Should have 27+ features
        
        # Check for required features
        required_features = [
            'flow_duration', 'total_fwd_packets', 'total_fwd_bytes',
            'syn_flag_count', 'fin_flag_count'
        ]
        for feature in required_features:
            assert feature in df.columns
    
    def test_preprocess_data(self, ids):
        """Test data preprocessing"""
        df = ids.generate_sample_data(n_samples=100)
        X, y, feature_names = ids.preprocess_data(df)
        
        assert X.shape[0] == 100
        assert y.shape[0] == 100
        assert len(feature_names) == len(df.columns) - 1  # Excluding Label
        
        # Check for NaN values
        assert not np.any(np.isnan(X))
    
    def test_train_knn(self, ids):
        """Test KNN model training"""
        df = ids.generate_sample_data(n_samples=200)
        X, y, _ = ids.preprocess_data(df)
        
        metrics = ids.train_knn(X, y)
        
        assert metrics is not None
        assert 'accuracy' in metrics
        assert 'precision' in metrics
        assert 'recall' in metrics
        assert 'f1' in metrics
        assert 0 <= metrics['accuracy'] <= 1
    
    def test_train_decision_tree(self, ids):
        """Test Decision Tree model training"""
        df = ids.generate_sample_data(n_samples=200)
        X, y, _ = ids.preprocess_data(df)
        
        metrics = ids.train_decision_tree(X, y)
        
        assert metrics is not None
        assert 'accuracy' in metrics
        assert 'feature_importances' in metrics
        assert 0 <= metrics['accuracy'] <= 1
    
    def test_train_svm(self, ids):
        """Test SVM model training"""
        df = ids.generate_sample_data(n_samples=200)
        X, y, _ = ids.preprocess_data(df)
        
        metrics = ids.train_svm(X, y)
        
        assert metrics is not None
        assert 'accuracy' in metrics
        assert 0 <= metrics['accuracy'] <= 1
    
    def test_train_all_models(self, ids):
        """Test training all models"""
        df = ids.generate_sample_data(n_samples=300)
        results = ids.train_all_models(df)
        
        assert ids.is_trained is True
        assert 'knn' in results
        assert 'decision_tree' in results
        assert 'svm' in results
        assert 'test_results' in results
    
    def test_predict(self, ids):
        """Test prediction functionality"""
        df = ids.generate_sample_data(n_samples=300)
        ids.train_all_models(df)
        
        # Create sample features
        features = {
            'flow_duration': 5000,
            'total_fwd_packets': 50,
            'total_fwd_bytes': 25000,
            'total_bwd_packets': 45,
            'total_bwd_bytes': 22500,
            'fwd_packet_length_avg': 500,
            'bwd_packet_length_avg': 500,
            'flow_bytes_s': 5000,
            'flow_packets_s': 10,
            'flow_iat_mean': 100,
            'flow_iat_std': 50,
            'flow_iat_min': 20,
            'flow_iat_max': 200,
            'fwd_iat_total': 5000,
            'fwd_iat_mean': 100,
            'fwd_iat_std': 50,
            'bwd_iat_total': 4500,
            'bwd_iat_mean': 100,
            'bwd_iat_std': 50,
            'fin_flag_count': 2,
            'syn_flag_count': 1,
            'rst_flag_count': 0,
            'psh_flag_count': 20,
            'ack_flag_count': 40,
            'urg_flag_count': 0,
            'down_up_ratio': 1.1,
            'fwd_down_up_ratio': 1.1,
            'bwd_down_up_ratio': 1.1,
        }
        
        prediction = ids.predict(features)
        
        assert 'ensemble' in prediction
        assert 'attack_type' in prediction
        assert 'is_intrusion' in prediction
    
    def test_predict_before_training(self, ids):
        """Test prediction before training returns error"""
        features = {'flow_duration': 1000}
        prediction = ids.predict(features)
        
        assert 'error' in prediction
    
    def test_save_and_load_models(self, ids, tmp_path):
        """Test model persistence"""
        df = ids.generate_sample_data(n_samples=200)
        ids.train_all_models(df)
        
        # Save models
        ids.save_models(str(tmp_path))
        
        # Create new IDS instance
        new_ids = IntrusionDetectionSystem()
        
        # Load models
        success = new_ids.load_models(str(tmp_path))
        
        assert success is True
        assert new_ids.is_trained is True
    
    def test_load_ciciot_dataset(self, ids, tmp_path):
        """Test loading actual dataset"""
        # Create a sample CSV file
        df = ids.generate_sample_data(n_samples=100)
        file_path = tmp_path / "test_dataset.csv"
        df.to_csv(file_path, index=False)
        
        # Load the dataset
        loaded_df = ids.load_ciciot_dataset(str(file_path))
        
        assert loaded_df is not None
        assert len(loaded_df) == 100
        assert 'Label' in loaded_df.columns
    
    def test_load_nonexistent_dataset(self, ids):
        """Test loading non-existent file"""
        df = ids.load_ciciot_dataset("nonexistent.csv")
        assert df is None
```

## 2. Testing the API Server

### Test File: `tests/test_api_server.py`

```python
import pytest
import json
import os
import sys
from io import BytesIO

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from api_server import app
from intrusion_detection import IntrusionDetectionSystem

class TestAPIServer:
    """Tests for the Flask API endpoints"""
    
    @pytest.fixture
    def client(self):
        """Create a test client"""
        app.config['TESTING'] = True
        with app.test_client() as client:
            yield client
    
    @pytest.fixture
    def trained_ids(self):
        """Create a trained IDS instance"""
        ids = IntrusionDetectionSystem()
        df = ids.generate_sample_data(n_samples=200)
        ids.train_all_models(df)
        return ids
    
    def test_health_check(self, client):
        """Test health check endpoint"""
        response = client.get('/api/health')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'status' in data
        assert 'service' in data
    
    def test_train_models(self, client):
        """Test training endpoint"""
        response = client.post('/api/train',
            data=json.dumps({'n_samples': 100}),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'results' in data
    
    def test_predict_without_training(self, client):
        """Test prediction without training"""
        features = {'flow_duration': 1000}
        response = client.post('/api/predict',
            data=json.dumps(features),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_get_attack_types(self, client):
        """Test attack types endpoint"""
        response = client.get('/api/attack-types')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'attack_types' in data
        assert 'feature_descriptions' in data
    
    def test_get_scenarios(self, client):
        """Test scenarios endpoint"""
        response = client.get('/api/scenarios')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'ddos_attack' in data
        assert 'benign_traffic' in data
    
    def test_test_scenario(self, client, trained_ids):
        """Test scenario testing endpoint"""
        response = client.post('/api/test-scenario',
            data=json.dumps({'scenario': 'benign_traffic'}),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'attack_type' in data
    
    def test_train_from_file(self, client, tmp_path):
        """Test training from uploaded file"""
        # Create a sample CSV
        ids = IntrusionDetectionSystem()
        df = ids.generate_sample_data(n_samples=100)
        file_path = tmp_path / "test.csv"
        df.to_csv(file_path, index=False)
        
        # Upload file
        with open(file_path, 'rb') as f:
            response = client.post('/api/train-from-file',
                data={'dataset': (f, 'test.csv')},
                content_type='multipart/form-data'
            )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'dataset_info' in data
    
    def test_train_from_file_invalid_format(self, client, tmp_path):
        """Test training with non-CSV file"""
        file_path = tmp_path / "test.txt"
        file_path.write_text("not a csv")
        
        with open(file_path, 'rb') as f:
            response = client.post('/api/train-from-file',
                data={'dataset': (f, 'test.txt')},
                content_type='multipart/form-data'
            )
        
        assert response.status_code == 400
    
    def test_train_from_file_empty(self, client):
        """Test training without file"""
        response = client.post('/api/train-from-file',
            data={},
            content_type='multipart/form-data'
        )
        
        assert response.status_code == 400
    
    def test_load_models(self, client, tmp_path):
        """Test loading pre-trained models"""
        # First train and save models
        ids = IntrusionDetectionSystem()
        df = ids.generate_sample_data(n_samples=100)
        ids.train_all_models(df)
        ids.save_models(str(tmp_path))
        
        # Load models
        response = client.post('/api/load-models',
            data=json.dumps({'directory': str(tmp_path)}),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
    
    def test_evaluate_endpoint(self, client, trained_ids):
        """Test evaluation metrics endpoint"""
        response = client.get('/api/evaluate')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'training_history' in data
```

## 3. Testing Data Processing

### Test File: `tests/test_data_processing.py`

```python
import pytest
import numpy as np
import pandas as pd
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from intrusion_detection import IntrusionDetectionSystem

class TestDataProcessing:
    """Tests for data processing functions"""
    
    @pytest.fixture
    def ids(self):
        return IntrusionDetectionSystem()
    
    def test_feature_scaling(self, ids):
        """Test that features are properly scaled"""
        df = ids.generate_sample_data(n_samples=100)
        X, y, _ = ids.preprocess_data(df)
        
        # Check mean is approximately 0
        assert np.allclose(X.mean(axis=0), 0, atol=0.01)
        
        # Check std is approximately 1
        assert np.allclose(X.std(axis=0), 1, atol=0.01)
    
    def test_missing_value_handling(self, ids):
        """Test handling of missing values"""
        df = ids.generate_sample_data(n_samples=100)
        
        # Introduce missing values
        df.loc[0, 'flow_duration'] = np.nan
        df.loc[1, 'total_fwd_packets'] = np.nan
        
        X, y, _ = ids.preprocess_data(df)
        
        # Should have no NaN values
        assert not np.any(np.isnan(X))
    
    def test_label_encoding(self, ids):
        """Test label encoding"""
        df = ids.generate_sample_data(n_samples=100)
        
        # Convert labels to strings
        df['Label'] = df['Label'].astype(str)
        
        X, y, _ = ids.preprocess_data(df)
        
        # Labels should be integers
        assert y.dtype in [np.int32, np.int64, int]
    
    def test_feature_names_extraction(self, ids):
        """Test feature names are correctly extracted"""
        df = ids.generate_sample_data(n_samples=100)
        X, y, feature_names = ids.preprocess_data(df)
        
        assert len(feature_names) == X.shape[1]
        assert 'Label' not in feature_names
    
    def test_class_distribution(self, ids):
        """Test that generated data has multiple classes"""
        df = ids.generate_sample_data(n_samples=1000)
        
        unique_labels = df['Label'].nunique()
        assert unique_labels > 1
    
    def test_data_types(self, ids):
        """Test that all features are numeric"""
        df = ids.generate_sample_data(n_samples=100)
        
        # All columns except Label should be numeric
        for col in df.columns:
            if col != 'Label':
                assert pd.api.types.is_numeric_dtype(df[col])
```

## 4. Testing Individual Models

### Test File: `tests/test_models.py`

```python
import pytest
import numpy as np
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from intrusion_detection import IntrusionDetectionSystem

class TestModels:
    """Tests for individual ML models"""
    
    @pytest.fixture
    def ids(self):
        return IntrusionDetectionSystem()
    
    @pytest.fixture
    def training_data(self, ids):
        """Generate training data"""
        df = ids.generate_sample_data(n_samples=500)
        X, y, _ = ids.preprocess_data(df)
        return X, y
    
    def test_knn_training(self, ids, training_data):
        """Test KNN model training"""
        X, y = training_data
        metrics = ids.train_knn(X, y, n_neighbors=5)
        
        assert ids.models['knn'] is not None
        assert metrics['accuracy'] > 0.5  # Should be better than random
    
    def test_knn_prediction(self, ids, training_data):
        """Test KNN model prediction"""
        X, y = training_data
        ids.train_knn(X, y)
        
        # Predict on training data
        predictions = ids.models['knn'].predict(X[:10])
        
        assert len(predictions) == 10
    
    def test_decision_tree_training(self, ids, training_data):
        """Test Decision Tree training"""
        X, y = training_data
        metrics = ids.train_decision_tree(X, y, max_depth=10)
        
        assert ids.models['decision_tree'] is not None
        assert metrics['accuracy'] > 0.5
    
    def test_decision_tree_feature_importance(self, ids, training_data):
        """Test Decision Tree feature importance"""
        X, y = training_data
        ids.train_decision_tree(X, y)
        
        # Check feature importances
        importances = ids.models['decision_tree'].feature_importances_
        
        assert len(importances) == X.shape[1]
        assert np.isclose(importances.sum(), 1.0)
    
    def test_svm_training(self, ids, training_data):
        """Test SVM training"""
        X, y = training_data
        metrics = ids.train_svm(X, y, kernel='rbf')
        
        assert ids.models['svm'] is not None
        assert metrics['accuracy'] > 0.5
    
    def test_svm_probability(self, ids, training_data):
        """Test SVM probability predictions"""
        X, y = training_data
        ids.train_svm(X, y)
        
        # Check probability predictions work
        proba = ids.models['svm'].predict_proba(X[:10])
        
        assert proba.shape == (10, len(np.unique(y)))
        assert np.allclose(proba.sum(axis=1), 1.0)
    
    def test_ensemble_voting(self, ids, training_data):
        """Test ensemble voting mechanism"""
        X, y = training_data
        ids.train_all_models(pd.DataFrame(
            {'Label': y}
        ).assign(**{f'feature_{i}': X[:, i] for i in range(X.shape[1])}))
        
        # Create sample features dict
        features = {f'feature_{i}': X[0, i] for i in range(X.shape[1])}
        prediction = ids.predict(features)
        
        assert 'ensemble' in prediction
        assert 'agreement' in prediction['ensemble']
    
    def test_model_metrics_completeness(self, ids, training_data):
        """Test that all metrics are returned"""
        X, y = training_data
        
        # Test KNN metrics
        knn_metrics = ids.train_knn(X, y)
        required_metrics = ['accuracy', 'precision', 'recall', 'f1']
        for metric in required_metrics:
            assert metric in knn_metrics
        
        # Test Decision Tree metrics
        dt_metrics = ids.train_decision_tree(X, y)
        for metric in required_metrics:
            assert metric in dt_metrics
        
        # Test SVM metrics
        svm_metrics = ids.train_svm(X, y)
        for metric in required_metrics:
            assert metric in svm_metrics
```

## 5. Pytest Configuration

### File: `tests/conftest.py`

```python
import pytest
import os
import sys

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

@pytest.fixture(scope='session')
def tmp_path_factory(tmp_path_factory):
    """Configure temporary directory for tests"""
    return tmp_path_factory

@pytest.fixture(autouse=True)
def cleanup_models(tmp_path):
    """Clean up model files after each test"""
    yield
    # Clean up any temporary model files
    model_dir = tmp_path / 'models'
    if model_dir.exists():
        import shutil
        shutil.rmtree(model_dir)

# pytest options
def pytest_addoption(parser):
    parser.addoption(
        "--cov", action="store_true", default=False, help="Run coverage"
    )
    parser.addoption(
        "--verbose", action="store_true", default=False, help="Verbose output"
    )
```

### File: `pytest.ini`

```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --tb=short
filterwarnings =
    ignore::DeprecationWarning
    ignore::PendingDeprecationWarning
```

## 6. Running Tests

### Quick Test Run

```bash
# Install test dependencies
pip install -r requirements-test.txt

# Run all tests
pytest

# Run with coverage
pytest --cov=intrusion_detection --cov=api_server --cov-report=html

# Open coverage report
open htmlcov/index.html  # Mac
start htmlcov/index.html  # Windows
xdg-open htmlcov/index.html  # Linux
```

### Test Categories

```bash
# Run only unit tests
pytest tests/test_intrusion_detection.py -v

# Run only API tests
pytest tests/test_api_server.py -v

# Run only data processing tests
pytest tests/test_data_processing.py -v

# Run only model tests
pytest tests/test_models.py -v

# Run tests with markers
pytest -m "unit"
pytest -m "integration"
pytest -m "slow"
```

### Continuous Integration

```yaml
# .github/workflows/tests.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          pip install -r requirements-test.txt
      - name: Run tests
        run: pytest --cov=. --cov-report=xml
      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

## 7. Test Coverage Requirements

| Module | Minimum Coverage |
|--------|-----------------|
| intrusion_detection.py | 90% |
| api_server.py | 85% |
| Data processing | 95% |
| Model training | 90% |
| API endpoints | 85% |

## 8. Debugging Tests

```bash
# Run test in debug mode
pytest --pdb

# Run single test with output
pytest tests/test_intrusion_detection.py::TestIntrusionDetectionSystem::test_initialization -s

# Generate test report
pytest --html=report.html --self-contained-html
```

## 9. Performance Testing

```python
# tests/test_performance.py
import pytest
import time
from intrusion_detection import IntrusionDetectionSystem

class TestPerformance:
    def test_training_time(self):
        """Test that training completes within reasonable time"""
        ids = IntrusionDetectionSystem()
        df = ids.generate_sample_data(n_samples=1000)
        
        start = time.time()
        ids.train_all_models(df)
        elapsed = time.time() - start
        
        assert elapsed < 60  # Should complete in under 1 minute
    
    def test_prediction_time(self):
        """Test that predictions are fast"""
        ids = IntrusionDetectionSystem()
        df = ids.generate_sample_data(n_samples=500)
        ids.train_all_models(df)
        
        features = {col: 1.0 for col in ids.feature_names}
        
        start = time.time()
        for _ in range(100):
            ids.predict(features)
        elapsed = time.time() - start
        
        assert elapsed < 5  # 100 predictions in under 5 seconds
```

## 10. Integration Testing

```python
# tests/test_integration.py
import pytest
import requests

class TestIntegration:
    """End-to-end integration tests"""
    
    @pytest.fixture(autouse=True)
    def start_server(self):
        """Start the API server before tests"""
        # Start server in background
        import subprocess
        self.server = subprocess.Popen(['python', 'api_server.py'])
        yield
        self.server.terminate()
    
    def test_full_workflow(self):
        """Test complete workflow from training to prediction"""
        # Train models
        response = requests.post('http://localhost:5000/api/train',
            json={'n_samples': 100})
        assert response.status_code == 200
        
        # Make prediction
        features = {'flow_duration': 1000, ...}
        response = requests.post('http://localhost:5000/api/predict',
            json=features)
        assert response.status_code == 200
        
        # Get results
        data = response.json()
        assert 'attack_type' in data
```

## Summary

This testing guide covers:

1. ✅ Unit tests for core IDS module
2. ✅ API endpoint tests
3. ✅ Data processing tests
4. ✅ Individual model tests
5. ✅ Integration tests
6. ✅ Performance tests
7. ✅ Pytest configuration
8. ✅ Coverage reporting
9. ✅ CI/CD integration

Run `pytest` to execute all tests and verify the system works correctly!
