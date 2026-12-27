import os,tempfile,json
from unittest.mock import patch,MagicMock
os.environ['CERT_DB']=tempfile.mktemp()
from main import app
from fastapi.testclient import TestClient
from study import pymupdf
c=TestClient(app)
text=open('AWS_Practice.txt').read()
pdf=pymupdf.open()
pdf.new_page().insert_textbox((10,10,500,500),text)
for name,raw in [('lesson.pdf',pdf.tobytes()),('lesson.txt',text)]:
    doc=c.post('/materials?name='+name,content=raw).json()['docs'][0][0]
    body=dict(doc=doc,topic='S3')
    mock=MagicMock()
    q=dict(question='Which stores objects?',correct='S3',distractors=['EBS','EC2','Lambda'],explanation='S3 is object storage.',evidence=text.split('.')[0])
    with patch('urllib.request.urlopen',return_value=mock):
        for status in [200,422]:
            mock.__enter__.return_value.read.return_value=json.dumps(dict(response=json.dumps(q)))
            r=c.post('/drill',json=body)
            assert r.status_code==status,r.text
            if status==200:
                assert c.post('/check/'+r.json()['id'],json={'answer':'S3'}).json()['correct']=='S3'
            q['evidence']='a fabricated quotation'
assert len(c.get('/materials').json()['attempts'])==2
os.remove(os.environ['CERT_DB'])
print('Passed')
