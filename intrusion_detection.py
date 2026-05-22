"""
Network Intrusion Detection System
Using CICIoT 2023 Dataset with KNN, Decision Trees, and SVM
"""

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report
import joblib
import os
import json
from typing import Dict, List, Tuple, Optional
import warnings
warnings.filterwarnings('ignore')

class IntrusionDetectionSystem:
    """
    Multi-algorithm Intrusion Detection System
    Supports KNN, Decision Trees, and SVM
    """
    
    def __init__(self):
        self.models = {
            'knn': None,
            'decision_tree': None,
            'svm': None
        }
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_names = []
        self.training_history = {}
        self.is_trained = False
        
    def generate_sample_data(self, n_samples: int = 10000) -> pd.DataFrame:
        """
        Generate synthetic network traffic data similar to CICIoT 2023 format
        This simulates the dataset structure for demonstration
        """
        np.random.seed(42)
        
        # Generate features similar to CICIoT 2023 dataset
        data = {
            'flow_duration': np.random.exponential(1000, n_samples),
            'total_fwd_packets': np.random.poisson(100, n_samples),
            'total_fwd_bytes': np.random.exponential(50000, n_samples),
            'total_bwd_packets': np.random.poisson(80, n_samples),
            'total_bwd_bytes': np.random.exponential(40000, n_samples),
            'fwd_packet_length_avg': np.random.exponential(500, n_samples),
            'bwd_packet_length_avg': np.random.exponential(450, n_samples),
            'flow_bytes_s': np.random.exponential(50000, n_samples) / np.maximum(np.random.exponential(1, n_samples), 0.001),
            'flow_packets_s': np.random.exponential(100, n_samples) / np.maximum(np.random.exponential(1, n_samples), 0.001),
            'flow_iat_mean': np.random.exponential(100, n_samples),
            'flow_iat_std': np.random.exponential(50, n_samples),
            'flow_iat_min': np.random.exponential(10, n_samples),
            'flow_iat_max': np.random.exponential(500, n_samples),
            'fwd_iat_total': np.random.exponential(200, n_samples),
            'fwd_iat_mean': np.random.exponential(100, n_samples),
            'fwd_iat_std': np.random.exponential(50, n_samples),
            'bwd_iat_total': np.random.exponential(200, n_samples),
            'bwd_iat_mean': np.random.exponential(100, n_samples),
            'bwd_iat_std': np.random.exponential(50, n_samples),
            'fin_flag_count': np.random.poisson(5, n_samples),
            'syn_flag_count': np.random.poisson(10, n_samples),
            'rst_flag_count': np.random.poisson(2, n_samples),
            'psh_flag_count': np.random.poisson(20, n_samples),
            'ack_flag_count': np.random.poisson(50, n_samples),
            'urg_flag_count': np.random.poisson(1, n_samples),
            'down_up_ratio': np.random.exponential(1.5, n_samples),
            'fwd_down_up_ratio': np.random.exponential(1.2, n_samples),
            'bwd_down_up_ratio': np.random.exponential(1.2, n_samples),
        }
        
        # Generate labels (0=Benign, 1-10=Attack types)
        labels = []
        for i in range(n_samples):
            # Create attack patterns
            if data['syn_flag_count'][i] > 50 and data['flow_packets_s'][i] > 500:
                labels.append(1)  # DDoS
            elif data['total_fwd_bytes'][i] > 100000 and data['flow_duration'][i] < 100:
                labels.append(2)  # Port Scan
            elif data['rst_flag_count'][i] > 20:
                labels.append(3)  # Brute Force
            elif data['total_fwd_packets'][i] > 500 and data['fwd_packet_length_avg'][i] > 1000:
                labels.append(4)  # Botnet
            elif data['flow_iat_std'][i] > 200 and data['flow_packets_s'][i] < 10:
                labels.append(5)  # Reconnaissance
            elif data['fin_flag_count'][i] > 20:
                labels.append(6)  # DoS
            elif data['psh_flag_count'][i] > 100:
                labels.append(7)  # Web Attack
            elif data['bwd_down_up_ratio'][i] > 5:
                labels.append(8)  # Infiltration
            elif data['total_bwd_bytes'][i] > 200000:
                labels.append(9)  # Backdoor
            elif data['urg_flag_count'][i] > 10:
                labels.append(10)  # SQL Injection
            else:
                labels.append(0)  # Benign
        
        df = pd.DataFrame(data)
        df['Label'] = labels
        
        return df
    
    def load_ciciot_dataset(self, file_path: str) -> Optional[pd.DataFrame]:
        """
        Load the actual CICIoT 2023 dataset from CSV
        Handles various CSV formats and validates required columns
        """
        try:
            if not os.path.exists(file_path):
                print(f"Dataset file not found at {file_path}")
                return None
            
            # Read CSV file
            df = pd.read_csv(file_path)
            
            print(f"Successfully loaded dataset from {file_path}")
            print(f"Dataset shape: {df.shape}")
            print(f"Columns: {list(df.columns)}")
            
            # Validate that Label column exists
            if 'Label' not in df.columns:
                # Try to find alternative label columns
                label_alternatives = ['label', 'Class', 'class', 'Attack', 'attack', 'Type', 'type']
                found_label = None
                for alt in label_alternatives:
                    if alt in df.columns:
                        found_label = alt
                        break
                
                if found_label:
                    print(f"Found alternative label column: {found_label}")
                    df = df.rename(columns={found_label: 'Label'})
                else:
                    print("Warning: No 'Label' column found. Dataset may not be properly formatted.")
                    print("Expected columns: Network flow features + 'Label' column")
            
            # Display class distribution
            if 'Label' in df.columns:
                print(f"\nClass distribution:")
                print(df['Label'].value_counts().sort_index())
            
            return df
            
        except pd.errors.EmptyDataError:
            print("Error: CSV file is empty")
            return None
        except pd.errors.ParserError as e:
            print(f"Error parsing CSV: {e}")
            return None
        except Exception as e:
            print(f"Error loading dataset: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    def preprocess_data(self, df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray, List[str]]:
        """
        Preprocess the dataset for training
        """
        # Select features (all columns except Label)
        self.feature_names = [col for col in df.columns if col != 'Label']
        X = df[self.feature_names].values
        
        # Handle missing values
        X = np.nan_to_num(X, nan=0.0, posinf=1e10, neginf=-1e10)
        
        # Get labels
        y = df['Label'].values
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Encode labels if they're strings
        if y.dtype == 'object':
            y = self.label_encoder.fit_transform(y)
        
        return X_scaled, y, self.feature_names
    
    def train_knn(self, X: np.ndarray, y: np.ndarray, n_neighbors: int = 5) -> Dict:
        """
        Train K-Nearest Neighbors classifier
        """
        print("\n" + "="*50)
        print("Training KNN Model...")
        print("="*50)
        
        knn = KNeighborsClassifier(
            n_neighbors=n_neighbors,
            weights='distance',
            metric='euclidean',
            n_jobs=-1
        )
        
        knn.fit(X, y)
        self.models['knn'] = knn
        
        # Evaluate
        y_pred = knn.predict(X)
        
        metrics = {
            'accuracy': accuracy_score(y, y_pred),
            'precision': precision_score(y, y_pred, average='weighted'),
            'recall': recall_score(y, y_pred, average='weighted'),
            'f1': f1_score(y, y_pred, average='weighted'),
            'confusion_matrix': confusion_matrix(y, y_pred).tolist(),
            'classification_report': classification_report(y, y_pred, output_dict=True)
        }
        
        print(f"KNN - Accuracy: {metrics['accuracy']:.4f}")
        print(f"KNN - Precision: {metrics['precision']:.4f}")
        print(f"KNN - Recall: {metrics['recall']:.4f}")
        print(f"KNN - F1 Score: {metrics['f1']:.4f}")
        
        return metrics
    
    def train_decision_tree(self, X: np.ndarray, y: np.ndarray, max_depth: int = 20) -> Dict:
        """
        Train Decision Tree classifier
        """
        print("\n" + "="*50)
        print("Training Decision Tree Model...")
        print("="*50)
        
        dt = DecisionTreeClassifier(
            max_depth=max_depth,
            min_samples_split=2,
            min_samples_leaf=1,
            criterion='gini',
            random_state=42
        )
        
        dt.fit(X, y)
        self.models['decision_tree'] = dt
        
        # Evaluate
        y_pred = dt.predict(X)
        
        metrics = {
            'accuracy': accuracy_score(y, y_pred),
            'precision': precision_score(y, y_pred, average='weighted'),
            'recall': recall_score(y, y_pred, average='weighted'),
            'f1': f1_score(y, y_pred, average='weighted'),
            'confusion_matrix': confusion_matrix(y, y_pred).tolist(),
            'classification_report': classification_report(y, y_pred, output_dict=True),
            'feature_importances': dict(zip(self.feature_names, dt.feature_importances_.tolist()))
        }
        
        print(f"Decision Tree - Accuracy: {metrics['accuracy']:.4f}")
        print(f"Decision Tree - Precision: {metrics['precision']:.4f}")
        print(f"Decision Tree - Recall: {metrics['recall']:.4f}")
        print(f"Decision Tree - F1 Score: {metrics['f1']:.4f}")
        
        return metrics
    
    def train_svm(self, X: np.ndarray, y: np.ndarray, kernel: str = 'rbf', C: float = 1.0) -> Dict:
        """
        Train Support Vector Machine classifier
        """
        print("\n" + "="*50)
        print("Training SVM Model...")
        print("="*50)
        
        svm = SVC(
            kernel=kernel,
            C=C,
            gamma='scale',
            probability=True,
            random_state=42,
            max_iter=-1
        )
        
        svm.fit(X, y)
        self.models['svm'] = svm
        
        # Evaluate
        y_pred = svm.predict(X)
        
        metrics = {
            'accuracy': accuracy_score(y, y_pred),
            'precision': precision_score(y, y_pred, average='weighted'),
            'recall': recall_score(y, y_pred, average='weighted'),
            'f1': f1_score(y, y_pred, average='weighted'),
            'confusion_matrix': confusion_matrix(y, y_pred).tolist(),
            'classification_report': classification_report(y, y_pred, output_dict=True)
        }
        
        print(f"SVM - Accuracy: {metrics['accuracy']:.4f}")
        print(f"SVM - Precision: {metrics['precision']:.4f}")
        print(f"SVM - Recall: {metrics['recall']:.4f}")
        print(f"SVM - F1 Score: {metrics['f1']:.4f}")
        
        return metrics
    
    def train_all_models(self, df: pd.DataFrame) -> Dict:
        """
        Train all three models and return results
        """
        print("\n" + "#"*60)
        print("# NETWORK INTRUSION DETECTION SYSTEM - TRAINING")
        print("#"*60)
        
        # Preprocess data
        X, y, feature_names = self.preprocess_data(df)
        
        # Split data for proper evaluation
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        print(f"\nTraining set size: {len(X_train)}")
        print(f"Test set size: {len(X_test)}")
        print(f"Number of features: {len(feature_names)}")
        print(f"Number of classes: {len(np.unique(y))}")
        
        # Train each model
        self.training_history = {}
        
        # KNN
        self.training_history['knn'] = self.train_knn(X_train, y_train)
        
        # Decision Tree
        self.training_history['decision_tree'] = self.train_decision_tree(X_train, y_train)
        
        # SVM
        self.training_history['svm'] = self.train_svm(X_train, y_train)
        
        # Evaluate on test set
        print("\n" + "="*50)
        print("TEST SET EVALUATION")
        print("="*50)
        
        test_results = {}
        for model_name, model in self.models.items():
            y_pred = model.predict(X_test)
            test_results[model_name] = {
                'accuracy': accuracy_score(y_test, y_pred),
                'precision': precision_score(y_test, y_pred, average='weighted'),
                'recall': recall_score(y_test, y_pred, average='weighted'),
                'f1': f1_score(y_test, y_pred, average='weighted')
            }
            print(f"\n{model_name.upper()} Test Results:")
            print(f"  Accuracy:  {test_results[model_name]['accuracy']:.4f}")
            print(f"  Precision: {test_results[model_name]['precision']:.4f}")
            print(f"  Recall:    {test_results[model_name]['recall']:.4f}")
            print(f"  F1 Score:  {test_results[model_name]['f1']:.4f}")
        
        self.training_history['test_results'] = test_results
        self.training_history['feature_names'] = feature_names
        self.is_trained = True
        
        return self.training_history
    
    def predict(self, features: Dict[str, float], model_name: str = 'ensemble') -> Dict:
        """
        Make prediction on new network traffic data
        """
        if not self.is_trained:
            return {'error': 'Models not trained yet'}
        
        # Convert input to array
        X = np.array([[features.get(name, 0) for name in self.feature_names]])
        X_scaled = self.scaler.transform(X)
        
        predictions = {}
        
        # Get predictions from each model
        for name, model in self.models.items():
            pred = model.predict(X_scaled)[0]
            proba = model.predict_proba(X_scaled)[0]
            predictions[name] = {
                'prediction': int(pred),
                'confidence': float(max(proba)),
                'probabilities': {str(i): float(p) for i, p in enumerate(proba)}
            }
        
        # Ensemble prediction (voting)
        all_preds = [predictions[name]['prediction'] for name in predictions]
        ensemble_pred = max(set(all_preds), key=all_preds.count)
        
        predictions['ensemble'] = {
            'prediction': ensemble_pred,
            'agreement': all_preds.count(ensemble_pred) / len(all_preds)
        }
        
        # Map prediction to attack type
        attack_types = {
            0: 'Benign',
            1: 'DDoS',
            2: 'Port Scan',
            3: 'Brute Force',
            4: 'Botnet',
            5: 'Reconnaissance',
            6: 'DoS',
            7: 'Web Attack',
            8: 'Infiltration',
            9: 'Backdoor',
            10: 'SQL Injection'
        }
        
        predictions['attack_type'] = attack_types.get(ensemble_pred, 'Unknown')
        predictions['is_intrusion'] = ensemble_pred != 0
        
        return predictions
    
    def save_models(self, directory: str = 'models'):
        """
        Save trained models to disk
        """
        os.makedirs(directory, exist_ok=True)
        
        joblib.dump(self.models, os.path.join(directory, 'models.pkl'))
        joblib.dump(self.scaler, os.path.join(directory, 'scaler.pkl'))
        joblib.dump(self.label_encoder, os.path.join(directory, 'label_encoder.pkl'))
        joblib.dump(self.feature_names, os.path.join(directory, 'feature_names.pkl'))
        
        print(f"\nModels saved to {directory}/")
    
    def load_models(self, directory: str = 'models'):
        """
        Load trained models from disk
        """
        if os.path.exists(os.path.join(directory, 'models.pkl')):
            self.models = joblib.load(os.path.join(directory, 'models.pkl'))
            self.scaler = joblib.load(os.path.join(directory, 'scaler.pkl'))
            self.label_encoder = joblib.load(os.path.join(directory, 'label_encoder.pkl'))
            self.feature_names = joblib.load(os.path.join(directory, 'feature_names.pkl'))
            self.is_trained = True
            print(f"\nModels loaded from {directory}/")
            return True
        return False


# Label mappings for CICIoT 2023 dataset
ATTACK_LABELS = {
    0: 'Benign',
    1: 'DDoS',
    2: 'Port Scan',
    3: 'Brute Force',
    4: 'Botnet',
    5: 'Reconnaissance',
    6: 'DoS',
    7: 'Web Attack',
    8: 'Infiltration',
    9: 'Backdoor',
    10: 'SQL Injection'
}

FEATURE_DESCRIPTIONS = {
    'flow_duration': 'Duration of the flow in microseconds',
    'total_fwd_packets': 'Total number of forward packets',
    'total_fwd_bytes': 'Total number of forward bytes',
    'total_bwd_packets': 'Total number of backward packets',
    'total_bwd_bytes': 'Total number of backward bytes',
    'fwd_packet_length_avg': 'Average forward packet length',
    'bwd_packet_length_avg': 'Average backward packet length',
    'flow_bytes_s': 'Flow bytes per second',
    'flow_packets_s': 'Flow packets per second',
    'flow_iat_mean': 'Mean inter-arrival time of flow',
    'flow_iat_std': 'Standard deviation of flow inter-arrival time',
    'flow_iat_min': 'Minimum inter-arrival time of flow',
    'flow_iat_max': 'Maximum inter-arrival time of flow',
    'fwd_iat_total': 'Total forward inter-arrival time',
    'fwd_iat_mean': 'Mean forward inter-arrival time',
    'fwd_iat_std': 'Standard deviation of forward inter-arrival time',
    'bwd_iat_total': 'Total backward inter-arrival time',
    'bwd_iat_mean': 'Mean backward inter-arrival time',
    'bwd_iat_std': 'Standard deviation of backward inter-arrival time',
    'fin_flag_count': 'Number of FIN flags',
    'syn_flag_count': 'Number of SYN flags',
    'rst_flag_count': 'Number of RST flags',
    'psh_flag_count': 'Number of PSH flags',
    'ack_flag_count': 'Number of ACK flags',
    'urg_flag_count': 'Number of URG flags',
    'down_up_ratio': 'Down/Up ratio',
    'fwd_down_up_ratio': 'Forward down/up ratio',
    'bwd_down_up_ratio': 'Backward down/up ratio'
}
