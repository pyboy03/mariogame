// =========================
// SCREEN SYSTEM
// =========================
const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const startBtn = document.getElementById("startBtn");

const musicBtn = document.getElementById("musicBtn");
const menuMusic = document.getElementById("menuMusic");
const gameMusic = document.getElementById("gameMusic");
const quizSound = document.getElementById("quizSound");
const clickSound = document.getElementById("clickSound");
const dialogueBox = document.getElementById("dialogueBox");
const dialogueText = document.getElementById("dialogueText");
const npcName = document.getElementById("npcName");
const optA = document.getElementById("optA");
const optB = document.getElementById("optB");
const optC = document.getElementById("optC");

let correctAnswer = "";
let score = 0;
let isPlaying = false;

musicBtn.addEventListener("click", () => {
    clickSound.play();

    if (!isPlaying) {
        menuMusic.volume = 0.5;
        menuMusic.play();
        musicBtn.textContent = "⏸ Pause Music";
        isPlaying = true;
    } else {
        menuMusic.pause();
        musicBtn.textContent = "🎵 Play Music";
        isPlaying = false;
    }
});

// =========================
// CANVAS SETUP
// =========================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

//=====================
//KAMERA PLAYER
//=====================
let cameraX = 0;


// =========================
// PLAYER SYSTEM
// =========================
let player = {
    x: 100,
    y: canvas.height - 180,
    width: 80,
    height: 80,
    speed: 5,
    frame: 1,
    maxFrame: 15,
    state: "Idle",
    direction: 1, // 1 = kanan, -1 = kiri
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -15,
    isJumping: false,
};

// LOAD SPRITES
let sprites = {
    Idle: [],
    Walk: [],
    Jump: []
};

// preload image
function loadSprites() {
    for (let i = 1; i <= 15; i++) {
        let imgIdle = new Image();
        imgIdle.src = `assets/player/Idle (${i}).png`;
        sprites.Idle.push(imgIdle);

        let imgWalk = new Image();
        imgWalk.src = `assets/player/Walk (${i}).png`;
        sprites.Walk.push(imgWalk);

        let imgJump = new Image();
        imgJump.src = `assets/player/Jump (${i}).png`;
        sprites.Jump.push(imgJump);
    }
}

loadSprites();

// =========================
// MAP (GROUND)
// =========================
let ground = {
    x: 0,
    y: canvas.height - 100,
    width: canvas.width,
    height: 100
};

// =========================
// KEY CONTROL
// =========================
let keys = {};


document.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (e.code === "Space" && !player.isJumping) {
        player.velocityY = player.jumpPower;
        player.isJumping = true;
    }

    if (e.key === "e" || e.key === "E") {

        if (currentNPC && !gamePaused) {

            openQuiz(currentNPC.id);

        }

    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// =========================
// CLICK DETECTION
// =========================
let gamePaused = false;

canvas.addEventListener("click", (e) => {

    if (gamePaused) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left + cameraX;
    const mouseY = e.clientY - rect.top;

    npcs.forEach(npc => {

        if (
            mouseX >= npc.x &&
            mouseX <= npc.x + npc.width &&
            mouseY >= npc.y &&
            mouseY <= npc.y + npc.height
        ) {
            openQuiz(npc.id);
        }

    });
});

// =========================
// UPDATE GAME
// =========================
function update() {


    // GERAK KANAN KIRI
    if (keys["ArrowRight"]) {
        player.x += player.speed;
        player.state = "Walk";
        player.direction = 1;
    }
    else if (keys["ArrowLeft"]) {
        player.x -= player.speed;
        player.state = "Walk";
        player.direction = -1;
    }
    else {
        if (!player.isJumping) {
            player.state = "Idle";
        }
    }

    // GRAVITY
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    // CEK TANAH
    if (player.y + player.height >= ground.y) {
        player.y = ground.y - player.height;
        player.velocityY = 0;
        player.isJumping = false;
    }

    // JIKA LAGI LOMPAT
    if (player.isJumping) {
        player.state = "Jump";
    }

    // ANIMASI FRAME
    player.frame++;
    if (player.frame > player.maxFrame) {
        player.frame = 1;
    }

    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x > 2800) {
        player.x = 2800;
    }
    checkNPCInteraction();
}

// =========================
// WORLD OBJECTS
// =========================

let worldObjects = [

    { type: "tree", x: 250 },
    { type: "tree", x: 600 },
    { type: "tree", x: 1050 },

    { type: "rock", x: 420 },
    { type: "rock", x: 820 },

    { type: "flower", x: 700 },
    { type: "flower", x: 950 },
    { type: "flower", x: 1400 },

];

function drawWorldObjects() {

    worldObjects.forEach(obj => {

        let y = ground.y;

        if (obj.type === "tree") {

            // batang
            ctx.fillStyle = "#8b5a2b";
            ctx.fillRect(obj.x + 15, y - 70, 10, 70);

            // daun
            ctx.fillStyle = "#2e8b57";

            ctx.beginPath();
            ctx.arc(obj.x + 20, y - 90, 30, 0, Math.PI * 2);
            ctx.fill();

        }

        if (obj.type === "rock") {

            ctx.fillStyle = "#808080";

            ctx.beginPath();
            ctx.arc(obj.x, y - 10, 15, 0, Math.PI * 2);
            ctx.fill();

        }

        if (obj.type === "flower") {

            ctx.fillStyle = "yellow";
            ctx.beginPath();
            ctx.arc(obj.x, y - 5, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "green";
            ctx.fillRect(obj.x - 1, y - 5, 2, 10);

        }

    });

}

// =========================
// DRAW GAME
// =========================
let clouds = [
    { x: 200, y: 120 },
    { x: 600, y: 80 },
    { x: 1000, y: 150 },
];
function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // CAMERA FOLLOW
    cameraX += ((player.x - canvas.width / 2) - cameraX) * 0.08;

    ctx.save();
    ctx.translate(-cameraX, 0);

    // PARALLAX BACKGROUND
    let sky = ctx.createLinearGradient(0, 0, 0, canvas.height);

    sky.addColorStop(0, "#6ec6ff");
    sky.addColorStop(1, "#bfe9ff");

    ctx.fillStyle = sky;
    ctx.fillRect(cameraX * 0.3, 0, 3000, canvas.height);

    ctx.fillStyle = "white";

    clouds.forEach(cloud => {

        ctx.beginPath();
        ctx.arc(cloud.x - cameraX * 0.1, cloud.y, 30, 0, Math.PI * 2);
        ctx.arc(cloud.x + 30 - cameraX * 0.1, cloud.y, 35, 0, Math.PI * 2);
        ctx.arc(cloud.x + 60 - cameraX * 0.1, cloud.y, 30, 0, Math.PI * 2);
        ctx.fill();

    });

    ctx.fillStyle = "#3cb043";
    ctx.fillRect(ground.x, ground.y - 10, 3000, 10);

    // GROUND
    ctx.fillStyle = "#654321";
    ctx.fillRect(ground.x, ground.y, 3000, ground.height);
    drawWorldObjects();

    // NPC
    npcs.forEach(npc => {

        npc.frame += 0.1;
        if (npc.frame >= npc.sprite.length) npc.frame = 0;

        ctx.drawImage(
            npc.sprite[Math.floor(npc.frame)],
            npc.x,
            npc.y,
            npc.width,
            npc.height
        );

        if (currentNPC === npc) {

            ctx.fillStyle = "white";
            ctx.font = "18px Arial";
            ctx.textAlign = "center";
            ctx.fillText("❗", npc.x + npc.width / 2, npc.y - 25);

        }

    });

    // PLAYER
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.scale(player.direction, 1);

    let currentSprite = sprites[player.state][player.frame - 1];

    if (currentSprite) {
        ctx.drawImage(
            currentSprite,
            -player.width / 2,
            -player.height / 2,
            player.width,
            player.height
        );
    }

    ctx.restore();
    ctx.restore();

    // ⭐ SCORE (gambar PALING AKHIR)
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 20, 40);

}


/// =========================
// NPC SYSTEM
// =========================

function checkNPCInteraction() {

    currentNPC = null;

    npcs.forEach(npc => {

        let distance = Math.abs(player.x - npc.x);

        if (distance < 120) {

            currentNPC = npc;

        }

    });

}

// NPC 1
let npc1Sprites = [];
for (let i = 1; i <= 10; i++) {
    let img = new Image();
    img.src = `npc/npc1_${i}.png`;
    npc1Sprites.push(img);
}

// NPC 2
let npc2Sprites = [];
for (let i = 1; i <= 10; i++) {
    let img = new Image();
    img.src = `npc/npc2_${i}.png`;
    npc2Sprites.push(img);
}

// NPC 3
let npc3Sprites = [];
for (let i = 1; i <= 10; i++) {
    let img = new Image();
    img.src = `npc/npc3_${i}.png`;
    npc3Sprites.push(img);
}

// NPC 4
let npc4Sprites = [];
for (let i = 1; i <= 10; i++) {
    let img = new Image();
    img.src = `npc/npc4_${i}.png`;
    npc4Sprites.push(img);
}

//=========================
// LIST NPC
//=========================
let currentNPC = null;
let npcs = [

    {
        id: 1,
        x: 500,
        y: ground.y - 60,
        sprite: npc1Sprites,
        frame: 0,
        width: 60,
        height: 60
    },

    {
        id: 2,
        x: 900,
        y: ground.y - 150,
        sprite: npc2Sprites,
        frame: 0,
        width: 150,
        height: 150
    },

    {
        id: 3,
        x: 1300,
        y: ground.y - 150,
        sprite: npc3Sprites,
        frame: 0,
        width: 150,
        height: 150
    },

    {
        id: 4,
        x: 1700,
        y: ground.y - 150,
        sprite: npc4Sprites,
        frame: 0,
        width: 150,
        height: 150
    }

];


// =========================
// GAME LOOP
// =========================
function gameLoop() {
    if (!gamePaused) {
        update();
        draw();
    }
    requestAnimationFrame(gameLoop);
}

// =========================
// START GAME
// =========================
function startGame() {
    startScreen.classList.remove("active");
    gameScreen.classList.add("active");
    menuMusic.pause();
    gameLoop(); startScreen.classList.remove("active");
    gameScreen.classList.add("active");

    menuMusic.pause();

    gameMusic.volume = 0.4;
    gameMusic.play();


}

startBtn.addEventListener("click", startGame);

document.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        startGame();
    }
});




// =========================
// OPEN QUIZ
// =========================

const quizData = {

    1: {
        name: "Teacher",
        portrait: "npc/portrait1.jpeg",
        question: "What is the meaning of Apple?",
        A: "A. Fruit",
        B: "B. Car",
        C: "C. House",
        correct: "A"
    },

    2: {
        name: "Librarian",
        portrait: "npc/portrait2.jpeg",
        question: "What is the meaning of Book?",
        A: "A. Buku",
        B: "B. Meja",
        C: "C. Sepatu",
        correct: "A"
    },

    3: {
        name: "Farmer",
        portrait: "npc/portrait3.jpeg",
        question: "What is the meaning of Cat?",
        A: "A. Kucing",
        B: "B. Meja",
        C: "C. Buku",
        correct: "A"
    },

    4: {
        name: "Chef",
        portrait: "npc/portrait4.jpeg",
        question: "What is the meaning of Water?",
        A: "A. Api",
        B: "B. Air",
        C: "C. Batu",
        correct: "B"
    }

};
const npcDialogue = {

    1: [
        "Hello student!",
        "Today we will learn about simple vocabulary.",
        "Apple means a fruit that we can eat."
    ],

    2: [
        "A book is something we read.",
        "It contains knowledge and stories."
    ],

    3: [
        "A cat is an animal.",
        "Cats are popular pets."
    ],

    4: [
        "Water is very important for life.",
        "Humans need water every day."
    ]

};
let dialogueStep = 0;
let dialogueData = [];

function openQuiz(id) {

    gamePaused = true;
    gameMusic.pause();
    quizSound.play();

    dialogueBox.style.display = "block";

    let quiz = quizData[id];

    npcName.textContent = quiz.name;
    npcPortrait.src = quiz.portrait;

    dialogueData = npcDialogue[id];
    dialogueStep = 0;

    showDialogue();

    npcName.textContent = quiz.name;
    npcPortrait.src = quiz.portrait;

    dialogueText.textContent = "";

}

function showDialogue() {

    npcName.textContent = quizData[currentNPC.id].name;
    npcPortrait.src = quizData[currentNPC.id].portrait;

    if (dialogueStep < dialogueData.length) {

        dialogueText.textContent = "";

        dialogueFullText = dialogueData[dialogueStep];
        typingIndex = 0;

        typeWriter();

        optA.textContent = "Next ▶";
        optB.style.display = "none";
        optC.style.display = "none";

        optA.onclick = () => {
            dialogueStep++;
            showDialogue();
        };

    } else {

        startQuiz();

    }

}

function startQuiz() {

    let npcId = currentNPC.id;
    let quiz = quizData[npcId];

    dialogueText.textContent = "";

    dialogueFullText = dialogueData[dialogueStep];
    dialogueFullText = quiz.question;
    typingIndex = 0;

    typeWriter();

    optA.style.display = "block";
    optB.style.display = "block";
    optC.style.display = "block";

    optA.textContent = quiz.A;
    optB.textContent = quiz.B;
    optC.textContent = quiz.C;

    optA.onclick = () => answerQuiz("A");
    optB.onclick = () => answerQuiz("B");
    optC.onclick = () => answerQuiz("C");

    correctAnswer = quiz.correct;

}


let dialogueFullText = "";
let typingIndex = 0;

function typeWriter() {

    if (typingIndex < dialogueFullText.length) {

        dialogueText.textContent += dialogueFullText.charAt(typingIndex);

        typingIndex++;

        setTimeout(typeWriter, 30);

    }

}

function answerQuiz(answer) {

    if (answer === correctAnswer) {
        alert("Correct! 🎉");
        updateScore(10);
    } else {
        alert("Wrong 😢");
    }

    dialogueBox.style.display = "none";
    quizSound.pause();
    gameMusic.play();
    gamePaused = false;

}

function updateScore(points) {
    score += points;
}