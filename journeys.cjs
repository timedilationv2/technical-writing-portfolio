const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.STUDIO_URL || 'http://127.0.0.1:8387/'
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try {
  for (const width of [390,1360]){
   const page=await browser.newPage({viewport:{width,height:860}})
   page.setDefaultTimeout(7000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(base+'index.html#samples')
   const cards=page.locator('#pdfs a')
   assert.equal(await cards.count(),8)
   for(const link of await cards.all()){
    await link.click()
    assert.match(await page.locator('#pdf').getAttribute('src'),/documents\/0[2-9]\.pdf$/)
    await page.locator('.back').click()
    await page.waitForURL('**/index.html#samples')
   }
   await page.goto(base+'directory/index.html')
   await page.locator('a[href*="viewer.html?file=09"]').click()
   await page.locator('.back').click()
   await page.waitForURL('**/directory/index.html*')
   await page.goto(base+'reader/index.html#docs/page-67')
   const check=()=>page.waitForFunction(()=>document.querySelector('#jump-page').value==='67')
   await check()
   if(width<940)await page.locator('#mobile-browse').click()
   await page.locator('[data-mode="source"]:visible').click()
   await page.waitForURL('**/#source/page-67'.replace('/#','/index.html#'))
   await page.reload()
   await check()
   await page.setViewportSize({width:width===390?1360:390,height:860})
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await check()
   await page.goBack()
   await page.waitForURL('**/index.html#docs/page-67')
   assert.equal(page.context().pages().length,1)
   assert.deepEqual(errors,[])
   await page.context().close()
  }
 } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
