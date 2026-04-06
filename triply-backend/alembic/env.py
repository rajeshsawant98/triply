import asyncio
from logging.config import fileConfig

from collections.abc import MutableMapping

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine

from alembic import context

# Import all models so Alembic detects them
from app.core.database import Base
import app.models  # noqa: F401

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

# Tables that belong to PostGIS / Tiger geocoder — never touch these.
_POSTGIS_TABLES = {
    "spatial_ref_sys", "topology", "layer", "geocode_settings",
    "geocode_settings_default", "loader_platform", "loader_variables",
    "loader_lookuptables", "pagc_gaz", "pagc_lex", "pagc_rules",
    "state_lookup", "county_lookup", "countysub_lookup", "place_lookup",
    "zip_lookup", "zip_lookup_all", "zip_lookup_base", "zip_state",
    "zip_state_loc", "direction_lookup", "secondary_unit_lookup",
    "street_type_lookup", "state", "county", "cousub", "place", "tract",
    "tabblock", "tabblock20", "bg", "faces", "edges", "addrfeat",
    "featnames", "addr", "zcta5",
}


def include_name(
    name: str | None,
    type_: str,
    parent_names: MutableMapping[str, str | None],
) -> bool:
    """Return True only for tables in our schema, excluding PostGIS system tables."""
    if type_ == "table":
        return name not in _POSTGIS_TABLES
    if type_ == "schema":
        return name in (None, "public")
    return True


def do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        include_schemas=False,
        include_name=include_name,
    )
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    from app.core.config import settings

    connectable = create_async_engine(settings.database_url, poolclass=pool.NullPool)
    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)
    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


def run_migrations_offline() -> None:
    from app.core.config import settings

    context.configure(
        url=settings.database_url,
        target_metadata=target_metadata,
        literal_binds=True,
        include_name=include_name,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
