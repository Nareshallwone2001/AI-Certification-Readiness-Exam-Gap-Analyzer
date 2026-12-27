import os, tempfile, sqlite3, json
from pathlib import Path
from unittest.mock import patch,MagicMock
from fastapi.testclient import TestClient
import migrate,extra
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    extra.root=migrate.root=root/'new'
    extra.root.mkdir()
    old=root/'CertiReady2'
    old.mkdir()
    with sqlite3.connect(old/'history.db') as db:
        db.execute('create table results(report text)')
        db.execute('insert into results values (?)',(json.dumps(dict(score=32)),))
    migrate.migrate()
    from main import app,bank
    c=TestClient(app)
    assert c.get('/history').json()[0]['score']==32
    def account(action,pw='test12345'):
        return c.post('/account',json=dict(name='Student',password=pw,action=action)).status_code
    assert account('register')==200 and not c.get('/history').json()
    assert account('register')==409
    q=c.get('/quiz').json()
    assert len(q)==19 and all(len(set(x['choices']))==4 for x in q)
    answers={str(x['i']):bank[x['i']][4 if x['i'] in (0,2,4,8,12) else 3] for x in q}
    r=c.post('/grade',json=answers).json()
    assert r['score']==72.2,r['score']
    assert {x['i'] for x in c.get('/quiz?previous=1').json()}=={1,3,5,9,13}
    assert c.get('/quiz?domain=6').status_code==400
    assert c.get('/pdf/999').status_code==404
    for file,raw,code in [('tiny.txt',b'abc',400),('bad.pdf',b'bad',400),('big.txt',b'a'*10000001,413),('wrong.csv',b'123',400)]:
        assert c.post('/materials?name='+file,content=raw).status_code==code
    doc=c.post('/materials?name=guide.pdf',content=Path('AWS_Study_Guide.pdf').read_bytes()).json()['docs'][0][0]
    body=dict(doc=doc,topic='Amazon S3')
    assert c.post('/drill',json=dict(doc=doc,topic='zzzz')).status_code==422
    with patch('urllib.request.urlopen',side_effect=OSError()):
        for path in ['/coach/1','/tutor','/drill']:
            assert c.post(path,json=body).status_code==503
    m=MagicMock()
    with patch('urllib.request.urlopen',return_value=m):
        m.__enter__.return_value.read.return_value=json.dumps({'response':'Study prompt'})
        assert c.post('/coach/1').json()=='Study prompt'
        for topic,page in [('Amazon S3',14),('IAM',7),('Where can I store website images?',14),('Amazon Athena',15)]:
            x=c.post('/tutor',json=dict(doc=doc,topic=topic)).json()
            assert x['page']==page,(topic,x)
        question=dict(question='Which service stores objects?',correct='S3',distractors=['EBS','RDS','EC2'],evidence='Amazon S3. S3 stores objects',explanation='Objects in buckets')
        m.__enter__.return_value.read.return_value=json.dumps({'response':json.dumps(question)})
        drill=c.post('/drill',json=body).json()
        assert 'id' in drill,drill
        assert c.post('/check/'+drill['id'],json={'answer':'S3'}).json()['page']==14
    assert account('logout')==200 and not c.get('/materials').json()['docs']
    assert account('login','wrongpass')==401 and account('login')==200
    assert c.get('/history').json()[0]['score']==72.2
    assert c.get('/materials').json()['attempts'][0]['ok']
    print('Migration, accounts, scoring, retries, file validation, offline behavior and simulated AI passed')
