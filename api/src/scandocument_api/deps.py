from __future__ import annotations

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from scandocument_api.composition.container import Container, build_container
from scandocument_api.settings import get_settings

_engine = None
_SessionLocal = None
_container: Container | None = None


def get_engine():
    global _engine, _SessionLocal
    if _engine is None:
        _engine = create_engine(get_settings().database_url, pool_pre_ping=True)
        _SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)
    return _engine


def get_session_factory():
    global _SessionLocal
    get_engine()
    assert _SessionLocal is not None
    return _SessionLocal


def get_session() -> Generator[Session, None, None]:
    factory = get_session_factory()
    session = factory()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_container() -> Container:
    global _container
    if _container is None:
        _container = build_container()
    return _container


def get_container_dep() -> Container:
    return get_container()


def reset_singletons_for_tests() -> None:
    global _engine, _SessionLocal, _container
    _engine = None
    _SessionLocal = None
    _container = None
