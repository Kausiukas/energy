# Project Evaluation System - Quick Start Guide

**Created**: 2026-08-19  
**Purpose**: Evaluate and rank your GitHub projects by maturity, value, and readiness

---

## 📦 What You Got

Three powerful tools to assess your project portfolio:

1. **`PROJECT_EVALUATION_FRAMEWORK.md`** - Comprehensive scoring methodology
2. **`evaluate_projects.py`** - Automated evaluation script
3. **This guide** - How to use it all

---

## 🚀 Quick Start

### Evaluate a Single Project

```bash
# Evaluate current repository
python3 evaluate_projects.py --repo /workspace

# Evaluate specific project
python3 evaluate_projects.py --repo /path/to/your/project
```

**Output**: 
- Console summary with score and rating
- Markdown report: `{project_name}_evaluation.md`

---

### Evaluate Your Entire Portfolio

```bash
# Clone all your repos first (or specify paths)
python3 evaluate_projects.py \
  --repos ~/projects/energy ~/projects/shorts_cutter ~/projects/digital_bees_hive \
  --portfolio-report \
  --output ./reports
```

**Output**:
- Individual reports for each project
- `PORTFOLIO_REPORT.md` - Portfolio-wide analysis with rankings

---

## 📊 Understanding Scores

### Rating Scale

| Score | Rating | Emoji | Meaning |
|-------|--------|-------|---------|
| 81-100 | **Production** | 🔵 | Mature, deployable, strategic asset |
| 61-80 | **Functional** | 🟢 | Working and valuable |
| 41-60 | **Work in Progress** | 🟠 | Functional but incomplete |
| 21-40 | **Experimental** | 🟡 | Early development, not usable |
| 0-20 | **Stub** | ⚪ | Placeholder or early concept |

### Scoring Categories

| Category | Max Points | What It Measures |
|----------|-----------|------------------|
| **Code Maturity** | 20 | Quality, completeness, structure |
| **Documentation** | 20 | README, guides, API docs |
| **Deployment** | 20 | Docker, CI/CD, automation |
| **Business Value** | 20 | Strategic importance, utility |
| **Technical Health** | 10 | Dependencies, security, tests |
| **Maintenance** | 10 | Recent activity, ongoing development |

---

## 📋 Example Output

### Individual Project Report

```markdown
# Project: energy

**Overall Score**: 55/100  
**Rating**: 🟠 Work in Progress

## Category Scores
- Code Maturity: 12/20
- Documentation Quality: 17/20
- Deployment Readiness: 9/20
- Business Value: 10/20
- Technical Health: 4/10
- Maintenance Status: 3/10

## Strengths
- ✅ Comprehensive README
- ✅ Containerization configured
- ✅ Deployment automation present

## Weaknesses
- ⚠️ No tests found
- ⚠️ Missing CI/CD pipeline

## Recommendations
1. Add test suite
2. Set up GitHub Actions for CI/CD
3. Update dependencies
```

### Portfolio Report

```markdown
# Portfolio Evaluation Report

**Total Projects**: 10  
**Average Score**: 45.2/100

## Portfolio Distribution
- 🔵 Production: 1 (10%)
- 🟢 Functional: 2 (20%)
- 🟠 Work in Progress: 4 (40%)
- 🟡 Experimental: 2 (20%)
- ⚪ Stub: 1 (10%)

## Top 3 Strategic Assets
1. energy - 75/100 (Functional)
2. shorts_cutter - 68/100 (Functional)
3. digital_bees_hive - 52/100 (Work in Progress)

## Investment Recommendations
[Detailed recommendations by priority...]
```

---

## 🎯 Use Cases

### 1. Portfolio Audit
**Goal**: Understand what you have and its value

```bash
# Evaluate all projects
python3 evaluate_projects.py --repos ~/projects/* --portfolio-report
```

**Action**: Use portfolio report to identify:
- Strategic assets (focus here)
- Quick wins (low effort, high impact)
- Sunset candidates (archive or delete)

---

### 2. Project Triage
**Goal**: Decide where to invest time

**High Priority** (61-100 points):
- Already valuable
- Continue development
- Maintain momentum

**Medium Priority** (41-60 points):
- Working but incomplete
- Focus on top recommendations
- Quick wins possible

**Low Priority** (0-40 points):
- Stub or experimental
- Archive or allocate resources to revive
- Don't let them drain focus

---

### 3. Before/After Progress Tracking
**Goal**: Measure improvement over time

```bash
# Initial evaluation
python3 evaluate_projects.py --repo ~/project > evaluation_2026_08.md

# After improvements
python3 evaluate_projects.py --repo ~/project > evaluation_2026_12.md

# Compare scores
diff evaluation_2026_08.md evaluation_2026_12.md
```

---

### 4. Team Communication
**Goal**: Justify resource allocation

**Share reports with**:
- Stakeholders (portfolio report)
- Team members (individual reports)
- Investors (top 3 strategic assets)

**Reports answer**:
- "Why focus on project X?"
- "Is project Y production-ready?"
- "Which projects should we sunset?"

---

## 🔧 Customization

### Adjust Scoring Weights

Edit `evaluate_projects.py` to change point allocations:

```python
# Example: Increase documentation importance
self.score["documentation"] = min(score, 30)  # Was 20

# Example: Reduce maintenance importance
self.score["maintenance"] = min(score, 5)  # Was 10
```

### Add Custom Checks

Add project-specific criteria:

```python
def has_custom_feature(self) -> bool:
    """Check for your specific requirement"""
    # Your logic here
    return True

# In evaluation method:
if self.has_custom_feature():
    score += 5
    self.details["strengths"].append("Custom feature present")
```

---

## 🤖 Automation Ideas

### GitHub Action (Scheduled Evaluation)

```yaml
# .github/workflows/evaluate.yml
name: Monthly Project Evaluation
on:
  schedule:
    - cron: '0 0 1 * *'  # 1st of every month
jobs:
  evaluate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: python3 evaluate_projects.py --repo . --output reports
      - uses: actions/upload-artifact@v3
        with:
          name: evaluation-report
          path: reports/*.md
```

### Notion Integration

Export to Notion database:

```python
# Add to evaluate_projects.py
def export_to_notion(results):
    import notion_client
    notion = notion_client.Client(auth=os.environ["NOTION_TOKEN"])
    # Create database rows from results
```

### Dashboard Visualization

Create web dashboard:

```bash
# Generate JSON output
python3 evaluate_projects.py --repos ~/projects/* --format json > portfolio.json

# Build React dashboard
# Display charts: score distribution, trends, comparisons
```

---

## 📈 Next Steps

### Week 1: Initial Audit
1. ✅ Run portfolio evaluation
2. ✅ Review portfolio report
3. ✅ Identify top 3 strategic assets
4. ✅ Identify sunset candidates

### Week 2: Quick Wins
1. Focus on projects 5-10 points below next tier
2. Implement top 2 recommendations per project
3. Re-evaluate to track progress

### Week 3: Strategic Focus
1. Invest in top 3 strategic assets
2. Archive projects scoring <20 points
3. Document decisions in portfolio report

### Ongoing: Monthly Reviews
1. Run evaluation first Monday of month
2. Track score trends
3. Adjust resource allocation
4. Update roadmaps

---

## 💡 Pro Tips

1. **Be Honest**: Scoring works best when objective
2. **Iterate**: First scores are baseline, improve them
3. **Focus**: Can't improve everything - prioritize
4. **Document**: Keep evaluation reports as historical record
5. **Share**: Transparency helps team alignment

---

## 🐛 Troubleshooting

### "Could not evaluate repo"
- Check path is correct
- Ensure git repo initialized
- Verify Python 3.6+ installed

### "No commits found"
- Repo might be in detached HEAD state
- Try: `git checkout main` first

### "Permission denied"
- Script needs read access to repo
- Check file permissions

---

## 📞 Support

For issues or improvements:
1. Check framework documentation: `PROJECT_EVALUATION_FRAMEWORK.md`
2. Review script source: `evaluate_projects.py`
3. Update scoring criteria to fit your needs

---

**Built with ❤️ for better project management**
