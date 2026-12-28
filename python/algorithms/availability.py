def available(quantity, reserved, requested):
    return requested > 0 and quantity - reserved >= requested
