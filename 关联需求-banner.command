#!/bin/zsh
set -eu

banner_dir="${0:A:h}/关联需求/banner"
exec python3 - "$banner_dir" <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import subprocess
import sys


handler = partial(SimpleHTTPRequestHandler, directory=sys.argv[1])
host, port = "127.0.0.1", 8090
url = f"http://{host}:{port}/"

try:
    server = ThreadingHTTPServer((host, port), handler)
except OSError as error:
    sys.exit(f"无法启动 Banner 原型（{url}）：{error.strerror}")

with server:
    print(f"Banner 原型已启动：{url}（按 Ctrl+C 停止）", flush=True)
    subprocess.run(["open", url], check=False)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
