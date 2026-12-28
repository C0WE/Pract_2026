import json
from pathlib import Path
from algorithms.search import search
from algorithms.sorting import merge_sort
from algorithms.cart_total import cart_total
from algorithms.availability import available


def evaluate(data):
    return {
        'searchIds': [p['id'] for p in search(data['products'], query='echo', minimum='10')],
        'sortedIds': [p['id'] for p in merge_sort(data['products'])],
        'total': str(cart_total(data['lines'])),
        'discountedTotal': str(cart_total(data['lines'], threshold='50', rate='0.1')),
        'availability': [available(**case) for case in data['stock']],
    }


if __name__ == '__main__':
    root = Path('/verification')
    if not root.exists():
        root = Path(__file__).resolve().parents[1] / 'verification'
    data = json.loads((root / 'fixtures/algorithms.json').read_text(encoding='utf-8'))
    result = evaluate(data)
    assert result == data['expected'], (result, data['expected'])
    target = root / 'comparison-results'
    target.mkdir(exist_ok=True)
    (target / 'python.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False, indent=2))
