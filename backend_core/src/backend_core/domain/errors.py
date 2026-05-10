class CoreError(Exception):
    """Base error for core layer."""


class NotFoundError(CoreError):
    """Entity not found."""


class StorageError(CoreError):
    """Object storage read/write failed."""
