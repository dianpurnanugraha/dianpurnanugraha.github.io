const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
for(const [label,viewport] of Object.entries({mobile:{width:390,height:844},desktop:{width:1365,height:768}})){
 const page=await browser.newPage({viewport});
 await page.goto('https://dianpurnanugraha.my.id/',{waitUntil:'networkidle',timeout:60000});
 await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const result=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}}));
 console.log('RC73_AXE '+JSON.stringify({label,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,html:n.html.slice(0,350),summary:n.failureSummary})).slice(0,30)})),passes:result.passes.length,incomplete:result.incomplete.map(v=>v.id)}));
 await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
