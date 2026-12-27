from extra import database,install_extra,codes
from datetime import datetime
import json, os, random, sqlite3, urllib.request
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

root = Path(__file__).parent
bank = [line.split('|') for line in (root/'bank.txt').read_text(encoding='utf8').splitlines()]
weights = [24,30,34,12]
app = FastAPI()
db = os.getenv('CERT_DB',str(root/'history.db'))

def query(sql, params=()):
    with sqlite3.connect(database()) as con:
        return con.execute(sql, params).fetchall()

query('CREATE TABLE IF NOT EXISTS results (report TEXT)')
def report(i):
    rows = query('SELECT report FROM results WHERE rowid=?',(i,))
    if not rows:
        raise HTTPException(404)
    return json.loads(rows[0][0])

@app.get('/history')
def history():
    return [dict(json.loads(s),id=i) for i,s in query('SELECT rowid,report FROM results ORDER BY rowid DESC LIMIT 30')]

def selection(previous,domain=0,variant=0):
    if domain not in range(5) or variant not in (0,1):raise HTTPException(400)
    if not previous:
        return [i for i in range(variant,len(bank),2) if not domain or int(bank[i][0])==domain]
    ids = [r['i'] ^ 1 for r in report(previous)['review'] if not r['ok']]
    if not ids:
        raise HTTPException(400)
    return ids

@app.get('/quiz')
def quiz(previous:int=0,domain:int=0,variant:int=0):
    return [dict(i=i,q=bank[i][2],d=bank[i][0],choices=random.sample(bank[i][3:7],4)) for i in selection(previous,domain,variant)]

@app.post('/grade')
def grade(answers:dict[int,str],previous:int=0,domain:int=0,variant:int=0):
    if set(answers)!=set(selection(previous,domain,variant)):
        raise HTTPException(400)
    review=[]
    for i,answer in answers.items():
        d,t,q,key,b,c,e,note=bank[i]
        if answer not in [key,b,c,e]:
            raise HTTPException(400)
        review.append(dict(code=codes[i//2],i=i,d=int(d),topic=t,q=q,key=key,answer=answer,ok=answer==key,note=note))
    scores=[]
    for d in range(1,5):
        marks=[r['ok'] for r in review if r['d']==d]
        scores.append(100*sum(marks)/len(marks) if marks else None)
    score=100*sum(r['ok'] for r in review)/len(review) if previous or domain else sum(w*s for w,s in zip(weights,scores))/100
    data=dict(date=datetime.now().strftime("%d %b %Y, %H:%M"),domain=domain,variant=variant,practice=bool(previous or domain),score=round(score,1),scores=scores,review=review)
    with sqlite3.connect(database()) as con:
        data['id']=con.execute('INSERT INTO results VALUES (?)',(json.dumps(data),)).lastrowid
    return data

@app.post('/coach/{i}')
def coach(i:int):
    notes=[r['note'] for r in report(i)['review'] if not r['ok']]
    if not notes:
        raise HTTPException(400)
    payload=dict(model=os.getenv('CERT_MODEL','qwen3:4b'),think=False,stream=False,
        prompt='Give one short active recall exercise per fact for an AWS beginner. Plain text only. Facts: '+' '.join(notes),
        options=dict(num_predict=450))
    try:
        req=urllib.request.Request('http://127.0.0.1:11434/api/generate',json.dumps(payload).encode(),{'Content-Type':'application/json'})
        with urllib.request.urlopen(req,timeout=120) as res:
            return json.load(res)['response']
    except (OSError,ValueError,KeyError):
        raise HTTPException(503,'Check that Ollama is running and the model is installed.')

from study import install
install(app,query,root)
install_extra(app,query,report,bank)
app.mount('/',StaticFiles(directory=root/'web',html=True))
