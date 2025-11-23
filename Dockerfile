FROM python:3.9-slim

WORKDIR /app

COPY . .

# No dependencies needed for standard library http.server, but good practice to have requirements if needed later
# RUN pip install -r requirements.txt

EXPOSE 8001

CMD ["python", "server-cors.py"]
