# Процедурная реализация

Алгоритмы написаны функциями, без пользовательских классов в реализации. Класс unittest используется только тестовым раннером.

Из корня проекта: `docker compose --profile verification run --build --rm algorithms`.
Без Docker, при наличии Python 3: `python python/main.py`; тесты из папки python: `python -m unittest discover -s tests -v`.
Общие входные данные и ожидаемые результаты: `verification/fixtures/algorithms.json`.
