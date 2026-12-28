import subprocess
import sys
from pathlib import Path


def test_alembic_model_import_registers_sales_leads():
    backend_dir = Path(__file__).resolve().parents[1]
    # A fresh interpreter mirrors Alembic, without the route imports in pytest's conftest.
    subprocess.run(
        [
            sys.executable,
            "-c",
            "from app.database import Base; import app.models; "
            "assert 'sales_leads' in Base.metadata.tables",
        ],
        cwd=backend_dir,
        check=True,
        timeout=10,
    )
