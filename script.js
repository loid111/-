// ประกาศตัวแปร Global
let players = [];
let currentPlayerIndex = 0;
let gameActive = false;
let usedQuizIndices = [];

// ค่าคงที่ของกระดาน (60 ช่อง)
const TOTAL_CELLS = 60;
const BOARD_WIDTH = 10;
const BOARD_ROWS = 6;
// 🚨 แก้ไข: CELL_SIZE ต้องตรงกับที่กำหนดใน CSS (80px)
const CELL_SIZE = 80; 

// Element References
let gameBoard, diceContainer, diceElement, rollDiceBtn, mainMenuBtn, gameMessage, playerListDiv, currentPlayerNameSpan;
let quizModal, quizQuestionEl, quizOptions, quizResultEl, continueBtn;
let setupScreen, gameInterface;

// 🔊 Sounds Object
let sounds = {
    dice: null, step: null, win: null, correct: null, wrong: null
};

// ➡️ กำหนดสถานที่ (LADDERS & SNAKES) ตามรายชื่อที่ให้มา
// บันได (ต้องตอบถูกระดับกลาง ถึงจะได้ขึ้น)
const LADDERS = [ 
    { start: 6, end: 25, name: 'บางขุนพรหม' },      // ขึ้นไปบางบัวทอง
    { start: 19, end: 38, name: 'เมืองนนทบุรี' },    // ขึ้นไปปากเกร็ด
    { start: 30, end: 52, name: 'วัดพนัญเชิง' },     // ขึ้นไกล
    { start: 45, end: 56, name: 'วัดชัยวัฒนาราม' }   // ใกล้เส้นชัย
];

// งู (ต้องตอบถูกระดับยาก เพื่อเอาตัวรอด)
const SNAKES = [ 
    { start: 58, end: 40, name: 'บางกะปิ' },         // ตกลงมา
    { start: 50, end: 32, name: 'บางใหญ่' }, 
    { start: 42, end: 20, name: 'บางจาก' }, 
    { start: 26, end: 8, name: 'บางยี่เรือ' }, 
    { start: 14, end: 3, name: 'บางนางนอง' } 
];

// ช่องปริศนา (สุ่มวางสำหรับคำถามระดับง่าย)
const MYSTERY_SPOTS = [10, 22, 35, 48]; 

const SPECIAL_LOCATIONS = {};

// Map ข้อมูลลงใน SPECIAL_LOCATIONS
LADDERS.forEach(l => SPECIAL_LOCATIONS[l.start] = { name: l.name, type: 'ladder-start', end: l.end, level: 'medium' });
SNAKES.forEach(s => SPECIAL_LOCATIONS[s.start] = { name: s.name, type: 'snake-head', end: s.end, level: 'hard' }); 
SNAKES.forEach(s => SPECIAL_LOCATIONS[s.end] = { name: s.name, type: 'snake-tail', level: null }); 
LADDERS.forEach(l => SPECIAL_LOCATIONS[l.end] = { name: l.name, type: 'ladder-end', level: null }); 
MYSTERY_SPOTS.forEach(idx => SPECIAL_LOCATIONS[idx] = { name: 'จุดพักเรือ', type: 'mystery', level: 'easy' });

SPECIAL_LOCATIONS[1] = { name: 'อยุธยา', type: 'start', level: null };
SPECIAL_LOCATIONS[TOTAL_CELLS] = { name: 'ธนบุรี', type: 'finish', level: null };

// ➡️ ฐานข้อมูลคำถาม แยกตามระดับความยาก (Challenge System)
const QUIZ_DATABASE = {
    easy: [ // 🟦 ระดับง่าย (ช่องทั่วไป/ปริศนา)
        { q: "นิราศนรินทร์แต่งเป็นคำประพันธ์ชนิดใด?", a: "โคลงสี่สุภาพ", options: ["กลอนแปด", "ร่ายสุภาพ", "โคลงสี่สุภาพ", "กาพย์ยานี 11"] },
        { q: "เรื่องนิราศนรินทร์กล่าวถึงการเดินทางแบบใด?", a: "การเดินทางจากการพลัดพราก", options: ["การเดินทางค้าขาย", "การเดินทางศึกษาต่อ", "การเดินทางจากการพลัดพราก", "การเดินทางท่องเที่ยว"] },
        { q: "ผู้แต่งนิราศนรินทร์เดินทางโดยใช้เส้นทางใด?", a: "ทางน้ำ", options: ["ทางบก", "ทางอากาศ", "ทางน้ำ", "ทางรถไฟ"] },
        { q: "จุดเริ่มต้นการเดินทางคือที่ใด?", a: "กรุงศรีอยุธยา", options: ["กรุงเทพฯ", "กรุงศรีอยุธยา", "นนทบุรี", "ปากเกร็ด"] },
        { q: "ลักษณะเด่นของนิราศคือเรื่องใด?", a: "พรรณนาการเดินทางคู่ความคิดถึง", options: ["เล่าประวัติศาสตร์", "พรรณนาการเดินทางคู่ความคิดถึง", "สอนใจหญิง", "ตลกขบขัน"] },
        { q: "นิราศนรินทร์สะท้อนอารมณ์ใดมากที่สุด?", a: "ความอาลัยรัก", options: ["ความโกรธแค้น", "ความอาลัยรัก", "ความสนุกสนาน", "ความหวาดกลัว"] },
        { q: "ผู้แต่งคิดถึงใครตลอดการเดินทาง?", a: "นางผู้เป็นที่รัก", options: ["มารดา", "กษัตริย์", "นางผู้เป็นที่รัก", "เพื่อนสนิท"] },
        { q: "คำว่า “นิราศ” มีความหมายเกี่ยวกับเรื่องใด?", a: "การจากลา", options: ["การพบเจอ", "การจากลา", "การเฉลิมฉลอง", "การบวช"] }
    ],
    medium: [ // 🟨 ระดับกลาง (บันได - ตอบถูกได้ขึ้น)
        { q: "สถานที่ใดเป็นเส้นทางหลักในการเดินทาง?", a: "แม่น้ำเจ้าพระยา", options: ["แม่น้ำท่าจีน", "แม่น้ำเจ้าพระยา", "แม่น้ำบางปะกง", "คลองแสนแสบ"] },
        { q: "เหตุใดผู้แต่งจึงพรรณนาสถานที่จำนวนมาก?", a: "เพื่อสื่ออารมณ์และความคิดถึง", options: ["เพื่อบันทึกแผนที่", "เพื่อสื่ออารมณ์และความคิดถึง", "เพื่ออวดความรู้", "เพื่อความสนุก"] },
        { q: "บทประพันธ์นี้แสดงให้เห็นวิถีชีวิตแบบใด?", a: "วิถีชีวิตของผู้คนริมน้ำ", options: ["วิถีชีวิตชาววัง", "วิถีชีวิตทหาร", "วิถีชีวิตชาวป่า", "วิถีชีวิตของผู้คนริมน้ำ"] },
        { q: "นิราศนรินทร์มีลักษณะเด่นด้านภาษาอย่างไร?", a: "ภาษาสละสลวย มีเปรียบเทียบ", options: ["ใช้คำราชาศัพท์ล้วน", "ใช้คำภาษาต่างประเทศ", "ภาษาสละสลวย มีเปรียบเทียบ", "ใช้ภาษาชาวบ้าน"] },
        { q: "สถานที่ต่าง ๆ ในเรื่องใช้สื่ออารมณ์ใด?", a: "ความคิดถึงและความอาลัย", options: ["ความโกรธ", "ความดีใจ", "ความคิดถึงและความอาลัย", "ความเบื่อหน่าย"] },
        { q: "การเดินทางมีจุดประสงค์หลักคืออะไร?", a: "เดินทางเนื่องจากการพลัดพราก", options: ["ไปรบ", "ไปค้าขาย", "เดินทางเนื่องจากการพลัดพราก", "ไปเยี่ยมญาติ"] }
    ],
    hard: [ // 🟥 ระดับยาก (งู - ตอบถูกรอด!)
        { q: "นิราศนรินทร์ใช้ธรรมชาติและสถานที่เปรียบกับสิ่งใด?", a: "ความรู้สึกและอารมณ์", options: ["เหตุการณ์บ้านเมือง", "ความรู้สึกและอารมณ์", "ฐานะทางสังคม", "ฤดูกาล"] },
        { q: "เพราะเหตุใดนิราศนรินทร์จึงเป็นวรรณคดีสำคัญ?", a: "มีคุณค่าวรรณศิลป์และสะท้อนสังคม", options: ["ยาวที่สุด", "เก่าแก่ที่สุด", "มีคุณค่าวรรณศิลป์และสะท้อนสังคม", "แต่งโดยกษัตริย์"] },
        { q: "อารมณ์ของผู้แต่งเปลี่ยนไปอย่างไร?", a: "โศกเศร้าตลอดการเดินทาง", options: ["มีความสุขขึ้นเรื่อยๆ", "โศกเศร้าตลอดการเดินทาง", "ตื่นเต้นผจญภัย", "เฉยเมย"] },
        { q: "สถานที่ในเรื่องช่วยสะท้อนสังคมไทยสมัยใด?", a: "สมัยกรุงศรีอยุธยา", options: ["สมัยสุโขทัย", "สมัยกรุงศรีอยุธยา", "สมัยรัตนโกสินทร์", "สมัยธนบุรี"] }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    // เชื่อมต่อ Elements
    gameBoard = document.getElementById('game-board');
    diceContainer = document.getElementById('dice-container');
    diceElement = document.getElementById('dice');
    rollDiceBtn = document.getElementById('roll-dice-btn');
    mainMenuBtn = document.getElementById('main-menu-btn'); // ยังคงอยู่แม้จะไม่ได้ใช้ใน HTML ใหม่
    gameMessage = document.getElementById('game-message');
    playerListDiv = document.getElementById('player-list');
    currentPlayerNameSpan = document.getElementById('current-player-name');
    setupScreen = document.getElementById('setup-screen');
    gameInterface = document.getElementById('game-interface');
    quizModal = document.getElementById('quiz-modal');
    quizQuestionEl = document.getElementById('quiz-question');
    quizResultEl = document.getElementById('quiz-result');
    continueBtn = document.getElementById('continue-btn');
    quizOptions = [
        document.getElementById('answer-option-a'),
        document.getElementById('answer-option-b'),
        document.getElementById('answer-option-c'),
        document.getElementById('answer-option-d')
    ];

    // 🔊 Load Audio Elements
    sounds.dice = document.getElementById('sound-dice');
    sounds.step = document.getElementById('sound-step');
    sounds.win = document.getElementById('sound-win');
    sounds.correct = document.getElementById('sound-correct');
    sounds.wrong = document.getElementById('sound-wrong');

    rollDiceBtn.addEventListener('click', rollDice);
});

// ฟังก์ชันช่วยเล่นเสียง
function playSound(name) {
    if (sounds[name]) {
        sounds[name].currentTime = 0;
        sounds[name].play().catch(e => console.log(`Sound play error for ${name}:`, e));
    }
}


// Start Game Logic
window.startGame = function(numPlayers) {
    setupScreen.classList.add('hidden');
    gameInterface.classList.remove('hidden');
    initializeGame(numPlayers);
}

/**
 * 🚨 ปรับปรุง: คำนวณตำแหน่ง Top/Left ให้ถูกต้องตาม Layout แบบงูเลื้อย
 * @param {number} cellNumber
 * @returns {{top: number, left: number, row: number, col: number}}
 */
function getCellCoordinates(cellNumber) {
    let row, col;
    const temp = cellNumber - 1; 
    const MAX_ROW = BOARD_ROWS - 1; 
    row = Math.floor(temp / BOARD_WIDTH);
    if (row % 2 === 0) {
        col = temp % BOARD_WIDTH; // แถวล่าง -> ขวา
    } else {
        col = BOARD_WIDTH - 1 - (temp % BOARD_WIDTH); // แถวบน -> ซ้าย
    }
    // ตำแหน่ง Top: แถวบนสุดคือ Row 0 (60)
    // การคำนวณ: (จำนวนแถวทั้งหมด - 1 - แถวปัจจุบัน) * ขนาดช่อง
    const cellTop = (MAX_ROW - row) * CELL_SIZE; 
    const cellLeft = col * CELL_SIZE;
    return { top: cellTop, left: cellLeft, row: row, col: col };
}

function initializeGame(numPlayers) {
    players = [];
    // 🚨 ปรับ Offset ให้หมากแยกกันเล็กน้อยในช่อง
    let offsetsX = [];
    let offsetsY = [];
    if(numPlayers === 2) { offsetsX = [-10, 10]; offsetsY = [0, 0]; }
    else if(numPlayers === 3) { offsetsX = [-10, 0, 10]; offsetsY = [-5, 5, -5]; }
    else { offsetsX = [-15, 15, -15, 15]; offsetsY = [-8, -8, 8, 8]; }

    for(let i=1; i<=numPlayers; i++) {
        players.push({
            id: i,
            name: `ผู้เดินทาง ${i}`,
            position: 1,
            color: `p${i}`,
            offsetX: offsetsX[i-1], // ใช้ offsetX
            offsetY: offsetsY[i-1]  // ใช้ offsetY
        });
    }

    currentPlayerIndex = 0;
    gameActive = true;
    usedQuizIndices = [];
    
    drawBoard();
    drawPaths(); 
    drawPlayers();
    updatePlayerList();
    updateCurrentPlayerDisplay();
    
    gameMessage.textContent = 'เตรียมตัวออกเดินทาง... ผู้เดินทาง ๑ เชิญทอยสกา';
    rollDiceBtn.disabled = false; 
    rollDiceBtn.classList.remove('hidden');
}

function drawBoard() {
    gameBoard.innerHTML = '';
    for (let i = 1; i <= TOTAL_CELLS; i++) {
        const cellDiv = document.createElement('div');
        cellDiv.className = 'cell';
        cellDiv.dataset.cellNumber = i;
        const coords = getCellCoordinates(i);
        // 🚨 กำหนดตำแหน่ง Top/Left ตามที่คำนวณใหม่
        cellDiv.style.top = `${coords.top}px`;
        cellDiv.style.left = `${coords.left}px`;
        
        // เลขไทย
        const thaiNum = i.toString().replace(/\d/g, d => "๐๑๒๓๔๕๖๗๘๙"[d]);
        const numberSpan = document.createElement('span');
        numberSpan.className = 'cell-info';
        numberSpan.textContent = thaiNum; 
        cellDiv.appendChild(numberSpan);

        const specialLoc = SPECIAL_LOCATIONS[i];
        if (specialLoc) {
            cellDiv.classList.add(specialLoc.type); 
            const textSpan = document.createElement('span');
            textSpan.className = `special-label`;
            textSpan.textContent = specialLoc.name; 
            cellDiv.appendChild(textSpan);
        }
        gameBoard.appendChild(cellDiv);
    }
}

function drawPaths() {
    gameBoard.querySelectorAll('.path').forEach(p => p.remove());
    const drawLine = (start, end, type) => {
        const s = getCellCoordinates(start);
        const e = getCellCoordinates(end);
        const sx = s.left + CELL_SIZE/2; const sy = s.top + CELL_SIZE/2;
        const ex = e.left + CELL_SIZE/2; const ey = e.top + CELL_SIZE/2;
        const dist = Math.sqrt((ex-sx)**2 + (ey-sy)**2);
        const angle = Math.atan2(ey-sy, ex-sx) * 180 / Math.PI;

        const p = document.createElement('div');
        p.className = `path ${type}`;
        p.style.width = `${dist}px`;
        p.style.left = `${sx}px`;
        p.style.top = `${sy}px`;
        p.style.transform = `rotate(${angle}deg)`;
        gameBoard.appendChild(p);
    };
    LADDERS.forEach(l => drawLine(l.start, l.end, 'ladder-path'));
    SNAKES.forEach(s => drawLine(s.start, s.end, 'snake-path'));
}

function drawPlayers() {
    document.querySelectorAll('.player-token').forEach(el => el.remove());
    players.forEach(player => {
        const token = document.createElement('div');
        token.id = `player-${player.id}`;
        token.className = `player-token ${player.color}`;
        
        // 🚨 ใช้ CSS variables สำหรับ Offset
        token.style.setProperty('--player-offset-x', `${player.offsetX}px`);
        token.style.setProperty('--player-offset-y', `${player.offsetY}px`);

        const coords = getCellCoordinates(player.position);
        
        // 🚨 กำหนดตำแหน่ง Top/Left ไปที่จุดศูนย์กลางของช่อง
        token.style.top = `${coords.top + CELL_SIZE / 2}px`;
        token.style.left = `${coords.left + CELL_SIZE / 2}px`;

        gameBoard.appendChild(token);
    });
}

function updatePlayerList() {
    playerListDiv.innerHTML = '';
    players.forEach((player, idx) => {
        const item = document.createElement('div');
        item.className = `player-item ${idx === currentPlayerIndex ? 'active-player' : ''}`;
        
        let colorCode = '';
        if(player.color === 'p1') colorCode = 'var(--p1-gem)';
        if(player.color === 'p2') colorCode = 'var(--p2-gem)';
        if(player.color === 'p3') colorCode = 'var(--p3-gem)';
        if(player.color === 'p4') colorCode = 'var(--p4-gem)';

        item.innerHTML = `<div class="token-icon" style="background:${colorCode}"></div> 
                          <div>${player.name}<br><small>ณ ช่องที่ ${player.position}</small></div>`;
        playerListDiv.appendChild(item);
    });
}

function updateCurrentPlayerDisplay() {
    if (gameActive) {
        currentPlayerNameSpan.textContent = players[currentPlayerIndex].name;
        updatePlayerList();
    }
}

function rollDice() {
    if (!gameActive || rollDiceBtn.disabled) return;
    rollDiceBtn.disabled = true;
    gameMessage.textContent = '🎲 กำลังเสี่ยงทาย...';
    
    playSound('dice'); 
    
    const roll = Math.floor(Math.random() * 6) + 1;
    let x=0, y=0;
    switch(roll) {
        case 1: x=0; y=0; break;
        case 6: x=0; y=180; break;
        case 5: x=-90; y=0; break;
        case 2: x=90; y=0; break;
        case 4: x=0; y=90; break;
        case 3: x=0; y=-90; break;
    }
    
    const spins = 1440; 
    const r = () => Math.floor(Math.random()*10)-5;
    diceElement.style.transform = `rotateX(${x+spins+r()}deg) rotateY(${y+spins+r()}deg) rotateZ(${r()}deg)`;

    setTimeout(() => movePlayer(roll), 1500);
}

async function movePlayer(steps) {
    const player = players[currentPlayerIndex];
    const token = document.getElementById(`player-${player.id}`);
    
    gameMessage.textContent = `${player.name} เดินหน้า ${steps} ช่อง`;
    
    for(let i=0; i<steps; i++) {
        if(player.position >= TOTAL_CELLS) break;
        player.position++;
        const coords = getCellCoordinates(player.position);
        
        // 🚨 ปรับปรุงการเคลื่อนที่: ใช้ CELL_SIZE/2 เพื่อจัดกึ่งกลาง
        token.style.top = `${coords.top + CELL_SIZE / 2}px`;
        token.style.left = `${coords.left + CELL_SIZE / 2}px`;
        token.classList.add('hopping');

        playSound('step'); 
        
        await new Promise(r => setTimeout(r, 300));
        token.classList.remove('hopping');
    }
    
    updatePlayerList();

    if (player.position === TOTAL_CELLS) {
        playSound('win'); 
        endGame(player);
        return;
    }

    // ตรวจสอบสถานที่พิเศษ (Challenge)
    const special = SPECIAL_LOCATIONS[player.position];
    // ต้องเป็น start ของบันได/งู หรือช่องปริศนา ถึงจะมีคำถาม
    if (special && (special.type === 'ladder-start' || special.type === 'snake-head' || special.type === 'mystery')) {
        await showQuiz(player, special);
    } else {
        nextPlayerTurn();
    }
}

async function showQuiz(player, location) {
    // 1. เลือกระดับความยากตามสถานที่
    const level = location.level || 'easy'; 
    const questionSet = QUIZ_DATABASE[level];

    // สุ่มคำถาม
    const qIdx = Math.floor(Math.random() * questionSet.length);
    const quiz = questionSet[qIdx];
    
    // ตั้งค่าหัวข้อ
    let titleText = "";
    let colorClass = "";
    if(level === 'easy') { titleText = "🟦 คำถามระดับง่าย (พักสมอง)"; colorClass = "easy-mode"; }
    else if(level === 'medium') { titleText = "🟨 คำถามระดับกลาง (ชิงขึ้นบันได)"; colorClass = "medium-mode"; }
    else if(level === 'hard') { titleText = "🟥 คำถามระดับยาก (หนีงู!)"; colorClass = "hard-mode"; }

    quizModal.querySelector('h3').textContent = titleText;
    quizModal.querySelector('h3').className = colorClass; // เปลี่ยนสีหัวข้อตามยากง่าย
    quizQuestionEl.textContent = quiz.q;
    
    quizResultEl.classList.add('hidden');
    continueBtn.classList.add('hidden');
    quizResultEl.textContent = '';
    
    const opts = [...quiz.options].sort(()=>Math.random()-0.5);
    quizOptions.forEach((btn, i) => {
        btn.textContent = opts[i];
        btn.dataset.ans = opts[i];
        btn.disabled = false;
        btn.className = ''; 
    });
    
    quizModal.style.display = 'flex';

    return new Promise(resolve => {
        const onAns = async (e) => {
            const isCorrect = (e.target.dataset.ans === quiz.a);
            quizOptions.forEach(b => {
                b.disabled = true;
                if(b.dataset.ans === quiz.a) b.classList.add('correct-answer');
                else if(b === e.target) b.classList.add('wrong-answer');
            });

            // ➡️ Challenge Logic: ความท้าทาย
            let msg = "";
            let newPos = player.position;
            
            if (location.type === 'ladder-start') {
                // บันได: ถูก=ขึ้น, ผิด=อด
                if (isCorrect) {
                    playSound('correct'); 
                    newPos = location.end;
                    msg = `✅ ถูกต้อง! เก่งมาก ท่านได้ขึ้นบันไดไปช่อง ${newPos}`;
                } else {
                    playSound('wrong'); 
                    msg = `❌ ผิด! เสียดายจัง ท่านอดขึ้นบันได (อยู่ที่เดิม)`;
                }
            } else if (location.type === 'snake-head') {
                // งู: ถูก=รอด, ผิด=ตก
                if (isCorrect) {
                    playSound('correct'); 
                    msg = `✅ ถูกต้อง! สุดยอด! ท่านหลบหลีกงูได้สำเร็จ (อยู่ที่เดิม)`;
                } else {
                    playSound('wrong'); 
                    newPos = location.end;
                    msg = `❌ ผิด! ท่านถูกงูรัดตกลงไปช่อง ${newPos}`;
                }
            } else if (location.type === 'mystery') {
                // ช่องปริศนา: ถูก=เดินหน้า, ผิด=ถอย
                if (isCorrect) {
                    playSound('correct'); 
                    newPos += 2;
                    msg = `✅ ถูกต้อง! เดินหน้าพิเศษ 2 ช่อง`;
                } else {
                    playSound('wrong'); 
                    newPos -= 1;
                    msg = `❌ ผิด! ถอยหลัง 1 ช่อง`;
                }
            }
            
            // Limit check
            if(newPos > TOTAL_CELLS) newPos = TOTAL_CELLS;
            if(newPos < 1) newPos = 1;
            
            // Animation การย้าย (ถ้าตำแหน่งเปลี่ยน)
            if (newPos !== player.position) {
                player.position = newPos;
                const cNew = getCellCoordinates(player.position);
                const token = document.getElementById(`player-${player.id}`);
                
                await new Promise(r=>setTimeout(r,500)); // รอคนอ่านผลนิดนึง
                token.style.transition = "all 0.8s ease-in-out";
                // 🚨 ปรับปรุง: ใช้ CELL_SIZE/2 เพื่อจัดกึ่งกลาง
                token.style.top = `${cNew.top + CELL_SIZE / 2}px`;
                token.style.left = `${cNew.left + CELL_SIZE / 2}px`;
                updatePlayerList();
            }

            quizResultEl.textContent = msg;
            quizResultEl.classList.remove('hidden');
            continueBtn.classList.remove('hidden');
            
            quizOptions.forEach(b => b.removeEventListener('click', onAns));
        };
        quizOptions.forEach(b => b.addEventListener('click', onAns));
        
        continueBtn.onclick = () => {
            quizModal.style.display = 'none';
            // Reset transition for next walk
            const token = document.getElementById(`player-${player.id}`);
            if(token) token.style.transition = "none";
            
            if(player.position === TOTAL_CELLS) endGame(player);
            else nextPlayerTurn();
            resolve();
        };
    });
}

function nextPlayerTurn() {
    currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
    updateCurrentPlayerDisplay();
    rollDiceBtn.disabled = false;
    gameMessage.textContent = `ถึงเพลาของ ${players[currentPlayerIndex].name}`;
}

function endGame(winner) {
    gameActive = false;
    gameMessage.innerHTML = `🎉 <strong>${winner.name} บรรลุถึงฝั่งฝันแล้ว!</strong>`;
    rollDiceBtn.classList.add('hidden');
}