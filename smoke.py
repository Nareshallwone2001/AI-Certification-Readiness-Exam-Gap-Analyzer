import os
from playwright.sync_api import sync_playwright
from pathlib import Path
bank=[x.split('|') for x in Path('bank.txt').read_text(encoding='utf8').splitlines()]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER'))
 p=b.new_page(viewport={'width':1400,'height':940})
 p.set_default_timeout(4000)
 p.on('pageerror',lambda x:print(x))
 p.goto('http://127.0.0.1:8767')
 def click(x):p.get_by_text(x,exact=False).first.click()
 click('Start diagnostic')
 click('Begin 19')
 for i in range(0,38,2):
    p.locator('.choice').filter(has_text=bank[i][4 if i==4 else 3]).first.click()
    click('Next' if i<36 else 'View results')
 print(p.locator('h1').inner_text())
 with p.expect_download() as d:click('Download PDF')
 print(d.value.suggested_filename)
 click('Retry missed')
 p.locator('.choice').filter(has_text=bank[5][3]).first.click()
 click('View results')
 assert p.locator('h1').inner_text()=='100%'
 click('Overview')
 p.screenshot(path='../dashboard.png')
 click('AI studio')
 p.locator('input[type=file]').set_input_files('AWS_Practice.txt')
 p.locator('select').wait_for()
 click('Profile')
 p.fill('[name=name]','testuser')
 p.fill('[name=password]','testpassword')
 p.locator('[value=register]').click()
 p.wait_for_selector('text=Start diagnostic')
 click('Profile')
 click('Sign out')
 p.wait_for_selector('text=See study plan')
 print('Browser passed')
 b.close()
