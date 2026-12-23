const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d"); 

let audioCtx, analyzer, data;

file.onchange = () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
};

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(audio); 
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); 
        analyzer.connect(audioCtx.destination); 

        analyzer.fftSize = 2048;
        data = new Uint8Array(analyzer.fftSize); 

        console.log(data);
    }

    audioCtx.resume();

};

function draw(){
    const w = canvas.width, h = canvas.height;
    if (analyzer) analyzer.getByteTimeDomainData(data);

    ctx.fillStyle = "rgba(6, 28, 16, .45)";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(120, 200, 140,.2)";
    ctx.lineWidth = 1;
    ctx.beginPath()
    for (let i=1; i<10; i++) { ctx.moveTo(i*w/10,0); ctx.lineTo(i*w/10,h); }
    for (let i=1; i<8; i++) { ctx.moveTo(0,i*h/8); ctx.lineTo(w,i*h/8); }
    ctx.stroke();

    let start = 0;
    if (data){
        for(let i=1;i<1024;i++){
            if(data[i-1]<128&&data[i]>=128){
                start=i;
                break;
            }
        }
    }
    ctx.beginPath();
    for(let i=0; i<1024; i++){
        const v = data?(data[start+i]-128)/128:0;
        ctx.lineTo(i/1023*w,h/2-v*h*0.45);
    }
    ctx.strokeStyle = "#8dffb0";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#4dff88";
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    requestAnimationFrame(draw);
}
draw();

const main = document.getElementById("main");
    main.onclick = (e) =>{
        const r = main.getBoundingClientRect();
        const x = ((e.clientX - r.left)/r.width*100).toFixed(1);
        const y = ((e.clientY - r.top)/r.height*100).toFixed(1);
        console.log(`x: ${x}% y: ${y}%`);
    }