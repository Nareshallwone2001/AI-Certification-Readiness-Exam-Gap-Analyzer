import os,tempfile
from pathlib import Path
from fastapi.testclient import TestClient
import pymupdf
with tempfile.TemporaryDirectory() as folder:
    os.environ['CERT_DB']=str(Path(folder)/'check.db')
    from main import app,bank
    c=TestClient(app)
    for d,n in enumerate([19,4,4,8,3]):
        for v in range(2):
            suffix=f'?domain={d}&variant={v}'
            q=c.get('/quiz'+suffix).json()
            assert len(q)==n
            for k in (3,4):
                r=c.post('/grade'+suffix,json={str(x['i']):bank[x['i']][k] for x in q}).json()
                assert r['score']==(100 if k==3 else 0)
                doc=pymupdf.open(stream=c.get('/pdf/'+str(r['id'])).content,filetype='pdf')
                assert len(doc)==1+(n+4)//5
                assert sum(p.get_text().count('Your choice:') for p in doc)==n
    assert c.post('/grade',json={}).status_code==400
    assert c.post('/materials?name=guide.pdf',content=Path('AWS_Study_Guide.pdf').read_bytes()).is_success
    print('All scopes, variants, scoring, PDF and guide import passed')
