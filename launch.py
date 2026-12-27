import threading, webbrowser, socket, time, uvicorn
from migrate import migrate
def launch():
    for _ in range(90):
        try:
            with socket.create_connection(('127.0.0.1',8767),timeout=1):break
        except OSError:time.sleep(.5)
    webbrowser.open('http://127.0.0.1:8767')
if __name__=='__main__':
    migrate()
    threading.Thread(target=launch,daemon=True).start()
    uvicorn.run('main:app',host='127.0.0.1',port=8767)
