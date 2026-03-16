import torch
import torch.nn as nn

class DQNAgent(nn.Module):
    """
    3-layer fully connected neural network for binary phishing classification.
    Layers: Linear(input_dim→128) → ReLU → Linear(128→64) → ReLU → Linear(64→output_dim)
    """
    def __init__(self, input_dim=16, output_dim=2):
        super(DQNAgent, self).__init__()
        self.fc1 = nn.Linear(input_dim, 128)
        self.relu1 = nn.ReLU()
        self.fc2 = nn.Linear(128, 64)
        self.relu2 = nn.ReLU()
        self.fc3 = nn.Linear(64, output_dim)
        
    def forward(self, x):
        out = self.fc1(x)
        out = self.relu1(out)
        out = self.fc2(out)
        out = self.relu2(out)
        out = self.fc3(out)
        return out
