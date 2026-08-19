# Project Evaluation System

**A comprehensive framework to evaluate and rank your GitHub projects by maturity, value, and readiness.**

---

## 🎯 What Problem Does This Solve?

You have multiple GitHub repositories, but:
- ❓ Which projects are actually valuable?
- ❓ Where should you invest your time?
- ❓ What's production-ready vs. just a stub?
- ❓ Which projects should you archive?

**This system gives you objective, data-driven answers.**

---

## 📦 What's Included

| File | Purpose |
|------|---------|
| `PROJECT_EVALUATION_FRAMEWORK.md` | Detailed scoring methodology (6 categories, 100 points) |
| `evaluate_projects.py` | Automated evaluation script (Python 3) |
| `EVALUATION_GUIDE.md` | Quick start guide and usage examples |
| `evaluate_all_repos.sh` | Bash script to evaluate all your repos at once |
| `workspace_evaluation.md` | Example report (energy dashboard project) |

---

## 🚀 Quick Start

### Option 1: Evaluate Single Project

```bash
python3 evaluate_projects.py --repo /path/to/your/project
```

### Option 2: Evaluate All Your Repos

```bash
# One command to evaluate your entire portfolio
./evaluate_all_repos.sh
```

**What it does**:
1. Clones all your GitHub repos
2. Evaluates each one
3. Generates individual reports
4. Creates portfolio summary report

**Output**: `evaluation_reports/PORTFOLIO_REPORT.md`

---

## 📊 How It Works

### Scoring System (0-100 points)

Projects are scored across 6 categories:

1. **Code Maturity** (20 pts) - Quality, completeness, structure
2. **Documentation** (20 pts) - README, guides, API docs
3. **Deployment** (20 pts) - Docker, CI/CD, automation
4. **Business Value** (20 pts) - Strategic importance, utility
5. **Technical Health** (10 pts) - Dependencies, security, tests
6. **Maintenance** (10 pts) - Recent activity, ongoing development

### Rating Scale

| Score | Rating | Meaning |
|-------|--------|---------|
| 81-100 | 🔵 **Production** | Mature, deployable, strategic asset |
| 61-80 | 🟢 **Functional** | Working and valuable |
| 41-60 | 🟠 **Work in Progress** | Functional but incomplete |
| 21-40 | 🟡 **Experimental** | Early development, not usable |
| 0-20 | ⚪ **Stub** | Placeholder or early concept |

---

## 📈 Example Output

### Individual Project Report

```
# Project: energy

Overall Score: 55/100  
Rating: 🟠 Work in Progress

Category Scores:
- Code Maturity: 12/20
- Documentation Quality: 17/20
- Deployment Readiness: 9/20
- Business Value: 10/20
- Technical Health: 4/10
- Maintenance Status: 3/10

Strengths:
✅ Comprehensive README
✅ Containerization configured
✅ Deployment automation present

Recommendations:
1. Add test suite
2. Set up GitHub Actions for CI/CD
3. Update dependencies
```

### Portfolio Report

```
Portfolio Evaluation Report

Total Projects: 10
Average Score: 45.2/100

Distribution:
🔵 Production: 1 (10%)
🟢 Functional: 2 (20%)
🟠 Work in Progress: 4 (40%)
🟡 Experimental: 2 (20%)
⚪ Stub: 1 (10%)

Top 3 Strategic Assets:
1. energy - 75/100 (Functional)
2. shorts_cutter - 68/100 (Functional)
3. digital_bees_hive - 52/100 (Work in Progress)

Quick Wins:
- Projects near next tier - small improvements, big impact

Sunset Candidates:
- Low-value, inactive projects to archive
```

---

## 🎯 Use Cases

### 1. Portfolio Audit
Understand what you have and its value
- Run evaluation on all repos
- Identify strategic assets
- Find quick wins and sunset candidates

### 2. Project Triage
Decide where to invest time
- High priority (61-100): Continue development
- Medium priority (41-60): Focus on recommendations
- Low priority (0-40): Archive or revive

### 3. Progress Tracking
Measure improvement over time
- Evaluate monthly
- Track score trends
- Validate improvements

### 4. Team Communication
Justify resource allocation
- Share portfolio report with stakeholders
- Use scores to prioritize work
- Document project health

---

## 🔧 Customization

The framework is fully customizable:

### Adjust Scoring Weights
Edit `evaluate_projects.py` to change point allocations

### Add Custom Checks
Add project-specific criteria to match your needs

### Integrate with Tools
- Export to Notion/Airtable
- Create web dashboard
- Set up GitHub Actions for automation

See `EVALUATION_GUIDE.md` for details.

---

## 📚 Documentation

- **Framework Details**: `PROJECT_EVALUATION_FRAMEWORK.md`
- **Usage Guide**: `EVALUATION_GUIDE.md`
- **Script Source**: `evaluate_projects.py`

---

## 🚦 Next Steps

1. **Week 1**: Run initial portfolio evaluation
   ```bash
   ./evaluate_all_repos.sh
   ```

2. **Week 2**: Focus on quick wins
   - Implement top 2 recommendations per project
   - Re-evaluate to track progress

3. **Week 3**: Strategic decisions
   - Invest in top 3 strategic assets
   - Archive projects scoring <20
   - Update project roadmaps

4. **Ongoing**: Monthly reviews
   - Track score trends
   - Adjust resource allocation
   - Celebrate improvements

---

## 💡 Pro Tips

1. **Be Objective** - Honest scoring works best
2. **Start Simple** - Run once, understand the output
3. **Focus Resources** - You can't improve everything
4. **Track Progress** - Keep historical reports
5. **Share Results** - Transparency helps alignment

---

## 📞 Questions?

- **How does scoring work?** → Read `PROJECT_EVALUATION_FRAMEWORK.md`
- **How do I use it?** → Read `EVALUATION_GUIDE.md`
- **Can I customize it?** → Yes! Edit `evaluate_projects.py`
- **Does it work with private repos?** → Yes, if you have access

---

## 🎓 Example: Your Current Portfolio

Based on preliminary analysis:

```
Your 10 repositories:
1. energy (current) - Litexpo Energy Dashboard
2. digital_bees_hive - Recent project
3. shorts_cutter - Video processing tool
4. robots.txt - SEO tool
5. invoice_processor - Business automation
6. System-Reference - Documentation
7. capstone_project_demo1 - 7-agent system
8. cloud - Cloud deployment
9. langsmith_bridge - LangSmith integration
10. ekopolimeras - E-commerce site
```

**Run evaluation to find out**:
- Which 3 are most valuable?
- Where should you focus next?
- What can you archive?

```bash
./evaluate_all_repos.sh
```

---

**Built on 2026-08-19 for Antanas Valčiukas**  
**Purpose: Bring clarity to your project portfolio**
