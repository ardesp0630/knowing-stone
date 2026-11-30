import fs from 'node:fs/promises';
const base = new URL('./', import.meta.url);
const targets = [
 ['page-original.html','https://makerworld.com.cn/zh/models/3154058-jiang-jie-shi-yao-chi-kou-zhuo-mian-bai-jian-gua-j'],
 ['design-api-original.json','https://makerworld.com.cn/api/v1/design-service/design/3154058']
];
const records=[];
for(const [file,url] of targets){try{const r=await fetch(url); const text=await r.text();await fs.writeFile(new URL(file,base),text);records.push({url,file,status:r.status,headers:Object.fromEntries(r.headers),bytes:Buffer.byteLength(text),fetchedAt:new Date().toISOString()});}catch(e){records.push({url,error:String(e)})}}
await fs.writeFile(new URL('fetch-log.json',base),JSON.stringify(records,null,2));
console.log(records.map(({headers,...r})=>r));
