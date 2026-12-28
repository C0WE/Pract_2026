import unittest
from decimal import Decimal
from algorithms.search import search
from algorithms.sorting import merge_sort
from algorithms.cart_total import cart_total
from algorithms.availability import available


class AlgorithmsTest(unittest.TestCase):
    def test_stable_sort_and_original_unchanged(self):
        items = [{'id': 1, 'price': '9'}, {'id': 2, 'price': '2'}, {'id': 3, 'price': '2'}]
        self.assertEqual([2, 3, 1], [p['id'] for p in merge_sort(items)])
        self.assertEqual(1, items[0]['id'])

    def test_empty(self):
        self.assertEqual([], merge_sort([]))
        self.assertEqual(Decimal('0.00'), cart_total([]))

    def test_rounding_and_discount_boundary(self):
        self.assertEqual(Decimal('0.05'), cart_total([{'price': '0.05', 'quantity': 1}], '0.05', '0.1'))
        self.assertEqual(Decimal('0.30'), cart_total([{'price': '0.1', 'quantity': 3}]))

    def test_invalid_quantity(self):
        with self.assertRaises(ValueError):
            cart_total([{'price': '10', 'quantity': -1}])

    def test_reserved_stock(self):
        self.assertTrue(available(10, 8, 2))
        self.assertFalse(available(10, 8, 3))
        self.assertFalse(available(10, 0, 0))

    def test_inactive_and_combined_filters(self):
        items = [{'name': 'Echo', 'brand': 'A', 'price': '10', 'categoryId': 1, 'brandId': 1, 'active': True},
                 {'name': 'Echo', 'brand': 'A', 'price': '10', 'categoryId': 1, 'brandId': 1, 'active': False}]
        self.assertEqual(1, len(search(items, 'ECHO', 1, 1, '10', '10')))
        with self.assertRaises(ValueError):
            search(items, minimum=20, maximum=10)
