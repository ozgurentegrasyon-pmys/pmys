import httpx

MODULE_TLS = httpx.create_ssl_context()


def module_confirmed(response):
    if not response.is_success:
        return False
    try:
        receipt = response.json()
    except (ValueError, RecursionError):
        return False
    return isinstance(receipt, dict) and receipt.get("ok") is True
