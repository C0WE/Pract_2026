from decimal import Decimal


def merge_sort(products):
    if len(products) < 2:
        return list(products)
    middle = len(products) // 2
    left = merge_sort(products[:middle])
    right = merge_sort(products[middle:])
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if Decimal(str(left[i]['price'])) <= Decimal(str(right[j]['price'])):
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]
