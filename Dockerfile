FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/
COPY run.py .
COPY assets/ ./assets/

EXPOSE 8000

ENV PYTHONUNBUFFERED=1

CMD ["python", "run.py"]
