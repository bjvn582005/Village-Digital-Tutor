import logging
from sqlalchemy import inspect, text
from database import engine

logger = logging.getLogger(__name__)

# (table, column, definition)
SCHEMA_FIXES = [
    ("ncert_content", "created_at", "DATETIME DEFAULT CURRENT_TIMESTAMP"),
    ("mcq_bank", "created_at", "DATETIME DEFAULT CURRENT_TIMESTAMP"),
    ("users", "is_active", "TINYINT(1) DEFAULT 1"),
    (
        "users",
        "updated_at",
        "DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
    ),
    ("user_activity", "archived", "TINYINT(1) DEFAULT 0"),
]


def _table_columns(inspector, table_name):
    try:
        return [col["name"] for col in inspector.get_columns(table_name)]
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.warning("Unable to inspect table %s: %s", table_name, exc)
        return []


def ensure_schema():
    """Apply lightweight schema patches for legacy databases."""
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())
    to_add = []

    for table, column, ddl in SCHEMA_FIXES:
        if table not in existing_tables:
            continue
        if column not in _table_columns(inspector, table):
            to_add.append((table, column, ddl))

    if not to_add:
        return

    with engine.begin() as conn:
        for table, column, ddl in to_add:
            stmt = text(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}")
            logger.info("Applying schema patch: %s.%s", table, column)
            conn.execute(stmt)

    logger.info("Schema patches applied for %d column(s).", len(to_add))

