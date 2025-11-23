#!/usr/bin/env python3
"""
Litexpo Energy Dashboard - Backend Server with CORS Support
Customized for: blog.ekopolimeras.shop → 72.61.139.58
"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
import os
from urllib.parse import urlparse, parse_qs

# Configuration
PORT = 8001
EQUIPMENT_FILE = 'equipment.json'
CONFIG_FILE = 'config.json'
PROJECTIONS_FILE = 'projections.json'
ORIGINAL_DATA_FILE = 'data.json'

# CORS Configuration - WordPress domain
# CORS Configuration
ALLOWED_ORIGIN = '*'  # Allow all for now to ensure connectivity

class CustomHandler(SimpleHTTPRequestHandler):
    
    def end_headers(self):
        """Add CORS headers to all responses"""
        # Allow WordPress site to access API
        self.send_header('Access-Control-Allow-Origin', ALLOWED_ORIGIN)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Max-Age', '86400')  # 24 hours
        super().end_headers()
    
    def do_OPTIONS(self):
        """Handle preflight CORS requests"""
        self.send_response(200)
        self.end_headers()
    
    def do_GET(self):
        """Handle GET requests"""
        parsed_path = urlparse(self.path)
        
        # API: Get equipment data
        if parsed_path.path == '/api/equipment':
            self.handle_get_equipment()
        
        # API: Get configuration
        elif parsed_path.path == '/api/config':
            self.handle_get_config()
        
        # API: Get projections
        elif parsed_path.path == '/api/projections':
            self.handle_get_projections()
        
        # Serve static files
        else:
            # Debug logging
            print(f"Request: {parsed_path.path}, CWD: {os.getcwd()}, Exists: {os.path.exists('dashboard.html')}", flush=True)

            # Serve dashboard.html for root path
            if parsed_path.path == '/' or parsed_path.path == '/index.html':
                if os.path.exists('dashboard.html'):
                    self.send_response(200)
                    self.send_header('Content-type', 'text/html')
                    self.end_headers()
                    with open('dashboard.html', 'rb') as f:
                        self.wfile.write(f.read())
                    return
            
            super().do_GET()
    
    def do_POST(self):
        """Handle POST requests"""
        parsed_path = urlparse(self.path)
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8'))
        except json.JSONDecodeError:
            self.send_error(400, 'Invalid JSON')
            return
        
        # API: Save equipment data
        if parsed_path.path == '/api/save_equipment':
            self.handle_save_equipment(data)
        
        # API: Save configuration
        elif parsed_path.path == '/api/save_config':
            self.handle_save_config(data)
        
        # API: Save projections
        elif parsed_path.path == '/api/save_projections':
            self.handle_save_projections(data)

        # API: Login
        elif parsed_path.path == '/api/login':
            self.handle_login(data)
        
        else:
            self.send_error(404, 'Endpoint not found')
    
    def handle_get_equipment(self):
        """Get equipment data with migration from old format"""
        if not os.path.exists(EQUIPMENT_FILE) and os.path.exists(ORIGINAL_DATA_FILE):
            # Migrate from old format
            with open(ORIGINAL_DATA_FILE, 'r', encoding='utf-8') as f:
                old_data = json.load(f)
            
            # Pricing map based on equipment research
            pricing_map = {
                'New High Bay': 180,
                'New Tube': 35,
                'New Spotlight': 50,
                'High Bay': 180,
                'Tube': 35,
                'Spotlight': 50
            }
            
            new_equipment = {'present': [], 'potential': []}
            
            for item in old_data:
                present_item = {
                    'id': item.get('id', ''),
                    'category': item.get('category', 'Lighting'),
                    'location': item.get('location', ''),
                    'name': item.get('name', ''),
                    'qty': item.get('qty', 0),
                    'watts': item.get('current_watts', 0),
                    'hours': item.get('hours', 2500),
                    'notes': item.get('notes', '')
                }
                
                potential_item = {
                    'id': item.get('id', '') + '_pot',
                    'category': item.get('category', 'Lighting'),
                    'location': item.get('location', ''),
                    'name': item.get('name', ''),
                    'qty': item.get('qty', 0),
                    'watts': item.get('new_watts', 0),
                    'hours': item.get('hours', 2500),
                    'price': pricing_map.get(item.get('name', ''), 0),
                    'notes': item.get('notes', '')
                }
                
                new_equipment['present'].append(present_item)
                new_equipment['potential'].append(potential_item)
            
            # Save migrated data
            with open(EQUIPMENT_FILE, 'w', encoding='utf-8') as f:
                json.dump(new_equipment, f, indent=2, ensure_ascii=False)
        
        # Read and return equipment data
        if os.path.exists(EQUIPMENT_FILE):
            with open(EQUIPMENT_FILE, 'r', encoding='utf-8') as f:
                equipment_data = json.load(f)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(equipment_data, ensure_ascii=False).encode('utf-8'))
        else:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'present': [], 'potential': []}).encode('utf-8'))
    
    def handle_save_equipment(self, data):
        """Save equipment data"""
        with open(EQUIPMENT_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({'success': True}).encode('utf-8'))
    
    def handle_get_config(self):
        """Get configuration"""
        if os.path.exists(CONFIG_FILE):
            with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
                config_data = json.load(f)
        else:
            # Default configuration
            config_data = {
                'energy_price': 0.15,
                'co2_factor': 0.141  # Lithuania default
            }
            # Save default config
            with open(CONFIG_FILE, 'w', encoding='utf-8') as f:
                json.dump(config_data, f, indent=2)
        
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(config_data, ensure_ascii=False).encode('utf-8'))

    def handle_save_config(self, data):
        """Save configuration"""
        with open(CONFIG_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({'success': True}).encode('utf-8'))

    def handle_get_projections(self):
        """Get projections"""
        if os.path.exists(PROJECTIONS_FILE):
            with open(PROJECTIONS_FILE, 'r', encoding='utf-8') as f:
                proj_data = json.load(f)
        else:
            proj_data = {}
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(proj_data, ensure_ascii=False).encode('utf-8'))

    def handle_save_projections(self, data):
        """Save projections"""
        with open(PROJECTIONS_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({'success': True}).encode('utf-8'))

    def handle_login(self, data):
        """Handle login request"""
        username = data.get('username')
        password = data.get('password')

        # Hardcoded credentials for Plan B
        if username == 'Litexpo' and password == 'YoungEnergyEurope2025':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            # Return a simple token (in a real app, use JWT)
            self.wfile.write(json.dumps({'token': 'valid-session-token', 'status': 'success'}).encode('utf-8'))
        else:
            self.send_response(401)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'error', 'message': 'Invalid credentials'}).encode('utf-8'))

def run_server():
    """Start the HTTP server"""
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, CustomHandler)
    
    print(f"""
╔═══════════════════════════════════════════════════════════════╗
║     Litexpo Energy Dashboard - Backend Server                ║
╠═══════════════════════════════════════════════════════════════╣
║  Status: Running                                              ║
║  Port: {PORT}                                                    ║
║  CORS Enabled for: {ALLOWED_ORIGIN}                 ║
║                                                               ║
║  API Endpoints:                                               ║
║    GET  /api/equipment                                        ║
║    POST /api/save_equipment                                   ║
║    GET  /api/config                                           ║
║    POST /api/save_config                                      ║
║    GET  /api/projections                                      ║
║    POST /api/save_projections                                 ║
║                                                               ║
║  Access from:                                                 ║
║    Local: http://localhost:{PORT}                               ║
║    VPS: http://72.61.139.58:{PORT}                              ║
║    Public: https://energy.ekopolimeras.shop (with nginx)      ║
╚═══════════════════════════════════════════════════════════════╝
    """)
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        httpd.shutdown()


if __name__ == '__main__':
    run_server()
