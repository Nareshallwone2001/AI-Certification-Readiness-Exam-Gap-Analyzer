from pathlib import Path
import sqlite3
root=Path(__file__).resolve().parent
def migrate():
    new=root/'history.db'
    if new.exists():return
    for name in ('CertiReady2','CertiReady'):
        old=root.parent/name/'history.db'
        if old.is_file():
            temp=root/'import.tmp'
            with sqlite3.connect(old.as_uri()+'?mode=ro',uri=True) as src,sqlite3.connect(temp) as dest:
                src.execute('SELECT report FROM results LIMIT 1')
                src.backup(dest)
            src.close()
            dest.close()
            temp.replace(new)
            print('Copied local workspace from',name)
            break
if __name__=='__main__':migrate()
