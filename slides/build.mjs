import { readFileSync as read,writeFileSync as write } from 'node:fs'
const assets={'day':'ames-day.jpg','night':'ames-night.jpg','demo':'slides/demo.png','analysis':'slides/analysis.png'}
const model=read('data.js','utf8').replace('export default ','const data=')+'\n'+read('predict.js','utf8').replace(/^import .*$/m,'').replaceAll('export ','')
const html=read('slides/deck.html','utf8').replace('/*PREDICT*/',()=>model).replace(/@image:(\w+)/g,(_,key)=>'data:image/'+(assets[key].endsWith('jpg')?'jpeg':'png')+';base64,'+read(assets[key]).toString('base64'))
write('public/teqdimat.html',html)
