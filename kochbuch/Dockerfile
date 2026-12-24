FROM python:3.13-alpine
RUN pip install --no-cache-dir yt-dlp kptncook==0.0.44
COPY server.py index.html shim.js /app/
CMD ["python3", "-u", "/app/server.py"]
