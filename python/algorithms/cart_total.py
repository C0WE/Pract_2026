from decimal import Decimal, ROUND_HALF_UP


def cart_total(lines, threshold=None, rate='0'):
    total = Decimal('0')
    rate = Decimal(str(rate))
    if not Decimal('0') <= rate <= Decimal('1'):
        raise ValueError('invalid discount rate')
    for line in lines:
        price = Decimal(str(line['price']))
        quantity = line['quantity']
        if price < 0 or not isinstance(quantity, int) or quantity < 1:
            raise ValueError('invalid line')
        total += price * quantity
    if threshold is not None:
        threshold = Decimal(str(threshold))
        if threshold < 0:
            raise ValueError('invalid threshold')
        if total >= threshold:
            total *= Decimal('1') - rate
    return total.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
