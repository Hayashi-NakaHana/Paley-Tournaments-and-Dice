from check import verify_powers

orders = verify_powers()
assert len(orders) == 5
print("Verified orders", len(orders))
