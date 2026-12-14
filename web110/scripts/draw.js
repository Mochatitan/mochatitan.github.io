const canvas = document.getElementById("drawing-canvas");
const ctx = canvas.getContext("2d");
const colorOptions = document.querySelectorAll(".color-option");
const brushSizeSlider = document.getElementById("brush-size-tool");
const meimeidate = document.getElementById("meimeidate");

const EXPECTED_HEIGHT = canvas.height;

// Grid Settings
const GRID_SIZE = 4;  // Change this for bigger/smaller pixels
// Use a Math method
const ROWS = Math.floor(canvas.height / 1);       // Number of rows
const COLS = Math.floor(canvas.width / 1);       // Number of columns
const launchedSeconds = Date.now();

// Create a 2D grid filled with 0 (empty pixels)
let grid = new Array(ROWS).fill(null).map(() => new Array(COLS).fill(0));

// Define the drawing area (cyan rectangle)
const drawArea = {
    x: 0,
    y: 0,
    width: canvas.width,
    height: canvas.height
};

// Calculate pixel size based on grid dimensions
const CELL_W = drawArea.width / COLS;
const CELL_H = drawArea.height / ROWS;

// Mouse state
let drawing = false;
let currentColor = "#000000";
let currentTool = "brush";
let brushSize = 2;

let lastMouseX = null;
let lastMouseY = null;

//setup colors
colorOptions.forEach(function (option) {

    option.addEventListener("click", function () {

        currentColor = option.dataset.color;

        console.log("Selected color:", currentColor);

    });

});


brushSizeSlider.addEventListener('input', (e) => {
    // Convert between a number and a text, also uses a range sliders
    brushSize = Number(event.target.value);
    console.log("brush size set to " + brushSize);
});

// Create and call a JavaScript function that keeps track of the current day and time
function updateTime() {
    const currentDate = new Date();
    const currentDay = currentDate.toLocaleDateString();
    const currentTime = currentDate.toLocaleTimeString();
    meimeidate.textContent = currentDay + "\n" + currentTime;

    //Include a countdown function - this counts how long youve been drawing for 
    const timetracker = document.getElementById("drawingtime");
    let elapsedTime = Math.floor((Date.now() - launchedSeconds) / 1000);
    timetracker.textContent = "You have been drawing for: " + elapsedTime + " Seconds";
}

// Converts mouse position to grid coordinates
function getGridCoords(mx, my) {
    let col = Math.floor((mx - drawArea.x) / CELL_W);
    let row = Math.floor((my - drawArea.y) / CELL_H);
    return { row, col };
}

// Check if mouse is inside the draw area
function isInsideDrawArea(mx, my) {
    return mx >= drawArea.x && mx < drawArea.x + drawArea.width &&
        my >= drawArea.y && my < drawArea.y + drawArea.height;
}

//gets mouseX and mouseY
function getMouseX(e) {
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;

    return mx;
}
function getMouseY(e) {
    const rect = canvas.getBoundingClientRect();

    const scaleY = canvas.height / rect.height;
    const my = (e.clientY - rect.top) * scaleY;

    return my;
}


// actually draws stuff
function drawBrush(row, col) {

    for (let r = 0; r < brushSize; r++) {
        for (let c = 0; c < brushSize; c++) {

            let newRow = row + r - Math.floor(brushSize / 2);
            let newCol = col + c - Math.floor(brushSize / 2);

            if (newRow >= 0 && newRow < ROWS &&
                newCol >= 0 && newCol < COLS) {

                grid[newRow][newCol] = currentColor;
            }
        }
    }
}

function fillGaps(row1, col1, row2, col2) {

    let steps = Math.max(
        Math.abs(row2 - row1),
        Math.abs(col2 - col1)
    );

    for (let n = 0; n <= steps; n++) {

        let row = Math.round(row1 + (row2 - row1) * n / steps);
        let col = Math.round(col1 + (col2 - col1) * n / steps);

        if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
            drawBrush(row, col);
        }
    }
}

// Add event listeners for drawing
addEventListener("mousedown", function (e) {
    if (!canvas) return;
    const scale = canvas.height / innerHeight; // Dynamic scaling
    const mx = getMouseX(e);
    const my = getMouseY(e);

    lastMouseX = mx;
    lastMouseY = my;

    if (isInsideDrawArea(mx, my)) {
        drawing = true;
        let { row, col } = getGridCoords(mx, my);
        if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
            drawBrush(row, col); // mark cell as "drawn"
        }
    }
});

addEventListener("mousemove", function (e) {
    if (!drawing || !canvas) return;

    const scale = canvas.height / innerHeight;


    const mx = getMouseX(e);
    const my = getMouseY(e);

    if (isInsideDrawArea(mx, my)) {
        let { row, col } = getGridCoords(mx, my);
        let previous = getGridCoords(lastMouseX, lastMouseY);
        if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
            drawBrush(row, col); // Mark cell as "drawn"
        }
        fillGaps(previous.row, previous.col, row, col);
    }

    lastMouseY = my;
    lastMouseX = mx;
});

addEventListener("mouseup", function () {
    drawing = false;
    lastMouseX = null;
    lastMouseY = null;
});








function update(elapsed) {
    updateTime();
    //add updates here
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw cyan rectangle (drawing area)
    ctx.fillStyle = "white";
    ctx.fillRect(drawArea.x, drawArea.y, drawArea.width, drawArea.height);

    // Draw the grid
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (grid[r][c] !== 0) {
                ctx.fillStyle = grid[r][c]; // Drawn pixels
                ctx.fillRect(
                    drawArea.x + c * CELL_W,
                    drawArea.y + r * CELL_H,
                    CELL_W,
                    CELL_H
                );
            }
        }
    }

}



let lastRender = 0;
function loop(dt) {
    const elapsed = dt - lastRender;

    update(elapsed);
    draw();

    lastRender = dt;
    requestAnimationFrame(loop);
}

canvas.addEventListener("click", function (e) {
    const scale = EXPECTED_HEIGHT / innerHeight;
    const [mx, my] = [e.clientX * scale, e.clientY * scale];

    //SceneManager.currentScene?.handleClick(mx, my);

});






function resize() {
    const ar = innerWidth / innerHeight;
    canvas.width = EXPECTED_HEIGHT * ar;
    canvas.height = EXPECTED_HEIGHT;
}


// Main Code
function initialize() {
    onresize = resize;
    resize();

    requestAnimationFrame(loop);
}

// Delay one command or run a command at a specified interval
const submissionRequirement = setTimeout(() => {
    initialize();
}, 10);