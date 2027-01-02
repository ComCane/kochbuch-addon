FROM python:3.13-alpine
RUN apk add --no-cache ffmpeg
RUN pip install --no-cache-dir yt-dlp kptncook==0.0.44
COPY server.py index.html app.html start.html shim.js /app/
COPY fonts /app/fonts
COPY trennung /app/trennung
CMD ["python3", "-u", "/app/server.py"]
