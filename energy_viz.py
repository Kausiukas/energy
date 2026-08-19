import json
from textual.app import App, ComposeResult
from textual.containers import Container, Vertical, Horizontal
from textual.widgets import Header, Footer, DataTable, Static, Button, Label
from textual.screen import Screen

class Dashboard(Container):
    def compose(self) -> ComposeResult:
        yield Label("Energy Consumption Overview", id="dashboard-title")
        yield Horizontal(
            Vertical(
                Label("Current Annual Consumption", classes="stat-label"),
                Label("0 kWh", id="total-current-kwh", classes="stat-value"),
                classes="stat-box"
            ),
            Vertical(
                Label("Projected Annual Consumption", classes="stat-label"),
                Label("0 kWh", id="total-new-kwh", classes="stat-value"),
                classes="stat-box"
            ),
            Vertical(
                Label("Potential Annual Savings", classes="stat-label"),
                Label("0 €", id="total-savings-eur", classes="stat-value-green"),
                classes="stat-box"
            ),
            classes="stats-container"
        )
        yield Label("Consumption by Category (kWh)", classes="section-title")
        yield Horizontal(
            Vertical(
                Label("Lighting", classes="chart-label"),
                Static(id="chart-lighting-current", classes="bar-current"),
                Static(id="chart-lighting-new", classes="bar-new"),
                classes="chart-group"
            ),
            Vertical(
                Label("HVAC", classes="chart-label"),
                Static(id="chart-hvac-current", classes="bar-current"),
                Static(id="chart-hvac-new", classes="bar-new"),
                classes="chart-group"
            ),
            classes="charts-container"
        )

class EnergyVizApp(App):
    CSS = """
    Screen {
        align: center middle;
    }
    
    #dashboard-title {
        text-align: center;
        text-style: bold;
        margin-bottom: 1;
    }

    .stats-container {
        height: auto;
        margin-bottom: 2;
        align: center middle;
    }

    .stat-box {
        width: 30%;
        height: auto;
        border: solid $primary;
        align: center middle;
        padding: 1;
        margin: 1;
    }

    .stat-label {
        color: $text-muted;
    }

    .stat-value {
        text-style: bold;
        color: $text;
        text-align: center;
    }

    .stat-value-green {
        text-style: bold;
        color: $success;
        text-align: center;
    }

    .section-title {
        margin-top: 1;
        margin-bottom: 1;
        text-style: bold;
    }

    .charts-container {
        height: 15;
        margin-bottom: 2;
    }

    .chart-group {
        width: 45%;
        height: 100%;
        border: round $secondary;
        padding: 1;
    }

    .bar-current {
        background: $error;
        color: auto;
        height: 3;
        margin-bottom: 1;
    }

    .bar-new {
        background: $success;
        color: auto;
        height: 3;
    }
    
    DataTable {
        height: 1fr;
        border: solid $accent;
    }
    """

    def compose(self) -> ComposeResult:
        yield Header()
        yield Dashboard()
        yield DataTable()
        yield Footer()

    def on_mount(self) -> None:
        self.load_data()

    def load_data(self) -> None:
        try:
            with open("data.json", "r") as f:
                data = json.load(f)
        except FileNotFoundError:
            return

        table = self.query_one(DataTable)
        table.add_columns("Category", "Location", "Equipment", "Qty", "Current kWh", "New kWh", "Savings €")

        total_current_kwh = 0
        total_new_kwh = 0
        
        lighting_current = 0
        lighting_new = 0
        hvac_current = 0
        hvac_new = 0

        for item in data:
            qty = item["qty"]
            hours = item["hours"]
            
            # Calculate annual kWh
            current_kwh = (qty * item["current_watts"] * hours) / 1000
            new_kwh = (qty * item["new_watts"] * hours) / 1000
            savings_eur = (current_kwh - new_kwh) * 0.15

            # Totals
            total_current_kwh += current_kwh
            total_new_kwh += new_kwh

            if item["category"] == "Lighting":
                lighting_current += current_kwh
                lighting_new += new_kwh
            elif item["category"] == "HVAC":
                hvac_current += current_kwh
                hvac_new += new_kwh

            table.add_row(
                item["category"],
                item["location"],
                item["name"],
                str(qty),
                f"{current_kwh:,.0f}",
                f"{new_kwh:,.0f}",
                f"{savings_eur:,.2f} €"
            )

        # Update Stats
        self.query_one("#total-current-kwh", Label).update(f"{total_current_kwh:,.0f} kWh")
        self.query_one("#total-new-kwh", Label).update(f"{total_new_kwh:,.0f} kWh")
        self.query_one("#total-savings-eur", Label).update(f"{(total_current_kwh - total_new_kwh) * 0.15:,.2f} €")

        # Update Charts (Simple Width based on max value)
        max_val = max(lighting_current, hvac_current) if max(lighting_current, hvac_current) > 0 else 1
        
        def get_width(val):
            return f"{int((val / max_val) * 100)}%"

        l_curr_bar = self.query_one("#chart-lighting-current", Static)
        l_curr_bar.styles.width = get_width(lighting_current)
        l_curr_bar.update(f"Current: {lighting_current:,.0f}")

        l_new_bar = self.query_one("#chart-lighting-new", Static)
        l_new_bar.styles.width = get_width(lighting_new)
        l_new_bar.update(f"New: {lighting_new:,.0f}")

        h_curr_bar = self.query_one("#chart-hvac-current", Static)
        h_curr_bar.styles.width = get_width(hvac_current)
        h_curr_bar.update(f"Current: {hvac_current:,.0f}")

        h_new_bar = self.query_one("#chart-hvac-new", Static)
        h_new_bar.styles.width = get_width(hvac_new)
        h_new_bar.update(f"New: {hvac_new:,.0f}")

if __name__ == "__main__":
    app = EnergyVizApp()
    app.run()
