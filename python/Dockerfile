FROM python:3.13-alpine
WORKDIR /app
COPY . .
CMD ["sh","-c","python -m unittest discover -s tests -v && python main.py"]
