from slowapi import Limiter
from slowapi.util import get_remote_address

from .config import settings

# Keyed by client IP. Uvicorn runs with --proxy-headers, so behind Nginx
# this is the visitor's real address rather than the proxy's.
limiter = Limiter(key_func=get_remote_address, default_limits=[settings.default_rate_limit])
