var canvas = document.getElementById("miJuego");
var ctx = canvas.getContext("2d");

const width = canvas.width;
const height = canvas.height;

const gameoversound = new Audio('sounds/gameover.mp3');
const paddlesound = new Audio('sounds/paddlehit.mp3');
const wallsound = new Audio('sounds/wallhit.mp3');
const winsound = new Audio('sounds/win.mp3');
const lostsound = new Audio('sounds/lostsound.mp3');
const point = new Audio('sounds/point.mp3');

const brickCount = document.getElementById('brick');
const score = document.getElementById('score');
const lives = document.getElementById('lives');
const status = document.getElementById('status');

var hasPlayed = false;
const rows = 8;          // Filas
const cols = 10;         // Columnas
const padding = 10;      // Espacio entre ladrillos
const offsetTop = 30;    // Margen superior (para que no peguen al techo)
const offsetLeft = 15;   // Margen izquierdo inicial

// Primero: ¿Cuánto espacio real tenemos para dibujar? (Ancho total - márgenes laterales)
const availableWidth = width - (offsetLeft * 2);

// Segundo: Restamos el espacio que ocuparán los huecos (padding)
const spaceForBricks = availableWidth - (padding * (cols - 1));

// Tercero: Dividimos el espacio restante entre el número de columnas
const brickWidth = spaceForBricks / cols;
const brickHeight = 20; // Altura fija

var rightPressed = false;
var leftPressed = false;

var xball = Math.random() * width;
var yball = height / 2;

document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

function keyDownHandler(e) {
    if (e.keyCode == 39) {
        rightPressed = true;
    } else if (e.keyCode == 37) {
        leftPressed = true;
    }
}

function keyUpHandler(e) {
    if (e.keyCode == 39) {
        rightPressed = false;
    } else if (e.keyCode == 37) {
        leftPressed = false;
    }
}

class Ball {
    constructor(x, y, radius, color, dx, dy) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.dx = Math.random() < 0.5 ? -dx : dx;
        this.dy = dy;
    }

    draw(context) {
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.fill();
        context.closePath();
    }

    update() {
        // Mover
        this.x += this.dx;
        this.y += this.dy;

        // Rebote izquierda
        if (this.x - this.radius < 0) {
            this.dx = Math.abs(this.dx);
            wallsound.play();
        }

        // Rebote derecha
        if (this.x + this.radius > width) {
            this.dx = -Math.abs(this.dx);
            wallsound.play();

        }

        // Rebote arriba
        if (this.y - this.radius < 0) {
            this.dy = Math.abs(this.dy); // asegura bajar
            wallsound.play();

        }

        // Rebote abajo
        if (this.y + this.radius > height) {
            //     this.dy = -Math.abs(this.dy); // asegura subir
            if (parseInt(lives.innerText.split(': ')[1]) <= 1) {
                status.innerText = '¡Juego Terminado!';
                this.dx = 0;
                this.dy = 0;
                lives.innerText = 'Vidas: 0';
                if (hasPlayed == false) {
                    gameoversound.play();
                    hasPlayed = true;
                }
            } else {
                lives.innerText = 'Vidas: ' + (parseInt(lives.innerText.split(': ')[1]) - 1);
                ball.x = Math.random() * width;
                ball.y = height / 2;
                this.dx = Math.random() < 0.5 ? -4 : 4;
                this.dy = 4;
                lostsound.play();
            }
        }

        if (this.y + this.radius > paddle.y &&
            this.x > paddle.x &&
            this.x < paddle.x + paddle.width) {
            this.dy = -Math.abs(this.dy); // rebote al subir
            if (status.innerText != '¡Juego Terminado!') {
                paddlesound.play();
            }
        }
    }
}


class Paddle {
    constructor(x, y, width, height, color, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
    }

    draw(context) {
        context.fillStyle = this.color;
        context.fillRect(this.x, this.y, this.width, this.height);
    }
    update() {
        if (rightPressed && this.x + this.width < width) {
            this.x += this.speed;
        } else if (leftPressed && this.x > 0) {
            this.x -= this.speed;
        }
    }
}

class Brick {
    constructor(x, y, width, height, color, status) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.status = status; // true = visible, false = destroyed
    }
    draw(context) {
        if (this.status) {
            context.fillStyle = this.color;
            context.fillRect(this.x, this.y, this.width, this.height);
        }
    }

    update() {

        if (this.status) {
            if (parseInt(brickCount.innerText.split(': ')[1]) === 0) {
                status.innerText = '¡Has Ganado!';
                ball.dx = 0;
                ball.dy = 0;
                winsound.play();
            }
            else if (ball.x > this.x && ball.x < this.x + this.width && ball.y - ball.radius < this.y + this.height && ball.y + ball.radius > this.y) {
                point.play();
                ball.dy = -ball.dy;
                this.status = false;
                if (this.color === "red") {
                    ball.dy *= 1.1;
                    ball.dx *= 1.1;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 10);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "yellow") {
                    ball.dy *= 1.05;
                    ball.dx *= 1.05;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 5);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "green") {
                    ball.dy *= 1.02;
                    ball.dx *= 1.02;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 2);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "blue") {
                    // no speed change
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 1);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                }
            } else if (ball.x + ball.radius > this.x && ball.x - ball.radius < this.x + this.width && ball.y > this.y && ball.y < this.y + this.height) {
                point.play();
                ball.dx = -ball.dx;
                this.status = false;
                if (this.color === "red") {
                    ball.dy *= 1.1;
                    ball.dx *= 1.1;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 10);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "yellow") {
                    ball.dy *= 1.05;
                    ball.dx *= 1.05;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 5);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "green") {
                    ball.dy *= 1.02;
                    ball.dx *= 1.02;
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 2);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                } else if (this.color === "blue") {
                    // no speed change
                    score.innerText = 'Puntaje: ' + (parseInt(score.innerText.split(': ')[1]) + 1);
                    brickCount.innerText = 'Ladrillos restantes: ' + (parseInt(brickCount.innerText.split(': ')[1]) - 1);
                }
            }
        }
    }
}
const bricks = [];


for (let r = 0; r < rows; r++) {
    var color = "blue";
    if (r < 2) {
        color = "red"
    } else if (r < 4) {
        color = "yellow";
    } else if (r < 6) {
        color = "green";
    }


    for (let c = 0; c < cols; c++) {

        // Fórmula clásica: (columna * (ancho + espacio)) + margen_inicial
        const brickX = (c * (brickWidth + padding)) + offsetLeft;

        const brickY = (r * (brickHeight + padding)) + offsetTop;

        const brick = new Brick(brickX, brickY, brickWidth, brickHeight, color, true);

        bricks.push(brick);
    }
}

const paddle = new Paddle((width - 100) / 2, height - 30, 100, 20, "cyan", 10);

const ball = new Ball(xball, yball, 15, "white", 4, 4);

function loop() {
    ctx.clearRect(0, 0, width, height);
    ball.update();
    ball.draw(ctx);
    paddle.draw(ctx);
    paddle.update();
    bricks.forEach(brick => {
        brick.draw(ctx);
        brick.update();
    }
    );
    requestAnimationFrame(loop);
}

loop();

