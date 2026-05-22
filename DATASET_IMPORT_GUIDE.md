# Dataset Import Guide

## Importing Your Own Dataset

The Network Intrusion Detection System supports importing custom CSV datasets for training. This guide explains how to prepare and import your dataset.

## Supported Formats

### CICIoT 2023 Dataset Format
The system is optimized for the CICIoT 2023 dataset format from Kaggle, which includes:

**Required Columns:**
- Network flow features (27 features)
- `Label` column with attack type integers (0-10)

**Label Values:**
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

### Alternative Label Column Names
If your dataset uses a different column name for labels, the system will automatically detect:
- `label`
- `Class`
- `class`
- `Attack`
- `attack`
- `Type`
- `type`

## CSV File Requirements

### Structure
```csv
flow_duration,total_fwd_packets,total_fwd_bytes,...,Label
5000,50,25000,...,0
10,100,6000,...,2
...
```

### Requirements
1. **File Format**: CSV (Comma-Separated Values)
2. **File Size**: Maximum 3GB
3. **Headers**: First row must contain column names
4. **Label Column**: Must contain integer values (0-10)
5. **No Missing Values**: Empty cells will be filled with 0

### Feature Columns
The system expects these network flow features:

| Feature | Description |
|---------|-------------|
| flow_duration | Duration of the flow in microseconds |
| total_fwd_packets | Total number of forward packets |
| total_fwd_bytes | Total number of forward bytes |
| total_bwd_packets | Total number of backward packets |
| total_bwd_bytes | Total number of backward bytes |
| fwd_packet_length_avg | Average forward packet length |
| bwd_packet_length_avg | Average backward packet length |
| flow_bytes_s | Flow bytes per second |
| flow_packets_s | Flow packets per second |
| flow_iat_mean | Mean inter-arrival time of flow |
| flow_iat_std | Standard deviation of flow inter-arrival time |
| flow_iat_min | Minimum inter-arrival time of flow |
| flow_iat_max | Maximum inter-arrival time of flow |
| fwd_iat_total | Total forward inter-arrival time |
| fwd_iat_mean | Mean forward inter-arrival time |
| fwd_iat_std | Standard deviation of forward inter-arrival time |
| bwd_iat_total | Total backward inter-arrival time |
| bwd_iat_mean | Mean backward inter-arrival time |
| bwd_iat_std | Standard deviation of backward inter-arrival time |
| fin_flag_count | Number of FIN flags |
| syn_flag_count | Number of SYN flags |
| rst_flag_count | Number of RST flags |
| psh_flag_count | Number of PSH flags |
| ack_flag_count | Number of ACK flags |
| urg_flag_count | Number of URG flags |
| down_up_ratio | Down/Up ratio |
| fwd_down_up_ratio | Forward down/up ratio |
| bwd_down_up_ratio | Backward down/up ratio |

## How to Import

### Step 1: Prepare Your Dataset
1. Download your dataset (e.g., CICIoT 2023 from Kaggle)
2. Ensure it's in CSV format
3. Verify the Label column exists
4. Check for missing values

### Step 2: Upload and Train
1. Start the Python API server:
   ```bash
   python api_server.py
   ```

2. Open the web interface (http://localhost:5173)

3. Navigate to the "Train Models" tab

4. Click "Import Dataset (CSV)"

5. Click the upload area and select your CSV file

6. Click "Train with Imported Dataset"

7. Wait for training to complete

### Step 3: Verify Training
After training, you should see:
- Dataset info (rows and columns)
- Training metrics for each model
- Test set evaluation results

## Troubleshooting

### "Failed to load dataset"
- Check that the file is a valid CSV
- Ensure the Label column exists
- Verify there are no encoding issues

### "No file selected"
- Make sure you clicked the upload area
- Verify the file is a CSV file
- Check file size (max 500MB)

### "CSV file is empty"
- Verify the file contains data
- Check that the file wasn't corrupted during download

### "Parser Error"
- Ensure proper CSV formatting
- Check for special characters in column names
- Verify no merged cells in the original data

## Example: CICIoT 2023 Dataset

### Download from Kaggle
1. Go to https://www.kaggle.com/datasets
2. Search for "CICIoT 2023"
3. Download the dataset
4. Extract the CSV file

### Prepare the Dataset
```python
import pandas as pd

# Load the dataset
df = pd.read_csv('CICIoT2023.csv')

# Check columns
print(df.columns)

# Check label distribution
print(df['Label'].value_counts())

# Save cleaned version
df.to_csv('ciciot_2023_clean.csv', index=False)
```

### Upload and Train
1. Upload `ciciot_2023_clean.csv` through the web interface
2. Click "Train with Imported Dataset"
3. Wait for training to complete

## API Usage

You can also use the API directly:

```bash
# Upload and train
curl -X POST http://localhost:5000/api/train-from-file \
  -F "dataset=@path/to/your/dataset.csv"
```

## Performance Tips

1. **Large Datasets**: For datasets >100,000 rows, training may take several minutes
2. **Memory**: Ensure you have sufficient RAM (minimum 4GB recommended)
3. **CPU**: Training uses all available CPU cores
4. **Sample Size**: For quick testing, consider using a subset of your data

## Custom Datasets

If you're using a custom dataset with different features:

1. Ensure your features are numeric
2. Map your attack types to integers 0-10
3. The system will automatically scale features
4. Missing values will be filled with 0

## Support

For issues with dataset import:
1. Check the console logs for error messages
2. Verify CSV format matches requirements
3. Try with a smaller sample first
4. Contact support with error details
