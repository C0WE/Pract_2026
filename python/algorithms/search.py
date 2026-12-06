from decimal import Decimal


def search(products, query='', category=None, brand=None, minimum=None, maximum=None):
    if minimum is not None and maximum is not None and Decimal(str(minimum)) > Decimal(str(maximum)):
        raise ValueError('minimum exceeds maximum')
    result = []
    term = query.strip().lower()
    for product in products:
        if not product.get('active', True):
            continue
        if term not in (product['name'] + ' ' + product['brand']).lower():
            continue
        if category is not None and product['categoryId'] != category:
            continue
        if brand is not None and product['brandId'] != brand:
            continue
        price = Decimal(str(product['price']))
        if minimum is not None and price < Decimal(str(minimum)):
            continue
        if maximum is not None and price > Decimal(str(maximum)):
            continue
        result.append(product)
    return result
