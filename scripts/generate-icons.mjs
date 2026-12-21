import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
const crc = b => { let c = 0xffffffff; for (const x of b) { c ^= x; for (let k=0;k<8;k++) c = (c>>>1)^((c&1)?0xedb88320:0); } return (c^0xffffffff)>>>0; };
function chunk(type,data) { const t=Buffer.from(type), n=Buffer.alloc(4), c=Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(crc(Buffer.concat([t,data]))); return Buffer.concat([n,t,data,c]); }
function icon(size,maskable=false) {
 const raw=Buffer.alloc((size*4+1)*size);
 for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
  const u=(x+.5)/size, v=(y+.5)/size, t=(u+v)/2;
  const px=(u-.5)/(maskable?.72:1)+.5, py=(v-.5)/(maskable?.72:1)+.5;
  const fork=(px>=.31&&px<=.35&&py>=.29&&py<=.48)||(px>=.39&&px<=.43&&py>=.29&&py<=.48)||(px>=.47&&px<=.51&&py>=.29&&py<=.48)||(px>=.31&&px<=.51&&py>=.44&&py<=.53)||(px>=.385&&px<=.435&&py>=.50&&py<=.75);
  const knife=(px>=.62&&px<=.68&&py>=.29&&py<=.75)||(px>=.57&&px<=.68&&py>=.36&&py<=.55);
  const i=y*(size*4+1)+1+x*4;
  raw[i]=fork||knife?255:Math.round(36+201*t); raw[i+1]=fork||knife?255:Math.round(133-36*t); raw[i+2]=fork||knife?255:Math.round(68-68*t); raw[i+3]=255;
 }
 const h=Buffer.alloc(13); h.writeUInt32BE(size,0); h.writeUInt32BE(size,4); h[8]=8; h[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
mkdirSync('public/icons',{recursive:true});
for(const n of [180,192,512]) writeFileSync('public/icons/icon-'+n+'.png',icon(n));
writeFileSync('public/icons/maskable-512.png',icon(512,true));
