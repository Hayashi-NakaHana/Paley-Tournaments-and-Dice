from check import verify_primes

orders = verify_primes()
assert len(orders) == 277
print("Verified orders", len(orders))
