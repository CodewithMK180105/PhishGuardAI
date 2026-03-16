import pandas as pd
import numpy as np
import time
import json
import joblib
import torch
import torch.nn as nn
import torch.optim as optim
from sklearn.model_selection import StratifiedKFold
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score, precision_score, recall_score, f1_score, precision_recall_curve, auc
import tldextract
from urllib.parse import urlparse
import re
import os

from feature_extraction import extract_features
from model import DQNAgent

def load_data(csv_path):
    print("Loading data...")
    # Read CSV, forcing only use of first 4 cols to avoid trailing commas issues
    df = pd.read_csv(csv_path, usecols=['url', 'result'], low_memory=False)
    
    # Filter rows with NaNs in necessary columns
    df = df.dropna(subset=['url', 'result'])
    
    # Force result to numeric (0 or 1), turn bad rows into NaN, then drop them
    df['result'] = pd.to_numeric(df['result'], errors='coerce')
    df = df.dropna(subset=['result'])
    
    print(f"Loaded {len(df)} rows.")
    return df

def extract_all_features_batch(urls):
    print("Extracting features...")
    features_list = []
    
    start_time = time.time()
    for i, url in enumerate(urls):
        try:
            feats = extract_features(url)
            features_list.append(feats)
        except Exception as e:
            # Fallback for any highly malformed URL
            print(f"Error extracting features for {url}: {e}")
            features_list.append({k: 0 for k in json.load(open('selected_features.json'))['selected_features']})
            
        if (i+1) % 10000 == 0:
            print(f"Processed {i+1} URLs in {time.time() - start_time:.2f}s")
            
    print(f"Finished extracting features in {time.time() - start_time:.2f}s")
    return pd.DataFrame(features_list)

def train_and_evaluate():
    # 1. Load Data
    df = load_data('test_dataset.csv')
    
    # Random sub-sample for faster dev turnover if needed, but let's train on all
    X_raw = df['url'].tolist()
    
    # Force purely binary 0/1 labels. Some datasets use anomalous integers.
    y = np.where(df['result'].astype(int).values > 0, 1, 0)
    
    # 2. Extract Features
    X_df = extract_all_features_batch(X_raw)
    
    with open('selected_features.json', 'r') as f:
        selected_cols = json.load(f)['selected_features']
    
    # Ensure correct column order
    X_df = X_df[selected_cols]
    
    # 3. Preprocessing (StandardScaler mandatory for DQN, good practice overall)
    print("Preprocessing data...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_df)
    
    # Save Scaler
    joblib.dump(scaler, 'scaler.pkl')
    print("Scaler saved to scaler.pkl")
    
    # 4. Retrain Random Forest Baseline
    print("Training Random Forest baseline on 16 features...")
    # Using specific hyperparameters requested
    rf_clf = RandomForestClassifier(
        n_estimators=200, 
        max_depth=10, 
        class_weight="balanced", 
        random_state=42,
        n_jobs=-1 # Use all cores
    )
    
    # Stratified K-Fold for robust evaluation before final fit
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    roc_aucs, precisions, recalls, f1s, pr_aucs = [], [], [], [], []
    
    print("Performing 5-Fold Cross Validation...")
    for fold, (train_idx, val_idx) in enumerate(skf.split(X_scaled, y)):
        X_train, X_val = X_scaled[train_idx], X_scaled[val_idx]
        y_train, y_val = y[train_idx], y[val_idx]
        
        rf_clf.fit(X_train, y_train)
        
        # Predictions
        y_pred = rf_clf.predict(X_val)
        y_pred_proba = rf_clf.predict_proba(X_val)
        
        # Ensure we only use the positive class probabilities if it exists
        if y_pred_proba.shape[1] > 1:
            y_pred_proba_pos = y_pred_proba[:, 1]
        else:
            y_pred_proba_pos = y_pred_proba[:, 0]
        
        # Metrics
        try:
            roc_aucs.append(roc_auc_score(y_val, y_pred_proba_pos))
        except ValueError:
             # Fallback if the batch only contains one class
            roc_aucs.append(0.5)
            
        precisions.append(precision_score(y_val, y_pred, zero_division=0, average='weighted'))
        recalls.append(recall_score(y_val, y_pred, zero_division=0, average='weighted'))
        f1s.append(f1_score(y_val, y_pred, average='weighted'))
        
        # PR-AUC
        try:
            precision, recall, _ = precision_recall_curve(y_val, y_pred_proba_pos)
            pr_aucs.append(auc(recall, precision))
        except ValueError:
            pr_aucs.append(0.5)

    print(f"CV Results (Mean):")
    print(f"ROC AUC: {np.mean(roc_aucs):.4f}")
    print(f"Precision: {np.mean(precisions):.4f}")
    print(f"Recall: {np.mean(recalls):.4f}")
    print(f"F1-Score: {np.mean(f1s):.4f}")
    print(f"PR-AUC: {np.mean(pr_aucs):.4f}")
    
    # Final Fit on all data
    print("Fitting model on full dataset...")
    rf_clf.fit(X_scaled, y)
    
    # 5. Signal Analysis (Pareto Procedure)
    print("\nFeature Importances (Random Forest):")
    importances = rf_clf.feature_importances_
    
    # Sort features by importance
    feat_imps = sorted(zip(selected_cols, importances), key=lambda x: x[1], reverse=True)
    
    # Pareto 80%
    sorted_cols, sorted_imps = zip(*feat_imps)
    cumsum_imps = np.cumsum(sorted_imps)
    pareto_idx = np.searchsorted(cumsum_imps, 0.80) + 1
    
    for i, (col, imp) in enumerate(feat_imps):
        mark = " *[Pareto 80%]*" if i < pareto_idx else ""
        print(f"{col}: {imp:.4f}{mark}")
        
    print(f"\nTop {pareto_idx} features provide 80% of information according to Random Forest.")

    # 6. Serialization
    print("Saving RF Model...")
    joblib.dump(rf_clf, 'rf_model.pkl') # Save using joblib
    
    # 7. DQN Alignment
    print("Initializing state-size aligned DQN...")
    input_dim = len(selected_cols)
    dqn_model = DQNAgent(input_dim=input_dim)
    
    # Simple supervised warm-up for DQN weights using CE loss
    print("Warming up DQN weights (Supervised Phase)...")
    criterion = nn.CrossEntropyLoss(weight=torch.tensor([1.0, 1.0])) # Can adjust class weights
    optimizer = optim.Adam(dqn_model.parameters(), lr=0.001)
    
    X_tensor = torch.FloatTensor(X_scaled)
    y_tensor = torch.LongTensor(y)
    
    batch_size = 64
    epochs = 2
    for epoch in range(epochs):
        permutation = torch.randperm(X_tensor.size()[0])
        epoch_loss = 0
        for i in range(0, X_tensor.size()[0], batch_size):
            indices = permutation[i:i+batch_size]
            batch_x, batch_y = X_tensor[indices], y_tensor[indices]
            
            optimizer.zero_grad()
            outputs = dqn_model(batch_x)
            loss = criterion(outputs, batch_y)
            loss.backward()
            optimizer.step()
            
            epoch_loss += loss.item()
        print(f"DQN Supervised Epoch {epoch+1}/{epochs}, Loss: {epoch_loss/len(X_tensor):.6f}")

    print("Saving PyTorch DQN weights...")
    torch.save(dqn_model.state_dict(), 'prediction_agent.pth')
    
    print("\n--- Training Pipeline Complete ---")

if __name__ == "__main__":
    train_and_evaluate()
