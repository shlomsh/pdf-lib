const L=require(require('path').resolve(process.argv[2])),zlib=require('zlib');
const {PDFDocument,PDFName,PDFNumber,PDFRef,PDFRawStream,decodePDFRawStream}=L;
const N=s=>PDFName.of(s);
const lat=b=>Buffer.from(b).toString('latin1'), bin=s=>new Uint8Array(Buffer.from(s,'latin1'));
const t=async(n,f)=>{try{console.log(n,'=>',await f())}catch(e){console.log(n,'=> THROWS',e.name+':',String(e.message).split('\n')[0].slice(0,140))}};
const base=async(n=3)=>{const d=await PDFDocument.create();for(let i=0;i<n;i++)d.addPage([300,400]).drawText('page '+i+' SECRET'+i);return d};
const plain=async(d)=>d.save({useObjectStreams:false,addDefaultPage:false});
const use=async(b)=>{const d=await PDFDocument.load(b);const c=d.getPageCount();const s=d.getPages()[0].getSize();const o=await d.save();return `ok pages=${c} size=${s.width}x${s.height} saved=${o.length}`};
(async()=>{
 const p=lat(await plain(await base()));
 await t('control',()=>use(bin(p)));
 await t('header %PDF- with no version',()=>use(bin(p.replace(/%PDF-\d\.\d/,'%PDF-'))));
 await t('header %PDF-1',()=>use(bin(p.replace(/%PDF-\d\.\d/,'%PDF-1'))));
 await t('startxref without number',()=>use(bin(p.replace(/startxref\s+\d+/,'startxref'))));
 await t('catalog without /Type',()=>use(bin(p.replace(/\/Type \/Catalog\s*/,''))));
 await t('catalog without /Pages',()=>use(bin(p.replace(/(\/Type \/Catalog\s*)\/Pages \d+ 0 R/,'$1'))));
 await t('page /Parent is a number',()=>use(bin(p.replace(/\/Parent \d+ 0 R/g,'/Parent 7'))));
 await t('page /Parent missing object',()=>use(bin(p.replace(/\/Parent \d+ 0 R/g,'/Parent 999 0 R'))));
 await t('root /Parent loops to itself',()=>{const m=p.match(/(\d+) 0 obj\s*<<\s*\/Type \/Pages/);return use(bin(p.replace(/\/MediaBox \[[^\]]*\]/g,'').replace(/<<\s*\/Type \/Pages/,`<< /Type /Pages /Parent ${m[1]} 0 R`)))});
 // copyPages leaking an unselected page through a link
 await t('copyPages: page 1 only, link to page 2',async()=>{const d=await base(2);const [a,b]=d.getPages();
  a.node.set(N('Annots'),d.context.obj([d.context.obj({Type:'Annot',Subtype:'Link',Rect:[0,0,9,9],Dest:[b.ref,'Fit']})]));
  const src=await PDFDocument.load(await d.save());const o=await PDFDocument.create();const [c]=await o.copyPages(src,[0]);o.addPage(c);
  const out=await PDFDocument.load(await o.save());let leaves=0,secret=false;
  for(const [,x] of out.context.enumerateIndirectObjects()){if(x instanceof L.PDFDict&&x.get(N('Type'))===N('Page'))leaves++;
   if(x instanceof PDFRawStream){try{if(lat(decodePDFRawStream(x).decode()).includes(Buffer.from('SECRET1').toString('hex').toUpperCase()))secret=true}catch{}}}
  return `visible pages=${out.getPageCount()}, page objects in file=${leaves}, removed page's text present=${secret}`});
 // predictor
 await t('Flate + PNG predictor 12',async()=>{const d=await PDFDocument.create();const rows=[[1,2,3],[1,2,3]];
  const enc=Buffer.from([2,1,2,3, 2,0,0,0]);
  const s=PDFRawStream.of(d.context.obj({Filter:'FlateDecode',DecodeParms:{Predictor:12,Columns:3}}),new Uint8Array(zlib.deflateSync(enc)));
  return JSON.stringify([...decodePDFRawStream(s).decode()])+' expected '+JSON.stringify(rows.flat())});
 await t('error name',()=>{try{throw new L.EncryptedPDFError()}catch(e){return e.name}});
})();
