// Local development server, bound only to loopback. Never serve repository metadata.
import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=dirname(fileURLToPath(import.meta.url))
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',xml:'application/xml',txt:'text/plain',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',mp4:'video/mp4',zip:'application/zip'}
const port=Number(process.argv[2]||4173)
createServer((req,res)=>{
  let url
  try {url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}
  catch {return res.writeHead(400).end()}
  let file=resolve(root,'.'+url+(url.endsWith('/')?'index.html':''))
  const type=types[file.split('.').pop()]
  if(!file.startsWith(root+sep)||/[\\:]|\/\./.test(url)||!type||!statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.statusCode=404
    file=resolve(root,'404.html')
  }
  const size=statSync(file).size
  res.setHeader('Content-Type',res.statusCode===404?types.html:type)
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Accept-Ranges','bytes')
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=range?Number(range[1]):0, end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
  if(start>end)return res.writeHead(416).end()
  if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
  res.setHeader('Content-Length',end-start+1)
  if(req.method==='HEAD')return res.end()
  createReadStream(file,{start,end}).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('Preview http://127.0.0.1:'+port+'/'))
