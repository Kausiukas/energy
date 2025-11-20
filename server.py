import http.server
import socketserver
import json
import os
from pathlib import Path

PORT = 8001
DATA_DIR = Path(__file__).parent
PROJECTIONS_FILE = DATA_DIR / "projections.json"
EQUIPMENT_FILE = DATA_DIR / "equipment.json"
ORIGINAL_DATA_FILE = DATA_DIR / "data.json"
CONFIG_FILE = DATA_DIR / "config.json"

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/projections':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            if PROJECTIONS_FILE.exists():
                with open(PROJECTIONS_FILE, 'r') as f:
                    self.wfile.write(f.read().encode())
            else:
                self.wfile.write(b'{}')
            return

        if self.path == '/api/config':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            if CONFIG_FILE.exists():
                with open(CONFIG_FILE, 'r') as f:
                    self.wfile.write(f.read().encode())
            else:
                # Default Configuration
                default_config = {
                    "energy_price": 0.15,
                    "co2_factor": 0.4
                }
                self.wfile.write(json.dumps(default_config).encode())
            return

        if self.path == '/api/equipment':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            if EQUIPMENT_FILE.exists():
                with open(EQUIPMENT_FILE, 'r') as f:
                    self.wfile.write(f.read().encode())
            else:
                # Migration/Seeding Logic
                if ORIGINAL_DATA_FILE.exists():
                    try:
                        with open(ORIGINAL_DATA_FILE, 'r') as f:
                            original_data = json.load(f)
                        
                        present_list = []
                        potential_list = []
                        
                        import uuid
                        
                        # Pricing Data Map (Name -> {price, notes})
                        pricing_map = {
                            "High Bay (Main)": {"price": 177.00, "notes": "Actual - XPREKES (Ledvance High Bay Performance 166W)"},
                            "High Bay (Medium)": {"price": 160.00, "notes": "Estimate (Based on 166W price)"},
                            "Linear (2x58W)": {"price": 40.51, "notes": "Actual - Varle.lt (Philips CoreLine Waterproof 50W)"},
                            "Recessed (2x32W)": {"price": 281.26, "notes": "Actual - Kaina24 / Ledinis (Ledvance Linear IndiviLED 33W)"},
                            "Linear (T5 54W)": {"price": 40.51, "notes": "Actual - Varle.lt (Philips CoreLine Waterproof 25W)"},
                            "Spot (MH 70W)": {"price": 50.00, "notes": "Estimate - Market Standard (LED Track Spot 20W)"},
                            "Lenox KL31 (120kW)": {"price": 35000.00, "notes": "Estimate - Industry Std (Carrier/Trane)"},
                            "Lenox KLM (72kW)": {"price": 20000.00, "notes": "Estimate - Industry Std (Daikin/Lennox)"},
                            "Technoclima (117kW)": {"price": 32000.00, "notes": "Estimate - Industry Std (Carrier/Trane)"},
                            "Technoclima (65kW)": {"price": 18000.00, "notes": "Estimate - Industry Std (Daikin/Lennox)"}
                        }

                        for item in original_data:
                            # Create Present Item
                            present_item = {
                                "id": str(uuid.uuid4()),
                                "category": item.get("category", ""),
                                "location": item.get("location", ""),
                                "name": item.get("name", ""),
                                "qty": item.get("qty", 0),
                                "watts": item.get("current_watts", 0),
                                "hours": item.get("hours", 0),
                                "notes": ""
                            }
                            present_list.append(present_item)
                            
                            # Create Potential Item
                            original_name = item.get("name", "")
                            pricing_info = pricing_map.get(original_name, {"price": 0, "notes": "Derived from original plan"})
                            
                            potential_item = {
                                "id": str(uuid.uuid4()),
                                "category": item.get("category", ""),
                                "location": item.get("location", ""),
                                "name": "New " + original_name, 
                                "qty": item.get("qty", 0),
                                "watts": item.get("new_watts", 0),
                                "hours": item.get("hours", 0),
                                "price": pricing_info["price"],
                                "notes": pricing_info["notes"]
                            }
                            potential_list.append(potential_item)
                            
                        new_data = {
                            "present": present_list,
                            "potential": potential_list
                        }
                        
                        # Save it so next time we just read it
                        with open(EQUIPMENT_FILE, 'w') as f:
                            json.dump(new_data, f, indent=4)
                            
                        self.wfile.write(json.dumps(new_data).encode())
                        
                    except Exception as e:
                        print(f"Error migrating data: {e}")
                        self.wfile.write(b'{"present": [], "potential": []}')
                else:
                    self.wfile.write(b'{"present": [], "potential": []}')
            return
            
        return super().do_GET()

    def do_POST(self):
        if self.path == '/api/save_projections':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data)
                with open(PROJECTIONS_FILE, 'w') as f:
                    json.dump(data, f, indent=4)
                    
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"status": "success"}')
                
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(f'{{"error": "{str(e)}"}}'.encode())
            return

        if self.path == '/api/save_equipment':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data)
                with open(EQUIPMENT_FILE, 'w') as f:
                    json.dump(data, f, indent=4)
                    
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"status": "success"}')
                
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(f'{{"error": "{str(e)}"}}'.encode())
            return

        if self.path == '/api/save_config':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data)
                with open(CONFIG_FILE, 'w') as f:
                    json.dump(data, f, indent=4)
                    
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"status": "success"}')
                
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(f'{{"error": "{str(e)}"}}'.encode())
            return
            
        return super().do_POST()

if __name__ == "__main__":
    # Change to the directory where this script is located to serve files correctly
    os.chdir(DATA_DIR)
    
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        print(f"Serving at http://localhost:{PORT}")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")
            httpd.shutdown()
