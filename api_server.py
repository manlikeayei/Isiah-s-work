"""
Flask API Server for Network Intrusion Detection System
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import sys
import time
import threading
from datetime import datetime

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from intrusion_detection import IntrusionDetectionSystem, ATTACK_LABELS, FEATURE_DESCRIPTIONS

app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 3 * 1024 * 1024 * 1024  # 3GB max upload size

# Upload progress tracking
upload_progress = {}
upload_progress_lock = threading.Lock()

# Initialize the intrusion detection system
ids = IntrusionDetectionSystem()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Network Intrusion Detection System',
        'models_available': list(ids.models.keys()),
        'is_trained': ids.is_trained
    })

@app.route('/api/train', methods=['POST'])
def train_models():
    """
    Train all models on the dataset
    Supports loading from file or generating sample data
    """
    try:
        data = request.get_json() or {}
        
        # Check if dataset file path is provided
        file_path = data.get('file_path')
        
        if file_path and os.path.exists(file_path):
            # Load actual dataset
            df = ids.load_ciciot_dataset(file_path)
            if df is None:
                return jsonify({'error': 'Failed to load dataset'}), 400
        else:
            # Generate sample data for demonstration
            n_samples = data.get('n_samples', 10000)
            print(f"Generating {n_samples} sample data points...")
            df = ids.generate_sample_data(n_samples)
        
        # Train all models
        results = ids.train_all_models(df)
        
        # Save models
        ids.save_models('models')
        
        return jsonify({
            'success': True,
            'message': 'Models trained successfully',
            'results': results,
            'dataset_info': {
                'rows': len(df),
                'columns': len(df.columns)
            }
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/upload-progress', methods=['GET'])
def get_upload_progress():
    """
    Get current upload/training progress
    """
    with upload_progress_lock:
        progress = upload_progress.copy()
    return jsonify(progress)


@app.route('/api/reset-progress', methods=['POST'])
def reset_progress():
    """
    Reset upload progress tracking
    """
    with upload_progress_lock:
        upload_progress.clear()
    return jsonify({'success': True})


def update_progress(upload_id, stage, progress, message, eta_seconds=None):
    """
    Update upload progress in thread-safe manner
    """
    with upload_progress_lock:
        upload_progress[upload_id] = {
            'stage': stage,
            'progress': progress,
            'message': message,
            'eta_seconds': eta_seconds,
            'timestamp': datetime.now().isoformat(),
            'completed': progress >= 100
        }


@app.route('/api/train-from-file', methods=['POST'])
def train_from_file():
    """
    Train all models from an uploaded CSV file with progress tracking
    """
    import uuid
    upload_id = str(uuid.uuid4())
    
    try:
        # Initialize progress
        update_progress(upload_id, 'initializing', 0, 'Starting upload process...')
        
        # Check if file is uploaded
        if 'dataset' not in request.files:
            update_progress(upload_id, 'error', 0, 'No dataset file provided')
            return jsonify({'error': 'No dataset file provided'}), 400
        
        file = request.files['dataset']
        
        if file.filename == '':
            update_progress(upload_id, 'error', 0, 'No file selected')
            return jsonify({'error': 'No file selected'}), 400
        
        if not file.filename.endswith('.csv'):
            update_progress(upload_id, 'error', 0, 'Only CSV files are allowed')
            return jsonify({'error': 'Only CSV files are allowed'}), 400
        
        # Update progress
        update_progress(upload_id, 'uploading', 10, f'Receiving file: {file.filename}...')
        
        # Save uploaded file temporarily
        temp_dir = 'temp_uploads'
        os.makedirs(temp_dir, exist_ok=True)
        temp_file_path = os.path.join(temp_dir, f"{upload_id}_{file.filename}")
        
        # Save file with progress tracking
        chunk_size = 8192  # 8KB chunks
        total_size = 0
        start_time = time.time()
        
        with open(temp_file_path, 'wb') as f:
            while True:
                chunk = file.read(chunk_size)
                if not chunk:
                    break
                f.write(chunk)
                total_size += len(chunk)
        
        upload_time = time.time() - start_time
        update_progress(upload_id, 'uploaded', 20, f'File uploaded: {file.filename} ({total_size / 1024 / 1024:.2f} MB)')
        
        print(f"File uploaded: {file.filename}")
        print(f"Saved to: {temp_file_path}")
        print(f"Upload time: {upload_time:.2f}s")
        
        # Load the dataset
        update_progress(upload_id, 'loading', 30, 'Loading CSV dataset...')
        start_time = time.time()
        
        df = ids.load_ciciot_dataset(temp_file_path)
        
        load_time = time.time() - start_time
        update_progress(upload_id, 'loaded', 40, f'Dataset loaded: {len(df)} rows, {len(df.columns)} columns ({load_time:.2f}s)')
        
        if df is None:
            update_progress(upload_id, 'error', 0, 'Failed to load dataset. Please check CSV format.')
            # Clean up temp file
            if os.path.exists(temp_file_path):
                os.remove(temp_file_path)
            return jsonify({'error': 'Failed to load dataset. Please check CSV format.'}), 400
        
        # Get dataset info
        dataset_info = {
            'rows': len(df),
            'columns': len(df.columns)
        }
        
        print(f"Dataset loaded: {dataset_info['rows']} rows, {dataset_info['columns']} columns")
        
        # Preprocess data
        update_progress(upload_id, 'preprocessing', 50, 'Preprocessing data (scaling, encoding)...')
        start_time = time.time()
        
        X, y, feature_names = ids.preprocess_data(df)
        X_train, X_test, y_train, y_test = None, None, None, None
        
        from sklearn.model_selection import train_test_split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        preprocess_time = time.time() - start_time
        update_progress(upload_id, 'preprocessed', 55, f'Data preprocessing complete ({preprocess_time:.2f}s)')
        
        # Train KNN
        update_progress(upload_id, 'training_knn', 60, 'Training KNN model...')
        start_time = time.time()
        ids.train_knn(X_train, y_train)
        knn_time = time.time() - start_time
        update_progress(upload_id, 'knn_complete', 70, f'KNN training complete ({knn_time:.2f}s)')
        
        # Train Decision Tree
        update_progress(upload_id, 'training_dt', 75, 'Training Decision Tree model...')
        start_time = time.time()
        ids.train_decision_tree(X_train, y_train)
        dt_time = time.time() - start_time
        update_progress(upload_id, 'dt_complete', 85, f'Decision Tree training complete ({dt_time:.2f}s)')
        
        # Train SVM
        update_progress(upload_id, 'training_svm', 90, 'Training SVM model...')
        start_time = time.time()
        ids.train_svm(X_train, y_train)
        svm_time = time.time() - start_time
        update_progress(upload_id, 'svm_complete', 95, f'SVM training complete ({svm_time:.2f}s)')
        
        # Evaluate on test set
        update_progress(upload_id, 'evaluating', 97, 'Evaluating models on test set...')
        
        from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
        
        test_results = {}
        for model_name, model in ids.models.items():
            y_pred = model.predict(X_test)
            test_results[model_name] = {
                'accuracy': accuracy_score(y_test, y_pred),
                'precision': precision_score(y_test, y_pred, average='weighted'),
                'recall': recall_score(y_test, y_pred, average='weighted'),
                'f1': f1_score(y_test, y_pred, average='weighted')
            }
        
        # Save models
        update_progress(upload_id, 'saving', 98, 'Saving trained models...')
        ids.save_models('models')
        
        # Clean up temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
        
        # Complete
        update_progress(upload_id, 'complete', 100, 'Training complete! Models saved successfully.')
        
        # Store training results
        ids.training_history['test_results'] = test_results
        ids.training_history['feature_names'] = feature_names
        ids.is_trained = True
        
        return jsonify({
            'success': True,
            'message': 'Models trained successfully from uploaded dataset',
            'results': {
                'test_results': test_results,
                'feature_names': feature_names
            },
            'dataset_info': dataset_info,
            'upload_id': upload_id
        })
    
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        update_progress(upload_id, 'error', 0, f'Error: {str(e)}')
        print(f"Error during training: {error_details}")
        return jsonify({'error': str(e), 'details': error_details, 'upload_id': upload_id}), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict attack type for given network traffic features
    """
    try:
        features = request.get_json()
        
        if not features:
            return jsonify({'error': 'No features provided'}), 400
        
        prediction = ids.predict(features)
        
        if 'error' in prediction:
            return jsonify(prediction), 400
        
        return jsonify(prediction)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/models', methods=['GET'])
def get_models():
    """Get information about available models"""
    return jsonify({
        'models': list(ids.models.keys()),
        'is_trained': ids.is_trained,
        'training_history': ids.training_history if ids.is_trained else None
    })

@app.route('/api/attack-types', methods=['GET'])
def get_attack_types():
    """Get list of attack types the system can detect"""
    return jsonify({
        'attack_types': ATTACK_LABELS,
        'feature_descriptions': FEATURE_DESCRIPTIONS
    })

@app.route('/api/load-models', methods=['POST'])
def load_models():
    """Load pre-trained models"""
    try:
        success = ids.load_models('models')
        if success:
            return jsonify({'success': True, 'message': 'Models loaded successfully'})
        else:
            return jsonify({'success': False, 'message': 'No pre-trained models found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/evaluate', methods=['GET'])
def evaluate():
    """Get evaluation metrics for trained models"""
    if not ids.is_trained:
        return jsonify({'error': 'No models trained'}), 400
    
    return jsonify({
        'training_history': ids.training_history
    })

# Sample attack scenarios for testing
SAMPLE_SCENARIOS = {
    'ddos_attack': {
        'flow_duration': 50,
        'total_fwd_packets': 1000,
        'total_fwd_bytes': 500000,
        'total_bwd_packets': 10,
        'total_bwd_bytes': 1000,
        'fwd_packet_length_avg': 100,
        'bwd_packet_length_avg': 50,
        'flow_bytes_s': 10000000,
        'flow_packets_s': 200000,
        'flow_iat_mean': 0.5,
        'flow_iat_std': 0.1,
        'flow_iat_min': 0.1,
        'flow_iat_max': 1,
        'fwd_iat_total': 500,
        'fwd_iat_mean': 0.5,
        'fwd_iat_std': 0.1,
        'bwd_iat_total': 100,
        'bwd_iat_mean': 10,
        'bwd_iat_std': 5,
        'fin_flag_count': 1,
        'syn_flag_count': 500,
        'rst_flag_count': 5,
        'psh_flag_count': 10,
        'ack_flag_count': 50,
        'urg_flag_count': 0,
        'down_up_ratio': 0.01,
        'fwd_down_up_ratio': 0.01,
        'bwd_down_up_ratio': 100
    },
    'port_scan': {
        'flow_duration': 10,
        'total_fwd_packets': 100,
        'total_fwd_bytes': 6000,
        'total_bwd_packets': 0,
        'total_bwd_bytes': 0,
        'fwd_packet_length_avg': 60,
        'bwd_packet_length_avg': 0,
        'flow_bytes_s': 600000,
        'flow_packets_s': 10000,
        'flow_iat_mean': 1,
        'flow_iat_std': 0.5,
        'flow_iat_min': 0.5,
        'flow_iat_max': 2,
        'fwd_iat_total': 100,
        'fwd_iat_mean': 1,
        'fwd_iat_std': 0.5,
        'bwd_iat_total': 0,
        'bwd_iat_mean': 0,
        'bwd_iat_std': 0,
        'fin_flag_count': 0,
        'syn_flag_count': 100,
        'rst_flag_count': 0,
        'psh_flag_count': 0,
        'ack_flag_count': 0,
        'urg_flag_count': 0,
        'down_up_ratio': 0,
        'fwd_down_up_ratio': 0,
        'bwd_down_up_ratio': 0
    },
    'benign_traffic': {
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
        'bwd_down_up_ratio': 1.1
    },
    'brute_force': {
        'flow_duration': 60000,
        'total_fwd_packets': 5000,
        'total_fwd_bytes': 250000,
        'total_bwd_packets': 5000,
        'total_bwd_bytes': 250000,
        'fwd_packet_length_avg': 50,
        'bwd_packet_length_avg': 50,
        'flow_bytes_s': 4166,
        'flow_packets_s': 83,
        'flow_iat_mean': 12,
        'flow_iat_std': 5,
        'flow_iat_min': 5,
        'flow_iat_max': 30,
        'fwd_iat_total': 60000,
        'fwd_iat_mean': 12,
        'fwd_iat_std': 5,
        'bwd_iat_total': 60000,
        'bwd_iat_mean': 12,
        'bwd_iat_std': 5,
        'fin_flag_count': 100,
        'syn_flag_count': 5000,
        'rst_flag_count': 500,
        'psh_flag_count': 100,
        'ack_flag_count': 1000,
        'urg_flag_count': 0,
        'down_up_ratio': 1,
        'fwd_down_up_ratio': 1,
        'bwd_down_up_ratio': 1
    }
}

@app.route('/api/scenarios', methods=['GET'])
def get_scenarios():
    """Get sample attack scenarios for testing"""
    return jsonify(SAMPLE_SCENARIOS)

@app.route('/api/test-scenario', methods=['POST'])
def test_scenario():
    """Test a specific scenario"""
    try:
        data = request.get_json() or {}
        scenario_name = data.get('scenario')
        
        if scenario_name not in SAMPLE_SCENARIOS:
            return jsonify({'error': f'Unknown scenario: {scenario_name}'}), 400
        
        features = SAMPLE_SCENARIOS[scenario_name]
        prediction = ids.predict(features)
        
        if 'error' in prediction:
            return jsonify(prediction), 400
        
        prediction['scenario_name'] = scenario_name
        return jsonify(prediction)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("="*60)
    print("NETWORK INTRUSION DETECTION SYSTEM - API SERVER")
    print("="*60)
    print("\nStarting server...")
    print("API endpoints:")
    print("  GET  /api/health        - Health check")
    print("  POST /api/train         - Train models with sample data")
    print("  POST /api/train-from-file - Train models from uploaded CSV")
    print("  POST /api/predict       - Make predictions")
    print("  GET  /api/models        - Get model info")
    print("  GET  /api/attack-types  - Get attack types")
    print("  POST /api/load-models   - Load pre-trained models")
    print("  GET  /api/evaluate      - Get evaluation metrics")
    print("  GET  /api/scenarios     - Get sample scenarios")
    print("  POST /api/test-scenario - Test a scenario")
    print("\n" + "="*60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
