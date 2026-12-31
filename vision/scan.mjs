// A single background thread runs the scene-text detection half of PaddleOCR.
import * as ort from './ort.wasm.min.mjs';
let session;
export async function loadDetector(binary,weights){
  ort.env.wasm.numThreads=1;
  ort.env.wasm.proxy=false;
  ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;
  ort.env.wasm.wasmBinary=binary;
  ort.env.logLevel='error';
  const detector=await ort.InferenceSession.create(weights,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  return detector;
}
async function asset(file){
  const res=await fetch(new URL(file,import.meta.url),{cache:'force-cache'});
  if(!res.ok)throw Error('missing');
  const raw=await res.arrayBuffer();
  const zip=new Uint8Array(raw);
  if(zip[0]!==31||zip[1]!==139)return zip;
  const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
export async function detect(detector,rgba,width,height) {
  const size=width*height;
  if(size<32*32||size>640*640||rgba.length!==size*4)throw Error('shape');
  const f=new Float32Array(3*size);
  let sum=0,squares=0;
  for(let i=0;i<size;i++){
    const j=i*4;
    const y=(rgba[j]*.299+rgba[j+1]*.587+rgba[j+2]*.114);
    sum+=y;squares+=y*y;
    f[i]=(rgba[j+2]/255-.485)/.229;
    f[size+i]=(rgba[j+1]/255-.456)/.224;
    f[2*size+i]=(rgba[j]/255-.406)/.225;
  }
  const contrast=Math.sqrt(Math.max(0,squares/size-(sum/size)**2));
  const tensor=new ort.Tensor('float32',f,[1,3,height,width]);
  const outputs=await detector.run({[detector.inputNames[0]]:tensor});
  const out=outputs[detector.outputNames[0]],map=out.data;
  if(!map||!map.length)throw Error('no output');
  let peak=0,spots=0;
  for(let i=0;i<map.length;i++){peak=Math.max(peak,map[i]);if(map[i]>.23)spots++;}
  tensor.dispose();out.dispose();
  return {clear:contrast>=12&&peak<.54&&spots<4,peak,spots,contrast};
}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'){
  self.onmessage=async e=>{
    const {id,buffer,width,height}=e.data;
    try{
      if(!session)session=Promise.all([asset('runtime.bin'),asset('model.bin')]).then(([wasm,net])=>loadDetector(wasm,net));
      const result=await detect(await session,new Uint8ClampedArray(buffer),width,height);
      self.postMessage({id,clear:result.clear});
    }catch{self.postMessage({id,failed:true});}
  };
}
