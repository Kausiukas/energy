#!/bin/bash
# Evaluate all GitHub repositories for user Kausiukas
# This script clones all repos, evaluates them, and generates a portfolio report

set -e

REPOS=(
    "digital_bees_hive"
    "shorts_cutter"
    "robots.txt"
    "invoice_processor"
    "energy"
    "System-Reference"
    "capstone_project_demo1"
    "cloud"
    "langsmith_bridge"
    "ekopolimeras"
)

GITHUB_USER="Kausiukas"
TEMP_DIR="./temp_repos"
REPORTS_DIR="./evaluation_reports"

echo "🚀 Starting portfolio evaluation..."
echo "📂 Creating temporary directory: $TEMP_DIR"
mkdir -p "$TEMP_DIR"
mkdir -p "$REPORTS_DIR"

# Array to hold repo paths
REPO_PATHS=()

# Clone or update repos
for repo in "${REPOS[@]}"; do
    echo ""
    echo "📦 Processing: $repo"
    
    REPO_PATH="$TEMP_DIR/$repo"
    
    if [ -d "$REPO_PATH" ]; then
        echo "   Repo exists, pulling latest..."
        cd "$REPO_PATH"
        git pull origin main 2>/dev/null || git pull origin master 2>/dev/null || echo "   Could not pull"
        cd - > /dev/null
    else
        echo "   Cloning repository..."
        git clone "https://github.com/$GITHUB_USER/$repo.git" "$REPO_PATH" 2>/dev/null || {
            echo "   ⚠️  Could not clone $repo (might be private or deleted)"
            continue
        }
    fi
    
    REPO_PATHS+=("$REPO_PATH")
done

echo ""
echo "🔍 Evaluating ${#REPO_PATHS[@]} repositories..."
echo ""

# Run evaluation
python3 evaluate_projects.py \
    --repos "${REPO_PATHS[@]}" \
    --portfolio-report \
    --output "$REPORTS_DIR"

echo ""
echo "✅ Evaluation complete!"
echo "📊 Reports saved in: $REPORTS_DIR"
echo ""
echo "📄 Key reports:"
echo "   - PORTFOLIO_REPORT.md - Overall portfolio analysis"
for repo in "${REPOS[@]}"; do
    if [ -f "$REPORTS_DIR/${repo}_evaluation.md" ]; then
        echo "   - ${repo}_evaluation.md"
    fi
done

echo ""
echo "🎯 Next steps:"
echo "   1. Review PORTFOLIO_REPORT.md for strategic insights"
echo "   2. Check individual project reports"
echo "   3. Focus on 'Quick Wins' section"
echo "   4. Decide on 'Sunset Candidates'"
echo ""
