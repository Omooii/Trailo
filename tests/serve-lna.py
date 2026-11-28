#!/usr/bin/env python3
"""Static server for Trailo E2E tests (http://127.0.0.1:8123/).

Same as `python3 -m http.server 8123`, plus the Local Network Access
opt-in headers Chrome 141+ requires before a public page (about:blank,
the CDP test target) may navigate to a loopback server:
  Access-Control-Allow-Local-Network: true
  Access-Control-Allow-Private-Network: true   (older name)
and an OPTIONS preflight answer. Without these, Chrome blocks the
navigation with ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS.
No other behaviour differs from http.server.
"""
import functools
import http.server
import socketserver
import sys

PORT = 8123
DIRECTORY = "/home/hatch/workspace/decalabs/trailo"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Local-Network", "true")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler) as httpd:
        print("serving %s on 127.0.0.1:%d" % (DIRECTORY, PORT), flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            sys.exit(0)
