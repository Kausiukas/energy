#!/usr/bin/env python3
"""
Project Evaluation Script
Automated scoring system for GitHub repositories based on PROJECT_EVALUATION_FRAMEWORK.md
"""

import json
import os
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple

class ProjectEvaluator:
    """Evaluates GitHub repositories based on multiple criteria"""
    
    def __init__(self, repo_path: str):
        self.repo_path = Path(repo_path)
        self.score = {
            "code_maturity": 0,
            "documentation": 0,
            "deployment": 0,
            "business_value": 0,
            "technical_health": 0,
            "maintenance": 0
        }
        self.details = {
            "strengths": [],
            "weaknesses": [],
            "recommendations": []
        }
        
    def evaluate(self) -> Dict:
        """Run all evaluations and return comprehensive report"""
        print(f"📊 Evaluating: {self.repo_path}")
        
        self.evaluate_code_maturity()
        self.evaluate_documentation()
        self.evaluate_deployment()
        self.evaluate_business_value()
        self.evaluate_technical_health()
        self.evaluate_maintenance()
        
        total_score = sum(self.score.values())
        rating = self.get_rating(total_score)
        
        return {
            "repo_path": str(self.repo_path),
            "repo_name": self.repo_path.name,
            "total_score": total_score,
            "rating": rating,
            "category_scores": self.score,
            "strengths": self.details["strengths"],
            "weaknesses": self.details["weaknesses"],
            "recommendations": self.details["recommendations"],
            "evaluated_at": datetime.now().isoformat()
        }
    
    def evaluate_code_maturity(self):
        """Score: 0-20 points"""
        score = 0
        
        # Project structure exists
        if self.has_project_structure():
            score += 2
            self.details["strengths"].append("Well-organized project structure")
        else:
            self.details["weaknesses"].append("No clear project structure")
        
        # Dependencies defined
        if self.has_dependencies():
            score += 2
            self.details["strengths"].append("Dependencies properly defined")
        else:
            self.details["weaknesses"].append("Missing dependency management")
            self.details["recommendations"].append("Add package.json/requirements.txt/go.mod")
        
        # Core functionality (estimate by file count and code)
        file_count = self.count_code_files()
        if file_count > 20:
            score += 4
        elif file_count > 10:
            score += 3
        elif file_count > 5:
            score += 2
        elif file_count > 0:
            score += 1
        else:
            self.details["weaknesses"].append("Minimal code present")
        
        # Error handling (check for try/catch, error classes)
        if self.has_error_handling():
            score += 3
        else:
            self.details["recommendations"].append("Implement error handling")
        
        # Code patterns/conventions
        if self.has_linter_config():
            score += 3
            self.details["strengths"].append("Linting configured")
        
        # Tests exist
        if self.has_tests():
            score += 3
            self.details["strengths"].append("Tests present")
        else:
            self.details["weaknesses"].append("No tests found")
            self.details["recommendations"].append("Add test suite")
        
        # Build system
        if self.has_build_config():
            score += 3
            self.details["strengths"].append("Build system configured")
        
        self.score["code_maturity"] = min(score, 20)
    
    def evaluate_documentation(self):
        """Score: 0-20 points"""
        score = 0
        
        # README exists
        readme = self.get_readme()
        if readme:
            score += 2
            
            # Description clear (README > 200 chars)
            if len(readme) > 200:
                score += 2
                self.details["strengths"].append("Comprehensive README")
            else:
                self.details["weaknesses"].append("README too brief")
            
            # Installation instructions
            if any(keyword in readme.lower() for keyword in ["install", "setup", "getting started"]):
                score += 3
            else:
                self.details["recommendations"].append("Add installation instructions to README")
            
            # Usage examples
            if any(keyword in readme.lower() for keyword in ["usage", "example", "how to"]):
                score += 3
            else:
                self.details["recommendations"].append("Add usage examples")
            
            # API documentation
            if any(keyword in readme.lower() for keyword in ["api", "endpoint", "function reference"]):
                score += 3
            
            # Architecture docs
            if self.has_architecture_docs():
                score += 3
                self.details["strengths"].append("Architecture documented")
            
            # Troubleshooting
            if "troubleshoot" in readme.lower() or "faq" in readme.lower():
                score += 2
        else:
            self.details["weaknesses"].append("No README found")
            self.details["recommendations"].append("Create comprehensive README.md")
        
        # Inline comments (sample check)
        if self.has_code_comments():
            score += 2
        
        self.score["documentation"] = min(score, 20)
    
    def evaluate_deployment(self):
        """Score: 0-20 points"""
        score = 0
        
        # Docker/containerization
        if self.has_docker():
            score += 4
            self.details["strengths"].append("Containerization configured")
        else:
            self.details["recommendations"].append("Add Docker support for easier deployment")
        
        # Environment variables
        if self.has_env_config():
            score += 2
        else:
            self.details["recommendations"].append("Add .env.example for configuration")
        
        # Deployment scripts
        if self.has_deployment_scripts():
            score += 3
            self.details["strengths"].append("Deployment automation present")
        else:
            self.details["weaknesses"].append("No deployment scripts")
        
        # CI/CD
        if self.has_ci_cd():
            score += 4
            self.details["strengths"].append("CI/CD pipeline configured")
        else:
            self.details["recommendations"].append("Set up GitHub Actions for CI/CD")
        
        # Production environment indicators
        if self.has_production_config():
            score += 3
            self.details["strengths"].append("Production configuration exists")
        
        # Monitoring/logging
        if self.has_monitoring():
            score += 2
        
        # Health checks
        if self.has_health_checks():
            score += 2
        
        self.score["deployment"] = min(score, 20)
    
    def evaluate_business_value(self):
        """Score: 0-20 points - Requires manual input or heuristics"""
        score = 0
        
        # Heuristic: Active recent development suggests value
        commits_last_month = self.count_recent_commits(30)
        if commits_last_month > 5:
            score += 4
            self.details["strengths"].append("High development activity")
        elif commits_last_month > 0:
            score += 2
        
        # Heuristic: Well-documented projects are more valuable
        if self.score.get("documentation", 0) > 15:
            score += 3
        
        # Heuristic: Production-ready deployment = higher value
        if self.score.get("deployment", 0) > 15:
            score += 4
        
        # Heuristic: Size and complexity
        file_count = self.count_code_files()
        if file_count > 50:
            score += 3
        elif file_count > 20:
            score += 2
        
        # Has configuration files (suggests real use)
        if self.has_env_config() or self.has_config_files():
            score += 2
        
        # Has data files (suggests active use)
        if self.has_data_files():
            score += 2
            self.details["strengths"].append("Contains data/configuration")
        
        self.score["business_value"] = min(score, 20)
    
    def evaluate_technical_health(self):
        """Score: 0-10 points"""
        score = 0
        
        # Dependencies current (check package.json, requirements.txt dates)
        if self.dependencies_are_current():
            score += 2
        else:
            self.details["recommendations"].append("Update dependencies")
        
        # No critical vulnerabilities (check for security files)
        if not self.has_known_vulnerabilities():
            score += 2
        
        # Test coverage
        if self.has_tests():
            score += 2
        
        # Linting
        if self.has_linter_config():
            score += 2
        
        # Security best practices
        if self.has_security_config():
            score += 2
        else:
            self.details["recommendations"].append("Add security.md and security scanning")
        
        self.score["technical_health"] = min(score, 10)
    
    def evaluate_maintenance(self):
        """Score: 0-10 points"""
        score = 0
        
        last_commit = self.get_last_commit_date()
        if last_commit:
            days_ago = (datetime.now() - last_commit).days
            
            if days_ago < 30:
                score += 3
                self.details["strengths"].append("Recently active (commits within 30 days)")
            elif days_ago < 90:
                score += 2
                self.details["strengths"].append("Occasionally active")
            elif days_ago < 180:
                score += 1
            else:
                self.details["weaknesses"].append(f"No commits in {days_ago} days")
                self.details["recommendations"].append("Archive or revive this project")
        
        # Has roadmap/plans
        if self.has_roadmap():
            score += 3
            self.details["strengths"].append("Roadmap/planning present")
        
        # Active issue/project management
        if self.has_active_issues():
            score += 2
        
        # Recent releases/tags
        if self.has_recent_release():
            score += 2
        
        self.score["maintenance"] = min(score, 10)
    
    # Helper methods
    
    def has_project_structure(self) -> bool:
        """Check for organized folder structure"""
        common_dirs = ["src", "lib", "app", "backend", "frontend", "components", "tests"]
        return any((self.repo_path / d).exists() for d in common_dirs)
    
    def has_dependencies(self) -> bool:
        """Check for dependency files"""
        dep_files = ["package.json", "requirements.txt", "go.mod", "Cargo.toml", "pom.xml", "build.gradle"]
        return any((self.repo_path / f).exists() for f in dep_files)
    
    def count_code_files(self) -> int:
        """Count source code files"""
        extensions = [".js", ".jsx", ".ts", ".tsx", ".py", ".go", ".java", ".rb", ".php"]
        count = 0
        try:
            for ext in extensions:
                count += len(list(self.repo_path.rglob(f"*{ext}")))
        except:
            pass
        return count
    
    def has_error_handling(self) -> bool:
        """Check for error handling patterns"""
        patterns = ["try", "catch", "except", "Error", "throw"]
        try:
            for file in self.repo_path.rglob("*.js"):
                content = file.read_text(errors='ignore')
                if any(pattern in content for pattern in patterns):
                    return True
            for file in self.repo_path.rglob("*.py"):
                content = file.read_text(errors='ignore')
                if any(pattern in content for pattern in patterns):
                    return True
        except:
            pass
        return False
    
    def has_linter_config(self) -> bool:
        """Check for linting configuration"""
        configs = [".eslintrc", ".eslintrc.json", ".pylintrc", "pyproject.toml", ".prettierrc"]
        return any((self.repo_path / f).exists() for f in configs)
    
    def has_tests(self) -> bool:
        """Check for test files"""
        test_patterns = ["*test*", "*spec*", "tests/", "test/", "__tests__/"]
        try:
            for pattern in test_patterns:
                if list(self.repo_path.rglob(pattern)):
                    return True
        except:
            pass
        return False
    
    def has_build_config(self) -> bool:
        """Check for build configuration"""
        configs = ["webpack.config.js", "vite.config.js", "tsconfig.json", "Makefile", "build.gradle"]
        return any((self.repo_path / f).exists() for f in configs)
    
    def get_readme(self) -> Optional[str]:
        """Get README content"""
        readme_files = ["README.md", "README.txt", "README"]
        for filename in readme_files:
            readme_path = self.repo_path / filename
            if readme_path.exists():
                try:
                    return readme_path.read_text(errors='ignore')
                except:
                    return ""
        return None
    
    def has_architecture_docs(self) -> bool:
        """Check for architecture documentation"""
        docs_dir = self.repo_path / "docs"
        if not docs_dir.exists():
            return False
        arch_files = ["architecture.md", "design.md", "ARCHITECTURE.md"]
        return any((docs_dir / f).exists() for f in arch_files)
    
    def has_code_comments(self) -> bool:
        """Sample check for inline comments"""
        try:
            for file in list(self.repo_path.rglob("*.js"))[:5]:  # Check first 5 JS files
                content = file.read_text(errors='ignore')
                if "//" in content or "/*" in content:
                    return True
            for file in list(self.repo_path.rglob("*.py"))[:5]:
                content = file.read_text(errors='ignore')
                if "#" in content and len([l for l in content.split("\n") if l.strip().startswith("#")]) > 5:
                    return True
        except:
            pass
        return False
    
    def has_docker(self) -> bool:
        """Check for Docker configuration"""
        return (self.repo_path / "Dockerfile").exists() or (self.repo_path / "docker-compose.yml").exists()
    
    def has_env_config(self) -> bool:
        """Check for environment configuration"""
        return (self.repo_path / ".env.example").exists() or (self.repo_path / ".env.template").exists()
    
    def has_deployment_scripts(self) -> bool:
        """Check for deployment automation"""
        patterns = ["deploy", "deployment"]
        try:
            for pattern in patterns:
                if list(self.repo_path.rglob(f"*{pattern}*")):
                    return True
        except:
            pass
        return False
    
    def has_ci_cd(self) -> bool:
        """Check for CI/CD configuration"""
        ci_paths = [".github/workflows", ".gitlab-ci.yml", ".circleci", "Jenkinsfile"]
        return any((self.repo_path / p).exists() for p in ci_paths)
    
    def has_production_config(self) -> bool:
        """Check for production configuration"""
        prod_files = [".env.production", "prod.config.js", "docker-compose.prod.yml"]
        return any((self.repo_path / f).exists() for f in prod_files)
    
    def has_monitoring(self) -> bool:
        """Check for monitoring setup"""
        return (self.repo_path / "prometheus.yml").exists() or "sentry" in str(self.repo_path)
    
    def has_health_checks(self) -> bool:
        """Check for health check endpoints"""
        try:
            for file in self.repo_path.rglob("*.js"):
                content = file.read_text(errors='ignore')
                if "/health" in content or "healthcheck" in content.lower():
                    return True
            for file in self.repo_path.rglob("*.py"):
                content = file.read_text(errors='ignore')
                if "/health" in content or "healthcheck" in content.lower():
                    return True
        except:
            pass
        return False
    
    def count_recent_commits(self, days: int) -> int:
        """Count commits in last N days"""
        try:
            result = subprocess.run(
                ["git", "-C", str(self.repo_path), "rev-list", "--count", f"--since={days} days ago", "HEAD"],
                capture_output=True, text=True, timeout=5
            )
            return int(result.stdout.strip()) if result.returncode == 0 else 0
        except:
            return 0
    
    def has_config_files(self) -> bool:
        """Check for configuration files"""
        return (self.repo_path / "config.json").exists() or (self.repo_path / "config.yaml").exists()
    
    def has_data_files(self) -> bool:
        """Check for data files"""
        data_extensions = [".json", ".csv", ".yaml", ".yml"]
        try:
            for ext in data_extensions:
                if list(self.repo_path.rglob(f"*{ext}"))[:5]:  # At least 5 data files
                    return True
        except:
            pass
        return False
    
    def dependencies_are_current(self) -> bool:
        """Check if dependency files are recent"""
        dep_files = ["package.json", "requirements.txt"]
        try:
            for f in dep_files:
                dep_file = self.repo_path / f
                if dep_file.exists():
                    mtime = datetime.fromtimestamp(dep_file.stat().st_mtime)
                    if (datetime.now() - mtime).days < 180:
                        return True
        except:
            pass
        return False
    
    def has_known_vulnerabilities(self) -> bool:
        """Check for known vulnerabilities (placeholder)"""
        # Would integrate with npm audit, safety, etc.
        return False
    
    def has_security_config(self) -> bool:
        """Check for security configuration"""
        return (self.repo_path / "SECURITY.md").exists()
    
    def get_last_commit_date(self) -> Optional[datetime]:
        """Get date of last commit"""
        try:
            result = subprocess.run(
                ["git", "-C", str(self.repo_path), "log", "-1", "--format=%ci"],
                capture_output=True, text=True, timeout=5
            )
            if result.returncode == 0:
                date_str = result.stdout.strip().split()[0]
                return datetime.strptime(date_str, "%Y-%m-%d")
        except:
            pass
        return None
    
    def has_roadmap(self) -> bool:
        """Check for roadmap/planning"""
        roadmap_files = ["ROADMAP.md", "TODO.md", "docs/roadmap.md", "docs/feature_roadmap.md"]
        return any((self.repo_path / f).exists() for f in roadmap_files)
    
    def has_active_issues(self) -> bool:
        """Check for issue tracking (GitHub)"""
        return (self.repo_path / ".github" / "ISSUE_TEMPLATE").exists()
    
    def has_recent_release(self) -> bool:
        """Check for recent git tags"""
        try:
            result = subprocess.run(
                ["git", "-C", str(self.repo_path), "describe", "--tags", "--abbrev=0"],
                capture_output=True, text=True, timeout=5
            )
            if result.returncode == 0:
                # Check if tag is recent
                tag_date_result = subprocess.run(
                    ["git", "-C", str(self.repo_path), "log", "-1", "--format=%ci", result.stdout.strip()],
                    capture_output=True, text=True, timeout=5
                )
                if tag_date_result.returncode == 0:
                    date_str = tag_date_result.stdout.strip().split()[0]
                    tag_date = datetime.strptime(date_str, "%Y-%m-%d")
                    return (datetime.now() - tag_date).days < 180
        except:
            pass
        return False
    
    @staticmethod
    def get_rating(score: int) -> Tuple[str, str]:
        """Convert score to rating"""
        if score >= 81:
            return ("🔵", "Production")
        elif score >= 61:
            return ("🟢", "Functional")
        elif score >= 41:
            return ("🟠", "Work in Progress")
        elif score >= 21:
            return ("🟡", "Experimental")
        else:
            return ("⚪", "Stub")


def generate_report(result: Dict) -> str:
    """Generate markdown report for a project"""
    emoji, rating = result["rating"]
    
    report = f"""# Project: {result['repo_name']}

**Overall Score**: {result['total_score']}/100  
**Rating**: {emoji} {rating}  
**Evaluated**: {result['evaluated_at']}

## Category Scores
- **Code Maturity**: {result['category_scores']['code_maturity']}/20
- **Documentation Quality**: {result['category_scores']['documentation']}/20
- **Deployment Readiness**: {result['category_scores']['deployment']}/20
- **Business Value**: {result['category_scores']['business_value']}/20
- **Technical Health**: {result['category_scores']['technical_health']}/10
- **Maintenance Status**: {result['category_scores']['maintenance']}/10

## Strengths
"""
    for strength in result['strengths']:
        report += f"- ✅ {strength}\n"
    
    report += "\n## Weaknesses\n"
    for weakness in result['weaknesses']:
        report += f"- ⚠️ {weakness}\n"
    
    report += "\n## Recommendations\n"
    for i, rec in enumerate(result['recommendations'], 1):
        report += f"{i}. {rec}\n"
    
    return report


def generate_portfolio_report(results: List[Dict]) -> str:
    """Generate portfolio summary report"""
    total_projects = len(results)
    avg_score = sum(r['total_score'] for r in results) / total_projects if total_projects > 0 else 0
    
    # Distribution
    distribution = {"Production": 0, "Functional": 0, "Work in Progress": 0, "Experimental": 0, "Stub": 0}
    for result in results:
        _, rating = result['rating']
        distribution[rating] += 1
    
    # Sort by score
    sorted_results = sorted(results, key=lambda x: x['total_score'], reverse=True)
    
    report = f"""# Portfolio Evaluation Report

**Total Projects**: {total_projects}  
**Average Score**: {avg_score:.1f}/100  
**Evaluated**: {datetime.now().strftime('%Y-%m-%d %H:%M')}

---

## Portfolio Distribution

| Rating | Count | Percentage |
|--------|-------|------------|
| 🔵 Production (81-100) | {distribution['Production']} | {distribution['Production']/total_projects*100:.1f}% |
| 🟢 Functional (61-80) | {distribution['Functional']} | {distribution['Functional']/total_projects*100:.1f}% |
| 🟠 Work in Progress (41-60) | {distribution['Work in Progress']} | {distribution['Work in Progress']/total_projects*100:.1f}% |
| 🟡 Experimental (21-40) | {distribution['Experimental']} | {distribution['Experimental']/total_projects*100:.1f}% |
| ⚪ Stub (0-20) | {distribution['Stub']} | {distribution['Stub']/total_projects*100:.1f}% |

---

## Top 3 Strategic Assets

"""
    
    for i, result in enumerate(sorted_results[:3], 1):
        emoji, rating = result['rating']
        report += f"### {i}. {result['repo_name']} {emoji}\n"
        report += f"**Score**: {result['total_score']}/100 ({rating})  \n"
        report += f"**Strengths**: {', '.join(result['strengths'][:3])}  \n\n"
    
    report += "---\n\n## Quick Wins\n\n"
    report += "*Projects close to next rating tier - small improvements, big impact:*\n\n"
    
    # Find projects near tier boundaries
    quick_wins = [r for r in results if r['total_score'] % 20 >= 15 and r['total_score'] < 80]
    for result in sorted(quick_wins, key=lambda x: x['total_score'], reverse=True)[:3]:
        emoji, rating = result['rating']
        next_tier_score = ((result['total_score'] // 20) + 1) * 20 + 1
        gap = next_tier_score - result['total_score']
        report += f"- **{result['repo_name']}**: {result['total_score']}/100 (only {gap} points to next tier)\n"
    
    report += "\n---\n\n## Sunset Candidates\n\n"
    report += "*Low-value, inactive projects - consider archiving:*\n\n"
    
    sunset = [r for r in results if r['total_score'] < 30]
    for result in sorted(sunset, key=lambda x: x['total_score'])[:3]:
        emoji, rating = result['rating']
        report += f"- **{result['repo_name']}** {emoji}: {result['total_score']}/100\n"
    
    report += "\n---\n\n## Investment Recommendations\n\n"
    report += "### Priority 1: High-Value Active Projects\n"
    high_value = [r for r in results if r['total_score'] >= 60]
    for result in sorted(high_value, key=lambda x: x['total_score'], reverse=True):
        report += f"- **{result['repo_name']}**: Continue development, maintain momentum\n"
    
    report += "\n### Priority 2: Quick Wins\n"
    for result in quick_wins[:3]:
        report += f"- **{result['repo_name']}**: Focus on: {', '.join(result['recommendations'][:2])}\n"
    
    report += "\n### Priority 3: Archive or Revive\n"
    for result in sunset[:3]:
        report += f"- **{result['repo_name']}**: Decide: Archive or allocate resources to revive\n"
    
    return report


def main():
    """Main execution"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Evaluate GitHub repository projects")
    parser.add_argument("--repo", help="Single repository path to evaluate")
    parser.add_argument("--repos", nargs="+", help="Multiple repository paths")
    parser.add_argument("--portfolio-report", action="store_true", help="Generate portfolio summary")
    parser.add_argument("--output", help="Output directory for reports", default=".")
    
    args = parser.parse_args()
    
    results = []
    
    # Evaluate single repo
    if args.repo:
        evaluator = ProjectEvaluator(args.repo)
        result = evaluator.evaluate()
        results.append(result)
        
        # Generate and save report
        report = generate_report(result)
        output_file = f"{args.output}/{result['repo_name']}_evaluation.md"
        with open(output_file, "w") as f:
            f.write(report)
        print(f"✅ Report saved: {output_file}")
        print(f"\n{report}")
    
    # Evaluate multiple repos
    elif args.repos:
        for repo_path in args.repos:
            try:
                evaluator = ProjectEvaluator(repo_path)
                result = evaluator.evaluate()
                results.append(result)
                print(f"✅ Evaluated: {result['repo_name']} - {result['total_score']}/100")
            except Exception as e:
                print(f"❌ Error evaluating {repo_path}: {e}")
        
        # Generate portfolio report
        if args.portfolio_report and results:
            portfolio_report = generate_portfolio_report(results)
            output_file = f"{args.output}/PORTFOLIO_REPORT.md"
            with open(output_file, "w") as f:
                f.write(portfolio_report)
            print(f"\n📊 Portfolio report saved: {output_file}")
            print(f"\n{portfolio_report}")
    
    else:
        print("❌ Please specify --repo or --repos")
        sys.exit(1)


if __name__ == "__main__":
    main()
