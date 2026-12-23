// Rasteriza el símbolo original para los iconos de instalación.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const table=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++) c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(buf){let c=0xffffffff;for(const b of buf)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length);t.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([t,data])),8+data.length);return out;}
function render(size) {
  const raw=Buffer.alloc((size*4+1)*size);
  const pixel=(x,y)=>{
    const dx=Math.max(144-x,0,x-368),dy=Math.max(144-y,0,y-368);
    if(dx*dx+dy*dy>144*144) return [0,0,0,0];
    const t=Math.max(0,Math.min(1,((x-60)*400+(y-40)*450)/(400*400+450*450)));
    let rgb=[129+(79-129)*t,140+(70-140)*t,248+(229-248)*t];
    const r=Math.hypot(x-256,y-260);
    const arc=(y<=260&&Math.abs(r-114)<=15)||Math.hypot(x-142,y-260)<=15||Math.hypot(x-370,y-260)<=15;
    const center=Math.hypot(x-256,y-323)<=43;
    const side=Math.hypot(x-162,y-323)<=27||Math.hypot(x-350,y-323)<=27;
    if(arc||center) rgb=[255,255,255];
    else if(side) rgb=rgb.map(c=>c*.45+255*.55);
    return [...rgb,255];
  };
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const acc=[0,0,0,0];
    for(let sy=0;sy<2;sy++) for(let sx=0;sx<2;sx++){
      const p=pixel((x+(sx+.5)/2)*512/size,(y+(sy+.5)/2)*512/size);
      for(let k=0;k<4;k++)acc[k]+=p[k];
    }
    const i=y*(size*4+1)+1+x*4;
    for(let k=0;k<4;k++)raw[i+k]=Math.round(acc[k]/4);
  }
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
for(const size of [192,512]) fs.writeFileSync(path.join(__dirname,'../public/assets/icon-'+size+'.png'),render(size));
