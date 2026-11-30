FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py train.py ObesityDataSet_raw_and_data_sinthetic.csv ./
COPY models ./models

EXPOSE 5001
ENV PYTHONUNBUFFERED=1
CMD ["python", "app.py"]

