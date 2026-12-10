import { HandLandmarker, FilesetResolver, DrawingUtils } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const $ = (id) => document.getElementById(id);
const video = $("video"), canvas = $("overlay"), ctx = canvas.getContext("2d");
let landmarker = null, stream = null, running = false, latestFeatures = null;
let lastVideoTime = -1, prediction = null, sentence = "";
let db = loadDB(), recording = false;

function loadDB(){ try{return JSON.parse(localStorage.getItem("signbridge-db-v3")||'{"ISL":{},"ASL":{}}')}catch{return {ISL:{},ASL:{}}} }
function saveDB(){localStorage.setItem("signbridge-db-v3",JSON.stringify(db))}
function lang(){return $("language").value}
function setStatus(s){$("status").textContent="● "+s}
function currentSamples(){db[lang()] ||= {};return db[lang()]}
function normalise(landmarks){
  const wrist=landmarks[0], points=landmarks.map(p=>[p.x-wrist.x,p.y-wrist.y,p.z-wrist.z]);
  let scale=Math.sqrt(points.reduce((sum,p)=>sum+p[0]*p[0]+p[1]*p[1]+p[2]*p[2],0)/points.length)||1;
  return points.flatMap(p=>p.map(v=>v/scale));
}
function featuresFromHands(result){
  const hands=(result.landmarks||[]).map(landmarks=>({
    x:landmarks.reduce((sum,p)=>sum+p.x,0)/landmarks.length,
    features:normalise(landmarks)
  })).sort((a,b)=>a.x-b.x);
  if(hands.length<1 || hands.length>2)return null;
  // One hand produces 63 values; two hands produce 126 values.
  // With two hands, keep a stable screen-left to screen-right order.
  return hands.flatMap(hand=>hand.features);
}
function distance(a,b){let s=0;for(let i=0;i<a.length;i++){let d=a[i]-b[i];s+=d*d}return Math.sqrt(s/a.length)}
function classify(features){
  const samples=currentSamples(), all=[];
  for(const [label,arr] of Object.entries(samples)) for(const sample of arr) if(sample.length===features.length) all.push({label,d:distance(features,sample)});
  if(!all.length)return null;
  all.sort((a,b)=>a.d-b.d);
  const nearest=all.slice(0,5), votes={};
  nearest.forEach(x=>votes[x.label]=(votes[x.label]||0)+1/(x.d+0.08));
  const winner=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
  const best=nearest[0].d;
  if(best>0.48)return {label:"No confident match",confidence:0};
  const confidence=Math.max(0,Math.min(99,Math.round((1-best/0.48)*100)));
  return {label:winner[0],confidence};
}
async function initModel(){
  if(landmarker)return;
  setStatus("Loading hand tracking model…");
  const vision=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
  landmarker=await HandLandmarker.createFromOptions(vision,{
    baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",delegate:"GPU"},
    runningMode:"VIDEO",numHands:2
  });
}
async function startCamera(){
  try{
    await initModel();
    stream=await navigator.mediaDevices.getUserMedia({video:{width:960,height:720,facingMode:"user"},audio:false});
    video.srcObject=stream;await video.play();running=true;
    $("placeholder").hidden=true;$("cameraState").textContent="CAMERA ON";$("cameraState").classList.add("on");
    $("startBtn").disabled=true;$("stopBtn").disabled=false;$("recordBtn").disabled=false;
    setStatus("Camera active");requestAnimationFrame(loop);
  }catch(e){console.error(e);setStatus("Camera/model error");alert("Could not start camera. Allow camera permission and check your internet connection. Details: "+e.message)}
}
function stopCamera(){
  running=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
  $("placeholder").hidden=false;$("cameraState").textContent="CAMERA OFF";$("cameraState").classList.remove("on");
  $("startBtn").disabled=false;$("stopBtn").disabled=true;$("recordBtn").disabled=true;ctx.clearRect(0,0,canvas.width,canvas.height);setStatus("Camera stopped");
}
function loop(){
  if(!running)return;
  if(video.readyState>=2 && video.currentTime!==lastVideoTime){
    lastVideoTime=video.currentTime;
    const result=landmarker.detectForVideo(video,performance.now());
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;ctx.clearRect(0,0,canvas.width,canvas.height);
    const detectedHands=result.landmarks?.length||0;
    $("handsStatus").textContent=`${detectedHands} / 2 HANDS`;
    if(detectedHands>=1 && detectedHands<=2){
      const drawing=new DrawingUtils(ctx);
      result.landmarks.forEach((hand)=>{
        drawing.drawConnectors(hand,HandLandmarker.HAND_CONNECTIONS,{color:"#70f0bd",lineWidth:4});
        drawing.drawLandmarks(hand,{color:"#ffffff",lineWidth:1,radius:3});
      });
      latestFeatures=featuresFromHands(result);
      prediction=latestFeatures?classify(latestFeatures):null;showPrediction();
    }else{
      latestFeatures=null;prediction=null;showPrediction();
    }
  }
  requestAnimationFrame(loop);
}
function showPrediction(){
  $("prediction").textContent=prediction?.label||"—";
  $("confidence").textContent=(prediction?.confidence||0)+"%";
  $("confidenceBar").style.width=(prediction?.confidence||0)+"%";
  $("addWordBtn").disabled=!(prediction&&prediction.confidence>0&&!["No confident match"].includes(prediction.label));
}
async function recordSamples(){
  const label=$("labelInput").value.trim().toUpperCase();
  if(!label){alert("Enter a label first, for example A or HELLO.");return}
  if(!running){alert("Start the camera first.");return}
  if(!latestFeatures){alert("Show one hand or both hands clearly inside the camera frame before recording.");return}
  if(recording)return;
  recording=true;$("recordBtn").disabled=true;$("recordInfo").textContent="Recording… keep one or both hands visible and hold the sign steady.";
  let count=0;const total=30;
  await new Promise(resolve=>{
    const timer=setInterval(()=>{
      if(latestFeatures){currentSamples()[label] ||= [];currentSamples()[label].push([...latestFeatures]);count++;$("progress").style.width=(count/total*100)+"%";$("recordInfo").textContent=`Recorded ${count} of ${total} samples`;}
      if(count>=total){clearInterval(timer);resolve()}
    },120);
  });
  saveDB();recording=false;$("recordBtn").disabled=false;$("recordInfo").textContent=`Saved ${count} samples for ${label}.`;renderDataset();setStatus("Training examples saved");
}
function renderDataset(){
  const box=$("datasetList"), entries=Object.entries(currentSamples());
  box.innerHTML="";
  if(!entries.length){box.innerHTML='<p class="muted">No training examples yet. Add a label and record samples with one or both hands visible.</p>';return}
  entries.forEach(([label,arr])=>{const chip=document.createElement("div");chip.className="dataset-chip";const strong=document.createElement("strong");strong.textContent=label;chip.append(strong,document.createTextNode(`${arr.length} samples`));box.append(chip)});
}
function addPrediction(){if(!prediction||prediction.confidence===0)return;sentence+=prediction.label;$("output").textContent=sentence;$("speakBtn").disabled=!sentence;$("spaceBtn").disabled=!sentence}
$("startBtn").addEventListener("click",startCamera);
$("stopBtn").addEventListener("click",stopCamera);
$("recordBtn").addEventListener("click",recordSamples);
$("language").addEventListener("change",()=>{renderDataset();prediction=null;showPrediction();setStatus("Showing "+lang()+" dataset")});
$("addWordBtn").addEventListener("click",addPrediction);
$("spaceBtn").addEventListener("click",()=>{sentence+=" ";$("output").textContent=sentence});
$("clearBtn").addEventListener("click",()=>{sentence="";$("output").textContent="Your recognised signs will appear here…";$("speakBtn").disabled=true;$("spaceBtn").disabled=true});
$("speakBtn").addEventListener("click",()=>{if("speechSynthesis"in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(sentence))}else alert("Speech output is not supported in this browser.")});
$("resetBtn").addEventListener("click",()=>{if(confirm("Delete all "+lang()+" training samples from this browser?")){db[lang()]={};saveDB();renderDataset();prediction=null;showPrediction()}});
window.addEventListener("beforeunload",()=>{if(stream)stream.getTracks().forEach(t=>t.stop())});
renderDataset();
