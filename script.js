document.addEventListener("DOMContentLoaded", function () {

    const wordFile = document.getElementById("wordFile");
    const passage = document.getElementById("passage");
    const questionBox = document.getElementById("questionBox");
    
    const leftPane = document.getElementById("leftPane");
    const rightPane = document.getElementById("rightPane");
    const dragBar = document.getElementById("dragBar");
    
    const startBtn = document.getElementById("startBtn");
    const pauseBtn = document.getElementById("pauseBtn");
    const timerDisplay = document.getElementById("timer");
    
    /* =========================
       MAKE PANELS EDITABLE
    ========================= */
    
    passage.contentEditable = true;
    questionBox.contentEditable = true;
    
    
    /* =========================
       DRAG RESIZE
    ========================= */
    
    let isDragging = false;
    
    dragBar.addEventListener("mousedown", () => {
    isDragging = true;
    document.body.style.userSelect = "none";
    });
    
    document.addEventListener("mouseup", () => {
    isDragging = false;
    document.body.style.userSelect = "auto";
    });
    
    document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    
    let containerWidth = document.querySelector(".container").offsetWidth;
    let newLeftWidth = (e.clientX / containerWidth) * 100;
    
    if (newLeftWidth > 20 && newLeftWidth < 80) {
    leftPane.style.width = newLeftWidth + "%";
    rightPane.style.width = (100 - newLeftWidth) + "%";
    }
    });
    
    
    /* =========================
       TIMER SYSTEM
    ========================= */
    
    let totalSeconds = 60 * 60;
    let interval = null;
    const resetBtn = document.getElementById("resetBtn");

resetBtn.addEventListener("click", () => {
clearInterval(interval);
interval = null;
totalSeconds = 60 * 60;
updateTimer();
});
    
    function updateTimer() {
    let minutes = Math.floor(totalSeconds / 60);
    let seconds = totalSeconds % 60;
    
    timerDisplay.textContent =
    String(minutes).padStart(2, '0') + ":" +
    String(seconds).padStart(2, '0');
    }
    
    startBtn.addEventListener("click", () => {
    if (interval) return;
    
    interval = setInterval(() => {
    if (totalSeconds > 0) {
    totalSeconds--;
    updateTimer();
    } else {
    clearInterval(interval);
    alert("Time Up!");
    }
    }, 1000);
    });
    
    pauseBtn.addEventListener("click", () => {
    clearInterval(interval);
    interval = null;
    });
    
    updateTimer();
    
    
    /* =========================
       AUTO SAVE SYSTEM
    ========================= */
    
    function autoSave(){
    const data = {
    passage: passage.innerHTML,
    questions: questionBox.innerHTML,
    time: totalSeconds
    };
    localStorage.setItem("ielts_data", JSON.stringify(data));
    }
    
    setInterval(autoSave, 5000); // auto save every 5 sec
    
    /* load saved data */
    const saved = localStorage.getItem("ielts_data");
    if(saved){
    const data = JSON.parse(saved);
    passage.innerHTML = data.passage || "";
    questionBox.innerHTML = data.questions || "";
    totalSeconds = data.time || 3600;
    updateTimer();
    }
    
    
    /* =========================
       FILE UPLOAD
    ========================= */
    
    wordFile.addEventListener("change", function (e) {
    
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function (event) {
    
    mammoth.convertToHtml({
    arrayBuffer: event.target.result
    })
    .then(result => {
    
    const html = result.value;
    passage.innerHTML = html;
    extractQuestions(html);
    
    })
    .catch(err => {
    console.error(err);
    alert("Error reading file");
    });
    };
    
    reader.readAsArrayBuffer(file);
    });
    
    
    /* =========================
       QUESTION EXTRACTOR
    ========================= */
    
    function extractQuestions(html){
    
    const container = document.createElement("div");
    container.innerHTML = html;
    
    const elements = container.querySelectorAll("p,li,h1,h2,h3");
    
    let blocks = [];
    let current = null;
    
    elements.forEach(el => {
    
    let text = el.textContent.trim();
    if (!text) return;
    
    if(/ACADEMIC READING/i.test(text)) return;
    if(/You should spend/i.test(text)) return;
    
    const header =
    /^Questions?\s*\d+\s*[-–]\s*\d+/i.test(text) ||
    /^Question\s*\d+/i.test(text);
    
    if(header){
    if(current) blocks.push(current + "</div>");
    
    current = `
    <div class="question-card">
    <h3>${text}</h3>
    `;
    return;
    }
    
    if(current){
    const isQuestionLine =
    /^\d+\./.test(text) ||
    /^[A-D]/.test(text) ||
    /Choose|Write|Complete|TRUE|FALSE|NOT GIVEN/i.test(text);
    
    if(isQuestionLine){
    current += `<p>${text}</p>`;
    }
    }
    });
    
    if(current) blocks.push(current + "</div>");
    
    questionBox.innerHTML = blocks.join("");
    }
    
    });