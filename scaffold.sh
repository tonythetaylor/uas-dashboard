#!/usr/bin/env bash

echo "Creating UAS dashboard scaffold..."

# Base directory
mkdir -p src/features/uas

# Top-level files
touch src/App.tsx
touch src/index.css

# Feature root files
touch src/features/uas/types.ts

# Mock folder
mkdir -p src/features/uas/mock
touch src/features/uas/mock/engine.ts

# Hooks folder
mkdir -p src/features/uas/hooks
touch src/features/uas/hooks/useUasStream.ts

# Components folder
mkdir -p src/features/uas/components
touch src/features/uas/components/DashboardShell.tsx
touch src/features/uas/components/StatCard.tsx
touch src/features/uas/components/MapPanel.tsx
touch src/features/uas/components/FiltersBar.tsx
touch src/features/uas/components/DetectionsList.tsx
touch src/features/uas/components/DetectionRow.tsx
touch src/features/uas/components/AlertsList.tsx
touch src/features/uas/components/AlertRow.tsx
touch src/features/uas/components/SelectedPanel.tsx

# Pages folder
mkdir -p src/features/uas/pages
touch src/features/uas/pages/UasDashboardPage.tsx

echo "Scaffold created successfully."
