import { useState, useEffect } from 'react';
import './index.css';

// Types
interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confusion_matrix?: number[][];
}

interface TrainingResults {
  knn: ModelMetrics;
  decision_tree: ModelMetrics;
  svm: ModelMetrics;
  test_results: {
    knn: ModelMetrics;
    decision_tree: ModelMetrics;
    svm: ModelMetrics;
  };
}

interface PredictionResult {
  knn?: { prediction: number; confidence: number };
  decision_tree?: { prediction: number; confidence: number };
  svm?: { prediction: number; confidence: number };
  ensemble?: { prediction: number; agreement: number };
  attack_type?: string;
  is_intrusion?: boolean;
}

const API_BASE_URL = 'http://localhost:5000/api';

const ATTACK_TYPES = {
  0: { name: 'Benign', color: 'green' },
  1: { name: 'DDoS', color: 'red' },
  2: { name: 'Port Scan', color: 'orange' },
  3: { name: 'Brute Force', color: 'red' },
  4: { name: 'Botnet', color: 'purple' },
  5: { name: 'Reconnaissance', color: 'yellow' },
  6: { name: 'DoS', color: 'red' },
  7: { name: 'Web Attack', color: 'orange' },
  8: { name: 'Infiltration', color: 'purple' },
  9: { name: 'Backdoor', color: 'red' },
  10: { name: 'SQL Injection', color: 'orange' },
};

const SAMPLE_SCENARIOS = {
  'DDoS Attack': {
    flow_duration: 50,
    total_fwd_packets: 1000,
    total_fwd_bytes: 500000,
    total_bwd_packets: 10,
    total_bwd_bytes: 1000,
    fwd_packet_length_avg: 100,
    bwd_packet_length_avg: 50,
    flow_bytes_s: 10000000,
    flow_packets_s: 200000,
    flow_iat_mean: 0.5,
    flow_iat_std: 0.1,
    flow_iat_min: 0.1,
    flow_iat_max: 1,
    fwd_iat_total: 500,
    fwd_iat_mean: 0.5,
    fwd_iat_std: 0.1,
    bwd_iat_total: 100,
    bwd_iat_mean: 10,
    bwd_iat_std: 5,
    fin_flag_count: 1,
    syn_flag_count: 500,
    rst_flag_count: 5,
    psh_flag_count: 10,
    ack_flag_count: 50,
    urg_flag_count: 0,
    down_up_ratio: 0.01,
    fwd_down_up_ratio: 0.01,
    bwd_down_up_ratio: 100,
  },
  'Port Scan': {
    flow_duration: 10,
    total_fwd_packets: 100,
    total_fwd_bytes: 6000,
    total_bwd_packets: 0,
    total_bwd_bytes: 0,
    fwd_packet_length_avg: 60,
    bwd_packet_length_avg: 0,
    flow_bytes_s: 600000,
    flow_packets_s: 10000,
    flow_iat_mean: 1,
    flow_iat_std: 0.5,
    flow_iat_min: 0.5,
    flow_iat_max: 2,
    fwd_iat_total: 100,
    fwd_iat_mean: 1,
    fwd_iat_std: 0.5,
    bwd_iat_total: 0,
    bwd_iat_mean: 0,
    bwd_iat_std: 0,
    fin_flag_count: 0,
    syn_flag_count: 100,
    rst_flag_count: 0,
    psh_flag_count: 0,
    ack_flag_count: 0,
    urg_flag_count: 0,
    down_up_ratio: 0,
    fwd_down_up_ratio: 0,
    bwd_down_up_ratio: 0,
  },
  'Benign Traffic': {
    flow_duration: 5000,
    total_fwd_packets: 50,
    total_fwd_bytes: 25000,
    total_bwd_packets: 45,
    total_bwd_bytes: 22500,
    fwd_packet_length_avg: 500,
    bwd_packet_length_avg: 500,
    flow_bytes_s: 5000,
    flow_packets_s: 10,
    flow_iat_mean: 100,
    flow_iat_std: 50,
    flow_iat_min: 20,
    flow_iat_max: 200,
    fwd_iat_total: 5000,
    fwd_iat_mean: 100,
    fwd_iat_std: 50,
    bwd_iat_total: 4500,
    bwd_iat_mean: 100,
    bwd_iat_std: 50,
    fin_flag_count: 2,
    syn_flag_count: 1,
    rst_flag_count: 0,
    psh_flag_count: 20,
    ack_flag_count: 40,
    urg_flag_count: 0,
    down_up_ratio: 1.1,
    fwd_down_up_ratio: 1.1,
    bwd_down_up_ratio: 1.1,
  },
  'Brute Force': {
    flow_duration: 60000,
    total_fwd_packets: 5000,
    total_fwd_bytes: 250000,
    total_bwd_packets: 5000,
    total_bwd_bytes: 250000,
    fwd_packet_length_avg: 50,
    bwd_packet_length_avg: 50,
    flow_bytes_s: 4166,
    flow_packets_s: 83,
    flow_iat_mean: 12,
    flow_iat_std: 5,
    flow_iat_min: 5,
    flow_iat_max: 30,
    fwd_iat_total: 60000,
    fwd_iat_mean: 12,
    fwd_iat_std: 5,
    bwd_iat_total: 60000,
    bwd_iat_mean: 12,
    bwd_iat_std: 5,
    fin_flag_count: 100,
    syn_flag_count: 5000,
    rst_flag_count: 500,
    psh_flag_count: 100,
    ack_flag_count: 1000,
    urg_flag_count: 0,
    down_up_ratio: 1,
    fwd_down_up_ratio: 1,
    bwd_down_up_ratio: 1,
  },
};

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'predict' | 'train' | 'models'>('dashboard');
  const [isTraining, setIsTraining] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [trainingResults, setTrainingResults] = useState<TrainingResults | null>(null);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('Benign Traffic');
  const [customFeatures, setCustomFeatures] = useState<Record<string, number>>(SAMPLE_SCENARIOS['Benign Traffic']);
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [trainingMode, setTrainingMode] = useState<'sample' | 'import'>('sample');
  const [datasetFile, setDatasetFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [datasetInfo, setDatasetInfo] = useState<{ rows: number; columns: number } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    upload_id: string;
    stage: string;
    progress: number;
    message: string;
    eta_seconds: number | null;
    completed: boolean;
    timestamp: string;
  } | null>(null);
  const [progressInterval, setProgressInterval] = useState<NodeJS.Timeout | null>(null);

  // Check API status
  useEffect(() => {
    checkApiStatus();
    const interval = setInterval(checkApiStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkApiStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      setApiStatus(data.status === 'healthy' ? 'connected' : 'disconnected');
      setIsModelLoaded(data.is_trained);
    } catch {
      setApiStatus('disconnected');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setDatasetFile(file);
      // Basic validation
      if (!file.name.endsWith('.csv')) {
        alert('Please upload a CSV file');
        setDatasetFile(null);
        return;
      }
    }
  };

  const checkProgress = async (uploadId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/upload-progress`);
      const data = await response.json();
      
      if (data[uploadId]) {
        setUploadProgress(data[uploadId]);
        
        if (data[uploadId].completed) {
          if (progressInterval) {
            clearInterval(progressInterval);
            setProgressInterval(null);
          }
        }
      }
    } catch (error) {
      console.error('Error checking progress:', error);
    }
  };

  const handleTrain = async () => {
    setIsTraining(true);
    
    if (trainingMode === 'import' && datasetFile) {
      // Reset progress
      setUploadProgress(null);
      
      try {
        // Reset progress on server
        await fetch(`${API_BASE_URL}/reset-progress`, { method: 'POST' });
        
        setIsUploading(true);
        const formData = new FormData();
        formData.append('dataset', datasetFile);
        
        const response = await fetch(`${API_BASE_URL}/train-from-file`, {
          method: 'POST',
          body: formData,
        });
        
        const data = await response.json();
        
        if (data.success) {
          setTrainingResults(data.results);
          setIsModelLoaded(true);
          if (data.dataset_info) {
            setDatasetInfo(data.dataset_info);
          }
          if (data.upload_id) {
            // Start progress polling
            checkProgress(data.upload_id);
            const interval = setInterval(() => checkProgress(data.upload_id), 1000);
            setProgressInterval(interval);
          }
          alert('Models trained successfully!');
        } else {
          alert('Training failed: ' + (data.error || 'Unknown error'));
        }
      } catch (error) {
        alert('Training failed. Make sure the Python API server is running.');
      }
      setIsTraining(false);
      setIsUploading(false);
    } else {
      // Train with sample data
      try {
        const response = await fetch(`${API_BASE_URL}/train`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ n_samples: 10000 }),
        });
        
        const data = await response.json();
        if (data.success) {
          setTrainingResults(data.results);
          setIsModelLoaded(true);
          if (data.dataset_info) {
            setDatasetInfo(data.dataset_info);
          }
          alert('Models trained successfully!');
        }
      } catch (error) {
        alert('Training failed. Make sure the Python API server is running.');
      }
      setIsTraining(false);
    }
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, [progressInterval]);

  const handleLoadModels = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/load-models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (data.success) {
        setIsModelLoaded(true);
        alert('Models loaded successfully!');
      }
    } catch (error) {
      alert('Failed to load models.');
    }
  };

  const handlePredict = async () => {
    if (!isModelLoaded) {
      alert('Please train or load models first!');
      return;
    }
    setIsPredicting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customFeatures),
      });
      const data = await response.json();
      setPredictionResult(data);
    } catch (error) {
      alert('Prediction failed. Make sure the Python API server is running.');
    }
    setIsPredicting(false);
  };

  const loadScenario = (scenario: string) => {
    setSelectedScenario(scenario);
    setCustomFeatures(SAMPLE_SCENARIOS[scenario as keyof typeof SAMPLE_SCENARIOS]);
  };

  const handleFeatureChange = (feature: string, value: string) => {
    setCustomFeatures({
      ...customFeatures,
      [feature]: parseFloat(value) || 0,
    });
  };

  const FeatureInput = ({ feature, label }: { feature: string; label: string }) => (
    <div className="feature-input">
      <label className="text-sm text-gray-400">{label}</label>
      <input
        type="number"
        value={customFeatures[feature]}
        onChange={(e) => handleFeatureChange(feature, e.target.value)}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
        step="any"
      />
    </div>
  );

  const MetricCard = ({ title, value, color = 'blue' }: { title: string; value: number | string; color?: string }) => (
    <div className={`bg-gradient-to-br from-${color}-500/20 to-${color}-600/10 border border-${color}-500/30 rounded-lg p-4`}>
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-2xl font-bold text-white">
        {typeof value === 'number' ? (value * 100).toFixed(2) : value}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Network Intrusion Detection</h1>
                <p className="text-sm text-gray-400">CICIoT 2023 Dataset • ML-Powered</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${
                  apiStatus === 'connected' ? 'bg-green-500' : apiStatus === 'checking' ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
              <span className="text-sm text-gray-400">
                {apiStatus === 'connected' ? 'API Connected' : apiStatus === 'checking' ? 'Checking...' : 'API Offline'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-gray-800/30 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: '📊' },
              { id: 'predict', label: 'Predict', icon: '🔮' },
              { id: 'train', label: 'Train Models', icon: '🎓' },
              { id: 'models', label: 'Model Info', icon: '📈' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard title="Models Available" value="3" color="blue" />
              <MetricCard title="Dataset" value="CICIoT 2023" color="purple" />
              <MetricCard title="Attack Types" value="11" color="green" />
              <MetricCard title="Status" value={isModelLoaded ? 'Ready' : 'Not Trained'} color={isModelLoaded ? 'green' : 'yellow'} />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Start</h3>
                <div className="space-y-3">
                  {!isModelLoaded ? (
                    <>
                      <button
                        onClick={handleTrain}
                        disabled={isTraining}
                        className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
                      >
                        {isTraining ? 'Training...' : 'Train Models (Sample Data)'}
                      </button>
                      <button
                        onClick={handleLoadModels}
                        className="w-full py-3 px-4 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-600 transition-all"
                      >
                        Load Pre-trained Models
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setActiveTab('predict')}
                      className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all"
                    >
                      Go to Prediction
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Supported Algorithms</h3>
                <div className="space-y-2">
                  {[
                    { name: 'K-Nearest Neighbors (KNN)', desc: 'Instance-based learning with distance weighting' },
                    { name: 'Decision Tree', desc: 'Tree-based classifier with Gini criterion' },
                    { name: 'Support Vector Machine (SVM)', desc: 'Kernel-based classification with RBF kernel' },
                  ].map((algo) => (
                    <div key={algo.name} className="flex items-start gap-3 p-3 bg-gray-700/50 rounded-lg">
                      <div className="w-2 h-2 mt-2 bg-blue-400 rounded-full" />
                      <div>
                        <p className="text-white font-medium">{algo.name}</p>
                        <p className="text-sm text-gray-400">{algo.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Attack Types Overview */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Detectable Attack Types</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {Object.entries(ATTACK_TYPES).map(([id, { name, color }]) => (
                  <div
                    key={id}
                    className={`p-3 rounded-lg border border-${color}-500/30 bg-${color}-500/10 text-center`}
                  >
                    <p className={`text-${color}-400 font-medium text-sm`}>{name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Predict Tab */}
        {activeTab === 'predict' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Feature Input */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Network Traffic Features</h3>
                  <select
                    value={selectedScenario}
                    onChange={(e) => loadScenario(e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {Object.keys(SAMPLE_SCENARIOS).map((scenario) => (
                      <option key={scenario} value={scenario}>
                        {scenario}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2">
                  <FeatureInput feature="flow_duration" label="Flow Duration (μs)" />
                  <FeatureInput feature="total_fwd_packets" label="Total Fwd Packets" />
                  <FeatureInput feature="total_fwd_bytes" label="Total Fwd Bytes" />
                  <FeatureInput feature="total_bwd_packets" label="Total Bwd Packets" />
                  <FeatureInput feature="total_bwd_bytes" label="Total Bwd Bytes" />
                  <FeatureInput feature="fwd_packet_length_avg" label="Fwd Packet Length Avg" />
                  <FeatureInput feature="bwd_packet_length_avg" label="Bwd Packet Length Avg" />
                  <FeatureInput feature="flow_bytes_s" label="Flow Bytes/s" />
                  <FeatureInput feature="flow_packets_s" label="Flow Packets/s" />
                  <FeatureInput feature="flow_iat_mean" label="Flow IAT Mean" />
                  <FeatureInput feature="flow_iat_std" label="Flow IAT Std" />
                  <FeatureInput feature="flow_iat_min" label="Flow IAT Min" />
                  <FeatureInput feature="flow_iat_max" label="Flow IAT Max" />
                  <FeatureInput feature="fwd_iat_total" label="Fwd IAT Total" />
                  <FeatureInput feature="fwd_iat_mean" label="Fwd IAT Mean" />
                  <FeatureInput feature="fwd_iat_std" label="Fwd IAT Std" />
                  <FeatureInput feature="bwd_iat_total" label="Bwd IAT Total" />
                  <FeatureInput feature="bwd_iat_mean" label="Bwd IAT Mean" />
                  <FeatureInput feature="bwd_iat_std" label="Bwd IAT Std" />
                  <FeatureInput feature="fin_flag_count" label="FIN Flag Count" />
                  <FeatureInput feature="syn_flag_count" label="SYN Flag Count" />
                  <FeatureInput feature="rst_flag_count" label="RST Flag Count" />
                  <FeatureInput feature="psh_flag_count" label="PSH Flag Count" />
                  <FeatureInput feature="ack_flag_count" label="ACK Flag Count" />
                  <FeatureInput feature="urg_flag_count" label="URG Flag Count" />
                  <FeatureInput feature="down_up_ratio" label="Down/Up Ratio" />
                  <FeatureInput feature="fwd_down_up_ratio" label="Fwd Down/Up Ratio" />
                  <FeatureInput feature="bwd_down_up_ratio" label="Bwd Down/Up Ratio" />
                </div>

                <button
                  onClick={handlePredict}
                  disabled={isPredicting || !isModelLoaded}
                  className="w-full mt-4 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPredicting ? 'Analyzing...' : 'Analyze Traffic'}
                </button>
              </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Prediction Results</h3>

                {predictionResult ? (
                  <div className="space-y-4">
                    <div
                      className={`p-4 rounded-lg border-2 ${
                        predictionResult.is_intrusion
                          ? 'border-red-500/50 bg-red-500/10'
                          : 'border-green-500/50 bg-green-500/10'
                      }`}
                    >
                      <p className="text-sm text-gray-400">Detected Type</p>
                      <p
                        className={`text-2xl font-bold ${
                          predictionResult.is_intrusion ? 'text-red-400' : 'text-green-400'
                        }`}
                      >
                        {predictionResult.attack_type || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        {predictionResult.is_intrusion ? '⚠️ Intrusion Detected!' : '✓ Benign Traffic'}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm text-gray-400">Model Predictions</p>
                      {predictionResult.knn && (
                        <div className="flex justify-between p-2 bg-gray-700/50 rounded">
                          <span className="text-gray-300">KNN</span>
                          <span className="text-white">
                            {ATTACK_TYPES[predictionResult.knn.prediction as keyof typeof ATTACK_TYPES]?.name ||
                              predictionResult.knn.prediction}
                          </span>
                          <span className="text-blue-400">{(predictionResult.knn.confidence * 100).toFixed(1)}%</span>
                        </div>
                      )}
                      {predictionResult.decision_tree && (
                        <div className="flex justify-between p-2 bg-gray-700/50 rounded">
                          <span className="text-gray-300">Decision Tree</span>
                          <span className="text-white">
                            {ATTACK_TYPES[predictionResult.decision_tree.prediction as keyof typeof ATTACK_TYPES]?.name ||
                              predictionResult.decision_tree.prediction}
                          </span>
                          <span className="text-blue-400">{(predictionResult.decision_tree.confidence * 100).toFixed(1)}%</span>
                        </div>
                      )}
                      {predictionResult.svm && (
                        <div className="flex justify-between p-2 bg-gray-700/50 rounded">
                          <span className="text-gray-300">SVM</span>
                          <span className="text-white">
                            {ATTACK_TYPES[predictionResult.svm.prediction as keyof typeof ATTACK_TYPES]?.name ||
                              predictionResult.svm.prediction}
                          </span>
                          <span className="text-blue-400">{(predictionResult.svm.confidence * 100).toFixed(1)}%</span>
                        </div>
                      )}
                      {predictionResult.ensemble && (
                        <div className="flex justify-between p-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded border border-purple-500/30">
                          <span className="text-purple-300 font-medium">Ensemble</span>
                          <span className="text-white font-medium">
                            {(predictionResult.ensemble.agreement * 100).toFixed(0)}% agreement
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>Enter features and click "Analyze Traffic" to see predictions</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Train Tab */}
        {activeTab === 'train' && (
          <div className="space-y-6">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Model Training</h3>
              
              {/* Training Mode Toggle */}
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => {
                    setTrainingMode('sample');
                    setDatasetFile(null);
                    setDatasetInfo(null);
                  }}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                    trainingMode === 'sample'
                      ? 'bg-blue-500 text-white border-2 border-blue-500'
                      : 'bg-gray-700 text-gray-300 border-2 border-transparent hover:bg-gray-600'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>📊</span>
                    Generate Sample Data
                  </span>
                </button>
                <button
                  onClick={() => {
                    setTrainingMode('import');
                    setDatasetInfo(null);
                  }}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                    trainingMode === 'import'
                      ? 'bg-green-500 text-white border-2 border-green-500'
                      : 'bg-gray-700 text-gray-300 border-2 border-transparent hover:bg-gray-600'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <span>📁</span>
                    Import Dataset (CSV)
                  </span>
                </button>
              </div>

              {/* Sample Data Mode */}
              {trainingMode === 'sample' && (
                <>
                  <p className="text-gray-400 mb-6">
                    Train the intrusion detection models using synthetic data similar to the CICIoT 2023 format.
                    This is useful for quick testing and demonstration.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="text-white font-medium mb-3">Training Options</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                          <span className="text-gray-300">Sample Size</span>
                          <span className="text-white">10,000 samples</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                          <span className="text-gray-300">Train/Test Split</span>
                          <span className="text-white">80/20</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                          <span className="text-gray-300">KNN Neighbors</span>
                          <span className="text-white">5</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                          <span className="text-gray-300">Decision Tree Max Depth</span>
                          <span className="text-white">20</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-white font-medium mb-3">Algorithms</h4>
                      <div className="space-y-2">
                        {[
                          { name: 'K-Nearest Neighbors', icon: '🔹', color: 'blue' },
                          { name: 'Decision Tree', icon: '🌳', color: 'green' },
                          { name: 'Support Vector Machine', icon: '📐', color: 'purple' },
                        ].map((algo) => (
                          <div key={algo.name} className="flex items-center gap-3 p-3 bg-gray-700/50 rounded">
                            <span className="text-xl">{algo.icon}</span>
                            <span className="text-white">{algo.name}</span>
                            <span className="ml-auto text-green-400">✓ Enabled</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Import Dataset Mode */}
              {trainingMode === 'import' && (
                <div className="space-y-6">
                  <p className="text-gray-400">
                    Upload your own CSV dataset (e.g., CICIoT 2023 from Kaggle) to train the models. The CSV should
                    contain network flow features with a 'Label' column for attack classification.
                  </p>

                  {/* File Upload */}
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                      isUploading
                        ? 'border-blue-500 bg-blue-500/10'
                        : datasetFile
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-gray-600 hover:border-blue-500 bg-gray-800/30 hover:bg-gray-700/30'
                    }`}
                  >
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="dataset-upload"
                    />
                    <label
                      htmlFor="dataset-upload"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      {isUploading ? (
                        <>
                          <svg className="w-16 h-16 text-blue-400 mb-4 animate-spin" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          <p className="text-blue-400 font-medium mb-2">Uploading...</p>
                          <p className="text-gray-400 text-sm">Please wait while we process your file</p>
                        </>
                      ) : datasetFile ? (
                        <>
                          <svg className="w-16 h-16 text-green-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-green-400 font-medium mb-2">File Ready</p>
                          <p className="text-gray-300">{datasetFile.name}</p>
                          <p className="text-gray-400 text-sm mt-1">
                            {(datasetFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              setDatasetFile(null);
                            }}
                            className="mt-3 text-sm text-gray-400 hover:text-white underline"
                          >
                            Remove file
                          </button>
                        </>
                      ) : (
                        <>
                          <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-gray-300 font-medium mb-2">Click to upload or drag and drop</p>
                          <p className="text-gray-400 text-sm">CSV files only (max 3GB)</p>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Dataset Info */}
                  {datasetInfo && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-green-400 mb-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium">Dataset Loaded</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Rows:</span>
                          <span className="text-white ml-2">{datasetInfo.rows.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Columns:</span>
                          <span className="text-white ml-2">{datasetInfo.columns}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Required Format Info */}
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h4 className="text-white font-medium mb-2">Expected CSV Format</h4>
                    <ul className="text-gray-400 text-sm space-y-1">
                      <li>• Column headers for all network flow features</li>
                      <li>• A 'Label' column with attack type integers (0-10)</li>
                      <li>• Label 0 = Benign, 1-10 = Various attack types</li>
                      <li>• No missing values (or they will be filled with 0)</li>
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleTrain}
                  disabled={isTraining || (trainingMode === 'import' && !datasetFile)}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isTraining ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      {isUploading ? 'Uploading & Training...' : 'Training...'}
                    </span>
                  ) : (
                    trainingMode === 'import'
                      ? 'Train with Imported Dataset'
                      : 'Train with Sample Data'
                  )}
                </button>
                <button
                  onClick={handleLoadModels}
                  className="py-3 px-4 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-600 transition-all"
                >
                  Load Models
                </button>
              </div>
            </div>

            {/* Upload Progress Bar */}
            {trainingMode === 'import' && uploadProgress && (
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Training Progress
                  {uploadProgress.completed && (
                    <span className="ml-2 text-green-400">✓ Complete</span>
                  )}
                </h3>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Overall Progress</span>
                    <span className="text-white font-medium">{uploadProgress.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        uploadProgress.completed
                          ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                          : 'bg-gradient-to-r from-blue-500 to-purple-600'
                      }`}
                      style={{ width: `${uploadProgress.progress}%` }}
                    />
                  </div>
                </div>

                {/* Status Messages */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-gray-700/50 rounded-lg">
                    <div className="mt-1">
                      {uploadProgress.completed ? (
                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-blue-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium capitalize">
                        {uploadProgress.stage.replace(/_/g, ' ')}
                      </p>
                      <p className="text-gray-400 text-sm">{uploadProgress.message}</p>
                    </div>
                  </div>

                  {/* Stage Indicators */}
                  <div className="grid grid-cols-7 gap-2 mt-4">
                    {['uploading', 'loading', 'preprocessing', 'training_knn', 'training_dt', 'training_svm', 'complete'].map((stage, index) => {
                      const stages = ['uploaded', 'loaded', 'preprocessed', 'knn_complete', 'dt_complete', 'svm_complete', 'complete'];
                      const currentStageIndex = stages.findIndex(s => uploadProgress.stage === s || uploadProgress.stage.includes(s.split('_')[0]));
                      const isComplete = index <= currentStageIndex || uploadProgress.completed;
                      const isCurrent = uploadProgress.stage === stage || uploadProgress.stage.includes(stage.split('_')[0]);
                      
                      return (
                        <div
                          key={stage}
                          className={`flex flex-col items-center p-2 rounded-lg text-center transition-all ${
                            isComplete
                              ? 'bg-green-500/20 border border-green-500/30'
                              : isCurrent
                              ? 'bg-blue-500/20 border border-blue-500/30'
                              : 'bg-gray-700/30 border border-gray-600/30'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              isComplete
                                ? 'bg-green-500 text-white'
                                : isCurrent
                                ? 'bg-blue-500 text-white animate-pulse'
                                : 'bg-gray-600 text-gray-400'
                            }`}
                          >
                            {isComplete ? '✓' : index + 1}
                          </div>
                          <p className="text-xs mt-1 text-gray-400 capitalize">
                            {stage.replace(/_/g, ' ')}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Timestamp */}
                  <div className="text-center text-xs text-gray-500 mt-4">
                    Last updated: {new Date(uploadProgress.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            )}

            {/* Training Results */}
            {trainingResults && (
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Training Results</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* KNN Results */}
                  {trainingResults.test_results?.knn && (
                    <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 rounded-lg p-4">
                      <h4 className="text-blue-400 font-medium mb-3">KNN (Test Set)</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Accuracy</span>
                          <span className="text-white">
                            {(trainingResults.test_results.knn.accuracy * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Precision</span>
                          <span className="text-white">
                            {(trainingResults.test_results.knn.precision * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Recall</span>
                          <span className="text-white">
                            {(trainingResults.test_results.knn.recall * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">F1 Score</span>
                          <span className="text-white">
                            {(trainingResults.test_results.knn.f1 * 100).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Decision Tree Results */}
                  {trainingResults.test_results?.decision_tree && (
                    <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/30 rounded-lg p-4">
                      <h4 className="text-green-400 font-medium mb-3">Decision Tree (Test Set)</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Accuracy</span>
                          <span className="text-white">
                            {(trainingResults.test_results.decision_tree.accuracy * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Precision</span>
                          <span className="text-white">
                            {(trainingResults.test_results.decision_tree.precision * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Recall</span>
                          <span className="text-white">
                            {(trainingResults.test_results.decision_tree.recall * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">F1 Score</span>
                          <span className="text-white">
                            {(trainingResults.test_results.decision_tree.f1 * 100).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SVM Results */}
                  {trainingResults.test_results?.svm && (
                    <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 rounded-lg p-4">
                      <h4 className="text-purple-400 font-medium mb-3">SVM (Test Set)</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Accuracy</span>
                          <span className="text-white">
                            {(trainingResults.test_results.svm.accuracy * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Precision</span>
                          <span className="text-white">
                            {(trainingResults.test_results.svm.precision * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Recall</span>
                          <span className="text-white">
                            {(trainingResults.test_results.svm.recall * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">F1 Score</span>
                          <span className="text-white">
                            {(trainingResults.test_results.svm.f1 * 100).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Models Tab */}
        {activeTab === 'models' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* KNN Model Card */}
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🔹</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">K-Nearest Neighbors</h3>
                    <p className="text-sm text-blue-400">Instance-Based Learning</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  KNN classifies samples based on the majority class of their k-nearest neighbors in feature space.
                  Uses distance weighting for more accurate predictions.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Neighbors (k)</span>
                    <span className="text-white">5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Distance Metric</span>
                    <span className="text-white">Euclidean</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Weights</span>
                    <span className="text-white">Distance</span>
                  </div>
                </div>
              </div>

              {/* Decision Tree Card */}
              <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🌳</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Decision Tree</h3>
                    <p className="text-sm text-green-400">Tree-Based Classifier</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  Decision trees split data based on feature values to create a tree structure. Each leaf node
                  represents a class prediction. Interpretable and fast.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Depth</span>
                    <span className="text-white">20</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Criterion</span>
                    <span className="text-white">Gini Impurity</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Min Samples Split</span>
                    <span className="text-white">2</span>
                  </div>
                </div>
              </div>

              {/* SVM Card */}
              <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📐</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Support Vector Machine</h3>
                    <p className="text-sm text-purple-400">Kernel-Based Classifier</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  SVM finds the optimal hyperplane that maximizes the margin between classes. Uses RBF kernel for
                  non-linear decision boundaries.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Kernel</span>
                    <span className="text-white">RBF</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">C (Regularization)</span>
                    <span className="text-white">1.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Gamma</span>
                    <span className="text-white">Scale</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ensemble Method */}
            <div className="bg-gradient-to-br from-indigo-500/20 to-pink-500/10 border border-indigo-500/30 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🎯</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Ensemble Voting</h3>
                  <p className="text-sm text-indigo-400">Majority Voting Classifier</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4">
                The final prediction uses majority voting across all three models. This ensemble approach typically
                provides more robust and accurate predictions than any single model.
              </p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span className="text-gray-300">KNN Vote</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="text-gray-300">Decision Tree Vote</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full" />
                  <span className="text-gray-300">SVM Vote</span>
                </div>
                <span className="text-gray-500">→</span>
                <span className="text-white font-medium">Majority Decision</span>
              </div>
            </div>

            {/* CICIoT 2023 Dataset Info */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">CICIoT 2023 Dataset</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-white font-medium mb-3">Dataset Overview</h4>
                  <p className="text-gray-400 text-sm">
                    The CICIoT 2023 dataset is a comprehensive network traffic dataset containing both benign and
                    malicious traffic patterns. It includes various types of cyber attacks commonly found in IoT
                    environments.
                  </p>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-3">Features</h4>
                  <ul className="text-gray-400 text-sm space-y-1">
                    <li>• 27 flow-based features</li>
                    <li>• 11 attack types + benign traffic</li>
                    <li>• Real-world IoT network traffic</li>
                    <li>• TCP/IP protocol analysis</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800/50 border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-400 text-sm">
              Network Intrusion Detection System • CICIoT 2023 Dataset
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>Python Backend</span>
              <span>•</span>
              <span>Flask API</span>
              <span>•</span>
              <span>React Frontend</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
